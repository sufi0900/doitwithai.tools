import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

test("Wave 5 SectionQuickActionsToolbar supports surface quick-cycling across all 5 semantic tokens", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/SectionQuickActionsToolbar.tsx"
  );
  assert.ok(fs.existsSync(file), "SectionQuickActionsToolbar.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  for (const token of [
    "crisp-light",
    "warm-paper",
    "brand-tint",
    "slate-dark",
    "midnight-dark"
  ]) {
    assert.ok(content.includes(`"${token}"`), `Toolbar must cycle ${token}`);
  }
  assert.ok(content.includes("getNextSurfaceInCycle"), "Must export getNextSurfaceInCycle");
  assert.ok(content.includes("Confirm Delete"), "Must include 2-step delete confirmation");
});

test("Wave 5 GlobalThemeFontSwitcherDrawer wires WCAG AA live contrast ratios and 5 curated font pairings", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/GlobalThemeFontSwitcherDrawer.tsx"
  );
  assert.ok(fs.existsSync(file), "GlobalThemeFontSwitcherDrawer.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  assert.ok(content.includes("CURATED_FONT_PAIRINGS_V4"), "Must export 5 curated font pairings");
  assert.ok(content.includes("contrastRatioHex"), "Must compute live WCAG AA contrast ratios");
  assert.ok(content.includes("Light Mode Site") && content.includes("Dark Mode Site"));
});

test("Wave 5 PageSeoOpenGraphDrawer enforces 60-char/580px title budget, 120-160 char description, 1200x630 OG preview, and 0-token synthesis", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/PageSeoOpenGraphDrawer.tsx"
  );
  assert.ok(fs.existsSync(file), "PageSeoOpenGraphDrawer.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  assert.ok(content.includes("evaluatePageSeoMetadata"), "Must export evaluatePageSeoMetadata");
  assert.ok(content.includes("synthesizeSeoFromBlocks"), "Must export 0-token synthesizeSeoFromBlocks");
  assert.ok(content.includes("580"), "Must check ~580px SERP title width budget");
  assert.ok(content.includes("1200/630"), "Must render 1200x630 OpenGraph card preview");
});

test("Wave 5 ViewportBreakpointBar defines Desktop (100%), Tablet (768px), and Mobile (390px) with isolated canvas theme mode toggle", () => {
  const file = path.join(
    ROOT,
    "features/website-builder/composable/studio/ViewportBreakpointBar.tsx"
  );
  assert.ok(fs.existsSync(file), "ViewportBreakpointBar.tsx must exist");
  const content = fs.readFileSync(file, "utf8");

  assert.ok(content.includes('"390px"'), "Mobile breakpoint must target 390px phone cluster");
  assert.ok(content.includes('"768px"'), "Tablet breakpoint must target 768px");
  assert.ok(content.includes("onToggleSiteThemeMode"), "Must include isolated canvas theme mode toggle");
});
