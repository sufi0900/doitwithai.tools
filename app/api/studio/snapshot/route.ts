import { getAuthenticatedStudioSupabase, getVerifiedStudioPlan } from "@/lib/studio/supabase-auth.server";
import { NextResponse } from "next/server";
import { runCombinedSiteSnapshot } from "@/lib/studio/site-snapshot.server";
import {
  enforceStudioQuota,
} from "@/lib/studio/quotas.server";
import { STUDIO_PLAN_POLICIES, getNextUpgradeTier } from "@/lib/billing/studio-plans";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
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
export const maxDuration = 55;

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  try {
    const edgeLimit = await enforceEdgeRateLimit(
      request,
      "STUDIO_API_RATELIMIT",
      "studio-snapshot",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "Too many website analyses in a short window. Please wait a moment and retry.",
        429,
        { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
      );
    }

    const body = (await request.json()) as {
      url?: string;
      niche?: string;
      audience?: string;
      primaryGoal?: string;
      existingKeywords?: unknown;
    };

    if (!body?.url || typeof body.url !== "string" || !body.url.trim()) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "Please enter a valid website URL (e.g. https://example.com).",
        400,
        { retryable: false },
      );
    }

    let safeUrl: URL;
    try {
      safeUrl = assertSafePublicUrl(body.url);
    } catch (ssrfErr) {
      return studioErrorResponse(
        "SSRF_BLOCKED",
        ssrfErr instanceof Error
          ? ssrfErr.message
          : "That URL is not allowed. Enter a public http:// or https:// domain.",
        400,
        { retryable: false },
      );
    }

    // Enforce plan website slot cap BEFORE crawling or burning AI tokens on a net-new domain
    const billingSnap = await getStudioQuotaSnapshotForUser(auth.userId);
    const maxSites = billingSnap.policy.limits.maxSites;
    if (billingSnap.enforcementEnabled && billingSnap.planTier !== "unlimited" && maxSites > 0) {
      const { data: existingSites } = await auth.supabase
        .from("studio_sites")
        .select("id, url")
        .eq("user_id", auth.userId);
      const siteList = existingSites ?? [];
      const alreadyConnected = siteList.some(
        (s) => typeof s.url === "string" && s.url.trim().toLowerCase() === safeUrl.origin.toLowerCase(),
      );
      if (!alreadyConnected && siteList.length >= maxSites) {
        const upgradeTarget = getNextUpgradeTier(billingSnap.planTier) ?? "pro";
        const limitMsg = `Your ${billingSnap.policy.label} plan includes ${maxSites} website/profile slot${maxSites === 1 ? "" : "s"}. Upgrade to ${STUDIO_PLAN_POLICIES[upgradeTarget].label} to connect more websites.`;
        return NextResponse.json(
          {
            ok: false,
            code: "SITE_LIMIT_REACHED",
            error: limitMsg,
            message: limitMsg,
            retryable: false,
            quotaExceeded: true,
            upgradeTarget,
            used: siteList.length,
            limit: maxSites,
          },
          { status: 403, headers: STUDIO_SECURITY_HEADERS },
        );
      }
    }

    const quota = await enforceStudioQuota({
      request,
      action: "snapshot",
      planTier: await getVerifiedStudioPlan(auth),
      userId: auth.userId,
    });

    if (!quota.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: "RATE_LIMITED",
          error: quota.message,
          message: quota.message,
          retryable: false,
          quotaExceeded: true,
          upgradeRequired: quota.upgradeRequired,
          used: quota.used,
          limit: quota.limit,
        },
        { status: 429, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const idempotencyKey = getIdempotencyKey(request);
    const kvCacheKey = idempotencyKey
      ? `studio:idemp:snapshot:v2:${auth.userId}:${idempotencyKey}`
      : "";

    if (kvCacheKey) {
      const cached = await readStudioKvJson<Record<string, unknown>>(kvCacheKey);
      if (cached) {
        return NextResponse.json(cached, { headers: STUDIO_SECURITY_HEADERS });
      }
    }

    const result = await runWithIdempotency(
      idempotencyKey ? `snapshot:v2:${auth.userId}:${idempotencyKey}` : "",
      60_000,
      async () =>
        runCombinedSiteSnapshot({
          url: safeUrl.href,
          niche: typeof body.niche === "string" ? body.niche.slice(0, 240) : undefined,
          audience: typeof body.audience === "string" ? body.audience.slice(0, 160) : undefined,
          primaryGoal: typeof body.primaryGoal === "string" ? body.primaryGoal.slice(0, 300) : undefined,
          existingKeywords: Array.isArray(body.existingKeywords)
            ? body.existingKeywords.filter((keyword): keyword is string => typeof keyword === "string").slice(0, 250).map((keyword) => keyword.slice(0, 160))
            : undefined,
        }),
    );

    if (kvCacheKey) {
      await writeStudioKvJson(kvCacheKey, result, 180);
    }

    return NextResponse.json(result, { headers: STUDIO_SECURITY_HEADERS });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Could not inspect that website URL. Please verify the address and try again.";
    return studioErrorResponse("INTERNAL_ERROR", message, 400, {
      retryable: true,
    });
  }
}
