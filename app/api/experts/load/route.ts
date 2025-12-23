import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { GoogleGenAI } from "@google/genai";

const EXPERTS_DIR = path.join(process.cwd(), "experts");

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY!,
});

interface UploadedFile {
  uri: string;
  name: string;
  displayName: string;
  mimeType: string;
}

interface FailedFile {
  fileName: string;
  error: string;
}

interface LoadedExpert {
  id: string;
  name: string;
  folderName: string;
  files: UploadedFile[];
  failedFiles: FailedFile[];
  totalFilesAttempted: number;
}

// Map file extensions to MIME types
function getMimeType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const mimeTypes: Record<string, string> = {
    ".pdf": "application/pdf",
    ".txt": "text/plain",
    ".md": "text/markdown",
    ".markdown": "text/markdown",
    ".html": "text/html",
    ".htm": "text/html",
    ".css": "text/css",
    ".csv": "text/csv",
    ".xml": "application/xml",
    ".js": "application/javascript",
    ".mjs": "application/javascript",
    ".ts": "application/typescript",
    ".tsx": "application/typescript",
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
  return mimeTypes[ext] || "text/plain";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { expertFolders } = body as { expertFolders: string[] };

    if (!expertFolders || !Array.isArray(expertFolders) || expertFolders.length === 0) {
      return NextResponse.json(
        { error: "No expert folders specified" },
        { status: 400 }
      );
    }

    const loadedExperts: LoadedExpert[] = [];
    const skippedFolders: { folderName: string; reason: string }[] = [];

    for (const folderName of expertFolders) {
      const folderPath = path.join(EXPERTS_DIR, folderName);

      // Security check: ensure the path is within EXPERTS_DIR
      const resolvedPath = path.resolve(folderPath);
      if (!resolvedPath.startsWith(EXPERTS_DIR)) {
        console.error(`Security: attempted path traversal with ${folderName}`);
        skippedFolders.push({ folderName, reason: "Invalid path" });
        continue;
      }

      try {
        await fs.access(folderPath);
      } catch {
        console.error(`Expert folder not found: ${folderName}`);
        skippedFolders.push({ folderName, reason: "Folder not found" });
        continue;
      }

      const files = await fs.readdir(folderPath);
      const supportedFiles = files.filter(file =>
        !file.startsWith(".") &&
        /\.(pdf|txt|md|markdown|html|htm|css|csv|xml|js|mjs|ts|tsx|py|java|c|cpp|h|hpp|cs|go|rs|json)$/i.test(file)
      );

      const uploadedFiles: UploadedFile[] = [];
      const failedFiles: FailedFile[] = [];

      for (const fileName of supportedFiles) {
        const filePath = path.join(folderPath, fileName);

        try {
          const fileBuffer = await fs.readFile(filePath);
          const mimeType = getMimeType(fileName);

          // Upload to Google AI
          const uploadResult = await ai.files.upload({
            file: new Blob([fileBuffer], { type: mimeType }),
            config: {
              mimeType,
              displayName: fileName,
            },
          });

          if (uploadResult.uri) {
            uploadedFiles.push({
              uri: uploadResult.uri,
              name: uploadResult.name || fileName,
              displayName: fileName,
              mimeType,
            });
          } else {
            failedFiles.push({
              fileName,
              error: "No URI returned from upload",
            });
          }
        } catch (fileError) {
          const errorMessage = fileError instanceof Error ? fileError.message : "Unknown error";
          console.error(`Error uploading file ${fileName}:`, fileError);
          failedFiles.push({
            fileName,
            error: errorMessage,
          });
        }
      }

      // Always include the expert, even if some files failed
      // This way the user knows what happened
      loadedExperts.push({
        id: crypto.randomUUID(),
        name: folderName.replace(/_/g, " "),
        folderName,
        files: uploadedFiles,
        failedFiles,
        totalFilesAttempted: supportedFiles.length,
      });
    }

    // Calculate summary statistics
    const totalFilesUploaded = loadedExperts.reduce((sum, e) => sum + e.files.length, 0);
    const totalFilesFailed = loadedExperts.reduce((sum, e) => sum + e.failedFiles.length, 0);

    return NextResponse.json({
      success: true,
      experts: loadedExperts,
      skippedFolders,
      summary: {
        expertsLoaded: loadedExperts.length,
        totalFilesUploaded,
        totalFilesFailed,
        hasFailures: totalFilesFailed > 0 || skippedFolders.length > 0,
      },
    });
  } catch (error) {
    console.error("Error loading experts:", error);
    return NextResponse.json(
      { error: "Failed to load expert files" },
      { status: 500 }
    );
  }
}
