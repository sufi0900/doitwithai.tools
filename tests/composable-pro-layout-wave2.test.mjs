import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const baseDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const islandsPath = path.join(
  baseDir,
  "features/website-builder/composable/blocks/client/ProNavigationIslands.tsx",
);
const blocksPath = path.join(
  baseDir,
  "features/website-builder/composable/blocks/pro-layout-blocks.tsx",
);

test("Wave 2 Pro Navigation Islands enforce Escape key dismiss, safeHref sanitization, and mobile drawer/pill fallbacks", () => {
  const islandsSrc = fs.readFileSync(islandsPath, "utf8");
  assert.ok(islandsSrc.includes('"use client"'));
  assert.ok(islandsSrc.includes("export function MegaHeaderBlockClient"));
  assert.ok(islandsSrc.includes("export function StickyDocsSidebarLayoutClient"));
  assert.ok(islandsSrc.includes('event.key === "Escape"'), "Expected Escape key handler");
  assert.ok(islandsSrc.includes("safeHref("), "Expected safeHref URL sanitization");
  assert.ok(islandsSrc.includes('role="tablist"'), "Expected mobile horizontal tablist fallback for docs sidebar");
});

test("Wave 2 pro-layout-blocks exports all 5 pro layout components wrapped in safeRender with CLS-safe min-heights", () => {
  const blocksSrc = fs.readFileSync(blocksPath, "utf8");
  const expectedBlocks = [
    "MegaHeaderBlock",
    "RichMultiColumnFooterBlock",
    "AsymmetricBentoShowcase",
    "CaseStudySpotlightBlock",
    "StickyDocsSidebarLayout",
  ];

  for (const blockName of expectedBlocks) {
    assert.ok(
      blocksSrc.includes(`safeRender("${blockName}"`),
      `Missing safeRender wrapper for ${blockName}`,
    );
  }

  assert.ok(
    blocksSrc.includes("min-h-[260px]") && blocksSrc.includes("min-h-[210px]"),
    "Expected explicit min-height rules on Bento tiles to prevent CLS",
  );
  assert.ok(
    !blocksSrc.includes("Fake Customer") && !blocksSrc.includes("$10M ARR"),
    "Must not contain fabricated customer quotes or fake revenue claims",
  );
});
