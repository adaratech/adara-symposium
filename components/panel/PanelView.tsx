"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight, User, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { PanelAnalysis } from "@/lib/types";

interface PanelViewProps {
  question: string;
  analyses: PanelAnalysis[];
  isComplete: boolean;
}

export default function PanelView({ question, analyses, isComplete }: PanelViewProps) {
  const [expandedAnalyses, setExpandedAnalyses] = useState<Set<string>>(new Set());

  useEffect(() => {
    const inProgress = analyses.find(a => a.status === "in_progress");
    if (inProgress) {
      setExpandedAnalyses(prev => new Set(prev).add(inProgress.expertId));
    }
  }, [analyses]);

  useEffect(() => {
    if (isComplete) {
      setExpandedAnalyses(new Set(analyses.map(a => a.expertId)));
    }
  }, [isComplete, analyses]);

  const toggleAnalysis = (expertId: string) => {
    setExpandedAnalyses(prev => {
      const next = new Set(prev);
      if (next.has(expertId)) {
        next.delete(expertId);
      } else {
        next.add(expertId);
      }
      return next;
    });
  };

  const completedCount = analyses.filter(a => a.status === "complete").length;
  const inProgressAnalysis = analyses.find(a => a.status === "in_progress");

  return (
    <div className="space-y-6">
      {/* Question */}
      <div className="rounded-xl border border-border/60 bg-card p-5 shadow-elevation-1">
        <p className="text-2xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Panel Question</p>
        <p className="text-base font-medium tracking-tight">{question}</p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-2.5 bg-secondary rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-panel-accent rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(completedCount / analyses.length) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
        <span className="text-sm font-medium text-muted-foreground tabular-nums min-w-[3rem] text-right">
          {completedCount}/{analyses.length}
        </span>
      </div>

      {/* Current Expert */}
      <AnimatePresence>
        {inProgressAnalysis && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-panel-accent-subtle border border-panel-accent/20"
          >
            <Loader2 className="h-4 w-4 animate-spin text-panel-accent" />
            <span className="text-sm text-muted-foreground">
              Currently analyzing: <span className="font-semibold text-foreground">{inProgressAnalysis.expertName}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analysis Cards */}
      <div className="space-y-3">
        {analyses.map((analysis, index) => (
          <ExpertAnalysisCard
            key={analysis.expertId}
            analysis={analysis}
            index={index}
            isExpanded={expandedAnalyses.has(analysis.expertId)}
            onToggle={() => toggleAnalysis(analysis.expertId)}
          />
        ))}
      </div>

      {/* Complete */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-panel-accent/30 bg-panel-accent-subtle p-6 text-center"
          >
            <CheckCircle2 className="h-6 w-6 mx-auto mb-3 text-panel-accent" />
            <p className="font-semibold tracking-tight">Analysis Complete</p>
            <p className="text-sm text-muted-foreground mt-1">
              All {analyses.length} expert{analyses.length !== 1 ? "s have" : " has"} provided their analysis
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ExpertAnalysisCardProps {
  analysis: PanelAnalysis;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}

function ExpertAnalysisCard({ analysis, index, isExpanded, onToggle }: ExpertAnalysisCardProps) {
  return (
    <div className={`
      rounded-xl border bg-card overflow-hidden transition-all duration-200
      ${analysis.status === "pending" ? "border-border/40 opacity-60" : "border-border/60"}
      ${analysis.status === "complete" ? "shadow-elevation-1" : ""}
      ${analysis.status === "in_progress" ? "border-panel-accent/30 shadow-elevation-2" : ""}
      ${analysis.status === "error" ? "border-destructive/30" : ""}
    `}>
      <button
        onClick={onToggle}
        disabled={analysis.status === "pending"}
        className={`
          w-full px-5 py-4 flex items-center gap-4 transition-colors duration-150
          ${analysis.status !== "pending" ? "hover:bg-accent/30" : "cursor-default"}
        `}
      >
        <div className={`
          h-10 w-10 rounded-xl flex items-center justify-center transition-colors duration-200
          ${analysis.status === "pending" ? "bg-muted" : ""}
          ${analysis.status === "in_progress" ? "bg-panel-accent-subtle" : ""}
          ${analysis.status === "complete" ? "bg-secondary" : ""}
          ${analysis.status === "error" ? "bg-destructive/10" : ""}
        `}>
          {analysis.status === "pending" && (
            <span className="text-sm font-semibold text-muted-foreground/50">{index + 1}</span>
          )}
          {analysis.status === "in_progress" && (
            <Loader2 className="h-5 w-5 animate-spin text-panel-accent" />
          )}
          {analysis.status === "complete" && (
            <User className="h-5 w-5 text-foreground" />
          )}
          {analysis.status === "error" && (
            <AlertCircle className="h-5 w-5 text-destructive" />
          )}
        </div>

        <div className="flex-1 text-left">
          <p className={`text-sm font-semibold tracking-tight ${analysis.status === "pending" ? "text-muted-foreground" : ""}`}>
            {analysis.expertName}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {analysis.status === "pending" && "Waiting in queue"}
            {analysis.status === "in_progress" && "Generating analysis..."}
            {analysis.status === "complete" && "Analysis complete"}
            {analysis.status === "error" && (analysis.error || "Analysis failed")}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {analysis.status === "complete" && (
            <CheckCircle2 className="h-4 w-4 text-panel-accent" />
          )}
          {analysis.status !== "pending" && (
            <div className="text-muted-foreground">
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </div>
          )}
        </div>
      </button>

      <AnimatePresence>
        {isExpanded && analysis.content && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 py-5 border-t border-border/40 bg-muted/20">
              <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-p:text-muted-foreground prose-p:leading-relaxed prose-li:text-muted-foreground prose-strong:text-foreground">
                <ReactMarkdown>{analysis.content}</ReactMarkdown>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
