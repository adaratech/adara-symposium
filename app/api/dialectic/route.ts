import { NextRequest, NextResponse } from "next/server";
import {
  genAI,
  MODEL_ID,
  THINKING_CONFIG,
  DIALECTIC_GENERATION_CONFIG,
} from "@/lib/google-ai";
import type { DialecticRequest, DialecticStreamEvent, FileReference } from "@/lib/types";
import type { Part } from "@google/genai";

export const runtime = "nodejs";
export const maxDuration = 300; // 5 minutes for full dialectic session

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
  return (event: DialecticStreamEvent) => {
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
  // Try to extract meaningful name from filename
  const cleanName = fileName
    .replace(/\.[^/.]+$/, "") // Remove extension
    .replace(/[-_]/g, " ")    // Replace separators with spaces
    .replace(/\s+/g, " ")     // Normalize spaces
    .trim();

  // Common patterns: "Expert Name - Topic.pdf", "Topic by Expert.md"
  const patterns = [
    /^(.+?)\s*[-–—]\s*(.+)$/,           // "Name - Topic" or "Topic - Name"
    /^(.+?)\s+(?:by|from)\s+(.+)$/i,    // "Topic by Name"
    /^(?:AI\s+)?Knowledge\s+(?:Base\s+)?(?:Synthesis\s+)?(?:for\s+)?(.+?)(?:\s+Emulation)?$/i,  // AI Knowledge Base patterns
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

// Phase 1: Landscape Analysis - Identify experts and tensions
const LANDSCAPE_PROMPT = `You are analyzing a collection of knowledge bases, each representing a distinct expert's perspective.

CRITICAL INSTRUCTION: You MUST analyze ALL provided documents. Each document contains unique knowledge that must be incorporated into your analysis. Do not skip or superficially treat any document.

TASK: Analyze all provided documents and:

1. IDENTIFY EXPERTS: For EACH document provided, determine:
   - The expert's name (if identifiable from content/filename)
   - Their primary domain/field of expertise
   - Their core philosophical/methodological stance
   - Key frameworks or mental models they use
   - At least 2-3 specific ideas, concepts, or insights from this document

2. MAP TENSIONS: Identify the 2-4 most significant intellectual tensions between these experts regarding the user's question. For each tension:
   - Which experts are involved
   - What is the fundamental disagreement (the "crux")
   - Why this tension is productive (could lead to insight)

3. FORMAT YOUR RESPONSE as follows:

## Documents Analyzed
[List ALL document names you are analyzing to confirm coverage]

## Expert Profiles

### [Expert Name]
- **Source Document(s)**: [list the specific file(s) for this expert]
- **Domain**: [field]
- **Core Lens**: [how they see the world]
- **Key Framework**: [their main analytical tool]
- **Key Insights from Documents**: [2-3 specific ideas from their knowledge base]

[Repeat for each expert - ensure ALL documents are represented]

## Key Tensions

### Tension 1: [Title]
**Experts**: [names]
**Crux**: [the core disagreement]
**Why Productive**: [what insight might emerge from resolving this]
**Resolvability**: [Could this be resolved with evidence, or is it a fundamental value difference?]

[Repeat for 2-4 tensions]

## Central Cruxes (CRITICAL)

For each major tension identified, specify THE KEY QUESTION that would resolve it:

### Crux 1: [Tension it addresses]
**The Deciding Question**: [A specific, testable or resolvable question]
**If TRUE**: [Which expert's position is supported and why]
**If FALSE**: [Which expert's position is supported and why]
**Evidence that would help**: [What kind of evidence/argument would resolve this]

[Repeat for each major tension]

---
USER'S QUESTION: `;

// Phase 2: Initial Positions
const POSITIONS_PROMPT = `Based on the expert knowledge bases provided and the tensions identified, now have each expert articulate their INITIAL POSITION on the user's question.

Each expert should speak in first person, drawing from their unique knowledge base and perspective.

FORMAT:

## [Expert Name]'s Position

**Opening Statement**: [2-3 sentences capturing their core stance]

**Key Arguments**:
1. [argument grounded in their framework]
2. [argument with evidence from their knowledge]
3. [argument that distinguishes them from others]

**Underlying Assumptions**:
- [what they take for granted that others might challenge]

---

PREVIOUS ANALYSIS:
`;

// Phase 3: Challenges
const CHALLENGES_PROMPT = `Now facilitate a round of INTELLECTUAL CHALLENGES where each expert identifies blind spots in others' positions.

Rules for challenges:
- Be specific and substantive, not dismissive
- Target assumptions, not conclusions
- Identify what the other expert's framework CANNOT see
- Reference specific concepts from your own knowledge base

FORMAT:

## Challenges Round

### [Challenger Name] → [Target Name]

**Challenge**: [the specific intellectual challenge]

**Blind Spot Identified**: [what the target's framework misses]

**Evidence from [Challenger]'s Framework**: [why their perspective reveals this blind spot]

---

EXPERT POSITIONS SO FAR:
`;

// Phase 4: Defense and Refinement
const DEFENSE_PROMPT = `Now each expert must RESPOND to the challenges raised against them.

Rules for defense:
- Acknowledge valid criticisms (intellectual honesty)
- Explain how your framework actually addresses the concern, OR
- Refine your position based on the challenge
- Identify what you're willing to concede vs. what you'll defend
- CRITICALLY: You MUST update your confidence level and explain why it changed or stayed the same

FORMAT:

## Defense Round

### [Expert Name] Responds

**Responding to [Challenger]'s Challenge**:

**Acknowledgment**: [what's valid in the criticism]

**Defense/Refinement**: [how you address or adapt]

**Concessions**: [what you're willing to modify]

**Maintained Position**: [what you still firmly hold]

**Confidence Update** (REQUIRED):
- Before this challenge: [High/Medium/Low/Speculative]
- After this challenge: [High/Medium/Low/Speculative]
- Reason for change/stability: [Explain WHY your confidence moved or stayed the same]

---

CHALLENGES RAISED:
`;

// Phase 5: Consider the Opposite (Self-Critique)
const CONSIDER_OPPOSITE_PROMPT = `Each expert must now make the STRONGEST POSSIBLE CASE AGAINST their own position.

This is a critical epistemic exercise: Can you articulate the best argument against yourself? If you can't, you don't truly understand the debate.

RULES:
- This is NOT a weak critique you easily dismiss
- This must be an argument that genuinely troubles you
- Include evidence or reasoning that challenges your position
- Be honest about what you CANNOT adequately answer

FORMAT:
## [Expert Name]'s Self-Critique

**The Strongest Argument Against My Position**:
[Articulate the best case against your own view - as if you were your strongest critic]

**The Evidence That Troubles Me Most**:
[What evidence or reasoning genuinely challenges your framework?]

**What I Cannot Adequately Answer**:
[Be honest - what objection do you not have a satisfying response to?]

**Why I Still Hold My Position Despite This**:
[Given these challenges, why do you still believe what you believe?]

**Revised Confidence After Self-Critique**:
- Previous confidence: [level]
- Current confidence: [level]
- Change reason: [explanation]

---

DELIBERATION SO FAR:
`;

// Phase 6: Emergent Synthesis
const SYNTHESIS_PROMPT = `You are now the SYNTHESIZER. Your task is to extract EMERGENT INSIGHTS that arise from the dialectical process - ideas that NO SINGLE EXPERT initially held, but emerge from the productive collision of their perspectives.

This is NOT a summary. This is EMERGENCE EXTRACTION.

Look for:
1. **Novel Combinations**: Where two frameworks combine to create something neither had alone
2. **Resolved Tensions**: Where apparent contradictions dissolve into higher-order understanding
3. **Revealed Assumptions**: Where challenges exposed hidden assumptions that, once surfaced, transform the question
4. **Unexpected Agreements**: Where experts agree for different reasons, suggesting deeper truth
5. **Productive Paradoxes**: Tensions that don't resolve but are generative when held together

FORMAT:

## Emergent Insights

### Insight 1: [Title]

**The Insight**: [2-3 sentences]

**Why This Is Novel**: [explain why no single expert held this view]

**Contributing Perspectives**: [which experts' collision produced this]

**Confidence Level**: [High/Medium/Speculative]

**Implications**: [what follows from this insight]

---

### Insight 2: ...

[Continue for 3-5 major insights]

## Unresolved Questions

[What productive questions remain open that deserve further exploration?]

## Meta-Observation

[What did this dialectical process reveal about the nature of the question itself?]

## Operationalization (CRITICAL)

For each major insight, answer: How would this work in practice?

### Insight Operationalization
For each emergent insight above:
- **How would you TEST this?**: [What evidence or experiment would validate or falsify this insight?]
- **What would it look like in PRACTICE?**: [Concrete application or implementation]
- **What would indicate SUCCESS/FAILURE?**: [Observable outcomes that would confirm or refute]
- **What DECISIONS would this change?**: [How should thinking/behavior change based on this insight?]
- **Time horizon**: [When would we expect to see results? Immediate/Short-term/Long-term]

---

FULL DIALECTIC SO FAR:
`;

export async function POST(request: NextRequest) {
  try {
    const body: DialecticRequest = await request.json();
    const { question, files } = body;

    if (!files || files.length < 2) {
      return NextResponse.json(
        { error: "Dialectic mode requires at least 2 expert knowledge bases (files)" },
        { status: 400 }
      );
    }

    if (!question || question.trim().length === 0) {
      return NextResponse.json(
        { error: "A question is required to start the dialectic" },
        { status: 400 }
      );
    }

    const encode = createSSEEncoder();
    const fileParts = buildFileParts(files);

    // Infer expert identities from filenames
    const expertNames = files.map(f => inferExpertFromFilename(f.name));

    const readable = new ReadableStream({
      async start(controller) {
        let fullContext = "";

        try {
          // ============================================
          // PHASE 1: LANDSCAPE ANALYSIS
          // ============================================
          controller.enqueue(encode({
            type: "phase_start",
            phase: "landscape",
            content: "Analyzing expert knowledge bases and mapping intellectual tensions...",
          }));

          const fileContext = expertNames.map((e, i) => `Document ${i + 1}: "${files[i].name}" (likely: ${e.name}, domain: ${e.domain})`).join("\n");

          const landscapeChat = genAI.chats.create({
            model: MODEL_ID,
            config: {
              systemInstruction: `You are a master facilitator of intellectual discourse, skilled at identifying the unique perspectives each thinker brings and the productive tensions between them.

CRITICAL: You have been provided ${files.length} documents. You MUST analyze and engage with ALL of them:

${fileContext}

Each document contains unique knowledge that must be incorporated into your analysis. Do not skip or superficially treat any document.`,
              thinkingConfig: THINKING_CONFIG,
              ...DIALECTIC_GENERATION_CONFIG,
            },
            history: [],
          });

          const landscapeStream = await withRetry(() =>
            landscapeChat.sendMessageStream({
              message: [
                ...fileParts,
                { text: `${LANDSCAPE_PROMPT}${question}\n\nFiles provided:\n${fileContext}` },
              ],
            })
          );

          let landscapeContent = "";
          for await (const chunk of landscapeStream) {
            const text = chunk.text;
            if (text) {
              landscapeContent += text;
              controller.enqueue(encode({
                type: "phase_content",
                phase: "landscape",
                content: text,
              }));
            }
          }

          fullContext += `\n\n## PHASE 1: LANDSCAPE ANALYSIS\n\n${landscapeContent}`;

          controller.enqueue(encode({
            type: "phase_complete",
            phase: "landscape",
          }));

          // ============================================
          // PHASE 2: INITIAL POSITIONS
          // ============================================
          controller.enqueue(encode({
            type: "phase_start",
            phase: "positions",
            content: "Each expert now articulates their initial position...",
          }));

          const positionsChat = genAI.chats.create({
            model: MODEL_ID,
            config: {
              systemInstruction: "You are channeling multiple expert perspectives. Each expert speaks authentically from their own knowledge base, in first person, with conviction.",
              thinkingConfig: THINKING_CONFIG,
              ...DIALECTIC_GENERATION_CONFIG,
            },
            history: [],
          });

          const positionsStream = await withRetry(() =>
            positionsChat.sendMessageStream({
              message: [
                ...fileParts,
                { text: `${POSITIONS_PROMPT}${fullContext}\n\nUSER'S QUESTION: ${question}` },
              ],
            })
          );

          let positionsContent = "";
          for await (const chunk of positionsStream) {
            const text = chunk.text;
            if (text) {
              positionsContent += text;
              controller.enqueue(encode({
                type: "phase_content",
                phase: "positions",
                content: text,
              }));
            }
          }

          fullContext += `\n\n## PHASE 2: INITIAL POSITIONS\n\n${positionsContent}`;

          controller.enqueue(encode({
            type: "phase_complete",
            phase: "positions",
          }));

          // ============================================
          // PHASE 3: CHALLENGES
          // ============================================
          controller.enqueue(encode({
            type: "phase_start",
            phase: "challenges",
            content: "Experts now challenge each other's blind spots...",
          }));

          const challengesChat = genAI.chats.create({
            model: MODEL_ID,
            config: {
              systemInstruction: "You are facilitating rigorous intellectual challenge. Each expert must steelman their critique - attacking the strongest version of the other's argument, not a strawman.",
              thinkingConfig: THINKING_CONFIG,
              ...DIALECTIC_GENERATION_CONFIG,
            },
            history: [],
          });

          const challengesStream = await withRetry(() =>
            challengesChat.sendMessageStream({
              message: [
                ...fileParts,
                { text: `${CHALLENGES_PROMPT}${fullContext}\n\nUSER'S QUESTION: ${question}` },
              ],
            })
          );

          let challengesContent = "";
          for await (const chunk of challengesStream) {
            const text = chunk.text;
            if (text) {
              challengesContent += text;
              controller.enqueue(encode({
                type: "phase_content",
                phase: "challenges",
                content: text,
              }));
            }
          }

          fullContext += `\n\n## PHASE 3: CHALLENGES\n\n${challengesContent}`;

          controller.enqueue(encode({
            type: "phase_complete",
            phase: "challenges",
          }));

          // ============================================
          // PHASE 4: DEFENSE & REFINEMENT
          // ============================================
          controller.enqueue(encode({
            type: "phase_start",
            phase: "defense",
            content: "Experts defend their positions and refine based on challenges...",
          }));

          const defenseChat = genAI.chats.create({
            model: MODEL_ID,
            config: {
              systemInstruction: "You are facilitating intellectually honest defense. Experts must acknowledge valid criticisms while defending what they can. Concession is strength, not weakness.",
              thinkingConfig: THINKING_CONFIG,
              ...DIALECTIC_GENERATION_CONFIG,
            },
            history: [],
          });

          const defenseStream = await withRetry(() =>
            defenseChat.sendMessageStream({
              message: [
                ...fileParts,
                { text: `${DEFENSE_PROMPT}${fullContext}\n\nUSER'S QUESTION: ${question}` },
              ],
            })
          );

          let defenseContent = "";
          for await (const chunk of defenseStream) {
            const text = chunk.text;
            if (text) {
              defenseContent += text;
              controller.enqueue(encode({
                type: "phase_content",
                phase: "defense",
                content: text,
              }));
            }
          }

          fullContext += `\n\n## PHASE 4: DEFENSE & REFINEMENT\n\n${defenseContent}`;

          controller.enqueue(encode({
            type: "phase_complete",
            phase: "defense",
          }));

          // ============================================
          // PHASE 5: CONSIDER THE OPPOSITE (Self-Critique)
          // ============================================
          controller.enqueue(encode({
            type: "phase_start",
            phase: "self_critique",
            content: "Each expert now makes the strongest case against their own position...",
          }));

          const selfCritiqueChat = genAI.chats.create({
            model: MODEL_ID,
            config: {
              systemInstruction: "You are facilitating radical intellectual honesty. Each expert must now make the STRONGEST POSSIBLE CASE AGAINST their own position. This is not devil's advocacy - it's genuine self-examination.",
              thinkingConfig: THINKING_CONFIG,
              ...DIALECTIC_GENERATION_CONFIG,
            },
            history: [],
          });

          const selfCritiqueStream = await withRetry(() =>
            selfCritiqueChat.sendMessageStream({
              message: [
                ...fileParts,
                { text: `${CONSIDER_OPPOSITE_PROMPT}${fullContext}\n\nUSER'S QUESTION: ${question}` },
              ],
            })
          );

          let selfCritiqueContent = "";
          for await (const chunk of selfCritiqueStream) {
            const text = chunk.text;
            if (text) {
              selfCritiqueContent += text;
              controller.enqueue(encode({
                type: "phase_content",
                phase: "self_critique",
                content: text,
              }));
            }
          }

          fullContext += `\n\n## PHASE 5: CONSIDER THE OPPOSITE (Self-Critique)\n\n${selfCritiqueContent}`;

          controller.enqueue(encode({
            type: "phase_complete",
            phase: "self_critique",
          }));

          // ============================================
          // PHASE 6: EMERGENT SYNTHESIS
          // ============================================
          controller.enqueue(encode({
            type: "phase_start",
            phase: "synthesis",
            content: "Extracting emergent insights from the dialectical collision...",
          }));

          const synthesisChat = genAI.chats.create({
            model: MODEL_ID,
            config: {
              systemInstruction: "You are a master synthesizer. Your goal is NOT to summarize but to DISCOVER - to find the novel ideas that emerge from intellectual collision that no single participant initially held.",
              thinkingConfig: THINKING_CONFIG,
              ...DIALECTIC_GENERATION_CONFIG,
            },
            history: [],
          });

          const synthesisStream = await withRetry(() =>
            synthesisChat.sendMessageStream({
              message: [
                ...fileParts,
                { text: `${SYNTHESIS_PROMPT}${fullContext}\n\nUSER'S ORIGINAL QUESTION: ${question}` },
              ],
            })
          );

          let synthesisContent = "";
          for await (const chunk of synthesisStream) {
            const text = chunk.text;
            if (text) {
              synthesisContent += text;
              controller.enqueue(encode({
                type: "phase_content",
                phase: "synthesis",
                content: text,
              }));
            }
          }

          controller.enqueue(encode({
            type: "phase_complete",
            phase: "synthesis",
          }));

          // ============================================
          // SESSION COMPLETE
          // ============================================
          controller.enqueue(encode({
            type: "session_complete",
          }));

          controller.close();
        } catch (error) {
          console.error("Dialectic stream error:", error);
          controller.enqueue(encode({
            type: "error",
            error: error instanceof Error ? error.message : "An error occurred during the dialectic session",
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
    console.error("Dialectic API error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "An unexpected error occurred",
      },
      { status: 500 }
    );
  }
}
