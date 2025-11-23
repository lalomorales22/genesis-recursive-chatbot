export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: number;
}

export interface BotConfig {
  id: string;
  name: string;
  systemInstruction: string;
  parentId: string | null;
  depth: number;
  createdAt: number;
}

export interface ToolCallResult {
  toolName: string;
  args: Record<string, any>;
}