import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { checkStudioModuleAccess, checkStudioQuotaAvailable, consumeStudioQuotaOrReject, getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import {
  STUDIO_PLAN_POLICIES,
  canUseLiveWebSerpResearch,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import { createHash } from "node:crypto";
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
import { assertUrlMatchesConnectedSite } from "@/lib/studio/domain-lock";
import {
  runDeepOnPageRubric,
  type DeepOnPageDeterministicReport,
} from "@/lib/studio/on-page-rubric.server";
import {
  runOnPageSerpBenchmark,
  type OnPageSerpBenchmark,
} from "@/lib/studio/on-page-serp-benchmark.server";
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
  url: z.string().min(1).max(800),
  connectedSiteUrl: z.string().min(3).max(500),
  targetKeyword: z.string().max(140).default(""),
  siteName: z.string().max(160).default(""),
  niche: z.string().max(240).default(""),
  audience: z.string().max(240).default(""),
  forceRefresh: z.boolean().default(false),
  sitemapUrls: z
    .array(
      z.object({
        url: z.string().max(800),
        title: z.string().max(240).default(""),
      }),
    )
    .max(500)
    .default([]),
});

const aiPatchSchema = z.object({
  targetKeyword: z.string().min(2).max(100),
  recommendedTitle: z.string().min(24).max(66),
  recommendedMetaDescription: z.string().min(100).max(165),
  recommendedH1: z.string().min(12).max(100),
  geoAnswerCapsule50Words: z.string().min(40).max(420),
  missingSubtopics: z.array(z.string().min(6).max(120)).min(3).max(6),
  recommendedFaqs: z
    .array(
      z.object({
        question: z.string().min(8).max(160),
        answer: z.string().min(20).max(380),
      }),
    )
    .min(2)
    .max(4),
});

export type OnPageAiPatchV2 = z.infer<typeof aiPatchSchema>;

interface CachedOnPagePayload {
  ok: true;
  cached: boolean;
  auditedPlanTier: StudioPlanTier;
  report: DeepOnPageDeterministicReport;
  aiPatch: OnPageAiPatchV2;
  serpBenchmark: OnPageSerpBenchmark | null;
  jsonLdPatch: string | null;
  usedAi: boolean;
}

function buildRecommendedJsonLdPatch(params: {
  report: DeepOnPageDeterministicReport;
  aiPatch: OnPageAiPatchV2;
  siteName?: string;
}): string {
  const { report, aiPatch, siteName } = params;
  const nowDate = new Date().toISOString().slice(0, 10);
  let origin = "";
  let pathSegments: string[] = [];
  try {
    const u = new URL(report.pageUrl);
    origin = u.origin;
    pathSegments = u.pathname.split("/").filter(Boolean);
  } catch {
    origin = "";
  }

  const graph: Record<string, unknown>[] = [
    {
      "@type": report.pageType === "blog" ? "Article" : "WebPage",
      "@id": `${report.pageUrl}#main`,
      url: report.pageUrl,
      name: aiPatch.recommendedTitle || report.title,
      headline: aiPatch.recommendedH1 || report.currentH1 || report.title,
      description: aiPatch.recommendedMetaDescription || report.metaDescription,
      dateModified: nowDate,
      ...(siteName
        ? {
            publisher: {
              "@type": "Organization",
              name: siteName,
              ...(origin ? { url: origin } : {}),
            },
          }
        : {}),
    },
  ];

  if (origin) {
    const crumbs = [
      { "@type": "ListItem", position: 1, name: siteName || "Home", item: origin },
      ...pathSegments.map((seg, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: seg.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        item: `${origin}/${pathSegments.slice(0, i + 1).join("/")}`,
      })),
    ];
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs,
    });
  }

  if (aiPatch.recommendedFaqs?.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: aiPatch.recommendedFaqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    });
  }

  const jsonBody = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);
  return `<script type="application/ld+json">\n${jsonBody}\n</script>`;
}

function titleCase(str: string): string {
  return str
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function buildFallbackAiPatch(
  report: DeepOnPageDeterministicReport,
  siteName = "",
): OnPageAiPatchV2 {
  const year = new Date().getUTCFullYear();
  const kw = titleCase(report.inferredKeyword || "Core Topic");
  const brandSuffix = siteName.trim() ? ` | ${siteName.trim()}` : "";

  // Never echo a short or identical current title/meta/H1 verbatim — actively sharpen it
  const proposedTitle = `${kw}: Requirements, Checklist & Guide (${year})${brandSuffix}`.slice(
    0,
    60,
  );
  const proposedMeta = `Get clear, up-to-date ${kw.toLowerCase()} guidance for ${year}. Compare key criteria, avoid common pitfalls, and follow practical next steps.`.slice(
    0,
    156,
  );
  const proposedH1 = `${kw}: Complete ${year} Guide & Actionable Breakdown`;

  return {
    targetKeyword: report.inferredKeyword,
    recommendedTitle: proposedTitle,
    recommendedMetaDescription: proposedMeta,
    recommendedH1: proposedH1,
    geoAnswerCapsule50Words: `${kw} requires aligning search intent, verified criteria, and clear next steps. This ${year} resource outlines the essential requirements, key decision points, and practical actions readers and AI search engines look for when evaluating ${kw.toLowerCase()}.`,
    missingSubtopics: [
      `Eligibility criteria and key requirements for ${kw}`,
      `Common ${kw} mistakes and how to resolve them fast`,
      `Step-by-step ${kw} checklist updated for ${year}`,
    ],
    recommendedFaqs: [
      {
        question: `What are the key requirements for ${kw} in ${year}?`,
        answer: `Verify eligibility criteria, prepare required documentation early, and follow the step-by-step checklist tailored to your exact use case.`,
      },
      {
        question: `How can you avoid common delays with ${kw}?`,
        answer: `Double-check all core fields, align supporting evidence upfront, and review updated ${year} guidelines before submitting.`,
      },
    ],
  };
}

function redactOnPageReportForPlan(
  report: DeepOnPageDeterministicReport,
  planTier: StudioPlanTier,
  enforcementEnabled: boolean,
): { report: DeepOnPageDeterministicReport; lockedIssueCount: number } {
  const visibleLimit = enforcementEnabled
    ? STUDIO_PLAN_POLICIES[planTier].limits.seoIssuesVisibleCount
    : -1;
  if (visibleLimit < 0) return { report, lockedIssueCount: 0 };

  let seenIssues = 0;
  let lockedIssueCount = 0;
  const redactedCategories = report.categories.map((cat) => ({
    ...cat,
    checks: cat.checks.map((chk) => {
      if (chk.status === "pass") return chk;
      seenIssues += 1;
      if (seenIssues <= visibleLimit) return chk;
      lockedIssueCount += 1;
      return {
        ...chk,
        value: "Locked on Free plan",
        recommendation:
          "Upgrade to Starter ($9/mo) to unlock the full On-Page SEO issue breakdown and recommendations.",
        locked: true,
      };
    }),
  }));

  return {
    report: {
      ...report,
      categories: redactedCategories,
    },
    lockedIssueCount,
  };
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  try {
    const edgeLimit = await enforceEdgeRateLimit(
      request,
      "STUDIO_API_RATELIMIT",
      "studio-onpage-v2",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "On-Page audit rate limit reached. Please retry in a moment.",
        429,
        { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
      );
    }

    const body = requestSchema.parse(await request.json());

    const domainCheck = assertUrlMatchesConnectedSite(
      body.url,
      body.connectedSiteUrl,
    );
    if ("reason" in domainCheck) {
      return studioErrorResponse("FORBIDDEN", domainCheck.reason, 403, {
        retryable: false,
      });
    }

    let safeUrl: URL;
    try {
      safeUrl = assertSafePublicUrl(domainCheck.normalizedUrl);
    } catch (ssrfErr) {
      return studioErrorResponse(
        "SSRF_BLOCKED",
        ssrfErr instanceof Error
          ? ssrfErr.message
          : "Only public http:// and https:// URLs are allowed.",
        400,
        { retryable: false },
      );
    }

    const preSnap = await getStudioQuotaSnapshotForUser(auth.userId);
    const aiFixCheck = preSnap.enforcementEnabled
      ? checkStudioModuleAccess(preSnap.planTier, "seo_ai_fixes")
      : { allowed: true, requiredTier: preSnap.planTier };
    // STRICT Pro+ gating: NEVER invoke Serper / live SERP benchmark for Free or Starter!
    const allowSerpBenchmark =
      !preSnap.enforcementEnabled || canUseLiveWebSerpResearch(preSnap.planTier);
    const tierCacheBucket = allowSerpBenchmark
      ? "pro"
      : aiFixCheck.allowed
        ? "starter"
        : "free";

    const cacheHash = createHash("sha256")
      .update(`${safeUrl.href}|${body.targetKeyword.trim().toLowerCase()}`)
      .digest("hex")
      .slice(0, 24);
    const kvKey = `studio:onpage:v4:${auth.userId}:${tierCacheBucket}:${cacheHash}`;

    const cached = await readStudioKvJson<CachedOnPagePayload>(kvKey);
    if (cached && !body.forceRefresh) {
      const { report: safeCachedReport, lockedIssueCount } = redactOnPageReportForPlan(
        cached.report,
        preSnap.planTier,
        preSnap.enforcementEnabled,
      );
      return NextResponse.json(
        aiFixCheck.allowed
          ? {
              ...cached,
              report: safeCachedReport,
              serpBenchmark: allowSerpBenchmark ? cached.serpBenchmark ?? null : null,
              serpBenchmarkLocked: !allowSerpBenchmark,
              serpBenchmarkRequiredTier: allowSerpBenchmark ? undefined : "pro",
              auditedPlanTier: cached.auditedPlanTier || preSnap.planTier,
              cached: true,
              planTier: preSnap.planTier,
              aiPatchLocked: false,
              lockedIssueCount,
            }
          : {
              ...cached,
              report: safeCachedReport,
              serpBenchmark: null,
              serpBenchmarkLocked: true,
              serpBenchmarkRequiredTier: "pro",
              jsonLdPatch: null,
              auditedPlanTier: cached.auditedPlanTier || preSnap.planTier,
              cached: true,
              planTier: preSnap.planTier,
              aiPatch: null,
              usedAi: false,
              aiPatchLocked: true,
              aiPatchRequiredTier: aiFixCheck.requiredTier,
              lockedIssueCount,
            },
        { headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const auditPreCheck = await checkStudioQuotaAvailable({
      userId: auth.userId,
      action: "seo_audit_onpage",
      domain: body.connectedSiteUrl,
    });
    if (!auditPreCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: auditPreCheck.reason || "QUOTA_EXCEEDED",
          error: auditPreCheck.message,
          quotaExceeded: true,
          upgradeTarget: auditPreCheck.upgradeTarget,
          used: auditPreCheck.used,
          limit: auditPreCheck.limit,
          periodEnd: auditPreCheck.periodEnd,
        },
        { status: auditPreCheck.httpStatus, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const pageRes = await safePublicFetch(safeUrl.href, {
      timeoutMs: 9500,
      maxBytes: 750_000,
      maxRedirects: 4,
    });
    if (pageRes.status < 200 || pageRes.status >= 400 || !pageRes.text) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        `Could not fetch live HTML from ${safeUrl.href} (HTTP ${pageRes.status || "timeout"}).`,
        502,
        { retryable: true },
      );
    }

    const report = runDeepOnPageRubric({
      pageUrl: pageRes.finalUrl || safeUrl.href,
      html: pageRes.text,
      explicitKeyword: body.targetKeyword,
      sitemapUrls: body.sitemapUrls,
    });

    // Pro, Agency & Unlimited ONLY: Run live Top-10 Google SERP Competitor Benchmark (NLP + PAA gaps).
    // Strictly skipped on Free & Starter so zero paid Serper calls ever fire on lower tiers.
    const serpBenchmark: OnPageSerpBenchmark | null = allowSerpBenchmark
      ? await runOnPageSerpBenchmark({
          targetKeyword: body.targetKeyword.trim() || report.inferredKeyword,
          pageBodyText: report.bodyExcerpt,
          pageHeadings: [report.currentH1, ...report.h2Headings].filter(Boolean),
          forceRefresh: body.forceRefresh,
        }).catch(() => null)
      : null;

    let aiPatch: OnPageAiPatchV2;
    let usedAi = false;

    if (!aiFixCheck.allowed) {
      aiPatch = buildFallbackAiPatch(report, body.siteName);
    } else if (
      cached &&
      !body.forceRefresh &&
      cached.report.contentHash === report.contentHash &&
      cached.aiPatch
    ) {
      aiPatch = cached.aiPatch;
      usedAi = cached.usedAi;
    } else if (isStudioAiConfigured()) {
      try {
        const failedOrReview = report.categories
          .flatMap((c) => c.checks)
          .filter((chk) => chk.status === "critical" || chk.status === "review")
          .slice(0, 8)
          .map((chk) => `${chk.label}: ${chk.value}`);

        const onPageBrain = await loadCanonicalSiteBrain({
          supabase: auth.supabase,
          userId: auth.userId,
          siteUrl: body.connectedSiteUrl || report.pageUrl,
          fallback: {
            siteName: body.siteName,
            niche: body.niche,
            audience: body.audience,
          },
        }).catch(() => null);
        const onPageBrainBlock = onPageBrain
          ? `\n${formatSiteBrainSystemBlock(onPageBrain)}\n`
          : "";

        const { data } = await generateStudioStructured({
          schema: aiPatchSchema,
          schemaName: "studio_onpage_v3_patch",
          maxOutputTokens: 2000,
          timeoutMs: 24_000,
          temperature: 0.4,
          systemPrompt: `You are a Principal On-Page SEO, CTR Copywriter & GEO Specialist optimizing a ${report.pageType} page in ${new Date().getUTCFullYear()}.${onPageBrainBlock}
STRICT RULES:
1. NEVER return currentTitle, currentMetaDescription, or currentH1 verbatim/unchanged — every recommendation MUST be a measurably stronger, CTR-engineered rewrite tailored to the actual page content and target keyword.
2. Front-load the target keyword naturally in recommendedTitle (48–60 chars) and recommendedMetaDescription (135–156 chars with a concrete value hook).
3. Respect pageType (${report.pageType}): never turn a homepage, service, or tool page into a generic blog post.
4. Make geoAnswerCapsule50Words a crisp 40–55 word direct answer citing concrete specifics from bodyExcerpt.
5. Respect any Brand Knowledge Vault Editorial Rules in Site Brain and, if first-party proof assets exist, suggest high-authority missingSubtopics that reinforce E-E-A-T.
6. Return valid JSON only.`,
          userPrompt: JSON.stringify({
            url: report.pageUrl,
            pageType: report.pageType,
            siteName: body.siteName || undefined,
            niche: body.niche || undefined,
            audience: body.audience || undefined,
            inferredKeyword: report.inferredKeyword,
            currentTitle: report.title,
            currentMetaDescription: report.metaDescription,
            currentH1: report.currentH1,
            h2Headings: report.h2Headings.slice(0, 10),
            topicalNgrams: report.topicalNgrams.slice(0, 8).map((n) => n.phrase),
            auditIssues: failedOrReview,
            ...(serpBenchmark
              ? {
                  liveSerpMissingNlpTerms: serpBenchmark.missingNlpTerms.slice(0, 10),
                  liveSerpUnansweredPaa: serpBenchmark.unansweredPaaQuestions.slice(0, 6),
                  liveSerpTopCompetitorTitles: serpBenchmark.topCompetitors.map((c) => c.title),
                }
              : {}),
            bodyExcerpt: report.bodyExcerpt.slice(0, 1400),
          }),
        });
        aiPatch = data;
        usedAi = true;
      } catch {
        aiPatch = buildFallbackAiPatch(report, body.siteName);
      }
    } else {
      aiPatch = buildFallbackAiPatch(report, body.siteName);
    }

    const auditConsume = await consumeStudioQuotaOrReject({
      userId: auth.userId,
      action: "seo_audit_onpage",
      domain: body.connectedSiteUrl,
    });
    if (!auditConsume.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: auditConsume.reason || "QUOTA_EXCEEDED",
          error: auditConsume.message,
          quotaExceeded: true,
          upgradeTarget: auditConsume.upgradeTarget,
          used: auditConsume.used,
          limit: auditConsume.limit,
          periodEnd: auditConsume.periodEnd,
        },
        { status: auditConsume.httpStatus, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const jsonLdPatch = aiFixCheck.allowed
      ? buildRecommendedJsonLdPatch({ report, aiPatch, siteName: body.siteName })
      : null;

    const payload: CachedOnPagePayload = {
      ok: true,
      cached: false,
      auditedPlanTier: preSnap.planTier,
      report,
      aiPatch,
      serpBenchmark,
      jsonLdPatch,
      usedAi,
    };

    await writeStudioKvJson(kvKey, payload, 21_600);

    const { report: safeReport, lockedIssueCount } = redactOnPageReportForPlan(
      report,
      preSnap.planTier,
      preSnap.enforcementEnabled,
    );
    return NextResponse.json(
      aiFixCheck.allowed
        ? {
            ...payload,
            report: safeReport,
            serpBenchmark: allowSerpBenchmark ? serpBenchmark : null,
            serpBenchmarkLocked: !allowSerpBenchmark,
            serpBenchmarkRequiredTier: allowSerpBenchmark ? undefined : "pro",
            planTier: preSnap.planTier,
            aiPatchLocked: false,
            lockedIssueCount,
          }
        : {
            ...payload,
            report: safeReport,
            serpBenchmark: null,
            serpBenchmarkLocked: true,
            serpBenchmarkRequiredTier: "pro",
            jsonLdPatch: null,
            planTier: preSnap.planTier,
            aiPatch: null,
            usedAi: false,
            aiPatchLocked: true,
            aiPatchRequiredTier: aiFixCheck.requiredTier,
            lockedIssueCount,
          },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "On-Page audit request failed.",
      400,
      { retryable: true },
    );
  }
}
