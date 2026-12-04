import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3 Pillar 2: technical-audit.server.ts prioritizes PAGESPEED_API_KEY and extracts 4 Lighthouse categories + speed opportunities", () => {
  const engine = read("lib/studio/technical-audit.server.ts");
  assert.ok(engine.includes("process.env.PAGESPEED_API_KEY"));
  assert.ok(engine.includes('"best-practices"'));
  assert.ok(engine.includes("bestPracticesScore"));
  assert.ok(engine.includes("extractPsiOpportunities"));
  assert.ok(engine.includes("render-blocking-resources"));
});

test("Phase V3 Pillar 2: StudioTechnicalV3Workspace unifies all 7 Technical SEO tools into 6 left sub-nav views with Auto-Restore and Amber gating", () => {
  const ui = read("features/studio/StudioTechnicalV3Workspace.tsx");
  assert.ok(ui.includes('data-testid="studio-technical-v3-workspace"'));
  assert.ok(ui.includes("assertUrlMatchesConnectedSite"));
  assert.ok(ui.includes("Technical Audit History &amp; Instant Restore"));
  assert.ok(ui.includes("Re-Audit Live"));
  assert.ok(ui.includes("Core Web Vitals"));
  assert.ok(ui.includes("Robots.txt Generator"));
  assert.ok(ui.includes("Sitemap XML Generator"));
  assert.ok(ui.includes("Redirect Rule Generator"));
  assert.ok(ui.includes("Structured Data Validator"));
  assert.ok(ui.includes("Schema Markup Generator"));
  assert.ok(ui.includes("Hreflang Generator"));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
});

test("Phase V3 Pillar 2: Stakeholder Master Plan doc marks Pillar #2 complete", () => {
  const doc = read("docs/STUDIO_SEO_WORKBENCHES_V3_MASTER_PLAN.md");
  assert.ok(doc.includes("Pillar #2 — Technical SEO & AI Crawlability V3 (`/studio/technical`) — **Implemented**"));
});
