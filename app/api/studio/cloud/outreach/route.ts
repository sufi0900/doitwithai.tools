import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { getAuthenticatedStudioSupabase, getOwnedStudioSite } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const createCampaignSchema = z.object({
  siteId: z.string().uuid().optional(),
  prospectDomain: z.string().min(3).max(200),
  prospectUrl: z.string().max(800).default(""),
  targetPageUrl: z.string().max(800).default(""),
  pitchType: z.string().max(60).default("guest-post"),
  notes: z.string().max(1000).default(""),
});

const patchCampaignSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["prospect", "pitched", "follow-up", "won", "verified", "declined"]),
  notes: z.string().max(1000).optional(),
});

/**
 * Paginated Cloud Off-Page Outreach & Guest Post CRM (50/page) backed by
 * `public.studio_outreach_campaigns` with owner-only RLS.
 */
export async function GET(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-cloud-outreach-get",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many outreach CRM requests. Retry shortly.",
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

  const url = new URL(request.url);
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, Number.parseInt(url.searchParams.get("pageSize") || "50", 10) || 50),
  );
  const siteId = url.searchParams.get("siteId")?.trim() || "";
  if (siteId && !await getOwnedStudioSite(auth, siteId)) {
    return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
  }
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = auth.supabase
    .from("studio_outreach_campaigns")
    .select(
      "id, site_id, prospect_domain, prospect_url, target_page_url, pitch_type, status, notes, created_at, updated_at",
      { count: "exact" },
    )
    .eq("user_id", auth.userId)
    .order("updated_at", { ascending: false })
    .range(from, to);

  if (siteId) query = query.eq("site_id", siteId);

  const { data, count, error } = await query;
  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not load outreach campaigns.",
      502,
      { retryable: true },
    );
  }

  const totalItems = count ?? 0;
  return NextResponse.json(
    {
      ok: true,
      items: data ?? [],
      page,
      pageSize,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
    },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
      { retryable: auth.status === 503 },
    );
  }

  try {
    const body = createCampaignSchema.parse(await request.json());
    if (body.siteId && !await getOwnedStudioSite(auth, body.siteId)) {
      return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
    }
    const { data, error } = await auth.supabase
      .from("studio_outreach_campaigns")
      .insert({
        user_id: auth.userId,
        site_id: body.siteId || null,
        prospect_domain: body.prospectDomain.trim(),
        prospect_url: body.prospectUrl.trim(),
        target_page_url: body.targetPageUrl.trim(),
        pitch_type: body.pitchType.trim(),
        status: "prospect",
        notes: body.notes.trim(),
      })
      .select("id, prospect_domain, status, updated_at")
      .single();

    if (error || !data) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Could not create outreach campaign row.",
        502,
        { retryable: true },
      );
    }

    return NextResponse.json(
      { ok: true, campaign: data },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid outreach prospect payload.",
      400,
      { retryable: false },
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
      { retryable: auth.status === 503 },
    );
  }

  try {
    const body = patchCampaignSchema.parse(await request.json());
    const { error } = await auth.supabase
      .from("studio_outreach_campaigns")
      .update({
        status: body.status,
        ...(body.notes !== undefined ? { notes: body.notes } : {}),
      })
      .eq("id", body.id)
      .eq("user_id", auth.userId);

    if (error) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Could not update outreach status.",
        502,
        { retryable: true },
      );
    }

    return NextResponse.json(
      { ok: true, id: body.id, status: body.status },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid outreach update.",
      400,
      { retryable: false },
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
      { retryable: auth.status === 503 },
    );
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id")?.trim() || "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "A valid campaign id is required.",
      400,
      { retryable: false },
    );
  }

  const { error } = await auth.supabase
    .from("studio_outreach_campaigns")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId);

  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not delete outreach row.",
      502,
      { retryable: true },
    );
  }

  return NextResponse.json(
    { ok: true, deletedId: id },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
