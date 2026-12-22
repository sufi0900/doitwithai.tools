import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { STUDIO_PLAN_POLICIES, canUseLiveWebSerpResearch, partitionVisibleAndLocked } from "@/lib/billing/studio-plans";
import { checkStudioQuotaAvailable, consumeStudioQuotaOrReject, getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { moderateStudioInput } from "@/lib/safety/content-moderation.server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import { synthesizeAiSiteKeywordsAndIdeas } from "@/lib/studio/site-snapshot.server";
import { loadCanonicalSiteBrain } from "@/lib/studio/site-brain.server";
import {
  STUDIO_SECURITY_HEADERS,
  assertSafePublicUrl,
  getIdempotencyKey,
  runWithIdempotency,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  enforceEdgeRateLimit,
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const requestSchema = z.object({
  siteId: z.string().min(1).max(120).default("studio-site"),
  workspaceType: z.enum(["website", "brand_profile"]).default("website"),
  siteUrl: z.string().max(500).default(""),
  siteName: z.string().max(160).default(""),
  niche: z.string().max(240).default(""),
  businessModel: z.string().max(80).optional(),
  coreOfferSummary: z.string().max(600).optional(),
  coreTopics: z.array(z.string().max(80)).max(12).optional(),
  audience: z.string().max(240).default(""),
  primaryGoal: z.string().max(300).default(""),
  focusTopic: z.string().max(200).default(""),
  discoveryMode: z
    .enum([
      "smart-mix",
      "questions-paa",
      "comparisons-commercial",
      "quick-wins",
      "gsc-opportunities",
    ])
    .default("smart-mix"),
  countryCode: z.string().max(12).default("us"),
  gscQueries: z
    .array(
      z.object({
        query: z.string().max(160),
        impressions: z.number().nonnegative().default(0),
        clicks: z.number().nonnegative().optional(),
        position: z.number().nonnegative().optional(),
      }),
    )
    .max(50)
    .default([]),
  existingKeywords: z.array(z.string().max(160)).max(300).default([]),
  sitemapUrls: z
    .array(
      z.object({
        url: z.string().max(600),
        title: z.string().max(240).default(""),
      }),
    )
    .max(1000)
    .default([]),
});

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  try {
    const edgeLimit = await enforceEdgeRateLimit(
      request,
      "STUDIO_API_RATELIMIT",
      "studio-discover-keywords",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "Keyword discovery rate limit reached. Please retry in a moment.",
        429,
        { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
      );
    }

    const limit = await checkStudioRateLimit(request, "studio-discover-keywords", {
      dailyLimit: 80,
      burstLimit: 12,
    });
    if (!limit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "Keyword discovery rate limit reached. Please retry shortly.",
        429,
        { retryable: true, retryAfterSec: 45 },
      );
    }

    const raw = await request.json();
    const body = requestSchema.parse(raw);

    const moderation = moderateStudioInput({
      texts: [body.siteName, body.niche, body.coreOfferSummary, body.primaryGoal, body.focusTopic],
      route: "/api/studio/discover-keywords",
      userId: auth.userId,
    });
    if (!moderation.allowed) {
      return studioErrorResponse(moderation.code, moderation.message, 422, { retryable: false });
    }

    const isBrandProfile = body.workspaceType === "brand_profile" || !body.siteUrl.trim();
    let safeSiteUrl: URL | null = null;
    if (isBrandProfile) {
      if (!body.niche.trim() && !body.focusTopic.trim() && !body.siteName.trim()) {
        return studioErrorResponse(
          "INVALID_INPUT",
          "Enter a core niche or focus topic to discover keywords for your Custom Workspace.",
          400,
          { retryable: false },
        );
      }
    } else {
      try {
        safeSiteUrl = assertSafePublicUrl(body.siteUrl);
      } catch (ssrfErr) {
        return studioErrorResponse(
          "SSRF_BLOCKED",
          ssrfErr instanceof Error
            ? ssrfErr.message
            : "A valid public website URL is required.",
          400,
          { retryable: false },
        );
      }
    }

    const idempotencyKey = getIdempotencyKey(request);
    const kvCacheKey = idempotencyKey
      ? `studio:idemp:keywords:v2:${auth.userId}:${idempotencyKey}`
      : "";

    if (kvCacheKey) {
      const cached = await readStudioKvJson<Record<string, unknown>>(kvCacheKey);
      if (cached) {
        return NextResponse.json(cached, { headers: STUDIO_SECURITY_HEADERS });
      }
    }

    // Pre-check quota (including shared Free domain cap) without consuming yet so a blocked run,
    // transient upstream failure, or 0-idea overlap never wastes AI credits or user quota.
    const preQuota = await checkStudioQuotaAvailable({
      userId: auth.userId,
      action: "keyword_run",
      domain: safeSiteUrl ? safeSiteUrl.hostname : null,
    });
    if (!preQuota.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: preQuota.reason || "QUOTA_EXCEEDED",
          error: preQuota.message,
          quotaExceeded: true,
          upgradeTarget: preQuota.upgradeTarget,
          used: preQuota.used,
          limit: preQuota.limit,
          periodEnd: preQuota.periodEnd,
        },
        { status: preQuota.httpStatus, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const payload = await runWithIdempotency(
      idempotencyKey ? `keywords:v2:${auth.userId}:${idempotencyKey}` : "",
      60_000,
      async () => {
        const siteBrain = await loadCanonicalSiteBrain({
          supabase: auth.supabase,
          userId: auth.userId,
          siteId: body.siteId,
          siteUrl: safeSiteUrl ? safeSiteUrl.href : "",
          fallback: {
            siteName: body.siteName || safeSiteUrl?.hostname || body.niche || "Brand Profile",
            niche: body.niche,
            audience: body.audience,
            coreOfferSummary: body.coreOfferSummary,
            businessModel: body.businessModel,
            primaryGoal: body.primaryGoal,
            coreTopics: body.coreTopics,
            sitemapUrls: body.sitemapUrls,
            focusTopic: body.focusTopic,
          },
        });

        const synthesis = await synthesizeAiSiteKeywordsAndIdeas({
          siteId: body.siteId,
          siteUrl: safeSiteUrl ? safeSiteUrl.href : "",
          siteName: siteBrain.siteName || body.siteName || safeSiteUrl?.hostname || body.niche || "Brand Profile",
          title: siteBrain.siteName || body.siteName,
          metaDescription: siteBrain.coreOfferSummary || body.niche,
          homepage: { headings: [], bodyExcerpt: "", organizations: [] },
          businessModel: siteBrain.businessModel || body.businessModel,
          coreOfferSummary: siteBrain.coreOfferSummary || body.coreOfferSummary,
          coreTopics: siteBrain.verifiedPillars.length ? siteBrain.verifiedPillars : body.coreTopics,
          explicitNiche: siteBrain.niche || body.niche,
          explicitAudience: siteBrain.audience || body.audience,
          primaryGoal: siteBrain.primaryGoal || body.primaryGoal,
          focusTopic: body.focusTopic,
          discoveryMode: body.discoveryMode,
          countryCode: body.countryCode,
          gscQueries: body.gscQueries,
          existingKeywords: [
            ...body.existingKeywords,
            ...siteBrain.writtenArticles.map((a) => a.keyword).filter(Boolean),
          ],
          sitemapUrls: body.sitemapUrls,
          allowLiveWebSearch: canUseLiveWebSerpResearch(preQuota.planTier),
          siteBrain,
        });

        return {
          ok: true,
          usedAi: synthesis.usedAi,
          aiError: synthesis.aiError,
          contentPillars: synthesis.contentPillars || [],
          keywords: synthesis.keywords,
          harvestMeta: synthesis.harvestMeta,
          siteBrainSummary: synthesis.siteBrainSummary,
        };
      },
    );

    if (!payload.usedAi && payload.keywords.length === 0) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "AI keyword discovery is momentarily busy. Your saved keywords are safe — please click Generate AI Ideas again in a moment.",
        503,
        { retryable: true, retryAfterSec: 4 },
      );
    }

    // Consume quota only when AI actually delivered net-new keyword ideas
    if (payload.keywords.length > 0) {
      const kwQuota = await consumeStudioQuotaOrReject({
        userId: auth.userId,
        action: "keyword_run",
        domain: safeSiteUrl ? safeSiteUrl.hostname : null,
      });
      if (!kwQuota.allowed) {
        return NextResponse.json(
          {
            ok: false,
            code: kwQuota.reason || "QUOTA_EXCEEDED",
            error: kwQuota.message,
            quotaExceeded: true,
            upgradeTarget: kwQuota.upgradeTarget,
            used: kwQuota.used,
            limit: kwQuota.limit,
            periodEnd: kwQuota.periodEnd,
          },
          { status: kwQuota.httpStatus, headers: STUDIO_SECURITY_HEADERS },
        );
      }
    }

    if (kvCacheKey && payload.keywords.length > 0) {
      await writeStudioKvJson(kvCacheKey, payload, 180);
    }

    const snap = await getStudioQuotaSnapshotForUser(auth.userId);
    const visibleLimit = snap.enforcementEnabled
      ? STUDIO_PLAN_POLICIES[snap.planTier].limits.keywordsVisibleRows
      : -1;
    const rawKeywords = Array.isArray(payload.keywords) ? payload.keywords : [];
    const emptyReason =
      rawKeywords.length === 0
        ? "ALL_OVERLAPPED"
        : undefined;
    const friendlyMessage =
      rawKeywords.length === 0
        ? body.focusTopic.trim()
          ? `No brand-new ideas were found for "${body.focusTopic.trim()}" because all generated topics already overlap your synced pages or saved keywords. Try a more specific Seed Angle (e.g., a comparison, mistake checklist, or sub-audience).`
          : "All generated ideas already overlap your synced pages or saved keywords. Try entering a specific Seed Angle above to uncover fresh sub-topics."
        : undefined;
    const partitioned = partitionVisibleAndLocked(rawKeywords, visibleLimit, (item, idx) => ({
      id: `locked-kw-${idx}`,
      keyword: "",
      suggestedTitle: "",
      cluster: (item as { cluster?: string })?.cluster || "Pro Cluster",
      intent: (item as { intent?: string })?.intent || "Informational",
      locked: true,
      requiredTier: "starter",
    }));

    return NextResponse.json(
      {
        ...payload,
        ...(emptyReason ? { emptyReason } : {}),
        ...(friendlyMessage ? { message: friendlyMessage } : {}),
        planTier: snap.planTier,
        keywords: [
          ...partitioned.visible.map((item) => ({ ...item, locked: false })),
          ...partitioned.locked,
        ],
        visibilityGate: {
          visibleLimit,
          visibleCount: partitioned.visibleCount,
          lockedCount: partitioned.lockedCount,
          totalCount: partitioned.totalCount,
          requiredTier: partitioned.lockedCount > 0 ? "starter" : null,
        },
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error
        ? err.message
        : "Unable to generate keyword ideas right now.",
      400,
      { retryable: true },
    );
  }
}
