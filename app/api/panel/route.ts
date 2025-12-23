import { NextRequest, NextResponse } from "next/server";
import {
  genAI,
  MODEL_ID,
  THINKING_CONFIG,
  DIALECTIC_GENERATION_CONFIG,
} from "@/lib/google-ai";
import type { PanelRequest, PanelStreamEvent, FileReference } from "@/lib/types";
import type { Part } from "@google/genai";

export const runtime = "nodejs";
export const maxDuration = 300; // 5 minutes for full panel session

// Retry helper with exponential backoff for transient errors
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelayMs: number = 8000  // 8 seconds base delay for rate limit recovery
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      // Check if it's a retryable error (503, 429, quota exceeded)
      const isRetryable =
        error instanceof Error &&
        (error.message.includes("503") ||
         error.message.includes("429") ||
         error.message.includes("RESOURCE_EXHAUSTED") ||
         error.message.includes("quota") ||
         error.message.includes("overloaded") ||
         error.message.includes("UNAVAILABLE"));

      if (!isRetryable || attempt === maxRetries - 1) {
        throw error;
      }

      // Exponential backoff: 1s, 2s, 4s, ...
      const delay = baseDelayMs * Math.pow(2, attempt);
      console.log(`Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms due to: ${error.message}`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

// Helper to send SSE events
function createSSEEncoder() {
  const encoder = new TextEncoder();
  return (event: PanelStreamEvent) => {
    return encoder.encode(`data: ${JSON.stringify(event)}\n\n`);
  };
}

// Build file parts for Gemini
function buildFileParts(files: FileReference[]): Part[] {
  return files.map((f) => ({
    fileData: {
      fileUri: f.uri,
      mimeType: f.mimeType,
    },
  }));
}

// Expert analysis prompt
const EXPERT_ANALYSIS_PROMPT = `You are an expert analyst with deep knowledge contained in the provided documents.

CRITICAL INSTRUCTION: You MUST draw insights from ALL documents provided to you. Each document in your knowledge base contains valuable information that should inform your analysis. Before providing your analysis, acknowledge which documents you are drawing from.

Your task is to analyze the following question from YOUR unique perspective, drawing from ALL your knowledge base documents. Provide a thorough, well-structured analysis.

Your analysis should include:

0. **Documents Consulted**: List ALL document names you are analyzing to confirm you are drawing from your complete knowledge base.

1. **Executive Summary**: A brief overview of your key findings (2-3 sentences)

2. **Key Insights**: What are the most important points from your expertise? List 3-5 insights with explanations. Reference specific documents where appropriate.

3. **Relevant Context**: What background information from your knowledge base is relevant to this question? Draw from multiple documents.

4. **Analysis**: Provide your detailed analysis, referencing specific information from your documents. Ensure you incorporate insights from each document in your knowledge base.

5. **Recommendations/Conclusions**: What conclusions or recommendations do you draw based on your expertise?

6. **Limitations & Caveats**: What aspects of the question fall outside your expertise or require additional information?

Be thorough but focused. Write in first person as the expert. Use clear markdown formatting.

---

QUESTION: `;

export async function POST(request: NextRequest) {
  try {
    const body: PanelRequest = await request.json();
    const { question, experts, questionMaterials } = body;

    if (!experts || experts.length === 0) {
      return NextResponse.json(
        { error: "Panel mode requires at least one expert" },
        { status: 400 }
      );
    }

    if (!question || question.trim().length === 0) {
      return NextResponse.json(
        { error: "A question is required to start the panel" },
        { status: 400 }
      );
    }

    const encode = createSSEEncoder();

    // Build question materials parts (if any)
    const questionMaterialsParts = questionMaterials
      ? buildFileParts(questionMaterials)
      : [];

    const questionMaterialsNote = questionMaterials && questionMaterials.length > 0
      ? `\n\n[Additional context documents have been provided with this question: ${questionMaterials.map(m => m.name).join(", ")}]`
      : "";

    const readable = new ReadableStream({
      async start(controller) {
        try {
          // Process each expert sequentially
          for (const expert of experts) {
            console.log(`Starting analysis for expert: ${expert.name}`);

            controller.enqueue(encode({
              type: "expert_start",
              expertId: expert.id,
              expertName: expert.name,
            }));

            try {
              const expertFileParts = buildFileParts(expert.files);
              const documentList = expert.files.map(f => f.name).join(", ");

              const expertChat = genAI.chats.create({
                model: MODEL_ID,
                config: {
                  systemInstruction: `You are ${expert.name}, an expert whose knowledge comes from the provided documents. You have access to ${expert.files.length} document(s) that form your knowledge base:

DOCUMENTS IN YOUR KNOWLEDGE BASE:
${expert.files.map((f, i) => `${i + 1}. ${f.name}`).join("\n")}

CRITICAL: You MUST engage with and draw insights from ALL ${expert.files.length} documents listed above. Each document contains unique knowledge that should inform your analysis. Do not skip or superficially treat any document.

Respond authentically and thoroughly from this perspective, citing specific information from your documents when relevant.`,
                  thinkingConfig: THINKING_CONFIG,
                  ...DIALECTIC_GENERATION_CONFIG,
                },
                history: [],
              });

              const stream = await withRetry(() =>
                expertChat.sendMessageStream({
                  message: [
                    ...expertFileParts,
                    ...questionMaterialsParts,
                    { text: `${EXPERT_ANALYSIS_PROMPT}${question}${questionMaterialsNote}` },
                  ],
                })
              );

              for await (const chunk of stream) {
                const text = chunk.text;
                if (text) {
                  controller.enqueue(encode({
                    type: "expert_content",
                    expertId: expert.id,
                    content: text,
                  }));
                }
              }

              controller.enqueue(encode({
                type: "expert_complete",
                expertId: expert.id,
              }));

              console.log(`Completed analysis for expert: ${expert.name}`);

            } catch (expertError) {
              console.error(`Error processing expert ${expert.name}:`, expertError);
              controller.enqueue(encode({
                type: "error",
                expertId: expert.id,
                error: expertError instanceof Error ? expertError.message : "Analysis failed",
              }));
            }
          }

          controller.enqueue(encode({
            type: "session_complete",
          }));

          controller.close();
        } catch (error) {
          console.error("Panel stream error:", error);
          controller.enqueue(encode({
            type: "error",
            error: error instanceof Error ? error.message : "An error occurred",
          }));
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    console.error("Panel API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
