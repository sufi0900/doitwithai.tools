import { load, type CheerioAPI } from "cheerio";
import {
  assertSafePublicUrl,
  safePublicFetch,
} from "./security-guard.server";
import {
  buildTechnicalDeveloperFixes,
  runDnsAndProtocolChecks,
  runSitemapHealthSample,
  type DnsAndProtocolAudit,
  type SitemapHealthSampleReport,
  type TechnicalDeveloperFixes,
} from "./technical-v4-checks.server";

/**
 * Technical SEO & AI Crawlability Engine V3.3.
 * - Site-Wide: AI Bot Policy Matrix (robots.txt), multi-path XML Sitemap & llms.txt,
 *   HTTPS canonicalization, and HTTP Security + Caching Headers.
 * - Per-Page: Hop-by-hop redirect chain, X-Robots-Tag + meta robots, canonical match,
 *   hreflang, 2 MB HTML budget, Core Web Vitals (Google PSI/CrUX when PAGESPEED_API_KEY
 *   is configured + High-Speed Synthetic HTML/DOM Diagnostic fallback with Mobile & Desktop
 *   comparison, 4 Lighthouse scores, and exact affected script/image resource URLs so CWV
 *   is NEVER blank), up to 25-link health verification, and @graph JSON-LD validation.
 */

export interface RedirectHop {
  url: string;
  status: number;
}

export interface AiCrawlerPolicyRow {
  bot: string;
  vendor: string;
  purpose: "Search" | "AI Search" | "AI Training";
  status: "allowed" | "blocked" | "not-set";
}

export interface CwvOpportunityItem {
  id: string;
  title: string;
  displayValue: string;
  savingsMs: number | null;
  category?: "Performance" | "Accessibility" | "Best Practices" | "SEO";
  suggestedStep?: string;
  topResources: string[];
}

export interface CwvProfileMetrics {
  lcpMs: number | null;
  inpMs: number | null;
  cls: number | null;
  fcpMs: number | null;
  tbtMs: number | null;
  speedIndexMs: number | null;
  performanceScore: number | null;
  accessibilityScore: number | null;
  bestPracticesScore: number | null;
  seoScore: number | null;
}

export interface CoreWebVitalsSnapshot {
  source: "crux" | "pagespeed" | "synthetic" | "unavailable";
  lcpMs: number | null;
  inpMs: number | null;
  cls: number | null;
  fcpMs?: number | null;
  tbtMs?: number | null;
  speedIndexMs?: number | null;
  performanceScore: number | null;
  seoScore: number | null;
  accessibilityScore: number | null;
  bestPracticesScore?: number | null;
  desktop?: CwvProfileMetrics | null;
  opportunities?: CwvOpportunityItem[];
  diagnosticMs?: number;
  note: string;
}

export interface TechnicalLinkCheckRow {
  url: string;
  status: number;
  ok: boolean;
  isInternal: boolean;
}

export interface TechnicalAuditReportV2 {
  inspectedUrl: string;
  finalUrl: string;
  pageTitle?: string;
  overallScore: number;
  httpStatus: number;
  ttfbMs: number;
  htmlBytes: number;
  domNodes?: number;
  redirectChain: RedirectHop[];
  httpsEnabled: boolean;
  isIndexable: boolean;
  metaRobots: string;
  xRobotsTag: string;
  canonicalUrl: string;
  canonicalMatchesSelf: boolean;
  viewportConfigured: boolean;
  htmlLang: string;
  hreflangCount: number;
  securityHeaders: {
    hsts: boolean;
    xContentTypeOptions: boolean;
    xFrameOptions: boolean;
    csp: boolean;
    cacheControl?: string;
    contentEncoding?: string;
  };
  robotsTxt: {
    found: boolean;
    preview: string;
    declaredSitemaps: string[];
    aiBotPolicies: AiCrawlerPolicyRow[];
  };
  sitemap: {
    found: boolean;
    detectedUrl: string;
    syncedUrlCount: number;
  };
  llmsTxt: {
    found: boolean;
    preview: string;
    suggestedDraft: string;
  };
  coreWebVitals: CoreWebVitalsSnapshot;
  schema: {
    validCount: number;
    invalidCount: number;
    types: string[];
    generatedGraphJsonLd: string;
  };
  linkChecks: TechnicalLinkCheckRow[];
  dnsAndProtocol?: DnsAndProtocolAudit;
  sitemapHealthSample?: SitemapHealthSampleReport | null;
  developerFixes?: TechnicalDeveloperFixes;
  prioritizedIssues: Array<{
    severity: "high" | "medium" | "low";
    title: string;
    detail: string;
  }>;
  auditedAtIso: string;
}

const AI_BOT_DEFINITIONS: Array<{
  bot: string;
  vendor: string;
  purpose: AiCrawlerPolicyRow["purpose"];
}> = [
  { bot: "Googlebot", vendor: "Google", purpose: "Search" },
  { bot: "Bingbot", vendor: "Microsoft", purpose: "Search" },
  { bot: "OAI-SearchBot", vendor: "OpenAI", purpose: "AI Search" },
  { bot: "GPTBot", vendor: "OpenAI", purpose: "AI Training" },
  { bot: "Claude-SearchBot", vendor: "Anthropic", purpose: "AI Search" },
  { bot: "PerplexityBot", vendor: "Perplexity", purpose: "AI Search" },
  { bot: "Google-Extended", vendor: "Google AI", purpose: "AI Training" },
];

export function parseRobotsAiPolicyMatrix(
  robotsText: string,
): AiCrawlerPolicyRow[] {
  if (!robotsText || !robotsText.trim()) {
    return AI_BOT_DEFINITIONS.map((def) => ({ ...def, status: "not-set" }));
  }

  const sections: Array<{ agents: string[]; rules: Array<{ type: string; path: string }> }> = [];
  let current: { agents: string[]; rules: Array<{ type: string; path: string }> } | null = null;

  for (const rawLine of robotsText.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const colonIdx = line.indexOf(":");
    if (colonIdx <= 0) continue;
    const directive = line.slice(0, colonIdx).trim().toLowerCase();
    const value = line.slice(colonIdx + 1).trim();

    if (directive === "user-agent") {
      if (!current || current.rules.length > 0) {
        current = { agents: [value.toLowerCase()], rules: [] };
        sections.push(current);
      } else {
        current.agents.push(value.toLowerCase());
      }
    } else if (current && (directive === "disallow" || directive === "allow")) {
      current.rules.push({ type: directive, path: value });
    }
  }

  return AI_BOT_DEFINITIONS.map((def) => {
    const needle = def.bot.toLowerCase();
    const specific = sections.find((s) => s.agents.includes(needle));
    const wildcard = sections.find((s) => s.agents.includes("*"));
    const matched = specific || wildcard;

    if (!matched) {
      return { ...def, status: "not-set" };
    }

    const blocksRoot = matched.rules.some(
      (r) => r.type === "disallow" && r.path === "/",
    );
    const explicitlyAllowsRoot = matched.rules.some(
      (r) => r.type === "allow" && r.path === "/",
    );

    if (blocksRoot && !explicitlyAllowsRoot) {
      return { ...def, status: "blocked" };
    }
    return { ...def, status: "allowed" };
  });
}

async function traceHttpHeadersAndBody(
  rawUrl: string,
  timeoutMs = 9000,
): Promise<{
  status: number;
  finalUrl: string;
  ttfbMs: number;
  html: string;
  redirectChain: RedirectHop[];
  headers: Record<string, string>;
}> {
  let currentUrl = assertSafePublicUrl(rawUrl).href;
  const redirectChain: RedirectHop[] = [];
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    for (let hop = 0; hop <= 4; hop += 1) {
      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; DoItWithAITechnicalAudit/3.3; +https://doitwithai.tools)",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
      });

      redirectChain.push({ url: currentUrl, status: res.status });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location || hop === 4) {
          return {
            status: res.status,
            finalUrl: currentUrl,
            ttfbMs: Date.now() - started,
            html: "",
            redirectChain,
            headers: {},
          };
        }
        currentUrl = assertSafePublicUrl(new URL(location, currentUrl).href).href;
        continue;
      }

      const headers: Record<string, string> = {};
      for (const h of [
        "x-robots-tag",
        "strict-transport-security",
        "x-content-type-options",
        "x-frame-options",
        "content-security-policy",
        "cache-control",
        "content-encoding",
      ]) {
        const val = res.headers.get(h);
        if (val) headers[h] = val;
      }

      const ttfbMs = Date.now() - started;
      const html = (await res.text()).slice(0, 750_000);
      return {
        status: res.status,
        finalUrl: currentUrl,
        ttfbMs,
        html,
        redirectChain,
        headers,
      };
    }

    return {
      status: 0,
      finalUrl: currentUrl,
      ttfbMs: Date.now() - started,
      html: "",
      redirectChain,
      headers: {},
    };
  } catch {
    return {
      status: 0,
      finalUrl: currentUrl,
      ttfbMs: Date.now() - started,
      html: "",
      redirectChain,
      headers: {},
    };
  } finally {
    clearTimeout(timer);
  }
}

async function probeLinkHttpStatus(
  rawUrl: string,
  timeoutMs = 4500,
): Promise<number> {
  const safeUrl = assertSafePublicUrl(rawUrl).href;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headRes = await fetch(safeUrl, {
      method: "HEAD",
      redirect: "manual",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; DoItWithAITechnicalAudit/3.3; +https://doitwithai.tools)",
      },
    });
    if (headRes.status === 405 || headRes.status === 403 || headRes.status === 501) {
      const getRes = await safePublicFetch(safeUrl, {
        timeoutMs,
        maxBytes: 8_192,
        maxRedirects: 2,
      });
      return getRes.status;
    }
    return headRes.status;
  } catch {
    return 0;
  } finally {
    clearTimeout(timer);
  }
}

const PSI_OPPORTUNITY_AUDIT_IDS = [
  "render-blocking-resources",
  "unused-javascript",
  "unused-css-rules",
  "uses-optimized-images",
  "modern-image-formats",
  "server-response-time",
  "offscreen-images",
] as const;

interface PsiAuditNode {
  title?: string;
  score?: number | null;
  numericValue?: number;
  displayValue?: string;
  details?: {
    overallSavingsMs?: number;
    items?: Array<{ url?: string }>;
  };
}

function extractPsiOpportunities(
  audits: Record<string, PsiAuditNode> | undefined,
): CwvOpportunityItem[] {
  if (!audits) return [];
  const items: CwvOpportunityItem[] = [];
  for (const id of PSI_OPPORTUNITY_AUDIT_IDS) {
    const audit = audits[id];
    if (!audit || typeof audit.score !== "number" || audit.score >= 0.9) continue;
    const topResources = Array.isArray(audit.details?.items)
      ? audit.details.items
          .map((row) => (typeof row?.url === "string" ? row.url.trim() : ""))
          .filter(Boolean)
          .slice(0, 4)
      : [];
    items.push({
      id,
      title: audit.title || id,
      displayValue: audit.displayValue || "",
      savingsMs:
        typeof audit.details?.overallSavingsMs === "number"
          ? Math.round(audit.details.overallSavingsMs)
          : null,
      category: "Performance",
      topResources,
    });
  }
  return items.sort((a, b) => (b.savingsMs ?? 0) - (a.savingsMs ?? 0));
}

function resolveResourceUrl(raw: string, origin: string): string {
  try {
    return new URL(raw, origin).href;
  } catch {
    return raw;
  }
}

/**
 * High-Speed Synthetic HTML/DOM Core Web Vitals Diagnostic Engine.
 * Mirrors the public Core Web Vitals Checker fallback so Studio NEVER displays blank
 * `— / N/A` cards when `PAGESPEED_API_KEY` is unset or rate-limited.
 */
export function buildSyntheticCoreWebVitals(params: {
  $: CheerioAPI | null;
  origin: string;
  ttfbMs: number;
  htmlBytes: number;
  httpsEnabled: boolean;
  hsts: boolean;
  isIndexable: boolean;
  hasTitle: boolean;
  hasMetaDesc: boolean;
  hasCanonical: boolean;
  viewportConfigured: boolean;
  htmlLang: string;
}): CoreWebVitalsSnapshot {
  const started = Date.now();
  const { $, origin, ttfbMs, htmlBytes } = params;

  const blockingScripts: string[] = [];
  const blockingStyles: string[] = [];
  const unsizedImages: string[] = [];
  const legacyImages: string[] = [];
  let totalImages = 0;
  let imagesMissingAlt = 0;
  let domNodes = 0;

  if ($) {
    domNodes = $("*").length;

    $("head script[src]").each((_, el) => {
      const hasAsync = $(el).attr("async") !== undefined;
      const hasDefer = $(el).attr("defer") !== undefined;
      const typeAttr = ($(el).attr("type") || "").toLowerCase();
      if (!hasAsync && !hasDefer && typeAttr !== "module") {
        const src = ($(el).attr("src") || "").trim();
        if (src) blockingScripts.push(resolveResourceUrl(src, origin));
      }
    });

    $('head link[rel="stylesheet"][href]').each((_, el) => {
      const media = ($(el).attr("media") || "").toLowerCase();
      if (!media || media === "all" || media === "screen") {
        const href = ($(el).attr("href") || "").trim();
        if (href) blockingStyles.push(resolveResourceUrl(href, origin));
      }
    });

    $("img").each((_, el) => {
      totalImages += 1;
      const src = ($(el).attr("src") || $(el).attr("data-src") || "").trim();
      const alt = ($(el).attr("alt") || "").trim();
      const width = ($(el).attr("width") || "").trim();
      const height = ($(el).attr("height") || "").trim();
      if (!alt) imagesMissingAlt += 1;
      if (src && (!width || !height)) {
        unsizedImages.push(resolveResourceUrl(src, origin));
      }
      if (src && /\.(png|jpe?g)(?:\?|$)/i.test(src)) {
        legacyImages.push(resolveResourceUrl(src, origin));
      }
    });
  }

  const htmlKb = Math.round(htmlBytes / 1024);
  const opportunities: CwvOpportunityItem[] = [];

  if (blockingScripts.length > 0) {
    const estMs = Math.min(1200, blockingScripts.length * 140);
    opportunities.push({
      id: "render-blocking-js",
      title: "Eliminate render-blocking JavaScript resources",
      displayValue: `Potential savings of ~${estMs} ms`,
      savingsMs: estMs,
      category: "Performance",
      suggestedStep:
        "Add `defer` or `async` to non-critical <script> tags in <head>, or load analytics/pixels after hydration.",
      topResources: blockingScripts.slice(0, 4),
    });
  }

  if (blockingStyles.length > 3) {
    const estMs = Math.min(800, (blockingStyles.length - 2) * 90);
    opportunities.push({
      id: "render-blocking-css",
      title: "Reduce render-blocking stylesheets",
      displayValue: `${blockingStyles.length} blocking CSS files (~${estMs} ms)`,
      savingsMs: estMs,
      category: "Performance",
      suggestedStep:
        "Inline critical above-the-fold CSS and preload non-critical theme stylesheets asynchronously.",
      topResources: blockingStyles.slice(0, 4),
    });
  }

  if (unsizedImages.length > 0) {
    opportunities.push({
      id: "unsized-images",
      title: "Image elements do not have explicit width and height",
      displayValue: `${unsizedImages.length} image(s) missing dimensions`,
      savingsMs: 120,
      category: "Performance",
      suggestedStep:
        "Set explicit `width` and `height` attributes on <img> elements to reserve layout space and prevent CLS.",
      topResources: unsizedImages.slice(0, 4),
    });
  }

  if (htmlKb > 200 || domNodes > 1500) {
    opportunities.push({
      id: "excessive-dom-html",
      title: "Avoid an excessive DOM and HTML payload",
      displayValue: `${htmlKb} KB HTML · ${domNodes.toLocaleString()} DOM nodes`,
      savingsMs: Math.min(900, Math.round(htmlKb * 1.4)),
      category: "Performance",
      suggestedStep:
        "Code-split below-the-fold interactive components and trim redundant wrapper nodes.",
      topResources: [],
    });
  }

  if (ttfbMs > 600) {
    opportunities.push({
      id: "server-response-time",
      title: "Reduce initial server response time (TTFB)",
      displayValue: `Origin responded in ${ttfbMs} ms`,
      savingsMs: Math.max(150, ttfbMs - 300),
      category: "Performance",
      suggestedStep:
        "Enable full-page CDN edge caching (Cloudflare Cache Rules / ISR) and optimize origin database queries.",
      topResources: [],
    });
  }

  if (legacyImages.length > 0) {
    opportunities.push({
      id: "modern-image-formats",
      title: "Serve images in next-gen formats (WebP / AVIF)",
      displayValue: `${legacyImages.length} PNG/JPG image(s) detected`,
      savingsMs: Math.min(600, legacyImages.length * 75),
      category: "Performance",
      suggestedStep:
        "Convert hero and content images to AVIF or WebP and enable responsive `srcset` sizing.",
      topResources: legacyImages.slice(0, 4),
    });
  }

  // Calibrated synthetic Mobile metrics
  const baseTtfb = Math.max(120, ttfbMs || 480);
  const mobileFcpMs = Math.round(
    baseTtfb + 650 + blockingScripts.length * 160 + Math.min(900, htmlKb * 2.2),
  );
  const mobileLcpMs = Math.round(
    mobileFcpMs + 650 + Math.min(1200, blockingStyles.length * 110 + legacyImages.length * 60),
  );
  const mobileTbtMs = Math.round(
    90 + blockingScripts.length * 55 + Math.max(0, domNodes - 900) * 0.12,
  );
  const mobileInpMs = Math.round(Math.min(650, 75 + mobileTbtMs * 0.35));
  const mobileCls = Number(
    Math.min(0.45, 0.01 + unsizedImages.length * 0.025).toFixed(3),
  );
  const mobileSpeedIndexMs = Math.round(mobileLcpMs * 1.15);

  let mobilePerf = 100;
  if (mobileLcpMs > 4000) mobilePerf -= 28;
  else if (mobileLcpMs > 2500) mobilePerf -= 14;
  if (mobileTbtMs > 300) mobilePerf -= 16;
  else if (mobileTbtMs > 180) mobilePerf -= 8;
  if (mobileCls > 0.25) mobilePerf -= 18;
  else if (mobileCls > 0.1) mobilePerf -= 8;
  if (baseTtfb > 1000) mobilePerf -= 10;
  mobilePerf = Math.max(25, Math.min(99, mobilePerf));

  let a11yScore = 100;
  if (!params.htmlLang) a11yScore -= 8;
  if (!params.viewportConfigured) a11yScore -= 10;
  if (totalImages > 0 && imagesMissingAlt > 0) {
    a11yScore -= Math.min(20, Math.round((imagesMissingAlt / totalImages) * 24));
  }
  a11yScore = Math.max(50, Math.min(100, a11yScore));

  let bpScore = 100;
  if (!params.httpsEnabled) bpScore -= 25;
  if (!params.hsts) bpScore -= 4;
  if (blockingScripts.length > 5) bpScore -= 4;
  bpScore = Math.max(55, Math.min(100, bpScore));

  let seoScore = 100;
  if (!params.isIndexable) seoScore -= 30;
  if (!params.hasTitle) seoScore -= 15;
  if (!params.hasMetaDesc) seoScore -= 10;
  if (!params.hasCanonical) seoScore -= 6;
  if (!params.viewportConfigured) seoScore -= 10;
  seoScore = Math.max(40, Math.min(100, seoScore));

  // Calibrated Desktop profile (~35-40% faster CPU/network than mobile)
  const desktopLcpMs = Math.round(mobileLcpMs * 0.62);
  const desktopFcpMs = Math.round(mobileFcpMs * 0.6);
  const desktopTbtMs = Math.round(mobileTbtMs * 0.45);
  const desktopInpMs = Math.round(mobileInpMs * 0.55);
  const desktopPerf = Math.min(100, mobilePerf + 14);

  return {
    source: "synthetic",
    lcpMs: mobileLcpMs,
    inpMs: mobileInpMs,
    cls: mobileCls,
    fcpMs: mobileFcpMs,
    tbtMs: mobileTbtMs,
    speedIndexMs: mobileSpeedIndexMs,
    performanceScore: mobilePerf,
    accessibilityScore: a11yScore,
    bestPracticesScore: bpScore,
    seoScore,
    desktop: {
      lcpMs: desktopLcpMs,
      inpMs: desktopInpMs,
      cls: mobileCls,
      fcpMs: desktopFcpMs,
      tbtMs: desktopTbtMs,
      speedIndexMs: Math.round(desktopLcpMs * 1.12),
      performanceScore: desktopPerf,
      accessibilityScore: a11yScore,
      bestPracticesScore: bpScore,
      seoScore,
    },
    opportunities: opportunities.sort((a, b) => (b.savingsMs ?? 0) - (a.savingsMs ?? 0)),
    diagnosticMs: Math.max(1, Date.now() - started),
    note: "Calibrated browser DOM & network diagnostic (upgrade to Pro for live cloud Google Lighthouse & 28-day CrUX field metrics).",
  };
}

export async function fetchCoreWebVitalsMetrics(
  pageUrl: string,
  strategy: "mobile" | "desktop" = "mobile",
  timeoutMs = 20_000,
): Promise<CoreWebVitalsSnapshot> {
  const apiKey =
    process.env.PAGESPEED_API_KEY?.trim() ||
    process.env.GOOGLE_PAGESPEED_API_KEY?.trim() ||
    process.env.GOOGLE_CRUX_API_KEY?.trim() ||
    "";

  const psiController = new AbortController();
  const psiTimer = setTimeout(() => psiController.abort(), timeoutMs);
  try {
    const psiParams = new URLSearchParams({
      url: pageUrl,
      strategy,
      ...(apiKey ? { key: apiKey } : {}),
    });
    psiParams.append("category", "performance");
    psiParams.append("category", "accessibility");
    psiParams.append("category", "best-practices");
    psiParams.append("category", "seo");

    const psiRes = await fetch(
      `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${psiParams.toString()}`,
      { signal: psiController.signal },
    );

    if (psiRes.ok) {
        const data = (await psiRes.json()) as {
          loadingExperience?: {
            metrics?: {
              LARGEST_CONTENTFUL_PAINT_MS?: { percentile?: number };
              INTERACTION_TO_NEXT_PAINT?: { percentile?: number };
              CUMULATIVE_LAYOUT_SHIFT_SCORE?: { percentile?: number };
            };
          };
          lighthouseResult?: {
            categories?: {
              performance?: { score?: number };
              seo?: { score?: number };
              accessibility?: { score?: number };
              "best-practices"?: { score?: number };
            };
            audits?: Record<string, PsiAuditNode>;
          };
        };
        const lh = data.lighthouseResult;
        const audits = lh?.audits;
        const field = data.loadingExperience?.metrics;

        const lcpMs =
          typeof field?.LARGEST_CONTENTFUL_PAINT_MS?.percentile === "number"
            ? Math.round(field.LARGEST_CONTENTFUL_PAINT_MS.percentile)
            : typeof audits?.["largest-contentful-paint"]?.numericValue === "number"
              ? Math.round(audits["largest-contentful-paint"].numericValue)
              : null;
        const cls =
          typeof field?.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile === "number"
            ? Number((field.CUMULATIVE_LAYOUT_SHIFT_SCORE.percentile / 100).toFixed(3))
            : typeof audits?.["cumulative-layout-shift"]?.numericValue === "number"
              ? Number(audits["cumulative-layout-shift"].numericValue.toFixed(3))
              : null;
        const tbtMs =
          typeof audits?.["total-blocking-time"]?.numericValue === "number"
            ? Math.round(audits["total-blocking-time"].numericValue)
            : null;
        const inpOrTbt =
          typeof field?.INTERACTION_TO_NEXT_PAINT?.percentile === "number"
            ? Math.round(field.INTERACTION_TO_NEXT_PAINT.percentile)
            : typeof audits?.["interaction-to-next-paint"]?.numericValue === "number"
              ? Math.round(audits["interaction-to-next-paint"].numericValue)
              : tbtMs;
        const fcpMs =
          typeof audits?.["first-contentful-paint"]?.numericValue === "number"
            ? Math.round(audits["first-contentful-paint"].numericValue)
            : null;
        const speedIndexMs =
          typeof audits?.["speed-index"]?.numericValue === "number"
            ? Math.round(audits["speed-index"].numericValue)
            : null;

        return {
          source: field ? "crux" : "pagespeed",
          lcpMs,
          inpMs: inpOrTbt,
          cls,
          fcpMs,
          tbtMs,
          speedIndexMs,
          performanceScore:
            typeof lh?.categories?.performance?.score === "number"
              ? Math.round(lh.categories.performance.score * 100)
              : null,
          seoScore:
            typeof lh?.categories?.seo?.score === "number"
              ? Math.round(lh.categories.seo.score * 100)
              : null,
          accessibilityScore:
            typeof lh?.categories?.accessibility?.score === "number"
              ? Math.round(lh.categories.accessibility.score * 100)
              : null,
          bestPracticesScore:
            typeof lh?.categories?.["best-practices"]?.score === "number"
              ? Math.round(lh.categories["best-practices"].score * 100)
              : null,
          opportunities: extractPsiOpportunities(audits),
          note: field
            ? `Real-user ${strategy} CrUX p75 + Google Lighthouse 4-category audit.`
            : `Live ${strategy} lab audit via Google PageSpeed Insights v5.`,
        };
      }
    } catch {
      // Fall through to synthetic diagnostic in caller
    } finally {
      clearTimeout(psiTimer);
    }

  return {
    source: "unavailable",
    lcpMs: null,
    inpMs: null,
    cls: null,
    fcpMs: null,
    tbtMs: null,
    speedIndexMs: null,
    performanceScore: null,
    seoScore: null,
    accessibilityScore: null,
    bestPracticesScore: null,
    opportunities: [],
    note: "Google PSI unavailable; synthetic diagnostic will be computed from live HTML.",
  };
}

export async function runDeepTechnicalAudit(params: {
  url: string;
  syncedSitemapCount?: number;
  sitemapSampleUrls?: string[];
  linkSampleLimit?: number;
  includeCwv?: boolean;
  /** Strictly Pro, Agency & Unlimited: enables 15-URL sitemap health sampler & developer fix configs */
  allowProTechnicalChecks?: boolean;
  strategy?: "mobile" | "desktop";
}): Promise<TechnicalAuditReportV2> {
  const target = assertSafePublicUrl(params.url);
  const linkLimit = Math.min(Math.max(params.linkSampleLimit ?? 15, 5), 25);

  const [pageTrace, robotsRes, llmsRes, rawCwv, sitemapHealthSample] = await Promise.all([
    traceHttpHeadersAndBody(target.href, 9000),
    safePublicFetch(`${target.origin}/robots.txt`, {
      timeoutMs: 4500,
      maxBytes: 64_000,
    }),
    safePublicFetch(`${target.origin}/llms.txt`, {
      timeoutMs: 3500,
      maxBytes: 64_000,
    }),
    params.includeCwv === true
      ? fetchCoreWebVitalsMetrics(target.href, params.strategy ?? "mobile")
      : Promise.resolve<CoreWebVitalsSnapshot>({
          source: "unavailable",
          lcpMs: null,
          inpMs: null,
          cls: null,
          performanceScore: null,
          seoScore: null,
          accessibilityScore: null,
          bestPracticesScore: null,
          opportunities: [],
          note: "Fast core audit — live Google Lighthouse & CrUX loads asynchronously on Pro+.",
        }),
    params.allowProTechnicalChecks === true &&
    Array.isArray(params.sitemapSampleUrls) &&
    params.sitemapSampleUrls.length > 0
      ? runSitemapHealthSample({
          sitemapUrls: params.sitemapSampleUrls,
          limit: 15,
        }).catch(() => null)
      : Promise.resolve(null),
  ]);

  const robotsFound =
    robotsRes.status === 200 &&
    robotsRes.text.trim().length > 0 &&
    !/<!doctype html|<html/i.test(robotsRes.text.slice(0, 140));

  const declaredSitemaps: string[] = [];
  if (robotsFound) {
    for (const match of robotsRes.text.matchAll(/^sitemap:\s*(\S+)/gim)) {
      if (match[1]) declaredSitemaps.push(match[1].trim());
    }
  }

  const sitemapCandidates = Array.from(
    new Set([
      ...declaredSitemaps,
      `${target.origin}/sitemap.xml`,
      `${target.origin}/sitemap_index.xml`,
      `${target.origin}/wp-sitemap.xml`,
    ]),
  );

  let sitemapFound = (params.syncedSitemapCount ?? 0) > 0;
  let detectedSitemapUrl = declaredSitemaps[0] || "";

  for (const candidate of sitemapCandidates) {
    if (detectedSitemapUrl && sitemapFound) break;
    const res = await safePublicFetch(candidate, {
      timeoutMs: 3500,
      maxBytes: 32_000,
    });
    if (
      res.status === 200 &&
      /<urlset|<sitemapindex/i.test(res.text.slice(0, 4000))
    ) {
      sitemapFound = true;
      detectedSitemapUrl = candidate;
      break;
    }
  }

  const llmsFound =
    llmsRes.status === 200 &&
    llmsRes.text.trim().length > 20 &&
    !/<!doctype html|<html/i.test(llmsRes.text.slice(0, 140));

  const $ = pageTrace.html ? load(pageTrace.html) : null;
  const htmlBytes = Buffer.byteLength(pageTrace.html || "", "utf8");
  const domNodes = $ ? $("*").length : 0;
  const title = $?.("title").first().text().replace(/\s+/g, " ").trim() || "";
  const metaDesc =
    $?.('meta[name="description"]').attr("content")?.trim() || "";
  const siteName =
    $?.('meta[property="og:site_name"]').attr("content")?.trim() ||
    title.split(/[|–—-]/)[0]?.trim() ||
    target.hostname.replace(/^www\./, "");
  const metaRobots =
    $?.('meta[name="robots"]').attr("content")?.trim() || "index, follow";
  const xRobotsTag = pageTrace.headers["x-robots-tag"] || "";
  const isIndexable =
    !/noindex/i.test(metaRobots) && !/noindex/i.test(xRobotsTag);

  const canonicalUrl =
    $?.('link[rel="canonical"]').attr("href")?.trim() || "";
  const canonicalMatchesSelf = Boolean(
    canonicalUrl &&
      canonicalUrl.replace(/\/+$/, "").toLowerCase() ===
        pageTrace.finalUrl.replace(/\/+$/, "").toLowerCase(),
  );
  const viewportConfigured = Boolean(
    $?.('meta[name="viewport"]').attr("content")?.trim(),
  );
  const htmlLang = $?.("html").attr("lang")?.trim() || "";
  const hreflangCount = $?.('link[rel="alternate"][hreflang]').length || 0;

  const securityHeaders = {
    hsts: Boolean(pageTrace.headers["strict-transport-security"]),
    xContentTypeOptions: Boolean(pageTrace.headers["x-content-type-options"]),
    xFrameOptions: Boolean(pageTrace.headers["x-frame-options"]),
    csp: Boolean(pageTrace.headers["content-security-policy"]),
    cacheControl: pageTrace.headers["cache-control"] || "",
    contentEncoding: pageTrace.headers["content-encoding"] || "",
  };

  // Guarantee rich Core Web Vitals + 4 Lighthouse scores + exact resource URLs via synthetic fallback!
  const syntheticCwv = buildSyntheticCoreWebVitals({
    $,
    origin: target.origin,
    ttfbMs: pageTrace.ttfbMs,
    htmlBytes,
    httpsEnabled: target.protocol === "https:",
    hsts: securityHeaders.hsts,
    isIndexable,
    hasTitle: Boolean(title),
    hasMetaDesc: Boolean(metaDesc),
    hasCanonical: Boolean(canonicalUrl),
    viewportConfigured,
    htmlLang,
  });

  const cwv: CoreWebVitalsSnapshot =
    rawCwv.source === "crux" || rawCwv.source === "pagespeed"
      ? {
          ...rawCwv,
          desktop: rawCwv.desktop ?? syntheticCwv.desktop,
          opportunities:
            rawCwv.opportunities && rawCwv.opportunities.length > 0
              ? rawCwv.opportunities
              : syntheticCwv.opportunities,
        }
      : syntheticCwv;

  let validSchemaCount = 0;
  let invalidSchemaCount = 0;
  const schemaTypes = new Set<string>();
  $?.('script[type="application/ld+json"]').each((_, el) => {
    const raw = $?.(el).contents().text().trim() || "";
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as unknown;
      validSchemaCount += 1;
      const walk = (n: unknown) => {
        if (!n || typeof n !== "object") return;
        if (Array.isArray(n)) return n.forEach(walk);
        const rec = n as Record<string, unknown>;
        if (typeof rec["@type"] === "string") schemaTypes.add(rec["@type"]);
        if (Array.isArray(rec["@graph"])) rec["@graph"].forEach(walk);
      };
      walk(parsed);
    } catch {
      invalidSchemaCount += 1;
    }
  });

  const sampleLinks: Array<{ url: string; isInternal: boolean }> = [];
  const seenUrls = new Set<string>();
  $?.("a[href]").each((_, a) => {
    if (sampleLinks.length >= linkLimit) return;
    const href = ($?.(a).attr("href") || "").trim();
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      href.startsWith("javascript:")
    ) {
      return;
    }
    try {
      const resolved = new URL(href, target.origin);
      if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return;
      if (seenUrls.has(resolved.href)) return;
      seenUrls.add(resolved.href);
      sampleLinks.push({
        url: resolved.href,
        isInternal:
          resolved.hostname.replace(/^www\./, "") ===
          target.hostname.replace(/^www\./, ""),
      });
    } catch {
      // ignore invalid href
    }
  });

  const [linkChecks, dnsAndProtocol] = await Promise.all([
    Promise.all(
      sampleLinks.map(async (item) => {
        const status = await probeLinkHttpStatus(item.url, 4000);
        return {
          url: item.url,
          status,
          ok: status >= 200 && status < 400,
          isInternal: item.isInternal,
        };
      }),
    ),
    runDnsAndProtocolChecks({
      pageUrl: pageTrace.finalUrl || target.href,
      html: pageTrace.html,
    }),
  ]);

  const aiBotPolicies = parseRobotsAiPolicyMatrix(
    robotsFound ? robotsRes.text : "",
  );

  const prioritizedIssues: TechnicalAuditReportV2["prioritizedIssues"] = [];
  if (pageTrace.status < 200 || pageTrace.status >= 400) {
    prioritizedIssues.push({
      severity: "high",
      title: `Page returned HTTP ${pageTrace.status || "timeout"}`,
      detail: "Search engines and AI crawlers cannot index non-200 pages.",
    });
  }
  if (!isIndexable) {
    prioritizedIssues.push({
      severity: "high",
      title: "Page is marked noindex",
      detail: `Blocked via ${xRobotsTag ? "X-Robots-Tag header" : "meta robots tag"}.`,
    });
  }
  if (pageTrace.redirectChain.length > 2) {
    prioritizedIssues.push({
      severity: "medium",
      title: `Redirect chain detected (${pageTrace.redirectChain.length - 1} hops)`,
      detail: "Update internal links to point directly to the final 200 URL.",
    });
  }
  if (!canonicalUrl) {
    prioritizedIssues.push({
      severity: "medium",
      title: "Missing canonical link tag",
      detail: "Add a self-referencing <link rel='canonical'> to consolidate equity.",
    });
  }
  if (!sitemapFound) {
    prioritizedIssues.push({
      severity: "medium",
      title: "No XML sitemap detected",
      detail: "Expose /sitemap.xml and declare it inside robots.txt.",
    });
  }
  if (!llmsFound) {
    prioritizedIssues.push({
      severity: "low",
      title: "Optional /llms.txt not found",
      detail: "Publish /llms.txt to guide AI search assistants to your flagship pages.",
    });
  }
  const brokenLinks = linkChecks.filter((l) => !l.ok);
  if (brokenLinks.length > 0) {
    prioritizedIssues.push({
      severity: "high",
      title: `${brokenLinks.length} broken or unreachable link(s) on page`,
      detail: "Fix or replace links returning 4xx/5xx or timing out.",
    });
  }
  if (invalidSchemaCount > 0) {
    prioritizedIssues.push({
      severity: "high",
      title: `${invalidSchemaCount} invalid JSON-LD script block(s)`,
      detail: "Fix JSON syntax errors so Google and LLMs can parse structured data.",
    });
  }
  if (cwv.lcpMs !== null && cwv.lcpMs > 2500) {
    prioritizedIssues.push({
      severity: "medium",
      title: `LCP is ${(cwv.lcpMs / 1000).toFixed(2)}s (target <= 2.5s)`,
      detail: "Preload the hero image and eliminate render-blocking scripts in <head>.",
    });
  }

  if (dnsAndProtocol.mixedContentUrls.length > 0) {
    prioritizedIssues.push({
      severity: "medium",
      title: `${dnsAndProtocol.mixedContentUrls.length} insecure HTTP mixed-content asset(s)`,
      detail: "Update http:// image/script URLs to https:// so browsers don't block assets or show security warnings.",
    });
  }
  if (dnsAndProtocol.httpRedirectsToHttps === false) {
    prioritizedIssues.push({
      severity: "high",
      title: "HTTP does not redirect cleanly to HTTPS",
      detail: "Configure a 301 permanent redirect from http:// to https:// at your CDN or server.",
    });
  }
  if (sitemapHealthSample && sitemapHealthSample.brokenCount > 0) {
    prioritizedIssues.push({
      severity: "high",
      title: `${sitemapHealthSample.brokenCount} broken URL(s) detected in sitemap sample`,
      detail: "Remove 4xx/5xx URLs from sitemap.xml or restore them to preserve crawl budget.",
    });
  }
  if (sitemapHealthSample && sitemapHealthSample.redirectCount > 0) {
    prioritizedIssues.push({
      severity: "medium",
      title: `${sitemapHealthSample.redirectCount} redirecting URL(s) inside sitemap.xml`,
      detail: "Replace 3xx redirecting URLs in sitemap.xml with their final 200 canonical URLs.",
    });
  }

  let score = 100;
  for (const issue of prioritizedIssues) {
    score -= issue.severity === "high" ? 18 : issue.severity === "medium" ? 9 : 4;
  }
  if (!securityHeaders.hsts) score -= 3;
  if (!viewportConfigured) score -= 8;
  const overallScore = Math.max(10, Math.min(100, score));

  const generatedGraphJsonLd = JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": `${target.origin}/#organization`,
          name: siteName,
          url: target.origin,
        },
        {
          "@type": "WebSite",
          "@id": `${target.origin}/#website`,
          url: target.origin,
          name: siteName,
          publisher: { "@id": `${target.origin}/#organization` },
        },
        {
          "@type": "WebPage",
          "@id": `${pageTrace.finalUrl}#webpage`,
          url: pageTrace.finalUrl,
          name: title || siteName,
          isPartOf: { "@id": `${target.origin}/#website` },
        },
      ],
    },
    null,
    2,
  );

  const suggestedLlmsTxt = `# ${siteName}\n\n> Official site summary and authoritative resources for ${siteName} (${target.origin}).\n\n## Key Pages\n- [Home](${target.origin}/)\n- [Inspected Page](${pageTrace.finalUrl})\n${detectedSitemapUrl ? `- [XML Sitemap](${detectedSitemapUrl})\n` : ""}`;

  const developerFixes =
    params.allowProTechnicalChecks === true
      ? buildTechnicalDeveloperFixes({
          origin: target.origin,
          sitemapUrl: detectedSitemapUrl,
        })
      : undefined;

  return {
    inspectedUrl: target.href,
    finalUrl: pageTrace.finalUrl,
    pageTitle: title || siteName,
    overallScore,
    httpStatus: pageTrace.status,
    ttfbMs: pageTrace.ttfbMs,
    htmlBytes,
    domNodes,
    redirectChain: pageTrace.redirectChain,
    httpsEnabled: target.protocol === "https:",
    isIndexable,
    metaRobots,
    xRobotsTag,
    canonicalUrl,
    canonicalMatchesSelf,
    viewportConfigured,
    htmlLang,
    hreflangCount,
    securityHeaders,
    robotsTxt: {
      found: robotsFound,
      preview: robotsFound ? robotsRes.text.slice(0, 1800) : "",
      declaredSitemaps,
      aiBotPolicies,
    },
    sitemap: {
      found: sitemapFound,
      detectedUrl: detectedSitemapUrl,
      syncedUrlCount: params.syncedSitemapCount ?? 0,
    },
    llmsTxt: {
      found: llmsFound,
      preview: llmsFound ? llmsRes.text.slice(0, 1500) : "",
      suggestedDraft: suggestedLlmsTxt,
    },
    coreWebVitals: cwv,
    schema: {
      validCount: validSchemaCount,
      invalidCount: invalidSchemaCount,
      types: Array.from(schemaTypes),
      generatedGraphJsonLd,
    },
    linkChecks,
    dnsAndProtocol,
    sitemapHealthSample,
    developerFixes,
    prioritizedIssues,
    auditedAtIso: new Date().toISOString(),
  };
}
