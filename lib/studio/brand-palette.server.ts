import { load } from "cheerio";
import type {
  BrandColorSource,
  BrandColorToken,
  BrandVisualIdentity,
} from "./brand-profile-v2";
import { safePublicFetch } from "./security-guard.server";

const NEUTRAL_DEFAULT_PRIMARY = "#5271FF";

// Known CMS / Gutenberg / Elementor / cookie-widget preset colors that must NOT win
// when they appear only inside generic preset declarations (e.g. --wp--preset--color--vivid-purple).
const WP_BOILERPLATE_VAR_RE =
  /--(?:wp--preset|e-global-color-(?:accent|primary)?|bs-|tw-|chakra-|mui-|cookie|onetrust|cmplz)/i;
const SKIP_STYLESHEET_URL_RE =
  /\/(?:wp-includes\/css\/dist\/block-library|wp-content\/plugins\/(?:cookie|complianz|elementor\/assets\/lib|woocommerce\/assets\/css\/woocommerce-smallscreen|jetpack|yoast|rank-math|contact-form-7)|fontawesome|font-awesome|bootstrap(?:\.min)?\.css|tailwind(?:\.min)?\.css|normalize|animate(?:\.min)?\.css)/i;
const SKIP_STYLESHEET_HOST_RE =
  /(?:fonts\.googleapis\.com|use\.typekit\.net|cdnjs\.cloudflare\.com|unpkg\.com|jsdelivr\.net|bootstrapcdn\.com|cookiebot\.com|onetrust\.com|cookielaw\.org|hubspot\.com|intercomcdn\.com)/i;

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
  return null;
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
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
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
  return hsl.s >= 0.26 && hsl.l >= 0.14 && hsl.l <= 0.82;
}

function hueDistance(hexA: string, hexB: string): number {
  const a = hexToHsl(hexA);
  const b = hexToHsl(hexB);
  if (!a || !b) return 1;
  const diff = Math.abs(a.h - b.h);
  return Math.min(diff, 1 - diff);
}

interface ColorVote {
  hex: string;
  score: number;
  sources: Set<BrandColorSource>;
  variableName?: string;
  pageHits: number;
}

/**
 * Fetches up to `maxFiles` first-party external CSS stylesheets from homepage HTML
 * while skipping WordPress core block libraries, cookie widgets, and third-party CDNs.
 */
export async function fetchFirstPartyStylesheets(
  html: string,
  origin: string,
  maxFiles = 3,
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
        /\/(?:themes|assets|static|_next\/static)\//i.test(resolved.pathname);
      if (!isSameFamily) return;
      if (!urls.includes(resolved.href)) {
        urls.push(resolved.href);
      }
    } catch {
      // ignore invalid href
    }
  });

  // Prioritize theme/app stylesheets ahead of generic plugin CSS
  urls.sort((a, b) => {
    const score = (u: string) =>
      (/\/(?:themes|app|main|style|brand|globals|_next\/static)/i.test(u) ? 10 : 0) -
      (/\/plugins\//i.test(u) ? 5 : 0);
    return score(b) - score(a);
  });

  const selected = urls.slice(0, maxFiles);
  const fetched = await Promise.all(
    selected.map(async (url) => {
      try {
        const res = await safePublicFetch(url, {
          timeoutMs: 4_500,
          maxBytes: 140_000,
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

/**
 * Role-based brand palette extractor:
 * Scores colors by actual semantic UI role (explicit brand CSS vars, primary CTA buttons,
 * header/nav links, logo SVGs, repeated rules) instead of grabbing the first saturated hex
 * from WordPress Gutenberg preset stylesheets.
 */
export function extractRoleBasedBrandPalette(params: {
  pagesHtml: Array<{ url: string; html: string }>;
  externalStylesheets?: Array<{ url: string; css: string }>;
  origin: string;
}): BrandVisualIdentity {
  const votes = new Map<string, ColorVote>();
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
    variableName?: string,
  ) => {
    const hex = normalizeHexColor(rawColor);
    if (!hex || !isVibrantAccentCandidate(hex)) return;
    const existing = votes.get(hex);
    if (existing) {
      existing.score += weight;
      existing.sources.add(source);
      if (!existing.variableName && variableName) existing.variableName = variableName;
    } else {
      votes.set(hex, {
        hex,
        score: weight,
        sources: new Set([source]),
        ...(variableName ? { variableName } : {}),
        pageHits: 1,
      });
    }
  };

  // Strip generic WP preset blocks before scanning CSS so --wp--preset--color--vivid-purple (#9b51e0/#7a00df)
  // never hijacks a website's brand color.
  const scanCssRules = (cssText: string, isFirstPartySheet: boolean) => {
    if (!cssText) return;
    const cleanCss = cssText
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/--wp--preset--color--[\w-]+\s*:[^;{}]+;?/gi, " ")
      .replace(/--wp--preset--gradient--[\w-]+\s*:[^;{}]+;?/gi, " ")
      .slice(0, 180_000);

    // 1. Explicit first-party CSS custom properties (--brand-primary, --color-accent, --primary, etc.)
    const varRe =
      /(--(?:brand|site|theme|color|clr|ui)?[-_]?(?:brand|primary|accent|cta|button|btn|highlight|main|secondary|link)[-\w]*)\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]+\))/gi;
    for (const m of cleanCss.matchAll(varRe)) {
      const varName = m[1] || "";
      if (WP_BOILERPLATE_VAR_RE.test(varName)) continue;
      const isPrimaryLike = /brand|primary|accent|cta|button|btn/i.test(varName);
      addVote(m[2], isPrimaryLike ? (isFirstPartySheet ? 42 : 34) : 22, "css-variable", varName);
    }

    // 2. Explicit CTA / Button / Primary link CSS rules
    const ruleRe = /([^{}]{1,220})\{([^{}]{1,600})\}/g;
    for (const m of cleanCss.matchAll(ruleRe)) {
      const selector = (m[1] || "").toLowerCase();
      const body = m[2] || "";
      if (/cookie|consent|onetrust|cmplz|wp-block-quote|wp-preset|has-vivid-purple|has-luminous/i.test(selector)) {
        continue;
      }

      // Capture background & text defaults from body/html
      if (/(?:^|,|\s)(?:body|html|:root)(?:$|\s|,)/i.test(selector)) {
        const bgMatch = body.match(/background(?:-color)?\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]+\))/i);
        const bgNorm = normalizeHexColor(bgMatch?.[1]);
        if (bgNorm) {
          const hsl = hexToHsl(bgNorm);
          if (hsl && (hsl.l >= 0.88 || hsl.l <= 0.14)) detectedBgHex = bgNorm;
        }
        const txtMatch = body.match(/(?:^|;)\s*color\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]+\))/i);
        const txtNorm = normalizeHexColor(txtMatch?.[1]);
        if (txtNorm) detectedTextHex = txtNorm;

        const fontMatch = body.match(/font-family\s*:\s*([^;}{]+)/i);
        if (fontMatch?.[1] && !bodyFamily) {
          bodyFamily = fontMatch[1].split(",")[0]?.replace(/['"]/g, "").trim().slice(0, 50);
        }
      }

      if (/(?:^|,|\s)h1(?:\s|,|$)/i.test(selector) && !headingFamily) {
        const fontMatch = body.match(/font-family\s*:\s*([^;}{]+)/i);
        if (fontMatch?.[1]) {
          headingFamily = fontMatch[1].split(",")[0]?.replace(/['"]/g, "").trim().slice(0, 50);
        }
      }

      const isCtaSelector =
        /(?:\bbutton\b|\.btn\b|\.button\b|\.cta\b|btn-primary|button-primary|submit|action-btn|hero-cta|nav-cta|wp-element-button|wp-block-button__link)/i.test(
          selector,
        );
      const isNavLinkSelector = /(?:header\s+a|nav\s+a|\.nav-link|\.menu\s+a|\ba:hover\b|\ba\b)/i.test(
        selector,
      );

      if (isCtaSelector) {
        const bgMatch = body.match(/background(?:-color)?\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]+\))/i);
        if (bgMatch?.[1]) addVote(bgMatch[1], isFirstPartySheet ? 38 : 30, "cta-button");
      } else if (isNavLinkSelector) {
        const colorMatch = body.match(/(?:^|;)\s*color\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]+\))/i);
        if (colorMatch?.[1]) addVote(colorMatch[1], 14, "header-nav");
      }
    }
  };

  for (const sheet of params.externalStylesheets || []) {
    scanCssRules(sheet.css, true);
  }

  const pageColorPresence = new Map<string, number>();

  for (const page of params.pagesHtml) {
    if (!page.html) continue;
    const $ = load(page.html);
    const seenOnThisPage = new Set<string>();

    // Theme-color meta (moderate corroboration; can be browser chrome)
    const themeMeta = $('meta[name="theme-color"]').attr("content")?.trim();
    const normTheme = normalizeHexColor(themeMeta);
    if (normTheme && isVibrantAccentCandidate(normTheme)) {
      addVote(normTheme, 18, "theme-color");
      seenOnThisPage.add(normTheme);
    }

    // Inline <style> blocks (excluding WP global-styles-inline-css & cookie plugins!)
    $("style").each((_, el) => {
      const id = ($(el).attr("id") || "").toLowerCase();
      if (/global-styles-inline-css|wp-block-library|cookie|onetrust|cmplz/i.test(id)) {
        return;
      }
      scanCssRules($(el).text(), false);
    });

    // Inline styles on visible primary buttons / CTAs
    $('a[class*="btn"], a[class*="cta"], a[class*="button"], button, input[type="submit"]')
      .slice(0, 20)
      .each((_, el) => {
        const styleAttr = $(el).attr("style") || "";
        const bgMatch = styleAttr.match(/background(?:-color)?\s*:\s*(#[0-9a-f]{3,6}|rgba?\([^)]+\))/i);
        const norm = normalizeHexColor(bgMatch?.[1]);
        if (norm && isVibrantAccentCandidate(norm)) {
          addVote(norm, 32, "cta-button");
          seenOnThisPage.add(norm);
        }
      });

    // Inline SVG logo fills/strokes inside header/nav
    $('header svg, nav svg, [class*="logo"] svg')
      .slice(0, 4)
      .each((_, svg) => {
        const fills = $(svg)
          .find("[fill], [stroke]")
          .map((__, node) => $(node).attr("fill") || $(node).attr("stroke") || "")
          .get();
        for (const f of fills) {
          const norm = normalizeHexColor(f);
          if (norm && isVibrantAccentCandidate(norm)) {
            addVote(norm, 22, "logo-svg");
            seenOnThisPage.add(norm);
          }
        }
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
              logoSourcePage = page.url;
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

  // Multi-page corroboration bonus
  for (const [hex, count] of pageColorPresence.entries()) {
    const v = votes.get(hex);
    if (v && count >= 2) {
      v.score += Math.min(24, (count - 1) * 10);
      v.pageHits = count;
    }
  }

  const ranked = Array.from(votes.values()).sort((a, b) => b.score - a.score);
  const top = ranked[0];
  const secondaryCandidate = ranked.find(
    (item) => top && item.hex !== top.hex && hueDistance(top.hex, item.hex) >= 0.08,
  );

  const pickBestSource = (sources: Set<BrandColorSource>): BrandColorSource => {
    const order: BrandColorSource[] = [
      "cta-button",
      "css-variable",
      "logo-svg",
      "header-nav",
      "theme-color",
      "computed-style",
    ];
    return order.find((s) => sources.has(s)) || "computed-style";
  };

  const toToken = (vote: ColorVote | undefined, fallbackHex: string): BrandColorToken => {
    if (!vote) {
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
      vote.sources.has("logo-svg");
    const rawConf = Math.min(
      0.96,
      (hasStrongEvidence ? 0.58 : 0.38) + Math.min(0.35, vote.score / 120),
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
  };
}
