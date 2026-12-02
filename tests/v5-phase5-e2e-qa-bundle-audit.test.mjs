import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

const V5_MODULES = [
  "features/website-builder/composable/theme/ComposableSiteThemeScope.tsx",
  "features/website-builder/composable/blocks/client/ProNavigationIslands.tsx",
  "features/website-builder/composable/studio/ComposableStudioV4Orchestrator.tsx",
  "features/website-builder/composable/onboarding/smart-prompt-architect-v5.ts",
  "features/website-builder/composable/onboarding/UnifiedWebsiteOnboardingV5.tsx",
  "features/website-builder/composable/media/MediaSlotField.tsx",
  "features/website-builder/composable/blocks/ecommerce-media-blocks.tsx",
  "features/website-builder/composable/blueprints/ecommerce-storefront-blueprint-v5.ts",
];

test("V5 Phase 5 Cloudflare Workers edge safety, zero paid UI libraries, and bundle size budget", () => {
  const forbiddenImports = [
    /from\s+["']node:/,
    /from\s+["'](fs|path|child_process|crypto)["']/,
    /from\s+["'](@mui|antd|@chakra-ui|ag-grid-enterprise)["']/,
    /PerformanceBudgetInspectorDrawer/,
    /SavedSectionLibraryDrawer/,
  ];

  let totalBytes = 0;
  for (const rel of V5_MODULES) {
    const src = read(rel);
    totalBytes += Buffer.byteLength(src, "utf8");
    for (const pattern of forbiddenImports) {
      assert.ok(
        !pattern.test(src),
        `Forbidden import or unpushed reference ${pattern} found in ${rel}`,
      );
    }
  }

  // Keep total uncompressed source footprint of the entire V5 layer well under 140 KB
  assert.ok(
    totalBytes < 140 * 1024,
    `V5 module footprint ${totalBytes} bytes exceeded 140 KB budget`,
  );
});

test("V5 Phase 5 E-Commerce blocks enforce semantic --cw-* tokens with zero hardcoded dark page backgrounds", () => {
  const blocks = read(
    "features/website-builder/composable/blocks/ecommerce-media-blocks.tsx",
  );
  assert.ok(!blocks.includes("bg-[#0B0F19]"));
  assert.ok(blocks.includes("var(--cw-bg)"));
  assert.ok(blocks.includes("var(--cw-surface-alt)"));
  assert.ok(blocks.includes("var(--cw-card)"));
  assert.ok(blocks.includes("var(--cw-accent)"));
  assert.ok(blocks.includes("var(--cw-text)"));
});

test("V5 Phase 5 Studio shell lazy-loads all heavy drawers and modals for fast Workers SSR", () => {
  const orch = read(
    "features/website-builder/composable/studio/ComposableStudioV4Orchestrator.tsx",
  );
  const lazyMatches = orch.match(/=\s*lazy\(\(\)\s*=>/g) || [];
  assert.ok(
    lazyMatches.length >= 6,
    `Expected at least 6 lazy-loaded studio drawers/modals, found ${lazyMatches.length}`,
  );
  assert.ok(orch.includes("<Suspense fallback={null}>"));
});
