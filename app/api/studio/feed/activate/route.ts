import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getStudioQuotaSnapshotForUser,
  getStudioServiceRoleClient,
} from "@/lib/billing/studio-entitlements.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
  activateTeamFeedForSite,
  loadTeamFeedWorkspace,
} from "@/lib/studio/team-feed/engine.server";
import { SOCIAL_FEED_TEAMMATES } from "@/lib/studio/team-feed/registry";

export const dynamic = "force-dynamic";
export const maxDuration = 25;

const VALID_SOCIAL_SLOTS = new Map<string, string>(
  SOCIAL_FEED_TEAMMATES.filter((s) => s.channelSlot).map((s) => [
    s.channelSlot!.toLowerCase(),
    s.channelSlot!,
  ]),
);

const activateSchema = z.object({
  siteId: z.string().uuid(),
  teamPace: z.enum(["quiet", "balanced", "active"]).optional().default("balanced"),
  enabledSocialChannels: z.array(z.string().max(40)).max(13).optional(),
});

export async function POST(request: Request) {
  const edge = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-team-feed-activate",
  );
  if (!edge.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many activation requests. Retry shortly.",
      429,
      { retryable: true, retryAfterSec: edge.retryAfterSec ?? 60 },
    );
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
  const parsed = activateSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid activation input.",
      400,
    );
  }

  const { siteId, teamPace } = parsed.data;
  const canonicalEnabled: string[] = [];
  for (const ch of parsed.data.enabledSocialChannels || []) {
    const mapped = VALID_SOCIAL_SLOTS.get(ch.trim().toLowerCase());
    if (mapped && !canonicalEnabled.includes(mapped)) {
      canonicalEnabled.push(mapped);
    }
  }

  // Unified Free (2) / Starter (3) Channel Selection Sync:
  // If user is on Free/Starter and selected their 2/3 channels during Team Feed activation,
  // lock them into `studio_user_entitlements.selected_social_channels` so Integrations,
  // Social Studio, and Team Feed stay 100% synchronized!
  const quota = await getStudioQuotaSnapshotForUser(auth.userId);
  const maxChannels = quota.policy.limits.socialChannelsMax;
  const isCapped = quota.enforcementEnabled && maxChannels > 0 && maxChannels < 13;

  if (isCapped && canonicalEnabled.length > 0) {
    const existing = quota.selectedSocialChannels
      .map((c) => VALID_SOCIAL_SLOTS.get(c.trim().toLowerCase()) || c.trim())
      .filter(Boolean);
    const merged = [...existing];
    for (const ch of canonicalEnabled) {
      if (!merged.some((e) => e.toLowerCase() === ch.toLowerCase())) {
        merged.push(ch);
      }
    }
    if (merged.length > maxChannels) {
      return NextResponse.json(
        {
          ok: false,
          code: "SOCIAL_CHANNEL_LIMIT_REACHED",
          error: `Your ${quota.policy.label} plan includes up to ${maxChannels} active social channels (${existing.length > 0 ? `locked: ${existing.join(", ")}` : "select up to " + maxChannels}). Upgrade to Pro to unlock all 13 channels.`,
          upgradeTarget: quota.planTier === "free" ? "starter" : "pro",
        },
        { status: 403, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    if (merged.length > existing.length) {
      const admin = getStudioServiceRoleClient();
      if (admin) {
        await admin
          .from("studio_user_entitlements")
          .update({ selected_social_channels: merged })
          .eq("user_id", auth.userId);
      }
    }
  }

  try {
    await activateTeamFeedForSite({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId,
      teamPace,
      enabledSocialChannels: canonicalEnabled,
    });

    const workspace = await loadTeamFeedWorkspace({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId,
    });

    return NextResponse.json(workspace, {
      status: 200,
      headers: STUDIO_SECURITY_HEADERS,
    });
  } catch (err) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error ? err.message : "Could not activate AI Team Feed.",
      500,
      { retryable: true },
    );
  }
}
