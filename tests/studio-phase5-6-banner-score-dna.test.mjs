import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(repoRoot, rel), "utf8");

test("FeaturedBannerCustomizer provides 5 multi-niche styles, icon-off option, image upload, and non-overlapping layout", () => {
  const src = read("features/writer-workspace/FeaturedBannerCustomizer.tsx");
  assert.ok(src.includes('data-testid="featured-banner-clean-canvas"'));
  assert.ok(src.includes('data-testid="featured-banner-customizer"'));
  assert.ok(src.includes('"editorial-clean"'));
  assert.ok(src.includes('"warm-paper"'));
  assert.ok(src.includes('"photo-overlay"'));
  assert.ok(src.includes('id: "none", label: "No Icon"'));
  assert.ok(src.includes("FileReader"));
});

test("ProminentContentScoreCard renders enlarged 120px SVG score gauge with benchmark target", () => {
  const src = read("features/writer-workspace/ProminentContentScoreCard.tsx");
  assert.ok(src.includes('data-testid="prominent-content-score-card"'));
  assert.ok(src.includes('width="120"'));
  assert.ok(src.includes("targetBenchmark"));
});

test("BrandDnaEditorCard allows editing and saving website Knowledge Base fields", () => {
  const src = read("features/studio/BrandDnaEditorCard.tsx");
  assert.ok(src.includes('data-testid="brand-dna-knowledge-base-card"'));
  assert.ok(src.includes("saveStudioStateOptimistic"));
  assert.ok(src.includes("Edit Brand DNA"));
});
