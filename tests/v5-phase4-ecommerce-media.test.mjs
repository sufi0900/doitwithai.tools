import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const baseDir =
  "/working_dir/c_774b13ae7fa27e30/artifacts/file_generation/ttl=63d/output/staged_website_builder_v4";

const read = (rel) => fs.readFileSync(path.join(baseDir, rel), "utf8");

test("V5 Phase 4 provides MediaSlotField WebP upload, E-Commerce block suite, and 4-page Storefront Blueprint", () => {
  const media = read(
    "features/website-builder/composable/media/MediaSlotField.tsx",
  );
  const blocks = read(
    "features/website-builder/composable/blocks/ecommerce-media-blocks.tsx",
  );
  const blueprint = read(
    "features/website-builder/composable/blueprints/ecommerce-storefront-blueprint-v5.ts",
  );
  const architect = read(
    "features/website-builder/composable/onboarding/smart-prompt-architect-v5.ts",
  );
  const orch = read(
    "features/website-builder/composable/studio/ComposableStudioV4Orchestrator.tsx",
  );

  // MediaSlotField checks
  assert.ok(media.includes("compressLocalImageToWebpDataUrl"));
  assert.ok(media.includes("Upload from Computer"));
  assert.ok(media.includes("Curated Presets"));
  assert.ok(media.includes("Generate AI Photo"));
  assert.ok(media.includes("/api/studio/ai-image"));

  // E-Commerce & Media Blocks checks
  assert.ok(blocks.includes("export function HeroSplitMediaBlock"));
  assert.ok(blocks.includes("export function EcommerceProductGridBlock"));
  assert.ok(blocks.includes("export function FeaturedProductSpotlightBlock"));
  assert.ok(blocks.includes("export function ImageBentoGalleryBlock"));
  assert.ok(blocks.includes('data-testid="v5-cart-drawer"'));
  assert.ok(blocks.includes("var(--cw-bg)"));
  assert.ok(blocks.includes("@[820px]/site:grid-cols-12"));

  // Blueprint + Architect + Orchestrator wiring
  assert.ok(blueprint.includes("HeroSplitMediaBlock"));
  assert.ok(blueprint.includes("EcommerceProductGridBlock"));
  assert.ok(blueprint.includes("FeaturedProductSpotlightBlock"));
  assert.ok(blueprint.includes("ImageBentoGalleryBlock"));
  assert.ok(architect.includes("buildEcommerceStorefrontPagesV5"));
  assert.ok(orch.includes("ECOMMERCE_MEDIA_BLOCKS_V5"));
});
