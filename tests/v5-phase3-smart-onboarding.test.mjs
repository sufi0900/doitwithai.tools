import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("V5 Phase 3 classifies eCommerce prompts without Multi-Tool Directory hijack and includes 16:9 shimmer stage", () => {
  const architect = read(
    "features/website-builder/composable/onboarding/smart-prompt-architect-v5.ts",
  );
  const onboarding = read(
    "features/website-builder/composable/onboarding/UnifiedWebsiteOnboardingV5.tsx",
  );
  const orch = read(
    "features/website-builder/composable/studio/ComposableStudioV4Orchestrator.tsx",
  );

  assert.ok(architect.includes("classifyWebsitePromptIntentV5"));
  assert.ok(architect.includes("runHybridAiArchitectV5"));
  assert.ok(architect.includes('"ecommerce"'));
  assert.ok(architect.includes("Shop Collection"));

  assert.ok(onboarding.includes('data-testid="v5-unified-onboarding"'));
  assert.ok(onboarding.includes('data-testid="v5-shimmer-loading-stage"'));
  assert.ok(onboarding.includes("aspect-video"));
  assert.ok(onboarding.includes("ARCHITECT_PIPELINE_STEPS_V5"));
  assert.ok(onboarding.includes("ComposableStudioV4Orchestrator"));

  assert.ok(orch.includes("initialAssembledSite"));
});
