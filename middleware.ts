import { privateResponseHeaders } from "@/lib/auth/private-response";
import { NextResponse, type NextRequest } from "next/server";

/**
 * CORS for tool APIs so downloaded portable tools (opened from file:// or
 * embedded on a customer's own site) can call the live DoItWithAI cloud.
 * No cookies/credentials are allowed cross-origin, only plain JSON requests.
 */
const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-user-api-key, x-gemini-api-key, x-goog-api-key",
  "Access-Control-Max-Age": "86400",
};

const NOINDEX_HEADERS: Record<string, string> = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex",
  ...privateResponseHeaders,
  Vary: "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Url, Cookie, Authorization",
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Clean up malformed relative links indexed as /https:... or /http:... in GSC
  if (/^\/https?:/i.test(pathname)) {
    const rawTarget = pathname.replace(/^\/+/, "");
    const fixedScheme = rawTarget.replace(/^(https?):\/?(?!\/)/i, "$1://");
    let destination = "/";
    if (/^https?:\/\/(?:www\.)?doitwithai\.tools(?=[/?#]|$)/i.test(fixedScheme)) {
      destination =
        fixedScheme.replace(/^https?:\/\/(?:www\.)?doitwithai\.tools/i, "") || "/";
    }
    const redirectUrl = new URL(destination, request.url);
    const res = NextResponse.redirect(redirectUrl, 301);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  if (
    pathname.startsWith("/founder-hub") ||
    pathname.startsWith("/api/founder-hub") ||
    pathname === "/studio" ||
    pathname.startsWith("/studio/") ||
    pathname.startsWith("/api/studio") ||
    pathname === "/ai-website-builder/studio" ||
    pathname.startsWith("/ai-website-builder/studio/") ||
    pathname === "/ai-website-builder/custom" ||
    pathname.startsWith("/ai-website-builder/custom/") ||
    pathname === "/ai-website-builder/start" ||
    pathname === "/ai-website-builder/claim" ||
    pathname === "/do-it-ai/website-studio" ||
    pathname.startsWith("/do-it-ai/website-studio/") ||
    pathname.startsWith("/s/") ||
    pathname.startsWith("/api/website-builder") ||
    pathname.startsWith("/api/projects") ||
    pathname.startsWith("/api/account/") ||
    pathname.startsWith("/api/billing") ||
    pathname.startsWith("/api/writer-workspace") ||
    pathname === "/auth" ||
    pathname.startsWith("/auth/")
  ) {
    const response = NextResponse.next();
    for (const [key, value] of Object.entries(NOINDEX_HEADERS)) {
      response.headers.set(key, value);
    }
    return response;
  }

  if (request.method === "OPTIONS") {
    return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
  }
  const response = NextResponse.next();
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}

export const config = {
  matcher: [
    "/https\\::path*",
    "/http\\::path*",
    "/studio",
    "/studio/:path*",
    "/api/studio/:path*",
    "/ai-website-builder/studio",
    "/ai-website-builder/studio/:path*",
    "/ai-website-builder/custom",
    "/ai-website-builder/custom/:path*",
    "/ai-website-builder/start",
    "/ai-website-builder/claim",
    "/do-it-ai/website-studio",
    "/do-it-ai/website-studio/:path*",
    "/s/:path*",
    "/api/website-builder/:path*",
    "/api/projects/:path*",
    "/api/account/:path*",
    "/api/billing/:path*",
    "/api/writer-workspace/:path*",
    "/auth",
    "/auth/:path*",
    "/founder-hub",
    "/founder-hub/:path*",
    "/api/founder-hub/:path*",
    "/api/ai-tools/:path*",
    "/api/tools/:path*",
    "/api/indexnow/:path*",
    "/api/ai-assistant/:path*",
  ],
};
