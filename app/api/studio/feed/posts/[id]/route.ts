import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const patchPostSchema = z.object({
  siteId: z.string().uuid(),
  action: z.enum([
    "mark_read",
    "toggle_like",
    "toggle_bookmark",
    "dismiss",
    "mark_acted",
    "toggle_comment_like",
  ]),
  commentId: z.string().uuid().optional(),
});

async function bumpAgentWeight(params: {
  supabase: Awaited<ReturnType<typeof getAuthenticatedStudioSupabase>> extends infer R
    ? R extends { supabase: infer S }
      ? S
      : never
    : never;
  userId: string;
  siteId: string;
  agentId: string;
  delta: number;
}) {
  const { data: row } = await params.supabase
    .from("studio_feed_teammates")
    .select("preference_weight")
    .eq("user_id", params.userId)
    .eq("site_id", params.siteId)
    .eq("agent_id", params.agentId)
    .maybeSingle();

  const current = Number(row?.preference_weight ?? 1.0);
  const next = Number(Math.max(0.25, Math.min(2.0, current + params.delta)).toFixed(2));
  await params.supabase
    .from("studio_feed_teammates")
    .update({ preference_weight: next, updated_at: new Date().toISOString() })
    .eq("user_id", params.userId)
    .eq("site_id", params.siteId)
    .eq("agent_id", params.agentId);
}

export async function PATCH(
  request: Request,
  context: { params: { id: string } },
) {
  const edge = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-team-feed-post-patch",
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

  const postId = (context.params?.id || "").trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(postId)) {
    return studioErrorResponse("INVALID_INPUT", "Invalid feed post ID.", 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }
  const parsed = patchPostSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid action.",
      400,
    );
  }

  const { siteId, action, commentId } = parsed.data;
  const nowIso = new Date().toISOString();

  if (action === "toggle_comment_like") {
    if (!commentId) {
      return studioErrorResponse("INVALID_INPUT", "commentId is required.", 400);
    }
    const { data: cRow } = await auth.supabase
      .from("studio_feed_comments")
      .select("id, user_liked")
      .eq("id", commentId)
      .eq("post_id", postId)
      .eq("user_id", auth.userId)
      .eq("site_id", siteId)
      .maybeSingle();
    if (!cRow) {
      return studioErrorResponse("NOT_FOUND", "Comment not found.", 404);
    }
    const nextLiked = !Boolean(cRow.user_liked);
    await auth.supabase
      .from("studio_feed_comments")
      .update({ user_liked: nextLiked })
      .eq("id", commentId)
      .eq("user_id", auth.userId);

    return NextResponse.json(
      { ok: true, commentId, userLiked: nextLiked },
      { status: 200, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const { data: postRow } = await auth.supabase
    .from("studio_feed_posts")
    .select("id, agent_id, category, target_entity_id, dedup_key, is_read, is_bookmarked, user_reaction")
    .eq("id", postId)
    .eq("user_id", auth.userId)
    .eq("site_id", siteId)
    .maybeSingle();

  if (!postRow) {
    return studioErrorResponse("NOT_FOUND", "Feed post not found.", 404);
  }

  const updates: Record<string, unknown> = { updated_at: nowIso };
  let weightDelta = 0;

  if (action === "mark_read") {
    updates.is_read = true;
  } else if (action === "toggle_like") {
    const nextReaction = postRow.user_reaction === "helpful" ? null : "helpful";
    updates.user_reaction = nextReaction;
    updates.is_read = true;
    weightDelta = nextReaction ? 0.1 : -0.05;
  } else if (action === "toggle_bookmark") {
    const nextBm = !Boolean(postRow.is_bookmarked);
    updates.is_bookmarked = nextBm;
    updates.is_read = true;
    weightDelta = nextBm ? 0.1 : 0;
  } else if (action === "mark_acted") {
    updates.acted_at = nowIso;
    updates.is_read = true;
    weightDelta = 0.15;
  } else if (action === "dismiss") {
    updates.is_dismissed = true;
    updates.is_read = true;
    weightDelta = -0.2;
    // Enforce 14-day cooldown in dedup ledger so dismissed item never bounces back!
    const cooldownUntil = new Date(Date.now() + 14 * 86_400_000).toISOString();
    await auth.supabase.from("studio_feed_dedup_ledger").upsert(
      {
        user_id: auth.userId,
        site_id: siteId,
        agent_id: postRow.agent_id,
        category: postRow.category,
        target_entity_id: postRow.target_entity_id,
        dedup_key: postRow.dedup_key,
        cooldown_until: cooldownUntil,
      },
      { onConflict: "user_id,site_id,dedup_key" },
    );
  }

  const { error: updErr } = await auth.supabase
    .from("studio_feed_posts")
    .update(updates)
    .eq("id", postId)
    .eq("user_id", auth.userId)
    .eq("site_id", siteId);

  if (updErr) {
    return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not update feed post.", 500);
  }

  if (weightDelta !== 0) {
    await bumpAgentWeight({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId,
      agentId: String(postRow.agent_id),
      delta: weightDelta,
    });
  }

  return NextResponse.json(
    { ok: true, postId, action, updates },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
}
