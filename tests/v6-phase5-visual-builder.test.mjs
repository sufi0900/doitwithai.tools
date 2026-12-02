import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("V6 Phase 5 Pathway 2 provides Title+Prompt visual onboarding with 16:9 shimmer and drag-and-drop block studio", () => {
  const onboarding = read(
    "features/website-builder/dashboard/VisualBuilderOnboardingV6.tsx",
  );
  const studio = read(
    "features/website-builder/dashboard/VisualDragDropStudioV6.tsx",
  );

  assert.ok(onboarding.includes('data-testid="v6-visual-onboarding"'));
  assert.ok(onboarding.includes('data-testid="v6-visual-shimmer-stage"'));
  assert.ok(onboarding.includes("createVisualDraftV6"));
  assert.ok(onboarding.includes("aspect-video"));

  assert.ok(studio.includes('data-testid="v6-visual-drag-drop-studio"'));
  assert.ok(studio.includes("draggable"));
  assert.ok(studio.includes("onDrop"));
  assert.ok(studio.includes("ECOMMERCE_MEDIA_BLOCKS_V5"));
  assert.ok(studio.includes("MediaSlotField"));
  assert.ok(studio.includes("publishWebsiteProjectV6"));
  assert.ok(!studio.includes("V4 Pro Studio"));
});
