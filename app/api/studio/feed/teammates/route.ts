import { NextResponse } from "next/server";
import { z } from "zod";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { resolveEligibleFeedAgents } from "@/lib/studio/team-feed/governor";
import {
  CURATED_TEAMMATE_AVATARS,
  FEED_TEAMMATE_MAP,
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
  postMode: z.enum(["active", "alerts_only", "muted"]).optional(),
  isActive: z.boolean().optional(),
});

const VALID_AVATARS = new Set(CURATED_TEAMMATE_AVATARS.map((a) => a.key));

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

  const { siteId, teamPace, agentId, displayName, avatarKey, postMode, isActive } =
    parsed.data;
  const nowIso = new Date().toISOString();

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

  const policy = STUDIO_PLAN_POLICIES[quota.planTier];

  if (teamPace) {
    await auth.supabase
      .from("studio_feed_configs")
      .update({ team_pace: teamPace, updated_at: nowIso })
      .eq("user_id", auth.userId)
      .eq("site_id", siteId);
  }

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

    const canCustomize =
      !quota.enforcementEnabled || policy.features.teamFeedCustomTeammatesUnlocked;
    const spec = FEED_TEAMMATE_MAP[agentId];

    const { data: existing } = await auth.supabase
      .from("studio_feed_teammates")
      .select("*")
      .eq("user_id", auth.userId)
      .eq("site_id", siteId)
      .eq("agent_id", agentId)
      .maybeSingle();

    const nextRow = {
      user_id: auth.userId,
      site_id: siteId,
      agent_id: agentId,
      display_name:
        canCustomize && displayName
          ? displayName.trim().slice(0, 42)
          : String(existing?.display_name || spec.defaultName),
      avatar_key:
        canCustomize && avatarKey && VALID_AVATARS.has(avatarKey)
          ? avatarKey
          : String(existing?.avatar_key || spec.defaultAvatarKey),
      post_mode: postMode ?? String(existing?.post_mode || "active"),
      is_active:
        typeof isActive === "boolean"
          ? dec.planLocked
            ? false
            : isActive
          : existing
            ? Boolean(existing.is_active)
            : !dec.planLocked,
      updated_at: nowIso,
    };

    const { error: upsertErr } = await auth.supabase
      .from("studio_feed_teammates")
      .upsert(nextRow, { onConflict: "user_id,site_id,agent_id" });

    if (upsertErr) {
      return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not save teammate settings.", 500);
    }
  }

  return NextResponse.json(
    { ok: true, siteId, agentId: agentId || null, teamPace: teamPace || null },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
}
