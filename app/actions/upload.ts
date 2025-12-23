"use server";

import { uploadFile } from "@/lib/file-manager";
import { createCache } from "@/lib/cache-manager";
import type { UploadResponse, FileInfo } from "@/lib/types";

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const CACHE_TTL_SECONDS = 1800; // 30 minutes

// Supported file types for Google AI
const ALLOWED_MIME_TYPES: Record<string, string> = {
  // Documents
  "application/pdf": "application/pdf",
  "text/plain": "text/plain",
  "text/markdown": "text/markdown",
  "text/x-markdown": "text/markdown",
  "text/html": "text/html",
  "text/css": "text/css",
  "text/csv": "text/csv",
  "text/xml": "text/xml",
  // Code files
  "text/javascript": "text/javascript",
  "application/javascript": "application/javascript",
  "application/x-javascript": "application/x-javascript",
  "text/x-python": "text/x-python",
  "application/x-python-code": "text/x-python",
  "text/x-java-source": "text/x-java",
  "text/x-c": "text/x-c",
  "text/x-c++": "text/x-c++",
  "text/x-csharp": "text/x-csharp",
  "text/x-go": "text/x-go",
  "text/x-rust": "text/x-rust",
  "text/x-typescript": "text/x-typescript",
  "application/json": "application/json",
  "application/xml": "application/xml",
};

// File extensions to MIME type mapping (fallback)
const EXTENSION_TO_MIME: Record<string, string> = {
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".markdown": "text/markdown",
  ".html": "text/html",
  ".htm": "text/html",
  ".css": "text/css",
  ".csv": "text/csv",
  ".xml": "text/xml",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".ts": "text/x-typescript",
  ".tsx": "text/x-typescript",
  ".py": "text/x-python",
  ".java": "text/x-java",
  ".c": "text/x-c",
  ".cpp": "text/x-c++",
  ".h": "text/x-c",
  ".hpp": "text/x-c++",
  ".cs": "text/x-csharp",
  ".go": "text/x-go",
  ".rs": "text/x-rust",
  ".json": "application/json",
};

function getMimeType(file: File): string | null {
  // First try the file's declared MIME type
  if (file.type && ALLOWED_MIME_TYPES[file.type]) {
    return ALLOWED_MIME_TYPES[file.type];
  }

  // Fallback to extension-based detection
  const fileName = file.name.toLowerCase();
  for (const [ext, mime] of Object.entries(EXTENSION_TO_MIME)) {
    if (fileName.endsWith(ext)) {
      return mime;
    }
  }

  return null;
}

export async function uploadDocument(formData: FormData): Promise<UploadResponse> {
  try {
    const file = formData.get("file") as File | null;

    if (!file) {
      return { success: false, error: "No file provided" };
    }

    const mimeType = getMimeType(file);
    if (!mimeType) {
      return {
        success: false,
        error: "Invalid file type. Supported: PDF, TXT, MD, HTML, CSV, JSON, and code files.",
      };
    }

    if (file.size > MAX_FILE_SIZE) {
      return {
        success: false,
        error: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB.`,
      };
    }

    if (file.size === 0) {
      return { success: false, error: "File is empty" };
    }

    // Step 1: Upload the file to Google AI with detected MIME type
    const uploadResult = await uploadFile(file, mimeType);

    if (uploadResult.error || !uploadResult.file) {
      return { success: false, error: uploadResult.error || "Upload failed" };
    }

    const fileInfo: FileInfo = uploadResult.file;

    // Step 2: Create a cached context for faster subsequent queries
    // This caches the file content + system instruction for 75-90% cost savings
    console.log(`Creating cache for file: ${fileInfo.displayName} (${mimeType})`);
    const cacheResult = await createCache(
      fileInfo.uri,
      fileInfo.displayName,
      CACHE_TTL_SECONDS,
      mimeType
    );

    if (cacheResult.error) {
      // Cache creation failed, but file upload succeeded
      // Return success without cache (will use direct file attachment)
      if (cacheResult.error === "FILE_TOO_SMALL") {
        console.log(`File "${fileInfo.displayName}" too small for caching, will use direct attachment`);
      } else {
        console.warn(`Cache creation failed: ${cacheResult.error}`);
      }
      return {
        success: true,
        fileInfo: fileInfo,
      };
    }

    // Return file info with cache information
    const fileInfoWithCache: FileInfo = {
      ...fileInfo,
      cacheInfo: cacheResult.cache,
    };

    return {
      success: true,
      fileInfo: fileInfoWithCache,
    };
  } catch (error) {
    console.error("Upload action error:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred during upload",
    };
  }
}
