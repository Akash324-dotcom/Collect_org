/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. CORS preflight (Updated to allow DELETE)
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: corsHeaders(),
      });
    }

    // 2. DELETE /delete (NEW ROUTE)
    if (request.method === "DELETE" && url.pathname === "/delete") {
      try {
        const { fileKey } = await request.json();
        const userId = request.headers.get("x-user-id");

        if (!fileKey) {
          return Response.json({ success: false, error: "No fileKey provided" }, { status: 400, headers: corsHeaders() });
        }

        // Optional: Basic security check to ensure users only delete their own files
        // This assumes your keys start with "users/USER_ID/..."
        if (fileKey && !fileKey.startsWith(`users/${userId}/`)) {
           console.log(`Unauthorized delete attempt: User ${userId} tried to delete ${fileKey}`);
           // return Response.json({ success: false, error: "Unauthorized" }, { status: 403, headers: corsHeaders() });
        }

        await env.MEDIA_BUCKET.delete(fileKey);

        return Response.json({ success: true, message: "Deleted successfully" }, { headers: corsHeaders() });
      } catch (error) {
        return Response.json({ success: false, error: String(error) }, { status: 500, headers: corsHeaders() });
      }
    }

    // 3. UPLOAD /upload
    if (request.method === "POST" && url.pathname === "/upload") {
      const uploadType = request.headers.get("x-upload-type") || "post";
      try {
        const rawContentType = request.headers.get("content-type") || "application/octet-stream";
        const contentType = rawContentType.split(";")[0].trim().toLowerCase();
        const userId = request.headers.get("x-user-id") || "unknown-user";

        let ext = "bin";
        if (contentType === "image/jpeg" || contentType === "image/jpg") ext = "jpg";
        else if (contentType === "image/png") ext = "png";
        else if (contentType === "image/webp") ext = "webp";
        else if (contentType === "image/heic") ext = "heic";
        else if (contentType === "image/heif") ext = "heif";
        else if (contentType === "video/mp4") ext = "mp4";
        else if (contentType === "video/quicktime") ext = "mov";

        if (ext === "bin") {
          return Response.json({ success: false, error: "Unsupported type" }, { status: 415, headers: corsHeaders() });
        }

      let key;
      let postId = null;

      if(uploadType === "profile-picture"){
        key = `users/${userId}/profile/profile-picture.${ext}`;
      }else{
        postId = crypto.randomUUID();
        key = `users/${userId}/posts/${postId}/original.${ext}`;
      }

        await env.MEDIA_BUCKET.put(key, request.body, {
          httpMetadata: { contentType, contentDisposition: "inline" },
        });

        const mediaUrl = `${url.origin}/media/${encodeURIComponent(key)}`;

        return Response.json({ success: true, key, postId, mediaUrl }, { headers: corsHeaders() });
      } catch (error) {
        return Response.json({ success: false, error: "Upload failed", details: String(error) }, { status: 500, headers: corsHeaders() });
      }
    }

    // 4. GET /media (Streaming logic)
    if ((request.method === "GET" || request.method === "HEAD") && url.pathname.startsWith("/media/")) {
      try {
        const rawPath = url.pathname.replace("/media/", "");
        const key = decodeURIComponent(rawPath);
        let object = await env.MEDIA_BUCKET.get(key);

        if (!object) return new Response("Not found", { status: 404 });

        const headers = new Headers();
        object.writeHttpMetadata(headers);
        const contentType = headers.get("Content-Type") || "application/octet-stream";
        
        headers.set("Access-Control-Allow-Origin", "*");
        headers.set("Accept-Ranges", "bytes");
        headers.set("Content-Disposition", "inline");

        const rangeHeader = request.headers.get("range");
        if (rangeHeader && (contentType.startsWith("video/") || contentType.startsWith("audio/"))) {
          object = await env.MEDIA_BUCKET.get(key, { range: request.headers });
          if (!object) return new Response("Not found", { status: 404 });
          
          object.writeHttpMetadata(headers);
          if (object.range) {
            const offset = object.range.offset ?? 0;
            const length = object.range.length ?? object.size;
            headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
            headers.set("Content-Length", String(length));
            return new Response(request.method === "HEAD" ? null : object.body, { status: 206, headers });
          }
        }

        headers.set("Content-Length", String(object.size));
        return new Response(request.method === "HEAD" ? null : object.body, { status: 200, headers });
      } catch (error) {
        return Response.json({ success: false, error: String(error) }, { status: 500, headers: corsHeaders() });
      }
    }

    return new Response("Not found", { status: 404, headers: corsHeaders() });
  },
};

// --- Updated CORS Headers to include DELETE ---
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-user-id, Range",
  };
}
