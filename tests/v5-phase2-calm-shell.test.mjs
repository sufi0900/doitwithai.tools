import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("V5 Phase 2 replaces 3 cluttered toolbars with calm 52px top bar and clean section outline rail", () => {
  const orch = read(
    "features/website-builder/composable/studio/ComposableStudioV4Orchestrator.tsx",
  );

  assert.ok(orch.includes('data-testid="calm-unified-studio-shell"'));
  assert.ok(orch.includes("h-[52px]"));
  assert.ok(!orch.includes("<MultiPageRouteManagerBar"));
  assert.ok(!orch.includes("<ViewportBreakpointBar"));
  assert.ok(!orch.includes("PerformanceBudgetInspectorDrawer"));
  assert.ok(!orch.includes("SavedSectionLibraryDrawer"));
  assert.ok(orch.includes("More studio tools"));
  assert.ok(orch.includes("Toggle section outline"));
});
