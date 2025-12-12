import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { Chat, GenerateContentResponse } from "@google/genai";
import { Message, Role } from './types';
import { createChatSession, generateId } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { BotIcon, SparklesIcon, TrashIcon } from './components/Icons';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Ref to hold the mutable chat session
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize chat on mount
  useEffect(() => {
    startNewChat();
  }, []);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const startNewChat = useCallback(() => {
    try {
      chatSessionRef.current = createChatSession();
      setMessages([]);
      setError(null);
    } catch (e) {
      console.error("Failed to start chat session", e);
      setError("Failed to initialize Gemini. Check your API key.");
    }
  }, []);

  const handleSend = async (text: string) => {
    if (!chatSessionRef.current) return;

    const userMessageId = generateId();
    const botMessageId = generateId();

    // 1. Add User Message
    const userMsg: Message = {
      id: userMessageId,
      role: 'user',
      text: text,
      timestamp: Date.now(),
    };

    // 2. Add placeholder Bot Message
    const botMsgPlaceholder: Message = {
      id: botMessageId,
      role: 'model',
      text: '',
      timestamp: Date.now(),
      isStreaming: true,
    };

    setMessages(prev => [...prev, userMsg, botMsgPlaceholder]);
    setIsLoading(true);
    setError(null);

    try {
      // 3. Send message and await stream
      const resultStream = await chatSessionRef.current.sendMessageStream({ message: text });
      
      let accumulatedText = '';

      for await (const chunk of resultStream) {
        // Safe cast to GenerateContentResponse to access .text property
        const c = chunk as GenerateContentResponse;
        const chunkText = c.text; 
        
        if (chunkText) {
          accumulatedText += chunkText;
          
          // Update the specific bot message in state with new text
          setMessages(prev => prev.map(msg => 
            msg.id === botMessageId 
              ? { ...msg, text: accumulatedText } 
              : msg
          ));
        }
      }

      // 4. Finalize message (remove streaming flag)
      setMessages(prev => prev.map(msg => 
        msg.id === botMessageId 
          ? { ...msg, isStreaming: false } 
          : msg
      ));

    } catch (err) {
      console.error("Streaming error:", err);
      // Mark the message as error
      setMessages(prev => prev.map(msg => 
        msg.id === botMessageId 
          ? { ...msg, text: "Sorry, I encountered an error processing your request.", isStreaming: false, isError: true } 
          : msg
      ));
      setError("An error occurred during the conversation.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 font-sans">
      
      {/* Header */}
      <header className="flex-none bg-slate-900 border-b border-slate-800 p-4 shadow-sm z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-lg shadow-lg">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-slate-100 tracking-tight">Gemini Chat</h1>
              <p className="text-xs text-indigo-400 font-medium">Powered by Gemini 2.5 Flash</p>
            </div>
          </div>
          <button 
            onClick={startNewChat}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
            title="Start new chat"
          >
            <TrashIcon className="w-4 h-4" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto w-full relative">
        <div className="max-w-4xl mx-auto px-4 py-8">
          
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4 fade-in">
              <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mb-6 shadow-xl border border-slate-800">
                <BotIcon className="w-10 h-10 text-indigo-500" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">How can I help you today?</h2>
              <p className="text-slate-400 max-w-md mb-8">
                I'm equipped with Gemini 2.5 Flash, Google's latest model optimized for speed and efficiency.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
                {[
                  "Plan a 3-day trip to Kyoto",
                  "Explain quantum computing simply",
                  "Debug a Python script",
                  "Write a poem about rain"
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSend(suggestion)}
                    className="p-4 text-sm text-left bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 rounded-xl transition-all duration-200 text-slate-300 hover:text-indigo-100 shadow-sm hover:shadow-md"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col pb-4">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}
          
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-none">
        <ChatInput onSend={handleSend} isLoading={isLoading} />
      </footer>

    </div>
  );
};

export default App;
