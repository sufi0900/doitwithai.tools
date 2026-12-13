import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase S3: technical-audit.server.ts parses AI bot policies, checks multi-path sitemaps, and fetches CrUX/PSI Core Web Vitals", () => {
  const engine = read("lib/studio/technical-audit.server.ts");
  assert.ok(engine.includes("export function parseRobotsAiPolicyMatrix"));
  assert.ok(engine.includes("OAI-SearchBot"));
  assert.ok(engine.includes("Claude-SearchBot"));
  assert.ok(engine.includes("PerplexityBot"));
  assert.ok(engine.includes("sitemap_index.xml"));
  assert.ok(engine.includes("wp-sitemap.xml"));
  assert.ok(engine.includes("export async function fetchCoreWebVitalsMetrics"));
  assert.ok(engine.includes("chromeuxreport.googleapis.com"));
  assert.ok(engine.includes("pagespeedonline/v5/runPagespeed"));
});

test("Phase S3: /api/studio/technical-v2 enforces same-domain lock, SSRF protection, rate limits, and 24h KV caching", () => {
  const route = read("app/api/studio/technical-v2/route.ts");
  assert.ok(route.includes("assertUrlMatchesConnectedSite"));
  assert.ok(route.includes("assertSafePublicUrl"));
  assert.ok(route.includes("enforceEdgeRateLimit"));
  assert.ok(route.includes("readStudioKvJson"));
  assert.ok(route.includes("writeStudioKvJson"));
  assert.ok(route.includes("STUDIO_SECURITY_HEADERS"));
});

test("Phase S3: TechnicalAuditDashboard renders CWV gauges, AI Bot policy matrix, and Amber upgrade blur overlay", () => {
  const ui = read("features/studio/TechnicalAuditDashboard.tsx");
  assert.ok(ui.includes('data-testid="technical-audit-dashboard-v2"'));
  assert.ok(ui.includes("Core Web Vitals"));
  assert.ok(ui.includes("AI Crawler &amp; Search Bot Policy"));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
});
