import { load, type CheerioAPI } from "cheerio";
import type {
  BrandColorSource,
  BrandColorToken,
  BrandVisualIdentity,
} from "./brand-profile-v2";
import { safePublicFetch } from "./security-guard.server";

const NEUTRAL_DEFAULT_PRIMARY = "#5271FF";

// Known CMS / Gutenberg / Elementor / cookie-widget preset variables that must NOT win
// when they appear only inside generic framework boilerplate.
const WP_BOILERPLATE_VAR_RE =
  /--(?:wp--preset|bs-|tw-|chakra-|mui-|cookie|onetrust|cmplz|cky-|osano)/i;

const SKIP_STYLESHEET_URL_RE =
  /\/(?:wp-includes\/css\/dist\/block-library|wp-content\/plugins\/(?:cookie|complianz|elementor\/assets\/lib|woocommerce\/assets\/css\/woocommerce-smallscreen|jetpack|yoast|rank-math|contact-form-7|optinmonster|hellobar)|fontawesome|font-awesome|bootstrap(?:\.min)?\.css|tailwind(?:\.min)?\.css|normalize|animate(?:\.min)?\.css)/i;

const SKIP_STYLESHEET_HOST_RE =
  /(?:fonts\.googleapis\.com|use\.typekit\.net|cdnjs\.cloudflare\.com|unpkg\.com|jsdelivr\.net|bootstrapcdn\.com|cookiebot\.com|onetrust\.com|cookielaw\.org|hubspot\.com|intercomcdn\.com|optinmonster\.com|hellobar\.com)/i;

// Third-party promo / announcement / cookie / social containers whose colors should NOT hijack
// a website's core brand palette (e.g. a top "Found on Bing? [LET'S TALK]" blue promo button).
const PROMO_OR_WIDGET_CONTAINER_RE =
  /\b(?:announcement|promo[-_]?bar|promo[-_]?banner|top[-_]?bar|topbar|hello[-_]?bar|notice[-_]?bar|alert[-_]?bar|cookie|consent|onetrust|cmplz|gdpr|optin|popup|modal|toast|social[-_]?share|share[-_]?buttons?)\b/i;

const THIRD_PARTY_PROMO_TEXT_RE =
  /\b(?:found on bing|bing ads|google ads promo|accept all|decline all|uses cookies|cookie settings|sign in with google|continue with facebook)\b/i;

// Known third-party social/platform icon hexes — down-weighted when they only appear
// on social icons or single promo bars rather than real site-wide theme CSS.
const THIRD_PARTY_PLATFORM_HEXES = new Set([
  "#1D9BF0", // X / Twitter
  "#1DA1F2", // Twitter legacy
  "#0A66C2", // LinkedIn
  "#0077B5", // LinkedIn legacy
  "#1877F2", // Facebook
  "#4267B2", // Facebook legacy
  "#25D366", // WhatsApp
  "#FF0000", // YouTube
  "#E60023", // Pinterest
  "#4285F4", // Google blue
  "#4387F4", // Google/Bing promo button blue
]);

export interface BrandPaletteCandidateSignal {
  hex: string;
  score: number;
  sources: BrandColorSource[];
  variableName?: string;
  cssRuleHits: number;
  pageHits: number;
  isPromoOnly: boolean;
  evidenceSamples: string[];
}

export interface RoleBasedBrandPaletteResult extends BrandVisualIdentity {
  candidateSignals: BrandPaletteCandidateSignal[];
}

export function normalizeHexColor(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const hexMatch = trimmed.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    const body = hexMatch[1]!;
    const full =
      body.length === 3
        ? body
            .split("")
            .map((c) => c + c)
            .join("")
        : body;
    return `#${full.toUpperCase()}`;
  }
  const rgbMatch = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i,
  );
  if (rgbMatch) {
    const r = Math.min(255, Number.parseInt(rgbMatch[1]!, 10));
    const g = Math.min(255, Number.parseInt(rgbMatch[2]!, 10));
    const b = Math.min(255, Number.parseInt(rgbMatch[3]!, 10));
    const alphaRaw = rgbMatch[4];
    if (alphaRaw !== undefined) {
      const a = alphaRaw.endsWith("%")
        ? Number.parseFloat(alphaRaw) / 100
        : Number.parseFloat(alphaRaw);
      if (Number.isFinite(a) && a < 0.45) return null;
    }
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  }
  const hslMatch = trimmed.match(
    /^hsla?\(\s*([0-9.]+)(?:deg)?\s*[,\s]\s*([0-9.]+)%\s*[,\s]\s*([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i,
  );
  if (hslMatch) {
    const alphaRaw = hslMatch[4];
    if (alphaRaw !== undefined) {
      const a = alphaRaw.endsWith("%")
        ? Number.parseFloat(alphaRaw) / 100
        : Number.parseFloat(alphaRaw);
      if (Number.isFinite(a) && a < 0.45) return null;
    }
    const h = (((Number.parseFloat(hslMatch[1]!) % 360) + 360) % 360) / 360;
    const s = Math.max(0, Math.min(1, Number.parseFloat(hslMatch[2]!) / 100));
    const l = Math.max(0, Math.min(1, Number.parseFloat(hslMatch[3]!) / 100));
    return hslToHex(h, s, l);
  }
  return null;
}

function hslToHex(h: number, s: number, l: number): string {
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  let r: number;
  let g: number;
  let b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return `#${[r, g, b]
    .map((v) => Math.round(v * 255).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  const norm = normalizeHexColor(hex);
  if (!norm) return null;
  const r = parseInt(norm.slice(1, 3), 16) / 255;
  const g = parseInt(norm.slice(3, 5), 16) / 255;
  const b = parseInt(norm.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: h / 6, s, l };
}

function relativeLuminance(hex: string): number {
  const norm = normalizeHexColor(hex) || "#000000";
  const toLin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const r = toLin(parseInt(norm.slice(1, 3), 16));
  const g = toLin(parseInt(norm.slice(3, 5), 16));
  const b = toLin(parseInt(norm.slice(5, 7), 16));
  return 0.2126 * r + 0.7152 * g + 0.7152 * 0 + 0.0722 * b;
}

export function computeWcagContrast(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

function isVibrantAccentCandidate(hex: string): boolean {
  const hsl = hexToHsl(hex);
  if (!hsl) return false;
  return hsl.s >= 0.26 && hsl.l >= 0.14 && hsl.l <= 0.80;
}

function hueDistance(hexA: string, hexB: string): number {
  const a = hexToHsl(hexA);
  const b = hexToHsl(hexB);
  if (!a || !b) return 1;
  const diff = Math.abs(a.h - b.h);
  return Math.min(diff, 1 - diff);
}

function isSameHueFamily(hexA: string, hexB: string): boolean {
  const a = hexToHsl(hexA);
  const b = hexToHsl(hexB);
  if (!a || !b) return false;
  return hueDistance(hexA, hexB) <= 0.038 && Math.abs(a.s - b.s) <= 0.35 && Math.abs(a.l - b.l) <= 0.28;
}

interface ColorVote {
  hex: string;
  score: number;
  sources: Set<BrandColorSource>;
  variableName?: string;
  pageHits: number;
  cssRuleHits: number;
  nonPromoScore: number;
  evidenceSamples: Set<string>;
}

/**
 * Resolves a CSS color token that may be a hex, rgb/hsl, linear-gradient, or var(--name, fallback).
 */
function resolveCssColorExpression(
  rawExpr: string | undefined | null,
  cssVarMap: Map<string, string>,
  depth = 0,
): string | null {
  if (!rawExpr || depth > 3) return null;
  const trimmed = rawExpr.replace(/!important/gi, "").trim();

  // Direct color literal
  const direct = normalizeHexColor(trimmed);
  if (direct) return direct;

  // var(--foo) or var(--foo, #bar)
  const varMatch = trimmed.match(/var\(\s*(--[a-z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)/i);
  if (varMatch) {
    const varName = varMatch[1]!.toLowerCase();
    const mapped = cssVarMap.get(varName);
    if (mapped) {
      const resolved = resolveCssColorExpression(mapped, cssVarMap, depth + 1);
      if (resolved) return resolved;
    }
    if (varMatch[2]) {
      const fallback = resolveCssColorExpression(varMatch[2], cssVarMap, depth + 1);
      if (fallback) return fallback;
    }
  }

  // First vibrant color inside a shorthand or gradient (e.g. `linear-gradient(90deg, #F16334, #EC622F)` or `#F16334 url(...)`)
  const literalTokens = trimmed.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\([^)]+\)|hsla?\([^)]+\)/gi);
  if (literalTokens) {
    for (const tok of literalTokens) {
      const norm = normalizeHexColor(tok);
      if (norm && isVibrantAccentCandidate(norm)) return norm;
    }
    return normalizeHexColor(literalTokens[0]);
  }
  return null;
}

function stripBoilerplateCss(cssText: string): string {
  return cssText
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/--wp--preset--color--[\w-]+\s*:[^;{}]+;?/gi, " ")
    .replace(/--wp--preset--gradient--[\w-]+\s*:[^;{}]+;?/gi, " ")
    .replace(/\.has-[a-z0-9-]+-(?:background-)?color\s*\{[^{}]*\}/gi, " ")
    .slice(0, 260_000);
}

/**
 * Fetches up to `maxFiles` first-party external CSS stylesheets from homepage HTML
 * while skipping WordPress core block libraries, cookie widgets, and third-party CDNs.
 */
export async function fetchFirstPartyStylesheets(
  html: string,
  origin: string,
  maxFiles = 4,
): Promise<Array<{ url: string; css: string }>> {
  if (!html || !origin) return [];
  const $ = load(html);
  const originHost = new URL(origin).hostname.toLowerCase().replace(/^www\./, "");
  const rootDomain = originHost.split(".").slice(-2).join(".");

  const urls: string[] = [];
  $('link[rel="stylesheet"][href], link[rel="preload"][as="style"][href]').each((_, el) => {
    const rawHref = ($(el).attr("href") || "").trim();
    if (!rawHref || rawHref.startsWith("data:")) return;
    try {
      const resolved = new URL(rawHref, origin);
      if (!["http:", "https:"].includes(resolved.protocol)) return;
      const host = resolved.hostname.toLowerCase().replace(/^www\./, "");
      if (SKIP_STYLESHEET_HOST_RE.test(host)) return;
      if (SKIP_STYLESHEET_URL_RE.test(resolved.pathname)) return;
      const isSameFamily =
        host === originHost ||
        host.endsWith(`.${rootDomain}`) ||
        /\/(?:themes|assets|static|_next\/static|wp-content\/uploads\/elementor\/css)\//i.test(
          resolved.pathname,
        );
      if (!isSameFamily) return;
      if (!urls.includes(resolved.href)) {
        urls.push(resolved.href);
      }
    } catch {
      // ignore invalid href
    }
  });

  // Prioritize theme/app/minified-cache stylesheets ahead of generic plugin CSS
  urls.sort((a, b) => {
    const score = (u: string) =>
      (/\/(?:themes|app|main|style|brand|globals|_next\/static|custom|frontend|autoptimize|litespeed|cache\/min|bundle)/i.test(
        u,
      )
        ? 10
        : 0) - (/\/plugins\//i.test(u) ? 5 : 0);
    return score(b) - score(a);
  });

  const selected = urls.slice(0, maxFiles);
  const fetched = await Promise.all(
    selected.map(async (url) => {
      try {
        const res = await safePublicFetch(url, {
          timeoutMs: 5_000,
          maxBytes: 260_000,
          maxRedirects: 3,
        });
        if (res.status >= 200 && res.status < 400 && res.text) {
          return { url, css: res.text };
        }
      } catch {
        // non-blocking stylesheet skip
      }
      return null;
    }),
  );

  return fetched.filter((item): item is { url: string; css: string } => item !== null);
}

function isInsidePromoOrCookieContainer($: CheerioAPI, el: Parameters<CheerioAPI>[0]): boolean {
  const node = $(el);
  const selfMeta = `${node.attr("class") || ""} ${node.attr("id") || ""}`;
  if (PROMO_OR_WIDGET_CONTAINER_RE.test(selfMeta)) return true;

  let cur = node.parent();
  for (let depth = 0; depth < 4 && cur.length > 0; depth += 1) {
    const meta = `${cur.attr("class") || ""} ${cur.attr("id") || ""} ${cur.attr("role") || ""}`;
    if (PROMO_OR_WIDGET_CONTAINER_RE.test(meta)) return true;
    const text = cur.text().replace(/\s+/g, " ").trim().slice(0, 180);
    if (text && THIRD_PARTY_PROMO_TEXT_RE.test(text)) return true;
    cur = cur.parent();
  }
  return false;
}

/**
 * Role-based Multi-Signal Brand Palette Extractor V2:
 * 1. Parses ALL first-party CSS custom properties and resolves `var(--...)` inside rules.
 * 2. Indexes first-party CSS classes (`.class -> bg/color/border`) and resolves Tailwind arbitrary classes (`bg-[#HEX]`) on REAL visible DOM elements (hero CTAs, submit buttons, header/nav, logo SVGs, brand banners).
 * 3. Suppresses WordPress Gutenberg presets, cookie widgets, third-party social/promo banners (e.g. a single "Found on Bing?" blue promo bar), and prevents per-page inline style multiplication from drowning out site-wide theme CSS.
 * 4. Applies logarithmic first-party theme CSS frequency corroboration + Hue-Family Clustering so brand shades reinforce each other.
 * 5. Returns structured `candidateSignals` so the Deep Brand Intelligence LLM can verify the final pick with zero extra LLM calls.
 */
export function extractRoleBasedBrandPalette(params: {
  pagesHtml: Array<{ url: string; html: string }>;
  externalStylesheets?: Array<{ url: string; css: string }>;
  origin: string;
}): RoleBasedBrandPaletteResult {
  const votes = new Map<string, ColorVote>();
  const cssVarMap = new Map<string, string>();
  const classColorMap = new Map<string, { bg?: string; color?: string; border?: string }>();
  const firstPartyHexFreq = new Map<string, number>();

  let logoLightUrl: string | undefined;
  let logoSourcePage: string | undefined;
  let headingFamily: string | undefined;
  let bodyFamily: string | undefined;
  let detectedBgHex = "#FFFFFF";
  let detectedTextHex = "#0F172A";

  const addVote = (
    rawColor: string | null | undefined,
    weight: number,
    source: BrandColorSource,
    options?: {
      variableName?: string;
      evidence?: string;
      isPromo?: boolean;
      cssHit?: boolean;
    },
  ) => {
    const hex = normalizeHexColor(rawColor);
    if (!hex || !isVibrantAccentCandidate(hex)) return;
    const existing = votes.get(hex);
    if (existing) {
      existing.score += weight;
      if (!options?.isPromo) existing.nonPromoScore += weight;
      if (options?.cssHit) existing.cssRuleHits += 1;
      existing.sources.add(source);
      if (!existing.variableName && options?.variableName) {
        existing.variableName = options.variableName;
      }
      if (options?.evidence && existing.evidenceSamples.size < 6) {
        existing.evidenceSamples.add(options.evidence.slice(0, 90));
      }
    } else {
      votes.set(hex, {
        hex,
        score: weight,
        nonPromoScore: options?.isPromo ? 0 : weight,
        sources: new Set([source]),
        ...(options?.variableName ? { variableName: options.variableName } : {}),
        pageHits: 1,
        cssRuleHits: options?.cssHit ? 1 : 0,
        evidenceSamples: new Set(options?.evidence ? [options.evidence.slice(0, 90)] : []),
      });
    }
  };

  // Pass 1: Collect ALL non-boilerplate CSS custom properties across stylesheets + inline styles
  const collectCssVars = (cleanCss: string) => {
    const allVarRe = /(--[a-z0-9_-]{2,48})\s*:\s*([^;{}]{3,80})/gi;
    for (const m of cleanCss.matchAll(allVarRe)) {
      const name = (m[1] || "").toLowerCase();
      const val = (m[2] || "").trim();
      if (WP_BOILERPLATE_VAR_RE.test(name)) continue;
      if (!/#[0-9a-f]{3,6}|rgba?\(|hsla?\(|var\(/i.test(val)) continue;
      if (!cssVarMap.has(name)) {
        cssVarMap.set(name, val);
      }
    }
  };

  const cleanedExternalSheets = (params.externalStylesheets || []).map((sheet) => ({
    url: sheet.url,
    css: stripBoilerplateCss(sheet.css),
  }));
  for (const sheet of cleanedExternalSheets) {
    collectCssVars(sheet.css);
  }

  // Also collect CSS vars from inline <style> blocks on homepage first
  const parsedPages: Array<{ url: string; $: CheerioAPI; inlineCss: string }> = [];
  for (const page of params.pagesHtml) {
    if (!page.html) continue;
    const $ = load(page.html);
    const inlineParts: string[] = [];
    $("style").each((_, el) => {
      const id = ($(el).attr("id") || "").toLowerCase();
      if (/global-styles-inline-css|wp-block-library|cookie|onetrust|cmplz|wp-emoji/i.test(id)) {
        return;
      }
      const cleaned = stripBoilerplateCss($(el).text());
      if (cleaned.trim()) {
        inlineParts.push(cleaned);
        collectCssVars(cleaned);
      }
    });
    parsedPages.push({ url: page.url, $, inlineCss: inlineParts.join("\n") });
  }

  // Score explicit semantic CSS variables (both --brand-primary AND brand/color tokens like --np-orange)
  for (const [varName, rawVal] of cssVarMap.entries()) {
    const resolved = resolveCssColorExpression(rawVal, cssVarMap);
    if (!resolved || !isVibrantAccentCandidate(resolved)) continue;
    const isStrongBrandVar =
      /--(?:brand|site|theme|color|clr|ui|e-global-color)?[-_]?(?:brand|primary|accent|cta|button|btn|highlight|main)\b/i.test(
        varName,
      );
    const isSecondaryVar =
      /--(?:brand|site|theme|color|clr|ui)?[-_]?(?:secondary|link|action|hero)\b/i.test(varName);
    if (isStrongBrandVar) {
      addVote(resolved, 38, "css-variable", {
        variableName: varName,
        evidence: `CSS var ${varName}`,
        cssHit: true,
      });
    } else if (isSecondaryVar) {
      addVote(resolved, 22, "css-variable", {
        variableName: varName,
        evidence: `CSS var ${varName}`,
        cssHit: true,
      });
    }
  }

  // Pass 2: Scan CSS rules (resolving `var(--...)`!) & index `.className -> colors` for DOM lookup
  const scanCssRules = (cleanCss: string, isFirstPartySheet: boolean) => {
    if (!cleanCss) return;

    // Count dominant raw vibrant hexes (both 6-digit and minified 3-digit like #f60) in first-party stylesheets
    // AND substantial non-boilerplate inline theme/critical CSS blocks (e.g. WP Rocket wpr-usedcss).
    if (isFirstPartySheet || cleanCss.length >= 1_200) {
      for (const m of cleanCss.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
        const hex = normalizeHexColor(m[0]);
        if (!hex || !isVibrantAccentCandidate(hex)) continue;
        firstPartyHexFreq.set(hex, (firstPartyHexFreq.get(hex) || 0) + 1);
      }
    }

    const ruleRe = /([^{}]{1,600})\{([^{}]{1,900})\}/g;
    for (const m of cleanCss.matchAll(ruleRe)) {
      const selector = (m[1] || "").trim();
      const selectorLower = selector.toLowerCase();
      const body = m[2] || "";
      if (
        /cookie|consent|onetrust|cmplz|wp-block-quote|wp-preset|has-vivid-purple|has-luminous|@keyframes|@font-face/i.test(
          selectorLower,
        )
      ) {
        continue;
      }

      // Capture background & text defaults from body/html
      if (/(?:^|,|\s)(?:body|html|:root)(?:$|\s|,)/i.test(selectorLower)) {
        const bgMatch = body.match(/background(?:-color)?\s*:\s*([^;}{]+)/i);
        const bgNorm = resolveCssColorExpression(bgMatch?.[1], cssVarMap);
        if (bgNorm) {
          const hsl = hexToHsl(bgNorm);
          if (hsl && (hsl.l >= 0.88 || hsl.l <= 0.14)) detectedBgHex = bgNorm;
        }
        const txtMatch = body.match(/(?:^|;)\s*color\s*:\s*([^;}{]+)/i);
        const txtNorm = resolveCssColorExpression(txtMatch?.[1], cssVarMap);
        if (txtNorm) detectedTextHex = txtNorm;

        const fontMatch = body.match(/font-family\s*:\s*([^;}{]+)/i);
        if (fontMatch?.[1] && !bodyFamily) {
          bodyFamily = fontMatch[1].split(",")[0]?.replace(/['"]/g, "").trim().slice(0, 50);
        }
      }

      if (/(?:^|,|\s)h1(?:\s|,|$)/i.test(selectorLower) && !headingFamily) {
        const fontMatch = body.match(/font-family\s*:\s*([^;}{]+)/i);
        if (fontMatch?.[1]) {
          headingFamily = fontMatch[1].split(",")[0]?.replace(/['"]/g, "").trim().slice(0, 50);
        }
      }

      const bgMatch = body.match(/background(?:-color)?\s*:\s*([^;}{]+)/i);
      const colorMatch = body.match(/(?:^|;)\s*color\s*:\s*([^;}{]+)/i);
      const borderMatch = body.match(/border(?:-(?:top|bottom|left|right))?(?:-color)?\s*:\s*([^;}{]+)/i);

      const resolvedBg = resolveCssColorExpression(bgMatch?.[1], cssVarMap);
      const resolvedColor = resolveCssColorExpression(colorMatch?.[1], cssVarMap);
      const resolvedBorder = resolveCssColorExpression(borderMatch?.[1], cssVarMap);

      // Index simple class selectors (e.g. `.btn-orange`, `.bg-primary`, `.hero-cta`) for real DOM resolution
      if (resolvedBg || resolvedColor || resolvedBorder) {
        const simpleClasses = selector.match(/\.[a-zA-Z_-][a-zA-Z0-9_-]{1,50}(?=[\s,:.>+~]|$)/g);
        if (simpleClasses && simpleClasses.length <= 6 && !/:hover|:focus|:active/i.test(selectorLower)) {
          for (const rawCls of simpleClasses) {
            const cls = rawCls.slice(1);
            const entry = classColorMap.get(cls) || {};
            if (resolvedBg && isVibrantAccentCandidate(resolvedBg) && !entry.bg) entry.bg = resolvedBg;
            if (resolvedColor && isVibrantAccentCandidate(resolvedColor) && !entry.color) {
              entry.color = resolvedColor;
            }
            if (resolvedBorder && isVibrantAccentCandidate(resolvedBorder) && !entry.border) {
              entry.border = resolvedBorder;
            }
            if (entry.bg || entry.color || entry.border) {
              classColorMap.set(cls, entry);
            }
          }
        }
      }

      const isPromoRule = PROMO_OR_WIDGET_CONTAINER_RE.test(selectorLower);
      const isCtaSelector =
        /(?:\bbutton\b|\.btn\b|\.button\b|\.cta\b|btn-primary|button-primary|input\[type=["']?submit|submit|action-btn|hero-cta|nav-cta|wp-element-button|wp-block-button__link)/i.test(
          selectorLower,
        );
      const isNavLinkSelector = /(?:header\s+a|nav\s+a|\.nav-link|\.menu\s+a|\ba:hover\b|\ba\b)/i.test(
        selectorLower,
      );
      const isBrandAccentSelector =
        /(?:\bhero\b|\bbadge\b|\bhighlight\b|\baccent\b|\bprimary\b|\bbrand\b|\bmarker\b|\bunderline\b)/i.test(
          selectorLower,
        );

      if (isCtaSelector && resolvedBg) {
        addVote(resolvedBg, isPromoRule ? 4 : isFirstPartySheet ? 34 : 22, "cta-button", {
          evidence: `CSS CTA rule (${selector.slice(0, 40)})`,
          isPromo: isPromoRule,
          cssHit: true,
        });
      } else if (isBrandAccentSelector && (resolvedBg || resolvedColor || resolvedBorder)) {
        const picked = resolvedBg || resolvedColor || resolvedBorder;
        addVote(picked, isPromoRule ? 3 : isFirstPartySheet ? 18 : 12, "computed-style", {
          evidence: `CSS brand rule (${selector.slice(0, 40)})`,
          isPromo: isPromoRule,
          cssHit: true,
        });
      } else if (isNavLinkSelector && resolvedColor) {
        addVote(resolvedColor, isPromoRule ? 2 : 12, "header-nav", {
          evidence: `CSS nav/link rule (${selector.slice(0, 40)})`,
          isPromo: isPromoRule,
          cssHit: true,
        });
      }
    }
  };

  for (const sheet of cleanedExternalSheets) {
    scanCssRules(sheet.css, true);
  }
  // Scan homepage inline CSS once (not duplicated across inner pages)
  const seenInlineCssHashes = new Set<string>();
  for (const page of parsedPages) {
    const key = page.inlineCss.slice(0, 200) + ":" + page.inlineCss.length;
    if (page.inlineCss && !seenInlineCssHashes.has(key)) {
      seenInlineCssHashes.add(key);
      scanCssRules(page.inlineCss, false);
    }
  }

  // Pass 3: Resolve painted colors on REAL visible DOM elements across sampled pages
  const pageColorPresence = new Map<string, number>();
  const seenInlineSignatures = new Set<string>();

  const resolveElementColors = (
    $: CheerioAPI,
    el: Parameters<CheerioAPI>[0],
  ): { bg?: string; color?: string; border?: string; isInline: boolean } => {
    const node = $(el);
    const styleAttr = node.attr("style") || "";
    const classAttr = node.attr("class") || "";

    let bg: string | undefined;
    let color: string | undefined;
    let border: string | undefined;
    let isInline = false;

    // 1. Inline style
    if (styleAttr) {
      const bgM = styleAttr.match(/background(?:-color)?\s*:\s*([^;]+)/i);
      const colM = styleAttr.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
      const brdM = styleAttr.match(/border(?:-(?:top|bottom|left|right))?(?:-color)?\s*:\s*([^;]+)/i);
      const rBg = resolveCssColorExpression(bgM?.[1], cssVarMap);
      const rCol = resolveCssColorExpression(colM?.[1], cssVarMap);
      const rBrd = resolveCssColorExpression(brdM?.[1], cssVarMap);
      if (rBg && isVibrantAccentCandidate(rBg)) {
        bg = rBg;
        isInline = true;
      }
      if (rCol && isVibrantAccentCandidate(rCol)) {
        color = rCol;
        isInline = true;
      }
      if (rBrd && isVibrantAccentCandidate(rBrd)) {
        border = rBrd;
        isInline = true;
      }
    }

    // 2. Tailwind arbitrary color utilities (`bg-[#5271FF]`, `from-[#F16334]`, `text-[#E31F2B]`)
    if (classAttr) {
      const twBg = classAttr.match(/\b(?:bg|from|via|to)-\[(#[0-9a-f]{3,6})\]/i);
      if (!bg && twBg?.[1]) {
        const norm = normalizeHexColor(twBg[1]);
        if (norm && isVibrantAccentCandidate(norm)) bg = norm;
      }
      const twText = classAttr.match(/\btext-\[(#[0-9a-f]{3,6})\]/i);
      if (!color && twText?.[1]) {
        const norm = normalizeHexColor(twText[1]);
        if (norm && isVibrantAccentCandidate(norm)) color = norm;
      }
      const twBorder = classAttr.match(/\bborder-\[(#[0-9a-f]{3,6})\]/i);
      if (!border && twBorder?.[1]) {
        const norm = normalizeHexColor(twBorder[1]);
        if (norm && isVibrantAccentCandidate(norm)) border = norm;
      }

      // 3. First-party stylesheet class lookup
      if (!bg || !color || !border) {
        const tokens = classAttr.split(/\s+/).filter(Boolean);
        for (const tok of tokens) {
          const hit = classColorMap.get(tok);
          if (!hit) continue;
          if (!bg && hit.bg) bg = hit.bg;
          if (!color && hit.color) color = hit.color;
          if (!border && hit.border) border = hit.border;
        }
      }
    }

    return { bg, color, border, isInline };
  };

  for (let pageIdx = 0; pageIdx < parsedPages.length; pageIdx += 1) {
    const { url, $ } = parsedPages[pageIdx]!;
    const isHomepage = pageIdx === 0;
    const seenOnThisPage = new Set<string>();

    // Theme-color & TileColor meta tags
    const themeMeta =
      $('meta[name="theme-color"]').attr("content")?.trim() ||
      $('meta[name="msapplication-TileColor"]').attr("content")?.trim();
    const normTheme = normalizeHexColor(themeMeta);
    if (normTheme && isVibrantAccentCandidate(normTheme)) {
      addVote(normTheme, 24, "theme-color", {
        evidence: "meta[name=theme-color]",
      });
      seenOnThisPage.add(normTheme);
    }

    // Real visible CTAs, buttons, and submit inputs (with promo-bar suppression & inline dedupe!)
    $(
      'a[class*="btn"], a[class*="cta"], a[class*="button"], button, input[type="submit"], form button',
    )
      .slice(0, 30)
      .each((_, el) => {
        const label = ($(el).text() || $(el).attr("value") || $(el).attr("aria-label") || "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 36);
        const inPromo = isInsidePromoOrCookieContainer($, el);
        const colors = resolveElementColors($, el);
        const picked = colors.bg || colors.border;
        if (!picked) return;

        // Deduplicate identical inline-styled boilerplate buttons across pages so 1 promo banner
        // never gets multiplied by 7 pages!
        const sig = `${picked}|${label.toLowerCase()}|${inPromo ? "promo" : "main"}`;
        if (colors.isInline && seenInlineSignatures.has(sig)) {
          return;
        }
        if (colors.isInline) seenInlineSignatures.add(sig);

        const inMainOrHero = $(el).closest("main, [class*='hero'], section, form").length > 0;
        const baseWeight = inPromo
          ? 5 // Heavily down-weight promo/announcement/cookie bar buttons!
          : inMainOrHero
            ? isHomepage
              ? 36
              : 18
            : isHomepage
              ? 24
              : 12;

        addVote(picked, baseWeight, "cta-button", {
          evidence: inPromo
            ? `Promo/banner button "${label || "CTA"}"`
            : `CTA button "${label || "Submit"}"`,
          isPromo: inPromo,
        });
        if (!inPromo) seenOnThisPage.add(picked);
      });

    // Major visible brand sections / hero bands / highlight marks (e.g. orange hero accent or partner strip)
    if (isHomepage) {
      $("section, header, h1 span, h1 mark, h1 strong, h2 span, [class*='hero'], [class*='highlight'], [class*='accent']")
        .slice(0, 35)
        .each((_, el) => {
          if (isInsidePromoOrCookieContainer($, el)) return;
          const colors = resolveElementColors($, el);
          const picked = colors.bg || colors.border || colors.color;
          if (!picked) return;
          const tag = ((el as { tagName?: string }).tagName || "el").toLowerCase();
          addVote(picked, tag === "section" || tag === "header" ? 20 : 14, "computed-style", {
            evidence: `Homepage <${tag}> surface/accent`,
          });
          seenOnThisPage.add(picked);
        });
    }

    // Inline SVG logo fills/strokes inside header/nav/brand containers (very high trust!)
    $('header svg, nav svg, [class*="logo"] svg, a[href="/"] svg')
      .slice(0, 6)
      .each((_, svg) => {
        if (isInsidePromoOrCookieContainer($, svg)) return;
        const seenInSvg = new Set<string>();
        $(svg)
          .find("[fill], [stroke], [style]")
          .each((__, node) => {
            const rawValues = [
              $(node).attr("fill"),
              $(node).attr("stroke"),
              ($(node).attr("style") || "").match(/(?:fill|stroke)\s*:\s*([^;]+)/i)?.[1],
            ];
            for (const raw of rawValues) {
              const norm = resolveCssColorExpression(raw, cssVarMap);
              if (norm && isVibrantAccentCandidate(norm) && !seenInSvg.has(norm)) {
                seenInSvg.add(norm);
                addVote(norm, isHomepage ? 34 : 14, "logo-svg", {
                  evidence: "Header logo SVG mark",
                });
                seenOnThisPage.add(norm);
              }
            }
          });
      });

    // Logo image URL from first page with a clean header logo
    if (!logoLightUrl) {
      const candidates = $("header img, nav img, a[href='/'] img").toArray().slice(0, 8);
      for (const el of candidates) {
        const src = $(el).attr("src") || $(el).attr("data-src") || "";
        const alt = $(el).attr("alt") || "";
        if (!src || src.startsWith("data:")) continue;
        if (/logo|brand|mark/i.test(`${src} ${alt}`) || candidates.length === 1) {
          try {
            const u = new URL(src, params.origin);
            if (["http:", "https:"].includes(u.protocol)) {
              logoLightUrl = u.href;
              logoSourcePage = url;
              break;
            }
          } catch {
            // ignore
          }
        }
      }
    }

    for (const h of seenOnThisPage) {
      pageColorPresence.set(h, (pageColorPresence.get(h) || 0) + 1);
    }
  }

  // Pass 4: Logarithmic First-Party Theme CSS Frequency Corroboration
  // Ensures a brand's true dominant theme hex (e.g. #5271FF used 113x or #F16334 used 45x in first-party CSS)
  // always surfaces even on Tailwind/utility sites where buttons don't have `.btn-primary`.
  const topThemeHexes = Array.from(firstPartyHexFreq.entries())
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  for (const [hex, count] of topThemeHexes) {
    // Logarithmic bonus capped at +58 so frequency corroborates strongly without overwhelming real CTA/logo signals
    const freqBonus = Math.min(58, Math.round(Math.log2(count + 1) * 10));
    addVote(hex, freqBonus, "computed-style", {
      evidence: `${count} occurrences in first-party CSS`,
      cssHit: true,
    });
    const v = votes.get(hex);
    if (v) v.cssRuleHits = Math.max(v.cssRuleHits, count);
  }

  // Pass 5: Multi-page corroboration bonus (ONLY for non-promo presence!)
  for (const [hex, count] of pageColorPresence.entries()) {
    const v = votes.get(hex);
    if (v && count >= 2) {
      v.score += Math.min(28, (count - 1) * 10);
      v.nonPromoScore += Math.min(28, (count - 1) * 10);
      v.pageHits = count;
    }
  }

  // Pass 6: Penalize known third-party platform/promo hexes when they lack strong first-party theme CSS support
  for (const v of votes.values()) {
    if (THIRD_PARTY_PLATFORM_HEXES.has(v.hex) && v.cssRuleHits < 4 && !v.sources.has("logo-svg")) {
      v.score = Math.round(v.score * 0.35);
      v.nonPromoScore = Math.round(v.nonPromoScore * 0.35);
    }
    // If a color was ONLY ever seen in a promo/announcement/cookie bar, keep it severely below real brand colors
    if (v.nonPromoScore === 0) {
      v.score = Math.min(v.score, 12);
    }
  }

  // Pass 7: Hue-Family Clustering so brand primary + hover + accent shades reinforce the canonical brand hex
  const rawSorted = Array.from(votes.values()).sort((a, b) => b.score - a.score);
  const clustered: ColorVote[] = [];
  for (const candidate of rawSorted) {
    const parent = clustered.find((c) => isSameHueFamily(c.hex, candidate.hex));
    if (parent) {
      // Absorb 45% of sibling shade weight into the family leader (capped so noise doesn't explode)
      parent.score += Math.min(40, Math.round(candidate.score * 0.45));
      parent.nonPromoScore += Math.min(40, Math.round(candidate.nonPromoScore * 0.45));
      parent.cssRuleHits += candidate.cssRuleHits;
      parent.pageHits = Math.max(parent.pageHits, candidate.pageHits);
      for (const s of candidate.sources) parent.sources.add(s);
      for (const ev of candidate.evidenceSamples) {
        if (parent.evidenceSamples.size < 6) parent.evidenceSamples.add(ev);
      }
      if (!parent.variableName && candidate.variableName) {
        parent.variableName = candidate.variableName;
      }
    } else {
      clustered.push({
        ...candidate,
        sources: new Set(candidate.sources),
        evidenceSamples: new Set(candidate.evidenceSamples),
      });
    }
  }

  const ranked = clustered.sort((a, b) => {
    // Always rank colors with non-promo evidence above promo-only colors
    if ((b.nonPromoScore > 0) !== (a.nonPromoScore > 0)) {
      return b.nonPromoScore > 0 ? 1 : -1;
    }
    return b.score - a.score;
  });

  const top = ranked[0];
  const secondaryCandidate = ranked.find(
    (item) =>
      top &&
      item.hex !== top.hex &&
      item.nonPromoScore > 0 &&
      hueDistance(top.hex, item.hex) >= 0.08,
  );

  const pickBestSource = (sources: Set<BrandColorSource>): BrandColorSource => {
    const order: BrandColorSource[] = [
      "logo-svg",
      "cta-button",
      "css-variable",
      "header-nav",
      "theme-color",
      "computed-style",
    ];
    return order.find((s) => sources.has(s)) || "computed-style";
  };

  const toToken = (vote: ColorVote | undefined, fallbackHex: string): BrandColorToken => {
    if (!vote || vote.nonPromoScore === 0) {
      return {
        hex: fallbackHex,
        confidence: 0.25,
        source: "neutral-default",
        contrastOnWhite: computeWcagContrast(fallbackHex, "#FFFFFF"),
        contrastOnDark: computeWcagContrast(fallbackHex, "#0F172A"),
      };
    }
    const source = pickBestSource(vote.sources);
    const hasStrongEvidence =
      vote.sources.has("cta-button") ||
      vote.sources.has("css-variable") ||
      vote.sources.has("logo-svg") ||
      vote.cssRuleHits >= 8;
    const rawConf = Math.min(
      0.96,
      (hasStrongEvidence ? 0.62 : 0.42) + Math.min(0.32, vote.score / 130),
    );
    return {
      hex: vote.hex,
      confidence: Number(rawConf.toFixed(2)),
      source,
      ...(vote.variableName ? { variableName: vote.variableName } : {}),
      contrastOnWhite: computeWcagContrast(vote.hex, "#FFFFFF"),
      contrastOnDark: computeWcagContrast(vote.hex, "#0F172A"),
    };
  };

  const primaryToken = toToken(top, NEUTRAL_DEFAULT_PRIMARY);
  const accentToken: BrandColorToken = {
    ...primaryToken,
  };
  const secondaryToken = secondaryCandidate ? toToken(secondaryCandidate, "#0EA5E9") : undefined;

  const paletteVerified =
    primaryToken.source !== "neutral-default" && primaryToken.confidence >= 0.65;

  const constraints = [
    "Keep body text high contrast (WCAG AA >= 4.5:1)",
    "Use primary brand color for emphasis, headers, and callouts — never flood entire surfaces",
  ];
  if (primaryToken.contrastOnWhite && primaryToken.contrastOnWhite < 3.0) {
    constraints.push(
      `Primary accent ${primaryToken.hex} has low contrast on white (${primaryToken.contrastOnWhite}:1) — use dark text on light fills or deepen for text labels`,
    );
  }

  const candidateSignals: BrandPaletteCandidateSignal[] = ranked.slice(0, 6).map((v) => ({
    hex: v.hex,
    score: v.score,
    sources: Array.from(v.sources),
    ...(v.variableName ? { variableName: v.variableName } : {}),
    cssRuleHits: v.cssRuleHits,
    pageHits: v.pageHits,
    isPromoOnly: v.nonPromoScore === 0,
    evidenceSamples: Array.from(v.evidenceSamples),
  }));

  return {
    ...(logoLightUrl ? { logoLightUrl, logoSourcePage } : {}),
    palette: {
      primary: primaryToken,
      accent: accentToken,
      ...(secondaryToken ? { secondary: secondaryToken } : {}),
      background: {
        hex: detectedBgHex,
        confidence: 0.78,
        source: "computed-style",
        contrastOnWhite: computeWcagContrast(detectedBgHex, "#FFFFFF"),
        contrastOnDark: computeWcagContrast(detectedBgHex, "#0F172A"),
      },
      text: {
        hex: detectedTextHex,
        confidence: 0.78,
        source: "computed-style",
        contrastOnWhite: computeWcagContrast(detectedTextHex, "#FFFFFF"),
        contrastOnDark: computeWcagContrast(detectedTextHex, "#0F172A"),
      },
    },
    ...(headingFamily || bodyFamily
      ? { typographyHints: { headingFamily, bodyFamily } }
      : {}),
    styleConstraints: constraints,
    paletteVerified,
    candidateSignals,
  };
}
