import React, { useState, useRef, useEffect } from 'react';
import { SendIcon } from './Icons';

interface ChatInputProps {
  onSend: (text: string) => void;
  isLoading: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, isLoading }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim() || isLoading) return;
    onSend(text.trim());
    setText('');
    
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full bg-slate-900 border-t border-slate-800 p-4 pb-6 md:pb-8">
      <div className="max-w-4xl mx-auto relative flex items-end gap-2 bg-slate-800 rounded-xl p-2 border border-slate-700 focus-within:border-indigo-500 transition-colors shadow-lg">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask Gemini anything..."
          disabled={isLoading}
          rows={1}
          className="w-full bg-transparent text-slate-100 placeholder-slate-400 text-base p-2.5 resize-none focus:outline-none max-h-[150px] overflow-y-auto"
        />
        <button
          onClick={() => handleSubmit()}
          disabled={!text.trim() || isLoading}
          className={`
            p-2.5 rounded-lg mb-0.5 transition-all duration-200
            ${!text.trim() || isLoading 
              ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md active:scale-95'
            }
          `}
          aria-label="Send message"
        >
          <SendIcon className="w-5 h-5" />
        </button>
      </div>
      <p className="text-center text-xs text-slate-500 mt-2">
        Gemini 2.5 Flash can make mistakes. Consider checking important information.
      </p>
    </div>
  );
};
