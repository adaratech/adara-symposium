import { NextRequest, NextResponse } from "next/server";
import {
  genAI,
  MODEL_ID,
  THINKING_CONFIG,
  DIALECTIC_GENERATION_CONFIG,
} from "@/lib/google-ai";
import type { EnhancedRequest, EnhancedStreamEvent, FileReference } from "@/lib/types";
import type { Part } from "@google/genai";
import {
  QUESTION_ANALYSIS_SYSTEM,
  QUESTION_ANALYSIS_PROMPT,
  ENHANCED_LANDSCAPE_SYSTEM,
  ENHANCED_LANDSCAPE_PROMPT,
  POSITIONS_SYSTEM,
  POSITIONS_PROMPT,
  STEELMANNING_CHALLENGE_SYSTEM,
  STEELMANNING_CHALLENGE_PROMPT,
  DEFENSE_SYSTEM,
  DEFENSE_PROMPT,
  CONVERGENCE_CHECK_PROMPT,
  CONSIDER_OPPOSITE_SYSTEM,
  CONSIDER_OPPOSITE_PROMPT,
  PRE_MORTEM_SYSTEM,
  PRE_MORTEM_PROMPT,
  ENHANCED_SYNTHESIS_SYSTEM,
  ENHANCED_SYNTHESIS_PROMPT,
  META_ANALYSIS_SYSTEM,
  META_ANALYSIS_PROMPT,
} from "@/lib/prompts/enhanced-prompts";
import { mergeConfig, type EnhancedSymposiumConfig } from "@/lib/config/enhanced-config";

export const runtime = "nodejs";
export const maxDuration = 300; // 5 minutes for full enhanced session

// Retry helper with exponential backoff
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

      const delay = baseDelayMs * Math.pow(2, attempt);
      console.log(`Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

// Helper to send SSE events
function createSSEEncoder() {
  const encoder = new TextEncoder();
  return (event: EnhancedStreamEvent) => {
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

// Extract expert identity from filename
function inferExpertFromFilename(fileName: string): { name: string; domain: string } {
  const cleanName = fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const patterns = [
    /^(.+?)\s*[-–—]\s*(.+)$/,
    /^(.+?)\s+(?:by|from)\s+(.+)$/i,
    /^(?:AI\s+)?Knowledge\s+(?:Base\s+)?(?:Synthesis\s+)?(?:for\s+)?(.+?)(?:\s+Emulation)?$/i,
  ];

  for (const pattern of patterns) {
    const match = cleanName.match(pattern);
    if (match) {
      return {
        name: match[1].trim(),
        domain: match[2]?.trim() || "General",
      };
    }
  }

  return {
    name: cleanName || "Expert",
    domain: "General",
  };
}

// Run a single phase and stream results
async function runPhase(
  controller: ReadableStreamDefaultController,
  encode: (event: EnhancedStreamEvent) => Uint8Array,
  fileParts: Part[],
  systemInstruction: string,
  prompt: string,
  context: string,
  question: string,
  phaseType: EnhancedStreamEvent["phase"],
  startMessage: string,
  eventPrefix: "phase" | "question_analysis" | "deliberation_round" | "self_critique" | "pre_mortem" | "synthesis" | "meta_analysis" = "phase",
  round?: number
): Promise<string> {
  // Send start event
  controller.enqueue(encode({
    type: `${eventPrefix}_start` as EnhancedStreamEvent["type"],
    phase: phaseType,
    round,
    content: startMessage,
  }));

  const chat = genAI.chats.create({
    model: MODEL_ID,
    config: {
      systemInstruction,
      thinkingConfig: THINKING_CONFIG,
      ...DIALECTIC_GENERATION_CONFIG,
    },
    history: [],
  });

  const fullPrompt = context
    ? `${prompt}\n\n---\nPREVIOUS CONTEXT:\n${context}\n\n---\nUSER'S QUESTION: ${question}`
    : `${prompt}${question}`;

  const stream = await withRetry(() =>
    chat.sendMessageStream({
      message: [
        ...fileParts,
        { text: fullPrompt },
      ],
    })
  );

  let content = "";
  for await (const chunk of stream) {
    const text = chunk.text;
    if (text) {
      content += text;
      controller.enqueue(encode({
        type: `${eventPrefix}_content` as EnhancedStreamEvent["type"],
        phase: phaseType,
        round,
        content: text,
      }));
    }
  }

  controller.enqueue(encode({
    type: `${eventPrefix}_complete` as EnhancedStreamEvent["type"],
    phase: phaseType,
    round,
  }));

  return content;
}

// Check convergence between rounds
async function checkConvergence(
  fileParts: Part[],
  context: string,
  question: string
): Promise<{ shouldContinue: boolean; convergenceScore: number; reason: string }> {
  const chat = genAI.chats.create({
    model: MODEL_ID,
    config: {
      systemInstruction: "You analyze deliberation progress to determine if more rounds are needed.",
      thinkingConfig: { thinkingBudget: 4000 },
      maxOutputTokens: 2000,
      temperature: 0.3,
    },
    history: [],
  });

  const response = await withRetry(() =>
    chat.sendMessage({
      message: [
        ...fileParts,
        { text: `${CONVERGENCE_CHECK_PROMPT}\n\n---\nDELIBERATION SO FAR:\n${context}\n\n---\nQUESTION: ${question}` },
      ],
    })
  );

  const text = response.text || "";

  // Parse convergence score from response
  const scoreMatch = text.match(/Convergence Score[:\s]*([0-9.]+)/i);
  const convergenceScore = scoreMatch ? parseFloat(scoreMatch[1]) : 0.5;

  // Check recommendation
  const shouldContinue = text.toLowerCase().includes("recommendation: continue") ||
    text.toLowerCase().includes("needs_more_rounds");

  const reasonMatch = text.match(/Reason[:\s]*(\w+)/i);
  const reason = reasonMatch ? reasonMatch[1] : "unknown";

  return { shouldContinue, convergenceScore, reason };
}

export async function POST(request: NextRequest) {
  try {
    const body: EnhancedRequest = await request.json();
    const { question, files, config: userConfig } = body;

    if (!files || files.length < 2) {
      return NextResponse.json(
        { error: "Enhanced mode requires at least 2 expert knowledge bases" },
        { status: 400 }
      );
    }

    if (!question || question.trim().length === 0) {
      return NextResponse.json(
        { error: "A question is required" },
        { status: 400 }
      );
    }

    const config = mergeConfig(userConfig);
    const encode = createSSEEncoder();
    const fileParts = buildFileParts(files);
    const expertNames = files.map(f => inferExpertFromFilename(f.name));
    const fileContext = expertNames.map((e, i) =>
      `Document ${i + 1}: "${files[i].name}" (Expert: ${e.name}, Domain: ${e.domain})`
    ).join("\n");

    const readable = new ReadableStream({
      async start(controller) {
        let fullContext = "";

        try {
          // ============================================
          // PHASE 0: QUESTION ANALYSIS
          // ============================================
          if (config.enableQuestionAnalysis) {
            const questionAnalysisContent = await runPhase(
              controller,
              encode,
              fileParts,
              QUESTION_ANALYSIS_SYSTEM,
              QUESTION_ANALYSIS_PROMPT,
              "",
              question,
              "question_analysis",
              "Analyzing the question itself before expert engagement...",
              "question_analysis"
            );
            fullContext += `\n\n## PHASE 0: QUESTION ANALYSIS\n\n${questionAnalysisContent}`;
          }

          // ============================================
          // PHASE 1: LANDSCAPE ANALYSIS
          // ============================================
          const landscapeContent = await runPhase(
            controller,
            encode,
            fileParts,
            ENHANCED_LANDSCAPE_SYSTEM,
            `${ENHANCED_LANDSCAPE_PROMPT}\n\nFiles provided:\n${fileContext}`,
            fullContext,
            question,
            "landscape",
            "Mapping expert perspectives and intellectual tensions...",
            "phase"
          );
          fullContext += `\n\n## PHASE 1: LANDSCAPE ANALYSIS\n\n${landscapeContent}`;

          // ============================================
          // PHASE 2: INITIAL POSITIONS
          // ============================================
          const positionsContent = await runPhase(
            controller,
            encode,
            fileParts,
            POSITIONS_SYSTEM,
            POSITIONS_PROMPT,
            fullContext,
            question,
            "positions",
            "Each expert articulates their initial position with confidence levels...",
            "phase"
          );
          fullContext += `\n\n## PHASE 2: INITIAL POSITIONS\n\n${positionsContent}`;

          // ============================================
          // PHASE 3: ITERATIVE DELIBERATION
          // ============================================
          let round = 0;
          let shouldContinue = true;
          let terminationReason = "";

          while (shouldContinue && round < config.maxDeliberationRounds) {
            round++;

            // Steelmanning Challenges
            const challengePrompt = config.enableSteelmanning
              ? STEELMANNING_CHALLENGE_PROMPT.replace("[N]", String(round))
              : STEELMANNING_CHALLENGE_PROMPT.replace("[N]", String(round));

            const challengesContent = await runPhase(
              controller,
              encode,
              fileParts,
              STEELMANNING_CHALLENGE_SYSTEM,
              challengePrompt,
              fullContext,
              question,
              "deliberation",
              `Deliberation Round ${round}: Steelmanning challenges...`,
              "deliberation_round",
              round
            );
            fullContext += `\n\n## DELIBERATION ROUND ${round} - CHALLENGES\n\n${challengesContent}`;

            // Defense & Response
            const defenseContent = await runPhase(
              controller,
              encode,
              fileParts,
              DEFENSE_SYSTEM,
              DEFENSE_PROMPT,
              fullContext,
              question,
              "deliberation",
              `Round ${round}: Experts respond and refine positions...`,
              "deliberation_round",
              round
            );
            fullContext += `\n\n## DELIBERATION ROUND ${round} - RESPONSES\n\n${defenseContent}`;

            // Check convergence (only if more rounds possible)
            if (round < config.maxDeliberationRounds) {
              const convergenceResult = await checkConvergence(fileParts, fullContext, question);

              controller.enqueue(encode({
                type: "convergence_check",
                round,
                structuredData: {
                  convergenceScore: convergenceResult.convergenceScore,
                  terminationReason: convergenceResult.reason,
                },
              }));

              shouldContinue = convergenceResult.shouldContinue &&
                convergenceResult.convergenceScore < config.convergenceThreshold;

              if (!shouldContinue) {
                terminationReason = convergenceResult.convergenceScore >= config.convergenceThreshold
                  ? "convergence"
                  : convergenceResult.reason;
              }
            } else {
              terminationReason = "budget_exhausted";
            }
          }

          fullContext += `\n\n[Deliberation ended after ${round} round(s). Reason: ${terminationReason}]`;

          // ============================================
          // PHASE 4: CONSIDER THE OPPOSITE (Self-Critique)
          // ============================================
          const selfCritiqueContent = await runPhase(
            controller,
            encode,
            fileParts,
            CONSIDER_OPPOSITE_SYSTEM,
            CONSIDER_OPPOSITE_PROMPT,
            fullContext,
            question,
            "self_critique",
            "Each expert now makes the strongest case against their own position...",
            "self_critique"
          );
          fullContext += `\n\n## PHASE 4: CONSIDER THE OPPOSITE (Self-Critique)\n\n${selfCritiqueContent}`;

          // ============================================
          // PHASE 5: PRE-MORTEM
          // ============================================
          if (config.enablePreMortem) {
            const preMortemContent = await runPhase(
              controller,
              encode,
              fileParts,
              PRE_MORTEM_SYSTEM,
              PRE_MORTEM_PROMPT,
              fullContext,
              question,
              "pre_mortem",
              "Conducting pre-mortem analysis: What could be wrong?",
              "pre_mortem"
            );
            fullContext += `\n\n## PHASE 5: PRE-MORTEM ANALYSIS\n\n${preMortemContent}`;
          }

          // ============================================
          // PHASE 6: ENHANCED SYNTHESIS
          // ============================================
          const synthesisContent = await runPhase(
            controller,
            encode,
            fileParts,
            ENHANCED_SYNTHESIS_SYSTEM,
            ENHANCED_SYNTHESIS_PROMPT,
            fullContext,
            question,
            "synthesis",
            "Synthesizing insights while preserving genuine disagreements...",
            "synthesis"
          );
          fullContext += `\n\n## PHASE 6: ENHANCED SYNTHESIS\n\n${synthesisContent}`;

          // ============================================
          // PHASE 7: META-ANALYSIS
          // ============================================
          if (config.enableMetaAnalysis) {
            const metaContent = await runPhase(
              controller,
              encode,
              fileParts,
              META_ANALYSIS_SYSTEM,
              META_ANALYSIS_PROMPT,
              fullContext,
              question,
              "meta_analysis",
              "Evaluating the quality of reasoning in this session...",
              "meta_analysis"
            );
            fullContext += `\n\n## PHASE 7: META-ANALYSIS\n\n${metaContent}`;
          }

          // ============================================
          // SESSION COMPLETE
          // ============================================
          controller.enqueue(encode({
            type: "session_complete",
          }));

          controller.close();
        } catch (error) {
          console.error("Enhanced dialectic stream error:", error);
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
    console.error("Enhanced API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
