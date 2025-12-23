// Enhanced Symposium Configuration

export interface EnhancedSymposiumConfig {
  // Deliberation iteration settings
  maxDeliberationRounds: number;
  convergenceThreshold: number;  // 0-1, terminate if above this

  // Feature toggles
  enableQuestionAnalysis: boolean;
  enableSteelmanning: boolean;
  enablePreMortem: boolean;
  enableMetaAnalysis: boolean;

  // Panel mode enhancement
  enableCrossExpertFeedback: boolean;
}

export const DEFAULT_ENHANCED_CONFIG: EnhancedSymposiumConfig = {
  // Allow up to 3 rounds of challenge/response by default
  maxDeliberationRounds: 3,

  // Convergence threshold - terminate early if positions are largely aligned
  convergenceThreshold: 0.8,

  // All enhanced features enabled by default
  enableQuestionAnalysis: true,
  enableSteelmanning: true,
  enablePreMortem: true,
  enableMetaAnalysis: true,

  // Cross-expert feedback in panel mode
  enableCrossExpertFeedback: true,
};

// Minimal config for faster sessions
export const MINIMAL_ENHANCED_CONFIG: EnhancedSymposiumConfig = {
  maxDeliberationRounds: 1,
  convergenceThreshold: 0.5,
  enableQuestionAnalysis: true,
  enableSteelmanning: true,
  enablePreMortem: false,
  enableMetaAnalysis: false,
  enableCrossExpertFeedback: false,
};

// Thorough config for comprehensive analysis
export const THOROUGH_ENHANCED_CONFIG: EnhancedSymposiumConfig = {
  maxDeliberationRounds: 5,
  convergenceThreshold: 0.9,
  enableQuestionAnalysis: true,
  enableSteelmanning: true,
  enablePreMortem: true,
  enableMetaAnalysis: true,
  enableCrossExpertFeedback: true,
};

// Helper to merge user config with defaults
export function mergeConfig(
  userConfig?: Partial<EnhancedSymposiumConfig>
): EnhancedSymposiumConfig {
  return {
    ...DEFAULT_ENHANCED_CONFIG,
    ...userConfig,
  };
}
