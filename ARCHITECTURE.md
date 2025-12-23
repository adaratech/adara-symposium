# Adara Symposium - Architecture

## Overview

Adara Symposium is a Next.js 16 application that enables multi-perspective knowledge synthesis through structured intellectual debate between AI-emulated experts. The system uploads expert knowledge bases (PDFs, documents, audio transcripts) and orchestrates dialectical exchanges to generate emergent insights that no single expert would produce alone.

**Core Philosophy**: True insight emerges not from isolated expertise, but from the productive tension between different perspectives rigorously examined.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS |
| UI Components | Custom design system with semantic color tokens |
| Animations | Framer Motion |
| Markdown | ReactMarkdown with prose styling |
| Icons | Lucide React |
| AI SDK | `@google/genai` (unified Node.js SDK v1.0+) |
| Model | `gemini-2.5-pro-preview-06-05` with Thinking Mode |
| File Management | Google AI File Manager API |
| Context Caching | Google AI Caching API |
| Streaming | Server-Sent Events (SSE) |

## Three Analysis Modes

Adara Symposium offers three distinct modes of analysis, each suited to different use cases:

### 1. Panel Mode
**Best for**: Quick parallel analysis from multiple perspectives

```
┌─────────────────────────────────────────────────────────────────┐
│                        PANEL MODE                                │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │ Expert 1 │  │ Expert 2 │  │ Expert 3 │  │ Expert N │        │
│  │ Analysis │  │ Analysis │  │ Analysis │  │ Analysis │        │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘        │
│       │             │             │             │                │
│       └─────────────┴──────┬──────┴─────────────┘                │
│                            ▼                                     │
│                   ┌─────────────────┐                            │
│                   │  Side-by-side   │                            │
│                   │  Expert Views   │                            │
│                   └─────────────────┘                            │
└─────────────────────────────────────────────────────────────────┘
```

- Each expert analyzes the question independently
- Parallel streaming for fast results
- No cross-expert dialogue
- Useful for gathering diverse perspectives quickly

### 2. Symposium Mode (Dialectic)
**Best for**: Structured debate with emergent synthesis

```
┌─────────────────────────────────────────────────────────────────┐
│                      SYMPOSIUM MODE                              │
│                     (6-Phase Dialectic)                          │
│                                                                  │
│  Phase 1: LANDSCAPE ──────────────────────────────────────────► │
│           Map tensions, identify cruxes between experts          │
│                                                                  │
│  Phase 2: POSITIONS ──────────────────────────────────────────► │
│           Each expert articulates initial stance                 │
│                                                                  │
│  Phase 3: CHALLENGES ─────────────────────────────────────────► │
│           Experts challenge each other's blind spots             │
│                                                                  │
│  Phase 4: DEFENSE ────────────────────────────────────────────► │
│           Experts defend, refine, update confidence              │
│                                                                  │
│  Phase 5: SELF-CRITIQUE ──────────────────────────────────────► │
│           Each expert argues AGAINST their own position          │
│                                                                  │
│  Phase 6: SYNTHESIS ──────────────────────────────────────────► │
│           Extract emergent insights + actionable guidance        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 3. Enhanced Mode
**Best for**: Rigorous evaluation with iterative deliberation

```
┌─────────────────────────────────────────────────────────────────┐
│                      ENHANCED MODE                               │
│                   (8-Phase Deep Analysis)                        │
│                                                                  │
│  Phase 0: QUESTION ANALYSIS ──────────────────────────────────► │
│           Examine the question itself before engaging experts    │
│                                                                  │
│  Phase 1: LANDSCAPE ──────────────────────────────────────────► │
│           Map perspectives with crux identification              │
│                                                                  │
│  Phase 2: POSITIONS ──────────────────────────────────────────► │
│           Initial stances with confidence levels                 │
│                                                                  │
│  Phase 3: ITERATIVE DELIBERATION ─────────────────────────────► │
│           Multiple rounds of steelmanning challenges & responses │
│           ┌─────────────────────────────────────────────────┐   │
│           │  Round N: Challenge → Response → Convergence    │   │
│           │           Check → Continue/Terminate            │   │
│           └─────────────────────────────────────────────────┘   │
│                                                                  │
│  Phase 4: SELF-CRITIQUE ──────────────────────────────────────► │
│           Each expert argues against their own position          │
│                                                                  │
│  Phase 5: PRE-MORTEM ─────────────────────────────────────────► │
│           Failure mode analysis: what could go wrong?            │
│                                                                  │
│  Phase 6: SYNTHESIS ──────────────────────────────────────────► │
│           Integrated insights with disagreement preservation     │
│                                                                  │
│  Phase 7: META-ANALYSIS ──────────────────────────────────────► │
│           Quality evaluation of the reasoning process itself     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Dialectical Methodology

The dialectical process implements best practices from forecasting research, adversarial collaboration, and structured analytic techniques:

### Key Epistemic Features

#### 1. Crux Identification
During the Landscape phase, the system identifies the **crux** of each disagreement—the single belief that, if changed, would most shift each expert's position. This focuses deliberation on high-leverage points rather than surface disagreements.

```
CRUX IDENTIFICATION FORMAT:
- The Crux: [Single sentence identifying the core belief]
- If Expert A came to believe X, they would shift to...
- If Expert B came to believe Y, they would shift to...
```

#### 2. Mandatory Confidence Updates
After each challenge-response cycle, experts must explicitly state how their confidence changed:

```
CONFIDENCE UPDATE FORMAT:
- Previous Confidence: [High/Medium/Low]
- Updated Confidence: [High/Medium/Low]
- What Changed: [Specific reason for the shift]
```

#### 3. Consider the Opposite (Self-Critique)
Before synthesis, each expert must make the **strongest possible case against their own position**:

```
SELF-CRITIQUE FORMAT:
- The Strongest Argument Against My Position: [...]
- The Evidence That Troubles Me Most: [...]
- What I Cannot Adequately Answer: [...]
- Why I Still Hold My Position Despite This: [...]
- Revised Confidence After Self-Critique: [...]
```

#### 4. Steelmanning Requirement (Enhanced Mode)
Challenges must first articulate the opponent's position in its **strongest form** before critiquing:

```
STEELMANNING FORMAT:
- [Opponent]'s Position at Its Strongest: [...]
- Why This Position Has Merit: [...]
- Nevertheless, the Critical Weakness Is: [...]
```

#### 5. Operationalization
The synthesis phase includes concrete guidance for action:

```
OPERATIONALIZATION FORMAT:
- Concrete Next Steps: [Actionable items]
- Decision Framework: [How different stances map to decisions]
- Trigger Points: [Conditions that would change conclusions]
```

#### 6. Convergence Tracking (Enhanced Mode)
The system monitors position convergence across rounds:
- **Convergence Score**: 0-100% measure of expert alignment
- **Termination Reasons**:
  - `convergence` - Experts have aligned
  - `stable_disagreement` - Genuine disagreement preserved
  - `budget_exhausted` - Max rounds reached

## Application Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                           │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                   EXPERT SETUP                           │    │
│  │  [Load from /experts folder]  [Manual Upload]            │    │
│  │                                                          │    │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐                  │    │
│  │  │Expert 1 │  │Expert 2 │  │Expert 3 │  [+ Add More]    │    │
│  │  │ 3 files │  │ 5 files │  │ 2 files │                  │    │
│  │  └─────────┘  └─────────┘  └─────────┘                  │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                   MODE SELECTION                         │    │
│  │  [Panel]     [Symposium]     [Enhanced]                  │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                   QUESTION INPUT                         │    │
│  │  "What approach should we take to..."                    │    │
│  │                                           [Start]        │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FILE UPLOAD PIPELINE                          │
│                                                                  │
│  1. Load expert folders from /experts/{ExpertName}/             │
│  2. Upload each file to Google AI File Manager                  │
│  3. Poll for ACTIVE state (processing complete)                 │
│  4. Create Context Cache for cost optimization (75-90% savings) │
│  5. Track upload success/failure per expert                     │
│  6. Return file references with cache info                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DIALECTIC ENGINE (SSE)                        │
│                                                                  │
│  POST /api/{panel|dialectic|enhanced}                           │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  For each phase:                                         │    │
│  │    1. Build prompt with all expert file references       │    │
│  │    2. Stream Gemini response with Thinking Mode          │    │
│  │    3. Emit SSE events: phase_start → content → complete  │    │
│  │    4. Accumulate context for next phase                  │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PHASE VISUALIZATION                           │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  [✓] Phase 1: Landscape          [Expand/Collapse]       │    │
│  │  [✓] Phase 2: Positions          [Expand/Collapse]       │    │
│  │  [●] Phase 3: Challenges         [Streaming...]          │    │
│  │  [ ] Phase 4: Defense                                    │    │
│  │  [ ] Phase 5: Self-Critique                              │    │
│  │  [ ] Phase 6: Synthesis                                  │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  [Download Transcript]                                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Project Structure

```
ara-gpt/
├── ARCHITECTURE.md              # This file
├── README.md                    # Quick start guide
├── .env.local                   # Environment variables (GOOGLE_API_KEY)
│
├── app/
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Main application page
│   ├── globals.css              # Global styles + design tokens
│   │
│   ├── actions/
│   │   └── upload.ts            # Server action: file upload + caching
│   │
│   └── api/
│       ├── chat/route.ts        # Single-expert chat API
│       ├── dialectic/route.ts   # Symposium mode API (6 phases)
│       ├── enhanced/route.ts    # Enhanced mode API (8 phases)
│       ├── panel/route.ts       # Panel mode API (parallel)
│       └── experts/
│           ├── route.ts         # List available experts
│           └── load/route.ts    # Upload expert files to Google AI
│
├── components/
│   ├── chat/                    # Chat components (legacy)
│   ├── dialectic/
│   │   └── DialecticView.tsx    # Symposium phase visualization
│   ├── enhanced/
│   │   └── EnhancedDialecticView.tsx  # Enhanced phase visualization
│   ├── panel/
│   │   ├── ExpertSelector.tsx   # Expert loading UI
│   │   └── PanelView.tsx        # Panel results visualization
│   └── upload/                  # File upload components
│
├── hooks/
│   ├── useChat.ts               # Single-expert chat hook
│   ├── useDialectic.ts          # Symposium mode state management
│   ├── useEnhancedDialectic.ts  # Enhanced mode state management
│   └── usePanel.ts              # Panel mode state management
│
├── lib/
│   ├── google-ai.ts             # Gemini client + thinking config
│   ├── types.ts                 # TypeScript type definitions
│   ├── config/
│   │   └── enhanced-config.ts   # Enhanced mode configuration
│   └── prompts/
│       ├── enhanced-prompts.ts  # Enhanced mode prompt templates
│       └── dialectic-prompts.ts # Symposium mode prompts (if exists)
│
└── experts/                     # Pre-loaded expert knowledge bases
    ├── Demis_Hassabis/          # Example expert folder
    │   ├── interview1.pdf
    │   ├── paper.pdf
    │   └── Demis_Hassabis_Knowledge_Base.md
    ├── Simon_Wardley/
    └── [ExpertName]/
```

## Type Definitions

### Core Types

```typescript
// Analysis modes
type ChatMode = "panel" | "symposium" | "enhanced";

// Symposium phase types
type DialecticPhaseType =
  | "landscape"      // Map tensions and cruxes
  | "positions"      // Initial expert stances
  | "challenges"     // Cross-expert challenges
  | "defense"        // Defense with confidence updates
  | "self_critique"  // Argue against own position
  | "synthesis"      // Emergent insights + operationalization
  | "complete";

// Enhanced phase types (superset)
type EnhancedPhaseType =
  | "question_analysis"  // Examine the question itself
  | "landscape"
  | "positions"
  | "deliberation"       // Iterative challenge/response rounds
  | "self_critique"
  | "pre_mortem"         // Failure mode analysis
  | "synthesis"
  | "meta_analysis"      // Quality evaluation
  | "complete";

// Confidence tracking
type ConfidenceLevel = "high" | "medium" | "low" | "speculative";

// File reference for Gemini
interface FileReference {
  uri: string;
  name: string;
  mimeType: string;
  cacheName?: string;
}
```

### Stream Events

```typescript
// SSE events for real-time updates
interface DialecticStreamEvent {
  type: "phase_start" | "phase_content" | "phase_complete"
      | "session_complete" | "error";
  phase?: DialecticPhaseType;
  content?: string;
  error?: string;
}

interface EnhancedStreamEvent {
  type: EnhancedStreamEventType;
  phase?: EnhancedPhaseType;
  round?: number;
  content?: string;
  structuredData?: {
    convergenceScore?: number;
    terminationReason?: string;
  };
  error?: string;
}
```

## Configuration

### Enhanced Mode Options

```typescript
interface EnhancedSymposiumConfig {
  maxDeliberationRounds: number;    // Default: 3
  convergenceThreshold: number;     // Default: 0.8 (80%)
  enableQuestionAnalysis: boolean;  // Default: true
  enableSteelmanning: boolean;      // Default: true
  enablePreMortem: boolean;         // Default: true
  enableMetaAnalysis: boolean;      // Default: true
}
```

### Thinking Mode Configuration

```typescript
// Thinking budget controls reasoning depth
export const THINKING_CONFIG = {
  thinkingBudget: 8000,  // 1-24576 tokens
};

// Higher budgets for dialectic phases
export const DIALECTIC_GENERATION_CONFIG = {
  maxOutputTokens: 16000,
  temperature: 0.7,
};
```

## API Contracts

### Load Experts

**Request:** `POST /api/experts/load`
```typescript
{
  experts: Array<{
    name: string;
    folderPath: string;
  }>;
}
```

**Response:**
```typescript
{
  success: boolean;
  experts: Array<{
    id: string;
    name: string;
    files: FileInfo[];
    failedFiles: Array<{ fileName: string; error: string }>;
    totalFilesAttempted: number;
  }>;
  summary: {
    totalExperts: number;
    totalFilesUploaded: number;
    totalFilesFailed: number;
  };
}
```

### Dialectic/Enhanced Session

**Request:** `POST /api/{dialectic|enhanced}`
```typescript
{
  question: string;
  files: FileReference[];
  config?: EnhancedSymposiumConfig;  // Enhanced only
}
```

**Response:** `text/event-stream`
```
data: {"type":"phase_start","phase":"landscape","content":"Mapping..."}

data: {"type":"phase_content","phase":"landscape","content":"chunk..."}

data: {"type":"phase_complete","phase":"landscape"}

data: {"type":"session_complete"}
```

## Performance Considerations

### Context Caching

| Scenario | Without Caching | With Caching |
|----------|-----------------|--------------|
| Multi-round deliberation | Full tokens each call | 75-90% reduction |
| Large expert corpus | High per-phase cost | One-time cache cost |

### Timeout Configuration

- API routes: `maxDuration: 300` seconds (5 minutes for full sessions)
- File processing: 60 attempts × 2 seconds polling
- Cache TTL: 30 minutes default

## Security Considerations

1. **File Validation**: Accept only supported document types
2. **Size Limits**: Enforce reasonable file size limits
3. **API Key Protection**: Never expose GOOGLE_API_KEY to client
4. **Input Sanitization**: Sanitize user questions
5. **Expert Isolation**: Each session processes only provided experts

## Changelog

| Date | Version | Changes |
|------|---------|---------|
| 2024-12-07 | 1.0.0 | Initial single-file chat |
| 2024-12-08 | 2.0.0 | Added Dialectic (Symposium) mode |
| 2024-12-10 | 3.0.0 | Added Panel mode, Enhanced mode |
| 2024-12-14 | 3.1.0 | Expert folder loading, upload feedback |
| 2024-12-23 | 4.0.0 | Dialectical methodology enhancements: Crux Identification, Mandatory Confidence Updates, Self-Critique phase, Operationalization |

---

**Last Updated:** December 23, 2024
**Model:** Gemini 2.5 Pro Preview
**SDK:** `@google/genai` v1.0+
**Features:** Three analysis modes, Thinking Mode, Context Caching, Enhanced Dialectical Methodology
