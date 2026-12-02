/**
 * Pure WCAG 2.1/2.2 Relative Luminance & Contrast Ratio calculator.
 * Used at build/test time and inside the Studio Theme Inspector to guarantee
 * every Light & Dark surface/text pairing clears WCAG AA (>= 4.5:1 body, >= 3.0:1 UI).
 */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function parseHexColor(hex: string): RgbColor {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => `${c}${c}`)
          .join("")
      : clean;
  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  };
}

function linearizeChannel(channel255: number): number {
  const srgb = channel255 / 255;
  return srgb <= 0.03928
    ? srgb / 12.92
    : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = parseHexColor(hex);
  return (
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b)
  );
}

export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export interface ContrastAuditIssue {
  presetId: string;
  mode: "light" | "dark";
  pairName: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
}

export function meetsWcagAA(
  foregroundHex: string,
  backgroundHex: string,
  level: "normal-text" | "large-text-or-ui" = "normal-text",
): boolean {
  const required = level === "normal-text" ? 4.5 : 3.0;
  return getContrastRatio(foregroundHex, backgroundHex) >= required;
}

export const contrastRatioHex = getContrastRatio;
