"use client";

import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import type { UploadStatus } from "@/lib/types";

interface ProcessingStatusProps {
  status: UploadStatus;
}

export default function ProcessingStatus({ status }: ProcessingStatusProps) {
  const messages = {
    uploading: "Uploading document...",
    processing: "Processing document...",
    idle: "",
    ready: "",
    error: "",
  };

  const descriptions = {
    uploading: "Sending your PDF to Google AI",
    processing: "Google is analyzing and indexing your document. This may take a moment.",
    idle: "",
    ready: "",
    error: "",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center p-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl"
    >
      <div className="relative mb-4">
        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center">
          <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
        </div>
        <div className="absolute -bottom-1 -right-1">
          <Spinner size="sm" />
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center"
      >
        <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">
          {messages[status]}
        </p>
        <p className="text-xs text-blue-600 dark:text-blue-400 max-w-xs">
          {descriptions[status]}
        </p>
      </motion.div>

      <motion.div
        className="mt-4 flex gap-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-blue-500 rounded-full"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}
