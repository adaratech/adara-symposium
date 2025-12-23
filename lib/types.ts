export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  timestamp: Date;
}

export interface Citation {
  text: string;
  startIndex?: number;
  endIndex?: number;
}

export interface FileInfo {
  uri: string;
  name: string;
  displayName: string;
  mimeType: string;
  sizeBytes?: number;
  cacheInfo?: CacheInfo;
}

export interface CacheInfo {
  name: string;
  displayName: string;
  model: string;
  expireTime: string;
  createTime: string;
}

export interface UploadResponse {
  success: boolean;
  fileInfo?: FileInfo;
  error?: string;
}

export interface FileReference {
  uri: string;
  name: string;
  mimeType: string;
  cacheName?: string;
}

export interface ChatRequest {
  messages: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
  files: FileReference[];
}

export type UploadStatus =
  | "idle"
  | "uploading"
  | "processing"
  | "ready"
  | "error";

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  files: FileInfo[];
  uploadStatus: UploadStatus;
}

export const MAX_FILES = 50;

// ============================================
// DIALECTIC MODE TYPES
// ============================================

export type ChatMode = "panel" | "symposium" | "enhanced";

export interface Expert {
  id: string;
  name: string;
  domain: string;
  perspective: string;
  fileUri: string;
  fileName: string;
  mimeType: string;
  cacheName?: string;
}

export type DialecticPhaseType =
  | "landscape"      // Identify tensions between experts
  | "positions"      // Each expert's initial stance
  | "challenges"     // Experts challenge each other
  | "defense"        // Experts defend and refine
  | "self_critique"  // Each expert argues against their own position
  | "synthesis"      // Emergent insights extraction
  | "complete";

export interface DialecticTension {
  id: string;
  description: string;
  expertsInvolved: string[];  // Expert IDs
  cruxPoint: string;          // The core disagreement
}

export interface ExpertPosition {
  expertId: string;
  expertName: string;
  stance: string;
  keyArguments: string[];
  assumptions: string[];
}

export interface Challenge {
  fromExpertId: string;
  toExpertId: string;
  challenge: string;
  blindSpotIdentified: string;
}

export interface Defense {
  expertId: string;
  responseToChallenge: string;
  refinedPosition: string;
  concessions: string[];
}

export interface EmergentInsight {
  id: string;
  insight: string;
  contributingExperts: string[];
  noveltyExplanation: string;  // Why no single expert held this view
  confidence: "high" | "medium" | "speculative";
}

export interface DialecticPhase {
  type: DialecticPhaseType;
  title: string;
  status: "pending" | "in_progress" | "complete";
  content: string;
  structuredData?: {
    tensions?: DialecticTension[];
    positions?: ExpertPosition[];
    challenges?: Challenge[];
    defenses?: Defense[];
    insights?: EmergentInsight[];
  };
}

export interface DialecticSession {
  id: string;
  question: string;
  experts: Expert[];
  phases: DialecticPhase[];
  currentPhase: DialecticPhaseType;
  startedAt: Date;
  completedAt?: Date;
}

export interface DialecticRequest {
  question: string;
  files: FileReference[];
}

export interface DialecticStreamEvent {
  type: "phase_start" | "phase_content" | "phase_complete" | "session_complete" | "error";
  phase?: DialecticPhaseType;
  content?: string;
  structuredData?: DialecticPhase["structuredData"];
  error?: string;
}

export type ChatAction =
  | { type: "ADD_MESSAGE"; payload: Message }
  | { type: "UPDATE_MESSAGE"; payload: { id: string; content: string } }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "ADD_FILE"; payload: FileInfo }
  | { type: "REMOVE_FILE"; payload: string }
  | { type: "CLEAR_FILES" }
  | { type: "SET_UPLOAD_STATUS"; payload: UploadStatus }
  | { type: "CLEAR_MESSAGES" };

// ============================================
// PANEL MODE TYPES
// ============================================

export interface PanelExpert {
  id: string;
  name: string;
  files: FileInfo[];
}

export interface PanelAnalysis {
  expertId: string;
  expertName: string;
  status: "pending" | "in_progress" | "complete" | "error";
  content: string;
  error?: string;
}

export interface PanelStreamEvent {
  type: "expert_start" | "expert_content" | "expert_complete" | "session_complete" | "error";
  expertId?: string;
  expertName?: string;
  content?: string;
  error?: string;
}

export interface PanelRequest {
  question: string;
  experts: Array<{
    id: string;
    name: string;
    files: FileReference[];
  }>;
  questionMaterials?: FileReference[];
}

// ============================================
// ENHANCED MODE TYPES
// ============================================

export type EnhancedPhaseType =
  | "question_analysis"   // Phase 0: Analyze the question itself
  | "landscape"           // Identify experts and tensions
  | "positions"           // Initial stances
  | "deliberation"        // Iterative challenge/response rounds
  | "self_critique"       // Each expert argues against their own position
  | "pre_mortem"          // Failure mode analysis
  | "synthesis"           // Enhanced synthesis with disagreement preservation
  | "meta_analysis"       // Quality evaluation
  | "complete";

// Question Analysis (Phase 0)
export type QuestionType =
  | "empirical"     // Can be answered with evidence
  | "normative"     // Value judgments required
  | "predictive"    // Future-oriented
  | "strategic"     // Decision/action-oriented
  | "conceptual";   // Definition/framework-oriented

export interface QuestionAnalysis {
  primaryType: QuestionType;
  secondaryTypes: QuestionType[];
  relevantEvidenceTypes: string[];
  embeddedAssumptions: string[];
  requiredExpertise: string[];
  ambiguities: string[];
  reframedQuestion?: string;
}

// Confidence and Claim Tracking
export type ConfidenceLevel = "high" | "medium" | "low" | "speculative";

export interface TrackedClaim {
  id: string;
  expertId: string;
  claim: string;
  confidence: ConfidenceLevel;
  evidence: string[];
  falsifiability: string;
  status: "contested" | "agreed" | "refined" | "withdrawn";
  round: number;
}

// Enhanced Challenge with Steelmanning
export interface EnhancedChallenge {
  id: string;
  fromExpertId: string;
  toExpertId: string;
  round: number;
  steelmannedPosition: string;  // Must articulate opponent's strongest form
  challenge: string;
  blindSpotIdentified: string;
  targetClaimIds: string[];
  confidence: ConfidenceLevel;
  falsifiability: string;
}

// Enhanced Defense
export interface EnhancedDefense {
  id: string;
  expertId: string;
  round: number;
  respondingToChallengeId: string;
  acknowledgment: string;
  defense: string;
  refinedPosition?: string;
  concessions: string[];
  maintainedClaims: string[];
}

// Deliberation Round Tracking
export interface DeliberationRound {
  round: number;
  challenges: EnhancedChallenge[];
  responses: EnhancedDefense[];
  convergenceScore: number;  // 0-1
  claimsUpdated: string[];
  newDisagreements: string[];
}

export interface DeliberationState {
  rounds: DeliberationRound[];
  currentRound: number;
  maxRounds: number;
  convergenceThreshold: number;
  terminationReason?: "convergence" | "stable_disagreement" | "budget_exhausted";
  trackedClaims: TrackedClaim[];
}

// Pre-Mortem Analysis
export interface PreMortemAnalysis {
  expertId: string;
  expertName: string;
  likelyFailureModes: {
    mode: string;
    probability: "high" | "medium" | "low";
    mitigation?: string;
  }[];
  hiddenAssumptions: string[];
  blindSpots: string[];
  externalDependencies: string[];
}

// Enhanced Synthesis with Disagreement Preservation
export interface AgreementArea {
  claim: string;
  supportingExperts: string[];
  confidence: ConfidenceLevel;
  evidence: string[];
}

export interface DisagreementArea {
  topic: string;
  positions: {
    expertId: string;
    expertName: string;
    position: string;
    reasoning: string;
  }[];
  cruxOfDisagreement: string;
  resolutionPath?: string;
}

export interface RemainingUnknown {
  question: string;
  whyUnresolved: string;
  suggestedApproach?: string;
}

export interface MinorityReport {
  expertId: string;
  expertName: string;
  dissentingView: string;
  reasoning: string;
}

export interface EnhancedSynthesis {
  emergentInsights: EmergentInsight[];
  areasOfAgreement: AgreementArea[];
  areasOfDisagreement: DisagreementArea[];
  remainingUnknowns: RemainingUnknown[];
  minorityReports: MinorityReport[];
}

// Meta-Analysis (Quality Evaluation)
export interface LogicalFallacy {
  expertId: string;
  expertName: string;
  fallacyType: string;
  instance: string;
  severity: "minor" | "moderate" | "significant";
}

export interface ExpertiseOverreach {
  expertId: string;
  expertName: string;
  claim: string;
  whyOverreach: string;
}

export interface EvidenceQualityAssessment {
  claim: string;
  quality: "strong" | "moderate" | "weak" | "unsupported";
  issues?: string[];
}

export interface MetaAnalysis {
  overallQuality: "excellent" | "good" | "adequate" | "poor";
  logicalFallacies: LogicalFallacy[];
  expertiseOverreach: ExpertiseOverreach[];
  evidenceQuality: EvidenceQualityAssessment[];
  processQuality: {
    steelmanningQuality: "good" | "adequate" | "poor";
    engagementDepth: "deep" | "moderate" | "superficial";
    convergenceAuthenticity: "genuine" | "forced" | "absent";
  };
  recommendations: string[];
}

// Enhanced Phase Data
export interface EnhancedPhaseData {
  type: EnhancedPhaseType;
  title: string;
  status: "pending" | "in_progress" | "complete";
  content: string;
  round?: number;  // For deliberation rounds
  structuredData?: {
    questionAnalysis?: QuestionAnalysis;
    tensions?: DialecticTension[];
    positions?: ExpertPosition[];
    deliberationRound?: DeliberationRound;
    preMortem?: PreMortemAnalysis[];
    synthesis?: EnhancedSynthesis;
    metaAnalysis?: MetaAnalysis;
  };
}

// Enhanced Stream Events
export type EnhancedStreamEventType =
  | "question_analysis_start"
  | "question_analysis_content"
  | "question_analysis_complete"
  | "phase_start"
  | "phase_content"
  | "phase_complete"
  | "deliberation_round_start"
  | "deliberation_round_content"
  | "deliberation_round_complete"
  | "convergence_check"
  | "self_critique_start"
  | "self_critique_content"
  | "self_critique_complete"
  | "pre_mortem_start"
  | "pre_mortem_content"
  | "pre_mortem_complete"
  | "synthesis_start"
  | "synthesis_content"
  | "synthesis_complete"
  | "meta_analysis_start"
  | "meta_analysis_content"
  | "meta_analysis_complete"
  | "session_complete"
  | "error";

export interface EnhancedStreamEvent {
  type: EnhancedStreamEventType;
  phase?: EnhancedPhaseType;
  round?: number;
  content?: string;
  structuredData?: {
    questionAnalysis?: QuestionAnalysis;
    convergenceScore?: number;
    terminationReason?: string;
    metaAnalysis?: MetaAnalysis;
  };
  error?: string;
}

export interface EnhancedRequest {
  question: string;
  files: FileReference[];
  config?: {
    maxDeliberationRounds?: number;
    convergenceThreshold?: number;
    enablePreMortem?: boolean;
    enableMetaAnalysis?: boolean;
  };
}

// Cross-Expert Feedback for Panel Mode
export interface CrossExpertFeedback {
  fromExpertId: string;
  fromExpertName: string;
  toExpertId: string;
  toExpertName: string;
  agreements: string[];
  disagreements: string[];
  additionalInsights: string[];
  questions: string[];
}
