import { load } from "cheerio";
import { assertSafePublicUrl } from "./security-guard.server";

export type BrandLogoSource =
  | "json-ld"
  | "header-logo"
  | "inline-svg"
  | "apple-touch-icon"
  | "link-icon"
  | "favicon";

export interface BrandLogoCandidate {
  url: string;
  source: BrandLogoSource;
  score: number;
  inlineDataUrl?: string;
}

export interface ResolvedBrandLogo {
  logoUrl?: string;
  logoDataUrl?: string;
  brandIconUrl?: string;
  brandIconDataUrl?: string;
  source?: BrandLogoSource;
}

const ALLOWED_IMAGE_MIME_RE =
  /^image\/(?:png|jpeg|jpg|webp|svg\+xml|x-icon|vnd\.microsoft\.icon|gif)$/i;

const TRACKING_OR_NOISE_IMG_RE =
  /(?:1x1|pixel|spacer|blank|placeholder|avatar|gravatar|emoji|spinner|loader|badge|trustpilot|g2crowd|capterra|facebook|twitter|linkedin|instagram|youtube|tiktok|pinterest|whatsapp)/i;

const LOGO_HINT_RE =
  /(?:logo|brand|wordmark|logomark|site-icon|site-logo|navbar-brand|header-logo|company-logo|brandmark)/i;

/**
 * Resolves a raw candidate image URL against `origin`, unwrapping Next.js `/_next/image?url=...`
 * proxy paths so we fetch the clean upstream asset directly.
 */
export function resolveLogoCandidateUrl(raw: string | undefined | null, origin: string): string | null {
  const trimmed = (raw || "").trim();
  if (!trimmed) return null;
  if (/^data:image\/(?:png|jpeg|jpg|webp|svg\+xml|x-icon);base64,/i.test(trimmed)) {
    return trimmed.length <= 95_000 ? trimmed : null;
  }
  if (/^(?:javascript|vbscript|file|blob):/i.test(trimmed)) return null;

  try {
    const resolved = new URL(trimmed, origin);
    if (!["http:", "https:"].includes(resolved.protocol)) return null;

    // Unwrap Next.js image optimizer proxy (/_next/image?url=%2Fimages%2Flogo.svg&w=256&q=75)
    if (resolved.pathname === "/_next/image" && resolved.searchParams.get("url")) {
      const inner = resolved.searchParams.get("url")!;
      const unwrapped = new URL(inner, origin);
      if (["http:", "https:"].includes(unwrapped.protocol)) {
        return unwrapped.href;
      }
    }

    return resolved.href;
  } catch {
    return null;
  }
}

function parseIconSizeScore(sizesAttr: string | undefined): number {
  if (!sizesAttr) return 0;
  const matches = sizesAttr.match(/(\d{2,4})x(\d{2,4})/gi) || [];
  let best = 0;
  for (const m of matches) {
    const w = Number.parseInt(m.split(/x/i)[0] || "0", 10);
    if (w > best && w <= 512) best = w;
  }
  if (best >= 180) return 10;
  if (best >= 120) return 8;
  if (best >= 64) return 5;
  if (best >= 32) return 2;
  return 0;
}

function sanitizeInlineSvgForDataUrl(svgHtml: string): string | null {
  const cleaned = svgHtml
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "")
    .trim();
  if (!cleaned.startsWith("<svg") || cleaned.length > 26_000) return null;
  const withXmlns = /xmlns\s*=/i.test(cleaned)
    ? cleaned
    : cleaned.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  return `data:image/svg+xml;base64,${Buffer.from(withXmlns, "utf8").toString("base64")}`;
}

function extractJsonLdLogoUrls(node: unknown, out: string[]): void {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) extractJsonLdLogoUrls(item, out);
    return;
  }
  const obj = node as Record<string, unknown>;
  const typeVal = Array.isArray(obj["@type"])
    ? obj["@type"].join(" ").toLowerCase()
    : String(obj["@type"] || "").toLowerCase();

  if (
    typeVal.includes("organization") ||
    typeVal.includes("corporation") ||
    typeVal.includes("localbusiness") ||
    typeVal.includes("newsmediaorganization") ||
    typeVal.includes("educationalorganization") ||
    typeVal.includes("website")
  ) {
    const logo = obj.logo;
    if (typeof logo === "string" && logo.trim()) {
      out.push(logo.trim());
    } else if (logo && typeof logo === "object") {
      const logoObj = logo as Record<string, unknown>;
      const urlCandidate = logoObj.url || logoObj.contentUrl;
      if (typeof urlCandidate === "string" && urlCandidate.trim()) {
        out.push(urlCandidate.trim());
      }
    }
  }

  if (obj.publisher) extractJsonLdLogoUrls(obj.publisher, out);
  if (obj["@graph"]) extractJsonLdLogoUrls(obj["@graph"], out);
}

/**
 * Multi-signal deterministic Brand Logo extractor.
 * Priority cascade:
 *  1. JSON-LD Organization / Publisher logo (score 98)
 *  2. Header / Nav / Home-link logo <img> (score 88-95, supports /_next/image unwrapping)
 *  3. Inline <svg> brand mark inside header/nav home link (score 86)
 *  4. <link rel="apple-touch-icon"> (score 78-84)
 *  5. <link rel="icon"> / shortcut icon (score 68-82)
 *  6. /favicon.ico fallback (score 40)
 */
export function extractBrandLogoCandidates(
  html: string,
  origin: string,
): BrandLogoCandidate[] {
  const candidates: BrandLogoCandidate[] = [];
  const seen = new Set<string>();

  const pushCandidate = (
    rawUrl: string | undefined | null,
    source: BrandLogoSource,
    score: number,
    inlineDataUrl?: string,
  ) => {
    const resolved = inlineDataUrl ? rawUrl || `${origin}/#inline-svg-logo` : resolveLogoCandidateUrl(rawUrl, origin);
    if (!resolved) return;
    if (!inlineDataUrl && TRACKING_OR_NOISE_IMG_RE.test(resolved)) return;
    const key = resolved.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({
      url: resolved,
      source,
      score,
      ...(inlineDataUrl ? { inlineDataUrl } : {}),
    });
  };

  if (html && html.trim().length > 0) {
    const $ = load(html);

    // 1. JSON-LD Organization / Publisher logo
    $('script[type="application/ld+json"]').each((_, el) => {
      const raw = $(el).text().trim();
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw);
        const found: string[] = [];
        extractJsonLdLogoUrls(parsed, found);
        for (const u of found) {
          const isSvgOrPng = /\.(?:svg|png|webp)(?:$|\?)/i.test(u);
          pushCandidate(u, "json-ld", isSvgOrPng ? 98 : 94);
        }
      } catch {
        // ignore malformed JSON-LD
      }
    });

    // 2. Header / Nav / Home-link <img>
    const headerSelectors = [
      "header a[href='/'] img",
      "header a[href='./'] img",
      "nav a[href='/'] img",
      "header img",
      "nav img",
      "[role='banner'] img",
      "a[class*='logo' i] img",
      "a[class*='brand' i] img",
      "img[class*='logo' i]",
      "img[id*='logo' i]",
      "img[alt*='logo' i]",
    ].join(", ");

    $(headerSelectors)
      .slice(0, 14)
      .each((idx, el) => {
        const node = $(el);
        const rawSrc =
          node.attr("src") ||
          node.attr("data-src") ||
          node.attr("data-lazy-src") ||
          (node.attr("srcset") || "").split(",")[0]?.trim().split(/\s+/)[0] ||
          "";
        if (!rawSrc) return;

        const alt = node.attr("alt") || "";
        const cls = node.attr("class") || "";
        const idAttr = node.attr("id") || "";
        const parentHref = node.closest("a").attr("href") || "";
        const parentLabel = node.closest("a").attr("aria-label") || "";
        const signalBag = `${rawSrc} ${alt} ${cls} ${idAttr} ${parentLabel}`;

        if (TRACKING_OR_NOISE_IMG_RE.test(signalBag)) return;

        const isHomeLink =
          parentHref === "/" ||
          parentHref === "./" ||
          parentHref.replace(/\/+$/, "").toLowerCase() === origin.replace(/\/+$/, "").toLowerCase();
        const hasLogoHint = LOGO_HINT_RE.test(signalBag);

        if (!isHomeLink && !hasLogoHint) return;

        let score = 88;
        if (hasLogoHint) score += 4;
        if (isHomeLink) score += 3;
        if (/\.svg(?:$|\?)/i.test(rawSrc)) score += 2;
        if (idx === 0) score += 1;
        pushCandidate(rawSrc, "header-logo", score);
      });

    // 3. Inline <svg> brand mark inside header/nav home link
    const inlineSvgEl = $(
      "header a[href='/'] svg, header a[href='./'] svg, nav a[href='/'] svg, a[class*='logo' i] svg, a[class*='brand' i] svg",
    ).first();
    if (inlineSvgEl.length > 0) {
      const viewBox = inlineSvgEl.attr("viewBox") || inlineSvgEl.attr("viewbox") || "";
      const svgMarkup = $.html(inlineSvgEl);
      if (svgMarkup && (viewBox || /width=/i.test(svgMarkup))) {
        const dataUrl = sanitizeInlineSvgForDataUrl(svgMarkup);
        if (dataUrl) {
          pushCandidate(`${origin}/#inline-svg-logo`, "inline-svg", 86, dataUrl);
        }
      }
    }

    // 4. Apple Touch Icon
    $('link[rel="apple-touch-icon"], link[rel="apple-touch-icon-precomposed"]').each((_, el) => {
      const href = $(el).attr("href");
      const sizes = $(el).attr("sizes");
      if (!href) return;
      pushCandidate(href, "apple-touch-icon", 78 + Math.min(6, parseIconSizeScore(sizes)));
    });

    // 5. Standard <link rel="icon"> / shortcut icon
    $('link[rel="icon"], link[rel="shortcut icon"]').each((_, el) => {
      const href = $(el).attr("href");
      const sizes = $(el).attr("sizes");
      const type = ($(el).attr("type") || "").toLowerCase();
      if (!href) return;
      const isSvg = type.includes("svg") || /\.svg(?:$|\?)/i.test(href);
      const score = 70 + (isSvg ? 10 : parseIconSizeScore(sizes));
      pushCandidate(href, "link-icon", score);
    });
  }

  // 6. Universal /favicon.ico fallback
  try {
    const normalizedOrigin = new URL(origin).origin;
    pushCandidate(`${normalizedOrigin}/favicon.ico`, "favicon", 40);
  } catch {
    // ignore malformed origin
  }

  return candidates.sort((a, b) => b.score - a.score);
}

/**
 * SSRF-safe binary image fetcher that converts a public logo URL into a CORS-free
 * base64 `data:image/...` URI (capped at 75KB) so HTML Canvas & PNG exports never taint.
 */
export async function fetchSafeBrandLogoDataUrl(
  rawUrl: string,
  options: { timeoutMs?: number; maxBytes?: number } = {},
): Promise<{ dataUrl: string; finalUrl: string } | null> {
  if (/^data:image\/(?:png|jpeg|jpg|webp|svg\+xml|x-icon);base64,/i.test(rawUrl)) {
    return rawUrl.length <= 95_000 ? { dataUrl: rawUrl, finalUrl: rawUrl } : null;
  }

  const timeoutMs = Math.min(Math.max(options.timeoutMs ?? 3500, 1200), 6000);
  const maxBytes = Math.min(Math.max(options.maxBytes ?? 75_000, 8_192), 120_000);

  let currentUrl: string;
  try {
    currentUrl = assertSafePublicUrl(rawUrl).href;
  } catch {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    for (let hop = 0; hop <= 3; hop += 1) {
      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; DoItWithAIStudioBrand/2.0; +https://doitwithai.tools)",
          Accept: "image/svg+xml,image/png,image/webp,image/jpeg,image/x-icon,image/*;q=0.8",
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location || hop === 3) return null;
        currentUrl = assertSafePublicUrl(new URL(location, currentUrl).href).href;
        continue;
      }

      if (!res.ok) return null;

      const contentTypeRaw = (res.headers.get("content-type") || "").split(";")[0]?.trim().toLowerCase() || "";
      let mime = contentTypeRaw;
      if (!ALLOWED_IMAGE_MIME_RE.test(mime)) {
        // Infer MIME from extension if server returns application/octet-stream
        if (/\.svg(?:$|\?)/i.test(currentUrl)) mime = "image/svg+xml";
        else if (/\.png(?:$|\?)/i.test(currentUrl)) mime = "image/png";
        else if (/\.webp(?:$|\?)/i.test(currentUrl)) mime = "image/webp";
        else if (/\.jpe?g(?:$|\?)/i.test(currentUrl)) mime = "image/jpeg";
        else if (/\.ico(?:$|\?)/i.test(currentUrl)) mime = "image/x-icon";
        else return null;
      }

      const contentLengthHeader = Number.parseInt(res.headers.get("content-length") || "0", 10);
      if (contentLengthHeader > maxBytes) return null;

      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.byteLength === 0 || buf.byteLength > maxBytes) return null;

      if (mime === "image/svg+xml") {
        const sanitized = sanitizeInlineSvgForDataUrl(buf.toString("utf8"));
        if (!sanitized) return null;
        return { dataUrl: sanitized, finalUrl: currentUrl };
      }

      return {
        dataUrl: `data:${mime};base64,${buf.toString("base64")}`,
        finalUrl: currentUrl,
      };
    }

    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Extracts ranked SQUARE Brand Icon candidates (apple-touch-icon, high-res link[rel=icon],
 * SVG favicons, /favicon.ico) — ideal for 24–48px square workspace avatars just like Google Search.
 */
export function extractBrandIconCandidates(
  html: string,
  origin: string,
): BrandLogoCandidate[] {
  const candidates: BrandLogoCandidate[] = [];
  const seen = new Set<string>();

  const pushCandidate = (
    rawUrl: string | undefined | null,
    source: BrandLogoSource,
    score: number,
  ) => {
    const resolved = resolveLogoCandidateUrl(rawUrl, origin);
    if (!resolved || TRACKING_OR_NOISE_IMG_RE.test(resolved)) return;
    const key = resolved.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ url: resolved, source, score });
  };

  if (html && html.trim().length > 0) {
    const $ = load(html);

    // 1. High-res Apple Touch Icon (usually crisp 180x180 square brand mark)
    $('link[rel="apple-touch-icon"], link[rel="apple-touch-icon-precomposed"]').each((_, el) => {
      const href = $(el).attr("href");
      const sizes = $(el).attr("sizes");
      if (!href) return;
      pushCandidate(href, "apple-touch-icon", 92 + Math.min(8, parseIconSizeScore(sizes)));
    });

    // 2. Standard <link rel="icon"> / shortcut icon (SVG or high-res PNG preferred)
    $('link[rel="icon"], link[rel="shortcut icon"]').each((_, el) => {
      const href = $(el).attr("href");
      const sizes = $(el).attr("sizes");
      const type = ($(el).attr("type") || "").toLowerCase();
      if (!href) return;
      const isSvg = type.includes("svg") || /\.svg(?:$|\?)/i.test(href);
      const sizeBonus = parseIconSizeScore(sizes);
      const score = isSvg ? 96 : 82 + sizeBonus;
      pushCandidate(href, "link-icon", score);
    });
  }

  // 3. Universal /favicon.ico fallback
  try {
    const normalizedOrigin = new URL(origin).origin;
    pushCandidate(`${normalizedOrigin}/favicon.ico`, "favicon", 55);
  } catch {
    // ignore malformed origin
  }

  return candidates.sort((a, b) => b.score - a.score);
}

/**
 * Extracts BOTH:
 *  - Full brand logo / wordmark (`logoUrl` / `logoDataUrl`) for Featured Images & Infographics
 *  - Square brand icon (`brandIconUrl` / `brandIconDataUrl`) for 24–48px Studio UI badges
 * Always non-blocking and SSRF-safe.
 */
export async function resolveBrandLogoFromHtml(params: {
  html: string;
  origin: string;
  fetchDataUrl?: boolean;
}): Promise<ResolvedBrandLogo> {
  const logoCandidates = extractBrandLogoCandidates(params.html, params.origin);
  const iconCandidates = extractBrandIconCandidates(params.html, params.origin);
  if (logoCandidates.length === 0 && iconCandidates.length === 0) return {};

  if (params.fetchDataUrl === false) {
    const topLogo = logoCandidates[0];
    const topIcon = iconCandidates[0];
    return {
      logoUrl: topLogo?.inlineDataUrl ? undefined : topLogo?.url,
      logoDataUrl: topLogo?.inlineDataUrl,
      brandIconUrl: topIcon?.url,
      source: topLogo?.source || topIcon?.source,
    };
  }

  const resolveBest = async (
    candidates: BrandLogoCandidate[],
    maxAttempts: number,
  ): Promise<{ url?: string; dataUrl?: string; source?: BrandLogoSource }> => {
    for (const candidate of candidates.slice(0, maxAttempts)) {
      if (candidate.inlineDataUrl) {
        return { dataUrl: candidate.inlineDataUrl, source: candidate.source };
      }
      const fetched = await fetchSafeBrandLogoDataUrl(candidate.url);
      if (fetched) {
        return { url: fetched.finalUrl, dataUrl: fetched.dataUrl, source: candidate.source };
      }
    }
    const bestExternal = candidates.find((c) => !c.inlineDataUrl);
    return bestExternal ? { url: bestExternal.url, source: bestExternal.source } : {};
  };

  // Fetch full logo & square icon in parallel (bounded, fast, non-blocking)
  const [resolvedLogo, resolvedIcon] = await Promise.all([
    resolveBest(logoCandidates, 4),
    resolveBest(iconCandidates, 3),
  ]);

  return {
    logoUrl: resolvedLogo.url || resolvedIcon.url,
    logoDataUrl: resolvedLogo.dataUrl || resolvedIcon.dataUrl,
    brandIconUrl: resolvedIcon.url || resolvedLogo.url,
    brandIconDataUrl: resolvedIcon.dataUrl || resolvedLogo.dataUrl,
    source: resolvedLogo.source || resolvedIcon.source,
  };
}
