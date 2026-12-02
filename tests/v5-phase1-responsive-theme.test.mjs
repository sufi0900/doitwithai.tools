import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("V5 Phase 1 establishes @container/site responsive hamburger menu and semantic --cw-* theme overrides", () => {
  const scope = read(
    "features/website-builder/composable/theme/ComposableSiteThemeScope.tsx",
  );
  const nav = read(
    "features/website-builder/composable/blocks/client/ProNavigationIslands.tsx",
  );

  assert.ok(scope.includes("container-type: inline-size"));
  assert.ok(scope.includes("container-name: site"));
  assert.ok(scope.includes("@container site (max-width: 895px)"));
  assert.ok(scope.includes("--cw-bg"));
  assert.ok(scope.includes("--cw-text"));

  assert.ok(nav.includes('data-wb-desktop-nav="true"'));
  assert.ok(nav.includes('data-wb-mobile-trigger="true"'));
  assert.ok(nav.includes("data-wb-mobile-drawer"));
  assert.ok(nav.includes("MutationObserver"));
});
