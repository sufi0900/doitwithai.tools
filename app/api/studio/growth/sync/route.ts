import { NextResponse } from "next/server";
import { z } from "zod";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
  acquireGrowthMutexLock,
  checkAndConsumeSyncQuota,
  evaluateGrowthSyncSlot,
  releaseGrowthMutexLock,
} from "@/lib/social-tracker/entitlements.server";
import {
  syncPlatformAccountLive,
  type StudioIntegrationRowForSync,
} from "@/lib/social-tracker/connectors.server";
import {
  appendVerifiedAccountSnapshot,
  todayIsoDate,
} from "@/lib/social-tracker/data.server";
import { purgeEmbedCacheForProfile } from "@/lib/social-tracker/embed.server";
import { PLATFORM_RUBRIC_MAP } from "@/lib/social-tracker/platforms";
import type { SocialTrackerAccountRow } from "@/lib/social-tracker/types";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const syncSchema = z.object({
  accountId: z.string().uuid(),
});

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-growth-sync",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many sync requests. Retry shortly.",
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

  const parsed = syncSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse("INVALID_INPUT", "Valid accountId is required.", 400);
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
  const [quota, siblingRows, profileRow] = await Promise.all([
    getStudioQuotaSnapshotForUser(auth.userId),
    auth.supabase
      .from("social_tracker_accounts")
      .select("id")
      .eq("profile_id", account.profile_id)
      .eq("user_id", auth.userId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    auth.supabase
      .from("social_tracker_profiles")
      .select("site_id")
      .eq("id", account.profile_id)
      .eq("user_id", auth.userId)
      .maybeSingle(),
  ]);

  // Downgrade guard: enforce active sync slot window cleanly
  const orderedIds = (siblingRows.data || []).map((r) => String(r.id));
  const slotCheck = evaluateGrowthSyncSlot({
    orderedAccountIds: orderedIds,
    targetAccountId: account.id,
    tier: quota.planTier,
    enforcementEnabled: quota.enforcementEnabled,
  });
  if (!slotCheck.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: slotCheck.code,
        error: slotCheck.message,
        upgradeTarget: slotCheck.upgradeTarget,
      },
      { status: 403, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  // Per-channel cooldown & daily sync quota (dry run first before acquiring lock)
  const quotaDry = await checkAndConsumeSyncQuota({
    userId: auth.userId,
    accountId: account.id,
    tier: quota.planTier,
    enforcementEnabled: quota.enforcementEnabled,
    dryRun: true,
  });
  if (!quotaDry.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: quotaDry.code,
        error: quotaDry.message,
        retryAfterSec: quotaDry.retryAfterSec,
        nextAllowedAt: quotaDry.nextAllowedAt,
        upgradeTarget: quotaDry.upgradeTarget,
      },
      {
        status: quotaDry.code === "COOLDOWN_ACTIVE" ? 429 : 403,
        headers: {
          ...STUDIO_SECURITY_HEADERS,
          ...(quotaDry.retryAfterSec
            ? { "Retry-After": String(quotaDry.retryAfterSec) }
            : {}),
        },
      },
    );
  }

  // Concurrency mutex lock prevents double-click storms
  const lockScope = `sync:${auth.userId}:${account.id}`;
  const acquired = await acquireGrowthMutexLock(lockScope, 25);
  if (!acquired) {
    return studioErrorResponse(
      "CONFLICT_IN_PROGRESS",
      "A sync is already in progress for this channel. Wait a few seconds.",
      409,
      { retryable: true, retryAfterSec: 10 },
    );
  }

  try {
    // Load linked Studio OAuth integration (or auto-match by provider on the active site)
    let studioIntegration: StudioIntegrationRowForSync | null = null;
    const spec = PLATFORM_RUBRIC_MAP[account.platform_id];
    if (account.studio_integration_id) {
      const { data } = await auth.supabase
        .from("studio_site_integrations")
        .select("id, provider, status, account_label, site_url, encrypted_credentials")
        .eq("id", account.studio_integration_id)
        .eq("user_id", auth.userId)
        .eq("status", "connected")
        .maybeSingle();
      studioIntegration = (data as StudioIntegrationRowForSync | null) ?? null;
    } else if (profileRow.data?.site_id && spec.studioOAuthProvider) {
      const { data } = await auth.supabase
        .from("studio_site_integrations")
        .select("id, provider, status, account_label, site_url, encrypted_credentials")
        .eq("user_id", auth.userId)
        .eq("site_id", profileRow.data.site_id)
        .eq("provider", spec.studioOAuthProvider)
        .eq("status", "connected")
        .maybeSingle();
      studioIntegration = (data as StudioIntegrationRowForSync | null) ?? null;
      if (studioIntegration) {
        await auth.supabase
          .from("social_tracker_accounts")
          .update({ studio_integration_id: studioIntegration.id })
          .eq("id", account.id)
          .eq("user_id", auth.userId);
      }
    }

    const outcome = await syncPlatformAccountLive({
      requestUrl: request.url,
      platformId: account.platform_id,
      accountHandle: account.account_handle,
      profileUrl: account.profile_url,
      feedUrl: account.feed_url,
      challengeToken: account.challenge_token,
      existingOwnershipVerified: account.ownership_verified,
      existingHasProof: Boolean(account.latest_proof_url),
      studioIntegration,
    });

    // Save refreshed OAuth tokens if rotated during sync
    if (outcome.updatedEncryptedCredentials && studioIntegration) {
      await auth.supabase
        .from("studio_site_integrations")
        .update({
          encrypted_credentials: outcome.updatedEncryptedCredentials,
          last_synced_at: new Date().toISOString(),
        })
        .eq("id", studioIntegration.id)
        .eq("user_id", auth.userId);
    }

    if (!outcome.ok) {
      await auth.supabase
        .from("social_tracker_accounts")
        .update({
          sync_status: outcome.needsReconnect
            ? "needs_reconnect"
            : outcome.circuitOpen
              ? "rate_limited"
              : "error",
          sync_error: outcome.detail.slice(0, 300),
          updated_at: new Date().toISOString(),
        })
        .eq("id", account.id)
        .eq("user_id", auth.userId);

      return NextResponse.json(
        {
          ok: false,
          needsReconnect: Boolean(outcome.needsReconnect),
          circuitOpen: Boolean(outcome.circuitOpen),
          retryAfterSec: outcome.retryAfterSec,
          error: outcome.detail,
        },
        {
          status: outcome.circuitOpen ? 503 : outcome.needsReconnect ? 401 : 422,
          headers: STUDIO_SECURITY_HEADERS,
        },
      );
    }

    // Consume cooldown + daily sync quota only on real upstream sync completion
    const consumed = await checkAndConsumeSyncQuota({
      userId: auth.userId,
      accountId: account.id,
      tier: quota.planTier,
      enforcementEnabled: quota.enforcementEnabled,
      dryRun: false,
    });

    const hasMetricUpdate = Object.keys(outcome.metricsPatch).length > 0;
    if (hasMetricUpdate) {
      const saved = await appendVerifiedAccountSnapshot({
        supabase: auth.supabase,
        userId: auth.userId,
        account,
        snapshotDate: todayIsoDate(),
        metricsPatch: outcome.metricsPatch,
        mergeExisting: true,
        verificationTier: outcome.verificationTier,
        ownershipVerified: outcome.ownershipVerified,
        source: outcome.source,
        resolvedHandle: outcome.resolvedHandle,
        resolvedProfileUrl: outcome.resolvedProfileUrl,
        note: outcome.detail.slice(0, 220),
      });
      await purgeEmbedCacheForProfile(auth.supabase, account.profile_id);

      return NextResponse.json(
        {
          ok: true,
          detail: outcome.detail,
          account: saved.account,
          snapshot: saved.snapshot,
          nextAllowedAt: consumed.nextAllowedAt,
          dailyUsed: consumed.dailyUsed,
          dailyLimit: consumed.dailyLimit,
        },
        { headers: STUDIO_SECURITY_HEADERS },
      );
    }

    // Identity-only OAuth sync (LinkedIn / Threads / TikTok) updates verification status cleanly
    const { data: updated } = await auth.supabase
      .from("social_tracker_accounts")
      .update({
        ...(outcome.resolvedHandle ? { account_handle: outcome.resolvedHandle } : {}),
        ownership_verified: outcome.ownershipVerified,
        verification_tier: outcome.verificationTier,
        last_synced_at: new Date().toISOString(),
        sync_status: "ok",
        sync_error: "",
        updated_at: new Date().toISOString(),
      })
      .eq("id", account.id)
      .eq("user_id", auth.userId)
      .select("*")
      .single();

    return NextResponse.json(
      {
        ok: true,
        identityOnly: true,
        detail: outcome.detail,
        account: updated ?? account,
        nextAllowedAt: consumed.nextAllowedAt,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } finally {
    await releaseGrowthMutexLock(lockScope);
  }
}
