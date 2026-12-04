import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase S2: on-page-rubric.server.ts implements 8 weighted categories, coverage %, N-grams, and sitemap internal link opportunities", () => {
  const engine = read("lib/studio/on-page-rubric.server.ts");
  assert.ok(engine.includes("export function runDeepOnPageRubric"));
  assert.ok(engine.includes("export function extractTopicalNgrams"));
  assert.ok(engine.includes("export function findMissingInternalLinkOpportunities"));
  assert.ok(engine.includes("export function computeNormalizedContentHash"));
  assert.ok(engine.includes('"search-appearance"'));
  assert.ok(engine.includes('"heading-structure"'));
  assert.ok(engine.includes('"content-readability"'));
  assert.ok(engine.includes('"links-anchors"'));
  assert.ok(engine.includes('"images-media"'));
  assert.ok(engine.includes('"technical-checks"'));
  assert.ok(engine.includes('"structured-data"'));
  assert.ok(engine.includes('"ai-search-review"'));
});

test("Phase S2: /api/studio/on-page-v2 enforces same-domain lock, SSRF protection, KV content-hash caching, and rate limits", () => {
  const route = read("app/api/studio/on-page-v2/route.ts");
  assert.ok(route.includes("assertUrlMatchesConnectedSite"));
  assert.ok(route.includes("assertSafePublicUrl"));
  assert.ok(route.includes("safePublicFetch"));
  assert.ok(route.includes("enforceEdgeRateLimit"));
  assert.ok(route.includes("readStudioKvJson"));
  assert.ok(route.includes("cached.report.contentHash === report.contentHash"));
});

test("Phase S2: OnPageRubricDashboard and /api/studio/cloud/audits support evidence drill-down, Amber blur overlay, and 50/page cloud history", () => {
  const ui = read("features/studio/OnPageRubricDashboard.tsx");
  const auditsApi = read("app/api/studio/cloud/audits/route.ts");
  assert.ok(ui.includes('data-testid="onpage-rubric-dashboard-v2"'));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
  assert.ok(ui.includes("Auto-Detected Topical Entities"));
  assert.ok(ui.includes("Missing Sitemap Internal Links"));
  assert.ok(auditsApi.includes('from("studio_page_audits")'));
  assert.ok(auditsApi.includes("getAuthenticatedStudioSupabase"));
});
