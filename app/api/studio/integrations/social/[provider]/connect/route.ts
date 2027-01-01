import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  createSignedOAuthState,
  encryptIntegrationJson,
  sanitizeReturnPath,
} from "@/lib/studio/integrations/crypto-state.server";
import {
  generateTikTokPkcePair,
  getLinkedInOAuthConfig,
  getMetaOAuthConfig,
  getPinterestOAuthConfig,
  getThreadsOAuthConfig,
  getTikTokOAuthConfig,
  getYouTubeOAuthConfig,
  verifyBlueskyCredentials,
} from "@/lib/studio/integrations/social-providers.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import {
  evaluateSocialConnectAllowance,
  listConnectedDirectSocialProviders,
} from "@/lib/studio/integrations/social-entitlements.server";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const oauthConnectSchema = z.object({
  siteId: z.string().uuid(),
  returnTo: z.string().max(240).optional(),
});

const blueskyConnectSchema = z.object({
  siteId: z.string().uuid(),
  handle: z.string().min(3).max(200),
  appPassword: z.string().min(8).max(200),
  service: z.string().url().max(200).optional(),
});

export async function POST(
  request: Request,
  context: { params: { provider: string } },
) {
  const provider = (context.params?.provider || "").trim().toLowerCase();

  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    `studio-social-connect-${provider}`,
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many connection requests. Please retry shortly.",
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

  // ---- BLUESKY (App Password — Zero App Review, Instant Public Demo) ----
  if (provider === "bluesky") {
    const parsed = blueskyConnectSchema.safeParse(body);
    if (!parsed.success) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "Enter a valid siteId, Bluesky handle (e.g. yourname.bsky.social), and App Password.",
        400,
      );
    }

    const { siteId, handle, appPassword, service } = parsed.data;
    const { data: siteRow, error: siteErr } = await auth.supabase
      .from("studio_sites")
      .select("id")
      .eq("id", siteId)
      .eq("user_id", auth.userId)
      .maybeSingle();

    if (siteErr || !siteRow) {
      return studioErrorResponse("NOT_FOUND", "Studio site not found.", 404);
    }

    const [quota, connectedProviders] = await Promise.all([
      getStudioQuotaSnapshotForUser(auth.userId),
      listConnectedDirectSocialProviders({
        supabase: auth.supabase,
        userId: auth.userId,
        siteId,
      }),
    ]);
    const connectCheck = evaluateSocialConnectAllowance({
      connectedProviders,
      targetProvider: "bluesky",
      tier: quota.planTier,
      enforcementEnabled: quota.enforcementEnabled,
      selectedSocialChannels: quota.selectedSocialChannels,
    });
    if (!connectCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: connectCheck.code || "FORBIDDEN",
          error: connectCheck.message,
          upgradeTarget: connectCheck.upgradeTarget,
        },
        { status: 403, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    let verified: Awaited<ReturnType<typeof verifyBlueskyCredentials>>;
    try {
      verified = await verifyBlueskyCredentials({ handle, appPassword, service });
    } catch (err) {
      return studioErrorResponse(
        "INVALID_INPUT",
        err instanceof Error ? err.message : "Could not verify Bluesky credentials.",
        400,
      );
    }

    const encryptedCredentials = await encryptIntegrationJson({
      handle: verified.handle,
      appPassword: appPassword.trim(),
      service: verified.service,
      did: verified.did,
    });

    const nowIso = new Date().toISOString();
    const { data: saved, error: upsertErr } = await auth.supabase
      .from("studio_site_integrations")
      .upsert(
        {
          user_id: auth.userId,
          site_id: siteId,
          provider: "bluesky",
          status: "connected",
          account_label: `@${verified.handle}`,
          site_url: `https://bsky.app/profile/${verified.handle}`,
          encrypted_credentials: encryptedCredentials,
          metadata: {
            did: verified.did,
            handle: verified.handle,
            displayName: verified.displayName,
            service: verified.service,
          },
          last_synced_at: nowIso,
        },
        { onConflict: "user_id,site_id,provider" },
      )
      .select(
        "id, site_id, provider, status, account_label, site_url, metadata, last_synced_at, created_at, updated_at",
      )
      .single();

    if (upsertErr || !saved) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Verified Bluesky account, but could not save integration.",
        502,
        { retryable: true },
      );
    }

    return NextResponse.json(
      { ok: true, integration: saved },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  // ---- OAUTH PROVIDERS (meta, threads, youtube, tiktok) ----
  const parsed = oauthConnectSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse("INVALID_INPUT", "A valid siteId is required.", 400);
  }

  const { siteId, returnTo } = parsed.data;
  const { data: siteRow, error: siteErr } = await auth.supabase
    .from("studio_sites")
    .select("id")
    .eq("id", siteId)
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (siteErr || !siteRow) {
    return studioErrorResponse("NOT_FOUND", "Studio site not found.", 404);
  }

  const [quota, connectedProviders] = await Promise.all([
    getStudioQuotaSnapshotForUser(auth.userId),
    listConnectedDirectSocialProviders({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId,
    }),
  ]);
  const connectCheck = evaluateSocialConnectAllowance({
    connectedProviders,
    targetProvider: provider,
    tier: quota.planTier,
    enforcementEnabled: quota.enforcementEnabled,
    selectedSocialChannels: quota.selectedSocialChannels,
  });
  if (!connectCheck.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: connectCheck.code || "FORBIDDEN",
        error: connectCheck.message,
        upgradeTarget: connectCheck.upgradeTarget,
      },
      { status: 403, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const safeReturnTo = sanitizeReturnPath(returnTo, "/studio/integrations");

  if (provider === "meta") {
    const { appId, appSecret, redirectUri } = getMetaOAuthConfig(request.url);
    if (!appId || !appSecret) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Facebook & Instagram connection is temporarily unavailable.",
        503,
      );
    }
    const state = await createSignedOAuthState({
      userId: auth.userId,
      siteId,
      provider: "meta",
      returnTo: safeReturnTo,
    });
    const params = new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope:
        "pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic,instagram_content_publish",
      state,
    });
    return NextResponse.json(
      {
        ok: true,
        authUrl: `https://www.facebook.com/v21.0/dialog/oauth?${params.toString()}`,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  if (provider === "threads") {
    const { appId, appSecret, redirectUri } = getThreadsOAuthConfig(request.url);
    if (!appId || !appSecret) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Threads connection is temporarily unavailable.",
        503,
      );
    }
    const state = await createSignedOAuthState({
      userId: auth.userId,
      siteId,
      provider: "threads",
      returnTo: safeReturnTo,
    });
    const params = new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "threads_basic,threads_content_publish",
      state,
    });
    return NextResponse.json(
      {
        ok: true,
        authUrl: `https://www.threads.com/oauth/authorize?${params.toString()}`,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  if (provider === "youtube") {
    const { clientId, clientSecret, redirectUri } = getYouTubeOAuthConfig(request.url);
    if (!clientId || !clientSecret) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "YouTube connection is temporarily unavailable.",
        503,
      );
    }
    const state = await createSignedOAuthState({
      userId: auth.userId,
      siteId,
      provider: "youtube",
      returnTo: safeReturnTo,
    });
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope:
        "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly",
      access_type: "offline",
      prompt: "consent",
      include_granted_scopes: "true",
      state,
    });
    return NextResponse.json(
      {
        ok: true,
        authUrl: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  if (provider === "tiktok") {
    const { clientKey, clientSecret, redirectUri } = getTikTokOAuthConfig(request.url);
    if (!clientKey || !clientSecret) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "TikTok connection is temporarily unavailable.",
        503,
      );
    }
    const { codeVerifier, codeChallenge } = await generateTikTokPkcePair();
    const state = await createSignedOAuthState({
      userId: auth.userId,
      siteId,
      provider: "tiktok",
      codeVerifier,
      returnTo: safeReturnTo,
    });
    const params = new URLSearchParams({
      client_key: clientKey,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "user.info.basic,video.upload,video.publish",
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
    });
    return NextResponse.json(
      {
        ok: true,
        authUrl: `https://www.tiktok.com/v2/auth/authorize/?${params.toString()}`,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  if (provider === "linkedin") {
    const { clientId, clientSecret, redirectUri } = getLinkedInOAuthConfig(request.url);
    if (!clientId || !clientSecret) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "LinkedIn connection is temporarily unavailable.",
        503,
      );
    }
    const state = await createSignedOAuthState({
      userId: auth.userId,
      siteId,
      provider: "linkedin",
      returnTo: safeReturnTo,
    });
    const params = new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: "openid profile w_member_social",
      state,
    });
    return NextResponse.json(
      {
        ok: true,
        authUrl: `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  if (provider === "pinterest") {
    const { appId, appSecret, redirectUri } = getPinterestOAuthConfig(request.url);
    if (!appId || !appSecret) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Pinterest connection is temporarily unavailable.",
        503,
      );
    }
    const state = await createSignedOAuthState({
      userId: auth.userId,
      siteId,
      provider: "pinterest",
      returnTo: safeReturnTo,
    });
    const params = new URLSearchParams({
      client_id: appId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "boards:read,boards:write,pins:read,pins:write,user_accounts:read",
      state,
    });
    return NextResponse.json(
      {
        ok: true,
        authUrl: `https://www.pinterest.com/oauth/?${params.toString()}`,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  }

  return studioErrorResponse(
    "INVALID_INPUT",
    `Unsupported social connect provider: ${provider}`,
    400,
  );
}
