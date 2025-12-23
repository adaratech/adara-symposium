"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Compass,
  Users,
  Swords,
  Shield,
  AlertTriangle,
  Sparkles,
  Brain,
  Loader2,
  CheckCircle2,
  TrendingUp,
  Scale,
} from "lucide-react";
import type { EnhancedPhaseType, EnhancedPhaseData } from "@/lib/types";
import ReactMarkdown from "react-markdown";

interface EnhancedDialecticViewProps {
  question: string;
  phases: EnhancedPhaseData[];
  currentPhase: EnhancedPhaseType | null;
  currentRound: number;
  convergenceScore: number | null;
  terminationReason: string | null;
  isComplete: boolean;
}

const PHASE_CONFIG: Record<EnhancedPhaseType, {
  icon: typeof Compass;
  title: string;
  description: string;
  color: string;
}> = {
  question_analysis: {
    icon: HelpCircle,
    title: "Question Analysis",
    description: "Examining the question itself",
    color: "text-enhanced-accent",
  },
  landscape: {
    icon: Compass,
    title: "Landscape",
    description: "Mapping expert perspectives",
    color: "text-muted-foreground",
  },
  positions: {
    icon: Users,
    title: "Positions",
    description: "Initial expert stances",
    color: "text-muted-foreground",
  },
  deliberation: {
    icon: Swords,
    title: "Deliberation",
    description: "Iterative challenges & responses",
    color: "text-symposium-accent",
  },
  self_critique: {
    icon: Scale,
    title: "Self-Critique",
    description: "Each expert argues against their own position",
    color: "text-amber-500",
  },
  pre_mortem: {
    icon: AlertTriangle,
    title: "Pre-Mortem",
    description: "Failure mode analysis",
    color: "text-destructive",
  },
  synthesis: {
    icon: Sparkles,
    title: "Synthesis",
    description: "Integrated insights",
    color: "text-panel-accent",
  },
  meta_analysis: {
    icon: Brain,
    title: "Meta-Analysis",
    description: "Reasoning quality evaluation",
    color: "text-enhanced-accent",
  },
  complete: {
    icon: CheckCircle2,
    title: "Complete",
    description: "Session complete",
    color: "text-panel-accent",
  },
};

function ConvergenceIndicator({ score, reason }: { score: number | null; reason: string | null }) {
  if (score === null) return null;

  const percentage = Math.round(score * 100);
  const getColor = () => {
    if (percentage >= 80) return "bg-panel-accent";
    if (percentage >= 50) return "bg-enhanced-accent";
    return "bg-symposium-accent";
  };

  const getReasonText = () => {
    switch (reason) {
      case "convergence": return "Positions converged";
      case "stable_disagreement": return "Stable disagreement";
      case "budget_exhausted": return "Max rounds reached";
      default: return null;
    }
  };

  return (
    <div className="rounded-xl border border-border/60 bg-card p-4 shadow-elevation-1">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Convergence Progress</span>
        </div>
        <span className="text-sm font-semibold">{percentage}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${getColor()} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
      {reason && (
        <p className="text-xs text-muted-foreground mt-2">
          {getReasonText()}
        </p>
      )}
    </div>
  );
}

function PhaseCard({
  phase,
  isExpanded,
  onToggle
}: {
  phase: EnhancedPhaseData;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const config = PHASE_CONFIG[phase.type];
  const Icon = config.icon;
  const isDeliberationRound = phase.type === "deliberation" && phase.round;

  const title = isDeliberationRound
    ? `${config.title} Round ${phase.round}`
    : config.title;

  const getBorderColor = () => {
    if (phase.status === "in_progress") {
      if (phase.type === "question_analysis" || phase.type === "meta_analysis") {
        return "border-enhanced-accent/30";
      }
      if (phase.type === "deliberation") {
        return "border-symposium-accent/30";
      }
      if (phase.type === "pre_mortem") {
        return "border-destructive/30";
      }
      if (phase.type === "synthesis") {
        return "border-panel-accent/30";
      }
      return "border-enhanced-accent/30";
    }
    return phase.status === "complete" ? "border-border/60" : "border-border/40";
  };

  const getIconBgColor = () => {
    if (phase.status === "in_progress") {
      if (phase.type === "question_analysis" || phase.type === "meta_analysis") {
        return "bg-enhanced-accent-subtle";
      }
      if (phase.type === "deliberation") {
        return "bg-symposium-accent-subtle";
      }
      if (phase.type === "pre_mortem") {
        return "bg-destructive/10";
      }
      if (phase.type === "synthesis") {
        return "bg-panel-accent-subtle";
      }
      return "bg-enhanced-accent-subtle";
    }
    if (phase.status === "complete") return "bg-secondary";
    return "bg-muted";
  };

  const getIconColor = () => {
    if (phase.status === "in_progress") {
      if (phase.type === "question_analysis" || phase.type === "meta_analysis") {
        return "text-enhanced-accent";
      }
      if (phase.type === "deliberation") {
        return "text-symposium-accent";
      }
      if (phase.type === "pre_mortem") {
        return "text-destructive";
      }
      if (phase.type === "synthesis") {
        return "text-panel-accent";
      }
      return "text-enhanced-accent";
    }
    if (phase.status === "complete") return "text-foreground";
    return "text-muted-foreground/50";
  };

  return (
    <div className={`
      rounded-xl border bg-card overflow-hidden transition-all duration-200
      ${getBorderColor()}
      ${phase.status === "pending" ? "opacity-60" : ""}
      ${phase.status === "complete" ? "shadow-elevation-1" : ""}
      ${phase.status === "in_progress" ? "shadow-elevation-2" : ""}
    `}>
      <button
        onClick={onToggle}
        className={`
          w-full px-5 py-4 flex items-center gap-4 transition-colors duration-150
          ${phase.status !== "pending" ? "hover:bg-accent/30" : "cursor-default"}
        `}
        disabled={phase.status === "pending"}
      >
        <div className={`
          h-10 w-10 rounded-xl flex items-center justify-center transition-colors duration-200
          ${getIconBgColor()}
        `}>
          {phase.status === "in_progress" ? (
            <Loader2 className={`h-5 w-5 animate-spin ${getIconColor()}`} />
          ) : (
            <Icon className={`h-5 w-5 ${getIconColor()}`} />
          )}
        </div>

        <div className="flex-1 text-left">
          <p className={`text-sm font-semibold tracking-tight ${phase.status === "pending" ? "text-muted-foreground" : ""}`}>
            {title}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">{config.description}</p>
        </div>

        <div className="flex items-center gap-3">
          {phase.status === "complete" && (
            <CheckCircle2 className="h-4 w-4 text-panel-accent" />
          )}
          {phase.status !== "pending" && (
            <div className="text-muted-foreground">
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </div>
          )}
        </div>
      </button>

      <AnimatePresence>
        {isExpanded && phase.content && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 py-5 border-t border-border/40 bg-muted/20">
              <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-p:text-muted-foreground prose-p:leading-relaxed prose-li:text-muted-foreground prose-strong:text-foreground">
                <ReactMarkdown>{phase.content}</ReactMarkdown>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function EnhancedDialecticView({
  question,
  phases,
  currentPhase,
  currentRound,
  convergenceScore,
  terminationReason,
  isComplete,
}: EnhancedDialecticViewProps) {
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(new Set());

  const getPhaseKey = (phase: EnhancedPhaseData) => {
    if (phase.type === "deliberation" && phase.round) {
      return `${phase.type}-${phase.round}`;
    }
    return phase.type;
  };

  const togglePhase = (phase: EnhancedPhaseData) => {
    const key = getPhaseKey(phase);
    setExpandedPhases((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  useEffect(() => {
    const activePhase = phases.find((p) => p.status === "in_progress");
    if (activePhase) {
      const key = getPhaseKey(activePhase);
      if (!expandedPhases.has(key)) {
        setExpandedPhases((prev) => new Set([...prev, key]));
      }
    }
    if (isComplete) {
      const synthesisPhase = phases.find(p => p.type === "synthesis");
      const metaPhase = phases.find(p => p.type === "meta_analysis");
      const keysToAdd: string[] = [];
      if (synthesisPhase && !expandedPhases.has("synthesis")) keysToAdd.push("synthesis");
      if (metaPhase && !expandedPhases.has("meta_analysis")) keysToAdd.push("meta_analysis");
      if (keysToAdd.length > 0) {
        setExpandedPhases((prev) => new Set([...prev, ...keysToAdd]));
      }
    }
  }, [phases, isComplete, expandedPhases]);

  const completedCount = phases.filter(p => p.status === "complete").length;
  const totalPhases = phases.length;

  return (
    <div className="space-y-6">
      {/* Question */}
      <div className="rounded-xl border border-enhanced-accent/30 bg-enhanced-accent-subtle/30 p-5 shadow-elevation-1">
        <div className="flex items-center gap-2 mb-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-enhanced-accent">
            <Brain className="h-3.5 w-3.5 text-enhanced-accent-foreground" />
          </div>
          <p className="text-2xs font-medium text-enhanced-accent uppercase tracking-wider">Enhanced Evaluation</p>
        </div>
        <p className="text-base font-medium tracking-tight">{question}</p>
      </div>

      {/* Progress Overview */}
      <div className="flex items-center gap-4 px-1">
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-enhanced-accent rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(completedCount / totalPhases) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span className="text-xs text-muted-foreground font-medium">
          {completedCount}/{totalPhases} phases
        </span>
      </div>

      {/* Convergence Indicator */}
      {convergenceScore !== null && (
        <ConvergenceIndicator score={convergenceScore} reason={terminationReason} />
      )}

      {/* Phase Cards */}
      <div className="space-y-3">
        {phases.map((phase, index) => (
          <PhaseCard
            key={getPhaseKey(phase)}
            phase={phase}
            isExpanded={expandedPhases.has(getPhaseKey(phase))}
            onToggle={() => togglePhase(phase)}
          />
        ))}
      </div>

      {/* Complete */}
      {isComplete && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-enhanced-accent/30 bg-enhanced-accent-subtle p-6 text-center"
        >
          <Brain className="h-6 w-6 mx-auto mb-3 text-enhanced-accent" />
          <p className="font-semibold tracking-tight">Enhanced Evaluation Complete</p>
          <p className="text-sm text-muted-foreground mt-1">
            {terminationReason === "convergence"
              ? "Expert positions have converged"
              : terminationReason === "stable_disagreement"
              ? "Genuine disagreements have been preserved"
              : "All deliberation rounds completed"}
          </p>
          <div className="mt-4 flex justify-center gap-2 text-2xs">
            {["Question Analysis", "Steelmanning", "Pre-Mortem", "Meta-Analysis"].map((feature) => (
              <span key={feature} className="rounded-md bg-enhanced-accent/10 px-2.5 py-1 font-medium text-enhanced-accent">
                {feature}
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
