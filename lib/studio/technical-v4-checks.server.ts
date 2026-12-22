import { assertSafePublicUrl } from "./security-guard.server";

/**
 * Technical SEO V4 Checks ($0 External API Cost):
 * 1. Cloudflare DNS-over-HTTPS (SPF, DMARC, CAA) — 100% free, no API key required
 * 2. HTTP -> HTTPS redirect & www/non-www canonicalization + Mixed-Content scanner
 * 3. Pro+ Multi-Page Sitemap Health Sampler (up to 15 URLs: 404s, 301 pollution, noindex, slow TTFB)
 * 4. 1-Click Copy-Paste Developer Fix Generators (AI-ready robots.txt + Cloudflare/Nginx headers)
 */

export interface DnsAndProtocolAudit {
  apexHost: string;
  httpRedirectsToHttps: boolean | null;
  wwwCanonicalized: boolean | null;
  mixedContentUrls: string[];
  dns: {
    spfFound: boolean;
    dmarcFound: boolean;
    caaFound: boolean;
    checked: boolean;
  };
}

export interface SitemapHealthRow {
  url: string;
  status: number;
  ttfbMs: number;
  isRedirect: boolean;
  hasNoindex: boolean;
  healthy: boolean;
}

export interface SitemapHealthSampleReport {
  sampledCount: number;
  healthyCount: number;
  brokenCount: number;
  redirectCount: number;
  noindexCount: number;
  slowCount: number;
  rows: SitemapHealthRow[];
}

export interface TechnicalDeveloperFixes {
  robotsTxtDraft: string;
  cloudflareHeadersSnippet: string;
  nginxHeadersSnippet: string;
}

async function queryCloudflareDoh(
  name: string,
  type: "TXT" | "CAA",
  fetcher: typeof fetch = fetch,
): Promise<string[]> {
  try {
    const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`;
    const res = await fetcher(url, {
      headers: { Accept: "application/dns-json" },
      signal: AbortSignal.timeout(2_500),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      Answer?: Array<{ data?: string }>;
    };
    return (data.Answer || [])
      .map((a) => String(a.data || "").replace(/^"|"$/g, "").trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function detectMixedContentAssets(html: string, isHttps: boolean): string[] {
  if (!isHttps || !html) return [];
  const found = new Set<string>();
  const re = /<(?:img|script|iframe|link|source|video|audio)\b[^>]*?\b(?:src|href)=["'](http:\/\/[^"'\s>]+)["']/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const url = (m[1] || "").trim();
    if (!url) continue;
    // Ignore xmlns/schema/w3 namespace URIs
    if (/^http:\/\/(?:www\.)?(?:w3\.org|schema\.org|ogp\.me|xmlns\.com)/i.test(url)) {
      continue;
    }
    found.add(url);
    if (found.size >= 10) break;
  }
  return Array.from(found);
}

export async function runDnsAndProtocolChecks(params: {
  pageUrl: string;
  html: string;
  fetcher?: typeof fetch;
}): Promise<DnsAndProtocolAudit> {
  const doFetch = params.fetcher || fetch;
  let parsed: URL;
  try {
    parsed = assertSafePublicUrl(params.pageUrl);
  } catch {
    return {
      apexHost: "",
      httpRedirectsToHttps: null,
      wwwCanonicalized: null,
      mixedContentUrls: [],
      dns: { spfFound: false, dmarcFound: false, caaFound: false, checked: false },
    };
  }

  const apexHost = parsed.hostname.replace(/^www\./i, "").toLowerCase();
  const isHttps = parsed.protocol === "https:";
  const mixedContentUrls = detectMixedContentAssets(params.html, isHttps);

  const altHost = parsed.hostname.toLowerCase().startsWith("www.")
    ? apexHost
    : `www.${apexHost}`;

  const [txtRecords, dmarcRecords, caaRecords, httpProbe, altHostProbe] =
    await Promise.all([
      queryCloudflareDoh(apexHost, "TXT", doFetch),
      queryCloudflareDoh(`_dmarc.${apexHost}`, "TXT", doFetch),
      queryCloudflareDoh(apexHost, "CAA", doFetch),
      doFetch(`http://${parsed.hostname}/`, {
        method: "HEAD",
        redirect: "manual",
        signal: AbortSignal.timeout(2_500),
      }).catch(() => null),
      doFetch(`https://${altHost}/`, {
        method: "HEAD",
        redirect: "manual",
        signal: AbortSignal.timeout(2_500),
      }).catch(() => null),
    ]);

  let httpRedirectsToHttps: boolean | null = null;
  if (httpProbe) {
    const loc = (httpProbe.headers.get("location") || "").toLowerCase();
    httpRedirectsToHttps =
      httpProbe.status >= 300 && httpProbe.status < 400 && loc.startsWith("https://");
  }

  let wwwCanonicalized: boolean | null = null;
  if (altHostProbe) {
    wwwCanonicalized =
      (altHostProbe.status >= 300 && altHostProbe.status < 400) ||
      altHostProbe.status >= 400;
  }

  const spfFound = txtRecords.some((r) => /v=spf1\b/i.test(r));
  const dmarcFound = dmarcRecords.some((r) => /v=dmarc1\b/i.test(r));
  const caaFound = caaRecords.length > 0;
  const checked =
    txtRecords.length > 0 || dmarcRecords.length > 0 || caaRecords.length > 0 || isHttps;

  return {
    apexHost,
    httpRedirectsToHttps,
    wwwCanonicalized,
    mixedContentUrls,
    dns: { spfFound, dmarcFound, caaFound, checked },
  };
}

/**
 * Pro+ Multi-Page Sitemap Health Sampler (up to 15 unique sitemap URLs).
 * Detects 404/5xx broken pages, 301 redirect pollution in sitemap, accidental noindex, and slow TTFB.
 */
export async function runSitemapHealthSample(params: {
  sitemapUrls: string[];
  limit?: number;
  fetcher?: typeof fetch;
}): Promise<SitemapHealthSampleReport | null> {
  const limit = Math.max(1, Math.min(15, params.limit ?? 15));
  const doFetch = params.fetcher || fetch;

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const raw of params.sitemapUrls || []) {
    try {
      const safe = assertSafePublicUrl(raw).href;
      if (!seen.has(safe)) {
        seen.add(safe);
        unique.push(safe);
      }
      if (unique.length >= limit) break;
    } catch {
      /* ignore unsafe/malformed */
    }
  }

  if (unique.length === 0) return null;

  const rows: SitemapHealthRow[] = await Promise.all(
    unique.map(async (url) => {
      const started = Date.now();
      try {
        const res = await doFetch(url, {
          method: "HEAD",
          redirect: "manual",
          signal: AbortSignal.timeout(3_500),
          headers: {
            "User-Agent": "DoItWithAISitemapHealth/4.0 (+https://doitwithai.tools)",
          },
        });
        const ttfbMs = Date.now() - started;
        const xRobots = (res.headers.get("x-robots-tag") || "").toLowerCase();
        const isRedirect = res.status >= 300 && res.status < 400;
        const hasNoindex = xRobots.includes("noindex");
        const healthy = res.status >= 200 && res.status < 300 && !hasNoindex;
        return { url, status: res.status, ttfbMs, isRedirect, hasNoindex, healthy };
      } catch {
        return {
          url,
          status: 0,
          ttfbMs: Date.now() - started,
          isRedirect: false,
          hasNoindex: false,
          healthy: false,
        };
      }
    }),
  );

  const healthyCount = rows.filter((r) => r.healthy).length;
  const brokenCount = rows.filter((r) => r.status === 0 || r.status >= 400).length;
  const redirectCount = rows.filter((r) => r.isRedirect).length;
  const noindexCount = rows.filter((r) => r.hasNoindex).length;
  const slowCount = rows.filter((r) => r.ttfbMs > 1200).length;

  return {
    sampledCount: rows.length,
    healthyCount,
    brokenCount,
    redirectCount,
    noindexCount,
    slowCount,
    rows,
  };
}

export function buildTechnicalDeveloperFixes(params: {
  origin: string;
  sitemapUrl?: string;
}): TechnicalDeveloperFixes {
  const cleanOrigin = (params.origin || "https://example.com").replace(/\/+$/, "");
  const sitemapLine = params.sitemapUrl?.trim() || `${cleanOrigin}/sitemap.xml`;

  const robotsTxtDraft = `# AI-Search & SEO Ready robots.txt
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

# Allow live search & AI answer engines
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

Sitemap: ${sitemapLine}
`;

  const cloudflareHeadersSnippet = `# Cloudflare Pages / Netlify _headers file
/*
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`;

  const nginxHeadersSnippet = `# Nginx server block security headers
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
`;

  return {
    robotsTxtDraft,
    cloudflareHeadersSnippet,
    nginxHeadersSnippet,
  };
}
