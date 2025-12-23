# Adara Symposium

**Multi-perspective knowledge synthesis through structured intellectual debate**

Adara Symposium orchestrates AI-emulated experts in rigorous dialectical exchanges to generate emergent insights that no single expert would produce alone.

## Features

- **Three Analysis Modes**:
  - **Panel**: Quick parallel analysis from multiple experts
  - **Symposium**: 6-phase structured debate with synthesis
  - **Enhanced**: 8-phase rigorous evaluation with iterative deliberation

- **Expert Knowledge Bases**: Upload PDFs, documents, and audio transcripts to create AI-emulated experts

- **Advanced Dialectical Methodology**:
  - Crux identification for high-leverage disagreements
  - Steelmanning requirements for fair challenges
  - Mandatory confidence updates after each exchange
  - Self-critique phase where experts argue against themselves
  - Pre-mortem analysis for failure mode detection
  - Operationalization with actionable next steps

- **Real-time Streaming**: Watch the debate unfold phase by phase

- **Transcript Export**: Download complete markdown transcripts

## Quick Start

### Prerequisites

- Node.js 18+
- Google AI API key ([Get one here](https://makersuite.google.com/app/apikey))

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd ara-gpt

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Add your GOOGLE_API_KEY to .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Adding Experts

1. Create a folder in `/experts/{ExpertName}/`
2. Add knowledge base files (PDF, MD, TXT, audio transcripts)
3. Load experts from the UI

Example structure:
```
experts/
├── Demis_Hassabis/
│   ├── interview_transcript.pdf
│   ├── research_paper.pdf
│   └── Knowledge_Base.md
├── Simon_Wardley/
│   └── Wardley_Mapping_Book.pdf
└── Your_Expert/
    └── documents...
```

## Usage

1. **Load Experts**: Select expert folders to load their knowledge bases
2. **Choose Mode**:
   - Panel for quick parallel analysis
   - Symposium for structured debate
   - Enhanced for rigorous evaluation
3. **Ask a Question**: Enter a question that benefits from multiple perspectives
4. **Watch the Debate**: Phases stream in real-time
5. **Download Transcript**: Export the complete debate as markdown

## Analysis Modes

### Panel Mode
Each expert analyzes the question independently in parallel. Best for quickly gathering diverse perspectives without cross-expert interaction.

### Symposium Mode (6 Phases)
1. **Landscape**: Map tensions and identify cruxes
2. **Positions**: Each expert states their stance
3. **Challenges**: Experts challenge blind spots
4. **Defense**: Respond and update confidence
5. **Self-Critique**: Argue against own position
6. **Synthesis**: Extract emergent insights

### Enhanced Mode (8 Phases)
Includes all Symposium phases plus:
- **Question Analysis**: Examine the question before engaging
- **Iterative Deliberation**: Multiple rounds until convergence
- **Pre-Mortem**: Identify failure modes
- **Meta-Analysis**: Evaluate reasoning quality

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **AI**: Google Gemini 2.5 Pro with Thinking Mode
- **Styling**: Tailwind CSS
- **Streaming**: Server-Sent Events

## Configuration

### Environment Variables

```env
GOOGLE_API_KEY=your_api_key_here
```

### Enhanced Mode Options

```typescript
{
  maxDeliberationRounds: 3,      // Max challenge-response cycles
  convergenceThreshold: 0.8,     // Stop when 80% aligned
  enableQuestionAnalysis: true,  // Phase 0
  enablePreMortem: true,         // Failure analysis
  enableMetaAnalysis: true,      // Quality evaluation
}
```

## Development

```bash
# Development server
npm run dev

# Type checking
npm run type-check

# Production build
npm run build

# Start production
npm start
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed technical documentation.

## License

MIT

---

Built with Gemini 2.5 Pro and Next.js 16
