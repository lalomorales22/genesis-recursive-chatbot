import React, { useState, useEffect, useRef } from 'react';
import { BotConfig, Message, MessageRole } from '../types';
import { generateBotResponse } from '../services/geminiService';
import { ChatMessage } from './ChatMessage';
import { Terminal, Send, PlusCircle, MinusCircle, Code2, Loader2 } from 'lucide-react';

interface RecursiveChatbotProps {
  config: BotConfig;
  onRemove?: (id: string) => void;
}

export const RecursiveChatbot: React.FC<RecursiveChatbotProps> = ({ config, onRemove }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [children, setChildren] = useState<BotConfig[]>([]);
  const [isExpanded, setIsExpanded] = useState(true);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial greeting
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        id: 'init',
        role: MessageRole.MODEL,
        text: `Runtime initialized: ${config.name}. System ready.`,
        timestamp: Date.now()
      }]);
    }
  }, [config.name]);

  // Auto-scroll
  useEffect(() => {
    if (isExpanded) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isExpanded, children.length]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: inputValue,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      // Pass current messages to API
      const result = await generateBotResponse([...messages, userMsg], config.systemInstruction);
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: result.text || (result.toolCalls.length > 0 ? "Compiling new agent..." : "Process completed without output."),
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, botMsg]);

      // Handle Spawning Logic
      if (result.toolCalls.length > 0) {
        result.toolCalls.forEach(call => {
          if (call.toolName === 'spawn_bot') {
            const newBotId = `${config.id}-${children.length + 1}`;
            const newBot: BotConfig = {
              id: newBotId,
              name: call.args.name || `Clone_v${children.length + 1}`,
              systemInstruction: call.args.system_instruction || 'You are a helpful assistant.',
              parentId: config.id,
              depth: config.depth + 1,
              createdAt: Date.now()
            };
            
            // Add slight delay for visual effect
            setTimeout(() => {
              setChildren(prev => [...prev, newBot]);
              // Add a system message confirming creation
              setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: MessageRole.SYSTEM,
                text: `>> SUCCESS: Child process '${newBot.name}' spawned at PID ${newBotId}.`,
                timestamp: Date.now()
              }]);
            }, 500);
          }
        });
      }

    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: MessageRole.MODEL,
        text: "Error: Connection interrupted.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const removeChild = (childId: string) => {
    setChildren(prev => prev.filter(c => c.id !== childId));
  };

  // Determine border color based on depth for visual distinction
  const borderColor = config.depth === 0 ? 'border-cyber-cyan' : config.depth % 2 === 0 ? 'border-purple-500' : 'border-green-500';
  const bgColor = config.depth === 0 ? 'bg-cyber-900' : 'bg-cyber-800';

  return (
    <div className={`
      flex flex-col 
      rounded-xl border ${borderColor} border-opacity-50
      shadow-2xl overflow-hidden
      transition-all duration-300
      ${config.depth > 0 ? 'mt-4 ml-4' : 'h-full'}
      ${!isExpanded ? 'h-auto' : ''}
    `}>
      
      {/* Header */}
      <div className={`
        flex items-center justify-between px-4 py-2 
        bg-cyber-700 bg-opacity-50 backdrop-blur-sm
        border-b border-white/10
      `}>
        <div className="flex items-center gap-2">
          <Terminal size={18} className={config.depth === 0 ? "text-cyber-cyan" : "text-cyber-pink"} />
          <span className="font-mono font-bold text-sm tracking-wider uppercase">
            {config.name} <span className="text-xs opacity-50">:: depth_{config.depth}</span>
          </span>
        </div>
        
        <div className="flex items-center gap-2">
           <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="hover:text-cyber-cyan transition-colors"
          >
            {isExpanded ? <MinusCircle size={18} /> : <PlusCircle size={18} />}
          </button>
          {onRemove && (
            <button 
              onClick={() => onRemove(config.id)}
              className="hover:text-red-500 transition-colors"
            >
              <div className="text-xs font-mono">[KILL]</div>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {isExpanded && (
        <div className={`flex flex-col ${config.depth === 0 ? 'h-full' : 'h-[500px]'}`}>
          
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-black/20">
             {/* Render Messages */}
            {messages.map((m) => (
              m.role === MessageRole.SYSTEM ? (
                <div key={m.id} className="text-xs font-mono text-green-400 opacity-70 py-1">
                  {m.text}
                </div>
              ) : (
                <ChatMessage key={m.id} message={m} />
              )
            ))}

            {isTyping && (
                <div className="flex items-center gap-2 text-cyber-cyan text-xs font-mono animate-pulse">
                    <Loader2 size={12} className="animate-spin"/>
                    <span>Computing response...</span>
                </div>
            )}
            
            {/* Render Children Recursively */}
            {children.length > 0 && (
              <div className="mt-6 pt-4 border-t border-dashed border-white/10 pl-2">
                <div className="text-xs font-mono text-gray-500 mb-2 uppercase flex items-center gap-2">
                    <Code2 size={12} />
                    Sub-Processes (Children)
                </div>
                {children.map(child => (
                  <RecursiveChatbot 
                    key={child.id} 
                    config={child} 
                    onRemove={removeChild} 
                  />
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form 
            onSubmit={handleSendMessage}
            className="p-3 bg-cyber-800 border-t border-white/5 flex gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Command ${config.name}...`}
              className="flex-1 bg-cyber-900 border border-cyber-700 rounded px-3 py-2 text-sm font-mono focus:outline-none focus:border-cyber-cyan text-white placeholder-gray-600 transition-colors"
            />
            <button 
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="bg-cyber-cyan/10 border border-cyber-cyan text-cyber-cyan hover:bg-cyber-cyan hover:text-black transition-all px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};