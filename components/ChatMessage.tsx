import React from 'react';
import { Message } from '../types';
import { BotIcon, UserIcon } from './Icons';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6 group`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`
          flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center 
          shadow-lg border border-slate-700
          ${isUser ? 'bg-indigo-600 text-white' : 'bg-emerald-600 text-white'}
        `}>
          {isUser ? <UserIcon className="w-5 h-5 md:w-6 md:h-6" /> : <BotIcon className="w-5 h-5 md:w-6 md:h-6" />}
        </div>

        {/* Message Bubble */}
        <div className={`
          flex flex-col
          ${isUser ? 'items-end' : 'items-start'}
        `}>
          <div className={`
            px-4 py-3 rounded-2xl shadow-md text-sm md:text-base leading-relaxed break-words whitespace-pre-wrap
            ${isUser 
              ? 'bg-indigo-600 text-white rounded-tr-sm' 
              : isError
                ? 'bg-red-900/50 border border-red-700 text-red-200 rounded-tl-sm'
                : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-tl-sm'
            }
          `}>
            {message.text}
            {message.isStreaming && (
              <span className="inline-block w-2 h-4 ml-1 align-middle bg-slate-400 cursor-blink"></span>
            )}
          </div>
          <span className="text-xs text-slate-500 mt-1 px-1">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};
