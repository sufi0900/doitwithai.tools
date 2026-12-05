import { toolPath, tools } from "../tool-catalog/catalog";

export const measuredToolSlugs = [
  "meta-title-generator",
  "keyword-clustering-tool",
  "schema-markup-generator",
] as const;

export const measuredToolIds = new Set(
  tools.filter((tool) => measuredToolSlugs.some((slug) => slug === tool.slug)).map((tool) => tool.id),
);

export const TOOL_RUN_RECORDED = "doitwithai:tool-run-recorded";

export function shouldRecordToolRun(slug: string, pathname: string, search: string) {
  const params = new URLSearchParams(search);
  return pathname === toolPath(slug) && !["embed", "studio", "app"].some((name) => params.get(name) === "1");
}

export function recordCompletedToolRun(slug: typeof measuredToolSlugs[number]) {
  if (typeof window === "undefined" || window.top !== window || !shouldRecordToolRun(slug, location.pathname, location.search)) return;
  const toolId = tools.find((tool) => tool.slug === slug)?.id;
  if (!toolId || typeof crypto.randomUUID !== "function") return;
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
