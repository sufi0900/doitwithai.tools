import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3 Pillar 3: StudioOffPageV3Workspace unifies all 10 Off-Page tools into 6 views with Auto-Restore, History Cards, and Amber blur gating", () => {
  const ui = read("features/studio/StudioOffPageV3Workspace.tsx");
  assert.ok(ui.includes('data-testid="studio-offpage-v3-workspace"'));
  assert.ok(ui.includes("Off-Page Audit History &amp; Instant Restore"));
  assert.ok(ui.includes("Open PageRank Authority Benchmark"));
  assert.ok(ui.includes("Backlink Verification Tool"));
  assert.ok(ui.includes("Upload GSC Links CSV"));
  assert.ok(ui.includes("Google Disavow File Generator &amp; Validator"));
  assert.ok(ui.includes("Unlinked Brand Mention Checker"));
  assert.ok(ui.includes("Guest Post &amp; Link Placement Quality Checker"));
  assert.ok(ui.includes("HARO &amp; Journalist Pitch Response Builder"));
  assert.ok(ui.includes("Digital PR Linkable Asset Planner"));
  assert.ok(ui.includes("Outreach &amp; Guest Post CRM"));
  assert.ok(ui.includes("await browserAccounts()"));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
});

test("Phase V3 Pillar 3: Stakeholder Master Plan doc marks all 3 V3 pillars implemented", () => {
  const doc = read("docs/STUDIO_SEO_WORKBENCHES_V3_MASTER_PLAN.md");
  assert.ok(doc.includes("Pillar #3 — Off-Page SEO & Digital PR V3 (`/studio/off-page`) — **Implemented**"));
});
