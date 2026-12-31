import { NextResponse } from "next/server";
import { z } from "zod";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { checkAndConsumeProofUploadQuota } from "@/lib/social-tracker/entitlements.server";
import {
  appendVerifiedAccountSnapshot,
  isValidSnapshotDate,
  todayIsoDate,
  uploadGrowthProofScreenshot,
} from "@/lib/social-tracker/data.server";
import { purgeEmbedCacheForProfile } from "@/lib/social-tracker/embed.server";
import { sanitizeMetricsMap } from "@/lib/social-tracker/platforms";
import type {
  SnapshotSource,
  SocialTrackerAccountRow,
  VerificationTier,
} from "@/lib/social-tracker/types";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const createSnapshotSchema = z.object({
  accountId: z.string().uuid(),
  snapshotDate: z.string().optional(),
  metrics: z.record(z.string(), z.union([z.number(), z.string()])),
  note: z.string().max(400).optional().default(""),
  proofImageDataUrl: z.string().max(4_500_000).optional(),
  proofUrl: z.string().max(500).optional().default(""),
});

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-growth-snapshot-post",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many check-in requests. Retry shortly.",
      429,
      { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
    );
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }

  const parsed = createSnapshotSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid check-in payload.",
      400,
    );
  }

  const { data: accountRow } = await auth.supabase
    .from("social_tracker_accounts")
    .select("*")
    .eq("id", parsed.data.accountId)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (!accountRow) {
    return studioErrorResponse("NOT_FOUND", "Tracked account not found.", 404);
  }

  const account = accountRow as SocialTrackerAccountRow;
  const metrics = sanitizeMetricsMap(account.platform_id, parsed.data.metrics);
  if (Object.keys(metrics).length === 0) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "Enter at least one valid non-negative metric value.",
      400,
    );
  }

  const snapshotDate =
    parsed.data.snapshotDate && isValidSnapshotDate(parsed.data.snapshotDate)
      ? parsed.data.snapshotDate
      : todayIsoDate();

  let proofUrl = parsed.data.proofUrl.trim();
  let proofSha256 = "";

  // Optional binary R2 proof screenshot upload (magic-byte validated, <= 3 MB, SHA-256 hashed)
  if (parsed.data.proofImageDataUrl && parsed.data.proofImageDataUrl.trim()) {
    const quota = await getStudioQuotaSnapshotForUser(auth.userId);
    const uploadAllowance = await checkAndConsumeProofUploadQuota({
      userId: auth.userId,
      tier: quota.planTier,
      enforcementEnabled: quota.enforcementEnabled,
    });
    if (!uploadAllowance.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: uploadAllowance.code,
          error: uploadAllowance.message,
          upgradeTarget: uploadAllowance.upgradeTarget,
        },
        { status: 403, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    try {
      const uploaded = await uploadGrowthProofScreenshot({
        userId: auth.userId,
        dataUrl: parsed.data.proofImageDataUrl,
      });
      proofUrl = uploaded.proofUrl;
      proofSha256 = uploaded.proofSha256;
    } catch (err) {
      return studioErrorResponse(
        "INVALID_INPUT",
        err instanceof Error ? err.message : "Could not upload proof screenshot.",
        400,
      );
    }
  }

  // Honest Anti-Fake Tier Assignment: manual check-ins can NEVER forge `api_verified`!
  const hasProof = Boolean(proofUrl);
  let tier: VerificationTier;
  let source: SnapshotSource;

  if (account.ownership_verified && hasProof) {
    tier = "identity_proof_audited";
    source = "proof_upload";
  } else if (
    account.verification_tier === "ownership_feed_verified" &&
    hasProof
  ) {
    tier = "ownership_feed_verified";
    source = "proof_upload";
  } else if (hasProof) {
    tier = "identity_proof_audited";
    source = "proof_upload";
  } else {
    tier = "self_reported";
    source = "manual";
  }

  try {
    const saved = await appendVerifiedAccountSnapshot({
      supabase: auth.supabase,
      userId: auth.userId,
      account,
      snapshotDate,
      metricsPatch: metrics,
      mergeExisting: true,
      verificationTier: tier,
      source,
      proofUrl,
      proofSha256,
      note: parsed.data.note,
    });
    await purgeEmbedCacheForProfile(auth.supabase, account.profile_id);

    return NextResponse.json(
      {
        ok: true,
        snapshot: saved.snapshot,
        account: saved.account,
      },
      { status: 201, headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error ? err.message : "Failed to save check-in snapshot.",
      502,
    );
  }
}
