import { createHash } from "node:crypto";
import { load } from "cheerio";
import {
  readStudioKvJson,
  writeStudioKvJson,
} from "./cloudflare-bindings.server";
import { normalizeApexHost } from "./domain-lock";
import { safePublicFetch } from "./security-guard.server";

/**
 * Studio Off-Page SEO & AI Brand Authority Workbench V4 Intelligence Engine.
 *
 * Cost & Plan Discipline:
 * - `checkWikidataEntity`: $0 FREE public Wikidata API (runs on all plans).
 * - `scanUnlinkedBrandMentions`, `auditBrandEntityFootprint`,
 *   `findLiveRoundupAndCommunityProspects`: STRICTLY gated to Pro, Agency & Unlimited
 *   by the route handler (`canUseLiveWebSerpResearch(planTier)`). ZERO Serper calls
 *   ever fire for Free or Starter plans.
 * - All live Serper results are cached 24h in Cloudflare `STUDIO_CACHE_KV`.
 */

export interface WikidataEntityResult {
  found: boolean;
  qid: string | null;
  label: string | null;
  description: string | null;
  url: string | null;
  checkedAtIso: string;
}

export interface UnlinkedBrandMentionItem {
  url: string;
  domain: string;
  title: string;
  snippet: string;
  verificationStatus: "unlinked-confirmed" | "already-linked" | "unverified-blocked";
  existingRelType?: "dofollow" | "nofollow" | "none";
  outreachSubject: string;
  outreachEmail: string;
}

export interface UnlinkedMentionsReport {
  query: string;
  checkedAtIso: string;
  cached?: boolean;
  totalScanned: number;
  unlinkedCount: number;
  alreadyLinkedCount: number;
  items: UnlinkedBrandMentionItem[];
}

export interface BrandEntitySurfaceRow {
  id: "linkedin" | "youtube" | "reviews" | "github_crunchbase" | "reddit" | "wikidata";
  label: string;
  category: string;
  found: boolean;
  profileUrl: string | null;
  snippet: string | null;
  weight: number;
  actionTip: string;
}

export interface BrandEntityFootprintReport {
  brandName: string;
  apexHost: string;
  checkedAtIso: string;
  cached?: boolean;
  entityTrustScore: number; // 0-100
  foundCount: number;
  totalSurfaces: number;
  surfaces: BrandEntitySurfaceRow[];
  sameAsUrls: string[];
  sameAsJsonLd: string;
}

export interface LiveRoundupProspect {
  title: string;
  url: string;
  domain: string;
  snippet: string;
  pitchSubject: string;
  pitchEmail: string;
}

export interface LiveCommunityThread {
  title: string;
  url: string;
  community: string;
  snippet: string;
  replyTemplate: string;
}

export interface LiveRoundupAndCommunityReport {
  checkedAtIso: string;
  cached?: boolean;
  roundupQuery: string;
  communityQuery: string;
  roundups: LiveRoundupProspect[];
  communityThreads: LiveCommunityThread[];
}

interface SerperOrganicHit {
  title?: string;
  link?: string;
  snippet?: string;
  position?: number;
}

function cleanSecret(val?: string | null): string {
  return (val || "").replace(/^["']|["']$/g, "").trim();
}

function getSerperApiKey(): string {
  return cleanSecret(process.env.SERPER_API_KEY);
}

async function querySerperOrganic(params: {
  q: string;
  num?: number;
  fetcher?: typeof fetch;
}): Promise<SerperOrganicHit[]> {
  const apiKey = getSerperApiKey();
  if (!apiKey) return [];
  const fetchImpl = params.fetcher || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7_500);
  try {
    const res = await fetchImpl("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: params.q,
        num: Math.min(15, Math.max(5, params.num ?? 10)),
        gl: "us",
        hl: "en",
      }),
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { organic?: SerperOrganicHit[] };
    return Array.isArray(json.organic) ? json.organic : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Pure deterministic helper: checks whether an HTML document contains any `<a href>`
 * pointing to `apexHost`. Used both in live unlinked-mention verification and unit tests.
 */
export function detectLinkToApexHostInHtml(
  html: string,
  pageUrl: string,
  apexHost: string,
): { hasLink: boolean; relType: "dofollow" | "nofollow" | "none" } {
  if (!html || !apexHost) return { hasLink: false, relType: "none" };
  const targetApex = normalizeApexHost(apexHost);
  if (!targetApex) return { hasLink: false, relType: "none" };

  try {
    const $ = load(html);
    let foundDofollow = false;
    let foundNofollow = false;

    $("a[href]").each((_, el) => {
      const href = ($(el).attr("href") || "").trim();
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }
      try {
        const resolved = new URL(href, pageUrl);
        if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return;
        const linkApex = normalizeApexHost(resolved.href);
        if (linkApex === targetApex) {
          const rel = ($(el).attr("rel") || "").toLowerCase();
          if (rel.includes("nofollow") || rel.includes("sponsored") || rel.includes("ugc")) {
            foundNofollow = true;
          } else {
            foundDofollow = true;
          }
        }
      } catch {
        // ignore invalid href
      }
    });

    if (foundDofollow) return { hasLink: true, relType: "dofollow" };
    if (foundNofollow) return { hasLink: true, relType: "nofollow" };
    return { hasLink: false, relType: "none" };
  } catch {
    return { hasLink: false, relType: "none" };
  }
}

/**
 * Pure helper: builds a ready-to-paste `Organization` JSON-LD block with corroborated
 * `sameAs` URLs so Google Knowledge Graph and AI engines (Perplexity, ChatGPT, Gemini)
 * resolve the brand as a verified entity.
 */
export function buildOrganizationSameAsJsonLd(params: {
  brandName: string;
  siteUrl: string;
  profileUrls: string[];
  wikidataUrl?: string | null;
}): string {
  const uniqueSameAs = Array.from(
    new Set(
      [...params.profileUrls, params.wikidataUrl || ""]
        .map((u) => u.trim())
        .filter((u) => /^https?:\/\//i.test(u)),
    ),
  );

  const schemaObj: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: params.brandName.trim() || "Your Brand",
    url: params.siteUrl.trim(),
  };

  if (uniqueSameAs.length > 0) {
    schemaObj.sameAs = uniqueSameAs;
  }

  return `<script type="application/ld+json">\n${JSON.stringify(schemaObj, null, 2)}\n</script>`;
}

/**
 * Pure helper: computes AI Entity Trust Score (0-100) from corroborated surfaces.
 */
export function computeEntityTrustScore(surfaces: BrandEntitySurfaceRow[]): number {
  const totalWeight = surfaces.reduce((sum, s) => sum + s.weight, 0);
  if (totalWeight <= 0) return 0;
  const earned = surfaces.reduce((sum, s) => sum + (s.found ? s.weight : 0), 0);
  return Math.max(0, Math.min(100, Math.round((earned / totalWeight) * 100)));
}

/**
 * $0 FREE Check (Runs on ALL plans): Queries Wikidata's public `wbsearchentities` API
 * to see if the brand has an established Knowledge Graph Q-ID.
 */
export async function checkWikidataEntity(params: {
  brandName: string;
  apexHost: string;
  fetcher?: typeof fetch;
}): Promise<WikidataEntityResult> {
  const checkedAtIso = new Date().toISOString();
  const cleanBrand = params.brandName.trim();
  if (!cleanBrand || cleanBrand.length < 2) {
    return {
      found: false,
      qid: null,
      label: null,
      description: null,
      url: null,
      checkedAtIso,
    };
  }

  const fetchImpl = params.fetcher || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3_000);
  try {
    const endpoint = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(
      cleanBrand,
    )}&language=en&format=json&limit=5`;
    const res = await fetchImpl(endpoint, {
      headers: {
        Accept: "application/json",
        "User-Agent": "DoItWithAITools-StudioBot/4.0 (https://doitwithai.tools)",
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      return { found: false, qid: null, label: null, description: null, url: null, checkedAtIso };
    }
    const json = (await res.json()) as {
      search?: Array<{ id?: string; label?: string; description?: string; concepturi?: string }>;
    };
    const candidates = Array.isArray(json.search) ? json.search : [];
    const brandLower = cleanBrand.toLowerCase();
    const hostRoot = (params.apexHost || "").split(".")[0]?.toLowerCase() || "";

    const best = candidates.find((c) => {
      const label = (c.label || "").toLowerCase();
      const desc = (c.description || "").toLowerCase();
      return (
        label === brandLower ||
        (hostRoot.length >= 3 && (label.includes(hostRoot) || desc.includes(hostRoot))) ||
        (label.includes(brandLower) &&
          /(company|website|software|platform|brand|organization|service|business|tool|publication|agency)/i.test(
            desc,
          ))
      );
    });

    if (!best?.id) {
      return { found: false, qid: null, label: null, description: null, url: null, checkedAtIso };
    }
    return {
      found: true,
      qid: best.id,
      label: best.label || cleanBrand,
      description: best.description || null,
      url: `https://www.wikidata.org/wiki/${best.id}`,
      checkedAtIso,
    };
  } catch {
    return { found: false, qid: null, label: null, description: null, url: null, checkedAtIso };
  } finally {
    clearTimeout(timer);
  }
}

const SOCIAL_SKIP_HOSTS = new Set([
  "facebook.com",
  "instagram.com",
  "twitter.com",
  "x.com",
  "tiktok.com",
  "pinterest.com",
  "linkedin.com",
  "youtube.com",
  "play.google.com",
  "apps.apple.com",
]);

/**
 * STRICTLY PRO+ (Caller must enforce `canUseLiveWebSerpResearch(planTier)`):
 * Finds real web pages mentioning the brand name outside the user's own domain,
 * fetches up to 6 of them in parallel via `safePublicFetch`, confirms whether a link
 * to `apexHost` is missing, and drafts a personalized reclamation email.
 */
export async function scanUnlinkedBrandMentions(params: {
  brandName: string;
  apexHost: string;
  siteUrl: string;
  forceRefresh?: boolean;
  fetcher?: typeof fetch;
}): Promise<UnlinkedMentionsReport | null> {
  if (!getSerperApiKey()) return null;
  const brand = params.brandName.trim();
  const apexHost = normalizeApexHost(params.apexHost || params.siteUrl);
  if (!brand || !apexHost) return null;

  const query = `"${brand}" -site:${apexHost}`;
  const hash = createHash("sha256").update(query.toLowerCase()).digest("hex").slice(0, 20);
  const kvKey = `studio:offpage:v4:mentions:${hash}`;

  if (!params.forceRefresh) {
    const cached = await readStudioKvJson<UnlinkedMentionsReport>(kvKey);
    if (cached) return { ...cached, cached: true };
  }

  const hits = await querySerperOrganic({ q: query, num: 10, fetcher: params.fetcher });
  const candidates: Array<{ url: string; domain: string; title: string; snippet: string }> = [];
  const seenDomains = new Set<string>();

  for (const hit of hits) {
    if (candidates.length >= 6) break;
    const url = (hit.link || "").trim();
    if (!url || !/^https?:\/\//i.test(url)) continue;
    const domain = normalizeApexHost(url);
    if (!domain || domain === apexHost || SOCIAL_SKIP_HOSTS.has(domain) || seenDomains.has(domain)) {
      continue;
    }
    seenDomains.add(domain);
    candidates.push({
      url,
      domain,
      title: (hit.title || domain).trim().slice(0, 140),
      snippet: (hit.snippet || "").trim().slice(0, 260),
    });
  }

  const checkedItems = await Promise.all(
    candidates.map(async (c): Promise<UnlinkedBrandMentionItem> => {
      let verificationStatus: UnlinkedBrandMentionItem["verificationStatus"] = "unverified-blocked";
      let existingRelType: UnlinkedBrandMentionItem["existingRelType"] = "none";

      try {
        const fetched = await safePublicFetch(c.url, {
          timeoutMs: 4_500,
          maxBytes: 280_000,
          maxRedirects: 2,
        });
        if (fetched.status >= 200 && fetched.status < 400 && fetched.text) {
          const linkCheck = detectLinkToApexHostInHtml(fetched.text, c.url, apexHost);
          if (linkCheck.hasLink) {
            verificationStatus = "already-linked";
            existingRelType = linkCheck.relType;
          } else {
            verificationStatus = "unlinked-confirmed";
            existingRelType = "none";
          }
        }
      } catch {
        verificationStatus = "unverified-blocked";
      }

      return {
        url: c.url,
        domain: c.domain,
        title: c.title,
        snippet: c.snippet,
        verificationStatus,
        existingRelType,
        outreachSubject: `Quick thank you for mentioning ${brand} on ${c.domain}`,
        outreachEmail: `Hi ${c.domain} team,\n\nThanks so much for mentioning ${brand} in your article "${c.title}" (${c.url}) — we really appreciate the shoutout!\n\nI noticed the mention isn't currently linked. Would you be open to making "${brand}" clickable to ${params.siteUrl} so readers can jump straight to the resource?\n\nHappy to share a quote or updated data anytime if it helps your editorial team.\n\nBest,\n${brand}`,
      };
    }),
  );

  // Prioritize confirmed unlinked mentions first, then unverified, then already-linked
  const orderWeight = (s: UnlinkedBrandMentionItem["verificationStatus"]) =>
    s === "unlinked-confirmed" ? 0 : s === "unverified-blocked" ? 1 : 2;
  checkedItems.sort((a, b) => orderWeight(a.verificationStatus) - orderWeight(b.verificationStatus));

  const report: UnlinkedMentionsReport = {
    query,
    checkedAtIso: new Date().toISOString(),
    cached: false,
    totalScanned: checkedItems.length,
    unlinkedCount: checkedItems.filter((i) => i.verificationStatus === "unlinked-confirmed").length,
    alreadyLinkedCount: checkedItems.filter((i) => i.verificationStatus === "already-linked").length,
    items: checkedItems,
  };

  await writeStudioKvJson(kvKey, report, 86_400); // 24h cache
  return report;
}

/**
 * STRICTLY PRO+ (Caller must enforce `canUseLiveWebSerpResearch(planTier)`):
 * Audits corroborated brand entity profiles across 6 high-trust AI citation surfaces
 * using 1 single batched Serper OR-query + the $0 Wikidata check, then generates a
 * 1-click Organization `sameAs` JSON-LD block.
 */
export async function auditBrandEntityFootprint(params: {
  brandName: string;
  apexHost: string;
  siteUrl: string;
  wikidata: WikidataEntityResult;
  forceRefresh?: boolean;
  fetcher?: typeof fetch;
}): Promise<BrandEntityFootprintReport | null> {
  if (!getSerperApiKey()) return null;
  const brand = params.brandName.trim();
  const apexHost = normalizeApexHost(params.apexHost || params.siteUrl);
  if (!brand || !apexHost) return null;

  const hash = createHash("sha256")
    .update(`${brand.toLowerCase()}|${apexHost}|${params.wikidata.qid || "none"}`)
    .digest("hex")
    .slice(0, 20);
  const kvKey = `studio:offpage:v4:entity:${hash}`;

  if (!params.forceRefresh) {
    const cached = await readStudioKvJson<BrandEntityFootprintReport>(kvKey);
    if (cached) return { ...cached, cached: true };
  }

  const batchedQuery = `(site:linkedin.com/company OR site:youtube.com OR site:trustpilot.com OR site:g2.com OR site:github.com OR site:crunchbase.com OR site:reddit.com) "${brand}"`;
  const hits = await querySerperOrganic({ q: batchedQuery, num: 15, fetcher: params.fetcher });

  const findSurfaceHit = (domains: string[]) =>
    hits.find((h) => {
      const link = (h.link || "").toLowerCase();
      return domains.some((d) => link.includes(d));
    });

  const linkedinHit = findSurfaceHit(["linkedin.com/company", "linkedin.com/in"]);
  const youtubeHit = findSurfaceHit(["youtube.com"]);
  const reviewsHit = findSurfaceHit(["trustpilot.com", "g2.com", "capterra.com"]);
  const devBizHit = findSurfaceHit(["github.com", "crunchbase.com"]);
  const redditHit = findSurfaceHit(["reddit.com"]);

  const surfaces: BrandEntitySurfaceRow[] = [
    {
      id: "linkedin",
      label: "LinkedIn Company Profile",
      category: "B2B Authority & Founder E-E-A-T",
      found: Boolean(linkedinHit?.link),
      profileUrl: linkedinHit?.link || null,
      snippet: linkedinHit?.snippet?.slice(0, 160) || null,
      weight: 20,
      actionTip: "Create a verified LinkedIn Company page linking to your homepage and add it to Organization sameAs schema.",
    },
    {
      id: "youtube",
      label: "YouTube Brand Channel",
      category: "Video & Multimodal AI Citations",
      found: Boolean(youtubeHit?.link),
      profileUrl: youtubeHit?.link || null,
      snippet: youtubeHit?.snippet?.slice(0, 160) || null,
      weight: 15,
      actionTip: "Claim your @handle on YouTube and link your canonical website URL in the channel bio.",
    },
    {
      id: "reviews",
      label: "Trustpilot / G2 Reviews",
      category: "Third-Party Sentiment & AI Trust",
      found: Boolean(reviewsHit?.link),
      profileUrl: reviewsHit?.link || null,
      snippet: reviewsHit?.snippet?.slice(0, 160) || null,
      weight: 20,
      actionTip: "Claim your free Trustpilot or G2 listing — ChatGPT & Perplexity heavily cite third-party review consensus.",
    },
    {
      id: "github_crunchbase",
      label: "GitHub / Crunchbase Entity",
      category: "Structured Organization Graph",
      found: Boolean(devBizHit?.link),
      profileUrl: devBizHit?.link || null,
      snippet: devBizHit?.snippet?.slice(0, 160) || null,
      weight: 15,
      actionTip: "Publish a free Crunchbase organization profile or public GitHub org with your exact brand description and URL.",
    },
    {
      id: "reddit",
      label: "Reddit Community Mentions",
      category: "Google Discussions & Perplexity Signals",
      found: Boolean(redditHit?.link),
      profileUrl: redditHit?.link || null,
      snippet: redditHit?.snippet?.slice(0, 160) || null,
      weight: 15,
      actionTip: "Participate authentically in niche subreddits (answer questions with original insights, never spam links).",
    },
    {
      id: "wikidata",
      label: "Wikidata Knowledge Graph",
      category: "Canonical Entity Q-ID",
      found: params.wikidata.found,
      profileUrl: params.wikidata.url,
      snippet: params.wikidata.description || (params.wikidata.qid ? `Entity ${params.wikidata.qid}` : null),
      weight: 15,
      actionTip: "Build third-party press & directory citations first, then reference your Wikidata Q-ID inside Organization sameAs schema.",
    },
  ];

  const sameAsUrls = surfaces
    .filter((s) => s.found && s.profileUrl && s.id !== "reddit")
    .map((s) => s.profileUrl!);

  const report: BrandEntityFootprintReport = {
    brandName: brand,
    apexHost,
    checkedAtIso: new Date().toISOString(),
    cached: false,
    entityTrustScore: computeEntityTrustScore(surfaces),
    foundCount: surfaces.filter((s) => s.found).length,
    totalSurfaces: surfaces.length,
    surfaces,
    sameAsUrls,
    sameAsJsonLd: buildOrganizationSameAsJsonLd({
      brandName: brand,
      siteUrl: params.siteUrl,
      profileUrls: sameAsUrls,
      wikidataUrl: params.wikidata.url,
    }),
  };

  await writeStudioKvJson(kvKey, report, 86_400); // 24h cache
  return report;
}

/**
 * STRICTLY PRO+ (Caller must enforce `canUseLiveWebSerpResearch(planTier)`):
 * Finds real live Competitor Roundup / "Best X" listicles + active Reddit/community
 * discussions with ready-to-copy pitch & contribution templates.
 */
export async function findLiveRoundupAndCommunityProspects(params: {
  niche: string;
  brandName: string;
  apexHost: string;
  targetPageUrl: string;
  competitorDomains?: string[];
  forceRefresh?: boolean;
  fetcher?: typeof fetch;
}): Promise<LiveRoundupAndCommunityReport | null> {
  if (!getSerperApiKey()) return null;
  const brand = params.brandName.trim();
  const apexHost = normalizeApexHost(params.apexHost || params.targetPageUrl);
  const niche = (params.niche || "SEO").trim().slice(0, 60);
  const cleanCompetitors = (params.competitorDomains || [])
    .map((c) => normalizeApexHost(c))
    .filter((c) => c && c !== apexHost)
    .slice(0, 2);

  const year = new Date().getUTCFullYear();
  const roundupQuery =
    cleanCompetitors.length > 0
      ? `("best" OR "top" OR "alternatives") "${cleanCompetitors[0]}" -site:${apexHost} -site:${cleanCompetitors[0]}`
      : `"best ${niche}" (${year} OR ${year - 1}) -site:${apexHost}`;
  const communityQuery = `site:reddit.com ("${niche}" OR "${brand}") (recommend OR best OR alternative OR review)`;

  const hash = createHash("sha256")
    .update(`${roundupQuery}|${communityQuery}`.toLowerCase())
    .digest("hex")
    .slice(0, 20);
  const kvKey = `studio:offpage:v4:prospects:${hash}`;

  if (!params.forceRefresh) {
    const cached = await readStudioKvJson<LiveRoundupAndCommunityReport>(kvKey);
    if (cached) return { ...cached, cached: true };
  }

  const [roundupHits, communityHits] = await Promise.all([
    querySerperOrganic({ q: roundupQuery, num: 8, fetcher: params.fetcher }),
    querySerperOrganic({ q: communityQuery, num: 8, fetcher: params.fetcher }),
  ]);

  const roundups: LiveRoundupProspect[] = [];
  const seenRoundupDomains = new Set<string>();
  for (const hit of roundupHits) {
    if (roundups.length >= 5) break;
    const url = (hit.link || "").trim();
    if (!url || !/^https?:\/\//i.test(url)) continue;
    const domain = normalizeApexHost(url);
    if (!domain || domain === apexHost || SOCIAL_SKIP_HOSTS.has(domain) || seenRoundupDomains.has(domain)) {
      continue;
    }
    seenRoundupDomains.add(domain);
    const title = (hit.title || domain).trim().slice(0, 130);
    roundups.push({
      title,
      url,
      domain,
      snippet: (hit.snippet || "").trim().slice(0, 220),
      pitchSubject: `Addition for your ${title.slice(0, 52)} roundup`,
      pitchEmail: `Hi ${domain} editorial team,\n\nI came across your roundup "${title}" (${url}) — great breakdown of the ${niche} space.\n\nIf you're updating the list for ${year}, we'd love to be considered for inclusion. At ${brand} (${params.targetPageUrl}), we built a dedicated solution for ${niche} with transparent workflows and live benchmarks.\n\nHappy to share a quick feature summary or free review access for your team.\n\nBest,\n${brand}`,
    });
  }

  const communityThreads: LiveCommunityThread[] = [];
  const seenThreads = new Set<string>();
  for (const hit of communityHits) {
    if (communityThreads.length >= 5) break;
    const url = (hit.link || "").trim();
    if (!url || !url.includes("reddit.com/r/") || seenThreads.has(url)) continue;
    seenThreads.add(url);
    const subMatch = url.match(/reddit\.com\/(r\/[^/]+)/i);
    const community = subMatch ? subMatch[1]! : "Reddit";
    const title = (hit.title || "Reddit Discussion").replace(/\s*:\s*r\/\w+\s*$/i, "").trim().slice(0, 130);
    communityThreads.push({
      title,
      url,
      community,
      snippet: (hit.snippet || "").trim().slice(0, 220),
      replyTemplate: `Great question — we ran into this exact ${niche} challenge while working on ${brand}. Here's what actually moved the needle for us:\n1. [Share 1 concrete step or benchmark from your experience]\n2. [Highlight 1 common pitfall to avoid]\n\n(Full transparency: I work on ${brand}, so take my recommendation with a grain of salt, happy to answer any follow-up questions here!)`,
    });
  }

  const report: LiveRoundupAndCommunityReport = {
    checkedAtIso: new Date().toISOString(),
    cached: false,
    roundupQuery,
    communityQuery,
    roundups,
    communityThreads,
  };

  await writeStudioKvJson(kvKey, report, 86_400); // 24h cache
  return report;
}
