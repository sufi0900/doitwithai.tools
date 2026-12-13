import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  decryptIntegrationJson,
  encryptIntegrationJson,
  getGoogleGscOAuthConfig,
} from "@/lib/studio/integrations/crypto-state.server";
import {
  doesPropertyMatchSiteDomain,
  extractNormalizedRootDomain,
} from "@/lib/studio/integrations/domain-match";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 25;

interface StoredGscTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  scope?: string;
}

interface GscAnalyticsRow {
  keys?: string[];
  clicks?: number;
  impressions?: number;
  ctr?: number;
  position?: number;
}

const updatePropertySchema = z.object({
  siteId: z.string().uuid(),
  propertyUrl: z.string().min(4).max(400),
});

function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

async function ensureFreshAccessToken(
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

async function queryGscAnalytics(
  accessToken: string,
  propertyUrl: string,
  body: Record<string, unknown>,
): Promise<GscAnalyticsRow[]> {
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
  if (!res.ok) {
    throw new Error(`GSC_HTTP_${res.status}`);
  }
  const data = (await res.json()) as { rows?: GscAnalyticsRow[] };
  return data.rows ?? [];
}

export async function GET(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-gsc-data",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many Search Console requests. Retry shortly.",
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

  const { searchParams } = new URL(request.url);
  const siteId = (searchParams.get("siteId") || "").trim();
  const days = Math.min(90, Math.max(7, Number(searchParams.get("days") || 28) || 28));

  if (!siteId) {
    return studioErrorResponse("INVALID_INPUT", "siteId is required.", 400);
  }

  const [integrationRes, siteRes] = await Promise.all([
    auth.supabase
      .from("studio_site_integrations")
      .select("id, site_url, encrypted_credentials, metadata, last_synced_at")
      .eq("user_id", auth.userId)
      .eq("site_id", siteId)
      .eq("provider", "gsc")
      .eq("status", "connected")
      .maybeSingle(),
    auth.supabase
      .from("studio_sites")
      .select("url")
      .eq("id", siteId)
      .eq("user_id", auth.userId)
      .maybeSingle(),
  ]);

  const integration = integrationRes.data;
  if (integrationRes.error || !integration) {
    return NextResponse.json(
      { ok: true, connected: false },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const studioSiteUrl = (siteRes.data?.url || "").trim();
  const rawMetadata = (integration.metadata ?? {}) as Record<string, unknown>;
  const filteredProperties = Array.isArray(rawMetadata.properties)
    ? (rawMetadata.properties as Array<string | { siteUrl: string; permissionLevel?: string }>).filter(
        (entry) => {
          const propUrl = typeof entry === "string" ? entry : entry?.siteUrl || "";
          return studioSiteUrl ? doesPropertyMatchSiteDomain(propUrl, studioSiteUrl) : true;
        },
      )
    : [];

  const sanitizedMetadata = {
    ...rawMetadata,
    properties: filteredProperties,
  };

  const propertyUrl = (integration.site_url || "").trim();
  if (!propertyUrl || (studioSiteUrl && !doesPropertyMatchSiteDomain(propertyUrl, studioSiteUrl))) {
    return NextResponse.json(
      {
        ok: true,
        connected: true,
        propertyUrl: "",
        metadata: sanitizedMetadata,
        totals: { clicks: 0, impressions: 0, ctr: 0, position: 0 },
        queries: [],
        pages: [],
        daily: [],
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  let accessToken: string;
  try {
    const stored = await decryptIntegrationJson<StoredGscTokens>(
      integration.encrypted_credentials,
    );
    const refreshed = await ensureFreshAccessToken(request.url, stored);
    accessToken = refreshed.accessToken;

    if (refreshed.updatedTokens) {
      const reEncrypted = await encryptIntegrationJson(refreshed.updatedTokens);
      await auth.supabase
        .from("studio_site_integrations")
        .update({
          encrypted_credentials: reEncrypted,
          last_synced_at: new Date().toISOString(),
        })
        .eq("id", integration.id)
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
    const [queryRows, pageRows, dailyRows] = await Promise.all([
      queryGscAnalytics(accessToken, propertyUrl, {
        ...range,
        dimensions: ["query"],
        rowLimit: 50,
      }),
      queryGscAnalytics(accessToken, propertyUrl, {
        ...range,
        dimensions: ["page"],
        rowLimit: 30,
      }),
      queryGscAnalytics(accessToken, propertyUrl, {
        ...range,
        dimensions: ["date"],
        rowLimit: 90,
      }),
    ]);

    const totalClicks = dailyRows.reduce((sum, r) => sum + (r.clicks ?? 0), 0);
    const totalImpressions = dailyRows.reduce((sum, r) => sum + (r.impressions ?? 0), 0);
    const weightedPos = dailyRows.reduce(
      (sum, r) => sum + (r.position ?? 0) * (r.impressions ?? 0),
      0,
    );

    const totals = {
      clicks: totalClicks,
      impressions: totalImpressions,
      ctr: totalImpressions > 0 ? totalClicks / totalImpressions : 0,
      position: totalImpressions > 0 ? weightedPos / totalImpressions : 0,
    };

    return NextResponse.json(
      {
        ok: true,
        connected: true,
        propertyUrl,
        range,
        metadata: sanitizedMetadata,
        totals,
        queries: queryRows.map((r) => ({
          query: r.keys?.[0] ?? "",
          clicks: r.clicks ?? 0,
          impressions: r.impressions ?? 0,
          ctr: r.ctr ?? 0,
          position: r.position ?? 0,
        })),
        pages: pageRows.map((r) => ({
          page: r.keys?.[0] ?? "",
          clicks: r.clicks ?? 0,
          impressions: r.impressions ?? 0,
          ctr: r.ctr ?? 0,
          position: r.position ?? 0,
        })),
        daily: dailyRows.map((r) => ({
          date: r.keys?.[0] ?? "",
          clicks: r.clicks ?? 0,
          impressions: r.impressions ?? 0,
          ctr: r.ctr ?? 0,
          position: r.position ?? 0,
        })),
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not fetch Search Console analytics right now. Verify property permissions and retry.",
      502,
      { retryable: true },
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }

  const parsed = updatePropertySchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse("INVALID_INPUT", "Valid siteId and propertyUrl are required.", 400);
  }

  const { data: siteRow } = await auth.supabase
    .from("studio_sites")
    .select("url")
    .eq("id", parsed.data.siteId)
    .eq("user_id", auth.userId)
    .maybeSingle();

  const studioSiteUrl = (siteRow?.url || "").trim();
  if (!studioSiteUrl || !doesPropertyMatchSiteDomain(parsed.data.propertyUrl, studioSiteUrl)) {
    const expectedRoot = extractNormalizedRootDomain(studioSiteUrl) || "your connected website";
    return studioErrorResponse(
      "FORBIDDEN",
      `Search Console property must belong to ${expectedRoot}.`,
      403,
    );
  }

  const { error } = await auth.supabase
    .from("studio_site_integrations")
    .update({
      site_url: parsed.data.propertyUrl,
      account_label: parsed.data.propertyUrl,
    })
    .eq("user_id", auth.userId)
    .eq("site_id", parsed.data.siteId)
    .eq("provider", "gsc");

  if (error) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not update selected Search Console property.",
      502,
      { retryable: true },
    );
  }

  return NextResponse.json(
    { ok: true, propertyUrl: parsed.data.propertyUrl },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
