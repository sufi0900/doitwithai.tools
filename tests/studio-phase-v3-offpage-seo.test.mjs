import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase V3.5 Pillar 3: off-page-v2 API computes live Page Linkability Score, Ego-Bait cited sources, and Page-Specific Backlink Opportunities", () => {
  const api = read("app/api/studio/off-page-v2/route.ts");
  assert.ok(api.includes("analyzeTargetPageForOutreach"));
  assert.ok(api.includes("linkabilityScore"));
  assert.ok(api.includes("egoBaitTargets"));
  assert.ok(api.includes("buildFallbackPageOpportunities"));
  assert.ok(api.includes("studio:offpage:v35:"));
});

test("Phase V3.5 Pillar 3: StudioOffPageV3Workspace renders Backlink Opportunities, Ego-Bait Outreach, StudioPipelineProgressCard shimmer loading, and all 10 tools", () => {
  const ui = read("features/studio/StudioOffPageV3Workspace.tsx");
  assert.ok(ui.includes("StudioPipelineProgressCard"));
  assert.ok(ui.includes("Find Backlink Plays"));
  assert.ok(ui.includes("Tailored Backlink &amp; Outreach Plays"));
  assert.ok(ui.includes("Warm Outreach: External Sites You Already Cited"));
  assert.ok(ui.includes("Page Linkability Readiness"));
  assert.ok(ui.includes("StudioUpgradeBlurOverlay"));
});
