import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { loadTeamFeedWorkspace } from "@/lib/studio/team-feed/engine.server";

export const dynamic = "force-dynamic";
export const maxDuration = 25;

const refreshSchema = z.object({
  siteId: z.string().uuid(),
});

export async function POST(request: Request) {
  const edge = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-team-feed-refresh",
  );
  if (!edge.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many refresh requests. Please retry shortly.",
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
  const parsed = refreshSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse("INVALID_INPUT", "A valid siteId is required.", 400);
  }

  try {
    const payload = await loadTeamFeedWorkspace({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId: parsed.data.siteId,
      forceRefresh: true,
    });
    return NextResponse.json(payload, {
      status: 200,
      headers: STUDIO_SECURITY_HEADERS,
    });
  } catch (err) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error ? err.message : "Could not refresh Team Feed right now.",
      500,
      { retryable: true },
    );
  }
}
