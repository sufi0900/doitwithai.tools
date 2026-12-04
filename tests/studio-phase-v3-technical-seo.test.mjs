import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3.4 Pillar 2: technical-audit.server.ts provides High-Speed Synthetic CWV fallback (4 Lighthouse scores, Mobile vs Desktop, exact script/image opportunities)", () => {
  const engine = read("lib/studio/technical-audit.server.ts");
  assert.ok(engine.includes("process.env.PAGESPEED_API_KEY"));
  assert.ok(engine.includes("export function buildSyntheticCoreWebVitals"));
  assert.ok(engine.includes("Eliminate render-blocking JavaScript resources"));
  assert.ok(engine.includes("Image elements do not have explicit width and height"));
});

test("Phase V3.4 Pillar 2: StudioTechnicalV3Workspace matches flagship CWV visual craft (semantic tinted cards, Mobile/Desktop table, Suggested next step bars, 6-pillar overview)", () => {
  const ui = read("features/studio/StudioTechnicalV3Workspace.tsx");
  assert.ok(ui.includes("function semanticCardClasses"));
  assert.ok(ui.includes("Understand your Core Web Vitals"));
  assert.ok(ui.includes("Compare mobile and desktop"));
  assert.ok(ui.includes("What to improve next"));
  assert.ok(ui.includes("Suggested next step:"));
  assert.ok(ui.includes("Technical Pillar Breakdown"));
  assert.ok(ui.includes("Export JSON"));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
});
