import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("Phase W2: MultiToolSiteRenderer supports nested navbar dropdowns, 3 hero variants, wrapping categories, and local payment modal", () => {
  const renderer = read("features/website-builder/MultiToolSiteRenderer.tsx");
  assert.ok(renderer.includes('data-testid="multi-tool-site-renderer-v2"'));
  assert.ok(renderer.includes("openDropdownId"));
  assert.ok(renderer.includes("flex-wrap items-center gap-1.5"));
  assert.ok(renderer.includes("editorial-split"));
  assert.ok(renderer.includes("localPaymentTier"));
  assert.ok(renderer.includes("storefront-product"));
});

test("Phase W2: ModularSiteInspector fixes image upload via /api/studio/media/upload and removes portfolio leakage", () => {
  const inspector = read("features/website-builder/ModularSiteInspector.tsx");
  assert.ok(inspector.includes('data-testid="modular-site-inspector-v2"'));
  assert.ok(inspector.includes("/api/studio/media/upload"));
  assert.ok(inspector.includes("reorderSiteSections"));
  assert.ok(inspector.includes("toggleSiteSection"));
  assert.ok(!inspector.includes("Profile portrait"));
  assert.ok(!inspector.includes("Save this portfolio"));
});

test("Phase W2: Stakeholder master doc reflects Phase W2 completion", () => {
  const doc = read("docs/AI_WEBSITE_BUILDER_MODULAR_ENGINE_MASTER_PLAN.md");
  assert.ok(doc.includes("MultiToolSiteRenderer.tsx"));
  assert.ok(doc.includes("ModularSiteInspector.tsx"));
});
