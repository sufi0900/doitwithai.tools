import { NextResponse } from "next/server";
import { z } from "zod";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
  querySiteInventoryForSection,
  syncSiteInventoryToSupabase,
} from "@/lib/studio/site-inventory.server";

export const dynamic = "force-dynamic";

const syncSchema = z.object({
  siteId: z.string().min(1).max(120),
  siteUrl: z.string().min(4).max(500),
  locale: z.string().min(2).max(20).optional(),
  maxPages: z.number().int().min(10).max(10_000).optional(),
});

export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: auth.reason },
      { status: auth.status, headers: privateResponseHeaders },
    );
  }

  const url = new URL(request.url);
  const siteId = url.searchParams.get("siteId")?.trim() || "";
  const query = url.searchParams.get("q")?.trim() || "";

  if (!siteId) {
    return NextResponse.json(
      { ok: false, error: "Missing required siteId parameter." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  const { count, error: countError } = await auth.supabase
    .from("studio_site_pages")
    .select("id", { count: "exact", head: true })
    .eq("user_id", auth.userId)
    .eq("site_id", siteId)
    .eq("eligibility_status", "eligible");

  if (countError) {
    return NextResponse.json(
      { ok: false, error: "Site inventory table unavailable.", detail: countError.message },
      { status: 503, headers: privateResponseHeaders },
    );
  }

  const matches = query
    ? await querySiteInventoryForSection({
        supabase: auth.supabase,
        siteId,
        queryText: query,
        limit: 12,
      })
    : [];

  return NextResponse.json(
    {
      ok: true,
      siteId,
      eligibleCount: count ?? 0,
      matches,
    },
    { status: 200, headers: privateResponseHeaders },
  );
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-site-inventory-post",
  );
  if (!edgeLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many inventory sync requests. Retry shortly." },
      { status: 429, headers: privateResponseHeaders },
    );
  }
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: auth.reason },
      { status: auth.status, headers: privateResponseHeaders },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  const parsed = syncSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid sync request." },
      { status: 422, headers: privateResponseHeaders },
    );
  }

  try {
    const result = await syncSiteInventoryToSupabase({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId: parsed.data.siteId,
      rawSiteUrl: parsed.data.siteUrl,
      locale: parsed.data.locale || "en",
      maxPages: parsed.data.maxPages ?? 5000,
      signal: request.signal,
    });

    return NextResponse.json(
      { ok: true, ...result },
      { status: 200, headers: privateResponseHeaders },
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to sync site inventory.",
      },
      { status: 502, headers: privateResponseHeaders },
    );
  }
}
