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
  PLATFORM_RUBRIC_MAP,
  VALID_PLATFORM_IDS,
  buildDefaultTargets,
  buildProfileUrl,
  sanitizeMetricsMap,
} from "@/lib/social-tracker/platforms";
import { evaluateGrowthAccountAllowance } from "@/lib/social-tracker/entitlements.server";
import {
  fetchBlueskyPublicStats,
  fetchHackerNewsPublicStats,
  generateChallengeToken,
  verifyWebsiteRelMeOwnership,
} from "@/lib/social-tracker/connectors.server";
import {
  appendVerifiedAccountSnapshot,
  isValidSnapshotDate,
  todayIsoDate,
} from "@/lib/social-tracker/data.server";
import type {
  SocialPlatformId,
  SocialTrackerAccountRow,
  VerificationTier,
} from "@/lib/social-tracker/types";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const createAccountSchema = z.object({
  profileId: z.string().uuid(),
  platformId: z.string().min(1).max(32),
  accountHandle: z.string().min(1).max(160),
  displayLabel: z.string().max(120).optional().default(""),
  profileUrl: z.string().max(400).optional().default(""),
  feedUrl: z.string().max(400).optional().default(""),
  isPublicVisible: z.boolean().optional().default(true),
  baselineDate: z.string().optional(),
  baselineMetrics: z.record(z.string(), z.union([z.number(), z.string()])).optional(),
  targets: z.record(z.string(), z.union([z.number(), z.string()])).optional(),
  linkedPlaybookSlug: z.string().max(160).optional().default(""),
  importStudioOAuth: z.boolean().optional().default(false),
});

const patchAccountSchema = z.object({
  accountId: z.string().uuid(),
  action: z.enum(["update", "verify_ownership"]).optional().default("update"),
  accountHandle: z.string().min(1).max(160).optional(),
  displayLabel: z.string().max(120).optional(),
  profileUrl: z.string().max(400).optional(),
  feedUrl: z.string().max(400).optional(),
  isPublicVisible: z.boolean().optional(),
  targets: z.record(z.string(), z.union([z.number(), z.string()])).optional(),
  linkedPlaybookSlug: z.string().max(160).optional(),
});

const importConnectedSchema = z.object({
  action: z.literal("import_connected_studio"),
  profileId: z.string().uuid(),
  siteId: z.string().uuid(),
});

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-growth-accounts-post",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many requests. Retry shortly.",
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
      { retryable: auth.status === 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }

  const quota = await getStudioQuotaSnapshotForUser(auth.userId);

  // Batch 1-Click Import of already-connected Studio OAuth channels!
  const bulkParsed = importConnectedSchema.safeParse(body);
  if (bulkParsed.success) {
    const { profileId, siteId } = bulkParsed.data;
    const [profileRes, existingRes, integRes] = await Promise.all([
      auth.supabase
        .from("social_tracker_profiles")
        .select("id")
        .eq("id", profileId)
        .eq("user_id", auth.userId)
        .maybeSingle(),
      auth.supabase
        .from("social_tracker_accounts")
        .select("platform_id")
        .eq("profile_id", profileId)
        .eq("user_id", auth.userId),
      auth.supabase
        .from("studio_site_integrations")
        .select("id, provider, account_label, site_url")
        .eq("user_id", auth.userId)
        .eq("site_id", siteId)
        .eq("status", "connected"),
    ]);

    if (!profileRes.data) {
      return studioErrorResponse("NOT_FOUND", "Growth profile not found.", 404);
    }

    const existingIds = (existingRes.data || []).map((r) => String(r.platform_id));
    const imported: SocialTrackerAccountRow[] = [];
    const skipped: string[] = [];

    for (const integ of integRes.data || []) {
      const pid = String(integ.provider || "").toLowerCase() as SocialPlatformId;
      if (!VALID_PLATFORM_IDS.has(pid)) continue;
      if (existingIds.includes(pid)) {
        // Ensure studio_integration_id is linked on existing account
        await auth.supabase
          .from("social_tracker_accounts")
          .update({
            studio_integration_id: integ.id,
            ownership_verified: true,
            updated_at: new Date().toISOString(),
          })
          .eq("profile_id", profileId)
          .eq("platform_id", pid)
          .eq("user_id", auth.userId);
        continue;
      }

      const allowance = evaluateGrowthAccountAllowance({
        existingPlatformIds: existingIds,
        targetPlatformId: pid,
        tier: quota.planTier,
        enforcementEnabled: quota.enforcementEnabled,
      });
      if (!allowance.allowed) {
        skipped.push(pid);
        continue;
      }

      const spec = PLATFORM_RUBRIC_MAP[pid];
      const handleClean = (integ.account_label || pid)
        .replace(/\s*\(Sandbox\)/i, "")
        .replace(/^@+/, "")
        .trim();
      const profileUrl =
        (integ.site_url || "").trim() || buildProfileUrl(pid, handleClean);

      const { data: created } = await auth.supabase
        .from("social_tracker_accounts")
        .insert({
          profile_id: profileId,
          user_id: auth.userId,
          platform_id: pid,
          account_handle: handleClean,
          display_label: spec.name,
          profile_url: profileUrl,
          studio_integration_id: integ.id,
          verification_tier: spec.defaultTier,
          ownership_verified: true,
          challenge_token: generateChallengeToken(),
          is_public_visible: true,
          baseline_date: todayIsoDate(),
          targets_json: buildDefaultTargets(pid),
          sort_order: existingIds.length,
        })
        .select("*")
        .single();

      if (created) {
        existingIds.push(pid);
        imported.push(created as SocialTrackerAccountRow);
      }
    }

    return NextResponse.json(
      {
        ok: true,
        importedCount: imported.length,
        imported,
        skippedByPlanLimit: skipped,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  // Standard single-platform add/update
  const parsed = createAccountSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid platform account input.",
      400,
    );
  }

  const platformId = parsed.data.platformId.trim().toLowerCase() as SocialPlatformId;
  if (!VALID_PLATFORM_IDS.has(platformId)) {
    return studioErrorResponse("INVALID_INPUT", "Unsupported social platform.", 400);
  }

  const { data: profileRow } = await auth.supabase
    .from("social_tracker_profiles")
    .select("id, site_id")
    .eq("id", parsed.data.profileId)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (!profileRow) {
    return studioErrorResponse("NOT_FOUND", "Growth profile not found.", 404);
  }

  const { data: existingRows } = await auth.supabase
    .from("social_tracker_accounts")
    .select("id, platform_id")
    .eq("profile_id", profileRow.id)
    .eq("user_id", auth.userId);

  const existingPlatformIds = (existingRows || []).map((r) => String(r.platform_id));
  const allowance = evaluateGrowthAccountAllowance({
    existingPlatformIds,
    targetPlatformId: platformId,
    tier: quota.planTier,
    enforcementEnabled: quota.enforcementEnabled,
  });
  if (!allowance.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: allowance.code || "PLATFORM_LIMIT_REACHED",
        error: allowance.message,
        upgradeTarget: allowance.upgradeTarget,
      },
      { status: 403, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  // Auto-link matching Studio OAuth integration if connected on the active site
  let matchedIntegrationId: string | null = null;
  const spec = PLATFORM_RUBRIC_MAP[platformId];
  if (profileRow.site_id && spec.studioOAuthProvider) {
    const { data: integ } = await auth.supabase
      .from("studio_site_integrations")
      .select("id")
      .eq("user_id", auth.userId)
      .eq("site_id", profileRow.site_id)
      .eq("provider", spec.studioOAuthProvider)
      .eq("status", "connected")
      .maybeSingle();
    if (integ?.id) matchedIntegrationId = integ.id;
  }

  const cleanHandle = parsed.data.accountHandle.trim().replace(/^@+/, "");
  const profileUrl =
    parsed.data.profileUrl.trim() || buildProfileUrl(platformId, cleanHandle);
  const baselineDate =
    parsed.data.baselineDate && isValidSnapshotDate(parsed.data.baselineDate)
      ? parsed.data.baselineDate
      : todayIsoDate();
  const sanitizedBaseline = sanitizeMetricsMap(
    platformId,
    parsed.data.baselineMetrics,
  );
  const sanitizedTargets = {
    ...buildDefaultTargets(platformId),
    ...sanitizeMetricsMap(platformId, parsed.data.targets),
  };

  const initialTier: VerificationTier = matchedIntegrationId
    ? spec.defaultTier === "api_verified"
      ? "api_verified"
      : "identity_proof_audited"
    : "self_reported";

  const { data: savedAccount, error: upsertErr } = await auth.supabase
    .from("social_tracker_accounts")
    .upsert(
      {
        profile_id: profileRow.id,
        user_id: auth.userId,
        platform_id: platformId,
        account_handle: cleanHandle,
        display_label: parsed.data.displayLabel.trim() || spec.name,
        profile_url: profileUrl,
        feed_url: parsed.data.feedUrl.trim(),
        studio_integration_id: matchedIntegrationId,
        verification_tier: initialTier,
        ownership_verified: Boolean(matchedIntegrationId),
        challenge_token: generateChallengeToken(),
        is_public_visible: parsed.data.isPublicVisible,
        baseline_date: baselineDate,
        baseline_metrics_json: sanitizedBaseline,
        current_metrics_json: sanitizedBaseline,
        targets_json: sanitizedTargets,
        linked_playbook_slug: parsed.data.linkedPlaybookSlug.trim(),
        sort_order: existingPlatformIds.length,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "profile_id,platform_id" },
    )
    .select("*")
    .single();

  if (upsertErr || !savedAccount) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not save tracked social platform.",
      502,
    );
  }

  let finalAccount = savedAccount as SocialTrackerAccountRow;
  // If baseline metrics were supplied, create the Day-0 GENESIS snapshot immediately
  if (Object.keys(sanitizedBaseline).length > 0) {
    const res = await appendVerifiedAccountSnapshot({
      supabase: auth.supabase,
      userId: auth.userId,
      account: finalAccount,
      snapshotDate: baselineDate,
      metricsPatch: sanitizedBaseline,
      mergeExisting: false,
      verificationTier: initialTier === "api_verified" ? "self_reported" : initialTier,
      source: "manual",
      note: "Day-0 Baseline",
    });
    finalAccount = res.account;
  }

  return NextResponse.json(
    { ok: true, account: finalAccount },
    { status: 201, headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function PATCH(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-growth-accounts-patch",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse("RATE_LIMITED", "Too many requests.", 429, {
      retryable: true,
      retryAfterSec: 60,
    });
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

  const parsed = patchAccountSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse("INVALID_INPUT", "Invalid update payload.", 400);
  }

  const { data: account } = await auth.supabase
    .from("social_tracker_accounts")
    .select("*")
    .eq("id", parsed.data.accountId)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (!account) {
    return studioErrorResponse("NOT_FOUND", "Tracked platform account not found.", 404);
  }

  const acct = account as SocialTrackerAccountRow;

  if (parsed.data.action === "verify_ownership") {
    const { data: profile } = await auth.supabase
      .from("social_tracker_profiles")
      .select("website_url")
      .eq("id", acct.profile_id)
      .eq("user_id", auth.userId)
      .maybeSingle();

    let verified = Boolean(acct.studio_integration_id);
    let detail = verified
      ? "Verified automatically via your connected Studio OAuth integration."
      : "";

    if (!verified && acct.platform_id === "bluesky") {
      const bsky = await fetchBlueskyPublicStats(
        acct.account_handle,
        acct.challenge_token,
      );
      verified = bsky.bioContainsToken;
      detail = verified
        ? "Bluesky bio token verified live via ATProto API!"
        : `Token "${acct.challenge_token}" not yet detected in @${acct.account_handle} Bluesky bio.`;
    } else if (!verified && acct.platform_id === "hackernews") {
      const hn = await fetchHackerNewsPublicStats(
        acct.account_handle,
        acct.challenge_token,
      );
      verified = hn.bioContainsToken;
      detail = verified
        ? "Hacker News About token verified live via Firebase API!"
        : `Token "${acct.challenge_token}" not yet detected in HN user "${acct.account_handle}" About field.`;
    }

    if (!verified && profile?.website_url) {
      const webCheck = await verifyWebsiteRelMeOwnership({
        websiteUrl: profile.website_url,
        profileUrl: acct.profile_url,
        challengeToken: acct.challenge_token,
      });
      verified = webCheck.verified;
      detail = webCheck.detail;
    }

    if (!verified && !detail) {
      detail = `Add "${acct.challenge_token}" to your profile bio or add your website URL in Public Proof settings with a link to ${acct.profile_url}.`;
    }

    if (verified) {
      const spec = PLATFORM_RUBRIC_MAP[acct.platform_id];
      const nextTier: VerificationTier =
        acct.verification_tier === "api_verified"
          ? "api_verified"
          : spec.supportsRssFeed
            ? "ownership_feed_verified"
            : "identity_proof_audited";
      await auth.supabase
        .from("social_tracker_accounts")
        .update({
          ownership_verified: true,
          verification_tier: nextTier,
          updated_at: new Date().toISOString(),
        })
        .eq("id", acct.id)
        .eq("user_id", auth.userId);
    }

    return NextResponse.json(
      { ok: true, verified, detail },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const updateFields: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (parsed.data.accountHandle !== undefined) {
    updateFields.account_handle = parsed.data.accountHandle.trim().replace(/^@+/, "");
  }
  if (parsed.data.displayLabel !== undefined) {
    updateFields.display_label = parsed.data.displayLabel.trim();
  }
  if (parsed.data.profileUrl !== undefined) {
    updateFields.profile_url = parsed.data.profileUrl.trim();
  }
  if (parsed.data.feedUrl !== undefined) {
    updateFields.feed_url = parsed.data.feedUrl.trim();
  }
  if (parsed.data.isPublicVisible !== undefined) {
    updateFields.is_public_visible = parsed.data.isPublicVisible;
  }
  if (parsed.data.linkedPlaybookSlug !== undefined) {
    updateFields.linked_playbook_slug = parsed.data.linkedPlaybookSlug.trim();
  }
  if (parsed.data.targets !== undefined) {
    updateFields.targets_json = {
      ...acct.targets_json,
      ...sanitizeMetricsMap(acct.platform_id, parsed.data.targets),
    };
  }

  const { data: updated, error } = await auth.supabase
    .from("social_tracker_accounts")
    .update(updateFields)
    .eq("id", acct.id)
    .eq("user_id", auth.userId)
    .select("*")
    .single();

  if (error || !updated) {
    return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not update platform account.", 502);
  }

  return NextResponse.json(
    { ok: true, account: updated },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
    );
  }

  const { searchParams } = new URL(request.url);
  const accountId = (searchParams.get("accountId") || "").trim();
  if (!accountId) {
    return studioErrorResponse("INVALID_INPUT", "accountId is required.", 400);
  }

  const { error } = await auth.supabase
    .from("social_tracker_accounts")
    .delete()
    .eq("id", accountId)
    .eq("user_id", auth.userId);

  if (error) {
    return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not remove platform.", 502);
  }

  return NextResponse.json(
    { ok: true, deletedId: accountId },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
