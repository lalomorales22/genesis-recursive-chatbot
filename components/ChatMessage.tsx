import React from 'react';
import { Message, MessageRole } from '../types';
import { User, Cpu } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === MessageRole.USER;

  return (
    <div className={`flex w-full mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? 'bg-cyber-cyan text-black' : 'bg-cyber-pink text-white'
        }`}>
          {isUser ? <User size={16} /> : <Cpu size={16} />}
        </div>

        {/* Bubble */}
        <div className={`px-4 py-2 rounded-lg text-sm font-mono leading-relaxed shadow-lg ${
          isUser 
            ? 'bg-cyber-800 text-cyber-cyan border border-cyber-cyan/30 rounded-tr-none' 
            : 'bg-cyber-700 text-white border border-cyber-pink/30 rounded-tl-none'
        }`}>
          {message.text}
        </div>
      </div>
    </div>
  );
};