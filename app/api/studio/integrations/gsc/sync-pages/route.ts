import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  decryptIntegrationJson,
  encryptIntegrationJson,
  getGoogleGscOAuthConfig,
} from "@/lib/studio/integrations/crypto-state.server";
import {
  analyzeGscPageOpportunities,
  type GscQueryPageRow,
} from "@/lib/studio/keyword-intelligence.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  getAuthenticatedStudioSupabase,
  getOwnedStudioSite,
} from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

interface StoredGscTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  scope?: string;
}

const syncPagesSchema = z.object({
  siteId: z.string().uuid(),
  days: z.number().int().min(7).max(90).default(28),
});

function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

async function getFreshGscAccessToken(
  requestUrl: string,
  tokens: StoredGscTokens,
): Promise<{ accessToken: string; updatedTokens: StoredGscTokens | null }> {
  if (tokens.accessToken && tokens.expiresAt > Date.now() + 120_000) {
    return { accessToken: tokens.accessToken, updatedTokens: null };
  }
  if (!tokens.refreshToken) {
    throw new Error("Google Search Console session expired. Please reconnect.");
  }

  const { clientId, clientSecret } = getGoogleGscOAuthConfig(requestUrl);
  if (!clientId || !clientSecret) {
    throw new Error("Google Search Console OAuth is not configured on the server.");
  }

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: tokens.refreshToken,
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(10_000),
  });

  const refreshed = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!res.ok || !refreshed.access_token) {
    throw new Error("Could not refresh Google Search Console access token. Please reconnect.");
  }

  const updatedTokens: StoredGscTokens = {
    ...tokens,
    accessToken: refreshed.access_token,
    expiresAt: Date.now() + (refreshed.expires_in ?? 3500) * 1000,
  };

  return { accessToken: refreshed.access_token, updatedTokens };
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-gsc-sync-pages",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many Search Console sync requests. Retry shortly.",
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }

  const parsed = syncPagesSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse("INVALID_INPUT", "Valid siteId is required.", 400);
  }

  const { siteId, days } = parsed.data;
  const owned = await getOwnedStudioSite(auth, siteId);
  if (!owned) {
    return studioErrorResponse("FORBIDDEN", "Studio site not found.", 403);
  }

  const [integrationRes, sitemapRes] = await Promise.all([
    auth.supabase
      .from("studio_site_integrations")
      .select("id, site_url, encrypted_credentials")
      .eq("user_id", auth.userId)
      .eq("site_id", siteId)
      .eq("provider", "gsc")
      .eq("status", "connected")
      .maybeSingle(),
    auth.supabase
      .from("studio_sitemap_urls")
      .select("url, title")
      .eq("site_id", siteId)
      .limit(1000),
  ]);

  if (integrationRes.error || !integrationRes.data) {
    return studioErrorResponse(
      "NOT_FOUND",
      "Google Search Console is not connected for this website yet.",
      404,
    );
  }

  const propertyUrl = (integrationRes.data.site_url || "").trim();
  if (!propertyUrl) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "Select a verified Search Console property for this site first.",
      400,
    );
  }

  let accessToken: string;
  try {
    const stored = await decryptIntegrationJson<StoredGscTokens>(
      integrationRes.data.encrypted_credentials,
    );
    const refreshed = await getFreshGscAccessToken(request.url, stored);
    accessToken = refreshed.accessToken;

    if (refreshed.updatedTokens) {
      const reEncrypted = await encryptIntegrationJson(refreshed.updatedTokens);
      await auth.supabase
        .from("studio_site_integrations")
        .update({
          encrypted_credentials: reEncrypted,
          last_synced_at: new Date().toISOString(),
        })
        .eq("id", integrationRes.data.id)
        .eq("user_id", auth.userId);
    }
  } catch (err) {
    return studioErrorResponse(
      "UNAUTHORIZED",
      err instanceof Error ? err.message : "Search Console token refresh failed.",
      401,
    );
  }

  const endDate = new Date();
  endDate.setDate(endDate.getDate() - 2);
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - days);

  const range = {
    startDate: formatIsoDate(startDate),
    endDate: formatIsoDate(endDate),
  };

  try {
    const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(propertyUrl)}/searchAnalytics/query`;
    const gscRes = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        ...range,
        dimensions: ["query", "page"],
        rowLimit: 1000,
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!gscRes.ok) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        `Google Search Console returned HTTP ${gscRes.status}. Verify property permissions and retry.`,
        502,
        { retryable: true },
      );
    }

    const gscJson = (await gscRes.json()) as {
      rows?: Array<{
        keys?: string[];
        clicks?: number;
        impressions?: number;
        ctr?: number;
        position?: number;
      }>;
    };

    const queryPageRows: GscQueryPageRow[] = (gscJson.rows ?? [])
      .filter((r) => Array.isArray(r.keys) && r.keys.length >= 2)
      .map((r) => ({
        query: r.keys![0] || "",
        page: r.keys![1] || "",
        clicks: r.clicks ?? 0,
        impressions: r.impressions ?? 0,
        ctr: r.ctr ?? 0,
        position: r.position ?? 0,
      }));

    const analysis = analyzeGscPageOpportunities({
      rows: queryPageRows,
      sitemapUrls: (sitemapRes.data ?? []).map((s) => ({
        url: s.url,
        title: s.title || "",
      })),
    });

    return NextResponse.json(
      {
        ok: true,
        propertyUrl,
        range,
        summary: {
          rawQueryPageRows: queryPageRows.length,
          pagesAnalyzed: analysis.pageOpportunities.length,
          highPriorityPages: analysis.pageOpportunities.filter((p) => p.priority === "high").length,
          cannibalizationAlerts: analysis.cannibalizationAlerts.length,
          homepageGapIdeas: analysis.homepageGapIdeas.length,
        },
        ...analysis,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not sync Search Console page intelligence right now. Please retry.",
      502,
      { retryable: true },
    );
  }
}
