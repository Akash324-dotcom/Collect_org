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

    if (request.method === "POST" && url.pathname === "/upload") {
      try {
        const contentType =
          request.headers.get("content-type") || "application/octet-stream";
        const userId = request.headers.get("x-user-id") || "unknown-user";

        let ext = "bin";
        if (contentType === "image/jpeg") ext = "jpg";
        else if (contentType === "image/png") ext = "png";
        else if (contentType === "image/webp") ext = "webp";
        else if (contentType === "video/mp4") ext = "mp4";
        else if (contentType === "video/quicktime") ext = "mov";

        const postId = crypto.randomUUID();
        const key = `users/${userId}/posts/${postId}/original.${ext}`;

        await env.MEDIA_BUCKET.put(key, request.body, {
          httpMetadata: {
            contentType,
          },
        });

        return Response.json({ success: true, key, postId });
      } catch (error) {
        return Response.json(
          { success: false, error: "Upload failed" },
          { status: 500 }
        );
      }
    }

if (request.method === "GET" && url.pathname.startsWith("/media/")) {
  try {
    const rawPath = url.pathname.replace("/media/", "");
    const key = decodeURIComponent(rawPath);
    const object = await env.MEDIA_BUCKET.get(key);

    if (!object) {
      return Response.json(
        {
          success: false,
          error: "Object not found",
          lookedForKey: key,
          rawPath,
        },
        { status: 404 }
      );
    }

    return new Response(object.body, {
      headers: {
        "Content-Type":
          object.httpMetadata?.contentType || "application/octet-stream",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: "Failed to fetch media",
        details: String(error),
      },
      { status: 500 }
    );
  }
}
  },
};
