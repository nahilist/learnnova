import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { createInternalBackendHeaders } from "@/lib/auth/internalToken";
import { checkAndIncrementQuestionQuota, getUploadQuotaStatus } from "@/lib/quotas";
import { gradeQuizForUser, saveQuizForUser, type StoredQuizQuestionInput } from "@/lib/quizzes";

export const maxDuration = 120;

// Get backend URL from environment, defaulting to local dev URL
function getBackendBaseUrl(): string {
  const url = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  return url.replace(/\/$/, "");
}

function isLocalBackend(baseUrl: string): boolean {
  return baseUrl.includes("localhost") || baseUrl.includes("127.0.0.1");
}

async function fetchUpstream(
  url: string,
  method: string,
  headers: Headers,
  body: ArrayBuffer | undefined,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method,
      headers,
      body,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

// Restricted allowed upstream subpaths
const ALLOWED_PATH_PREFIXES = ["health", "chat", "study", "documents", "youtube"];

async function handleProxy(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  const pathSegments = resolvedParams.path || [];

  // Strip leading 'api' if duplicated
  const cleanSegments = pathSegments[0] === "api" ? pathSegments.slice(1) : pathSegments;
  const subpath = cleanSegments.join("/");

  // Validate allowed upstream paths to prevent open proxying
  const isAllowed = ALLOWED_PATH_PREFIXES.some(
    (prefix) => cleanSegments[0] === prefix || subpath.startsWith(prefix)
  );

  if (!isAllowed && subpath !== "") {
    return NextResponse.json(
      { error: "Invalid or restricted backend endpoint requested." },
      { status: 403 }
    );
  }

  const backendBase = getBackendBaseUrl();
  const search = request.nextUrl.search;
  const targetUrl = `${backendBase}/api/${subpath}${search}`;
  let stage: "proxy" | "upstream" = "proxy";

  try {
    // Health check does not strictly require auth
    const isPublicEndpoint = subpath === "health";
    const user = await getAuthenticatedUser();

    if (!isPublicEndpoint && !user) {
      return NextResponse.json(
        { error: "Authentication required. Your session has expired or is invalid." },
        { status: 401 }
      );
    }

    // Enforce AI question quotas on chat & study generation endpoints
    const isAiQuestionEndpoint =
      subpath.startsWith("chat/ask") ||
      subpath.startsWith("study/flashcards") ||
      subpath === "study/quiz";

    if (isAiQuestionEndpoint && user) {
      const quota = await checkAndIncrementQuestionQuota(user.id);
      if (!quota.allowed) {
        return NextResponse.json(
          { error: quota.resetMessage, upgradeRequired: true },
          { status: 429 }
        );
      }
    }

    // Enforce upload/free-tier quota on ingestion endpoints
    const isUploadIngestionEndpoint =
      subpath.startsWith("documents/") || subpath.startsWith("youtube/summarize");

    if (isUploadIngestionEndpoint && user) {
      const quota = await getUploadQuotaStatus(user.id, 0);
      if (!quota.allowed) {
        return NextResponse.json(
          { error: quota.resetMessage, upgradeRequired: true },
          { status: 429 }
        );
      }
    }

    const forwardHeaders = new Headers();
    const contentType = request.headers.get("content-type");
    if (contentType) {
      forwardHeaders.set("Content-Type", contentType);
    }
    forwardHeaders.set("Accept", request.headers.get("accept") || "application/json");

    if (user) {
      const secureHeaders = createInternalBackendHeaders(user.id, user.email);
      for (const [k, v] of Object.entries(secureHeaders)) {
        forwardHeaders.set(k, v);
      }
    }

    const method = request.method;
    const body = method !== "GET" && method !== "HEAD" ? await request.arrayBuffer() : undefined;

    // Server-side quiz grading against Postgres when quizId/documentId is stored
    if (subpath === "study/quiz/submit" && user && body) {
      try {
        const submitPayload = JSON.parse(new TextDecoder().decode(body)) as {
          quizId?: string;
          documentId?: string;
          answers?: Record<string, number>;
        };
        if (submitPayload.answers && (submitPayload.quizId || submitPayload.documentId)) {
          const graded = await gradeQuizForUser({
            userId: user.id,
            quizId: submitPayload.quizId,
            documentId: submitPayload.documentId,
            answers: submitPayload.answers,
          });
          if (graded) {
            return NextResponse.json(graded);
          }
        }
      } catch (gradeErr) {
        console.warn("Postgres quiz lookup notice, falling back to upstream:", gradeErr);
      }
    }

    const isRemoteInDev =
      process.env.NODE_ENV === "development" && !isLocalBackend(backendBase);
    const primaryTimeoutMs = isRemoteInDev
      ? 20000
      : isUploadIngestionEndpoint
        ? 115000
        : 60000;
    const localFallbackUrl = `http://127.0.0.1:8000/api/${subpath}${search}`;

    stage = "upstream";
    let upstreamResponse: Response;
    try {
      upstreamResponse = await fetchUpstream(
        targetUrl,
        method,
        forwardHeaders,
        body,
        primaryTimeoutMs
      );
      if (isRemoteInDev && upstreamResponse.status === 404) {
        upstreamResponse = await fetchUpstream(
          localFallbackUrl,
          method,
          forwardHeaders,
          body,
          isUploadIngestionEndpoint ? 115000 : 60000
        );
      }
    } catch (primaryErr) {
      if (isRemoteInDev) {
        console.warn(
          `Remote backend ${targetUrl} failed in dev, retrying local backend ${localFallbackUrl}:`,
          primaryErr instanceof Error ? primaryErr.message : primaryErr
        );
        upstreamResponse = await fetchUpstream(
          localFallbackUrl,
          method,
          forwardHeaders,
          body,
          isUploadIngestionEndpoint ? 115000 : 60000
        );
      } else {
        throw primaryErr;
      }
    }

    // Forward streaming responses (like SSE or chunked transfer)
    const isStream = upstreamResponse.headers.get("content-type")?.includes("text/event-stream");
    if (isStream && upstreamResponse.body) {
      return new NextResponse(upstreamResponse.body as unknown as ReadableStream, {
        status: upstreamResponse.status,
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    // Persist generated quiz in Postgres and strip answer keys from browser response
    if (subpath === "study/quiz" && upstreamResponse.ok && user) {
      try {
        const reqJson = body ? (JSON.parse(new TextDecoder().decode(body)) as { documentId?: string; difficulty?: string }) : {};
        const upstreamJson = (await upstreamResponse.json()) as { questions?: StoredQuizQuestionInput[] };
        if (Array.isArray(upstreamJson.questions) && upstreamJson.questions.length > 0) {
          const saved = await saveQuizForUser({
            userId: user.id,
            documentId: reqJson.documentId,
            difficulty: reqJson.difficulty,
            questions: upstreamJson.questions,
          });
          return NextResponse.json(saved);
        }
        return NextResponse.json(upstreamJson);
      } catch (persistErr) {
        console.error("Failed persisting generated quiz:", persistErr);
      }
    }

    const responseData = await upstreamResponse.arrayBuffer();
    const responseHeaders = new Headers();
    const upstreamContentType = upstreamResponse.headers.get("content-type");
    if (upstreamContentType) {
      responseHeaders.set("Content-Type", upstreamContentType);
    }

    if (!upstreamResponse.ok && (!upstreamContentType || !upstreamContentType.includes("application/json"))) {
      const text = new TextDecoder().decode(responseData).trim();
      return NextResponse.json(
        { error: text ? `Backend returned ${upstreamResponse.status}: ${text.slice(0, 200)}` : `Backend returned HTTP ${upstreamResponse.status}` },
        { status: upstreamResponse.status }
      );
    }

    return new NextResponse(responseData, {
      status: upstreamResponse.status,
      headers: responseHeaders,
    });
  } catch (err: unknown) {
    const error = err as { name?: string; message?: string };
    if (error?.name === "AbortError") {
      return NextResponse.json(
        { error: "AI Tutor request timed out. Please try asking a shorter question or try again." },
        { status: 504 }
      );
    }

    if (stage === "proxy") {
      console.error(`Backend proxy setup error on ${targetUrl}:`, error?.message);
      return NextResponse.json(
        { error: error?.message || "Backend proxy configuration error." },
        { status: 500 }
      );
    }

    console.error(`Upstream backend error on ${targetUrl}:`, error?.message);
    return NextResponse.json(
      {
        error:
          "AI Tutor backend is unavailable. Start the backend service with 'npm run backend:dev' or check BACKEND_URL.",
      },
      { status: 503 }
    );
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return handleProxy(request, context);
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return handleProxy(request, context);
}

export async function PUT(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return handleProxy(request, context);
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return handleProxy(request, context);
}
