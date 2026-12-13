import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { encryptIntegrationJson } from "@/lib/studio/integrations/crypto-state.server";
import {
  doesPropertyMatchSiteDomain,
  extractNormalizedRootDomain,
} from "@/lib/studio/integrations/domain-match";
import {
  STUDIO_SECURITY_HEADERS,
  assertSafePublicUrl,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 25;

const connectWordPressSchema = z.object({
  siteId: z.string().uuid(),
  wpUrl: z.string().min(4).max(400),
  username: z.string().min(1).max(160),
  appPassword: z.string().min(8).max(200),
});

function buildBasicAuthHeader(username: string, appPassword: string): string {
  const cleanedPass = appPassword.replace(/\s+/g, "");
  return `Basic ${btoa(`${username.trim()}:${cleanedPass}`)}`;
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-wp-connect",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many connection attempts. Please retry shortly.",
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

  const parsed = connectWordPressSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      "Please enter a valid site URL, WordPress username, and Application Password.",
      400,
    );
  }

  const { siteId, wpUrl, username, appPassword } = parsed.data;

  const { data: siteRow, error: siteErr } = await auth.supabase
    .from("studio_sites")
    .select("id, name, url")
    .eq("id", siteId)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (siteErr || !siteRow) {
    return studioErrorResponse("NOT_FOUND", "Connected Studio site not found.", 404);
  }

  let baseUrl: string;
  try {
    const safeUrl = assertSafePublicUrl(wpUrl);
    baseUrl = `${safeUrl.origin}${safeUrl.pathname.replace(/\/+$/, "")}`;
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid WordPress URL.",
      400,
    );
  }

  const studioSiteUrl = (siteRow.url || "").trim();
  if (studioSiteUrl && !doesPropertyMatchSiteDomain(baseUrl, studioSiteUrl)) {
    const expectedRoot = extractNormalizedRootDomain(studioSiteUrl) || studioSiteUrl;
    return studioErrorResponse(
      "INVALID_INPUT",
      `WordPress Site URL must belong to ${expectedRoot}. Switch to that website's workspace to connect a different domain.`,
      400,
    );
  }

  const authHeader = buildBasicAuthHeader(username, appPassword);

  let wpUser: { id?: number; name?: string; slug?: string; roles?: string[] } = {};
  try {
    const verifyRes = await fetch(`${baseUrl}/wp-json/wp/v2/users/me?context=edit`, {
      method: "GET",
      headers: {
        Authorization: authHeader,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(12_000),
    });

    if (verifyRes.status === 401 || verifyRes.status === 403) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "WordPress rejected these credentials. Double-check your username and Application Password (Users → Profile → Application Passwords).",
        400,
      );
    }

    if (!verifyRes.ok) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        `WordPress REST API returned HTTP ${verifyRes.status}. Ensure REST API is enabled and not blocked by a firewall.`,
        502,
        { retryable: true },
      );
    }

    wpUser = (await verifyRes.json()) as {
      id?: number;
      name?: string;
      slug?: string;
      roles?: string[];
    };
  } catch {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "Could not reach your WordPress REST API. Check the URL and ensure HTTPS is working.",
      502,
      { retryable: true },
    );
  }

  let categories: Array<{ id: number; name: string; slug: string }> = [];
  try {
    const catRes = await fetch(`${baseUrl}/wp-json/wp/v2/categories?per_page=50`, {
      method: "GET",
      headers: {
        Authorization: authHeader,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(8_000),
    });
    if (catRes.ok) {
      const rawCats = (await catRes.json()) as Array<{
        id?: number;
        name?: string;
        slug?: string;
      }>;
      categories = rawCats
        .filter((c): c is { id: number; name: string; slug: string } =>
          typeof c.id === "number" && typeof c.name === "string",
        )
        .map((c) => ({ id: c.id, name: c.name, slug: c.slug || "" }))
        .slice(0, 50);
    }
  } catch {
    // Non-fatal
  }

  const encryptedCredentials = await encryptIntegrationJson({
    username: username.trim(),
    appPassword: appPassword.replace(/\s+/g, ""),
  });

  const accountLabel = `${wpUser.name || username.trim()} (${new URL(baseUrl).hostname})`;
  const nowIso = new Date().toISOString();

  const { data: saved, error: upsertErr } = await auth.supabase
    .from("studio_site_integrations")
    .upsert(
      {
        user_id: auth.userId,
        site_id: siteId,
        provider: "wordpress",
        status: "connected",
        account_label: accountLabel,
        site_url: baseUrl,
        encrypted_credentials: encryptedCredentials,
        metadata: {
          wpUserId: wpUser.id ?? null,
          wpDisplayName: wpUser.name ?? username.trim(),
          wpRoles: wpUser.roles ?? [],
          categories,
        },
        last_synced_at: nowIso,
      },
      { onConflict: "user_id,site_id,provider" },
    )
    .select("id, site_id, provider, status, account_label, site_url, metadata, last_synced_at")
    .single();

  if (upsertErr || !saved) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      "WordPress verified, but saving the integration failed. Please retry.",
      502,
      { retryable: true },
    );
  }

  return NextResponse.json(
    { ok: true, integration: saved },
    { headers: STUDIO_SECURITY_HEADERS },
  );
}
