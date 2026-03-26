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