import { NextResponse } from "next/server";

/**
 * Safe CORS headers strictly for read-only public URL-fetching tool routes
 * used by the Local PC 25-Tool Starter Pack (`file://` origin).
 *
 * NEVER apply these headers to paid AI/LLM generation or Studio routes.
 */
export const PORTABLE_CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, X-Portable-Client",
  "Access-Control-Max-Age": "86400",
};

export function handlePortableCorsOptions(): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: PORTABLE_CORS_HEADERS,
  });
}

export function withPortableCors<T extends Response>(response: T): T {
  for (const [key, value] of Object.entries(PORTABLE_CORS_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}
