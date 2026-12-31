import { NextResponse } from "next/server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import {
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";
import { readRuntimeEnv } from "@/lib/studio/integrations/crypto-state.server";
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
export const maxDuration = 30;

const MAX_ACCOUNTS_PER_CRON_TICK = 15;
const AUTO_SYNC_PLATFORMS = [
  "youtube",
  "instagram",
  "facebook",
  "pinterest",
  "bluesky",
  "hackernews",
  "substack",
  "medium",
];

function isAuthorizedCronRequest(request: Request): boolean {
  const configuredSecret = readRuntimeEnv([
    "CRON_SECRET",
    "STUDIO_KEY_VAULT_SECRET",
  ]);
  if (!configuredSecret) return false;
  const authHeader = (request.headers.get("authorization") || "").trim();
  const xCron = (request.headers.get("x-cron-secret") || "").trim();
  return authHeader === `Bearer ${configuredSecret}` || xCron === configuredSecret;
}

/**
 * Automated Daily Snapshot Cron Endpoint (`00:30 UTC` via Cloudflare Cron Trigger).
 * Processes up to 15 API/RSS-verified accounts per tick with KV cursor pagination
 * so every active user builds an unbroken 365-day GSC-style daily history safely
 * within Cloudflare Workers subrequest budgets.
 */
export async function POST(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const service = getStudioServiceRoleClient();
  if (!service) {
    return NextResponse.json(
      { ok: false, error: "Supabase service client unavailable." },
      { status: 503 },
    );
  }

  const today = todayIsoDate();
  const todayStartIso = `${today}T00:00:00.000Z`;
  const cursorKey = `growth:v1:cron:cursor:${today}`;
  const cursorState = await readStudioKvJson<{ lastId: string }>(cursorKey);

  let query = service
    .from("social_tracker_accounts")
    .select("*")
    .in("platform_id", AUTO_SYNC_PLATFORMS)
    .or(`last_synced_at.is.null,last_synced_at.lt.${todayStartIso}`)
    .order("id", { ascending: true })
    .limit(MAX_ACCOUNTS_PER_CRON_TICK);

  if (cursorState?.lastId) {
    query = query.gt("id", cursorState.lastId);
  }

  const { data: rows, error } = await query;
  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 502 },
    );
  }

  const accounts = (rows || []) as SocialTrackerAccountRow[];
  if (accounts.length === 0) {
    return NextResponse.json({
      ok: true,
      date: today,
      processed: 0,
      succeeded: 0,
      failed: 0,
      doneForToday: true,
    });
  }

  let succeeded = 0;
  let failed = 0;
  const touchedProfiles = new Set<string>();

  for (const account of accounts) {
    try {
      let studioIntegration: StudioIntegrationRowForSync | null = null;
      const spec = PLATFORM_RUBRIC_MAP[account.platform_id];
      if (account.studio_integration_id) {
        const { data: integ } = await service
          .from("studio_site_integrations")
          .select("id, provider, status, account_label, site_url, encrypted_credentials")
          .eq("id", account.studio_integration_id)
          .eq("status", "connected")
          .maybeSingle();
        studioIntegration = (integ as StudioIntegrationRowForSync | null) ?? null;
      } else if (spec.studioOAuthProvider) {
        const { data: prof } = await service
          .from("social_tracker_profiles")
          .select("site_id")
          .eq("id", account.profile_id)
          .maybeSingle();
        if (prof?.site_id) {
          const { data: integ } = await service
            .from("studio_site_integrations")
            .select("id, provider, status, account_label, site_url, encrypted_credentials")
            .eq("user_id", account.user_id)
            .eq("site_id", prof.site_id)
            .eq("provider", spec.studioOAuthProvider)
            .eq("status", "connected")
            .maybeSingle();
          studioIntegration = (integ as StudioIntegrationRowForSync | null) ?? null;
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

      if (outcome.updatedEncryptedCredentials && studioIntegration) {
        await service
          .from("studio_site_integrations")
          .update({
            encrypted_credentials: outcome.updatedEncryptedCredentials,
            last_synced_at: new Date().toISOString(),
          })
          .eq("id", studioIntegration.id);
      }

      if (outcome.ok && Object.keys(outcome.metricsPatch).length > 0) {
        await appendVerifiedAccountSnapshot({
          supabase: service,
          userId: account.user_id,
          account,
          snapshotDate: today,
          metricsPatch: outcome.metricsPatch,
          mergeExisting: true,
          verificationTier: outcome.verificationTier,
          ownershipVerified: outcome.ownershipVerified,
          source: outcome.source,
          resolvedHandle: outcome.resolvedHandle,
          resolvedProfileUrl: outcome.resolvedProfileUrl,
          note: "Automated Daily Cron Snapshot",
        });
        touchedProfiles.add(account.profile_id);
        succeeded += 1;
      } else {
        failed += 1;
      }
    } catch {
      failed += 1;
    }
  }

  for (const pid of touchedProfiles) {
    await purgeEmbedCacheForProfile(service, pid);
  }

  const lastId = accounts[accounts.length - 1]!.id;
  await writeStudioKvJson(cursorKey, { lastId }, 86_400);

  return NextResponse.json({
    ok: true,
    date: today,
    processed: accounts.length,
    succeeded,
    failed,
    hasMore: accounts.length === MAX_ACCOUNTS_PER_CRON_TICK,
  });
}
