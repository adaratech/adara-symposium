"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Loader2, Download, Users, Sparkles, Brain, FileText, ArrowRight, AlertTriangle } from "lucide-react";
import { useDialectic } from "@/hooks/useDialectic";
import { usePanel } from "@/hooks/usePanel";
import { useEnhancedDialectic } from "@/hooks/useEnhancedDialectic";
import DialecticView from "@/components/dialectic/DialecticView";
import PanelView from "@/components/panel/PanelView";
import EnhancedDialecticView from "@/components/enhanced/EnhancedDialecticView";
import ExpertUploadZone from "@/components/panel/ExpertUploadZone";
import QuestionMaterialsZone from "@/components/panel/QuestionMaterialsZone";
import ModeToggle from "@/components/ui/ModeToggle";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { ChatMode, FileInfo } from "@/lib/types";

export default function Home() {
  const [mode, setMode] = useState<ChatMode>("panel");
  const [questionInput, setQuestionInput] = useState("");

  const {
    question: panelQuestion,
    experts,
    questionMaterials,
    analyses,
    isRunning: isPanelRunning,
    isComplete: isPanelComplete,
    error: panelError,
    addExpert,
    removeExpert,
    updateExpertName,
    addFilesToExpert,
    removeFileFromExpert,
    loadExpertsFromFolders,
    addQuestionMaterial,
    removeQuestionMaterial,
    clearQuestionMaterials,
    startPanel,
    resetSession: resetPanelSession,
    clearAll: clearPanelAll,
    downloadAllAsZip,
    downloadCombinedTranscript,
  } = usePanel();

  const {
    question: symposiumQuestion,
    phases,
    currentPhase,
    isRunning: isSymposiumRunning,
    isComplete: isSymposiumComplete,
    error: symposiumError,
    fullTranscript,
    startDialectic,
    resetSession: resetSymposiumSession,
    downloadTranscript: downloadSymposiumTranscript,
  } = useDialectic();

  const {
    question: enhancedQuestion,
    phases: enhancedPhases,
    currentPhase: enhancedCurrentPhase,
    currentRound: enhancedCurrentRound,
    convergenceScore,
    terminationReason,
    isRunning: isEnhancedRunning,
    isComplete: isEnhancedComplete,
    error: enhancedError,
    fullTranscript: enhancedTranscript,
    startEnhanced,
    resetSession: resetEnhancedSession,
    downloadTranscript: downloadEnhancedTranscript,
  } = useEnhancedDialectic();

  const handleModeChange = (newMode: ChatMode) => {
    setMode(newMode);
    setQuestionInput("");
    if (newMode === "panel") {
      resetSymposiumSession();
      resetEnhancedSession();
    } else if (newMode === "symposium") {
      resetPanelSession();
      resetEnhancedSession();
    } else {
      resetPanelSession();
      resetSymposiumSession();
    }
  };

  const getExpertFilesForDialectic = useCallback((): FileInfo[] => {
    const allFiles: FileInfo[] = [];
    for (const expert of experts) {
      for (const file of expert.files) {
        allFiles.push(file);
      }
    }
    return allFiles;
  }, [experts]);

  const handleStartPanel = () => {
    if (questionInput.trim() && experts.length >= 1) {
      startPanel(questionInput.trim());
      setQuestionInput("");
    }
  };

  const handleStartSymposium = () => {
    const files = getExpertFilesForDialectic();
    if (questionInput.trim() && files.length >= 2) {
      startDialectic(questionInput.trim(), files);
      setQuestionInput("");
    }
  };

  const handleStartEnhanced = () => {
    const files = getExpertFilesForDialectic();
    if (questionInput.trim() && files.length >= 2) {
      startEnhanced(questionInput.trim(), files);
      setQuestionInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (mode === "panel") {
        handleStartPanel();
      } else if (mode === "symposium") {
        handleStartSymposium();
      } else {
        handleStartEnhanced();
      }
    }
  };

  const isLoading = isPanelRunning || isSymposiumRunning || isEnhancedRunning;
  const error = panelError || symposiumError || enhancedError;

  const totalFilesCount = experts.reduce((sum, e) => sum + e.files.length, 0);
  const canStartDialectic = totalFilesCount >= 2;
  const canStartPanel = experts.length >= 1;

  const hasActiveSession =
    mode === "panel"
      ? panelQuestion || isPanelRunning
      : mode === "symposium"
      ? symposiumQuestion || isSymposiumRunning
      : enhancedQuestion || isEnhancedRunning;

  const isSessionComplete =
    mode === "panel"
      ? isPanelComplete
      : mode === "symposium"
      ? isSymposiumComplete
      : isEnhancedComplete;

  const getSubtitle = () => {
    switch (mode) {
      case "panel":
        return "Expert panel analysis";
      case "symposium":
        return "Multi-perspective debate";
      case "enhanced":
        return "Rigorous iterative evaluation";
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-elevation-2">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-semibold tracking-tight">Adara Symposium</span>
              <span className="text-xs text-muted-foreground">{getSubtitle()}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ModeToggle mode={mode} onModeChange={handleModeChange} disabled={isLoading} />
            <div className="h-6 w-px bg-border/60" />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container py-8 space-y-8">
        {/* Setup Section */}
        <Card variant="elevated" className="p-8">
          <div className="space-y-8">
            {/* Expert Knowledge Bases */}
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight">Expert Knowledge Bases</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Upload documents to create expert perspectives
                    </p>
                  </div>
                </div>
                {(mode === "symposium" || mode === "enhanced") && totalFilesCount < 2 && (
                  <span className="text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full">
                    {mode === "enhanced" ? "Enhanced" : "Symposium"} requires 2+ files
                  </span>
                )}
              </div>
              <ExpertUploadZone
                experts={experts}
                onAddExpert={addExpert}
                onRemoveExpert={removeExpert}
                onUpdateExpertName={updateExpertName}
                onAddFilesToExpert={addFilesToExpert}
                onRemoveFileFromExpert={removeFileFromExpert}
                onLoadExperts={loadExpertsFromFolders}
                disabled={isLoading}
              />

              {/* Large Document Set Warning */}
              {totalFilesCount >= 10 && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                        Large document set detected
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-300">
                        You have {totalFilesCount} files loaded across {experts.length} expert{experts.length !== 1 ? "s" : ""}.
                        The AI may not be able to equally engage with all content due to context window limitations.
                        For best results, consider selecting the most relevant documents or focusing on fewer experts.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="border-t border-border/60" />

            {/* Question Materials */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold tracking-tight">Question Materials</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Optional context for your question
                  </p>
                </div>
              </div>
              <QuestionMaterialsZone
                files={questionMaterials}
                onFileUploaded={addQuestionMaterial}
                onRemoveFile={removeQuestionMaterial}
                onClearAll={clearQuestionMaterials}
              />
            </div>
          </div>
        </Card>

        {/* Error Display */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="rounded-xl border border-destructive/30 bg-destructive/5 p-4"
            >
              <p className="text-sm text-destructive">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content Section */}
        <AnimatePresence mode="wait">
          {mode === "panel" ? (
            <motion.div
              key="panel"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {hasActiveSession ? (
                <PanelView
                  question={panelQuestion}
                  analyses={analyses}
                  isComplete={isPanelComplete}
                />
              ) : (
                <Card variant="default" className="flex flex-col items-center justify-center py-16 px-8 text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-panel-accent-subtle">
                    <Users className="h-8 w-8 text-panel-accent" />
                  </div>
                  <h2 className="text-xl font-semibold tracking-tight">Panel Mode</h2>
                  <p className="mt-3 max-w-md text-sm text-muted-foreground leading-relaxed">
                    Each expert analyzes your question independently, drawing insights from their unique knowledge base.
                  </p>
                  <div className="mt-6 flex items-center gap-2 text-sm">
                    {experts.length === 0 ? (
                      <span className="text-muted-foreground flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                        Add at least one expert to begin
                      </span>
                    ) : (
                      <span className="text-panel-accent font-medium flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-panel-accent animate-pulse" />
                        {experts.length} expert{experts.length !== 1 ? "s" : ""} ready
                      </span>
                    )}
                  </div>
                </Card>
              )}

              {/* Input */}
              {!isPanelRunning && !isPanelComplete && (
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={questionInput}
                      onChange={(e) => setQuestionInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="What would you like the panel to analyze?"
                      className="
                        w-full h-12 rounded-xl border border-border/60 bg-background px-4 pr-12
                        text-sm placeholder:text-muted-foreground/60
                        shadow-elevation-1 input-inset
                        transition-all duration-200
                        hover:border-border hover:shadow-elevation-2
                        focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:border-transparent
                      "
                    />
                    {questionInput && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <ArrowRight className="h-4 w-4 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={handleStartPanel}
                    disabled={!canStartPanel || !questionInput.trim()}
                    variant="panel"
                    size="lg"
                  >
                    {isPanelRunning ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="mr-2 h-4 w-4" />
                    )}
                    Analyze
                  </Button>
                </div>
              )}

              {/* Actions */}
              {isPanelComplete && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-center gap-3"
                >
                  <Button onClick={downloadAllAsZip} variant="default">
                    <Download className="mr-2 h-4 w-4" />
                    Download All
                  </Button>
                  <Button onClick={downloadCombinedTranscript} variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Combined Only
                  </Button>
                  <Button onClick={resetPanelSession} variant="secondary">
                    New Question
                  </Button>
                </motion.div>
              )}
            </motion.div>
          ) : mode === "symposium" ? (
            <motion.div
              key="symposium"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {hasActiveSession ? (
                <DialecticView
                  question={symposiumQuestion}
                  phases={phases}
                  currentPhase={currentPhase}
                  isComplete={isSymposiumComplete}
                />
              ) : (
                <Card variant="default" className="flex flex-col items-center justify-center py-16 px-8 text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-symposium-accent-subtle">
                    <Sparkles className="h-8 w-8 text-symposium-accent" />
                  </div>
                  <h2 className="text-xl font-semibold tracking-tight">Symposium Mode</h2>
                  <p className="mt-3 max-w-md text-sm text-muted-foreground leading-relaxed">
                    Experts engage in structured debate, challenging and refining each other's perspectives through dialectical discourse.
                  </p>
                  <div className="mt-6 flex gap-2 text-2xs text-muted-foreground">
                    {["Landscape", "Positions", "Challenges", "Defense", "Synthesis"].map((phase, i) => (
                      <span key={phase} className="flex items-center gap-1.5">
                        {i > 0 && <span className="text-border">·</span>}
                        <span className="rounded-md bg-muted px-2.5 py-1 font-medium">{phase}</span>
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex items-center gap-2 text-sm">
                    {!canStartDialectic ? (
                      <span className="text-muted-foreground flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                        Upload at least 2 files to begin
                      </span>
                    ) : (
                      <span className="text-symposium-accent font-medium flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-symposium-accent animate-pulse" />
                        {totalFilesCount} files from {experts.length} expert{experts.length !== 1 ? "s" : ""} ready
                      </span>
                    )}
                  </div>
                </Card>
              )}

              {/* Input */}
              {!isSymposiumRunning && !isSymposiumComplete && (
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={questionInput}
                      onChange={(e) => setQuestionInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="What topic should the experts debate?"
                      className="
                        w-full h-12 rounded-xl border border-border/60 bg-background px-4 pr-12
                        text-sm placeholder:text-muted-foreground/60
                        shadow-elevation-1 input-inset
                        transition-all duration-200
                        hover:border-border hover:shadow-elevation-2
                        focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:border-transparent
                      "
                    />
                    {questionInput && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <ArrowRight className="h-4 w-4 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={handleStartSymposium}
                    disabled={!canStartDialectic || !questionInput.trim()}
                    variant="symposium"
                    size="lg"
                  >
                    {isSymposiumRunning ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="mr-2 h-4 w-4" />
                    )}
                    Begin Debate
                  </Button>
                </div>
              )}

              {/* Actions */}
              {isSymposiumComplete && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-center gap-3"
                >
                  <Button onClick={downloadSymposiumTranscript} variant="default">
                    <Download className="mr-2 h-4 w-4" />
                    Download Transcript
                  </Button>
                  <Button onClick={resetSymposiumSession} variant="secondary">
                    New Debate
                  </Button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="enhanced"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {hasActiveSession ? (
                <EnhancedDialecticView
                  question={enhancedQuestion}
                  phases={enhancedPhases}
                  currentPhase={enhancedCurrentPhase}
                  currentRound={enhancedCurrentRound}
                  convergenceScore={convergenceScore}
                  terminationReason={terminationReason}
                  isComplete={isEnhancedComplete}
                />
              ) : (
                <Card variant="default" className="flex flex-col items-center justify-center py-16 px-8 text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-enhanced-accent-subtle">
                    <Brain className="h-8 w-8 text-enhanced-accent" />
                  </div>
                  <h2 className="text-xl font-semibold tracking-tight">Enhanced Mode</h2>
                  <p className="mt-3 max-w-md text-sm text-muted-foreground leading-relaxed">
                    Rigorous evaluation methodology with iterative deliberation, steelmanning requirements, and quality meta-analysis.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2 text-2xs text-muted-foreground max-w-lg">
                    {["Question Analysis", "Landscape", "Positions", "Iterative Deliberation", "Pre-Mortem", "Synthesis", "Meta-Analysis"].map((phase, i) => (
                      <span key={phase} className="rounded-md bg-muted px-2.5 py-1 font-medium">
                        {phase}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex items-center gap-2 text-sm">
                    {!canStartDialectic ? (
                      <span className="text-muted-foreground flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                        Upload at least 2 files to begin
                      </span>
                    ) : (
                      <span className="text-enhanced-accent font-medium flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-enhanced-accent animate-pulse" />
                        {totalFilesCount} files from {experts.length} expert{experts.length !== 1 ? "s" : ""} ready
                      </span>
                    )}
                  </div>
                  <div className="mt-4 text-2xs text-muted-foreground/70">
                    Enhanced mode takes longer but provides more rigorous analysis
                  </div>
                </Card>
              )}

              {/* Input */}
              {!isEnhancedRunning && !isEnhancedComplete && (
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={questionInput}
                      onChange={(e) => setQuestionInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="What question should undergo rigorous evaluation?"
                      className="
                        w-full h-12 rounded-xl border border-border/60 bg-background px-4 pr-12
                        text-sm placeholder:text-muted-foreground/60
                        shadow-elevation-1 input-inset
                        transition-all duration-200
                        hover:border-border hover:shadow-elevation-2
                        focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:border-transparent
                      "
                    />
                    {questionInput && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <ArrowRight className="h-4 w-4 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>
                  <Button
                    onClick={handleStartEnhanced}
                    disabled={!canStartDialectic || !questionInput.trim()}
                    variant="enhanced"
                    size="lg"
                  >
                    {isEnhancedRunning ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="mr-2 h-4 w-4" />
                    )}
                    Evaluate
                  </Button>
                </div>
              )}

              {/* Actions */}
              {isEnhancedComplete && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-center gap-3"
                >
                  <Button onClick={downloadEnhancedTranscript} variant="default">
                    <Download className="mr-2 h-4 w-4" />
                    Download Transcript
                  </Button>
                  <Button onClick={resetEnhancedSession} variant="secondary">
                    New Evaluation
                  </Button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-6">
        <div className="container text-center">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground/70">Adara Symposium</span>
            <span className="mx-2 text-border">·</span>
            Built with Next.js, Gemini AI & Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}
