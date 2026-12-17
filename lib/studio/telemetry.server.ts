import { AsyncLocalStorage } from "node:async_hooks";
import {
  getStudioCloudflareEnv,
  type StudioAnalyticsEngineBinding,
} from "@/lib/studio/cloudflare-bindings.server";

export type TelemetryScope = "public" | "studio" | "system";

export type TelemetryCategory =
  | "articles"
  | "social"
  | "studio-ai-chat"
  | "public-ai-agent"
  | "public-tools"
  | "keywords"
  | "on-page"
  | "technical"
  | "off-page"
  | "email"
  | "news"
  | "onboarding"
  | "planner"
  | "vault"
  | "website-builder"
  | "image-gen"
  | "other";

export type TelemetryEventType = "http" | "llm" | "image";

export interface LlmTurnAccumulator {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  usdMicros: number;
  llmCalls: number;
  lastModel: string;
  lastProvider: string;
}

export interface TelemetryRequestContext {
  userId: string;
  routeGroup: string;
  pathname: string;
  scope: TelemetryScope;
  category: TelemetryCategory;
  siteId: string;
  resourceId: string;
  telemetry?: StudioAnalyticsEngineBinding;
  llmTurnAccum?: LlmTurnAccumulator;
}

// Share a single AsyncLocalStorage instance across worker.ts and .open-next/worker.js bundles
// within the same V8 isolate so Next.js API route handlers inherit the HTTP request telemetry context.
const TELEMETRY_ALS_SYMBOL = Symbol.for("doitwithai.studio.telemetryAls");
const globalForTelemetry = globalThis as typeof globalThis & {
  [TELEMETRY_ALS_SYMBOL]?: AsyncLocalStorage<TelemetryRequestContext>;
};
const telemetryAls =
  globalForTelemetry[TELEMETRY_ALS_SYMBOL] ??
  (globalForTelemetry[TELEMETRY_ALS_SYMBOL] =
    new AsyncLocalStorage<TelemetryRequestContext>());

export function getTelemetryContext(): TelemetryRequestContext | undefined {
  return telemetryAls.getStore();
}

export function updateTelemetryContext(
  patch: Partial<
    Pick<
      TelemetryRequestContext,
      "category" | "scope" | "siteId" | "resourceId" | "routeGroup"
    >
  >,
): void {
  const store = telemetryAls.getStore();
  if (!store) return;
  if (patch.category) {
    const cleanCat = sanitizeCategory(patch.category);
    if (cleanCat) store.category = cleanCat;
  }
  if (patch.scope) {
    store.scope = patch.scope;
  }
  if (patch.siteId !== undefined) {
    const cleanSite = sanitizeSiteId(patch.siteId);
    if (cleanSite) store.siteId = cleanSite;
  }
  if (patch.resourceId !== undefined) {
    const cleanRes = sanitizeResourceId(patch.resourceId);
    if (cleanRes) store.resourceId = cleanRes;
  }
  if (patch.routeGroup) {
    store.routeGroup = patch.routeGroup;
  }
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const RESOURCE_ID_RE = /^[a-zA-Z0-9._:-]{1,64}$/;

const STATIC_EXT_RE =
  /\.(?:css|js|mjs|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|mp4|webm|mp3|pdf|xml|txt|json)$/i;

const ALLOWED_CATEGORIES = new Set<TelemetryCategory>([
  "articles",
  "social",
  "studio-ai-chat",
  "public-ai-agent",
  "public-tools",
  "keywords",
  "on-page",
  "technical",
  "off-page",
  "email",
  "news",
  "onboarding",
  "planner",
  "vault",
  "website-builder",
  "image-gen",
  "other",
]);

export function sanitizeSiteId(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return "";
  if (trimmed === "brand-free") return "brand-free";
  return UUID_RE.test(trimmed) ? trimmed : "";
}

export function sanitizeResourceId(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 64) return "";
  return RESOURCE_ID_RE.test(trimmed) ? trimmed : "";
}

export function sanitizeCategory(raw: unknown): TelemetryCategory | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().toLowerCase() as TelemetryCategory;
  return ALLOWED_CATEGORIES.has(trimmed) ? trimmed : null;
}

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
  if (pathname.startsWith("/api/ai-assistant/") || pathname.startsWith("/api/do-it-ai")) {
    return "public-agent-api";
  }
  if (pathname.startsWith("/api/ai-tools/")) return "tools-api";
  if (pathname.startsWith("/api/billing/")) return "billing-api";
  if (pathname.startsWith("/api/")) return "other-api";
  if (pathname.startsWith("/studio")) return "studio-page";
  if (pathname.startsWith("/ai-content-writer")) return "writer-page";
  if (pathname.startsWith("/ai-website-builder")) return "builder-page";
  return "web";
}

export function classifyScopeAndCategory(
  pathname: string,
  headerCategory?: TelemetryCategory | null,
  siteId?: string,
): { scope: TelemetryScope; category: TelemetryCategory; defaultResourceId: string } {
  // 1. AI Agents: attribute Studio DoIt AI chat (with siteId or studio-ai-chat header) to Studio; otherwise Public Pool
  if (pathname.startsWith("/api/do-it-ai") && (headerCategory === "studio-ai-chat" || Boolean(siteId))) {
    return { scope: "studio", category: "studio-ai-chat", defaultResourceId: "studio-do-it-ai" };
  }
  if (pathname.startsWith("/api/ai-assistant/") || pathname.startsWith("/api/do-it-ai")) {
    const slug = pathname.startsWith("/api/do-it-ai") ? "do-it-ai" : "site-assistant";
    return { scope: "public", category: "public-ai-agent", defaultResourceId: slug };
  }

  // 2. Public Free AI Tools
  if (pathname.startsWith("/api/ai-tools/")) {
    const toolSlug = sanitizeResourceId(pathname.slice("/api/ai-tools/".length).split("/")[0] || "");
    return {
      scope: "public",
      category: toolSlug === "article-image" ? "image-gen" : "public-tools",
      defaultResourceId: toolSlug,
    };
  }

  // 3. Public standalone blog writer
  if (pathname.startsWith("/api/blog-writer/")) {
    return { scope: "public", category: "articles", defaultResourceId: "public-blog-writer" };
  }

  // 4. Studio AI Copilot
  if (pathname.startsWith("/api/studio/copilot")) {
    return { scope: "studio", category: "studio-ai-chat", defaultResourceId: "studio-copilot" };
  }

  // 5. Writer Workspace (Articles + Article Assistant + Article Images)
  if (pathname.startsWith("/api/writer-workspace/")) {
    if (pathname.startsWith("/api/writer-workspace/generate-image")) {
      return { scope: "studio", category: "image-gen", defaultResourceId: "" };
    }
    return { scope: "studio", category: "articles", defaultResourceId: "" };
  }

  // 6. Website Builder
  if (
    pathname.startsWith("/api/website-builder/") ||
    pathname.startsWith("/api/projects") ||
    pathname.startsWith("/ai-website-builder")
  ) {
    return { scope: "studio", category: "website-builder", defaultResourceId: "" };
  }

  // 7. Studio Workbenches (API routes + Studio page navigations)
  if (pathname.startsWith("/api/studio/social-generate")) {
    return {
      scope: "studio",
      category: headerCategory === "email" || headerCategory === "news" ? headerCategory : "social",
      defaultResourceId: "",
    };
  }
  if (
    pathname.startsWith("/api/studio/discover-keywords") ||
    pathname.startsWith("/api/studio/cloud/keywords") ||
    pathname.startsWith("/studio/keywords")
  ) {
    return { scope: "studio", category: "keywords", defaultResourceId: "" };
  }
  if (
    pathname.startsWith("/api/studio/on-page-v2") ||
    pathname.startsWith("/api/studio/seo-audit") ||
    pathname.startsWith("/api/studio/cloud/audits") ||
    pathname.startsWith("/studio/on-page")
  ) {
    return { scope: "studio", category: "on-page", defaultResourceId: "" };
  }
  if (pathname.startsWith("/api/studio/technical-v2") || pathname.startsWith("/studio/technical")) {
    return { scope: "studio", category: "technical", defaultResourceId: "" };
  }
  if (
    pathname.startsWith("/api/studio/off-page-v2") ||
    pathname.startsWith("/api/studio/external-links") ||
    pathname.startsWith("/api/studio/internal-links") ||
    pathname.startsWith("/api/studio/cloud/outreach") ||
    pathname.startsWith("/studio/off-page")
  ) {
    return { scope: "studio", category: "off-page", defaultResourceId: "" };
  }
  if (pathname.startsWith("/studio/social")) {
    return { scope: "studio", category: "social", defaultResourceId: "" };
  }
  if (pathname.startsWith("/studio/email")) {
    return { scope: "studio", category: "email", defaultResourceId: "" };
  }
  if (pathname.startsWith("/studio/writer") || pathname.startsWith("/ai-content-writer")) {
    return { scope: "studio", category: "articles", defaultResourceId: "" };
  }
  if (pathname.startsWith("/studio/do-it-ai")) {
    return { scope: "studio", category: "studio-ai-chat", defaultResourceId: "studio-do-it-ai" };
  }
  if (
    pathname.startsWith("/api/studio/snapshot") ||
    pathname.startsWith("/api/studio/site-inventory") ||
    pathname.startsWith("/studio/onboarding")
  ) {
    return { scope: "studio", category: "onboarding", defaultResourceId: "" };
  }
  if (pathname.startsWith("/studio/planner")) {
    return { scope: "studio", category: "planner", defaultResourceId: "" };
  }
  if (
    pathname.startsWith("/api/studio/vault") ||
    pathname.startsWith("/api/studio/media/") ||
    pathname.startsWith("/studio/vault")
  ) {
    return { scope: "studio", category: "vault", defaultResourceId: "" };
  }
  if (
    pathname.startsWith("/api/studio/runtime") ||
    pathname.startsWith("/api/studio/cloud/sites") ||
    pathname.startsWith("/api/studio/time") ||
    pathname.startsWith("/api/studio/privacy-settings") ||
    pathname.startsWith("/api/studio/ai-feedback")
  ) {
    return { scope: "system", category: "other", defaultResourceId: "" };
  }
  if (pathname.startsWith("/api/studio/") || pathname.startsWith("/studio")) {
    return { scope: "studio", category: headerCategory || "other", defaultResourceId: "" };
  }

  // 8. System / Billing / Webhooks / Public Counters
  if (
    pathname.startsWith("/api/billing/") ||
    pathname.startsWith("/api/sanity-") ||
    pathname.startsWith("/api/cache") ||
    pathname.startsWith("/api/unified-cache") ||
    pathname.startsWith("/api/tools/stats")
  ) {
    return { scope: "system", category: "other", defaultResourceId: "" };
  }

  return { scope: "public", category: headerCategory || "other", defaultResourceId: "" };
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

  let inRate = 0.15;
  let outRate = 0.6;

  if (prov === "cloudflare-ai" || prov === "cloudflare-free") {
    inRate = 0;
    outRate = 0;
  } else if (
    prov === "bedrock" ||
    prov === "aws-bedrock" ||
    m.includes("amazon.nova")
  ) {
    if (m.includes("nova-micro")) {
      inRate = 0.035;
      outRate = 0.14;
    } else if (m.includes("nova-2-lite")) {
      inRate = 0.33;
      outRate = 2.75;
    } else if (m.includes("nova-lite")) {
      inRate = 0.06;
      outRate = 0.24;
    } else if (m.includes("nova-pro")) {
      inRate = 0.8;
      outRate = 3.2;
    } else if (m.includes("ergo")) {
      inRate = 0.5;
      outRate = 2.0;
    } else if (m.includes("claude") && m.includes("opus")) {
      inRate = 5.5;
      outRate = 27.5;
    } else if (m.includes("claude") && m.includes("haiku")) {
      inRate = 1.0;
      outRate = 5.0;
    } else if (m.includes("claude")) {
      inRate = 3.3;
      outRate = 16.5;
    } else {
      inRate = 0.4;
      outRate = 1.6;
    }
  } else if (prov === "openrouter" && m.includes(":free")) {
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
  const headerCategory = sanitizeCategory(request.headers.get("x-studio-category"));
  const siteId = sanitizeSiteId(
    request.headers.get("x-studio-site-id") || url.searchParams.get("siteId"),
  );
  const { scope, category, defaultResourceId } = classifyScopeAndCategory(
    pathname,
    headerCategory,
    siteId,
  );
  let resolvedCategory: TelemetryCategory = category;
  let resourceId =
    sanitizeResourceId(
      request.headers.get("x-studio-resource-id") ||
        url.searchParams.get("projectId") ||
        url.searchParams.get("articleId"),
    ) || defaultResourceId;

  // Extract per-platform social channel from POST /api/studio/social-generate without consuming the request body
  if (
    method === "POST" &&
    pathname.startsWith("/api/studio/social-generate") &&
    (request.headers.get("content-type") || "").toLowerCase().includes("application/json")
  ) {
    try {
      const cloned = (await request.clone().json()) as { platform?: unknown };
      if (typeof cloned?.platform === "string" && cloned.platform.trim()) {
        const slug = cloned.platform.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
        if (slug) {
          resolvedCategory = slug === "email" ? "email" : "social";
          resourceId = sanitizeResourceId(`social:${slug}`) || resourceId;
        }
      }
    } catch {
      // Fail open if body is malformed or empty
    }
  }

  const telemetry =
    env && typeof env === "object"
      ? (env as { STUDIO_TELEMETRY?: StudioAnalyticsEngineBinding }).STUDIO_TELEMETRY
      : undefined;

  const ctx: TelemetryRequestContext = {
    userId,
    routeGroup,
    pathname: normalizeTelemetryPath(pathname),
    scope,
    category: resolvedCategory,
    siteId,
    resourceId,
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
            ctx.scope,
            ctx.category,
            ctx.siteId,
            ctx.resourceId,
          ],
          doubles: [1, statusCode, durationMs, 0, 0, 0],
        });
      }
    }
  });
}

/**
 * Wraps background execution (such as Durable Object WriterJobs alarms) with
 * full user/site/article telemetry context so nested LLM & image calls are
 * attributed accurately even outside the worker.ts HTTP fetch lifecycle.
 */
export async function runWithTelemetryScope<T>(
  override: {
    userId?: string;
    scope?: TelemetryScope;
    category?: TelemetryCategory;
    siteId?: string;
    resourceId?: string;
    routeGroup?: string;
    pathname?: string;
    telemetry?: StudioAnalyticsEngineBinding;
  },
  fn: () => Promise<T>,
): Promise<T> {
  const parent = telemetryAls.getStore();
  const rawUserId = override.userId || parent?.userId || "anonymous";
  const userId = UUID_RE.test(rawUserId) ? rawUserId.toLowerCase() : "anonymous";
  const ctx: TelemetryRequestContext = {
    userId,
    routeGroup: override.routeGroup || parent?.routeGroup || "writer-api",
    pathname: normalizeTelemetryPath(override.pathname || parent?.pathname || "/api/writer-workspace/jobs"),
    scope: override.scope || parent?.scope || "studio",
    category: override.category || parent?.category || "articles",
    siteId: sanitizeSiteId(override.siteId) || parent?.siteId || "",
    resourceId: sanitizeResourceId(override.resourceId) || parent?.resourceId || "",
    telemetry: override.telemetry || parent?.telemetry,
  };
  return telemetryAls.run(ctx, fn);
}

export interface LlmTelemetryInput {
  provider: string;
  model: string;
  promptTokens?: number;
  completionTokens?: number;
  durationMs?: number;
  ok?: boolean;
  errorCode?: string;
  routeGroup?: string;
  action?: string;
  userId?: string;
  scope?: TelemetryScope;
  category?: TelemetryCategory;
  siteId?: string;
  resourceId?: string;
  eventType?: TelemetryEventType;
}

/**
 * Fail-open LLM / AI telemetry emitter. Automatically inherits userId, scope,
 * category, siteId, resourceId, route path, and STUDIO_TELEMETRY binding from
 * AsyncLocalStorage (zero manual threading).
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
    const eventType: TelemetryEventType = input.eventType || "llm";

    if (store) {
      if (!store.llmTurnAccum) {
        store.llmTurnAccum = {
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          usdMicros: 0,
          llmCalls: 0,
          lastModel: "",
          lastProvider: "",
        };
      }
      store.llmTurnAccum.inputTokens += promptTokens;
      store.llmTurnAccum.outputTokens += completionTokens;
      store.llmTurnAccum.totalTokens += promptTokens + completionTokens;
      store.llmTurnAccum.usdMicros += usdMicros;
      store.llmTurnAccum.llmCalls += 1;
      if (model && model !== "unknown") store.llmTurnAccum.lastModel = model;
      if (provider && provider !== "unknown") store.llmTurnAccum.lastProvider = provider;
    }
    const scope: TelemetryScope = input.scope || store?.scope || "studio";
    const category: TelemetryCategory =
      sanitizeCategory(input.category) || store?.category || "other";
    const siteId = sanitizeSiteId(input.siteId) || store?.siteId || "";
    const resourceId = sanitizeResourceId(input.resourceId) || store?.resourceId || "";

    const safeErrorCode = (input.errorCode || "")
      .replace(/[^A-Za-z0-9_:-]/g, "_")
      .slice(0, 48);
    const statusBlob = ok
      ? "ok"
      : safeErrorCode
        ? `error:${safeErrorCode}`
        : "error";

    const point = {
      indexes: [userId],
      blobs: [
        eventType,
        userId,
        routeGroup,
        action,
        provider,
        model,
        statusBlob,
        eventType === "image" ? "IMAGE" : "LLM",
        scope,
        category,
        siteId,
        resourceId,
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
