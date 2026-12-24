"use client";

import React, { useId, useRef } from "react";
import {
  AlignCenter,
  AlignLeft,
  Image as ImageIcon,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from "lucide-react";

export type FeaturedBannerStyleId =
  | "signature-mesh"
  | "editorial-clean"
  | "split-showcase"
  | "minimal-frame"
  | "bold-gradient"
  | "warm-paper"
  | "photo-overlay";

export type FeaturedBannerBackgroundId =
  | "auto"
  | "brand-mesh"
  | "deep-obsidian"
  | "midnight-slate"
  | "crisp-white"
  | "warm-paper";

export type FeaturedBannerAlignment = "left" | "center";

export type FeaturedBannerIconId =
  | "none"
  | "sparkles"
  | "book"
  | "wrench"
  | "briefcase"
  | "home"
  | "health"
  | "trending"
  | "shield"
  | "globe";

export interface FeaturedBannerCustomization {
  styleId: FeaturedBannerStyleId;
  backgroundId: FeaturedBannerBackgroundId;
  alignment: FeaturedBannerAlignment;
  iconId: FeaturedBannerIconId;
  accentHex: string;
  eyebrow: string;
  headline: string;
  subtitle: string;
  footerText: string;
  logoDataUrl?: string;
  customImageDataUrl?: string;
}

export const FEATURED_BANNER_STYLES: Array<{
  id: FeaturedBannerStyleId;
  label: string;
  hint: string;
}> = [
  { id: "signature-mesh", label: "Signature Mesh", hint: "Editorial Glow" },
  { id: "editorial-clean", label: "Editorial Classic", hint: "Clean Publication" },
  { id: "split-showcase", label: "Split Showcase", hint: "SaaS & Agencies" },
  { id: "minimal-frame", label: "Minimal Frame", hint: "Executive Authority" },
  { id: "bold-gradient", label: "Bold Gradient", hint: "Default · Brand Hero" },
  { id: "warm-paper", label: "Warm Paper", hint: "Magazine & Lifestyle" },
  { id: "photo-overlay", label: "Photo Editorial", hint: "Custom Photo + Scrim" },
];

export const FEATURED_BANNER_BACKGROUNDS: Array<{
  id: FeaturedBannerBackgroundId;
  label: string;
  swatch: string;
}> = [
  { id: "auto", label: "Auto", swatch: "linear-gradient(135deg,#4F6BFF,#0F172A)" },
  { id: "brand-mesh", label: "Brand Mesh", swatch: "linear-gradient(135deg,#0B1221,#1E293B)" },
  { id: "deep-obsidian", label: "Obsidian", swatch: "#0D1117" },
  { id: "midnight-slate", label: "Midnight", swatch: "#131C2E" },
  { id: "crisp-white", label: "Crisp White", swatch: "#FFFFFF" },
  { id: "warm-paper", label: "Warm Paper", swatch: "#FAF7F2" },
];

export const FEATURED_BANNER_ICONS: Array<{
  id: FeaturedBannerIconId;
  label: string;
}> = [
  { id: "none", label: "No Icon" },
  { id: "book", label: "Guide / Editorial" },
  { id: "sparkles", label: "AI / Creative" },
  { id: "globe", label: "Web / SEO" },
  { id: "trending", label: "Growth / Analytics" },
  { id: "briefcase", label: "Business / B2B" },
  { id: "wrench", label: "Tool / How-To" },
  { id: "shield", label: "Security / Audit" },
  { id: "home", label: "Home / Local" },
  { id: "health", label: "Health / Care" },
];

export function DEFAULT_BANNER_CUSTOMIZATION(
  headline: string,
  accentHex = "#4F6BFF",
  extras?: Partial<FeaturedBannerCustomization>,
): FeaturedBannerCustomization {
  return {
    styleId: "bold-gradient",
    backgroundId: "auto",
    alignment: "center",
    iconId: "none",
    accentHex: normalizeHex(accentHex) || "#4F6BFF",
    eyebrow: "FEATURED GUIDE",
    headline: headline || "Article Title",
    subtitle: "",
    footerText: "",
    ...extras,
  };
}

function normalizeHex(hex?: string): string {
  const clean = (hex || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean;
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  return "#4F6BFF";
}

function mixHex(hex: string, targetHex: string, ratio: number): string {
  const a = normalizeHex(hex);
  const b = normalizeHex(targetHex);
  const r1 = parseInt(a.slice(1, 3), 16);
  const g1 = parseInt(a.slice(3, 5), 16);
  const b1 = parseInt(a.slice(5, 7), 16);
  const r2 = parseInt(b.slice(1, 3), 16);
  const g2 = parseInt(b.slice(3, 5), 16);
  const b2 = parseInt(b.slice(5, 7), 16);
  const r = Math.round(r1 + (r2 - r1) * ratio);
  const g = Math.round(g1 + (g2 - g1) * ratio);
  const bl = Math.round(b1 + (b2 - b1) * ratio);
  return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

const BANNER_DANGLING_WORDS_RE =
  /\b(?:and|or|but|the|a|an|your|our|their|my|its|this|that|these|those|which|who|for|with|to|of|in|on|at|by|from|into|via|as|is|are|was|were|be|can|will|should|must|increase|ensure|enhance|improve|verify|covering)\s*$/i;

/**
 * Formats a Featured Banner subtitle to end cleanly on a complete sentence or phrase
 * boundary — never slicing mid-clause like "...you can increase".
 */
export function formatBannerSubtitleComplete(raw: string, maxChars = 128): string {
  const clean = (raw || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= maxChars) return clean;

  const slice = clean.slice(0, maxChars);
  const lastSentenceEnd = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("! "),
    slice.lastIndexOf("? "),
  );
  if (lastSentenceEnd >= Math.floor(maxChars * 0.42)) {
    return slice.slice(0, lastSentenceEnd + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(" ");
  let out = (lastSpace > 24 ? slice.slice(0, lastSpace) : slice).trim();
  for (let pass = 0; pass < 4; pass++) {
    const next = out
      .replace(/[,;:\-—&…]+$/, "")
      .replace(BANNER_DANGLING_WORDS_RE, "")
      .replace(/[,;:\-—&…]+$/, "")
      .trim();
    if (next === out || next.length < 12) break;
    out = next;
  }
  return out;
}

function wrapSvgLines(text: string, maxChars: number, maxLines: number): string[] {
  const budget = Math.max(20, maxChars * maxLines);
  const prepared = formatBannerSubtitleComplete(text, budget);
  const words = prepared.split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (line && `${line} ${word}`.length > maxChars) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

/**
 * Pure vector icon paths (24x24 viewBox) so icons render identically in the live
 * preview AND in the exported 1200x630 PNG canvas.
 */
function SvgNicheIcon({
  iconId,
  x,
  y,
  size,
  stroke,
}: {
  iconId: FeaturedBannerIconId;
  x: number;
  y: number;
  size: number;
  stroke: string;
}) {
  if (iconId === "none") return null;
  const scale = size / 24;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      fill="none"
      stroke={stroke}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconId === "book" && (
        <>
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </>
      )}
      {iconId === "sparkles" && (
        <>
          <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
          <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
        </>
      )}
      {iconId === "globe" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8" />
          <path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </>
      )}
      {iconId === "trending" && (
        <>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </>
      )}
      {iconId === "briefcase" && (
        <>
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
          <path d="M2 12h20" />
        </>
      )}
      {iconId === "wrench" && (
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      )}
      {iconId === "shield" && (
        <>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M9 12l2 2 4-4" />
        </>
      )}
      {iconId === "home" && (
        <>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
          <path d="M9 21v-6h6v6" />
        </>
      )}
      {iconId === "health" && (
        <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7 7-7z" />
      )}
    </g>
  );
}

/**
 * Unified 1200x630 Vector Featured Banner Renderer.
 * Enforces the 2026 Open Graph / Google Discover 1200x630 (1.91:1) standard
 * with a central safe zone and pixel-identical PNG export via `svgRef`.
 */
export function FeaturedBannerPreviewCanvas({
  config,
  brandName,
  altText,
  svgRef,
}: {
  config: FeaturedBannerCustomization;
  brandName?: string;
  altText?: string;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}) {
  const uid = useId().replace(/:/g, "");
  const accent = normalizeHex(config.accentHex);
  const accentLight = mixHex(accent, "#FFFFFF", 0.32);
  const accentDeep = mixHex(accent, "#090D16", 0.62);
  const accentMidDark = mixHex(accent, "#0B1120", 0.42);

  const isCentered = config.alignment === "center";
  const isPhoto =
    config.styleId === "photo-overlay" && Boolean(config.customImageDataUrl);

  // Resolve effective surface (light vs dark)
  const resolvedBg: FeaturedBannerBackgroundId =
    config.backgroundId !== "auto"
      ? config.backgroundId
      : config.styleId === "editorial-clean"
        ? "crisp-white"
        : config.styleId === "warm-paper"
          ? "warm-paper"
          : config.styleId === "minimal-frame"
            ? "deep-obsidian"
            : "brand-mesh";

  const isBoldGradient = config.styleId === "bold-gradient" && config.backgroundId === "auto";
  const isLight =
    !isPhoto &&
    !isBoldGradient &&
    (resolvedBg === "crisp-white" || resolvedBg === "warm-paper");

  const hasRightSpotlight =
    !isCentered &&
    (config.styleId === "signature-mesh" || config.styleId === "split-showcase");

  const titleColor = isLight ? "#0F172A" : "#F8FAFC";
  const subColor = isLight ? "#475569" : "#CBD5E1";
  const mutedColor = isLight ? "#64748B" : "#94A3B8";
  const eyebrowTextColor = isBoldGradient
    ? "#FFFFFF"
    : isLight
      ? accentDeep
      : "#E2E8F0";

  const maxHeadlineChars = isCentered ? 32 : hasRightSpotlight ? 28 : 36;
  const maxSubChars = isCentered ? 56 : hasRightSpotlight ? 50 : 64;
  const headlineLines = wrapSvgLines(config.headline || "Untitled Article", maxHeadlineChars, 3);
  const subLines = wrapSvgLines(config.subtitle || "", maxSubChars, 2);
  const headlineFontSize = headlineLines.length >= 3 ? 46 : 52;
  const headlineLineHeight = headlineLines.length >= 3 ? 58 : 66;

  const eyebrowLabel = (config.eyebrow || "").trim().toUpperCase().slice(0, 32);
  const showEyebrowIcon = config.iconId !== "none";
  const pillTextWidth = eyebrowLabel.length * 10.5;
  const pillWidth = Math.min(
    460,
    Math.max(140, pillTextWidth + (showEyebrowIcon ? 74 : 46)),
  );
  const textX = isCentered ? 600 : 88;
  const textAnchor = isCentered ? "middle" : "start";
  const pillX = isCentered ? 600 - pillWidth / 2 : 88;
  const hasLogo = Boolean(config.logoDataUrl);
  const eyebrowY = isCentered && hasLogo ? 124 : 78;
  const headlineStartY =
    eyebrowY + (eyebrowLabel || showEyebrowIcon ? 104 : 52);
  const subStartY =
    headlineStartY + headlineLines.length * headlineLineHeight + 22;

  const footerLabel =
    (config.footerText || "").trim() ||
    (brandName ? `${brandName} · Complete Guide` : "Structured Editorial Visual · 1200×630");

  // Surface gradient colors — "brand-mesh" dynamically tints the editorial canvas with the site's true brand color
  const brandMeshStart = mixHex(accent, "#070B14", 0.64);
  const brandMeshMid = mixHex(accent, "#0B1120", 0.46);
  const brandMeshEnd = mixHex(accent, "#060911", 0.78);
  const bgStops = isBoldGradient
    ? [accent, accentMidDark, accentDeep]
    : resolvedBg === "crisp-white"
      ? ["#FFFFFF", "#F8FAFC", "#F1F5F9"]
      : resolvedBg === "warm-paper"
        ? ["#FAF7F2", "#F5EFE6", "#EFE7DA"]
        : resolvedBg === "deep-obsidian"
          ? ["#0B0E14", "#121722", "#090C11"]
          : resolvedBg === "midnight-slate"
            ? ["#0F172A", "#1E293B", "#0F172A"]
            : [brandMeshStart, brandMeshMid, brandMeshEnd];

  return (
    <div
      data-testid="featured-banner-clean-canvas"
      className="relative w-full overflow-hidden rounded-xl border border-slate-200/80 bg-[#0B1224] shadow-sm dark:border-white/[0.08]"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 1200 630"
        width="1200"
        height="630"
        role="img"
        aria-label={altText || config.headline}
        className="block h-auto w-full"
      >
        <defs>
          <linearGradient id={`bg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={bgStops[0]} />
            <stop offset="55%" stopColor={bgStops[1]} />
            <stop offset="100%" stopColor={bgStops[2]} />
          </linearGradient>

          <radialGradient id={`orb1-${uid}`} cx="85%" cy="16%" r="54%">
            <stop
              offset="0%"
              stopColor={isBoldGradient ? "#FFFFFF" : accent}
              stopOpacity={isLight ? "0.14" : isBoldGradient ? "0.22" : "0.44"}
            />
            <stop
              offset="100%"
              stopColor={isBoldGradient ? "#FFFFFF" : accent}
              stopOpacity="0"
            />
          </radialGradient>

          <radialGradient id={`orb2-${uid}`} cx="14%" cy="90%" r="46%">
            <stop
              offset="0%"
              stopColor={accentLight}
              stopOpacity={isLight ? "0.1" : "0.24"}
            />
            <stop offset="100%" stopColor={accentLight} stopOpacity="0" />
          </radialGradient>

          <linearGradient
            id={`scrim-${uid}`}
            x1={isCentered ? "0%" : "0%"}
            y1={isCentered ? "0%" : "0%"}
            x2={isCentered ? "0%" : "100%"}
            y2={isCentered ? "100%" : "0%"}
          >
            <stop offset="0%" stopColor="#070B14" stopOpacity={isCentered ? "0.62" : "0.88"} />
            <stop offset="58%" stopColor="#070B14" stopOpacity={isCentered ? "0.78" : "0.68"} />
            <stop offset="100%" stopColor="#070B14" stopOpacity={isCentered ? "0.88" : "0.38"} />
          </linearGradient>

          <linearGradient id={`splitPanel-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={accent} stopOpacity={isLight ? "0.16" : "0.34"} />
            <stop offset="100%" stopColor={accentDeep} stopOpacity={isLight ? "0.08" : "0.72"} />
          </linearGradient>

          <pattern id={`grid-${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke={isLight ? "#0F172A" : "#FFFFFF"}
              strokeOpacity={isLight ? "0.045" : "0.045"}
              strokeWidth="1"
            />
          </pattern>

          <pattern id={`dots-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <circle
              cx="2"
              cy="2"
              r="1.15"
              fill={isLight ? "#0F172A" : "#FFFFFF"}
              fillOpacity={isLight ? "0.08" : "0.07"}
            />
          </pattern>

          <clipPath id={`canvasClip-${uid}`}>
            <rect width="1200" height="630" rx="18" />
          </clipPath>
        </defs>

        <g clipPath={`url(#canvasClip-${uid})`}>
          {/* Base Surface */}
          <rect width="1200" height="630" fill={`url(#bg-${uid})`} />

          {/* Optional Photo Backdrop */}
          {isPhoto && config.customImageDataUrl ? (
            <>
              <image
                href={config.customImageDataUrl}
                x="0"
                y="0"
                width="1200"
                height="630"
                preserveAspectRatio="xMidYMid slice"
              />
              <rect width="1200" height="630" fill={`url(#scrim-${uid})`} />
            </>
          ) : null}

          {/* Template Texture & Ambient Orbs */}
          {!isPhoto && (
            <>
              {config.styleId === "warm-paper" ? (
                <rect width="1200" height="630" fill={`url(#dots-${uid})`} />
              ) : (
                <rect width="1200" height="630" fill={`url(#grid-${uid})`} />
              )}
              <rect width="1200" height="630" fill={`url(#orb1-${uid})`} />
              <rect width="1200" height="630" fill={`url(#orb2-${uid})`} />
            </>
          )}

          {/* Template-specific structural framing */}
          {config.styleId === "signature-mesh" && !isCentered && (
            <rect x="60" y="64" width="6" height="502" rx="3" fill={accent} />
          )}

          {config.styleId === "signature-mesh" && isCentered && (
            <rect x="540" y="42" width="120" height="5" rx="2.5" fill={accent} />
          )}

          {config.styleId === "editorial-clean" && (
            <>
              <rect x="0" y="0" width="1200" height="8" fill={accent} />
              <rect
                x="32"
                y="32"
                width="1136"
                height="566"
                rx="12"
                fill="none"
                stroke={isLight ? "#CBD5E1" : "#FFFFFF"}
                strokeOpacity={isLight ? "0.7" : "0.12"}
                strokeWidth="1.5"
              />
            </>
          )}

          {config.styleId === "warm-paper" && (
            <>
              <rect x="60" y="52" width="1080" height="2" fill={accent} fillOpacity="0.45" />
              <rect x="60" y="578" width="1080" height="2" fill={accent} fillOpacity="0.45" />
            </>
          )}

          {config.styleId === "minimal-frame" && (
            <>
              <rect
                x="44"
                y="44"
                width="1112"
                height="542"
                rx="16"
                fill="none"
                stroke={accent}
                strokeOpacity="0.42"
                strokeWidth="1.5"
              />
              {/* Precision corner marks */}
              <path
                d="M 44 82 L 44 44 L 82 44 M 1118 44 L 1156 44 L 1156 82 M 44 548 L 44 586 L 82 586 M 1118 586 L 1156 586 L 1156 548"
                fill="none"
                stroke={accent}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </>
          )}

          {config.styleId === "split-showcase" && !isCentered && (
            <>
              <rect
                x="844"
                y="0"
                width="356"
                height="630"
                fill={`url(#splitPanel-${uid})`}
              />
              <line
                x1="844"
                y1="0"
                x2="844"
                y2="630"
                stroke={accent}
                strokeOpacity="0.45"
                strokeWidth="2"
              />
              <circle
                cx="1022"
                cy="315"
                r="116"
                fill={accent}
                fillOpacity="0.16"
                stroke={accent}
                strokeOpacity="0.5"
                strokeWidth="2"
              />
              <circle
                cx="1022"
                cy="315"
                r="74"
                fill={accent}
                fillOpacity="0.26"
                stroke={accentLight}
                strokeOpacity="0.7"
                strokeWidth="2"
              />
              {config.iconId !== "none" ? (
                <SvgNicheIcon
                  iconId={config.iconId}
                  x={990}
                  y={283}
                  size={64}
                  stroke={isLight ? accentDeep : "#FFFFFF"}
                />
              ) : (
                <path
                  d="M998 315 L1015 332 L1050 296"
                  fill="none"
                  stroke={isLight ? accentDeep : "#FFFFFF"}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </>
          )}

          {config.styleId === "signature-mesh" && !isCentered && (
            <>
              <rect
                x="892"
                y="144"
                width="244"
                height="340"
                rx="24"
                fill={isLight ? "#0F172A" : "#FFFFFF"}
                fillOpacity={isLight ? "0.04" : "0.045"}
                stroke={isLight ? "#0F172A" : "#FFFFFF"}
                strokeOpacity={isLight ? "0.1" : "0.14"}
                strokeWidth="1.5"
              />
              <circle
                cx="1014"
                cy="242"
                r="54"
                fill={accent}
                fillOpacity="0.24"
                stroke={accent}
                strokeWidth="2.5"
              />
              {config.iconId !== "none" ? (
                <SvgNicheIcon
                  iconId={config.iconId}
                  x={988}
                  y={216}
                  size={52}
                  stroke={isLight ? accentDeep : "#F8FAFC"}
                />
              ) : (
                <path
                  d="M994 242 L1009 257 L1038 225"
                  fill="none"
                  stroke={isLight ? accentDeep : "#F8FAFC"}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              <rect x="940" y="330" width="148" height="12" rx="6" fill={mutedColor} fillOpacity="0.34" />
              <rect x="940" y="358" width="116" height="12" rx="6" fill={mutedColor} fillOpacity="0.24" />
              <rect x="940" y="386" width="134" height="12" rx="6" fill={accent} fillOpacity="0.68" />
            </>
          )}

          {config.styleId === "bold-gradient" && (
            <>
              <circle cx="1080" cy="110" r="220" fill="#FFFFFF" fillOpacity="0.07" />
              <circle cx="110" cy="560" r="180" fill="#FFFFFF" fillOpacity="0.06" />
            </>
          )}

          {/* Brand Logo Slot — tightly fitted contrast pill with crisp transparent logo scaling */}
          {hasLogo && config.logoDataUrl ? (
            isCentered ? (
              <g>
                <rect
                  x="496"
                  y="44"
                  width="208"
                  height="64"
                  rx="32"
                  fill={isLight ? "#0F172A" : "#FFFFFF"}
                  fillOpacity={isLight ? "0.06" : "0.94"}
                  stroke={isLight ? "#0F172A" : "#FFFFFF"}
                  strokeOpacity={isLight ? "0.14" : "0.4"}
                  strokeWidth="1.25"
                />
                <image
                  href={config.logoDataUrl}
                  crossOrigin="anonymous"
                  x="514"
                  y="54"
                  width="172"
                  height="44"
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            ) : (
              <g>
                <rect
                  x="936"
                  y="46"
                  width="216"
                  height="64"
                  rx="16"
                  fill={isLight ? "#0F172A" : "#FFFFFF"}
                  fillOpacity={isLight ? "0.06" : "0.94"}
                  stroke={isLight ? "#0F172A" : "#FFFFFF"}
                  strokeOpacity={isLight ? "0.14" : "0.4"}
                  strokeWidth="1.25"
                />
                <image
                  href={config.logoDataUrl}
                  crossOrigin="anonymous"
                  x="952"
                  y="56"
                  width="184"
                  height="44"
                  preserveAspectRatio="xMidYMid meet"
                />
              </g>
            )
          ) : null}

          {/* Eyebrow Pill + Optional Inline Icon */}
          {(eyebrowLabel || showEyebrowIcon) && (
            <g>
              <rect
                x={pillX}
                y={eyebrowY}
                width={pillWidth}
                height="40"
                rx="20"
                fill={isBoldGradient ? "#FFFFFF" : accent}
                fillOpacity={isBoldGradient ? "0.18" : isLight ? "0.14" : "0.22"}
                stroke={isBoldGradient ? "#FFFFFF" : accent}
                strokeOpacity={isBoldGradient ? "0.42" : "0.58"}
                strokeWidth="1.25"
              />
              {showEyebrowIcon && (
                <SvgNicheIcon
                  iconId={config.iconId}
                  x={pillX + 16}
                  y={eyebrowY + 10}
                  size={20}
                  stroke={eyebrowTextColor}
                />
              )}
              {eyebrowLabel && (
                <text
                  x={showEyebrowIcon ? pillX + 46 : pillX + pillWidth / 2}
                  y={eyebrowY + 25}
                  textAnchor={showEyebrowIcon ? "start" : "middle"}
                  fill={eyebrowTextColor}
                  fontSize="15"
                  fontWeight="700"
                  letterSpacing="1.6"
                  fontFamily="system-ui, -apple-system, Segoe UI, sans-serif"
                >
                  {eyebrowLabel}
                </text>
              )}
            </g>
          )}

          {/* Main Headline */}
          {headlineLines.map((line, i) => (
            <text
              key={`h-${i}`}
              x={textX}
              y={headlineStartY + i * headlineLineHeight}
              textAnchor={textAnchor}
              fill={titleColor}
              fontSize={headlineFontSize}
              fontWeight="800"
              letterSpacing="-0.6"
              fontFamily="system-ui, -apple-system, Segoe UI, sans-serif"
            >
              {line}
            </text>
          ))}

          {/* Subheadline */}
          {subLines.map((line, i) => (
            <text
              key={`s-${i}`}
              x={textX}
              y={subStartY + i * 32}
              textAnchor={textAnchor}
              fill={subColor}
              fontSize="22"
              fontWeight="400"
              fontFamily="system-ui, -apple-system, Segoe UI, sans-serif"
            >
              {line}
            </text>
          ))}

          {/* Bottom Brand Signature & Accent Rule */}
          <rect
            x={isCentered ? 560 : 88}
            y="518"
            width="80"
            height="4"
            rx="2"
            fill={isBoldGradient ? "#FFFFFF" : accent}
            fillOpacity={isBoldGradient ? "0.7" : "0.95"}
          />
          <text
            x={textX}
            y="556"
            textAnchor={textAnchor}
            fill={isBoldGradient ? "#E2E8F0" : mutedColor}
            fontSize="18"
            fontWeight="600"
            fontFamily="system-ui, -apple-system, Segoe UI, sans-serif"
          >
            {footerLabel.slice(0, 68)}
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Full-Featured Multi-Niche Featured Image Studio Customizer.
 */
export function FeaturedBannerCustomizer({
  value,
  onChange,
  onReset,
  brandSwatches = ["#4F6BFF", "#0EA5E9", "#10B981", "#F59E0B", "#E11D48", "#8B5CF6"],
  onClose,
}: {
  value: FeaturedBannerCustomization;
  onChange: (next: FeaturedBannerCustomization) => void;
  onReset?: () => void;
  brandSwatches?: string[];
  onClose?: () => void;
}) {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({
          ...value,
          styleId: "photo-overlay",
          customImageDataUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({
          ...value,
          logoDataUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const uniqueSwatches = Array.from(
    new Set(
      [
        ...brandSwatches,
        "#4F6BFF",
        "#0EA5E9",
        "#10B981",
        "#F59E0B",
        "#E11D48",
        "#8B5CF6",
      ]
        .filter(Boolean)
        .map((hex) => normalizeHex(hex).toUpperCase()),
    ),
  ).slice(0, 7);

  return (
    <div
      data-testid="featured-banner-customizer"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#141821]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-[#4F6BFF]" />
          <span className="text-xs font-semibold text-slate-900 dark:text-white">
            Featured Image Studio · 1200×630 OG Standard
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
            >
              <RotateCcw size={12} />
              Reset Default
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close banner customizer"
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
        {/* 1. Template Selector */}
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Template Framework
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {FEATURED_BANNER_STYLES.map((style) => {
              const active = value.styleId === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onChange({ ...value, styleId: style.id })}
                  className={`rounded-lg border px-2.5 py-2 text-left transition ${
                    active
                      ? "border-[#4F6BFF] bg-[#4F6BFF]/12 text-slate-900 ring-1 ring-[#4F6BFF]/40 dark:text-white"
                      : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#0F131B] dark:text-slate-300 dark:hover:border-white/20"
                  }`}
                >
                  <span className="block truncate text-[11px] font-semibold">
                    {style.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {style.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Background Surface + Alignment */}
        <div>
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Background Surface
          </span>
          <div className="flex flex-wrap gap-1.5">
            {FEATURED_BANNER_BACKGROUNDS.map((bg) => {
              const active = value.backgroundId === bg.id;
              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => onChange({ ...value, backgroundId: bg.id })}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                    active
                      ? "border-[#4F6BFF] bg-[#4F6BFF]/12 text-slate-900 dark:text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-white/10 dark:bg-[#0F131B] dark:text-slate-300"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/15 dark:border-white/25"
                    style={{ background: bg.swatch }}
                  />
                  <span>{bg.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Alignment + Brand Accent + Custom Hex */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Alignment
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-white/10 dark:bg-[#0F131B]">
              <button
                type="button"
                onClick={() => onChange({ ...value, alignment: "left" })}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  value.alignment === "left"
                    ? "bg-[#4F6BFF] text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                <AlignLeft size={13} />
                Left
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...value, alignment: "center" })}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  value.alignment === "center"
                    ? "bg-[#4F6BFF] text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                <AlignCenter size={13} />
                Center
              </button>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Brand Accent ({normalizeHex(value.accentHex).toUpperCase()})
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {uniqueSwatches.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  title={hex}
                  onClick={() => onChange({ ...value, accentHex: hex })}
                  className={`h-6 w-6 rounded-md border transition ${
                    normalizeHex(value.accentHex).toUpperCase() === hex
                      ? "scale-105 ring-2 ring-[#4F6BFF] ring-offset-1 dark:ring-offset-[#141821]"
                      : "border-slate-300/60 dark:border-white/20"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
              <label
                title="Pick custom brand color"
                className="relative inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-slate-300/70 bg-slate-50 px-1.5 text-[10px] font-semibold text-slate-600 hover:border-[#4F6BFF] dark:border-white/20 dark:bg-[#0F131B] dark:text-slate-300"
              >
                <span>Custom</span>
                <input
                  type="color"
                  value={normalizeHex(value.accentHex)}
                  onChange={(e) => onChange({ ...value, accentHex: e.target.value })}
                  className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>
          </div>
        </div>

        {/* 4. Headline & Eyebrow */}
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Banner Headline
          </label>
          <input
            type="text"
            value={value.headline}
            onChange={(e) => onChange({ ...value, headline: e.target.value })}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#4F6BFF] focus:outline-none dark:border-white/10 dark:bg-[#0F131B] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Eyebrow Label
          </label>
          <input
            type="text"
            value={value.eyebrow}
            onChange={(e) => onChange({ ...value, eyebrow: e.target.value })}
            placeholder="e.g. STEP-BY-STEP TUTORIAL"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#4F6BFF] focus:outline-none dark:border-white/10 dark:bg-[#0F131B] dark:text-white"
          />
        </div>

        {/* 5. Subtitle & Footer Brand Line */}
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Subtitle / Deck Copy
          </label>
          <input
            type="text"
            value={value.subtitle}
            onChange={(e) => onChange({ ...value, subtitle: e.target.value })}
            placeholder="Short 1-2 line summary under the headline"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#4F6BFF] focus:outline-none dark:border-white/10 dark:bg-[#0F131B] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Brand Footer Line
          </label>
          <input
            type="text"
            value={value.footerText}
            onChange={(e) => onChange({ ...value, footerText: e.target.value })}
            placeholder="e.g. doitwithai.tools · Complete Guide"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#4F6BFF] focus:outline-none dark:border-white/10 dark:bg-[#0F131B] dark:text-white"
          />
        </div>

        {/* 6. Niche Icon + Logo Upload + Background Photo Upload */}
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Niche Icon Badge
          </label>
          <select
            value={value.iconId}
            onChange={(e) =>
              onChange({
                ...value,
                iconId: e.target.value as FeaturedBannerIconId,
              })
            }
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#4F6BFF] focus:outline-none dark:border-white/10 dark:bg-[#0F131B] dark:text-slate-200"
          >
            {FEATURED_BANNER_ICONS.map((ic) => (
              <option key={ic.id} value={ic.id}>
                {ic.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          {/* Brand Logo Upload */}
          <div>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              >
                <Upload size={13} />
                <span>{value.logoDataUrl ? "Change Logo" : "Add Logo"}</span>
              </button>
              {value.logoDataUrl && (
                <button
                  type="button"
                  title="Remove logo"
                  onClick={() => onChange({ ...value, logoDataUrl: undefined })}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-rose-500/10 hover:text-rose-500 dark:border-white/10 dark:text-slate-400"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Background Photo Upload */}
          <div>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              >
                <ImageIcon size={13} />
                <span>{value.customImageDataUrl ? "Change Photo" : "Upload Photo"}</span>
              </button>
              {value.customImageDataUrl && (
                <button
                  type="button"
                  title="Remove background photo"
                  onClick={() =>
                    onChange({
                      ...value,
                      customImageDataUrl: undefined,
                      styleId:
                        value.styleId === "photo-overlay"
                          ? "signature-mesh"
                          : value.styleId,
                    })
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-rose-500/10 hover:text-rose-500 dark:border-white/10 dark:text-slate-400"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
