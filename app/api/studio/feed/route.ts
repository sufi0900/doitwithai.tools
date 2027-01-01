import { NextResponse } from "next/server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { loadTeamFeedWorkspace } from "@/lib/studio/team-feed/engine.server";
import { isValidFeedAgentId } from "@/lib/studio/team-feed/registry";
import type { FeedFilterTab } from "@/lib/studio/team-feed/types";

export const dynamic = "force-dynamic";
export const maxDuration = 25;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID_FILTERS = new Set<FeedFilterTab>([
  "all",
  "unread",
  "wins",
  "opportunities",
  "alerts",
  "tips",
  "saved",
]);

export async function GET(request: Request) {
  const edge = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-team-feed-get",
  );
  if (!edge.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many Team Feed requests. Retry shortly.",
      429,
      { retryable: true, retryAfterSec: edge.retryAfterSec ?? 30 },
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
  const siteId = (searchParams.get("siteId") || "").trim();
  if (!UUID_RE.test(siteId)) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "A valid siteId is required to load the website's isolated Team Feed.",
      400,
    );
  }

  const rawFilter = (searchParams.get("filter") || "all").trim().toLowerCase() as FeedFilterTab;
  const filter: FeedFilterTab = VALID_FILTERS.has(rawFilter) ? rawFilter : "all";
  const rawAgent = (searchParams.get("agentId") || "").trim();
  const agentId = rawAgent && isValidFeedAgentId(rawAgent) ? rawAgent : null;
  const cursor = (searchParams.get("cursor") || "").trim() || null;
  const limit = Number(searchParams.get("limit") || 10);

  try {
    const payload = await loadTeamFeedWorkspace({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId,
      filter,
      agentId,
      cursor,
      limit: Number.isFinite(limit) ? limit : 10,
    });
    return NextResponse.json(payload, {
      status: 200,
      headers: STUDIO_SECURITY_HEADERS,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not load Team Feed.";
    const status = msg.includes("not found") ? 404 : 500;
    return studioErrorResponse(
      status === 404 ? "NOT_FOUND" : "UPSTREAM_UNAVAILABLE",
      msg,
      status,
      { retryable: status >= 500 },
    );
  }
}
