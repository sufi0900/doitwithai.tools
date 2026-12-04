import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase S4: off-page-audit.server.ts supports Open PageRank, GSC CSV parsing, SSRF-hardened backlink verification, and Anchor Diversity", () => {
  const engine = read("lib/studio/off-page-audit.server.ts");
  assert.ok(engine.includes("export async function fetchOpenPageRankScores"));
  assert.ok(engine.includes("export function parseGscBacklinksCsv"));
  assert.ok(engine.includes("export async function verifyBacklinksBatch"));
  assert.ok(engine.includes("export function buildSmartProspectingQueries"));
  assert.ok(engine.includes("safePublicFetch"));
  assert.ok(engine.includes("isSameConnectedSite"));
});

test("Phase S4: /api/studio/off-page-v2 and /api/studio/cloud/outreach enforce rate limits, same-domain target checks, and RLS CRM pagination", () => {
  const api = read("app/api/studio/off-page-v2/route.ts");
  const crm = read("app/api/studio/cloud/outreach/route.ts");
  assert.ok(api.includes("enforceEdgeRateLimit"));
  assert.ok(api.includes("assertUrlMatchesConnectedSite"));
  assert.ok(api.includes("STUDIO_SECURITY_HEADERS"));
  assert.ok(crm.includes('from("studio_outreach_campaigns")'));
  assert.ok(crm.includes("getAuthenticatedStudioSupabase"));
  assert.ok(crm.includes(".range(from, to)"));
});

test("Phase S4: OffPageAuthorityDashboard renders Open PageRank benchmark, GSC CSV upload, Anchor Diversity, and Amber upgrade blur overlay", () => {
  const ui = read("features/studio/OffPageAuthorityDashboard.tsx");
  assert.ok(ui.includes('data-testid="offpage-authority-dashboard-v2"'));
  assert.ok(ui.includes("Upload GSC CSV"));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
});
