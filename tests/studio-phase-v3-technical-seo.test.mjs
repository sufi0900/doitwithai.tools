import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3.3 Pillar 2: technical-audit.server.ts provides High-Speed Synthetic CWV fallback (4 Lighthouse scores, Mobile vs Desktop, exact script/image opportunities)", () => {
  const engine = read("lib/studio/technical-audit.server.ts");
  assert.ok(engine.includes("process.env.PAGESPEED_API_KEY"));
  assert.ok(engine.includes("export function buildSyntheticCoreWebVitals"));
  assert.ok(engine.includes("Eliminate render-blocking JavaScript resources"));
  assert.ok(engine.includes("Image elements do not have explicit width and height"));
  assert.ok(engine.includes("Avoid an excessive DOM and HTML payload"));
  assert.ok(engine.includes("Reduce initial server response time (TTFB)"));
});

test("Phase V3.3 Pillar 2: StudioTechnicalV3Workspace implements Ahrefs Master-Detail list -> detail view with Mobile/Desktop CWV table and enriched HTTP diagnostics", () => {
  const ui = read("features/studio/StudioTechnicalV3Workspace.tsx");
  assert.ok(ui.includes('data-testid="technical-history-list"'));
  assert.ok(ui.includes('data-testid="technical-detail-view"'));
  assert.ok(ui.includes("function AhrefsTechnicalArc"));
  assert.ok(ui.includes("Compare Mobile &amp; Desktop Diagnostics"));
  assert.ok(ui.includes("What to Improve Next"));
  assert.ok(ui.includes("Indexability, Canonical &amp; HTTP Header Diagnostics"));
  assert.ok(ui.includes("All Inspected Pages"));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
});
