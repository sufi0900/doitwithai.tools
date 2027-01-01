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

const markAllReadSchema = z.object({
  siteId: z.string().uuid(),
});

/**
 * Marks all currently visible (`visible_at <= NOW()`) unread posts in this website's
 * Team Feed as read (`is_read = true`) when the user opens the default All feed.
 * Future staggered posts (`visible_at > NOW()`) remain `is_read = false` so the sidebar
 * unread badge illuminates cleanly when new posts arrive later.
 */
export async function POST(request: Request) {
  const edge = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-team-feed-read",
  );
  if (!edge.allowed) {
    return studioErrorResponse("RATE_LIMITED", "Too many requests.", 429, {
      retryable: true,
      retryAfterSec: 15,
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
  const parsed = markAllReadSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse("INVALID_INPUT", "A valid siteId is required.", 400);
  }

  const { siteId } = parsed.data;
  const nowIso = new Date().toISOString();

  const { data: updatedRows, error } = await auth.supabase
    .from("studio_feed_posts")
    .update({ is_read: true, updated_at: nowIso })
    .eq("user_id", auth.userId)
    .eq("site_id", siteId)
    .eq("is_read", false)
    .eq("is_dismissed", false)
    .lte("visible_at", nowIso)
    .select("id");

  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not mark feed posts as read.",
      500,
    );
  }

  return NextResponse.json(
    { ok: true, siteId, markedCount: updatedRows?.length ?? 0 },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
}
