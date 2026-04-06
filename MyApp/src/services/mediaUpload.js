import { File } from "expo-file-system";
import { fetch as expoFetch } from "expo/fetch";

const WORKER_BASE_URL = "https://collect-worker.collect-media.workers.dev";

export async function uploadMediaToR2({ fileUri, userId, mimeType }) {
  console.log("Uploading:", fileUri);
  console.log("Mime type:", mimeType);
  console.log("User ID:", userId);

  const file = new File(fileUri);

  const response = await expoFetch(`${WORKER_BASE_URL}/upload`, {
    method: "POST",
    headers: {
      "Content-Type": mimeType || "application/octet-stream",
      "x-user-id": userId,
    },
    body: file,
  });

  const text = await response.text();
  console.log("Worker raw response:", text);

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Non-JSON response: ${text}`);
  }

  if (!response.ok || !data.success) {
    throw new Error(data.error || `Upload failed (${response.status})`);
  }

  return data;
}
export async function deleteMediaFromR2({ fileKey, userId }) {
  if (!fileKey) return;
  
  console.log("Requesting R2 deletion for key:", fileKey);

  try {
    const response = await expoFetch(`${WORKER_BASE_URL}/delete`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId,
      },
      body: JSON.stringify({ fileKey }),
    });

    const text = await response.text();
    let data;

    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Non-JSON response from worker: ${text}`);
    }

    if (!response.ok || !data.success) {
      throw new Error(data.error || `Deletion failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("deleteMediaFromR2 Error:", error);
    throw error;
  }
}

/**
 * Helper to extract the filename (key) from a full URL
 * Use this in your deletePost function before calling deleteMediaFromR2
 */
export function extractKeyFromUrl(url) {
  if (!url) return null;
  
  // This looks for the word "media/" and takes everything after it
  const parts = url.split('/media/');
  if (parts.length < 2) return null;

  // decodeURIComponent turns %2F back into / so the Worker/R2 understands the folders
  return decodeURIComponent(parts[1]);
}