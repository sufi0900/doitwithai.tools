import { AsyncLocalStorage } from "node:async_hooks";
import {
  getStudioCloudflareEnv,
  type StudioAnalyticsEngineBinding,
} from "@/lib/studio/cloudflare-bindings.server";

export interface TelemetryRequestContext {
  userId: string;
  routeGroup: string;
  pathname: string;
  telemetry?: StudioAnalyticsEngineBinding;
}

const telemetryAls = new AsyncLocalStorage<TelemetryRequestContext>();

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STATIC_EXT_RE =
  /\.(?:css|js|mjs|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|mp4|webm|mp3|pdf|xml|txt|json)$/i;

function decodeBase64UrlToString(input: string): string | null {
  try {
    const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
    const pad = normalized.length % 4;
    const padded = pad ? normalized + "=".repeat(4 - pad) : normalized;
    return Buffer.from(padded, "base64").toString("utf8");
  } catch {
    return null;
  }
}

function extractSubFromJwt(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return null;
  const decoded = decodeBase64UrlToString(parts[1]);
  if (!decoded) return null;
  try {
    const payload = JSON.parse(decoded) as { sub?: unknown };
    if (typeof payload.sub === "string" && UUID_RE.test(payload.sub)) {
      return payload.sub.toLowerCase();
    }
  } catch {
    return null;
  }
  return null;
}

function extractUserIdFromSupabaseSessionBlob(rawValue: string): string | null {
  let candidate = rawValue.trim();
  if (!candidate) return null;
  try {
    candidate = decodeURIComponent(candidate);
  } catch {
    // Keep original value if not URI-encoded
  }
  if (candidate.startsWith("base64-")) {
    const decoded = decodeBase64UrlToString(candidate.slice("base64-".length));
    if (decoded) candidate = decoded;
  }
  // Raw JWT directly
  if (candidate.split(".").length === 3) {
    const sub = extractSubFromJwt(candidate);
    if (sub) return sub;
  }
  // JSON session object or [access_token, refresh_token] array
  try {
    const parsed = JSON.parse(candidate) as
      | string
      | string[]
      | { access_token?: unknown; user?: { id?: unknown } };
    if (typeof parsed === "string") {
      return extractSubFromJwt(parsed);
    }
    if (Array.isArray(parsed) && typeof parsed[0] === "string") {
      return extractSubFromJwt(parsed[0]);
    }
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      if (typeof parsed.user?.id === "string" && UUID_RE.test(parsed.user.id)) {
        return parsed.user.id.toLowerCase();
      }
      if (typeof parsed.access_token === "string") {
        return extractSubFromJwt(parsed.access_token);
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Pure in-memory extraction of the authenticated Supabase user UUID from
 * Authorization Bearer JWT or sb-*-auth-token cookie (including chunked SSR cookies).
 * Performs zero network calls and fails safely to "anonymous".
 */
export function extractUserIdFromRequest(request: Request): string {
  try {
    const authHeader = request.headers.get("authorization") || "";
    if (authHeader.toLowerCase().startsWith("bearer ")) {
      const token = authHeader.slice(7).trim();
      const sub = extractSubFromJwt(token);
      if (sub) return sub;
    }

    const cookieHeader = request.headers.get("cookie") || "";
    if (!cookieHeader) return "anonymous";

    const cookies = new Map<string, string>();
    for (const part of cookieHeader.split(";")) {
      const eq = part.indexOf("=");
      if (eq <= 0) continue;
      const name = part.slice(0, eq).trim();
      const val = part.slice(eq + 1).trim();
      if (name) cookies.set(name, val);
    }

    // Check single-cookie format first: sb-<ref>-auth-token
    for (const [name, val] of cookies.entries()) {
      if (/^sb-[a-z0-9]+-auth-token$/i.test(name)) {
        const sub = extractUserIdFromSupabaseSessionBlob(val);
        if (sub) return sub;
      }
    }

    // Check chunked SSR cookie format: sb-<ref>-auth-token.0, .1, ...
    const chunkPrefixes = new Set<string>();
    for (const name of cookies.keys()) {
      const match = name.match(/^(sb-[a-z0-9]+-auth-token)\.\d+$/i);
      if (match?.[1]) chunkPrefixes.add(match[1]);
    }
    for (const prefix of chunkPrefixes) {
      let combined = "";
      for (let i = 0; i < 12; i++) {
        const chunk = cookies.get(`${prefix}.${i}`);
        if (chunk === undefined) break;
        combined += chunk;
      }
      if (combined) {
        const sub = extractUserIdFromSupabaseSessionBlob(combined);
        if (sub) return sub;
      }
    }
  } catch {
    // Fail safely to anonymous
  }
  return "anonymous";
}

export function classifyRouteGroup(pathname: string): string {
  if (pathname.startsWith("/api/studio/")) return "studio-api";
  if (pathname.startsWith("/api/writer-workspace/")) return "writer-api";
  if (pathname.startsWith("/api/website-builder/") || pathname.startsWith("/api/projects")) {
    return "builder-api";
  }
  if (pathname.startsWith("/api/ai-tools/")) return "tools-api";
  if (pathname.startsWith("/api/billing/")) return "billing-api";
  if (pathname.startsWith("/api/")) return "other-api";
  if (pathname.startsWith("/studio")) return "studio-page";
  if (pathname.startsWith("/ai-content-writer")) return "writer-page";
  if (pathname.startsWith("/ai-website-builder")) return "builder-page";
  return "web";
}

export function normalizeTelemetryPath(pathname: string): string {
  return pathname
    .replace(
      /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
      ":id",
    )
    .slice(0, 120);
}

/**
 * Only track API routes and authenticated Studio/Workspace routes to prevent
 * public blog crawlers and static asset requests from flooding Analytics Engine.
 */
export function shouldTrackHttpRequest(pathname: string, method: string): boolean {
  if (method === "OPTIONS" || method === "HEAD") return false;
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/fonts/") ||
    pathname.startsWith("/vendor/") ||
    pathname.startsWith("/favicon") ||
    pathname === "/api/ai-tools/health" ||
    pathname === "/api/health" ||
    STATIC_EXT_RE.test(pathname)
  ) {
    return false;
  }
  return (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/studio") ||
    pathname.startsWith("/ai-content-writer") ||
    pathname.startsWith("/ai-website-builder")
  );
}

export function estimateLlmUsdMicros(
  provider: string,
  model: string,
  promptTokens: number,
  completionTokens: number,
): number {
  const p = Math.max(0, Number(promptTokens) || 0);
  const c = Math.max(0, Number(completionTokens) || 0);
  if (p === 0 && c === 0) return 0;

  const m = (model || "").toLowerCase();
  const prov = (provider || "").toLowerCase();

  // Approximate USD per 1M tokens -> micros = tokens * (usdPer1M)
  // Example: $0.15 / 1M tokens = 0.15 micros per token
  let inRate = 0.15;
  let outRate = 0.6;

  if (prov === "openrouter" && m.includes(":free")) {
    inRate = 0;
    outRate = 0;
  } else if (m.includes("flash-lite")) {
    inRate = 0.075;
    outRate = 0.3;
  } else if (m.includes("gemini-2.5-pro") || m.includes("gemini-3")) {
    inRate = 1.25;
    outRate = 5.0;
  } else if (m.includes("gemini") || m.includes("flash")) {
    inRate = 0.15;
    outRate = 0.6;
  } else if (prov === "groq") {
    inRate = 0.15;
    outRate = 0.6;
  } else if (m.includes("gpt-4o-mini")) {
    inRate = 0.15;
    outRate = 0.6;
  } else if (m.includes("gpt-4o")) {
    inRate = 2.5;
    outRate = 10.0;
  }

  return Math.max(0, Math.round(p * inRate + c * outRate));
}

function safeWriteDataPoint(
  binding: StudioAnalyticsEngineBinding | undefined,
  point: {
    indexes: string[];
    blobs: string[];
    doubles: number[];
  },
): void {
  if (!binding || typeof binding.writeDataPoint !== "function") return;
  try {
    binding.writeDataPoint(point);
  } catch {
    // Fail open: telemetry must never throw or disrupt user requests
  }
}

export async function runWithTelemetryContext<T>(
  request: Request,
  env: unknown,
  fn: () => Promise<T>,
): Promise<T> {
  const url = new URL(request.url);
  const pathname = url.pathname || "/";
  const method = (request.method || "GET").toUpperCase();
  const trackHttp = shouldTrackHttpRequest(pathname, method);
  const userId = trackHttp ? extractUserIdFromRequest(request) : "anonymous";
  const routeGroup = classifyRouteGroup(pathname);
  const telemetry =
    env && typeof env === "object"
      ? (env as { STUDIO_TELEMETRY?: StudioAnalyticsEngineBinding }).STUDIO_TELEMETRY
      : undefined;

  const ctx: TelemetryRequestContext = {
    userId,
    routeGroup,
    pathname: normalizeTelemetryPath(pathname),
    telemetry,
  };

  const startedAt = Date.now();
  return telemetryAls.run(ctx, async () => {
    let statusCode = 200;
    try {
      const result = await fn();
      if (result instanceof Response) {
        statusCode = result.status;
      }
      return result;
    } catch (error) {
      statusCode = 500;
      throw error;
    } finally {
      if (trackHttp && telemetry) {
        const durationMs = Math.max(0, Date.now() - startedAt);
        const statusBucket =
          statusCode >= 500 ? "5xx" : statusCode >= 400 ? "4xx" : "ok";
        safeWriteDataPoint(telemetry, {
          indexes: [userId],
          blobs: [
            "http",
            userId,
            routeGroup,
            ctx.pathname,
            "cloudflare",
            "",
            statusBucket,
            method,
          ],
          doubles: [1, statusCode, durationMs, 0, 0, 0],
        });
      }
    }
  });
}

export interface LlmTelemetryInput {
  provider: string;
  model: string;
  promptTokens?: number;
  completionTokens?: number;
  durationMs?: number;
  ok?: boolean;
  routeGroup?: string;
  action?: string;
  userId?: string;
}

/**
 * Fail-open LLM telemetry emitter. Automatically inherits userId, route path,
 * and STUDIO_TELEMETRY binding from AsyncLocalStorage (zero manual threading).
 */
export function recordLlmTelemetry(input: LlmTelemetryInput): void {
  try {
    const store = telemetryAls.getStore();
    const rawUserId = input.userId || store?.userId || "anonymous";
    const userId = UUID_RE.test(rawUserId) ? rawUserId.toLowerCase() : "anonymous";
    const routeGroup = (input.routeGroup || store?.routeGroup || "llm-api").slice(0, 64);
    const action = (input.action || store?.pathname || "llm-call").slice(0, 120);
    const provider = (input.provider || "unknown").toLowerCase().slice(0, 32);
    const model = (input.model || "unknown").slice(0, 80);
    const promptTokens = Math.max(0, Math.round(Number(input.promptTokens) || 0));
    const completionTokens = Math.max(0, Math.round(Number(input.completionTokens) || 0));
    const durationMs = Math.max(0, Math.round(Number(input.durationMs) || 0));
    const ok = input.ok !== false;
    const usdMicros = estimateLlmUsdMicros(provider, model, promptTokens, completionTokens);

    const point = {
      indexes: [userId],
      blobs: [
        "llm",
        userId,
        routeGroup,
        action,
        provider,
        model,
        ok ? "ok" : "error",
        "LLM",
      ],
      doubles: [1, ok ? 200 : 500, durationMs, promptTokens, completionTokens, usdMicros],
    };

    if (store?.telemetry) {
      safeWriteDataPoint(store.telemetry, point);
      return;
    }

    // Fallback when invoked outside worker.ts ALS (e.g., Durable Object alarms)
    void getStudioCloudflareEnv()
      .then((env) => safeWriteDataPoint(env?.STUDIO_TELEMETRY, point))
      .catch(() => {});
  } catch {
    // Fail open
  }
}
