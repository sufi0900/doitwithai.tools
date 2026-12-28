import { NextResponse } from "next/server";
import { z } from "zod";
import { runDeepBrandIntelligenceAnalysis } from "@/lib/studio/brand-intelligence.server";
import {
  computeBrandProfileReadiness,
  type BrandProfileV2,
} from "@/lib/studio/brand-profile-v2";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  assertSafePublicUrl,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import { moderateStudioInput } from "@/lib/safety/content-moderation.server";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const analyzeRequestSchema = z.object({
  siteId: z.string().min(1).max(120),
  siteUrl: z.string().min(4).max(500),
  siteName: z.string().max(160).optional(),
  forceRefresh: z.boolean().default(false),
  sitemapUrls: z
    .array(
      z.object({
        url: z.string().max(700),
        title: z.string().max(240).default(""),
      }),
    )
    .max(600)
    .default([]),
  existingProfile: z.record(z.string(), z.unknown()).nullable().optional(),
});

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-brand-profile-analyze",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Brand DNA analysis rate limit reached. Please retry in a moment.",
      429,
      { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
    );
  }

  const quota = await getStudioQuotaSnapshotForUser(auth.userId).catch(() => null);
  const policy = quota ? STUDIO_PLAN_POLICIES[quota.planTier] : STUDIO_PLAN_POLICIES.free;
  const dailyLimit =
    quota && !quota.enforcementEnabled ? 60 : policy.limits.brandAnalyzeDailyLimit;

  const rate = await checkStudioRateLimit(request, "studio-brand-profile-analyze", {
    dailyLimit,
    burstLimit: 6,
  });
  if (!rate.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      `Daily Brand DNA re-scan limit (${dailyLimit}/day on ${policy.label}) reached. Retry tomorrow or upgrade for higher scan capacity.`,
      429,
      { retryable: true, retryAfterSec: 60 },
    );
  }

  try {
    const raw = await request.json();
    const body = analyzeRequestSchema.parse(raw);

    const moderation = moderateStudioInput({
      texts: [body.siteUrl, body.siteName],
      route: "/api/studio/brand-profile/analyze",
      userId: auth.userId,
    });
    if (!moderation.allowed) {
      return studioErrorResponse(
        "CONTENT_POLICY_VIOLATION",
        moderation.message || "This request conflicts with our Acceptable Use Policy.",
        400,
        { retryable: false },
      );
    }

    try {
      assertSafePublicUrl(body.siteUrl);
    } catch (ssrfErr) {
      return studioErrorResponse(
        "SSRF_BLOCKED",
        ssrfErr instanceof Error ? ssrfErr.message : "Enter a valid public website URL.",
        400,
        { retryable: false },
      );
    }

    const existingProfile =
      body.existingProfile &&
      (body.existingProfile as { schemaVersion?: unknown }).schemaVersion === 2
        ? (body.existingProfile as unknown as BrandProfileV2)
        : null;

    const { profile, telemetry } = await runDeepBrandIntelligenceAnalysis({
      siteId: body.siteId,
      siteUrl: body.siteUrl,
      siteName: body.siteName,
      sitemapUrls: body.sitemapUrls,
      existingProfile,
      forceRefresh: body.forceRefresh,
    });

    const readiness = computeBrandProfileReadiness(profile);

    return NextResponse.json(
      {
        ok: true,
        profile,
        readiness,
        telemetry,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    if (err instanceof z.ZodError) {
      return studioErrorResponse(
        "INVALID_INPUT",
        err.issues[0]?.message || "Invalid Brand DNA analysis payload.",
        400,
        { retryable: false },
      );
    }
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error ? err.message : "Could not analyze Brand DNA right now.",
      502,
      { retryable: true },
    );
  }
}
