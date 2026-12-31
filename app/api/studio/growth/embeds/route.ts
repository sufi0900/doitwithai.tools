import { NextResponse } from "next/server";
import { z } from "zod";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { VALID_PLATFORM_IDS } from "@/lib/social-tracker/platforms";
import {
  generateEmbedWidgetId,
  isValidEmbedWidgetId,
  purgeEmbedCacheById,
} from "@/lib/social-tracker/embed.server";
import type { SocialPlatformId } from "@/lib/social-tracker/types";

export const dynamic = "force-dynamic";

const createEmbedSchema = z.object({
  profileId: z.string().uuid(),
  name: z.string().min(2).max(100).default("My Verified Growth Widget"),
  selectedPlatforms: z.array(z.string().max(32)).max(14).optional().default([]),
  includeCombined: z.boolean().optional().default(true),
  includeGsc: z.boolean().optional().default(false),
  includeDailyTable: z.boolean().optional().default(true),
  includeRubric: z.boolean().optional().default(true),
  showVerifyButton: z.boolean().optional().default(true),
  defaultRange: z.enum(["7d", "30d", "90d", "365d", "all"]).optional().default("30d"),
  defaultScale: z.enum(["absolute", "delta"]).optional().default("absolute"),
  theme: z.enum(["auto", "light", "dark"]).optional().default("auto"),
  layout: z.enum(["full", "compact", "card"]).optional().default("full"),
  allowedDomains: z.array(z.string().max(120)).max(10).optional().default([]),
});

const patchEmbedSchema = createEmbedSchema.partial().extend({
  widgetId: z.string().min(10).max(32),
  isActive: z.boolean().optional(),
});

function sanitizePlatforms(list: string[]): string[] {
  return Array.from(
    new Set(
      list
        .map((p) => p.trim().toLowerCase())
        .filter((p) => VALID_PLATFORM_IDS.has(p as SocialPlatformId)),
    ),
  );
}

function sanitizeDomains(list: string[]): string[] {
  return Array.from(
    new Set(
      list
        .map((d) =>
          d
            .trim()
            .toLowerCase()
            .replace(/^https?:\/\//, "")
            .replace(/\/.*$/, "")
            .replace(/^www\./, ""),
        )
        .filter((d) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)),
    ),
  ).slice(0, 10);
}

export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
    );
  }

  const { searchParams } = new URL(request.url);
  const profileId = (searchParams.get("profileId") || "").trim();

  let q = auth.supabase
    .from("social_tracker_embeds")
    .select("*")
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false });
  if (profileId) q = q.eq("profile_id", profileId);

  const { data, error } = await q;
  if (error) {
    return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not load embed widgets.", 502);
  }
  return NextResponse.json(
    { ok: true, embeds: data || [] },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-growth-embeds-post",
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

  const parsed = createEmbedSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid embed widget configuration.",
      400,
    );
  }

  const [quota, profRes, countRes] = await Promise.all([
    getStudioQuotaSnapshotForUser(auth.userId),
    auth.supabase
      .from("social_tracker_profiles")
      .select("id")
      .eq("id", parsed.data.profileId)
      .eq("user_id", auth.userId)
      .maybeSingle(),
    auth.supabase
      .from("social_tracker_embeds")
      .select("id", { count: "exact", head: true })
      .eq("user_id", auth.userId)
      .eq("is_active", true),
  ]);

  if (!profRes.data) {
    return studioErrorResponse("NOT_FOUND", "Growth profile not found.", 404);
  }

  const maxWidgets = quota.policy.limits.growthEmbedWidgetsMax;
  if (
    quota.enforcementEnabled &&
    maxWidgets >= 0 &&
    (countRes.count ?? 0) >= maxWidgets
  ) {
    return NextResponse.json(
      {
        ok: false,
        code: "PLAN_UPGRADE_REQUIRED",
        error: `Your ${quota.policy.label} plan includes up to ${maxWidgets} active website embed widget${maxWidgets === 1 ? "" : "s"}. Remove an older widget or upgrade for more.`,
        upgradeTarget: quota.planTier === "free" ? "starter" : "pro",
      },
      { status: 403, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const allowGsc =
    !quota.enforcementEnabled || quota.policy.features.growthPublicGscOptInUnlocked;
  const allowDomainLock =
    !quota.enforcementEnabled || quota.policy.features.growthHeadlessApiUnlocked;
  const freeRangeClamped =
    quota.enforcementEnabled && quota.planTier === "free" &&
    !["7d", "30d"].includes(parsed.data.defaultRange)
      ? "30d"
      : parsed.data.defaultRange;

  const widgetId = generateEmbedWidgetId();
  const { data, error } = await auth.supabase
    .from("social_tracker_embeds")
    .insert({
      id: widgetId,
      profile_id: parsed.data.profileId,
      user_id: auth.userId,
      name: parsed.data.name.trim(),
      selected_platforms: sanitizePlatforms(parsed.data.selectedPlatforms),
      include_combined: parsed.data.includeCombined,
      include_gsc: allowGsc ? parsed.data.includeGsc : false,
      include_daily_table: parsed.data.includeDailyTable,
      include_rubric: parsed.data.includeRubric,
      show_verify_button: parsed.data.showVerifyButton,
      default_range: freeRangeClamped,
      default_scale: parsed.data.defaultScale,
      theme: parsed.data.theme,
      layout: parsed.data.layout,
      allowed_domains: allowDomainLock
        ? sanitizeDomains(parsed.data.allowedDomains)
        : [],
      is_active: true,
    })
    .select("*")
    .single();

  if (error || !data) {
    return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not create embed widget.", 502);
  }

  return NextResponse.json(
    { ok: true, embed: data },
    { status: 201, headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function PATCH(request: Request) {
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

  const parsed = patchEmbedSchema.safeParse(body);
  if (!parsed.success || !isValidEmbedWidgetId(parsed.data.widgetId)) {
    return studioErrorResponse("INVALID_INPUT", "Valid widgetId and update fields required.", 400);
  }

  const quota = await getStudioQuotaSnapshotForUser(auth.userId);
  const allowGsc =
    !quota.enforcementEnabled || quota.policy.features.growthPublicGscOptInUnlocked;
  const allowDomainLock =
    !quota.enforcementEnabled || quota.policy.features.growthHeadlessApiUnlocked;

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (parsed.data.name !== undefined) patch.name = parsed.data.name.trim();
  if (parsed.data.selectedPlatforms !== undefined) {
    patch.selected_platforms = sanitizePlatforms(parsed.data.selectedPlatforms);
  }
  if (parsed.data.includeCombined !== undefined) {
    patch.include_combined = parsed.data.includeCombined;
  }
  if (parsed.data.includeGsc !== undefined) {
    patch.include_gsc = allowGsc ? parsed.data.includeGsc : false;
  }
  if (parsed.data.includeDailyTable !== undefined) {
    patch.include_daily_table = parsed.data.includeDailyTable;
  }
  if (parsed.data.includeRubric !== undefined) {
    patch.include_rubric = parsed.data.includeRubric;
  }
  if (parsed.data.showVerifyButton !== undefined) {
    patch.show_verify_button = parsed.data.showVerifyButton;
  }
  if (parsed.data.defaultRange !== undefined) {
    patch.default_range =
      quota.enforcementEnabled &&
      quota.planTier === "free" &&
      !["7d", "30d"].includes(parsed.data.defaultRange)
        ? "30d"
        : parsed.data.defaultRange;
  }
  if (parsed.data.defaultScale !== undefined) {
    patch.default_scale = parsed.data.defaultScale;
  }
  if (parsed.data.theme !== undefined) patch.theme = parsed.data.theme;
  if (parsed.data.layout !== undefined) patch.layout = parsed.data.layout;
  if (parsed.data.allowedDomains !== undefined && allowDomainLock) {
    patch.allowed_domains = sanitizeDomains(parsed.data.allowedDomains);
  }
  if (parsed.data.isActive !== undefined) patch.is_active = parsed.data.isActive;

  const { data, error } = await auth.supabase
    .from("social_tracker_embeds")
    .update(patch)
    .eq("id", parsed.data.widgetId)
    .eq("user_id", auth.userId)
    .select("*")
    .single();

  if (error || !data) {
    return studioErrorResponse("NOT_FOUND", "Embed widget not found or update failed.", 404);
  }

  await purgeEmbedCacheById(parsed.data.widgetId);
  return NextResponse.json(
    { ok: true, embed: data },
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
  const widgetId = (searchParams.get("widgetId") || "").trim();
  if (!isValidEmbedWidgetId(widgetId)) {
    return studioErrorResponse("INVALID_INPUT", "Valid widgetId is required.", 400);
  }

  const { error } = await auth.supabase
    .from("social_tracker_embeds")
    .delete()
    .eq("id", widgetId)
    .eq("user_id", auth.userId);

  if (error) {
    return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not delete embed widget.", 502);
  }

  await purgeEmbedCacheById(widgetId);
  return NextResponse.json(
    { ok: true, deletedId: widgetId },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
