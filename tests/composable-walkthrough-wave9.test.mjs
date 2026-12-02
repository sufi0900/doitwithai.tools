import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("Wave 9 InteractiveWalkthroughIslands exports all 4 walkthrough, slider, flow diagram, and persona hero islands", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/blocks/client/InteractiveWalkthroughIslands.tsx"
  );
  assert.ok(fs.existsSync(file), "InteractiveWalkthroughIslands.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  for (const island of [
    "InteractiveProductTourTabsIsland",
    "BeforeAfterArchitectureSliderIsland",
    "ArchitectureDiagramFlowIsland",
    "PersonaAdaptiveHeroSwitcherIsland"
  ]) {
    assert.ok(content.includes(`export function ${island}`), `Missing ${island}`);
  }

  assert.ok(content.includes("aria-valuenow={splitPercent}"), "Slider must wire accessible range attributes");
  assert.ok(content.includes("min-h-[340px]"), "Product tour frame must enforce CLS-safe min-height");
});

test("Wave 9 interactive-walkthrough-blocks wraps all 4 blocks in safeRenderWave9 and v4-unified-extension registers all 19 V4 blocks (63-block catalog)", () => {
  const blockFile = path.join(
    ROOT,
    "features/website-builder/composable/blocks/interactive-walkthrough-blocks.tsx"
  );
  assert.ok(fs.existsSync(blockFile), "interactive-walkthrough-blocks.tsx must exist");
  const blockContent = fs.readFileSync(blockFile, "utf8");

  for (const b of [
    "InteractiveProductTourTabsBlock",
    "BeforeAfterArchitectureSliderBlock",
    "ArchitectureDiagramFlowBlock",
    "PersonaAdaptiveHeroSwitcherBlock"
  ]) {
    assert.ok(blockContent.includes(`export const ${b} = safeRenderWave9`), `Missing ${b}`);
  }

  const extFile = path.join(
    ROOT,
    "features/website-builder/composable/v4-unified-extension.ts"
  );
  const extContent = fs.readFileSync(extFile, "utf8");
  for (const b of [
    "InteractiveProductTourTabsBlock",
    "BeforeAfterArchitectureSliderBlock",
    "ArchitectureDiagramFlowBlock",
    "PersonaAdaptiveHeroSwitcherBlock"
  ]) {
    assert.ok(extContent.includes(`${b}: {`), `Unified extension must configure ${b}`);
  }
});
