import { genAI } from "./google-ai";
import type { FileInfo } from "./types";

const MAX_POLL_ATTEMPTS = 60;
const POLL_INTERVAL_MS = 2000;

export async function uploadFile(
  file: File,
  mimeType?: string
): Promise<{ file: FileInfo; error?: never } | { file?: never; error: string }> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const effectiveMimeType = mimeType || file.type;

    const uploadResult = await genAI.files.upload({
      file: new Blob([buffer], { type: effectiveMimeType }),
      config: {
        displayName: file.name,
        mimeType: effectiveMimeType,
      },
    });

    if (!uploadResult.name) {
      return { error: "Failed to upload file - no file name returned" };
    }

    const activeFile = await pollForActiveState(uploadResult.name);

    if (!activeFile) {
      return { error: "File processing timed out. Please try again." };
    }

    return {
      file: {
        uri: activeFile.uri || "",
        name: activeFile.name || "",
        displayName: activeFile.displayName || file.name,
        mimeType: activeFile.mimeType || file.type,
        sizeBytes: activeFile.sizeBytes,
      },
    };
  } catch (error) {
    console.error("Upload error:", error);
    return {
      error:
        error instanceof Error ? error.message : "Failed to upload file",
    };
  }
}

async function pollForActiveState(
  fileName: string
): Promise<{
  uri?: string;
  name?: string;
  displayName?: string;
  mimeType?: string;
  sizeBytes?: number;
} | null> {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    try {
      const fileInfo = await genAI.files.get({ name: fileName });

      if (fileInfo.state === "ACTIVE") {
        return {
          uri: fileInfo.uri,
          name: fileInfo.name,
          displayName: fileInfo.displayName,
          mimeType: fileInfo.mimeType,
          sizeBytes: fileInfo.sizeBytes ? Number(fileInfo.sizeBytes) : undefined,
        };
      }

      if (fileInfo.state === "FAILED") {
        console.error("File processing failed:", fileInfo);
        return null;
      }

      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    } catch (error) {
      console.error("Polling error:", error);
      return null;
    }
  }

  return null;
}

export async function deleteFile(fileName: string): Promise<boolean> {
  try {
    await genAI.files.delete({ name: fileName });
    return true;
  } catch (error) {
    console.error("Delete error:", error);
    return false;
  }
}

export async function listFiles(): Promise<FileInfo[]> {
  try {
    const response = await genAI.files.list();
    const files: FileInfo[] = [];

    for await (const file of response) {
      files.push({
        uri: file.uri || "",
        name: file.name || "",
        displayName: file.displayName || "",
        mimeType: file.mimeType || "",
        sizeBytes: file.sizeBytes ? Number(file.sizeBytes) : undefined,
      });
    }

    return files;
  } catch (error) {
    console.error("List files error:", error);
    return [];
  }
}
