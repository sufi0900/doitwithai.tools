"use client";

/**
 * Lightweight, fail-open client telemetry context propagator.
 * Attaches x-studio-site-id, x-studio-resource-id, and x-studio-category
 * strictly to same-origin /api/studio/*, /api/writer-workspace/*, and
 * /api/website-builder/* requests so server-side Analytics Engine telemetry
 * can attribute LLM and HTTP calls to the active website, category, and article.
 */

export interface ClientStudioTelemetryContext {
  siteId: string;
  resourceId: string;
  category: string;
}

const TRACKED_PREFIXES = [
  "/api/studio/",
  "/api/writer-workspace/",
  "/api/website-builder/",
  "/api/projects",
  "/api/do-it-ai",
];

const SITE_PREFIX_RE = /^\/studio\/site\/[^/]+(?=\/|$)/i;
const WRITER_EDITOR_PATH_RE = /\/writer\/editor\/([a-zA-Z0-9._:-]{1,64})(?:\/|$)/i;

let currentContext: ClientStudioTelemetryContext = {
  siteId: "",
  resourceId: "",
  category: "",
};

let fetchPatched = false;

export function inferStudioCategoryFromPath(pathname: string): string {
  const normalized = pathname.replace(SITE_PREFIX_RE, "/studio");
  if (normalized.startsWith("/studio/writer") || normalized.startsWith("/ai-content-writer")) {
    return "articles";
  }
  if (normalized.startsWith("/studio/do-it-ai")) return "studio-ai-chat";
  if (normalized.startsWith("/studio/social")) return "social";
  if (normalized.startsWith("/studio/email")) return "email";
  if (normalized.startsWith("/studio/news")) return "news";
  if (normalized.startsWith("/studio/keywords")) return "keywords";
  if (normalized.startsWith("/studio/on-page")) return "on-page";
  if (normalized.startsWith("/studio/technical")) return "technical";
  if (normalized.startsWith("/studio/off-page")) return "off-page";
  if (normalized.startsWith("/studio/website-builder") || normalized.startsWith("/ai-website-builder")) {
    return "website-builder";
  }
  return "";
}

export function inferStudioResourceIdFromPath(pathname: string, search = ""): string {
  const pathMatch = WRITER_EDITOR_PATH_RE.exec(pathname || "");
  if (pathMatch?.[1]) return decodeURIComponent(pathMatch[1]).trim();
  if (search) {
    try {
      const sp = new URLSearchParams(search);
      const fromQuery =
        sp.get("articleId") ||
        sp.get("article") ||
        sp.get("projectId") ||
        sp.get("project") ||
        "";
      if (fromQuery.trim()) return fromQuery.trim();
    } catch {
      /* ignore malformed query string */
    }
  }
  return "";
}

export function setStudioTelemetryContext(
  patch: Partial<ClientStudioTelemetryContext>,
): void {
  currentContext = {
    siteId: typeof patch.siteId === "string" ? patch.siteId.trim() : currentContext.siteId,
    resourceId:
      typeof patch.resourceId === "string" ? patch.resourceId.trim() : currentContext.resourceId,
    category:
      typeof patch.category === "string" ? patch.category.trim() : currentContext.category,
  };
}

function isSameOriginTrackedApi(input: RequestInfo | URL): boolean {
  try {
    if (typeof window === "undefined") return false;
    const rawUrl =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    if (!rawUrl) return false;
    if (rawUrl.startsWith("/")) {
      return TRACKED_PREFIXES.some((prefix) => rawUrl.startsWith(prefix));
    }
    const parsed = new URL(rawUrl, window.location.origin);
    if (parsed.origin !== window.location.origin) return false;
    return TRACKED_PREFIXES.some((prefix) => parsed.pathname.startsWith(prefix));
  } catch {
    return false;
  }
}

export function installStudioTelemetryFetch(): void {
  if (typeof window === "undefined" || fetchPatched) return;
  if (typeof window.fetch !== "function") return;
  fetchPatched = true;

  const originalFetch = window.fetch.bind(window);
  window.fetch = function studioTelemetryFetch(
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> {
    try {
      if (isSameOriginTrackedApi(input)) {
        const headers = new Headers(
          init?.headers ?? (input instanceof Request ? input.headers : undefined),
        );
        if (currentContext.siteId && !headers.has("x-studio-site-id")) {
          headers.set("x-studio-site-id", currentContext.siteId);
        }
        if (!headers.has("x-studio-resource-id")) {
          const rid =
            currentContext.resourceId ||
            (typeof window !== "undefined"
              ? inferStudioResourceIdFromPath(window.location.pathname, window.location.search)
              : "");
          if (rid) headers.set("x-studio-resource-id", rid);
        }
        if (!headers.has("x-studio-category")) {
          const cat =
            currentContext.category ||
            (typeof window !== "undefined"
              ? inferStudioCategoryFromPath(window.location.pathname)
              : "");
          if (cat) headers.set("x-studio-category", cat);
        }
        return originalFetch(input, { ...init, headers });
      }
    } catch {
      // Fail open: always fall back to native fetch
    }
    return originalFetch(input, init);
  };
}
