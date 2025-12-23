"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderOpen,
  Check,
  Loader2,
  Users,
  FileText,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from "lucide-react";

interface ExpertFolder {
  name: string;
  displayName: string;
  fileCount: number;
  files: string[];
}

interface FailedFile {
  fileName: string;
  error: string;
}

interface LoadedExpert {
  id: string;
  name: string;
  folderName: string;
  files: Array<{
    uri: string;
    name: string;
    displayName: string;
    mimeType: string;
  }>;
  failedFiles: FailedFile[];
  totalFilesAttempted: number;
}

interface LoadSummary {
  expertsLoaded: number;
  totalFilesUploaded: number;
  totalFilesFailed: number;
  hasFailures: boolean;
}

interface ExpertSelectorProps {
  onExpertsLoaded: (experts: LoadedExpert[]) => void;
  disabled?: boolean;
}

export default function ExpertSelector({ onExpertsLoaded, disabled }: ExpertSelectorProps) {
  const [availableExperts, setAvailableExperts] = useState<ExpertFolder[]>([]);
  const [selectedExperts, setSelectedExperts] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(true);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [loadSummary, setLoadSummary] = useState<LoadSummary | null>(null);
  const [failureDetails, setFailureDetails] = useState<LoadedExpert[]>([]);

  // Fetch available experts on mount
  useEffect(() => {
    async function fetchExperts() {
      try {
        const response = await fetch("/api/experts");
        if (!response.ok) throw new Error("Failed to fetch experts");
        const data = await response.json();
        setAvailableExperts(data.experts || []);
      } catch (err) {
        console.error("Error fetching experts:", err);
        setError("Failed to load available experts");
      } finally {
        setIsLoadingList(false);
      }
    }
    fetchExperts();
  }, []);

  const toggleExpert = useCallback((folderName: string) => {
    setSelectedExperts(prev => {
      const next = new Set(prev);
      if (next.has(folderName)) {
        next.delete(folderName);
      } else {
        next.add(folderName);
      }
      return next;
    });
  }, []);

  const toggleFolderDetails = useCallback((folderName: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folderName)) {
        next.delete(folderName);
      } else {
        next.add(folderName);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedExperts(new Set(availableExperts.map(e => e.name)));
  }, [availableExperts]);

  const selectNone = useCallback(() => {
    setSelectedExperts(new Set());
  }, []);

  const loadSelectedExperts = useCallback(async () => {
    if (selectedExperts.size === 0) return;

    setIsLoading(true);
    setError(null);
    setLoadSummary(null);
    setFailureDetails([]);

    try {
      const response = await fetch("/api/experts/load", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertFolders: Array.from(selectedExperts),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to load experts");
      }

      const data = await response.json();

      // Store summary and failure details
      setLoadSummary(data.summary);

      // Track experts with failures for display
      const expertsWithFailures = data.experts.filter(
        (e: LoadedExpert) => e.failedFiles && e.failedFiles.length > 0
      );
      setFailureDetails(expertsWithFailures);

      // Only pass experts that have at least one successfully uploaded file
      const validExperts = data.experts.filter(
        (e: LoadedExpert) => e.files && e.files.length > 0
      );

      if (validExperts.length > 0) {
        onExpertsLoaded(validExperts);
      }

      setSelectedExperts(new Set());

      // Keep expanded if there were failures so user can see them
      if (!data.summary.hasFailures) {
        setIsExpanded(false);
      }
    } catch (err) {
      console.error("Error loading experts:", err);
      setError(err instanceof Error ? err.message : "Failed to load experts");
    } finally {
      setIsLoading(false);
    }
  }, [selectedExperts, onExpertsLoaded]);

  if (isLoadingList) {
    return (
      <div className="flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
        <Loader2 className="w-5 h-5 animate-spin text-teal-500 mr-2" />
        <span className="text-sm text-gray-600 dark:text-gray-400">Loading available experts...</span>
      </div>
    );
  }

  if (availableExperts.length === 0) {
    return (
      <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-center">
        <FolderOpen className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-600 dark:text-gray-400">
          No expert folders found in <code className="text-xs bg-gray-200 dark:bg-gray-700 px-1 rounded">/experts</code>
        </p>
      </div>
    );
  }

  return (
    <div className="border border-teal-200 dark:border-teal-800 rounded-xl overflow-hidden bg-white dark:bg-gray-900">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/30 dark:to-cyan-900/30 hover:from-teal-100 hover:to-cyan-100 dark:hover:from-teal-900/50 dark:hover:to-cyan-900/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <span className="font-medium text-gray-900 dark:text-white">
            Select Expert Knowledge Bases
          </span>
          <span className="text-xs bg-teal-100 dark:bg-teal-800 text-teal-700 dark:text-teal-300 px-2 py-0.5 rounded-full">
            {availableExperts.length} available
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-3">
              {/* Quick actions */}
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={selectAll}
                  disabled={disabled || isLoading}
                  className="text-teal-600 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300 disabled:opacity-50"
                >
                  Select all
                </button>
                <span className="text-gray-300 dark:text-gray-600">|</span>
                <button
                  onClick={selectNone}
                  disabled={disabled || isLoading}
                  className="text-teal-600 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300 disabled:opacity-50"
                >
                  Select none
                </button>
                {selectedExperts.size > 0 && (
                  <>
                    <span className="text-gray-300 dark:text-gray-600">|</span>
                    <span className="text-gray-500 dark:text-gray-400">
                      {selectedExperts.size} selected
                    </span>
                  </>
                )}
              </div>

              {/* Expert list */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {availableExperts.map((expert) => (
                  <div key={expert.name} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    <div
                      className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${
                        selectedExperts.has(expert.name)
                          ? "bg-teal-50 dark:bg-teal-900/30"
                          : "bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                      }`}
                      onClick={() => !disabled && !isLoading && toggleExpert(expert.name)}
                    >
                      <div
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                          selectedExperts.has(expert.name)
                            ? "bg-teal-500 border-teal-500"
                            : "border-gray-300 dark:border-gray-600"
                        }`}
                      >
                        {selectedExperts.has(expert.name) && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </div>

                      <FolderOpen className={`w-5 h-5 ${
                        selectedExperts.has(expert.name)
                          ? "text-teal-600 dark:text-teal-400"
                          : "text-gray-400"
                      }`} />

                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white truncate">
                          {expert.displayName}
                        </p>
                      </div>

                      <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        {expert.fileCount}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFolderDetails(expert.name);
                        }}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        {expandedFolders.has(expert.name) ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <AnimatePresence>
                      {expandedFolders.has(expert.name) && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden border-t border-gray-100 dark:border-gray-700"
                        >
                          <ul className="p-2 bg-gray-50 dark:bg-gray-800/50 text-xs text-gray-600 dark:text-gray-400 space-y-1">
                            {expert.files.map((file) => (
                              <li key={file} className="flex items-center gap-2 truncate">
                                <FileText className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate">{file}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              {/* Error message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Load Summary */}
              <AnimatePresence>
                {loadSummary && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`p-3 rounded-lg border ${
                      loadSummary.hasFailures
                        ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800"
                        : "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {loadSummary.hasFailures ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
                      )}
                      <span className={`text-sm font-medium ${
                        loadSummary.hasFailures
                          ? "text-amber-800 dark:text-amber-200"
                          : "text-green-800 dark:text-green-200"
                      }`}>
                        {loadSummary.hasFailures ? "Loaded with warnings" : "All files loaded successfully"}
                      </span>
                    </div>
                    <div className="text-xs space-y-1">
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                        <span>{loadSummary.totalFilesUploaded} files uploaded successfully</span>
                      </div>
                      {loadSummary.totalFilesFailed > 0 && (
                        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                          <XCircle className="w-3 h-3" />
                          <span>{loadSummary.totalFilesFailed} files failed to upload</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Failure Details */}
              <AnimatePresence>
                {failureDetails.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                      <span className="text-sm font-medium text-red-800 dark:text-red-200">
                        Failed uploads
                      </span>
                    </div>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {failureDetails.map((expert) => (
                        <div key={expert.id} className="text-xs">
                          <div className="font-medium text-red-700 dark:text-red-300">
                            {expert.name}:
                          </div>
                          <ul className="ml-4 space-y-0.5">
                            {expert.failedFiles.map((file, idx) => (
                              <li key={idx} className="flex items-start gap-1 text-red-600 dark:text-red-400">
                                <span className="truncate">{file.fileName}</span>
                                <span className="text-red-400 dark:text-red-500 shrink-0">
                                  - {file.error.slice(0, 50)}{file.error.length > 50 ? "..." : ""}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Load button */}
              <button
                onClick={loadSelectedExperts}
                disabled={disabled || isLoading || selectedExperts.size === 0}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 disabled:from-gray-300 disabled:to-gray-400 dark:disabled:from-gray-600 dark:disabled:to-gray-700 text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading experts...
                  </>
                ) : (
                  <>
                    <Users className="w-4 h-4" />
                    Load {selectedExperts.size > 0 ? `${selectedExperts.size} Expert${selectedExperts.size !== 1 ? "s" : ""}` : "Selected Experts"}
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
