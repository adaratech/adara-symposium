"use client";

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, X, Zap, Trash2 } from "lucide-react";
import { uploadDocument } from "@/app/actions/upload";
import type { FileInfo, UploadStatus } from "@/lib/types";
import ProcessingStatus from "@/components/upload/ProcessingStatus";

interface QuestionMaterialsZoneProps {
  files: FileInfo[];
  onFileUploaded: (file: FileInfo) => void;
  onRemoveFile: (fileUri: string) => void;
  onClearAll: () => void;
}

export default function QuestionMaterialsZone({
  files,
  onFileUploaded,
  onRemoveFile,
  onClearAll,
}: QuestionMaterialsZoneProps) {
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // File upload handler
  const handleFiles = useCallback(async (fileList: File[]) => {
    setError(null);
    setUploadStatus("uploading");

    for (const file of fileList) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        setUploadStatus("processing");
        const result = await uploadDocument(formData);

        if (result.success && result.fileInfo) {
          onFileUploaded(result.fileInfo);
        } else {
          setError(`Failed to upload ${file.name}: ${result.error || "Unknown error"}`);
        }
      } catch (err) {
        console.error("Upload error:", err);
        setError(`Error uploading ${file.name}`);
      }
    }

    setUploadStatus("idle");
  }, [onFileUploaded]);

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

  if (uploadStatus === "uploading" || uploadStatus === "processing") {
    return <ProcessingStatus status={uploadStatus} />;
  }

  return (
    <div className="space-y-3">
      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {files.length} material{files.length !== 1 ? "s" : ""} uploaded
            </p>
            {files.length > 1 && (
              <button
                onClick={onClearAll}
                className="text-xs text-red-600 hover:text-red-800 dark:text-red-400 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                Clear all
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-32 overflow-y-auto">
            <AnimatePresence mode="popLayout">
              {files.map((file) => (
                <motion.div
                  key={file.uri}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  layout
                  className="flex items-center gap-2 p-2 bg-gray-100 dark:bg-gray-800 rounded-lg"
                >
                  <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="flex-1 text-sm truncate text-gray-700 dark:text-gray-300">
                    {file.displayName}
                  </span>
                  {file.cacheInfo && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs rounded">
                      <Zap className="w-3 h-3" />
                    </span>
                  )}
                  <button
                    onClick={() => onRemoveFile(file.uri)}
                    className="p-1 text-gray-400 hover:text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Upload Zone */}
      <motion.div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        animate={{
          scale: isDragOver ? 1.02 : 1,
          borderColor: isDragOver ? "#6b7280" : "#d1d5db",
        }}
        className={`relative flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-xl transition-colors cursor-pointer ${
          isDragOver
            ? "bg-gray-100 dark:bg-gray-800 border-gray-500"
            : "bg-gray-50 dark:bg-gray-800/50 border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
        }`}
      >
        <input
          type="file"
          multiple
          accept=".pdf,.txt,.md,.markdown,.html,.htm,.css,.csv,.xml,.js,.mjs,.ts,.tsx,.py,.java,.c,.cpp,.h,.hpp,.cs,.go,.rs,.json"
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-label="Upload question materials"
        />

        <AnimatePresence mode="wait">
          {isDragOver ? (
            <motion.div
              key="drag"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="flex flex-col items-center"
            >
              <FileText className="w-8 h-8 text-gray-500 mb-1" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Drop files here
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="flex flex-col items-center"
            >
              <Upload className="w-8 h-8 text-gray-400 dark:text-gray-500 mb-1" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {files.length > 0 ? "Add more materials" : "Drop or click to upload"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500">
                Context documents for your question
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
