import { NextRequest, NextResponse } from "next/server";
import { createInternalBackendHeaders } from "@/lib/auth/internalToken";

export const maxDuration = 120;

function getBackendBaseUrl(): string {
  const url = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  return url.replace(/\/$/, "");
}

async function postPreviewUpstream(
  backendBase: string,
  path: string,
  headers: Record<string, string>,
  payload: unknown,
  timeoutMs: number
): Promise<Response> {
  const primaryUrl = `${backendBase}${path}`;
  const isRemoteInDev =
    process.env.NODE_ENV === "development" &&
    !backendBase.includes("localhost") &&
    !backendBase.includes("127.0.0.1");

  try {
    const res = await fetch(primaryUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(isRemoteInDev ? 20000 : timeoutMs),
    });
    if (isRemoteInDev && res.status === 404) {
      return await fetch(`http://127.0.0.1:8000${path}`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs),
      });
    }
    return res;
  } catch (err) {
    if (isRemoteInDev) {
      return await fetch(`http://127.0.0.1:8000${path}`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs),
      });
    }
    throw err;
  }
}

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

/** Public read/preview endpoint for /youtube-summarizer -> /content/[id] without opening full proxy. */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body.action || "summarize";
    const backendBase = getBackendBaseUrl();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...createInternalBackendHeaders("public-preview"),
    };

    if (action === "summarize") {
      const videoId = typeof body.videoId === "string" ? body.videoId.trim() : "";
      if (!YOUTUBE_ID_RE.test(videoId)) {
        return NextResponse.json({ error: "Invalid YouTube video ID." }, { status: 400 });
      }

      const upstream = await postPreviewUpstream(
        backendBase,
        "/api/youtube/summarize",
        headers,
        { url: `https://www.youtube.com/watch?v=${videoId}` },
        90000
      );

      const data = await upstream.json();
      return NextResponse.json(data, { status: upstream.status });
    }

    if (action === "chat") {
      const message = typeof body.message === "string" ? body.message.trim() : "";
      if (!message) {
        return NextResponse.json({ error: "Message is required." }, { status: 400 });
      }

      const upstream = await postPreviewUpstream(
        backendBase,
        "/api/chat/ask",
        headers,
        {
          message: message.slice(0, 1000),
          context: typeof body.context === "string" ? body.context.slice(0, 8000) : "",
          chunks: Array.isArray(body.chunks) ? body.chunks.slice(0, 25) : undefined,
          history: Array.isArray(body.history) ? body.history.slice(-6) : [],
        },
        60000
      );

      const data = await upstream.json();
      return NextResponse.json(data, { status: upstream.status });
    }

    return NextResponse.json({ error: "Invalid preview action." }, { status: 400 });
  } catch (error) {
    console.error("YouTube preview error:", error);
    return NextResponse.json(
      { error: "AI Tutor backend is unavailable right now. Please try again shortly." },
      { status: 503 }
    );
  }
}
