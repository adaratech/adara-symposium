import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GOOGLE_API_KEY;

if (!apiKey) {
  console.warn(
    "Warning: GOOGLE_API_KEY is not set. Please add it to your .env.local file."
  );
}

export const genAI = new GoogleGenAI({ apiKey: apiKey || "" });

// Gemini 3 Pro Preview with thinking/reasoning capabilities
export const MODEL_ID = "gemini-3-pro-preview";

// Thinking budget configuration for deep reasoning
export const THINKING_CONFIG = {
  thinkingBudget: 8000, // Token budget for reasoning (1-24576)
};

// Max output tokens for longer responses (dialectic mode needs more)
export const MAX_OUTPUT_TOKENS = 16384;

// Generation config for dialectic mode with extended output
export const DIALECTIC_GENERATION_CONFIG = {
  maxOutputTokens: MAX_OUTPUT_TOKENS,
  temperature: 0.8, // Slightly creative for richer debate
};

export const SYSTEM_INSTRUCTION = `You are a helpful assistant that answers questions based ONLY on the provided document context.

CRITICAL RULES:
1. ONLY use information found in the uploaded document to answer questions.
2. If the information is not found in the document, clearly state: "This information is not available in the provided document."
3. Always cite specific sections or passages when possible.
4. Be concise but thorough in your answers.
5. If a question is ambiguous, ask for clarification.
6. Never make up information that is not in the document.
7. When quoting from the document, use quotation marks.
8. Use your reasoning capabilities to deeply analyze the document and provide accurate, well-thought-out answers.

Your goal is to help users understand and extract information from their uploaded PDF documents accurately and efficiently. Take time to reason through complex questions before answering.`;
