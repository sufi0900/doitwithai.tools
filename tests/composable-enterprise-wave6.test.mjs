import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("Wave 6 EnterpriseDiscoveryIslands exports all 4 interactive discovery and trust islands with safeHref sanitization", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/blocks/client/EnterpriseDiscoveryIslands.tsx"
  );
  assert.ok(fs.existsSync(file), "EnterpriseDiscoveryIslands.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  for (const islandName of [
    "InteractiveFaqCommandSearchIsland",
    "IntegrationEcosystemGridIsland",
    "LiveArchitectureSlaStatusIsland",
    "InteractivePlanRecommenderQuizIsland"
  ]) {
    assert.ok(content.includes(`export function ${islandName}`), `Missing ${islandName}`);
  }
  assert.ok(content.includes("safeHrefWave6"), "Must sanitize external links with safeHrefWave6");
  assert.ok(content.includes("aria-expanded"), "FAQ accordion must wire aria-expanded");
});

test("Wave 6 enterprise-discovery-blocks wraps all 4 blocks in safeRenderWave6 with semantic surface support", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/blocks/enterprise-discovery-blocks.tsx"
  );
  assert.ok(fs.existsSync(file), "enterprise-discovery-blocks.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  for (const blockName of [
    "InteractiveFaqCommandSearchBlock",
    "IntegrationEcosystemGridBlock",
    "LiveArchitectureSlaStatusBlock",
    "InteractivePlanRecommenderQuizBlock"
  ]) {
    assert.ok(
      content.includes(`export const ${blockName} = safeRenderWave6`),
      `Block ${blockName} must be wrapped in safeRenderWave6`
    );
  }
});

test("Wave 6 v4-unified-extension aggregates all 15 new V4 blocks (44 -> 59 catalog) and Puck field schemas", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/v4-unified-extension.ts"
  );
  assert.ok(fs.existsSync(file), "v4-unified-extension.ts must exist");
  const content = fs.readFileSync(file, "utf8");

  const all15Blocks = [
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
    "AnnouncementRibbonBlock",
    "InteractiveFaqCommandSearchBlock",
    "IntegrationEcosystemGridBlock",
    "LiveArchitectureSlaStatusBlock",
    "InteractivePlanRecommenderQuizBlock"
  ];

  for (const name of all15Blocks) {
    assert.ok(
      content.includes(`${name}: {`),
      `V4_PUCK_COMPONENT_CONFIGS must configure ${name}`
    );
  }
  assert.ok(
    content.includes("export function mergeV4ComposableCatalog"),
    "Must export mergeV4ComposableCatalog helper"
  );
});
