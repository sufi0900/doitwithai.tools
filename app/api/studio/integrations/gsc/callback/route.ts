import { NextResponse } from "next/server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import {
  encryptIntegrationJson,
  getGoogleGscOAuthConfig,
  sanitizeReturnPath,
  verifySignedOAuthState,
} from "@/lib/studio/integrations/crypto-state.server";

export const dynamic = "force-dynamic";
export const maxDuration = 25;

interface GoogleTokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
  error?: string;
  error_description?: string;
}

interface GscSiteEntry {
  siteUrl: string;
  permissionLevel: string;
}

function normalizeHost(rawUrl: string): string {
  try {
    const cleaned = rawUrl.startsWith("sc-domain:")
      ? `https://${rawUrl.slice("sc-domain:".length)}`
      : /^https?:\/\//i.test(rawUrl)
        ? rawUrl
        : `https://${rawUrl}`;
    return new URL(cleaned).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
}

function pickBestProperty(
  properties: GscSiteEntry[],
  studioSiteUrl: string,
): string {
  if (!properties.length) return "";
  const targetHost = normalizeHost(studioSiteUrl);
  if (targetHost) {
    const domainMatch = properties.find(
      (p) => p.siteUrl.toLowerCase() === `sc-domain:${targetHost}`,
    );
    if (domainMatch) return domainMatch.siteUrl;

    const hostMatch = properties.find((p) => normalizeHost(p.siteUrl) === targetHost);
    if (hostMatch) return hostMatch.siteUrl;
  }
  return properties[0].siteUrl;
}

function redirectWithStatus(origin: string, returnTo: string, status: string, detail?: string) {
  const safePath = sanitizeReturnPath(returnTo, "/studio/on-page");
  const url = new URL(safePath, origin);
  url.searchParams.set("gsc", status);
  if (detail) {
    url.searchParams.set("gsc_detail", detail.slice(0, 120));
  }
  return NextResponse.redirect(url.toString());
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = (searchParams.get("code") || "").trim();
  const stateToken = (searchParams.get("state") || "").trim();
  const oauthError = (searchParams.get("error") || "").trim();

  const { clientId, clientSecret, redirectUri, origin } = getGoogleGscOAuthConfig(
    request.url,
  );

  const verifiedState = await verifySignedOAuthState(stateToken);
  if (!verifiedState) {
    return redirectWithStatus(origin, "/studio/on-page", "error", "invalid_or_expired_state");
  }

  if (oauthError || !code) {
    return redirectWithStatus(
      origin,
      verifiedState.returnTo,
      "error",
      oauthError || "missing_code",
    );
  }

  if (!clientId || !clientSecret) {
    return redirectWithStatus(origin, verifiedState.returnTo, "error", "server_not_configured");
  }

  // Exchange authorization code for tokens
  let tokenData: GoogleTokenResponse;
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(12_000),
    });

    tokenData = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenRes.ok || !tokenData.access_token) {
      return redirectWithStatus(
        origin,
        verifiedState.returnTo,
        "error",
        tokenData.error || "token_exchange_failed",
      );
    }
  } catch {
    return redirectWithStatus(origin, verifiedState.returnTo, "error", "token_exchange_network");
  }

  // Fetch verified Search Console properties
  let properties: GscSiteEntry[] = [];
  try {
    const sitesRes = await fetch("https://www.googleapis.com/webmasters/v3/sites", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10_000),
    });
    if (sitesRes.ok) {
      const payload = (await sitesRes.json()) as { siteEntry?: GscSiteEntry[] };
      properties = (payload.siteEntry ?? []).filter(
        (entry) =>
          typeof entry.siteUrl === "string" &&
          entry.permissionLevel !== "siteUnverifiedUser",
      );
    }
  } catch {
    // Continue and save tokens even if property fetch transiently fails
  }

  const serviceClient = getStudioServiceRoleClient();
  if (!serviceClient) {
    return redirectWithStatus(origin, verifiedState.returnTo, "error", "db_unavailable");
  }

  const { data: studioSite } = await serviceClient
    .from("studio_sites")
    .select("url")
    .eq("id", verifiedState.siteId)
    .eq("user_id", verifiedState.userId)
    .maybeSingle();

  const selectedProperty = pickBestProperty(properties, studioSite?.url || "");
  const expiresAt = Date.now() + (tokenData.expires_in ?? 3500) * 1000;

  const encryptedCredentials = await encryptIntegrationJson({
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token || "",
    expiresAt,
    scope: tokenData.scope || "https://www.googleapis.com/auth/webmasters.readonly",
  });

  const { error: upsertErr } = await serviceClient
    .from("studio_site_integrations")
    .upsert(
      {
        user_id: verifiedState.userId,
        site_id: verifiedState.siteId,
        provider: "gsc",
        status: "connected",
        account_label: selectedProperty || "Google Search Console",
        site_url: selectedProperty,
        encrypted_credentials: encryptedCredentials,
        metadata: {
          properties: properties.slice(0, 100),
          selectedProperty,
        },
        last_synced_at: new Date().toISOString(),
      },
      { onConflict: "user_id,site_id,provider" },
    );

  if (upsertErr) {
    return redirectWithStatus(origin, verifiedState.returnTo, "error", "save_failed");
  }

  return redirectWithStatus(origin, verifiedState.returnTo, "connected");
}
