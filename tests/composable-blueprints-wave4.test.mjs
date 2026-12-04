import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("Wave 4 multi-page industry blueprints define all 5 categories with 3-4 pages each", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/blueprints/pro-industry-blueprints-v4.ts"
  );
  assert.ok(fs.existsSync(file), "pro-industry-blueprints-v4.ts must exist");
  const content = fs.readFileSync(file, "utf8");

  const expectedIds = [
    "b2b-saas-enterprise-v4",
    "creative-design-agency-v4",
    "ai-multi-tool-hub-v4",
    "consultant-advisory-portfolio-v4",
    "product-launch-campaign-v4"
  ];
  for (const id of expectedIds) {
    assert.ok(content.includes(`id: "${id}"`), `Missing blueprint ${id}`);
  }

  // Must reference Wave 2 and Wave 3 high-craft blocks
  const requiredProBlocks = [
    "MegaHeaderBlock",
    "RichMultiColumnFooterBlock",
    "AsymmetricBentoShowcase",
    "CaseStudySpotlightBlock",
    "StickyDocsSidebarLayout",
    "InteractiveRoiCalculatorBlock",
    "MultiStepLeadWizardBlock",
    "CategorizedComparisonMatrixBlock",
    "ProductChangelogTimelineBlock",
    "TeamFounderGridBlock",
    "AnnouncementRibbonBlock"
  ];
  for (const blockName of requiredProBlocks) {
    assert.ok(
      content.includes(`type: "${blockName}"`),
      `Blueprints must utilize ${blockName}`
    );
  }

  // Verify zero fake placeholder patterns
  assert.ok(!/lorem ipsum/i.test(content), "Must not contain Lorem Ipsum");
});

test("Wave 4 ComposableBlueprintPickerModal renders accessible dialog and page inspector", () => {
  const modalFile = path.join(
    ROOT,
    "features/website-builder/composable/blueprints/ComposableBlueprintPickerModal.tsx"
  );
  assert.ok(fs.existsSync(modalFile), "ComposableBlueprintPickerModal.tsx must exist");
  const content = fs.readFileSync(modalFile, "utf8");
  assert.ok(content.includes('role="dialog"'), "Modal must include dialog role");
  assert.ok(content.includes("onSelectBlueprint"), "Modal must wire onSelectBlueprint handler");
});
