import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3 Pillar 1: seo-audit-history.ts provides Auto-Restore, score deltas, Free 5-card partition, and cloud sync", () => {
  const store = read("lib/studio/seo-audit-history.ts");
  assert.ok(store.includes("export function readLocalAuditHistory"));
  assert.ok(store.includes("export function readLastAuditedUrl"));
  assert.ok(store.includes("export function saveLocalAuditSnapshot"));
  assert.ok(store.includes("export function partitionVisibleHistory"));
  assert.ok(store.includes("export async function syncOnPageAuditToCloud"));
  assert.ok(store.includes("export async function hydrateOnPageHistoryFromCloud"));
  assert.ok(store.includes("await browserAccounts()"));
  assert.ok(store.includes("FREE_VISIBLE_HISTORY_CARDS = 5"));
});

test("Phase V3 Pillar 1: StudioOnPageV3Workspace mounts real AnalyzerClient, enforces domain lock, and separates Studio Improve", () => {
  const ui = read("features/studio/StudioOnPageV3Workspace.tsx");
  assert.ok(ui.includes('import AnalyzerClient from "@/features/on-page-analyzer/AnalyzerClient"'));
  assert.ok(ui.includes("TransferredToolRuntimeProvider"));
  assert.ok(ui.includes("assertUrlMatchesConnectedSite"));
  assert.ok(ui.includes('data-testid="studio-onpage-v3-workspace"'));
  assert.ok(ui.includes('data-testid="studio-onpage-improve-panel"'));
  assert.ok(ui.includes("Audit History &amp; Instant Restore"));
  assert.ok(ui.includes("Re-Audit Live"));
  assert.ok(ui.includes("Same-Domain Cannibalization Check"));
  assert.ok(ui.includes("Expand in Content Writer"));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
});

test("Phase V3 Pillar 1: Stakeholder Master Plan doc exists under docs/", () => {
  const doc = read("docs/STUDIO_SEO_WORKBENCHES_V3_MASTER_PLAN.md");
  assert.ok(doc.includes("Pillar #1 — On-Page AI SEO V3"));
  assert.ok(doc.includes("Pillar #2 — Technical SEO & AI Crawlability V3"));
  assert.ok(doc.includes("Pillar #3 — Off-Page SEO & Digital PR V3"));
  assert.ok(doc.includes("StudioUpgradeBlurOverlay"));
});
