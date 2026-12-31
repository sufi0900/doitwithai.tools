import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  decryptIntegrationJson,
  encryptIntegrationJson,
  getGoogleGscOAuthConfig,
} from "@/lib/studio/integrations/crypto-state.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
  acquireGrowthMutexLock,
  releaseGrowthMutexLock,
} from "@/lib/social-tracker/entitlements.server";
import {
  appendVerifiedGscSnapshot,
  todayIsoDate,
} from "@/lib/social-tracker/data.server";

export const dynamic = "force-dynamic";
export const maxDuration = 25;

const captureGscSchema = z.object({
  profileId: z.string().uuid(),
  siteId: z.string().uuid(),
  windowDays: z.union([z.literal(7), z.literal(28), z.literal(90)]).optional().default(28),
});

interface StoredGscTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

interface GscRow {
  keys?: string[];
  clicks?: number;
  impressions?: number;
  ctr?: number;
  position?: number;
}

async function queryGsc(
  accessToken: string,
  propertyUrl: string,
  body: Record<string, unknown>,
): Promise<GscRow[]> {
  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(propertyUrl)}/searchAnalytics/query`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) throw new Error(`GSC_HTTP_${res.status}`);
  const data = (await res.json()) as { rows?: GscRow[] };
  return data.rows ?? [];
}

/**
 * Captures a verified Google Search Console snapshot strictly server-side from Google API
 * and appends it to `social_tracker_gsc_snapshots` with SHA-256 chain integrity.
 */
export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-growth-gsc-snapshot",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse("RATE_LIMITED", "Too many requests.", 429, {
      retryable: true,
      retryAfterSec: 60,
    });
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse(
      auth.status === 401 ? "UNAUTHORIZED" : "UPSTREAM_UNAVAILABLE",
      auth.reason,
      auth.status,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }

  const parsed = captureGscSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse("INVALID_INPUT", "Valid profileId and siteId are required.", 400);
  }

  const lockScope = `gsc-snap:${auth.userId}:${parsed.data.siteId}`;
  const locked = await acquireGrowthMutexLock(lockScope, 20);
  if (!locked) {
    return studioErrorResponse(
      "CONFLICT_IN_PROGRESS",
      "A Google Search Console snapshot is already running.",
      409,
    );
  }

  try {
    const [profileRes, integRes] = await Promise.all([
      auth.supabase
        .from("social_tracker_profiles")
        .select("id")
        .eq("id", parsed.data.profileId)
        .eq("user_id", auth.userId)
        .maybeSingle(),
      auth.supabase
        .from("studio_site_integrations")
        .select("id, site_url, encrypted_credentials")
        .eq("user_id", auth.userId)
        .eq("site_id", parsed.data.siteId)
        .eq("provider", "gsc")
        .eq("status", "connected")
        .maybeSingle(),
    ]);

    if (!profileRes.data) {
      return studioErrorResponse("NOT_FOUND", "Growth profile not found.", 404);
    }
    if (!integRes.data?.site_url || !integRes.data.encrypted_credentials) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "Connect Google Search Console first to capture a verified organic snapshot.",
        400,
      );
    }

    const stored = await decryptIntegrationJson<StoredGscTokens>(
      integRes.data.encrypted_credentials,
    );
    let accessToken = stored.accessToken;
    if (!accessToken || stored.expiresAt <= Date.now() + 120_000) {
      const { clientId, clientSecret } = getGoogleGscOAuthConfig(request.url);
      if (!clientId || !clientSecret || !stored.refreshToken) {
        return studioErrorResponse(
          "UNAUTHORIZED",
          "Google Search Console session expired. Please reconnect.",
          401,
        );
      }
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: stored.refreshToken,
          grant_type: "refresh_token",
        }),
        signal: AbortSignal.timeout(10_000),
      });
      const tokenJson = (await tokenRes.json().catch(() => ({}))) as {
        access_token?: string;
        expires_in?: number;
      };
      if (!tokenRes.ok || !tokenJson.access_token) {
        return studioErrorResponse(
          "UNAUTHORIZED",
          "Could not refresh Google Search Console token. Please reconnect.",
          401,
        );
      }
      accessToken = tokenJson.access_token;
      const reEncrypted = await encryptIntegrationJson({
        ...stored,
        accessToken,
        expiresAt: Date.now() + (tokenJson.expires_in ?? 3500) * 1000,
      });
      await auth.supabase
        .from("studio_site_integrations")
        .update({
          encrypted_credentials: reEncrypted,
          last_synced_at: new Date().toISOString(),
        })
        .eq("id", integRes.data.id)
        .eq("user_id", auth.userId);
    }

    const endDate = new Date();
    endDate.setDate(endDate.getDate() - 2);
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - (parsed.data.windowDays - 1));
    const range = {
      startDate: startDate.toISOString().slice(0, 10),
      endDate: endDate.toISOString().slice(0, 10),
    };

    const propertyUrl = integRes.data.site_url.trim();
    const [dailyRows, queryRows, pageRows] = await Promise.all([
      queryGsc(accessToken, propertyUrl, { ...range, dimensions: ["date"], rowLimit: 90 }),
      queryGsc(accessToken, propertyUrl, { ...range, dimensions: ["query"], rowLimit: 15 }),
      queryGsc(accessToken, propertyUrl, { ...range, dimensions: ["page"], rowLimit: 15 }),
    ]);

    const clicks = dailyRows.reduce((s, r) => s + (r.clicks ?? 0), 0);
    const impressions = dailyRows.reduce((s, r) => s + (r.impressions ?? 0), 0);
    const weightedPos = dailyRows.reduce(
      (s, r) => s + (r.position ?? 0) * (r.impressions ?? 0),
      0,
    );
    const ctr = impressions > 0 ? clicks / impressions : 0;
    const avgPosition = impressions > 0 ? weightedPos / impressions : 0;

    const snapshot = await appendVerifiedGscSnapshot({
      supabase: auth.supabase,
      userId: auth.userId,
      profileId: parsed.data.profileId,
      siteId: parsed.data.siteId,
      propertyUrl,
      snapshotDate: todayIsoDate(),
      windowDays: parsed.data.windowDays,
      clicks,
      impressions,
      ctr,
      avgPosition,
      topQueries: queryRows.map((r) => ({
        query: r.keys?.[0] ?? "",
        clicks: r.clicks ?? 0,
        impressions: r.impressions ?? 0,
        ctr: r.ctr ?? 0,
        position: r.position ?? 0,
      })),
      topPages: pageRows.map((r) => ({
        page: r.keys?.[0] ?? "",
        clicks: r.clicks ?? 0,
        impressions: r.impressions ?? 0,
        ctr: r.ctr ?? 0,
        position: r.position ?? 0,
      })),
    });

    return NextResponse.json(
      { ok: true, snapshot },
      { status: 201, headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error
        ? err.message
        : "Could not archive Google Search Console snapshot.",
      502,
      { retryable: true },
    );
  } finally {
    await releaseGrowthMutexLock(lockScope);
  }
}
