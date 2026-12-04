import { load } from "cheerio";
import {
  assertSafePublicUrl,
  safePublicFetch,
} from "./security-guard.server";

/**
 * Technical SEO & AI Crawlability Engine ($0 Deterministic HTTP/HTML/CrUX/PSI Core).
 * Covers both:
 * - Layer A (Site-Wide): AI Bot Policy Matrix (robots.txt), multi-path XML Sitemap & llms.txt,
 *   HTTPS canonicalization, and HTTP Security Headers.
 * - Layer B (Per-Page): Hop-by-hop redirect chain, X-Robots-Tag + meta robots, canonical match,
 *   hreflang, 2 MB HTML budget, Google CrUX/PSI Core Web Vitals (LCP, INP, CLS + 4 Lighthouse
 *   scores + prioritized script/image opportunities via PAGESPEED_API_KEY), up to 25-link
 *   health verification, and @graph JSON-LD validation.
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
  topResources: string[];
}

export interface CoreWebVitalsSnapshot {
  source: "crux" | "pagespeed" | "unavailable";
  lcpMs: number | null;
  inpMs: number | null;
  cls: number | null;
  fcpMs?: number | null;
  performanceScore: number | null;
  seoScore: number | null;
  accessibilityScore: number | null;
  bestPracticesScore?: number | null;
  opportunities?: CwvOpportunityItem[];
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
  overallScore: number;
  httpStatus: number;
  ttfbMs: number;
  htmlBytes: number;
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
            "Mozilla/5.0 (compatible; DoItWithAITechnicalAudit/2.0; +https://doitwithai.tools)",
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
          "Mozilla/5.0 (compatible; DoItWithAITechnicalAudit/2.0; +https://doitwithai.tools)",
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
      topResources,
    });
  }
  return items.sort((a, b) => (b.savingsMs ?? 0) - (a.savingsMs ?? 0));
}

/**
 * Fetches real Core Web Vitals via Google's PageSpeed Insights v5 API (4 Lighthouse
 * scores + lab metrics + exact prioritized script/image opportunities) with CrUX p75
 * field data overlay. Uses `PAGESPEED_API_KEY` (matching `/api/ai-tools/core-web-vitals`).
 */
export async function fetchCoreWebVitalsMetrics(
  pageUrl: string,
  strategy: "mobile" | "desktop" = "mobile",
): Promise<CoreWebVitalsSnapshot> {
  const apiKey =
    process.env.PAGESPEED_API_KEY?.trim() ||
    process.env.GOOGLE_PAGESPEED_API_KEY?.trim() ||
    process.env.GOOGLE_CRUX_API_KEY?.trim() ||
    "";

  // 1. Try PageSpeed Insights v5 (returns all 4 Lighthouse rings + exact script/image opportunities)
  const psiController = new AbortController();
  const psiTimer = setTimeout(() => psiController.abort(), 9500);
  try {
    const psiParams = new URLSearchParams({
      url: pageUrl,
      strategy,
    });
    psiParams.append("category", "performance");
    psiParams.append("category", "accessibility");
    psiParams.append("category", "best-practices");
    psiParams.append("category", "seo");
    if (apiKey) psiParams.set("key", apiKey);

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
      const inpOrTbt =
        typeof field?.INTERACTION_TO_NEXT_PAINT?.percentile === "number"
          ? Math.round(field.INTERACTION_TO_NEXT_PAINT.percentile)
          : typeof audits?.["interaction-to-next-paint"]?.numericValue === "number"
            ? Math.round(audits["interaction-to-next-paint"].numericValue)
            : typeof audits?.["total-blocking-time"]?.numericValue === "number"
              ? Math.round(audits["total-blocking-time"].numericValue)
              : null;
      const fcpMs =
        typeof audits?.["first-contentful-paint"]?.numericValue === "number"
          ? Math.round(audits["first-contentful-paint"].numericValue)
          : null;

      return {
        source: field ? "crux" : "pagespeed",
        lcpMs,
        inpMs: inpOrTbt,
        cls,
        fcpMs,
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
          ? `Real-user ${strategy} CrUX p75 + Lighthouse 4-category audit.`
          : `Live ${strategy} lab audit via Google PageSpeed Insights v5.`,
      };
    }
  } catch {
    // Fall through to direct CrUX API if available
  } finally {
    clearTimeout(psiTimer);
  }

  // 2. Fallback to direct CrUX API (<1s, 150 QPM free) if key is available
  if (apiKey) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    try {
      const cruxRes = await fetch(
        `https://chromeuxreport.googleapis.com/v1/records:queryRecord?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            url: pageUrl,
            formFactor: strategy === "desktop" ? "DESKTOP" : "PHONE",
            metrics: [
              "largest_contentful_paint",
              "interaction_to_next_paint",
              "cumulative_layout_shift",
            ],
          }),
        },
      );
      if (cruxRes.ok) {
        const json = (await cruxRes.json()) as {
          record?: {
            metrics?: {
              largest_contentful_paint?: { percentiles?: { p75?: number } };
              interaction_to_next_paint?: { percentiles?: { p75?: number } };
              cumulative_layout_shift?: { percentiles?: { p75?: string | number } };
            };
          };
        };
        const m = json.record?.metrics;
        const lcpMs = m?.largest_contentful_paint?.percentiles?.p75 ?? null;
        const inpMs = m?.interaction_to_next_paint?.percentiles?.p75 ?? null;
        const clsRaw = m?.cumulative_layout_shift?.percentiles?.p75;
        const cls =
          clsRaw !== undefined && clsRaw !== null ? Number(clsRaw) : null;
        if (lcpMs !== null || inpMs !== null || cls !== null) {
          return {
            source: "crux",
            lcpMs,
            inpMs,
            cls: cls !== null && Number.isFinite(cls) ? cls : null,
            fcpMs: null,
            performanceScore: null,
            seoScore: null,
            accessibilityScore: null,
            bestPracticesScore: null,
            opportunities: [],
            note: `Real-user ${strategy} p75 field data (Google Chrome UX Report).`,
          };
        }
      }
    } catch {
      // Graceful unavailable fallback
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    source: "unavailable",
    lcpMs: null,
    inpMs: null,
    cls: null,
    fcpMs: null,
    performanceScore: null,
    seoScore: null,
    accessibilityScore: null,
    bestPracticesScore: null,
    opportunities: [],
    note: "Core Web Vitals field data unavailable for this URL right now (verify PAGESPEED_API_KEY in Cloudflare Workers env).",
  };
}

export async function runDeepTechnicalAudit(params: {
  url: string;
  syncedSitemapCount?: number;
  linkSampleLimit?: number;
  includeCwv?: boolean;
  strategy?: "mobile" | "desktop";
}): Promise<TechnicalAuditReportV2> {
  const target = assertSafePublicUrl(params.url);
  const linkLimit = Math.min(Math.max(params.linkSampleLimit ?? 15, 5), 25);

  const [pageTrace, robotsRes, llmsRes, cwv] = await Promise.all([
    traceHttpHeadersAndBody(target.href, 9000),
    safePublicFetch(`${target.origin}/robots.txt`, {
      timeoutMs: 4500,
      maxBytes: 64_000,
    }),
    safePublicFetch(`${target.origin}/llms.txt`, {
      timeoutMs: 3500,
      maxBytes: 64_000,
    }),
    params.includeCwv !== false
      ? fetchCoreWebVitalsMetrics(target.href, params.strategy ?? "mobile")
      : Promise.resolve<CoreWebVitalsSnapshot>({
          source: "unavailable",
          lcpMs: null,
          inpMs: null,
          cls: null,
          fcpMs: null,
          performanceScore: null,
          seoScore: null,
          accessibilityScore: null,
          bestPracticesScore: null,
          opportunities: [],
          note: "Skipped CWV check.",
        }),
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
  const title = $?.("title").first().text().replace(/\s+/g, " ").trim() || "";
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

  const linkChecks: TechnicalLinkCheckRow[] = await Promise.all(
    sampleLinks.map(async (item) => {
      const status = await probeLinkHttpStatus(item.url, 4000);
      return {
        url: item.url,
        status,
        ok: status >= 200 && status < 400,
        isInternal: item.isInternal,
      };
    }),
  );

  const securityHeaders = {
    hsts: Boolean(pageTrace.headers["strict-transport-security"]),
    xContentTypeOptions: Boolean(pageTrace.headers["x-content-type-options"]),
    xFrameOptions: Boolean(pageTrace.headers["x-frame-options"]),
    csp: Boolean(pageTrace.headers["content-security-policy"]),
  };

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
      detail: "Preload the hero image and reduce server TTFB/render-blocking scripts.",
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

  return {
    inspectedUrl: target.href,
    finalUrl: pageTrace.finalUrl,
    overallScore,
    httpStatus: pageTrace.status,
    ttfbMs: pageTrace.ttfbMs,
    htmlBytes,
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
    prioritizedIssues,
    auditedAtIso: new Date().toISOString(),
  };
}
