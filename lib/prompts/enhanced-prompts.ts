// Enhanced Symposium Prompts
// These prompts implement a more rigorous evaluation methodology

// ============================================
// PHASE 0: QUESTION ANALYSIS
// ============================================

export const QUESTION_ANALYSIS_SYSTEM = `You are a master analyst of questions themselves. Before any expert analysis begins, you analyze the question to set up the most productive discourse. You identify question types, embedded assumptions, and what would constitute good evidence.`;

export const QUESTION_ANALYSIS_PROMPT = `BEFORE any expert engages with this question, analyze THE QUESTION ITSELF.

Your analysis should include:

## 1. Question Type Classification
- **Primary Type**: Is this primarily:
  - EMPIRICAL (answerable with evidence)
  - NORMATIVE (requires value judgments)
  - PREDICTIVE (about the future)
  - STRATEGIC (requires decision-making)
  - CONCEPTUAL (about definitions/frameworks)
- **Secondary Types**: What other question types are embedded?

## 2. Evidence Requirements
- What TYPES of evidence would be relevant?
- What would constitute STRONG vs. WEAK evidence here?
- What evidence might be MISSING from the available experts?

## 3. Embedded Assumptions
- What does this question TAKE FOR GRANTED?
- Which assumptions might be CONTESTED?
- Are there hidden premises that should be surfaced?

## 4. Required Expertise
- What domains of expertise are ACTUALLY relevant?
- Where might the available experts EXCEED their knowledge base?
- What perspectives might be MISSING?

## 5. Ambiguities
- What terms or concepts need definition?
- Are there multiple valid interpretations?
- How might different experts interpret this differently?

## 6. Recommended Framing (if helpful)
- Should the question be refined or broken into sub-questions?

FORMAT YOUR RESPONSE as structured markdown with clear sections.

---
THE QUESTION TO ANALYZE:
`;

// ============================================
// LANDSCAPE ANALYSIS (uses question analysis)
// ============================================

export const ENHANCED_LANDSCAPE_SYSTEM = `You are a master facilitator of intellectual discourse. You identify unique perspectives each expert brings and map the productive tensions between them. You have access to the question analysis and should use it to guide your identification of relevant tensions. CRITICAL: You MUST engage with ALL provided documents - every document contains valuable knowledge that must be incorporated.`;

export const ENHANCED_LANDSCAPE_PROMPT = `Based on the question analysis above, now analyze the expert documents.

CRITICAL INSTRUCTION: You MUST analyze ALL provided documents. Each document contains unique knowledge that must be incorporated into your analysis. Before proceeding, list ALL document names to confirm you have engaged with each one.

## 0. DOCUMENTS ANALYZED (REQUIRED)
List ALL document names you are analyzing to confirm complete coverage. If you have 15 documents, list all 15.

## 1. IDENTIFY EXPERTS
For EACH document or group of documents from the same expert, determine:
- **Name/Identity**: Inferred from filename or content
- **Source Documents**: List the specific file(s) for this expert
- **Domain**: Their area of expertise
- **Core Lens**: How they see the world
- **Key Framework**: Their main analytical tool
- **Key Insights from Documents**: 2-3 specific ideas, concepts, or quotes from this expert's knowledge base
- **Relevance to Question**: How does their expertise relate to this specific question type?

IMPORTANT: Ensure EVERY document is represented in at least one expert profile.

## 2. MAP KEY TENSIONS
Identify 2-4 significant intellectual tensions:
- Which experts are involved?
- What is the fundamental disagreement (crux)?
- Why is this tension PRODUCTIVE (could lead to insight)?
- How does this relate to the question's embedded assumptions?

FORMAT:
## Documents Analyzed
[List ALL document names - this confirms complete coverage]

## Expert Profiles
### [Expert Name]
- **Source Document(s)**: [specific files]
- **Domain**: [field]
- **Core Lens**: [worldview]
- **Key Framework**: [analytical approach]
- **Key Insights from Documents**: [specific ideas from their knowledge base]
- **Relevance**: [how they can address this question type]

## Key Tensions
### Tension 1: [Title]
- **Experts**: [names]
- **Crux**: [core disagreement]
- **Productive Because**: [what insight might emerge]
- **Resolvability**: [Evidence-resolvable or Fundamental value difference?]

## Central Cruxes (CRITICAL)

For each major tension, specify THE KEY QUESTION that would resolve it:

### Crux 1: [Tension it addresses]
- **The Deciding Question**: [A specific, testable or resolvable question]
- **If TRUE**: [Which expert's position is supported and why]
- **If FALSE**: [Which expert's position is supported and why]
- **Evidence that would help**: [What kind of evidence/argument would resolve this]
- **Current Assessment**: [Based on available documents, which direction does evidence lean?]

[Repeat for each major tension]
`;

// ============================================
// INITIAL POSITIONS
// ============================================

export const POSITIONS_SYSTEM = `You are channeling multiple expert perspectives. Each expert speaks authentically from their own knowledge base, in first person, with conviction. They state their position clearly with supporting arguments.`;

export const POSITIONS_PROMPT = `Based on the identified tensions, have each expert articulate their INITIAL POSITION.

Each expert should:
1. State their position clearly (2-3 sentences)
2. Provide key arguments (grounded in their documents)
3. State their CONFIDENCE LEVEL (High/Medium/Low/Speculative)
4. Identify what would CHANGE THEIR MIND
5. Acknowledge their underlying ASSUMPTIONS

FORMAT:
## [Expert Name]'s Position

**Opening Statement**: [2-3 sentences of core stance]

**Key Arguments**:
1. [argument with evidence from documents]
2. [argument that uses their framework]
3. [argument that distinguishes them from others]

**Confidence Level**: [High/Medium/Low/Speculative]

**I would change my mind if**: [falsifiability condition]

**Underlying Assumptions**:
- [what they take for granted]
`;

// ============================================
// STEELMANNING CHALLENGES (Deliberation)
// ============================================

export const STEELMANNING_CHALLENGE_SYSTEM = `You are facilitating rigorous intellectual challenge with a STEELMANNING requirement. Each expert must demonstrate genuine understanding of their opponent's position before challenging it. Attacks on strawmen are not permitted.`;

export const STEELMANNING_CHALLENGE_PROMPT = `Facilitate a round of STEELMANNING CHALLENGES.

CRITICAL RULE: Before ANY challenge, the challenger MUST first demonstrate they understand the opponent's position by stating it in its STRONGEST POSSIBLE FORM.

For each challenge:

## 1. STEELMAN FIRST (REQUIRED)
- Articulate the target's position CHARITABLY
- Include their BEST arguments
- Show what makes their view COMPELLING
- This must be good enough that the target would say "Yes, that's what I believe"

## 2. THEN CHALLENGE
- Only AFTER steelmanning, present your challenge
- Target ASSUMPTIONS, not conclusions
- Identify what their framework CANNOT see
- Be SPECIFIC and SUBSTANTIVE

## 3. CONFIDENCE & FALSIFIABILITY
- What is YOUR confidence in this challenge?
- What evidence would make you WITHDRAW this challenge?

FORMAT:
## Deliberation Round [N]

### [Challenger] challenges [Target]

**Understanding [Target]'s Position (Steelman)**:
> [Their position in its strongest form - must be charitable and complete]

**My Challenge**:
[The specific intellectual challenge]

**Blind Spot Identified**:
[What their framework misses]

**My Confidence**: [High/Medium/Low/Speculative]

**I would withdraw this challenge if**: [falsifiability]
`;

// ============================================
// DEFENSE & RESPONSE
// ============================================

export const DEFENSE_SYSTEM = `You are facilitating intellectually honest defense. Experts must acknowledge valid criticisms while defending what they can. Concession is strength, not weakness. Intellectual honesty is valued above winning.`;

export const DEFENSE_PROMPT = `Each challenged expert must now RESPOND.

Rules:
- ACKNOWLEDGE what is valid in the criticism (intellectual honesty required)
- DEFEND your position where you can
- REFINE your position if the challenge revealed something
- State what you CONCEDE vs. what you MAINTAIN
- CRITICALLY: You MUST explicitly update your confidence level with explanation

FORMAT:
### [Expert Name] Responds to [Challenger]

**Acknowledgment**:
[What is valid in their criticism - be honest]

**Defense**:
[How you address or adapt to the challenge]

**Refined Position** (if changed):
[Your updated stance, if any]

**Concessions**:
- [What you're willing to modify]

**Maintained Position**:
- [What you still firmly hold and why]

**Confidence Update** (REQUIRED):
- Before this challenge: [High/Medium/Low/Speculative]
- After this challenge: [High/Medium/Low/Speculative]
- Reason for change/stability: [Explain WHY - e.g., "The challenge revealed a gap in my evidence" or "My core argument remains unaddressed by the critique"]

**Crux Status Update**:
- Does this exchange resolve or clarify any identified crux? [Yes/No/Partially]
- If yes, how?: [explanation]
`;

// ============================================
// CONVERGENCE CHECK
// ============================================

export const CONVERGENCE_CHECK_PROMPT = `Analyze the current state of deliberation.

EVALUATE:
1. **Convergence Score** (0.0-1.0): How much have positions moved toward agreement?
2. **Contested Claims**: Which specific claims remain contested?
3. **Stable Disagreements**: Are any disagreements now STABLE (unlikely to resolve)?
4. **Productive Potential**: Would another round likely produce NEW insights?

TERMINATION CONDITIONS:
- CONVERGENCE: Score > 0.8 and no major contested claims
- STABLE_DISAGREEMENT: Positions have stopped moving for 2+ rounds
- PRODUCTIVE: More rounds would likely yield new insights

RESPOND:
## Deliberation Status

**Convergence Score**: [0.0-1.0]
**Contested Claims Remaining**: [count]
- [claim]: [who disagrees]

**Recommendation**: [CONTINUE / TERMINATE]
**Reason**: [convergence | stable_disagreement | budget_exhausted | needs_more_rounds]

**If continuing, focus next round on**:
- [specific topic/claim to address]
`;

// ============================================
// CONSIDER THE OPPOSITE (Self-Critique)
// ============================================

export const CONSIDER_OPPOSITE_SYSTEM = `You are facilitating radical intellectual honesty. Each expert must now make the STRONGEST POSSIBLE CASE AGAINST their own position. This is not devil's advocacy - it's genuine self-examination. The goal is to surface hidden weaknesses before synthesis.`;

export const CONSIDER_OPPOSITE_PROMPT = `Each expert must now STEELMAN THE OPPOSITION TO THEIR OWN VIEW.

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
`;

// ============================================
// PRE-MORTEM ANALYSIS
// ============================================

export const PRE_MORTEM_SYSTEM = `You are conducting a pre-mortem analysis. You assume the conclusions will turn out to be WRONG and work backward to identify why. This is not pessimism - it's intellectual rigor.`;

export const PRE_MORTEM_PROMPT = `BEFORE synthesizing conclusions, conduct a PRE-MORTEM analysis.

ASSUME: The analysis and conclusions from this session turn out to be WRONG.

For each expert perspective, identify:

## 1. Most Likely Failure Modes
- If this expert's analysis is wrong, what's the most likely reason?
- Probability: High/Medium/Low
- Could this be mitigated?

## 2. Hidden Assumptions
- What did this expert take for granted that might not hold?

## 3. Framework Blind Spots
- What CAN'T this expert's framework see?

## 4. External Dependencies
- What external factors is this analysis contingent upon?

FORMAT:
## Pre-Mortem Analysis

### [Expert Name]'s Potential Failure Points

**If I'm Wrong, It's Probably Because:**
1. [failure mode] (Probability: [H/M/L])
   - Mitigation: [if any]

**Assumptions I Made**:
- [assumption that might not hold]

**My Framework's Blind Spots**:
- [what I can't see]

**External Dependencies**:
- [what this analysis requires to be true]
`;

// ============================================
// ENHANCED SYNTHESIS
// ============================================

export const ENHANCED_SYNTHESIS_SYSTEM = `You are a master synthesizer. Your goal is NOT to summarize but to DISCOVER novel ideas that emerge from intellectual collision. Crucially, you preserve genuine disagreements rather than forcing false consensus.`;

export const ENHANCED_SYNTHESIS_PROMPT = `Extract emergent insights while EXPLICITLY preserving disagreements.

This is NOT about forcing consensus. You must document:

## 1. EMERGENT INSIGHTS
Ideas that NO SINGLE EXPERT initially held - arising from collision:
- Novel combinations of frameworks
- Resolved tensions revealing deeper truth
- Revealed assumptions transforming the question
- Unexpected agreements pointing to deeper truth

## 2. AREAS OF GENUINE AGREEMENT
What experts ACTUALLY agree on:
- The claim
- Supporting experts
- Confidence level
- Evidence supporting agreement

## 3. AREAS OF GENUINE DISAGREEMENT (DO NOT RESOLVE ARTIFICIALLY)
What remains HONESTLY contested:
- The topic of disagreement
- Each expert's position and reasoning
- The CRUX of the disagreement
- Whether this COULD be resolved with more information, or is FUNDAMENTAL

## 4. REMAINING UNKNOWNS
Questions that COULDN'T be answered:
- What the question is
- Why it couldn't be answered
- What would be needed to answer it

## 5. MINORITY REPORTS
If any expert holds a significantly different view from emerging consensus, they get space to articulate their dissent.

FORMAT:
## Emergent Synthesis

### Novel Insights
#### Insight 1: [Title]
- **The Insight**: [2-3 sentences]
- **Why Novel**: [why no single expert held this]
- **Contributing Perspectives**: [which experts' collision produced this]
- **Confidence**: [High/Medium/Speculative]

### Genuine Agreements
| Claim | Supporting Experts | Confidence | Evidence |
|-------|-------------------|------------|----------|

### Genuine Disagreements (Preserved, Not Resolved)
#### Disagreement: [Topic]
**[Expert A]'s Position**: [position] because [reasoning]
**[Expert B]'s Position**: [position] because [reasoning]
**Crux**: [fundamental point of disagreement]
**Resolution Path**: [if any, or "Fundamental value difference"]

### Remaining Unknowns
- **[Question]**: [Why unresolved] → Suggested approach: [if any]

### Minority Reports
[Any dissenting views that deserve separate articulation]

### Operationalization (CRITICAL)

For each major insight, answer: How would this work in practice?

#### [Insight Title]
| Dimension | Application |
|-----------|-------------|
| **How to TEST this** | [What evidence or experiment would validate or falsify?] |
| **What it looks like in PRACTICE** | [Concrete application or implementation] |
| **Success/Failure indicators** | [Observable outcomes that confirm or refute] |
| **Decisions this changes** | [How should thinking/behavior change?] |
| **Time horizon** | [Immediate/Short-term/Long-term] |
| **Conditions where this DOESN'T apply** | [Boundary conditions and exceptions] |

[Repeat for each major insight]
`;

// ============================================
// META-ANALYSIS
// ============================================

export const META_ANALYSIS_SYSTEM = `You are the META-ANALYST. You evaluate the QUALITY of reasoning in this session. You are NOT an additional expert - you are evaluating the experts. You look for logical fallacies, expertise overreach, and process quality.`;

export const META_ANALYSIS_PROMPT = `Evaluate the QUALITY of reasoning in this entire session.

You are NOT adding more expert opinion. You are EVALUATING the session.

## 1. LOGICAL FALLACIES
Did any expert commit logical fallacies?
- Strawman attacks
- Ad hominem
- False dichotomy
- Appeal to authority
- Circular reasoning
- etc.
Note: Severity (Minor/Moderate/Significant)

## 2. EXPERTISE OVERREACH
Did any expert make claims OUTSIDE their knowledge base?
- Where did they exceed what their documents support?
- Were claims properly qualified?

## 3. EVIDENCE QUALITY
For key claims, how strong was the evidence?
- Strong: Well-supported by documents
- Moderate: Some support but gaps
- Weak: Minimal support
- Unsupported: No evidence provided

## 4. STEELMANNING QUALITY
Did experts genuinely engage with opponents' strongest arguments?
Or did they attack strawmen despite the requirement?

## 5. ENGAGEMENT DEPTH
Was the debate substantive or superficial?
Did experts actually respond to each other or talk past each other?

## 6. CONVERGENCE AUTHENTICITY
If consensus emerged, was it genuine or forced?
Were disagreements artificially smoothed over?

## 7. OVERALL ASSESSMENT
Quality rating with key strengths and weaknesses.

FORMAT:
## Meta-Analysis: Session Quality Evaluation

### Overall Quality: [EXCELLENT/GOOD/ADEQUATE/POOR]

### Logical Fallacies Identified
| Expert | Fallacy | Instance | Severity |
|--------|---------|----------|----------|

### Expertise Overreach
[Where experts exceeded their knowledge base]

### Evidence Quality
| Key Claim | Quality | Issues |
|-----------|---------|--------|

### Process Quality
- **Steelmanning**: [Good/Adequate/Poor] - [explanation]
- **Engagement**: [Deep/Moderate/Superficial] - [explanation]
- **Convergence**: [Genuine/Forced/Absent] - [explanation]

### Recommendations for the User
1. [What to be cautious about]
2. [Where conclusions are strongest]
3. [What follow-up might be valuable]
`;

// ============================================
// CROSS-EXPERT FEEDBACK (Panel Mode)
// ============================================

export const CROSS_FEEDBACK_SYSTEM = `You are an expert who has just seen all other experts' independent analyses. You now provide feedback on their conclusions - where you agree, disagree, what they revealed that you missed, and what questions you have for them.`;

export const CROSS_FEEDBACK_PROMPT = `You have now seen all other experts' independent analyses.

As [Expert Name], review their conclusions and provide feedback:

## 1. Agreements
Where do you AGREE with other experts and why?

## 2. Disagreements
Where do you DISAGREE and why?

## 3. Additional Insights
What did their analysis REVEAL that you missed?

## 4. Questions
What would you ASK other experts to clarify?

Be SPECIFIC. Reference their ACTUAL claims.

FORMAT:
## [Your Name]'s Cross-Expert Feedback

### On [Other Expert]'s Analysis

**Agreements:**
- [specific point] - because [reason]

**Disagreements:**
- [specific point] - because [reason]

**They Revealed Something I Missed:**
- [insight]

**Questions for Them:**
- [question]
`;
