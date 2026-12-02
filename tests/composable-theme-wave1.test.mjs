import test from "node:test";
import assert from "node:assert/strict";

// Self-contained WCAG AA verification for all 5 Wave 1 presets
function parseHex(hex) {
  const clean = hex.trim().replace(/^#/, "");
  return {
    r: Number.parseInt(clean.slice(0, 2), 16),
    g: Number.parseInt(clean.slice(2, 4), 16),
    b: Number.parseInt(clean.slice(4, 6), 16),
  };
}
function lin(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function lum(hex) {
  const { r, g, b } = parseHex(hex);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function ratio(fg, bg) {
  const l1 = lum(fg);
  const l2 = lum(bg);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sourcePath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../features/website-builder/composable/theme/theme-surface-contrast-v4.ts",
);

test("Wave 1 theme presets exist and every Light & Dark palette passes WCAG AA (>= 4.5:1)", () => {
  const src = fs.readFileSync(sourcePath, "utf8");
  const presetBlocks = [...src.matchAll(/"([a-z-]+)":\s*\{[\s\S]*?light:\s*\{([\s\S]*?)\},\s*dark:\s*\{([\s\S]*?)\}/g)];
  assert.equal(presetBlocks.length, 5, "Expected 5 curated Light/Dark theme presets");

  const extractPalette = (block) => {
    const out = {};
    for (const m of block.matchAll(/(\w+):\s*"(#[0-9A-Fa-f]{6})"/g)) {
      out[m[1]] = m[2];
    }
    return out;
  };

  for (const [, presetId, lightBlock, darkBlock] of presetBlocks) {
    for (const [mode, block] of [["light", lightBlock], ["dark", darkBlock]]) {
      const p = extractPalette(block);
      const checks = [
        ["text/bg", p.text, p.bg],
        ["text/card", p.text, p.card],
        ["textMuted/bg", p.textMuted, p.bg],
        ["textMuted/surfaceAlt", p.textMuted, p.surfaceAlt],
        ["textSubtle/bg", p.textSubtle, p.bg],
        ["textSubtle/card", p.textSubtle, p.card],
        ["accentFg/accent", p.accentFg, p.accent],
        ["accentText/bg", p.accentText, p.bg],
        ["accentText/card", p.accentText, p.card],
      ];
      for (const [pair, fg, bg] of checks) {
        const r = ratio(fg, bg);
        assert.ok(
          r >= 4.5,
          `WCAG AA failure in ${presetId} (${mode}) ${pair}: ${fg} on ${bg} = ${r}:1 (need >= 4.5:1)`,
        );
      }
    }
  }
});
