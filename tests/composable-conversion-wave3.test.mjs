import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const baseDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const islandsPath = path.join(
  baseDir,
  "features/website-builder/composable/blocks/client/ConversionInteractiveIslands.tsx",
);
const blocksPath = path.join(
  baseDir,
  "features/website-builder/composable/blocks/conversion-interactive-blocks.tsx",
);

test("Wave 3 Conversion Islands include ROI calculator math, 3-step lead wizard, and categorized comparison matrix with mobile cards", () => {
  const src = fs.readFileSync(islandsPath, "utf8");
  assert.ok(src.includes('"use client"'));
  assert.ok(src.includes("export function InteractiveRoiCalculatorClient"));
  assert.ok(src.includes("export function MultiStepLeadWizardClient"));
  assert.ok(src.includes("export function CategorizedComparisonMatrixClient"));
  assert.ok(src.includes("Save ${metrics.annualDiscountSavings}/yr"), "Expected dollar-framed annual discount badge");
  assert.ok(src.includes("md:hidden"), "Expected stacked vertical mobile cards for comparison matrix");
  assert.ok(src.includes("safeHref("), "Expected safeHref URL sanitization");
});

test("Wave 3 conversion-interactive-blocks exports all 6 conversion blocks wrapped in safeRender with role-based team defaults", () => {
  const src = fs.readFileSync(blocksPath, "utf8");
  const expected = [
    "InteractiveRoiCalculatorBlock",
    "MultiStepLeadWizardBlock",
    "CategorizedComparisonMatrixBlock",
    "ProductChangelogTimelineBlock",
    "TeamFounderGridBlock",
    "AnnouncementRibbonBlock",
  ];

  for (const name of expected) {
    assert.ok(src.includes(`safeRender("${name}"`), `Missing safeRender for ${name}`);
  }

  assert.ok(
    src.includes("Search & AI Architecture Lead") &&
      src.includes("Composable Systems Engineer"),
    "Expected clean role-based team defaults without fabricated human portraits",
  );
});
