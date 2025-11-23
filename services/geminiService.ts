import { GoogleGenAI, Type, FunctionDeclaration, Tool, GenerateContentResponse } from "@google/genai";
import { Message, MessageRole, ToolCallResult } from "../types";

// Initialize Gemini Client
// Note: process.env.API_KEY is assumed to be available globally in this environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

// Define the tool that allows the bot to "code" (spawn) another bot
const spawnBotFunction: FunctionDeclaration = {
  name: 'spawn_bot',
  description: 'Codes and compiles a new chatbot instance. Use this when the user asks to create, code, clone, or make a new chatbot/agent. You must interpret the users request to determine the new bots personality and system instructions.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      name: {
        type: Type.STRING,
        description: 'A creative name for the new chatbot (e.g., "CodeNinja", "PoetBot_v1").'
      },
      system_instruction: {
        type: Type.STRING,
        description: 'The precise system prompt/instruction that defines how the new chatbot should behave, think, and code.'
      }
    },
    required: ['name', 'system_instruction']
  }
};

const tools: Tool[] = [{ functionDeclarations: [spawnBotFunction] }];

export const generateBotResponse = async (
  history: Message[],
  currentSystemInstruction: string
): Promise<{ text: string; toolCalls: ToolCallResult[] }> => {
  
  try {
    // Convert app history to Gemini format
    // We only take the last few turns to keep context tight for recursion, 
    // but enough for conversation flow.
    const recentHistory = history.slice(-20).map(msg => ({
      role: msg.role === MessageRole.USER ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: recentHistory,
      config: {
        systemInstruction: currentSystemInstruction,
        tools: tools,
        temperature: 0.7,
      }
    });

    const candidate = response.candidates?.[0];
    const content = candidate?.content;
    
    let responseText = "";
    const executedToolCalls: ToolCallResult[] = [];

    if (content?.parts) {
      for (const part of content.parts) {
        if (part.text) {
          responseText += part.text;
        }
        
        // Check for function calls
        if (part.functionCall) {
          executedToolCalls.push({
            toolName: part.functionCall.name,
            args: part.functionCall.args as Record<string, any>
          });
        }
      }
    }

    return {
      text: responseText,
      toolCalls: executedToolCalls
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      text: "Error: Failed to execute neural handshake. Verify API key and connection.",
      toolCalls: []
    };
  }
};