"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  Compass,
  Users,
  Swords,
  Shield,
  Sparkles,
  Loader2,
  CheckCircle2,
  Scale,
} from "lucide-react";
import type { DialecticPhaseType } from "@/lib/types";
import type { PhaseData } from "@/hooks/useDialectic";
import ReactMarkdown from "react-markdown";

interface DialecticViewProps {
  question: string;
  phases: PhaseData[];
  currentPhase: DialecticPhaseType | null;
  isComplete: boolean;
}

const PHASE_CONFIG: Record<DialecticPhaseType, {
  icon: typeof Compass;
  title: string;
  description: string;
}> = {
  landscape: {
    icon: Compass,
    title: "Landscape",
    description: "Mapping the intellectual terrain",
  },
  positions: {
    icon: Users,
    title: "Positions",
    description: "Each expert articulates their stance",
  },
  challenges: {
    icon: Swords,
    title: "Challenges",
    description: "Identifying blind spots and tensions",
  },
  defense: {
    icon: Shield,
    title: "Defense",
    description: "Refining and strengthening positions",
  },
  self_critique: {
    icon: Scale,
    title: "Self-Critique",
    description: "Each expert argues against their own position",
  },
  synthesis: {
    icon: Sparkles,
    title: "Synthesis",
    description: "Extracting emergent insights",
  },
  complete: {
    icon: CheckCircle2,
    title: "Complete",
    description: "Dialectic session complete",
  },
};

function PhaseCard({ phase, isExpanded, onToggle }: {
  phase: PhaseData;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const config = PHASE_CONFIG[phase.type];
  const Icon = config.icon;

  return (
    <div className={`
      rounded-xl border bg-card overflow-hidden transition-all duration-200
      ${phase.status === "pending" ? "border-border/40 opacity-60" : "border-border/60"}
      ${phase.status === "complete" ? "shadow-elevation-1" : ""}
      ${phase.status === "in_progress" ? "border-symposium-accent/30 shadow-elevation-2" : ""}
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
          ${phase.status === "in_progress" ? "bg-symposium-accent-subtle" : ""}
          ${phase.status === "complete" ? "bg-secondary" : ""}
          ${phase.status === "pending" ? "bg-muted" : ""}
        `}>
          {phase.status === "in_progress" ? (
            <Loader2 className="h-5 w-5 animate-spin text-symposium-accent" />
          ) : phase.status === "complete" ? (
            <Icon className="h-5 w-5 text-foreground" />
          ) : (
            <Icon className="h-5 w-5 text-muted-foreground/50" />
          )}
        </div>

        <div className="flex-1 text-left">
          <p className={`text-sm font-semibold tracking-tight ${phase.status === "pending" ? "text-muted-foreground" : ""}`}>
            {config.title}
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

export default function DialecticView({
  question,
  phases,
  currentPhase,
  isComplete,
}: DialecticViewProps) {
  const [expandedPhases, setExpandedPhases] = useState<Set<DialecticPhaseType>>(
    new Set(["landscape"])
  );

  const togglePhase = (phaseType: DialecticPhaseType) => {
    setExpandedPhases((prev) => {
      const next = new Set(prev);
      if (next.has(phaseType)) {
        next.delete(phaseType);
      } else {
        next.add(phaseType);
      }
      return next;
    });
  };

  useEffect(() => {
    const activePhase = phases.find((p) => p.status === "in_progress");
    if (activePhase && !expandedPhases.has(activePhase.type)) {
      setExpandedPhases((prev) => new Set([...prev, activePhase.type]));
    }
    if (isComplete && !expandedPhases.has("synthesis")) {
      setExpandedPhases((prev) => new Set([...prev, "synthesis"]));
    }
  }, [phases, isComplete, expandedPhases]);

  const completedCount = phases.filter(p => p.status === "complete").length;
  const phaseTypes: DialecticPhaseType[] = ["landscape", "positions", "challenges", "defense", "self_critique", "synthesis"];

  return (
    <div className="space-y-6">
      {/* Question */}
      <div className="rounded-xl border border-border/60 bg-card p-5 shadow-elevation-1">
        <p className="text-2xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Debate Question</p>
        <p className="text-base font-medium tracking-tight">{question}</p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-1 px-1">
        {phaseTypes.map((phaseType, index) => {
          const phase = phases.find((p) => p.type === phaseType);
          const isActive = phase?.status === "in_progress";
          const isCompleted = phase?.status === "complete";

          return (
            <div key={phaseType} className="flex items-center flex-1">
              <div
                className={`
                  h-10 w-10 rounded-xl flex items-center justify-center text-xs font-semibold transition-all duration-300
                  ${isCompleted
                    ? "bg-panel-accent text-panel-accent-foreground shadow-elevation-2"
                    : isActive
                    ? "bg-symposium-accent-subtle text-symposium-accent ring-2 ring-symposium-accent/30"
                    : "bg-muted text-muted-foreground"
                  }
                `}
              >
                {isActive ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isCompleted ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  index + 1
                )}
              </div>
              {index < phaseTypes.length - 1 && (
                <div className={`
                  flex-1 h-1 mx-2 rounded-full transition-colors duration-300
                  ${isCompleted ? "bg-panel-accent" : "bg-border"}
                `} />
              )}
            </div>
          );
        })}
      </div>

      {/* Phase Cards */}
      <div className="space-y-3">
        {phases.map((phase) => (
          <PhaseCard
            key={phase.type}
            phase={phase}
            isExpanded={expandedPhases.has(phase.type)}
            onToggle={() => togglePhase(phase.type)}
          />
        ))}
      </div>

      {/* Complete */}
      {isComplete && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-panel-accent/30 bg-panel-accent-subtle p-6 text-center"
        >
          <Sparkles className="h-6 w-6 mx-auto mb-3 text-panel-accent" />
          <p className="font-semibold tracking-tight">Debate Complete</p>
          <p className="text-sm text-muted-foreground mt-1">
            Expand the Synthesis phase to see emergent insights
          </p>
        </motion.div>
      )}
    </div>
  );
}
