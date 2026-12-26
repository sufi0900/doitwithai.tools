import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { checkStudioModuleAccess, checkStudioQuotaAvailable, consumeStudioQuotaOrReject, getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import {
  STUDIO_PLAN_POLICIES,
  canUseLiveWebSerpResearch,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import { createHash } from "node:crypto";
import { load } from "cheerio";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  assertSafePublicUrl,
  safePublicFetch,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  enforceEdgeRateLimit,
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";
import {
  assertUrlMatchesConnectedSite,
  isSameConnectedSite,
  normalizeApexHost,
} from "@/lib/studio/domain-lock";
import {
  buildSmartProspectingQueries,
  fetchOpenPageRankScores,
  parseGscBacklinksCsv,
  verifyBacklinksBatch,
} from "@/lib/studio/off-page-audit.server";
import {
  auditBrandEntityFootprint,
  checkWikidataEntity,
  findLiveRoundupAndCommunityProspects,
  scanUnlinkedBrandMentions,
} from "@/lib/studio/off-page-intelligence.server";
import {
  generateStudioStructured,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";
import {
  formatSiteBrainSystemBlock,
  loadCanonicalSiteBrain,
} from "@/lib/studio/site-brain.server";

export const dynamic = "force-dynamic";
export const maxDuration = 40;

const requestSchema = z.object({
  mode: z.enum(["authority-baseline", "verify-backlinks", "pr-outreach"]),
  connectedSiteUrl: z.string().min(3).max(500),
  siteName: z.string().max(160).default(""),
  niche: z.string().max(240).default("Digital Business"),
  targetPageUrl: z.string().max(800).optional(),
  competitorDomains: z.array(z.string().max(200)).max(3).default([]),
  referringUrls: z.array(z.string().max(800)).max(25).default([]),
  gscCsvText: z.string().max(200_000).optional(),
  maxUrls: z.number().int().min(1).max(25).default(25),
  forceRefresh: z.boolean().default(false),
});

const opportunityItemSchema = z.object({
  strategy: z.enum([
    "Resource Page",
    "Guest Post",
    "Niche Directory",
    "Link Exchange / Partner",
    "Broken Link Replacement",
    "Digital PR / Roundup",
  ]),
  targetSiteType: z.string().min(6).max(120),
  whyTheyWillLink: z.string().min(15).max(240),
  recommendedAnchor: z.string().min(3).max(80),
  discoveryQuery: z.string().min(6).max(180),
  difficulty: z.enum(["Easy", "Medium", "High"]),
  outreachSubject: z.string().min(8).max(120),
  outreachEmail: z.string().min(40).max(800),
});

const pageOpportunitiesSchema = z.object({
  opportunities: z.array(opportunityItemSchema).min(4).max(8),
});

export interface PageBacklinkOpportunity {
  strategy:
    | "Resource Page"
    | "Guest Post"
    | "Niche Directory"
    | "Link Exchange / Partner"
    | "Broken Link Replacement"
    | "Digital PR / Roundup";
  targetSiteType: string;
  whyTheyWillLink: string;
  recommendedAnchor: string;
  discoveryQuery: string;
  searchUrl: string;
  difficulty: "Easy" | "Medium" | "High";
  outreachSubject: string;
  outreachEmail: string;
}

export interface EgoBaitCitationTarget {
  domain: string;
  citedUrl: string;
  anchorUsed: string;
  outreachSubject: string;
  outreachEmail: string;
}

export interface PageLinkabilityAudit {
  pageUrl: string;
  pageTitle: string;
  pageType: "homepage" | "blog" | "service" | "landing";
  wordCount: number;
  linkabilityScore: number;
  hasNumbersOrData: boolean;
  hasTablesOrLists: boolean;
  hasCurrentYear: boolean;
  outboundCitationsCount: number;
  strengths: string[];
  missingLinkHooks: string[];
}

const prOutreachSchema = z.object({
  linkableAssets: z
    .array(
      z.object({
        title: z.string().min(8).max(120),
        assetFormat: z.string().min(4).max(60),
        whyPublishersLink: z.string().min(15).max(260),
        targetLinkerPersona: z.string().min(5).max(120),
      }),
    )
    .min(3)
    .max(4),
  guestPostPitches: z
    .array(
      z.object({
        workingTitle: z.string().min(10).max(120),
        hostAudienceFit: z.string().min(10).max(200),
        uniqueAngle: z.string().min(15).max(240),
      }),
    )
    .min(3)
    .max(5),
  outreachTemplates: z
    .array(
      z.object({
        scenario: z.string().min(5).max(90),
        subjectLine: z.string().min(8).max(110),
        bodyTemplate: z.string().min(50).max(950),
      }),
    )
    .min(2)
    .max(4),
});

export type OffPagePrOutreachPack = z.infer<typeof prOutreachSchema>;

async function analyzeTargetPageForOutreach(params: {
  targetUrl: string;
  connectedSiteUrl: string;
  brandName: string;
}): Promise<{
  linkability: PageLinkabilityAudit;
  egoBaitTargets: EgoBaitCitationTarget[];
  bodyExcerpt: string;
}> {
  const safe = assertSafePublicUrl(params.targetUrl);
  const res = await safePublicFetch(safe.href, {
    timeoutMs: 8000,
    maxBytes: 450_000,
    maxRedirects: 3,
  });

  const html = res.status >= 200 && res.status < 400 ? res.text : "";
  const $ = html ? load(html) : null;
  const pageTitle =
    $?.("title").first().text().replace(/\s+/g, " ").trim() ||
    $?.("h1").first().text().replace(/\s+/g, " ").trim() ||
    safe.pathname;

  const egoBaitTargets: EgoBaitCitationTarget[] = [];
  const seenDomains = new Set<string>();

  if ($) {
    $("a[href]").each((_, el) => {
      if (egoBaitTargets.length >= 6) return;
      const href = ($(el).attr("href") || "").trim();
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }
      try {
        const resolved = new URL(href, safe.origin);
        if (resolved.protocol !== "http:" && resolved.protocol !== "https:") return;
        if (isSameConnectedSite(resolved.href, params.connectedSiteUrl)) return;
        const host = normalizeApexHost(resolved.href);
        if (
          !host ||
          seenDomains.has(host) ||
          /^(facebook|instagram|twitter|x|linkedin|youtube|tiktok|pinterest|google|whatsapp|apple|play\.google)\./i.test(host)
        ) {
          return;
        }
        seenDomains.add(host);
        const anchorUsed = $(el).text().replace(/\s+/g, " ").trim() || host;
        egoBaitTargets.push({
          domain: host,
          citedUrl: resolved.href,
          anchorUsed: anchorUsed.slice(0, 70),
          outreachSubject: `Featured ${host} in our ${pageTitle.slice(0, 52)}`,
          outreachEmail: `Hi there,\n\nWe just published/updated "${pageTitle}" (${safe.href}) and linked to your resource at ${resolved.href} because it adds real clarity for our readers.\n\nNo ask at all—just wanted to let you know we referenced your work. If you ever curate related guides or partner resources, we'd love to be on your radar.\n\nBest,\n${params.brandName}`,
        });
      } catch {
        // ignore invalid href
      }
    });
  }

  const listOrTableCount = $ ? $("ul, ol, table").length : 0;
  if ($) $("script, style, noscript, svg").remove();
  const bodyText = $ ? $("body").text().replace(/\s+/g, " ").trim() : "";
  const wordCount = bodyText ? bodyText.split(/\s+/).filter(Boolean).length : 0;
  const year = new Date().getUTCFullYear();
  const hasCurrentYear = new RegExp(`\\b(${year}|${year - 1})\\b`).test(bodyText);
  const hasNumbersOrData = /\b\d+(?:\.\d+)?%|\$\d+|\b\d{2,}\+/.test(bodyText);
  const hasTablesOrLists = listOrTableCount >= 2;

  const p = safe.pathname.toLowerCase();
  const pageType: PageLinkabilityAudit["pageType"] =
    p === "/" || p === ""
      ? "homepage"
      : /\/(?:services|pricing|solutions|consulting)/.test(p)
        ? "service"
        : wordCount >= 700 || /\/(?:blog|guide|news|article|learn)/.test(p)
          ? "blog"
          : "landing";

  let score = 45;
  const strengths: string[] = [];
  const missingLinkHooks: string[] = [];

  if (wordCount >= 1000) {
    score += 18;
    strengths.push(`Substantial depth (${wordCount.toLocaleString()} words) worth citing`);
  } else if (wordCount >= 450) {
    score += 10;
    strengths.push(`Readable copy (${wordCount.toLocaleString()} words)`);
  } else {
    missingLinkHooks.push("Add deeper original steps, examples, or FAQ benchmarks so publishers have a reason to cite this page.");
  }

  if (hasNumbersOrData) {
    score += 14;
    strengths.push("Contains concrete numbers/statistics that editors quote");
  } else {
    missingLinkHooks.push("Include verifiable data points, fees, timelines, or percentages to earn editorial citations.");
  }

  if (hasTablesOrLists) {
    score += 10;
    strengths.push("Structured lists/tables make takeaways easy to reference");
  } else {
    missingLinkHooks.push("Add a structured comparison table or step-by-step checklist.");
  }

  if (hasCurrentYear) {
    score += 8;
    strengths.push(`Updated with ${year} freshness signals`);
  } else {
    missingLinkHooks.push(`Add ${year} updates so resource curators see it is current.`);
  }

  if (egoBaitTargets.length >= 2) {
    score += 5;
    strengths.push(`${egoBaitTargets.length} external sources cited (ready for warm outreach)`);
  }

  return {
    linkability: {
      pageUrl: safe.href,
      pageTitle,
      pageType,
      wordCount,
      linkabilityScore: Math.min(100, score),
      hasNumbersOrData,
      hasTablesOrLists,
      hasCurrentYear,
      outboundCitationsCount: egoBaitTargets.length,
      strengths,
      missingLinkHooks,
    },
    egoBaitTargets,
    bodyExcerpt: bodyText.slice(0, 1400),
  };
}

function buildFallbackPageOpportunities(params: {
  pageUrl: string;
  pageTitle: string;
  brandName: string;
  niche: string;
  apexHost: string;
}): PageBacklinkOpportunity[] {
  const topic = params.pageTitle.split(/[|–—:-]/)[0]?.trim() || params.niche;
  const raw: Array<Omit<PageBacklinkOpportunity, "searchUrl">> = [
    {
      strategy: "Resource Page",
      targetSiteType: `${params.niche} Resource & Useful Links Pages`,
      whyTheyWillLink: `Curators of ${params.niche} resource pages actively link to clear, up-to-date guides like "${topic}".`,
      recommendedAnchor: topic.slice(0, 60),
      discoveryQuery: `"${topic}" (intitle:"resources" OR intitle:"useful links") -site:${params.apexHost}`,
      difficulty: "Easy",
      outreachSubject: `Helpful ${topic} guide for your resource page`,
      outreachEmail: `Hi {{FirstName}},\n\nI came across your resource page on ${params.niche} and noticed you link to practical guides for readers.\n\nWe recently published an updated walkthrough on "${topic}" (${params.pageUrl}) that covers exact steps and timelines. Would it be a helpful addition to your links list?\n\nBest,\n${params.brandName}`,
    },
    {
      strategy: "Guest Post",
      targetSiteType: `Industry Blogs & Practitioner Publications in ${params.niche}`,
      whyTheyWillLink: `Editors accept actionable contributed articles that reference a deeper supporting guide on "${topic}".`,
      recommendedAnchor: `${topic.slice(0, 48)} guide`,
      discoveryQuery: `"${params.niche}" ("write for us" OR "guest post" OR "contribute") -site:${params.apexHost}`,
      difficulty: "Medium",
      outreachSubject: `Guest article pitch: practical ${topic} breakdown`,
      outreachEmail: `Hi {{FirstName}},\n\nI follow {{PublicationName}}'s ${params.niche} coverage closely. I'd love to contribute an original, step-by-step piece sharing real lessons around "${topic}"—backed by our checklist at ${params.pageUrl}.\n\nCan I send over 2 tailored headline ideas?\n\nCheers,\n${params.brandName}`,
    },
    {
      strategy: "Link Exchange / Partner",
      targetSiteType: `Non-Competing Complementary Agencies & Service Partners`,
      whyTheyWillLink: `Adjacent businesses serving the same audience can cross-reference "${topic}" in complementary guides without competing directly.`,
      recommendedAnchor: `${params.brandName} ${topic.slice(0, 35)}`,
      discoveryQuery: `"${params.niche}" ("partners" OR "recommended" OR "blog") -site:${params.apexHost}`,
      difficulty: "Easy",
      outreachSubject: `Content collaboration idea around ${topic}`,
      outreachEmail: `Hi {{FirstName}},\n\nWe serve a similar audience in ${params.niche} from a complementary angle. We just published "${topic}" (${params.pageUrl}) and would love to feature one of your strongest guides where it fits—happy to explore a mutual editorial mention if it helps both our readers.\n\nBest,\n${params.brandName}`,
    },
    {
      strategy: "Broken Link Replacement",
      targetSiteType: `Older 2022–2024 Articles & Outdated ${params.niche} Guides`,
      whyTheyWillLink: `Site owners prefer swapping dead or outdated 2022–2024 links with a current, working 2026 guide on "${topic}".`,
      recommendedAnchor: `updated ${topic.slice(0, 45)}`,
      discoveryQuery: `"${topic}" ("2022" OR "2023" OR "2024") -site:${params.apexHost}`,
      difficulty: "Medium",
      outreachSubject: `Quick heads-up on an outdated reference in your ${topic} post`,
      outreachEmail: `Hi {{FirstName}},\n\nWhile researching "${topic}", I noticed your article links to an older resource that's out of date for 2026.\n\nIf you're refreshing that page, we maintain an up-to-date breakdown here: ${params.pageUrl}. Hope that saves your readers some time!\n\nBest,\n${params.brandName}`,
    },
    {
      strategy: "Niche Directory",
      targetSiteType: `Verified ${params.niche} Associations, Chambers & Local Directories`,
      whyTheyWillLink: `Authoritative niche & regional directories establish real entity trust for both Google and AI Search citations.`,
      recommendedAnchor: params.brandName,
      discoveryQuery: `"${params.niche}" ("directory" OR "submit your site" OR "member listing") -site:${params.apexHost}`,
      difficulty: "Easy",
      outreachSubject: `Listing submission for ${params.brandName}`,
      outreachEmail: `Hi {{FirstName}},\n\nWe'd love to submit ${params.brandName} (${params.pageUrl}) for inclusion in your ${params.niche} directory. We specialize in ${params.niche} and publish free practitioner guides for the community.\n\nPlease let us know if you need any additional details.\n\nThanks,\n${params.brandName}`,
    },
    {
      strategy: "Digital PR / Roundup",
      targetSiteType: `Best-Of Listicles, Newsletters & Expert Roundups`,
      whyTheyWillLink: `Newsletter curators and roundup writers constantly look for fresh, concrete 2026 guides to include in weekly issues.`,
      recommendedAnchor: `${topic.slice(0, 50)}`,
      discoveryQuery: `"${params.niche}" ("weekly roundup" OR "newsletter" OR "top guides") -site:${params.apexHost}`,
      difficulty: "High",
      outreachSubject: `2026 ${topic} resource for your next issue`,
      outreachEmail: `Hi {{FirstName}},\n\nBig fan of your ${params.niche} newsletter. If you're curating practical resources for your next issue, we just released "${topic}" (${params.pageUrl}) with concrete checklists and 2026 updates.\n\nHappy to share a quick 2-sentence summary if it fits!\n\nBest,\n${params.brandName}`,
    },
  ];

  return raw.map((item) => ({
    ...item,
    searchUrl: `https://www.google.com/search?q=${encodeURIComponent(item.discoveryQuery)}`,
  }));
}

function redactOffPagePayloadForPlan<T extends { opportunities?: PageBacklinkOpportunity[]; prospectingQueries?: unknown[] }>(
  payload: T,
  planTier: StudioPlanTier,
  enforcementEnabled: boolean,
): T & { planTier: StudioPlanTier; lockedIssueCount: number; proOffPageLocked: boolean } {
  const proAllowed = !enforcementEnabled || canUseLiveWebSerpResearch(planTier);
  const visibleLimit = enforcementEnabled
    ? STUDIO_PLAN_POLICIES[planTier].limits.seoIssuesVisibleCount
    : -1;
  const baseStripped = proAllowed
    ? payload
    : {
        ...payload,
        unlinkedMentions: null,
        entityFootprint: null,
        liveRoundupAndCommunity: null,
      };
  if (visibleLimit < 0) {
    return {
      ...baseStripped,
      planTier,
      lockedIssueCount: 0,
      proOffPageLocked: !proAllowed,
    };
  }
  const opps = Array.isArray(baseStripped.opportunities) ? baseStripped.opportunities : [];
  const lockedIssueCount = Math.max(0, opps.length - visibleLimit);
  return {
    ...baseStripped,
    opportunities: opps.slice(0, visibleLimit),
    ...(Array.isArray(baseStripped.prospectingQueries)
      ? { prospectingQueries: baseStripped.prospectingQueries.slice(0, visibleLimit) }
      : {}),
    planTier,
    lockedIssueCount,
    proOffPageLocked: !proAllowed,
  };
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  try {
    const edgeLimit = await enforceEdgeRateLimit(
      request,
      "STUDIO_API_RATELIMIT",
      "studio-offpage-v2",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "Off-Page SEO rate limit reached. Please retry in a moment.",
        429,
        { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
      );
    }

    const body = requestSchema.parse(await request.json());

    const preSnap = await getStudioQuotaSnapshotForUser(auth.userId);
    if (body.mode === "pr-outreach") {
      if (preSnap.enforcementEnabled) {
        const aiCheck = checkStudioModuleAccess(preSnap.planTier, "seo_ai_fixes");
        if (!aiCheck.allowed) {
          return NextResponse.json(
            {
              ok: false,
              code: "PLAN_UPGRADE_REQUIRED",
              error: aiCheck.message,
              upgradeTarget: aiCheck.requiredTier,
            },
            { status: 403, headers: STUDIO_SECURITY_HEADERS },
          );
        }
      }
    }

    const offPreCheck = await checkStudioQuotaAvailable({
      userId: auth.userId,
      action: "seo_audit_offpage",
      domain: body.connectedSiteUrl,
    });
    if (!offPreCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: offPreCheck.reason || "QUOTA_EXCEEDED",
          error: offPreCheck.message,
          quotaExceeded: true,
          upgradeTarget: offPreCheck.upgradeTarget,
          used: offPreCheck.used,
          limit: offPreCheck.limit,
          periodEnd: offPreCheck.periodEnd,
        },
        { status: offPreCheck.httpStatus, headers: STUDIO_SECURITY_HEADERS },
      );
    }
    const brandName = body.siteName.trim() || body.connectedSiteUrl;
    const apexHost = normalizeApexHost(body.connectedSiteUrl) || "yourdomain.com";

    // Mode 1: Unified Page-Specific Off-Page Campaign (Authority + Linkability + Opportunities + Ego-Bait!)
    if (body.mode === "authority-baseline") {
      let targetUrl = body.connectedSiteUrl;
      if (body.targetPageUrl && body.targetPageUrl.trim()) {
        const check = assertUrlMatchesConnectedSite(
          body.targetPageUrl,
          body.connectedSiteUrl,
        );
        if ("reason" in check) {
          return studioErrorResponse("FORBIDDEN", check.reason, 403, {
            retryable: false,
          });
        }
        targetUrl = check.normalizedUrl;
      }

      const allowProOffPage =
        !preSnap.enforcementEnabled || canUseLiveWebSerpResearch(preSnap.planTier);
      const tierBucket = allowProOffPage
        ? "pro"
        : preSnap.planTier === "starter"
          ? "starter"
          : "free";
      const hash = createHash("sha256")
        .update(
          `${targetUrl}|${body.competitorDomains.join(",")}|${body.niche}`,
        )
        .digest("hex")
        .slice(0, 24);
      const kvKey = `studio:offpage:v4:${auth.userId}:${tierBucket}:${hash}`;

      if (!body.forceRefresh) {
        const cached = await readStudioKvJson<Record<string, unknown>>(kvKey);
        if (cached) {
          return NextResponse.json(
            redactOffPagePayloadForPlan(
              { ...cached, cached: true } as Record<string, unknown> & {
                opportunities?: PageBacklinkOpportunity[];
                prospectingQueries?: unknown[];
              },
              preSnap.planTier,
              preSnap.enforcementEnabled,
            ),
            { headers: STUDIO_SECURITY_HEADERS },
          );
        }
      }

      const [authority, pageIntel, prospectingQueries, wikidataEntity] =
        await Promise.all([
          fetchOpenPageRankScores({
            ownDomain: body.connectedSiteUrl,
            competitorDomains: body.competitorDomains,
          }),
          analyzeTargetPageForOutreach({
            targetUrl,
            connectedSiteUrl: body.connectedSiteUrl,
            brandName,
          }),
          Promise.resolve(
            buildSmartProspectingQueries({
              brandName,
              connectedSiteUrl: body.connectedSiteUrl,
              niche: body.niche,
            }),
          ),
          checkWikidataEntity({
            brandName,
            apexHost,
          }),
        ]);

      // Strictly Pro+ live Serper brand intelligence — ZERO calls on Free or Starter!
      const [unlinkedMentions, entityFootprint, liveRoundupAndCommunity] =
        allowProOffPage
          ? await Promise.all([
              scanUnlinkedBrandMentions({
                brandName,
                apexHost,
                siteUrl: body.connectedSiteUrl,
                forceRefresh: body.forceRefresh,
              }).catch(() => null),
              auditBrandEntityFootprint({
                brandName,
                apexHost,
                siteUrl: body.connectedSiteUrl,
                wikidata: wikidataEntity,
                forceRefresh: body.forceRefresh,
              }).catch(() => null),
              findLiveRoundupAndCommunityProspects({
                niche: body.niche,
                brandName,
                apexHost,
                targetPageUrl: targetUrl,
                competitorDomains: body.competitorDomains,
                forceRefresh: body.forceRefresh,
              }).catch(() => null),
            ])
          : [null, null, null];

      // Generate tailored Page-Specific Backlink & Outreach Opportunities
      let opportunities: PageBacklinkOpportunity[] = [];
      if (isStudioAiConfigured()) {
        try {
          const offPageBrain = await loadCanonicalSiteBrain({
            supabase: auth.supabase,
            userId: auth.userId,
            siteUrl: body.connectedSiteUrl,
            fallback: {
              siteName: brandName,
              niche: body.niche,
            },
          }).catch(() => null);
          const offPageBrainBlock = offPageBrain
            ? `\n${formatSiteBrainSystemBlock(offPageBrain)}\n`
            : "";

          const { data } = await generateStudioStructured({
            schema: pageOpportunitiesSchema,
            schemaName: "studio_offpage_page_opportunities_v35",
            maxOutputTokens: 2800,
            timeoutMs: 24_000,
            temperature: 0.35,
            systemPrompt: `You are a Principal White-Hat Off-Page SEO & Link Building Strategist.${offPageBrainBlock}
Analyze the specific target page below and produce 6 highly tailored, actionable backlink & outreach opportunities specifically for THIS page (never generic fluff!).
RULES:
- Every discoveryQuery must be a real, copy-ready Google search operator excluding -site:${apexHost} so the user can immediately find real websites to pitch.
- Every outreachEmail must reference the exact pageTitle and targetUrl naturally and stay concise (under 110 words).
- Mix strategies across Resource Page, Guest Post, Link Exchange / Partner, Niche Directory, Broken Link Replacement, and Digital PR / Roundup.
- If the Site Brain lists uploaded First-Party Proof Assets (case studies, benchmarks, docs), reference them naturally as credible data hooks in Digital PR / Guest Post pitches without fabricating unverified stats.
- Return valid JSON only.`,
            userPrompt: JSON.stringify({
              brandName,
              apexHost,
              targetUrl,
              pageTitle: pageIntel.linkability.pageTitle,
              pageType: pageIntel.linkability.pageType,
              niche: body.niche,
              bodyExcerpt: pageIntel.bodyExcerpt,
            }),
          });
          opportunities = data.opportunities.map((o) => ({
            ...o,
            searchUrl: `https://www.google.com/search?q=${encodeURIComponent(o.discoveryQuery)}`,
          }));
        } catch {
          opportunities = buildFallbackPageOpportunities({
            pageUrl: targetUrl,
            pageTitle: pageIntel.linkability.pageTitle,
            brandName,
            niche: body.niche,
            apexHost,
          });
        }
      } else {
        opportunities = buildFallbackPageOpportunities({
          pageUrl: targetUrl,
          pageTitle: pageIntel.linkability.pageTitle,
          brandName,
          niche: body.niche,
          apexHost,
        });
      }

      await consumeStudioQuotaOrReject({
        userId: auth.userId,
        action: "seo_audit_offpage",
        domain: body.connectedSiteUrl,
      }).catch(() => null);

      const payload = {
        ok: true,
        cached: false,
        auditedPlanTier: preSnap.planTier,
        proOffPageLocked: !allowProOffPage,
        targetPageUrl: targetUrl,
        authority,
        linkability: pageIntel.linkability,
        egoBaitTargets: pageIntel.egoBaitTargets,
        opportunities,
        prospectingQueries,
        wikidataEntity,
        unlinkedMentions,
        entityFootprint,
        liveRoundupAndCommunity,
      };
      await writeStudioKvJson(kvKey, payload, 43_200); // 12h cache
      return NextResponse.json(
        redactOffPagePayloadForPlan(payload, preSnap.planTier, preSnap.enforcementEnabled),
        { headers: STUDIO_SECURITY_HEADERS },
      );
    }

    if (body.mode === "verify-backlinks") {
      const csvUrls = body.gscCsvText
        ? parseGscBacklinksCsv(body.gscCsvText, body.maxUrls)
        : [];
      const combined = [...body.referringUrls, ...csvUrls];
      if (combined.length === 0) {
        return studioErrorResponse(
          "INVALID_INPUT",
          "Paste at least one referring URL or upload a Google Search Console Links CSV.",
          400,
          { retryable: false },
        );
      }

      const result = await verifyBacklinksBatch({
        referringUrls: combined,
        connectedSiteUrl: body.connectedSiteUrl,
        brandName,
        maxUrls: body.maxUrls,
      });

      await consumeStudioQuotaOrReject({
        userId: auth.userId,
        action: "seo_audit_offpage",
        domain: body.connectedSiteUrl,
      }).catch(() => null);

      return NextResponse.json(
        {
          ok: true,
          importedFromCsvCount: csvUrls.length,
          ...result,
        },
        { headers: STUDIO_SECURITY_HEADERS },
      );
    }

    // Mode 3: AI Digital PR, Guest Posting & Outreach Campaign Pack
    let targetAssetUrl = body.connectedSiteUrl;
    if (body.targetPageUrl && body.targetPageUrl.trim()) {
      const check = assertUrlMatchesConnectedSite(
        body.targetPageUrl,
        body.connectedSiteUrl,
      );
      if ("reason" in check) {
        return studioErrorResponse("FORBIDDEN", check.reason, 403, {
          retryable: false,
        });
      }
      targetAssetUrl = check.normalizedUrl;
    }

    let pack: OffPagePrOutreachPack | null = null;
    if (isStudioAiConfigured()) {
      try {
        const prBrain = await loadCanonicalSiteBrain({
          supabase: auth.supabase,
          userId: auth.userId,
          siteUrl: body.connectedSiteUrl,
          fallback: {
            siteName: brandName,
            niche: body.niche,
          },
        }).catch(() => null);
        const prBrainBlock = prBrain ? `\n${formatSiteBrainSystemBlock(prBrain)}\n` : "";

        const { data } = await generateStudioStructured({
          schema: prOutreachSchema,
          schemaName: "studio_offpage_pr_outreach_v2",
          maxOutputTokens: 2600,
          timeoutMs: 26_000,
          temperature: 0.35,
          systemPrompt: `You are a White-Hat Digital PR & Off-Page SEO Strategist.${prBrainBlock}
Produce linkable asset ideas, high-acceptance guest post pitches, and concise human outreach email templates (never spam or paid link schemes) tailored to the brand and target page. When First-Party Proof Assets exist in the Brand Knowledge Vault, turn them into concrete data-backed PR hooks (never invent fake metrics). Return valid JSON only.`,
          userPrompt: JSON.stringify({
            brandName,
            connectedSiteUrl: body.connectedSiteUrl,
            targetPageUrl: targetAssetUrl,
            niche: body.niche,
            competitorDomains: body.competitorDomains,
          }),
        });
        pack = data;
      } catch {
        // Fallback below
      }
    }

    if (!pack) {
      pack = {
        linkableAssets: [
          {
            title: `${body.niche} Interactive Cost & ROI Calculator`,
            assetFormat: "Free Interactive Micro-Tool",
            whyPublishersLink:
              "Bloggers and journalists prefer linking to interactive calculators rather than explaining raw formulas.",
            targetLinkerPersona: `${body.niche} editors, newsletters, and educators`,
          },
          {
            title: `2026 ${body.niche} Benchmark Checklist & Scorecard`,
            assetFormat: "Original Research + Visual Infographic",
            whyPublishersLink:
              "Structured checklists and embeddable visual diagrams earn organic editorial citations and AI references.",
            targetLinkerPersona: "Industry bloggers and B2B content managers",
          },
          {
            title: `Free ${body.niche} Templates & Verification Kit`,
            assetFormat: "Ungated Resource Hub",
            whyPublishersLink:
              "Resource roundups consistently link to practical, no-signup practitioner templates.",
            targetLinkerPersona: "Resource page curators and community leads",
          },
        ],
        guestPostPitches: [
          {
            workingTitle: `What Actually Works in ${body.niche} in 2026 (Field Benchmarks)`,
            hostAudienceFit: "Industry publications and practitioner blogs",
            uniqueAngle: "First-hand lessons and real metrics instead of generic tips.",
          },
          {
            workingTitle: `7 Costly ${body.niche} Mistakes We Audited This Year`,
            hostAudienceFit: "Founder and marketing operations blogs",
            uniqueAngle: "Before-and-after teardown format editors love publishing.",
          },
          {
            workingTitle: `Step-by-Step ${body.niche} Playbook for Lean Teams`,
            hostAudienceFit: "SaaS and small-business growth newsletters",
            uniqueAngle: "Actionable 30-minute workflow with a clear checklist.",
          },
        ],
        outreachTemplates: [
          {
            scenario: "Unlinked Brand Mention Reclamation",
            subjectLine: `Quick note on your ${brandName} mention`,
            bodyTemplate: `Hi {{FirstName}},\n\nThanks for referencing ${brandName} in your piece on {{ArticleTopic}}.\n\nIf it helps your readers explore the full resource, feel free to link the mention to ${targetAssetUrl}. Either way, appreciate the shoutout!\n\nBest,\n${brandName}`,
          },
          {
            scenario: "Value-First Guest Post Pitch",
            subjectLine: `Original ${body.niche} teardown idea for {{PublicationName}}`,
            bodyTemplate: `Hi {{FirstName}},\n\nI've been following {{PublicationName}}'s coverage on ${body.niche}. I'd love to contribute a practical, zero-fluff guide based on our real workflow at ${brandName} (${targetAssetUrl}).\n\nWould you be open to 2–3 tailored headline ideas?\n\nCheers,\n${brandName}`,
          },
        ],
      };
    }

    await consumeStudioQuotaOrReject({
      userId: auth.userId,
      action: "seo_audit_offpage",
      domain: body.connectedSiteUrl,
    }).catch(() => null);

    return NextResponse.json(
      { ok: true, targetPageUrl: targetAssetUrl, pack },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Off-Page SEO request failed.",
      400,
      { retryable: true },
    );
  }
}
