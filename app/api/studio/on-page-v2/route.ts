import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { checkStudioModuleAccess, consumeStudioQuotaOrReject, getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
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
  generateStudioStructured,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";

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
  report: DeepOnPageDeterministicReport;
  aiPatch: OnPageAiPatchV2;
  usedAi: boolean;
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

    const cacheHash = createHash("sha256")
      .update(`${safeUrl.href}|${body.targetKeyword.trim().toLowerCase()}`)
      .digest("hex")
      .slice(0, 24);
    const kvKey = `studio:onpage:v3:${auth.userId}:${cacheHash}`;

    const cached = await readStudioKvJson<CachedOnPagePayload>(kvKey);
    if (cached && !body.forceRefresh) {
      return NextResponse.json(
        { ...cached, cached: true },
        { headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const auditQuota = await consumeStudioQuotaOrReject({
      userId: auth.userId,
      action: "seo_audit_onpage",
      domain: body.connectedSiteUrl,
    });
    if (!auditQuota.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: auditQuota.reason || "QUOTA_EXCEEDED",
          error: auditQuota.message,
          quotaExceeded: true,
          upgradeTarget: auditQuota.upgradeTarget,
          used: auditQuota.used,
          limit: auditQuota.limit,
          periodEnd: auditQuota.periodEnd,
        },
        { status: auditQuota.httpStatus, headers: STUDIO_SECURITY_HEADERS },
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

    let aiPatch: OnPageAiPatchV2;
    let usedAi = false;

    if (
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

        const { data } = await generateStudioStructured({
          schema: aiPatchSchema,
          schemaName: "studio_onpage_v3_patch",
          maxOutputTokens: 2000,
          timeoutMs: 24_000,
          temperature: 0.4,
          systemPrompt: `You are a Principal On-Page SEO, CTR Copywriter & GEO Specialist optimizing a ${report.pageType} page in ${new Date().getUTCFullYear()}.
STRICT RULES:
1. NEVER return currentTitle, currentMetaDescription, or currentH1 verbatim/unchanged — every recommendation MUST be a measurably stronger, CTR-engineered rewrite tailored to the actual page content and target keyword.
2. Front-load the target keyword naturally in recommendedTitle (48–60 chars) and recommendedMetaDescription (135–156 chars with a concrete value hook).
3. Respect pageType (${report.pageType}): never turn a homepage, service, or tool page into a generic blog post.
4. Make geoAnswerCapsule50Words a crisp 40–55 word direct answer citing concrete specifics from bodyExcerpt.
5. Return valid JSON only.`,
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

    const payload: CachedOnPagePayload = {
      ok: true,
      cached: false,
      report,
      aiPatch,
      usedAi,
    };

    await writeStudioKvJson(kvKey, payload, 21_600);

    const snap = await getStudioQuotaSnapshotForUser(auth.userId);
    const aiFixCheck = snap.enforcementEnabled
      ? checkStudioModuleAccess(snap.planTier, "seo_ai_fixes")
      : { allowed: true, requiredTier: snap.planTier };
    return NextResponse.json(
      aiFixCheck.allowed
        ? { ...payload, planTier: snap.planTier, aiPatchLocked: false }
        : {
            ...payload,
            planTier: snap.planTier,
            aiPatch: null,
            usedAi: false,
            aiPatchLocked: true,
            aiPatchRequiredTier: aiFixCheck.requiredTier,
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
