import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  assertSafePublicUrl,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { sanitizeSiteNiche } from "@/lib/studio/brand-dna-cleaner";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const upsertSiteSchema = z.object({
  name: z.string().min(1).max(160),
  url: z.string().min(3).max(500),
  niche: z.string().max(240).default(""),
  audience: z.string().max(240).default(""),
  coreOfferSummary: z.string().max(600).optional(),
  primaryGoal: z.string().max(300).default(""),
  brandColorHex: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#4F6BFF"),
  contentPillars: z.array(z.string().max(80)).max(12).default([]),
  auditSnapshot: z.record(z.string(), z.unknown()).nullable().optional(),
  sitemapUrls: z
    .array(
      z.object({
        url: z.string().max(800),
        title: z.string().max(240).default(""),
      }),
    )
    .max(500)
    .optional(),
});

function hashSitemapPath(rawUrl: string): string {
  return createHash("sha256").update(rawUrl.trim().toLowerCase()).digest("hex");
}

export async function GET(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-cloud-sites-get",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many workspace sync requests. Retry shortly.",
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

  const { data, error } = await auth.supabase
    .from("studio_sites")
    .select(
      "id, name, url, niche, audience, core_offer_summary, primary_goal, brand_color_hex, content_pillars, audit_snapshot, plan_tier, storage_bytes_used, created_at, updated_at, studio_sitemap_urls(url,title)",
    )
    .eq("user_id", auth.userId)
    .order("updated_at", { ascending: false })
    .limit(1000);

  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not load synced websites right now.",
      502,
      { retryable: true },
    );
  }

  return NextResponse.json(
    { ok: true, sites: data ?? [] },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-cloud-sites-post",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many workspace saves. Please retry in a moment.",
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

  try {
    const raw = await request.json();
    const body = upsertSiteSchema.parse(raw);

    let safeUrl: URL;
    try {
      safeUrl = assertSafePublicUrl(body.url);
    } catch (ssrfErr) {
      return studioErrorResponse(
        "SSRF_BLOCKED",
        ssrfErr instanceof Error
          ? ssrfErr.message
          : "Enter a valid public website URL.",
        400,
        { retryable: false },
      );
    }

    const normalizedUrl = safeUrl.origin;

    const { data: siteRow, error: siteError } = await auth.supabase
      .from("studio_sites")
      .upsert(
        {
          user_id: auth.userId,
          name: body.name.trim(),
          url: normalizedUrl,
          niche: sanitizeSiteNiche(body.niche, false) || "Unclassified online business",
          audience: body.audience.trim(),
          core_offer_summary: body.coreOfferSummary?.trim() || null,
          primary_goal: body.primaryGoal.trim(),
          brand_color_hex: body.brandColorHex,
          content_pillars: body.contentPillars,
          ...(body.auditSnapshot !== undefined
            ? { audit_snapshot: body.auditSnapshot }
            : {}),
        },
        { onConflict: "user_id,url" },
      )
      .select("id, name, url, updated_at")
      .single();

    if (siteError || !siteRow) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Could not save website to cloud storage.",
        502,
        { retryable: true },
      );
    }

    let syncedSitemapCount = 0;
    if (body.sitemapUrls && body.sitemapUrls.length > 0) {
      const seenHashes = new Set<string>();
      const rows = body.sitemapUrls
        .map((entry) => {
          const cleanUrl = entry.url.trim();
          const pathHash = hashSitemapPath(cleanUrl);
          if (!cleanUrl || seenHashes.has(pathHash)) return null;
          seenHashes.add(pathHash);
          return {
            site_id: siteRow.id,
            user_id: auth.userId,
            url: cleanUrl,
            path_hash: pathHash,
            title: entry.title.trim().slice(0, 240),
          };
        })
        .filter((r): r is NonNullable<typeof r> => Boolean(r));

      // Upsert in bounded 100-row chunks to keep Worker CPU & PostgREST payloads small
      for (let i = 0; i < rows.length; i += 100) {
        const chunk = rows.slice(i, i + 100);
        const { error: smErr } = await auth.supabase
          .from("studio_sitemap_urls")
          .upsert(chunk, { onConflict: "site_id,path_hash", ignoreDuplicates: true });
        if (!smErr) syncedSitemapCount += chunk.length;
      }
    }

    return NextResponse.json(
      {
        ok: true,
        site: siteRow,
        syncedSitemapCount,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid website payload.",
      400,
      { retryable: false },
    );
  }
}


export async function DELETE(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  const url = new URL(request.url).searchParams.get("url");
  if (!url) return studioErrorResponse("INVALID_INPUT", "Select a website to disconnect.", 400);

  let origin: string;
  try { origin = assertSafePublicUrl(url).origin; }
  catch { return studioErrorResponse("INVALID_INPUT", "Select a valid website to disconnect.", 400); }

  const { data, error } = await auth.supabase.from("studio_sites")
    .delete().eq("user_id", auth.userId).eq("url", origin).select("id").maybeSingle();
  if (error) return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not disconnect the website.", 502);
  if (!data) return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
  return NextResponse.json({ ok: true }, { headers: STUDIO_SECURITY_HEADERS });
}
