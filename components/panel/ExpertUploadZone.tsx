"use client";

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, X, Plus, User, Edit2, Check, Zap, Trash2 } from "lucide-react";
import { uploadDocument } from "@/app/actions/upload";
import type { FileInfo, PanelExpert, UploadStatus } from "@/lib/types";
import ProcessingStatus from "@/components/upload/ProcessingStatus";
import ExpertSelector from "./ExpertSelector";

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
  failedFiles?: FailedFile[];
  totalFilesAttempted?: number;
}

interface ExpertUploadZoneProps {
  experts: PanelExpert[];
  onAddExpert: (name: string, files: FileInfo[]) => string;
  onRemoveExpert: (expertId: string) => void;
  onUpdateExpertName: (expertId: string, name: string) => void;
  onAddFilesToExpert: (expertId: string, files: FileInfo[]) => void;
  onRemoveFileFromExpert: (expertId: string, fileUri: string) => void;
  onLoadExperts: (experts: LoadedExpert[]) => void;
  disabled?: boolean;
}

export default function ExpertUploadZone({
  experts,
  onAddExpert,
  onRemoveExpert,
  onUpdateExpertName,
  onAddFilesToExpert,
  onRemoveFileFromExpert,
  onLoadExperts,
  disabled,
}: ExpertUploadZoneProps) {
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [pendingFiles, setPendingFiles] = useState<FileInfo[]>([]);
  const [newExpertName, setNewExpertName] = useState("");
  const [editingExpertId, setEditingExpertId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedExperts, setExpandedExperts] = useState<Set<string>>(new Set());

  // Toggle expert expansion
  const toggleExpand = useCallback((expertId: string) => {
    setExpandedExperts(prev => {
      const next = new Set(prev);
      if (next.has(expertId)) {
        next.delete(expertId);
      } else {
        next.add(expertId);
      }
      return next;
    });
  }, []);

  // File upload handler
  const handleFiles = useCallback(async (fileList: File[]) => {
    setError(null);
    setUploadStatus("uploading");

    const uploadedFiles: FileInfo[] = [];

    for (const file of fileList) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        setUploadStatus("processing");
        const result = await uploadDocument(formData);

        if (result.success && result.fileInfo) {
          uploadedFiles.push(result.fileInfo);
        } else {
          setError(`Failed to upload ${file.name}: ${result.error || "Unknown error"}`);
        }
      } catch (err) {
        console.error("Upload error:", err);
        setError(`Error uploading ${file.name}`);
      }
    }

    if (uploadedFiles.length > 0) {
      setPendingFiles(prev => [...prev, ...uploadedFiles]);
    }

    setUploadStatus("idle");
  }, []);

  // Drag and drop handlers
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      const droppedFiles = Array.from(e.dataTransfer.files);
      if (droppedFiles.length > 0) {
        handleFiles(droppedFiles);
      }
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = Array.from(e.target.files || []);
      if (selectedFiles.length > 0) {
        handleFiles(selectedFiles);
      }
      e.target.value = "";
    },
    [handleFiles]
  );

  // Create new expert from pending files
  const handleCreateExpert = useCallback(() => {
    if (pendingFiles.length === 0) return;

    const name = newExpertName.trim() || `Expert ${experts.length + 1}`;
    const expertId = onAddExpert(name, pendingFiles);
    setPendingFiles([]);
    setNewExpertName("");
    setExpandedExperts(prev => new Set(prev).add(expertId));
  }, [pendingFiles, newExpertName, experts.length, onAddExpert]);

  // Add pending files to existing expert
  const handleAddToExpert = useCallback((expertId: string) => {
    if (pendingFiles.length === 0) return;

    onAddFilesToExpert(expertId, pendingFiles);
    setPendingFiles([]);
    setExpandedExperts(prev => new Set(prev).add(expertId));
  }, [pendingFiles, onAddFilesToExpert]);

  // Remove pending file
  const handleRemovePendingFile = useCallback((fileUri: string) => {
    setPendingFiles(prev => prev.filter(f => f.uri !== fileUri));
  }, []);

  // Start editing expert name
  const startEditing = useCallback((expertId: string, currentName: string) => {
    setEditingExpertId(expertId);
    setEditingName(currentName);
  }, []);

  // Save expert name edit
  const saveEditing = useCallback(() => {
    if (editingExpertId && editingName.trim()) {
      onUpdateExpertName(editingExpertId, editingName.trim());
    }
    setEditingExpertId(null);
    setEditingName("");
  }, [editingExpertId, editingName, onUpdateExpertName]);

  // Cancel editing
  const cancelEditing = useCallback(() => {
    setEditingExpertId(null);
    setEditingName("");
  }, []);

  if (uploadStatus === "uploading" || uploadStatus === "processing") {
    return <ProcessingStatus status={uploadStatus} />;
  }

  return (
    <div className="space-y-4">
      {/* Folder-based Expert Selection */}
      <ExpertSelector onExpertsLoaded={onLoadExperts} disabled={disabled} />

      {/* Divider if there are loaded experts or we show manual upload */}
      {experts.length > 0 && (
        <div className="flex items-center gap-3 text-xs text-gray-400 dark:text-gray-500">
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          <span>or upload manually</span>
          <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
        </div>
      )}

      {/* Existing Experts */}
      {experts.length > 0 && (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {experts.map((expert) => (
              <motion.div
                key={expert.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                layout
                className="border border-teal-200 dark:border-teal-800 rounded-xl overflow-hidden bg-teal-50 dark:bg-teal-900/20"
              >
                {/* Expert Header */}
                <div className="flex items-center gap-3 p-3">
                  <div className="flex items-center justify-center w-10 h-10 bg-teal-100 dark:bg-teal-800 rounded-lg flex-shrink-0">
                    <User className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  </div>

                  <div className="flex-1 min-w-0">
                    {editingExpertId === expert.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEditing();
                            if (e.key === "Escape") cancelEditing();
                          }}
                          className="flex-1 px-2 py-1 text-sm bg-white dark:bg-gray-800 border border-teal-300 dark:border-teal-700 rounded focus:outline-none focus:ring-2 focus:ring-teal-500"
                          autoFocus
                        />
                        <button
                          onClick={saveEditing}
                          className="p-1 text-teal-600 hover:text-teal-800 dark:text-teal-400"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-teal-800 dark:text-teal-200">
                          {expert.name}
                        </h4>
                        <button
                          onClick={() => startEditing(expert.id, expert.name)}
                          className="p-1 text-teal-500 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-200"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    <p className="text-xs text-teal-600 dark:text-teal-400">
                      {expert.files.length} knowledge base{expert.files.length !== 1 ? "s" : ""}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleExpand(expert.id)}
                    className="px-2 py-1 text-xs text-teal-600 hover:text-teal-800 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-800 rounded"
                  >
                    {expandedExperts.has(expert.id) ? "Hide" : "Show"} files
                  </button>

                  <button
                    onClick={() => onRemoveExpert(expert.id)}
                    className="p-1.5 text-red-500 hover:text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                    title="Remove expert"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Expert Files (Expandable) */}
                <AnimatePresence>
                  {expandedExperts.has(expert.id) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-3 pb-3 space-y-2">
                        {expert.files.map((file) => (
                          <div
                            key={file.uri}
                            className="flex items-center gap-2 p-2 bg-white dark:bg-gray-800 rounded-lg text-sm"
                          >
                            <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span className="flex-1 truncate text-gray-700 dark:text-gray-300">
                              {file.displayName}
                            </span>
                            {file.cacheInfo && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs rounded">
                                <Zap className="w-3 h-3" />
                              </span>
                            )}
                            <button
                              onClick={() => onRemoveFileFromExpert(expert.id, file.uri)}
                              className="p-1 text-gray-400 hover:text-red-500"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}

                        {/* Add more files to this expert */}
                        {pendingFiles.length > 0 && (
                          <button
                            onClick={() => handleAddToExpert(expert.id)}
                            className="w-full py-2 text-sm text-teal-600 hover:text-teal-800 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-800/50 rounded-lg border border-dashed border-teal-300 dark:border-teal-700"
                          >
                            + Add {pendingFiles.length} pending file{pendingFiles.length !== 1 ? "s" : ""} to this expert
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Pending Files Section */}
      {pendingFiles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 border border-amber-200 dark:border-amber-800 rounded-xl bg-amber-50 dark:bg-amber-900/20"
        >
          <h4 className="text-sm font-medium text-amber-800 dark:text-amber-200 mb-3">
            {pendingFiles.length} file{pendingFiles.length !== 1 ? "s" : ""} ready to assign
          </h4>

          <div className="space-y-2 mb-4">
            {pendingFiles.map((file) => (
              <div
                key={file.uri}
                className="flex items-center gap-2 p-2 bg-white dark:bg-gray-800 rounded-lg text-sm"
              >
                <FileText className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span className="flex-1 truncate text-gray-700 dark:text-gray-300">
                  {file.displayName}
                </span>
                <button
                  onClick={() => handleRemovePendingFile(file.uri)}
                  className="p-1 text-gray-400 hover:text-red-500"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Create New Expert */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={newExpertName}
                onChange={(e) => setNewExpertName(e.target.value)}
                placeholder={`Expert ${experts.length + 1}`}
                className="flex-1 px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-amber-300 dark:border-amber-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateExpert();
                }}
              />
              <button
                onClick={handleCreateExpert}
                className="px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Expert
              </button>
            </div>

            {/* Or add to existing expert */}
            {experts.length > 0 && (
              <div className="text-center text-xs text-amber-600 dark:text-amber-400">
                or expand an existing expert above to add these files
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Upload Zone */}
      <motion.div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        animate={{
          scale: isDragOver ? 1.02 : 1,
          borderColor: isDragOver ? "#14b8a6" : "#d1d5db",
        }}
        className={`relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl transition-colors cursor-pointer ${
          isDragOver
            ? "bg-teal-50 dark:bg-teal-900/20 border-teal-500"
            : "bg-gray-50 dark:bg-gray-800/50 border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
        }`}
      >
        <input
          type="file"
          multiple
          accept=".pdf,.txt,.md,.markdown,.html,.htm,.css,.csv,.xml,.js,.mjs,.ts,.tsx,.py,.java,.c,.cpp,.h,.hpp,.cs,.go,.rs,.json"
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-label="Upload expert knowledge bases"
        />

        <AnimatePresence mode="wait">
          {isDragOver ? (
            <motion.div
              key="drag"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center"
            >
              <FileText className="w-10 h-10 text-teal-500 mb-2" />
              <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
                Drop files here
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center"
            >
              <Upload className="w-10 h-10 text-gray-400 dark:text-gray-500 mb-2" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Upload expert knowledge bases
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                PDF, TXT, MD, code files - each file or group becomes an expert
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-sm text-red-600 dark:text-red-400 text-center"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
