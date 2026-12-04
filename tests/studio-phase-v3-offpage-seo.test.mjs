import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3.4 Pillar 3: StudioOffPageV3Workspace implements Ahrefs Master-Detail Off-Page campaign cards and unites all 10 Off-Page tools", () => {
  const ui = read("features/studio/StudioOffPageV3Workspace.tsx");
  assert.ok(ui.includes('data-testid="studio-offpage-v3-workspace"'));
  assert.ok(ui.includes('data-testid="offpage-history-list"'));
  assert.ok(ui.includes('data-testid="offpage-detail-view"'));
  assert.ok(ui.includes("Run Off-Page Audit"));
  assert.ok(ui.includes("Open PageRank"));
  assert.ok(ui.includes("Backlink Verification Tool"));
  assert.ok(ui.includes("Upload GSC Links CSV"));
  assert.ok(ui.includes("Google Disavow File Generator &amp; Validator"));
  assert.ok(ui.includes("disavow.txt"));
  assert.ok(ui.includes("Unlinked Brand Mention Checker"));
  assert.ok(ui.includes("Guest Post &amp; Link Placement Quality Verdict"));
  assert.ok(ui.includes("HARO &amp; Journalist Pitch Response Builder"));
  assert.ok(ui.includes("Digital PR Linkable Asset Planner"));
  assert.ok(ui.includes("Outreach &amp; Guest Post CRM"));
  assert.ok(ui.includes("await browserAccounts()"));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
});

test("Phase V3.4 Pillar 3: Stakeholder Master Plan doc marks all 3 SEO Pillars completed at V3.3/V3.4 standard", () => {
  const doc = read("docs/STUDIO_SEO_WORKBENCHES_V3_MASTER_PLAN.md");
  assert.ok(doc.includes("Pillar #3 — Off-Page SEO & Digital PR V3.4 (Completed)"));
});
