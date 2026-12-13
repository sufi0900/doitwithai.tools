import { toolPath, tools } from "../tool-catalog/catalog";

export const measuredToolSlugs = tools.map((tool) => tool.slug);

export const measuredToolIds = new Set(tools.map((tool) => tool.id));

export const TOOL_RUN_RECORDED = "doitwithai:tool-run-recorded";

const DEDUPE_WINDOW_MS = 3_000;
const recentRunTimestamps = new Map<string, number>();

let userInteracted = false;
let interactionListenersAttached = false;

function ensureInteractionTracking() {
  if (typeof window === "undefined" || interactionListenersAttached) return;
  interactionListenersAttached = true;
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
  void fetch("/api/tools/usage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ toolId, runId: crypto.randomUUID() }),
    credentials: "omit",
    keepalive: true,
  }).then(async (response) => {
    if (!response.ok) return;
    const { count } = await response.json();
    if (Number.isSafeInteger(count) && count >= 0) {
      window.dispatchEvent(new CustomEvent(TOOL_RUN_RECORDED, { detail: { toolId, count } }));
    }
  }).catch(() => {});
}
