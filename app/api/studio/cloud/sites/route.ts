import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  assertSafePublicUrl,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  enforceEdgeRateLimit,
  getStudioCacheKv,
} from "@/lib/studio/cloudflare-bindings.server";
import { sanitizeSiteNiche } from "@/lib/studio/brand-dna-cleaner";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { STUDIO_PLAN_POLICIES, getNextUpgradeTier } from "@/lib/billing/studio-plans";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { upsertUrlsToSiteInventory } from "@/lib/studio/site-inventory.server";
import { purgeSiteKnowledgeVaultAndStorage } from "@/lib/studio/knowledge-vault.server";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const socialProfileSchema = z.object({
  platform: z.string().min(1).max(40),
  handleOrUrl: z.string().min(1).max(260),
  bio: z.string().max(300).optional(),
});

const upsertSiteSchema = z.object({
  id: z.string().uuid().optional(),
  workspaceType: z.enum(["website", "brand_profile"]).default("website"),
  name: z.string().min(1).max(160),
  url: z.string().max(500).default(""),
  niche: z.string().max(240).default(""),
  audience: z.string().max(240).default(""),
  coreOfferSummary: z.string().max(600).optional(),
  primaryGoal: z.string().max(300).default(""),
  brandColorHex: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#4F6BFF"),
  contentPillars: z.array(z.string().max(80)).max(12).default([]),
  socialProfiles: z.array(socialProfileSchema).max(10).optional(),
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

function sanitizeSocialProfiles(
  profiles: Array<{ platform: string; handleOrUrl: string; bio?: string }> | undefined,
): Array<{ platform: string; handleOrUrl: string; bio?: string }> {
  if (!profiles?.length) return [];
  return profiles
    .map((item) => {
      const platform = item.platform.trim().slice(0, 40);
      const raw = item.handleOrUrl.trim().slice(0, 260);
      const bio = item.bio?.trim().slice(0, 300);
      if (!platform || !raw) return null;
      if (/^(?:javascript|data|vbscript|file):/i.test(raw)) return null;
      const sanitized: { platform: string; handleOrUrl: string; bio?: string } = bio
        ? { platform, handleOrUrl: raw, bio }
        : { platform, handleOrUrl: raw };
      return sanitized;
    })
    .filter((entry): entry is { platform: string; handleOrUrl: string; bio?: string } => entry !== null)
    .slice(0, 10);
}

function hashSitemapPath(rawUrl: string): string {
  return createHash("sha256").update(rawUrl.trim().toLowerCase()).digest("hex");
}

function userSitesKvKey(userId: string): string {
  const hash = createHash("sha256").update(userId).digest("hex").slice(0, 24);
  return `studio:cloud-sites:v1:${hash}`;
}

async function invalidateUserSitesKv(userId: string): Promise<void> {
  const kv = await getStudioCacheKv().catch(() => null);
  if (!kv) return;
  await kv.delete(userSitesKvKey(userId)).catch(() => {});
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

  // Read-through Cloudflare KV cache (5 min TTL, strictly scoped by userId, invalidated on every write)
  const kv = await getStudioCacheKv().catch(() => null);
  const kvKey = userSitesKvKey(auth.userId);
  if (kv) {
    const cached = (await kv.get(kvKey, "json").catch(() => null)) as
      | { sites?: unknown[] }
      | null;
    if (cached && Array.isArray(cached.sites)) {
      return NextResponse.json(
        { ok: true, sites: cached.sites, cached: true },
        { headers: STUDIO_SECURITY_HEADERS },
      );
    }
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

  const sitesPayload = data ?? [];
  if (kv) {
    void kv
      .put(kvKey, JSON.stringify({ sites: sitesPayload }), { expirationTtl: 300 })
      .catch(() => {});
  }

  return NextResponse.json(
    { ok: true, sites: sitesPayload },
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

    const isBrandProfile = body.workspaceType === "brand_profile" || !body.url.trim();
    const safeSocialProfiles = sanitizeSocialProfiles(body.socialProfiles);
    let normalizedUrl: string;

    if (isBrandProfile) {
      if (!body.niche.trim() && !body.name.trim()) {
        return studioErrorResponse(
          "INVALID_INPUT",
          "Enter a workspace name and niche for your Custom Workspace.",
          400,
          { retryable: false },
        );
      }
      normalizedUrl = `profile://${body.id || randomUUID()}`;
    } else {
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
      normalizedUrl = safeUrl.origin;
    }

    const mergedSnapshot =
      body.auditSnapshot !== undefined || isBrandProfile || safeSocialProfiles.length > 0
        ? {
            ...(body.auditSnapshot && typeof body.auditSnapshot === "object" ? body.auditSnapshot : {}),
            workspaceType: isBrandProfile ? "brand_profile" : "website",
            ...(safeSocialProfiles.length > 0 ? { socialProfiles: safeSocialProfiles } : {}),
          }
        : undefined;

    const rowPayload = {
      user_id: auth.userId,
      name: body.name.trim(),
      url: normalizedUrl,
      niche: sanitizeSiteNiche(body.niche, false) || (isBrandProfile ? body.niche.trim() : "Unclassified online business") || "General content niche",
      audience: body.audience.trim(),
      core_offer_summary: body.coreOfferSummary?.trim() || null,
      primary_goal: body.primaryGoal.trim(),
      brand_color_hex: body.brandColorHex,
      content_pillars: body.contentPillars,
      ...(mergedSnapshot !== undefined ? { audit_snapshot: mergedSnapshot } : {}),
    };

    let siteRow: { id: string; name: string; url: string; updated_at: string } | null = null;
    let siteError: unknown = null;

    if (body.id) {
      // In-place update (also supports upgrading a Brand Profile to a Website while preserving site_id!)
      const { data: updatedRow, error: updateErr } = await auth.supabase
        .from("studio_sites")
        .update(rowPayload)
        .eq("id", body.id)
        .eq("user_id", auth.userId)
        .select("id, name, url, updated_at")
        .maybeSingle();
      if (updatedRow && !updateErr) {
        siteRow = updatedRow;
      } else if (updateErr) {
        siteError = updateErr;
      }
    }

    if (!siteRow && !siteError) {
      // Enforce plan website/profile slot cap when creating a net-new site
      const snap = await getStudioQuotaSnapshotForUser(auth.userId);
      const maxSites = snap.policy.limits.maxSites;
      if (snap.enforcementEnabled && maxSites > 0) {
        const { data: existingSites } = await auth.supabase
          .from("studio_sites")
          .select("id, url")
          .eq("user_id", auth.userId);
        const list = existingSites ?? [];
        const alreadyExists = !isBrandProfile && list.some((s) => s.url === normalizedUrl);
        if (!alreadyExists && list.length >= maxSites) {
          const upgradeTarget = getNextUpgradeTier(snap.planTier) ?? "pro";
          return NextResponse.json(
            {
              ok: false,
              code: "SITE_LIMIT_REACHED",
              error: `Your ${snap.policy.label} plan includes ${maxSites} website/profile slot${maxSites === 1 ? "" : "s"}. Upgrade to ${STUDIO_PLAN_POLICIES[upgradeTarget].label} to connect more.`,
              upgradeTarget,
              used: list.length,
              limit: maxSites,
            },
            { status: 403, headers: STUDIO_SECURITY_HEADERS },
          );
        }
      }
      if (isBrandProfile) {
        const { data: insertedRow, error: insertErr } = await auth.supabase
          .from("studio_sites")
          .insert(rowPayload)
          .select("id, name, url, updated_at")
          .single();
        siteRow = insertedRow;
        siteError = insertErr;
      } else {
        const { data: upsertedRow, error: upsertErr } = await auth.supabase
          .from("studio_sites")
          .upsert(rowPayload, { onConflict: "user_id,url" })
          .select("id, name, url, updated_at")
          .single();
        siteRow = upsertedRow;
        siteError = upsertErr;
      }
    }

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

      // Also populate the GIN-indexed RAG site inventory (`studio_site_pages`) with 0 extra HTTP fetches
      if (!isBrandProfile && normalizedUrl) {
        await upsertUrlsToSiteInventory({
          supabase: auth.supabase,
          userId: auth.userId,
          siteId: siteRow.id,
          siteOrigin: normalizedUrl,
          urls: body.sitemapUrls,
        }).catch(() => {});
      }
    }

    await invalidateUserSitesKv(auth.userId);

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
  const searchParams = new URL(request.url).searchParams;
  const id = searchParams.get("id")?.trim();
  const url = searchParams.get("url")?.trim();

  if (id) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      return studioErrorResponse("INVALID_INPUT", "Invalid workspace identifier.", 400);
    }
    const { data, error } = await auth.supabase
      .from("studio_sites")
      .delete()
      .eq("user_id", auth.userId)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not remove this workspace.", 502);
    if (!data) return studioErrorResponse("FORBIDDEN", "This workspace is unavailable.", 403);
    await Promise.all([
      purgeSiteKnowledgeVaultAndStorage({
        supabase: auth.supabase,
        userId: auth.userId,
        siteId: data.id,
        siteUrl: url || undefined,
      }).catch(() => {}),
      invalidateUserSitesKv(auth.userId),
    ]);
    return NextResponse.json({ ok: true }, { headers: STUDIO_SECURITY_HEADERS });
  }

  if (!url) return studioErrorResponse("INVALID_INPUT", "Select a workspace to remove.", 400);

  let origin: string;
  try { origin = assertSafePublicUrl(url).origin; }
  catch { return studioErrorResponse("INVALID_INPUT", "Select a valid website to disconnect.", 400); }

  const { data, error } = await auth.supabase.from("studio_sites")
    .delete().eq("user_id", auth.userId).eq("url", origin).select("id").maybeSingle();
  if (error) return studioErrorResponse("UPSTREAM_UNAVAILABLE", "Could not disconnect the website.", 502);
  if (!data) return studioErrorResponse("FORBIDDEN", "This website is unavailable.", 403);
  await Promise.all([
    purgeSiteKnowledgeVaultAndStorage({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId: data.id,
      siteUrl: origin,
    }).catch(() => {}),
    invalidateUserSitesKv(auth.userId),
  ]);
  return NextResponse.json({ ok: true }, { headers: STUDIO_SECURITY_HEADERS });
}
