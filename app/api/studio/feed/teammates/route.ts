import { NextResponse } from "next/server";
import { z } from "zod";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { resolveEligibleFeedAgents } from "@/lib/studio/team-feed/governor";
import {
  ALL_FEED_TEAMMATES,
  CURATED_TEAMMATE_AVATARS,
  FEED_TEAMMATE_MAP,
  isValidCustomAvatarUrl,
  isValidFeedAgentId,
} from "@/lib/studio/team-feed/registry";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const patchTeammateSchema = z.object({
  siteId: z.string().uuid(),
  teamPace: z.enum(["quiet", "balanced", "active"]).optional(),
  agentId: z.string().min(2).max(40).optional(),
  displayName: z.string().min(1).max(42).optional(),
  avatarKey: z.string().min(1).max(32).optional(),
  /** Nullable URL: pass https://... to set uploaded photo, or null to reset to preset/default */
  customAvatarUrl: z.string().max(600).nullable().optional(),
  postMode: z.enum(["active", "alerts_only", "muted"]).optional(),
  isActive: z.boolean().optional(),
  /** One-click Activate All plan-eligible teammates for this website */
  activateAllEligible: z.boolean().optional(),
});

const VALID_AVATARS = new Set([
  "default",
  ...CURATED_TEAMMATE_AVATARS.map((a) => a.key),
]);

export async function PATCH(request: Request) {
  const edge = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-team-feed-teammates-patch",
  );
  if (!edge.allowed) {
    return studioErrorResponse("RATE_LIMITED", "Too many requests.", 429, {
      retryable: true,
      retryAfterSec: 30,
    });
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }
  const parsed = patchTeammateSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid teammate update.",
      400,
    );
  }

  const {
    siteId,
    teamPace,
    agentId,
    displayName,
    avatarKey,
    customAvatarUrl,
    postMode,
    isActive,
    activateAllEligible,
  } = parsed.data;
  const nowIso = new Date().toISOString();

  if (
    typeof customAvatarUrl === "string" &&
    customAvatarUrl.trim().length > 0 &&
    !isValidCustomAvatarUrl(customAvatarUrl)
  ) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "Custom avatar URL must be a valid https:// image URL.",
      400,
    );
  }

  const [quota, siteRes] = await Promise.all([
    getStudioQuotaSnapshotForUser(auth.userId),
    auth.supabase
      .from("studio_sites")
      .select("id")
      .eq("id", siteId)
      .eq("user_id", auth.userId)
      .maybeSingle(),
  ]);
  if (!siteRes.data) {
    return studioErrorResponse("NOT_FOUND", "Website not found.", 404);
  }

  if (teamPace) {
    await auth.supabase
      .from("studio_feed_configs")
      .update({ team_pace: teamPace, updated_at: nowIso })
      .eq("user_id", auth.userId)
      .eq("site_id", siteId);
  }

  // ── ONE-CLICK ACTIVATE ALL PLAN-ELIGIBLE TEAMMATES ─────────────────────────
  if (activateAllEligible) {
    const { data: existingRowsRaw } = await auth.supabase
      .from("studio_feed_teammates")
      .select("*")
      .eq("user_id", auth.userId)
      .eq("site_id", siteId);

    const existingMap = new Map<string, Record<string, unknown>>();
    for (const r of (existingRowsRaw || []) as Array<Record<string, unknown>>) {
      existingMap.set(String(r.agent_id), r);
    }

    const { decisions } = resolveEligibleFeedAgents({
      tier: quota.planTier,
      enforcementEnabled: quota.enforcementEnabled,
      selectedSocialChannels: quota.selectedSocialChannels,
    });

    const upserts: Array<Record<string, unknown>> = [];
    const activatedAgentIds: string[] = [];

    for (const spec of ALL_FEED_TEAMMATES) {
      const dec = decisions[spec.agentId];
      if (dec.planLocked) continue;
      const existing = existingMap.get(spec.agentId);
      if (existing && Boolean(existing.is_active)) {
        continue; // Already active — preserve untouched!
      }
      activatedAgentIds.push(spec.agentId);
      upserts.push({
        user_id: auth.userId,
        site_id: siteId,
        agent_id: spec.agentId,
        display_name: String(existing?.display_name || spec.defaultName),
        avatar_key: String(existing?.avatar_key || (spec.channelSlot ? "default" : spec.defaultAvatarKey)),
        custom_avatar_url: existing?.custom_avatar_url ?? null,
        post_mode: String(existing?.post_mode || "active"),
        is_active: true,
        preference_weight: Number(existing?.preference_weight ?? 1.0),
        updated_at: nowIso,
      });
    }

    if (upserts.length > 0) {
      const { error: bulkErr } = await auth.supabase
        .from("studio_feed_teammates")
        .upsert(upserts, { onConflict: "user_id,site_id,agent_id" });
      if (bulkErr) {
        return studioErrorResponse(
          "UPSTREAM_UNAVAILABLE",
          "Could not activate eligible teammates.",
          500,
        );
      }
    }

    return NextResponse.json(
      { ok: true, siteId, activatedAgentIds },
      { status: 200, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  // ── SINGLE TEAMMATE UPDATE (IDENTITY, AVATAR, MODE, ACTIVE TOGGLE) ────────
  let updatedDto: {
    agentId: string;
    displayName: string;
    avatarKey: string;
    customAvatarUrl: string | null;
    postMode: string;
    isActive: boolean;
  } | null = null;

  if (agentId) {
    if (!isValidFeedAgentId(agentId)) {
      return studioErrorResponse("INVALID_INPUT", "Unknown teammate ID.", 400);
    }

    const { decisions } = resolveEligibleFeedAgents({
      tier: quota.planTier,
      enforcementEnabled: quota.enforcementEnabled,
      selectedSocialChannels: quota.selectedSocialChannels,
    });
    const dec = decisions[agentId];

    // HARD SERVER GATE: Free/Starter cannot activate unselected channels or locked core modules!
    if (isActive === true && dec.planLocked) {
      return NextResponse.json(
        {
          ok: false,
          code: "PLAN_UPGRADE_REQUIRED",
          error:
            dec.planLockReason ||
            `Upgrade to Pro to activate ${FEED_TEAMMATE_MAP[agentId].roleTitle}.`,
          upgradeTarget: "pro",
        },
        { status: 403, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const spec = FEED_TEAMMATE_MAP[agentId];

    const { data: existing } = await auth.supabase
      .from("studio_feed_teammates")
      .select("*")
      .eq("user_id", auth.userId)
      .eq("site_id", siteId)
      .eq("agent_id", agentId)
      .maybeSingle();

    const nextDisplayName =
      !dec.planLocked && displayName
        ? displayName.trim().slice(0, 42)
        : String(existing?.display_name || spec.defaultName);

    const nextAvatarKey =
      !dec.planLocked && avatarKey && VALID_AVATARS.has(avatarKey)
        ? avatarKey
        : String(
            existing?.avatar_key ||
              (spec.channelSlot ? "default" : spec.defaultAvatarKey),
          );

    const nextCustomAvatarUrl: string | null =
      !dec.planLocked && customAvatarUrl !== undefined
        ? customAvatarUrl && customAvatarUrl.trim().length > 0
          ? customAvatarUrl.trim()
          : null
        : existing?.custom_avatar_url
          ? String(existing.custom_avatar_url)
          : null;

    const nextPostMode = postMode ?? String(existing?.post_mode || "active");
    const nextIsActive =
      typeof isActive === "boolean"
        ? dec.planLocked
          ? false
          : isActive
        : existing
          ? Boolean(existing.is_active)
          : !dec.planLocked;

    const nextRow = {
      user_id: auth.userId,
      site_id: siteId,
      agent_id: agentId,
      display_name: nextDisplayName,
      avatar_key: nextAvatarKey,
      custom_avatar_url: nextCustomAvatarUrl,
      post_mode: nextPostMode,
      is_active: nextIsActive,
      updated_at: nowIso,
    };

    const { error: upsertErr } = await auth.supabase
      .from("studio_feed_teammates")
      .upsert(nextRow, { onConflict: "user_id,site_id,agent_id" });

    if (upsertErr) {
      return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not save teammate settings.", 500);
    }

    updatedDto = {
      agentId,
      displayName: nextDisplayName,
      avatarKey: nextAvatarKey,
      customAvatarUrl: nextCustomAvatarUrl,
      postMode: nextPostMode,
      isActive: nextIsActive,
    };
  }

  return NextResponse.json(
    {
      ok: true,
      siteId,
      agentId: agentId || null,
      teamPace: teamPace || null,
      updated: updatedDto,
    },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
}
