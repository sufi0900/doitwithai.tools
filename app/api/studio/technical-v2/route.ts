import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
  checkStudioQuotaAvailable,
  consumeStudioQuotaOrReject,
  getStudioQuotaSnapshotForUser,
} from "@/lib/billing/studio-entitlements.server";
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
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  enforceEdgeRateLimit,
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";
import { assertUrlMatchesConnectedSite } from "@/lib/studio/domain-lock";
import {
  runDeepTechnicalAudit,
  type TechnicalAuditReportV2,
} from "@/lib/studio/technical-audit.server";

export const dynamic = "force-dynamic";
export const maxDuration = 40;

const requestSchema = z.object({
  url: z.string().min(1).max(800),
  connectedSiteUrl: z.string().min(3).max(500),
  syncedSitemapCount: z.number().int().min(0).max(50_000).default(0),
  sitemapSampleUrls: z.array(z.string().max(800)).max(20).default([]),
  linkSampleLimit: z.number().int().min(5).max(25).default(20),
  includeCwv: z.boolean().default(false),
  forceRefresh: z.boolean().default(false),
});

interface CachedTechnicalPayload {
  ok: true;
  cached: boolean;
  auditedPlanTier: StudioPlanTier;
  technical: TechnicalAuditReportV2;
}

function redactTechnicalReportForPlan(
  technical: TechnicalAuditReportV2,
  planTier: StudioPlanTier,
  enforcementEnabled: boolean,
): { technical: TechnicalAuditReportV2; lockedIssueCount: number } {
  const visibleLimit = enforcementEnabled
    ? STUDIO_PLAN_POLICIES[planTier].limits.seoIssuesVisibleCount
    : -1;
  if (visibleLimit < 0) return { technical, lockedIssueCount: 0 };

  const issues = Array.isArray(technical.prioritizedIssues)
    ? technical.prioritizedIssues
    : [];
  const lockedIssueCount = Math.max(0, issues.length - visibleLimit);
  if (lockedIssueCount === 0) return { technical, lockedIssueCount: 0 };

  return {
    technical: {
      ...technical,
      prioritizedIssues: issues.map((issue, idx) =>
        idx < visibleLimit
          ? issue
          : {
              ...issue,
              detail:
                "Upgrade to Starter ($9/mo) to unlock the full Technical SEO fix details.",
            },
      ),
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
      "studio-technical-v2",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "Technical SEO inspection rate limit reached. Please retry shortly.",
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
    // Strict Pro+ gating: NEVER run 15-URL sitemap crawler or live PSI for Free or Starter!
    const allowProTechnical =
      !preSnap.enforcementEnabled || canUseLiveWebSerpResearch(preSnap.planTier);
    const tierBucket = allowProTechnical
      ? "pro"
      : preSnap.planTier === "starter"
        ? "starter"
        : "free";

    const cacheHash = createHash("sha256")
      .update(`${safeUrl.href}|v4`)
      .digest("hex")
      .slice(0, 24);
    const kvKey = `studio:technical:v4:${auth.userId}:${tierBucket}:${cacheHash}`;

    if (!body.forceRefresh) {
      const cached = await readStudioKvJson<CachedTechnicalPayload>(kvKey);
      if (cached) {
        const { technical: safeTech, lockedIssueCount } = redactTechnicalReportForPlan(
          cached.technical,
          preSnap.planTier,
          preSnap.enforcementEnabled,
        );
        return NextResponse.json(
          {
            ...cached,
            technical: allowProTechnical
              ? safeTech
              : {
                  ...safeTech,
                  sitemapHealthSample: null,
                  developerFixes: undefined,
                },
            auditedPlanTier: cached.auditedPlanTier || preSnap.planTier,
            proTechnicalLocked: !allowProTechnical,
            cached: true,
            planTier: preSnap.planTier,
            lockedIssueCount,
          },
          { headers: STUDIO_SECURITY_HEADERS },
        );
      }
    }

    const techPreCheck = await checkStudioQuotaAvailable({
      userId: auth.userId,
      action: "seo_audit_tech",
      domain: body.connectedSiteUrl,
    });
    if (!techPreCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: techPreCheck.reason || "QUOTA_EXCEEDED",
          error: techPreCheck.message,
          quotaExceeded: true,
          upgradeTarget: techPreCheck.upgradeTarget,
          used: techPreCheck.used,
          limit: techPreCheck.limit,
          periodEnd: techPreCheck.periodEnd,
        },
        { status: techPreCheck.httpStatus, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const technical = await runDeepTechnicalAudit({
      url: safeUrl.href,
      syncedSitemapCount: body.syncedSitemapCount,
      sitemapSampleUrls: allowProTechnical ? body.sitemapSampleUrls : [],
      linkSampleLimit: body.linkSampleLimit,
      includeCwv: false, // Async /pagespeed endpoint handles live Lighthouse/CrUX without blocking core audit
      allowProTechnicalChecks: allowProTechnical,
    });

    const techConsume = await consumeStudioQuotaOrReject({
      userId: auth.userId,
      action: "seo_audit_tech",
      domain: body.connectedSiteUrl,
    });
    if (!techConsume.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: techConsume.reason || "QUOTA_EXCEEDED",
          error: techConsume.message,
          quotaExceeded: true,
          upgradeTarget: techConsume.upgradeTarget,
          used: techConsume.used,
          limit: techConsume.limit,
          periodEnd: techConsume.periodEnd,
        },
        { status: techConsume.httpStatus, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const payload: CachedTechnicalPayload = {
      ok: true,
      cached: false,
      auditedPlanTier: preSnap.planTier,
      technical,
    };

    await writeStudioKvJson(kvKey, payload, 86_400);

    const { technical: safeTech, lockedIssueCount } = redactTechnicalReportForPlan(
      technical,
      preSnap.planTier,
      preSnap.enforcementEnabled,
    );
    return NextResponse.json(
      {
        ...payload,
        technical: allowProTechnical
          ? safeTech
          : {
              ...safeTech,
              sitemapHealthSample: null,
              developerFixes: undefined,
            },
        proTechnicalLocked: !allowProTechnical,
        planTier: preSnap.planTier,
        lockedIssueCount,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Technical SEO inspection failed.",
      400,
      { retryable: true },
    );
  }
}
