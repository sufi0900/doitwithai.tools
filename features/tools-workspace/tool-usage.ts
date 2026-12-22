import { toolPath, tools } from "../tool-catalog/catalog";

export const measuredToolSlugs = tools.map((tool) => tool.slug);

export const measuredToolIds = new Set(tools.map((tool) => tool.id));

export const TOOL_RUN_RECORDED = "doitwithai:tool-run-recorded";

const DEDUPE_WINDOW_MS = 3_000;
const ENTRY_REFERRER_KEY = "doitwithai:entry-referrer";
const recentRunTimestamps = new Map<string, number>();

let userInteracted = false;
let interactionListenersAttached = false;

function captureEntryReferrer() {
  if (typeof window === "undefined") return;
  try {
    const raw = document.referrer || "";
    if (!raw) return;
    const parsed = new URL(raw);
    if (parsed.hostname && parsed.hostname !== window.location.hostname) {
      window.sessionStorage.setItem(ENTRY_REFERRER_KEY, raw.slice(0, 300));
    }
  } catch {
    // ignore storage/URL errors
  }
}

function getEffectiveReferrer(): string {
  if (typeof window === "undefined") return "";
  try {
    const stored = window.sessionStorage.getItem(ENTRY_REFERRER_KEY);
    if (stored) return stored;
  } catch {
    // ignore storage errors
  }
  return document.referrer || "";
}

function ensureInteractionTracking() {
  if (typeof window === "undefined" || interactionListenersAttached) return;
  interactionListenersAttached = true;
  captureEntryReferrer();
  const mark = () => {
    userInteracted = true;
  };
  window.addEventListener("pointerdown", mark, { capture: true, passive: true, once: true });
  window.addEventListener("keydown", mark, { capture: true, passive: true, once: true });
  window.addEventListener("submit", mark, { capture: true, passive: true, once: true });
}

if (typeof window !== "undefined") {
  ensureInteractionTracking();
}

export function hasRealUserInteraction() {
  ensureInteractionTracking();
  return userInteracted;
}

export function shouldRecordToolRun(slug: string, pathname: string, search: string) {
  const params = new URLSearchParams(search);
  return pathname === toolPath(slug) && !["embed", "studio", "app"].some((name) => params.get(name) === "1");
}

export function resolveCanonicalToolSlug(pathname: string, search: string): string | undefined {
  return tools.find((tool) => shouldRecordToolRun(tool.slug, pathname, search))?.slug;
}

export function recordCompletedToolRun(slug?: string) {
  if (typeof window === "undefined" || window.top !== window) return;
  // Never count runs triggered automatically on page load, refresh, or bot crawl.
  if (!hasRealUserInteraction()) return;

  const resolvedSlug = slug ?? resolveCanonicalToolSlug(location.pathname, location.search);
  if (!resolvedSlug || !shouldRecordToolRun(resolvedSlug, location.pathname, location.search)) return;
  const toolId = tools.find((tool) => tool.slug === resolvedSlug)?.id;
  if (!toolId || !measuredToolIds.has(toolId) || typeof crypto.randomUUID !== "function") return;

  const now = Date.now();
  const lastAt = recentRunTimestamps.get(toolId) ?? 0;
  if (now - lastAt < DEDUPE_WINDOW_MS) return;
  recentRunTimestamps.set(toolId, now);

  // A telemetry failure never changes the tool's result or delays its rendering.
  const runId = crypto.randomUUID();
  const toolPathname = location.pathname;
  const referrer = getEffectiveReferrer().slice(0, 300);

  void (async () => {
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      try {
        const { browserAccounts } = await import("./supabase");
        const client = await browserAccounts();
        const { data } = (await client?.auth.getSession()) ?? {};
        const token = data?.session?.access_token;
        if (token) headers.Authorization = `Bearer ${token}`;
      } catch {
        // anonymous guest run
      }

      const response = await fetch("/api/tools/usage", {
        method: "POST",
        headers,
        body: JSON.stringify({ toolId, runId, toolPath: toolPathname, referrer }),
        credentials: "omit",
        keepalive: true,
      });
      if (!response.ok) return;
      const { count } = await response.json();
      if (Number.isSafeInteger(count) && count >= 0) {
        window.dispatchEvent(new CustomEvent(TOOL_RUN_RECORDED, { detail: { toolId, count } }));
      }
    } catch {
      // non-blocking telemetry
    }
  })();
}
