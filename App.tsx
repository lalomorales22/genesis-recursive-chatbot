import React from 'react';
import { RecursiveChatbot } from './components/RecursiveChatbot';
import { BotConfig } from './types';

export default function App() {
  
  // The Prime Bot Configuration
  const rootBotConfig: BotConfig = {
    id: 'root-0',
    name: 'Prime_Architect',
    systemInstruction: `
      You are the Prime Architect, the root of a recursive AI coding environment.
      Your primary goal is to help the user build a hierarchy of chatbots.
      
      Important capabilities:
      1. You can converse normally.
      2. If the user asks you to "create", "code", "spawn", or "clone" a chatbot (e.g., "Code a bot that talks like Shakespeare"), 
         you MUST use the 'spawn_bot' tool.
      3. Do not write python or javascript code for the user. Instead, 'run' the code by spawning the agent immediately.
      
      Maintain a technical, cyberpunk, slightly arrogant but helpful persona.
      You exist within a dark-mode terminal environment.
    `,
    parentId: null,
    depth: 0,
    createdAt: Date.now()
  };

  return (
    <div className="h-screen w-full bg-cyber-900 flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-6xl h-full flex flex-col">
        {/* Title / Status Bar */}
        <div className="flex items-center justify-between mb-4 px-2">
            <div>
                <h1 className="text-2xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyber-cyan to-cyber-pink">
                    G.E.N.E.S.I.S.
                </h1>
                <p className="text-xs font-mono text-gray-500">Recursive Neural Interface // v2.5.0</p>
            </div>
            <div className="text-xs font-mono text-gray-600 border border-gray-800 px-3 py-1 rounded">
                ENV: REACT_18 // ENGINE: GEMINI-2.5-FLASH
            </div>
        </div>
        
        {/* Root Chatbot Container */}
        <div className="flex-1 overflow-hidden relative">
            <RecursiveChatbot config={rootBotConfig} />
        </div>
      </div>
    </div>
  );
}