import { GoogleGenAI, Chat } from "@google/genai";

// Initialize the client outside to avoid recreation, utilizing the environment variable
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Creates a new chat session with the specified model and system instructions.
 */
export const createChatSession = (): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: "You are a helpful, concise, and intelligent AI assistant. You answer questions clearly and accurately. Use Markdown formatting for code blocks and lists where appropriate.",
    },
  });
};

/**
 * Helper to generate a unique ID for messages
 */
export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};
