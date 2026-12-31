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
  loadAuthenticatedGrowthWorkspace,
  validatePublicHandle,
} from "@/lib/social-tracker/data.server";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const upsertProfileSchema = z.object({
  siteId: z.string().uuid().nullable().optional(),
  handle: z.string().min(3).max(48),
  displayName: z.string().min(1).max(120),
  headline: z.string().max(220).optional().default(""),
  bio: z.string().max(1200).optional().default(""),
  founderStory: z.string().max(4000).optional().default(""),
  websiteUrl: z.string().max(300).optional().default(""),
  isPublic: z.boolean().optional().default(false),
  showGscPublicly: z.boolean().optional().default(false),
  seasonYear: z.number().int().min(2024).max(2035).optional().default(2027),
  monthlyReferralGoal: z.number().int().min(0).max(10_000_000).optional().default(1000),
  currentMonthlyReferrals: z.number().int().min(0).max(10_000_000).optional().default(0),
  waybackBaselineUrl: z.string().max(400).optional().default(""),
  waybackLatestUrl: z.string().max(400).optional().default(""),
});

function sanitizeOptionalUrl(raw: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  try {
    const u = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    return u.href;
  } catch {
    return "";
  }
}

export async function GET(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-growth-profile-get",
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

  const { searchParams } = new URL(request.url);
  const rawSiteId = (searchParams.get("siteId") || "").trim();
  const siteId = UUID_RE.test(rawSiteId) ? rawSiteId : null;

  const quota = await getStudioQuotaSnapshotForUser(auth.userId);
  const historyDays = quota.enforcementEnabled
    ? quota.policy.limits.growthHistoryDays
    : -1;

  const workspace = await loadAuthenticatedGrowthWorkspace({
    supabase: auth.supabase,
    userId: auth.userId,
    siteId,
    historyDays,
  });

  const { data: embedRows } = workspace.profile
    ? await auth.supabase
        .from("social_tracker_embeds")
        .select("*")
        .eq("profile_id", workspace.profile.id)
        .eq("user_id", auth.userId)
        .order("created_at", { ascending: false })
    : { data: [] };

  return NextResponse.json(
    {
      ok: true,
      ...workspace,
      embeds: embedRows || [],
      entitlements: {
        planTier: quota.planTier,
        planLabel: quota.policy.label,
        enforcementEnabled: quota.enforcementEnabled,
        maxPlatforms: quota.policy.limits.growthTrackedPlatformsMax,
        dailySyncCap: quota.policy.limits.growthDailySyncCap,
        syncCooldownSec: quota.policy.limits.growthSyncCooldownSec,
        historyDays: quota.policy.limits.growthHistoryDays,
        proofUploadsPerMonth: quota.policy.limits.growthProofUploadsPerMonth,
        publicProfilesMax: quota.policy.limits.growthPublicProfilesMax,
        embedWidgetsMax: quota.policy.limits.growthEmbedWidgetsMax,
        gscFullInsightsUnlocked:
          !quota.enforcementEnabled || quota.policy.features.gscFullInsightsUnlocked,
        publicGscOptInUnlocked:
          !quota.enforcementEnabled || quota.policy.features.growthPublicGscOptInUnlocked,
        autoDailySyncUnlocked:
          !quota.enforcementEnabled || quota.policy.features.growthAutoDailySyncUnlocked,
        headlessApiUnlocked:
          !quota.enforcementEnabled || quota.policy.features.growthHeadlessApiUnlocked,
      },
    },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}

async function handleUpsert(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-growth-profile-write",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many profile updates. Retry shortly.",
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

  const parsed = upsertProfileSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid profile details.",
      400,
    );
  }

  const handleCheck = validatePublicHandle(parsed.data.handle);
  if (!handleCheck.ok) {
    return studioErrorResponse("INVALID_INPUT", handleCheck.reason || "Invalid handle.", 400);
  }

  const quota = await getStudioQuotaSnapshotForUser(auth.userId);
  const canShowGscPublic =
    !quota.enforcementEnabled || quota.policy.features.growthPublicGscOptInUnlocked;

  const targetSiteId = parsed.data.siteId ?? null;
  if (targetSiteId) {
    const { data: siteRow } = await auth.supabase
      .from("studio_sites")
      .select("id")
      .eq("id", targetSiteId)
      .eq("user_id", auth.userId)
      .maybeSingle();
    if (!siteRow) {
      return studioErrorResponse("NOT_FOUND", "Selected Studio site was not found.", 404);
    }
  }

  // Check if profile already exists for this (user, site)
  const existingQuery = auth.supabase
    .from("social_tracker_profiles")
    .select("*")
    .eq("user_id", auth.userId);
  const { data: allExisting } = await existingQuery;
  const existingProfiles = allExisting || [];
  const currentProfile = existingProfiles.find(
    (p) => (p.site_id ?? null) === targetSiteId,
  );

  // Enforce public profile count cap per tier
  if (
    parsed.data.isPublic &&
    quota.enforcementEnabled &&
    quota.policy.limits.growthPublicProfilesMax >= 0
  ) {
    const otherPublicCount = existingProfiles.filter(
      (p) => p.is_public && p.id !== currentProfile?.id,
    ).length;
    if (otherPublicCount >= quota.policy.limits.growthPublicProfilesMax) {
      return NextResponse.json(
        {
          ok: false,
          code: "PLAN_UPGRADE_REQUIRED",
          error: `Your ${quota.policy.label} plan includes ${quota.policy.limits.growthPublicProfilesMax} public verified profile(s). Unpublish another profile or upgrade to Pro/Agency.`,
          upgradeTarget: quota.planTier === "free" || quota.planTier === "starter" ? "pro" : "agency",
        },
        { status: 403, headers: STUDIO_SECURITY_HEADERS },
      );
    }
  }

  const payload = {
    user_id: auth.userId,
    site_id: targetSiteId,
    handle: handleCheck.handle,
    display_name: parsed.data.displayName.trim(),
    headline: parsed.data.headline.trim(),
    bio: parsed.data.bio.trim(),
    founder_story: parsed.data.founderStory.trim(),
    website_url: sanitizeOptionalUrl(parsed.data.websiteUrl),
    is_public: parsed.data.isPublic,
    show_gsc_publicly: canShowGscPublic ? parsed.data.showGscPublicly : false,
    season_year: parsed.data.seasonYear,
    monthly_referral_goal: parsed.data.monthlyReferralGoal,
    current_monthly_referrals: parsed.data.currentMonthlyReferrals,
    wayback_baseline_url: sanitizeOptionalUrl(parsed.data.waybackBaselineUrl),
    wayback_latest_url: sanitizeOptionalUrl(parsed.data.waybackLatestUrl),
    updated_at: new Date().toISOString(),
  };

  if (currentProfile) {
    const { data, error } = await auth.supabase
      .from("social_tracker_profiles")
      .update(payload)
      .eq("id", currentProfile.id)
      .eq("user_id", auth.userId)
      .select("*")
      .single();

    if (error) {
      const conflict = error.code === "23505";
      return studioErrorResponse(
        conflict ? "INVALID_INPUT" : "UPSTREAM_UNAVAILABLE",
        conflict
          ? `The public handle "${handleCheck.handle}" is already taken.`
          : "Could not save Growth profile.",
        conflict ? 409 : 502,
      );
    }
    return NextResponse.json(
      { ok: true, profile: data },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const { data, error } = await auth.supabase
    .from("social_tracker_profiles")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    const conflict = error.code === "23505";
    return studioErrorResponse(
      conflict ? "INVALID_INPUT" : "UPSTREAM_UNAVAILABLE",
      conflict
        ? `The public handle "${handleCheck.handle}" is already taken.`
        : "Could not create Growth profile.",
      conflict ? 409 : 502,
    );
  }

  return NextResponse.json(
    { ok: true, profile: data },
    { status: 201, headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function POST(request: Request) {
  return handleUpsert(request);
}

export async function PATCH(request: Request) {
  return handleUpsert(request);
}
