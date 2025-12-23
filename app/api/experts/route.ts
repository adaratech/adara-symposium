import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const EXPERTS_DIR = path.join(process.cwd(), "experts");

export interface ExpertFolder {
  name: string;
  displayName: string;
  fileCount: number;
  files: string[];
}

export async function GET() {
  try {
    // Check if experts directory exists
    try {
      await fs.access(EXPERTS_DIR);
    } catch {
      return NextResponse.json({ experts: [] });
    }

    // Read all directories in the experts folder
    const entries = await fs.readdir(EXPERTS_DIR, { withFileTypes: true });

    const experts: ExpertFolder[] = [];

    for (const entry of entries) {
      if (entry.isDirectory() && !entry.name.startsWith(".")) {
        const folderPath = path.join(EXPERTS_DIR, entry.name);
        const files = await fs.readdir(folderPath);

        // Filter out hidden files and get supported file types
        const supportedFiles = files.filter(file =>
          !file.startsWith(".") &&
          /\.(pdf|txt|md|markdown|html|htm|css|csv|xml|js|mjs|ts|tsx|py|java|c|cpp|h|hpp|cs|go|rs|json)$/i.test(file)
        );

        if (supportedFiles.length > 0) {
          experts.push({
            name: entry.name,
            displayName: entry.name.replace(/_/g, " "),
            fileCount: supportedFiles.length,
            files: supportedFiles,
          });
        }
      }
    }

    // Sort alphabetically by display name
    experts.sort((a, b) => a.displayName.localeCompare(b.displayName));

    return NextResponse.json({ experts });
  } catch (error) {
    console.error("Error listing experts:", error);
    return NextResponse.json(
      { error: "Failed to list experts" },
      { status: 500 }
    );
  }
}
