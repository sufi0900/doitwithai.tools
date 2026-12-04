import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3.5 Pillar 2: technical-audit.server.ts provides High-Speed Synthetic CWV fallback", () => {
  const engine = read("lib/studio/technical-audit.server.ts");
  assert.ok(engine.includes("process.env.PAGESPEED_API_KEY"));
  assert.ok(engine.includes("export function buildSyntheticCoreWebVitals"));
  assert.ok(engine.includes("Eliminate render-blocking JavaScript resources"));
});

test("Phase V3.5 Pillar 2: StudioTechnicalV3Workspace includes StudioPipelineProgressCard shimmer loading and flagship CWV UI", () => {
  const ui = read("features/studio/StudioTechnicalV3Workspace.tsx");
  assert.ok(ui.includes("StudioPipelineProgressCard"));
  assert.ok(ui.includes("TECHNICAL_PIPELINE_STEPS"));
  assert.ok(ui.includes("Understand your Core Web Vitals"));
  assert.ok(ui.includes("Compare mobile and desktop"));
  assert.ok(ui.includes("What to improve next"));
  assert.ok(ui.includes("Technical Pillar Breakdown"));
});
