import type { NextRequest } from "next/server";
import { getAuth } from "@/lib/auth/server";

type AuthRouteContext = { params: Promise<{ path: string[] }> };
type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

function dispatch(method: HttpMethod) {
  return async (request: NextRequest, context: AuthRouteContext) => {
    const handlers = getAuth().handler();
    return handlers[method](request, context);
  };
}

export const GET = dispatch("GET");
export const POST = dispatch("POST");
export const PUT = dispatch("PUT");
export const DELETE = dispatch("DELETE");
export const PATCH = dispatch("PATCH");
