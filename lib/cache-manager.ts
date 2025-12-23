import { genAI, MODEL_ID, SYSTEM_INSTRUCTION } from "./google-ai";
import type { CacheInfo } from "./types";

// Default cache TTL: 30 minutes (in seconds)
const DEFAULT_CACHE_TTL = 1800;

/**
 * Creates a cached context for a file.
 * This caches the file content and system instruction for faster subsequent queries.
 *
 * Benefits:
 * - 75-90% cost reduction on cached input tokens
 * - Faster response times for repeated queries
 * - File content is pre-processed and ready for inference
 */
export async function createCache(
  fileUri: string,
  displayName: string,
  ttlSeconds: number = DEFAULT_CACHE_TTL,
  mimeType: string = "application/pdf"
): Promise<{ cache: CacheInfo; error?: never } | { cache?: never; error: string }> {
  try {
    const fileType = mimeType.startsWith("text/") ? "text document" :
                     mimeType === "application/pdf" ? "PDF document" :
                     mimeType === "application/json" ? "JSON file" : "document";

    const cache = await genAI.caches.create({
      model: MODEL_ID,
      config: {
        displayName: `doc-cache-${displayName}`,
        systemInstruction: SYSTEM_INSTRUCTION,
        contents: [
          {
            role: "user",
            parts: [
              {
                fileData: {
                  fileUri: fileUri,
                  mimeType: mimeType,
                },
              },
              {
                text: `I have uploaded a ${fileType}. Please analyze it thoroughly and be ready to answer questions about its contents.`,
              },
            ],
          },
          {
            role: "model",
            parts: [
              {
                text: `I have received and thoroughly analyzed the ${fileType}. I understand its structure, content, and key information. I'm ready to answer your questions about its contents. What would you like to know?`,
              },
            ],
          },
        ],
        ttl: `${ttlSeconds}s`,
      },
    });

    if (!cache.name) {
      return { error: "Failed to create cache - no cache name returned" };
    }

    return {
      cache: {
        name: cache.name,
        displayName: cache.displayName || displayName,
        model: cache.model || MODEL_ID,
        expireTime: cache.expireTime || new Date(Date.now() + ttlSeconds * 1000).toISOString(),
        createTime: cache.createTime || new Date().toISOString(),
      },
    };
  } catch (error) {
    // Check if the error is due to content being too small for caching
    const errorMessage = error instanceof Error ? error.message : String(error);
    const isTooSmall = errorMessage.includes("too small") ||
                       errorMessage.includes("min_total_token_count");

    if (isTooSmall) {
      console.log(`File "${displayName}" is too small for caching (min 1024 tokens). Will use direct attachment.`);
      return {
        error: "FILE_TOO_SMALL", // Special error code that upload action can check
      };
    }

    console.error("Cache creation error:", error);
    return {
      error: errorMessage,
    };
  }
}

/**
 * Gets information about an existing cache
 */
export async function getCache(
  cacheName: string
): Promise<CacheInfo | null> {
  try {
    const cache = await genAI.caches.get({ name: cacheName });

    if (!cache || !cache.name) {
      return null;
    }

    return {
      name: cache.name,
      displayName: cache.displayName || "",
      model: cache.model || MODEL_ID,
      expireTime: cache.expireTime || "",
      createTime: cache.createTime || "",
    };
  } catch (error) {
    console.error("Get cache error:", error);
    return null;
  }
}

/**
 * Updates the TTL of an existing cache
 */
export async function updateCacheTTL(
  cacheName: string,
  ttlSeconds: number
): Promise<boolean> {
  try {
    await genAI.caches.update({
      name: cacheName,
      config: {
        ttl: `${ttlSeconds}s`,
      },
    });
    return true;
  } catch (error) {
    console.error("Update cache TTL error:", error);
    return false;
  }
}

/**
 * Deletes a cache
 */
export async function deleteCache(cacheName: string): Promise<boolean> {
  try {
    await genAI.caches.delete({ name: cacheName });
    return true;
  } catch (error) {
    console.error("Delete cache error:", error);
    return false;
  }
}

/**
 * Lists all caches
 */
export async function listCaches(): Promise<CacheInfo[]> {
  try {
    const response = await genAI.caches.list();
    const caches: CacheInfo[] = [];

    for await (const cache of response) {
      if (cache.name) {
        caches.push({
          name: cache.name,
          displayName: cache.displayName || "",
          model: cache.model || "",
          expireTime: cache.expireTime || "",
          createTime: cache.createTime || "",
        });
      }
    }

    return caches;
  } catch (error) {
    console.error("List caches error:", error);
    return [];
  }
}

/**
 * Checks if a cache is still valid (not expired)
 */
export function isCacheValid(cache: CacheInfo): boolean {
  if (!cache.expireTime) return false;

  const expireDate = new Date(cache.expireTime);
  return expireDate > new Date();
}
