import { NextResponse } from "next/server";
import {
  getStudioQuotaSnapshotForUser,
  getStudioServiceRoleClient,
} from "@/lib/billing/studio-entitlements.server";
import {
  evaluateSocialConnectAllowance,
  listConnectedDirectSocialProviders,
} from "@/lib/studio/integrations/social-entitlements.server";
import {
  encryptIntegrationJson,
  sanitizeReturnPath,
  verifySignedOAuthState,
} from "@/lib/studio/integrations/crypto-state.server";
import {
  getLinkedInOAuthConfig,
  getMetaOAuthConfig,
  getPinterestOAuthConfig,
  getSiteOrigin,
  getThreadsOAuthConfig,
  getTikTokOAuthConfig,
  getYouTubeOAuthConfig,
} from "@/lib/studio/integrations/social-providers.server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

function redirectSocial(
  origin: string,
  returnTo: string,
  provider: string,
  status: "connected" | "error",
  detail?: string,
) {
  const safePath = sanitizeReturnPath(returnTo, "/studio/integrations");
  const url = new URL(safePath, origin);
  url.searchParams.set("social", status);
  url.searchParams.set("social_provider", provider);
  if (detail) {
    url.searchParams.set("social_detail", detail.slice(0, 140));
  }
  return NextResponse.redirect(url.toString());
}

export async function GET(
  request: Request,
  context: { params: { provider: string } },
) {
  const provider = (context.params?.provider || "").trim().toLowerCase();
  const origin = getSiteOrigin(request.url);
  const { searchParams } = new URL(request.url);
  const code = (searchParams.get("code") || "").trim();
  const stateToken = (searchParams.get("state") || "").trim();
  const oauthError = (
    searchParams.get("error_description") ||
    searchParams.get("error") ||
    ""
  ).trim();

  const verifiedState = await verifySignedOAuthState(stateToken);
  if (!verifiedState) {
    return redirectSocial(
      origin,
      "/studio/integrations",
      provider,
      "error",
      "invalid_or_expired_state",
    );
  }

  if (oauthError || !code) {
    return redirectSocial(
      origin,
      verifiedState.returnTo,
      provider,
      "error",
      oauthError || "missing_code",
    );
  }

  const serviceClient = getStudioServiceRoleClient();
  if (!serviceClient) {
    return redirectSocial(
      origin,
      verifiedState.returnTo,
      provider,
      "error",
      "db_unavailable",
    );
  }

  const nowIso = new Date().toISOString();

  // Re-verify subscription channel allowance inside callback (blocks crafted OAuth replay bypass)
  const [cbQuota, cbConnected] = await Promise.all([
    getStudioQuotaSnapshotForUser(verifiedState.userId).catch(() => null),
    listConnectedDirectSocialProviders({
      supabase: serviceClient,
      userId: verifiedState.userId,
      siteId: verifiedState.siteId,
    }).catch(() => [] as string[]),
  ]);
  const cbAllowance = cbQuota
    ? evaluateSocialConnectAllowance({
        connectedProviders: cbConnected,
        targetProvider: provider,
        tier: cbQuota.planTier,
        enforcementEnabled: cbQuota.enforcementEnabled,
      })
    : { allowed: true, allowSecondMetaChannel: true };

  if (!cbAllowance.allowed) {
    return redirectSocial(
      origin,
      verifiedState.returnTo,
      provider,
      "error",
      cbAllowance.code || "plan_limit_reached",
    );
  }

  // ---- META (Connects Facebook Page + Linked Instagram Business) ----
  if (provider === "meta") {
    const { appId, appSecret, redirectUri } = getMetaOAuthConfig(request.url);
    if (!appId || !appSecret) {
      return redirectSocial(origin, verifiedState.returnTo, "meta", "error", "server_not_configured");
    }

    try {
      // 1. Short-lived user token
      const tokenUrl = new URL("https://graph.facebook.com/v21.0/oauth/access_token");
      tokenUrl.searchParams.set("client_id", appId);
      tokenUrl.searchParams.set("client_secret", appSecret);
      tokenUrl.searchParams.set("redirect_uri", redirectUri);
      tokenUrl.searchParams.set("code", code);

      const tRes = await fetch(tokenUrl, { signal: AbortSignal.timeout(12_000) });
      const tJson = (await tRes.json().catch(() => ({}))) as {
        access_token?: string;
        error?: { message?: string };
      };
      if (!tRes.ok || !tJson.access_token) {
        return redirectSocial(
          origin,
          verifiedState.returnTo,
          "meta",
          "error",
          tJson.error?.message || "token_exchange_failed",
        );
      }

      // 2. Exchange for long-lived user token
      const longUrl = new URL("https://graph.facebook.com/v21.0/oauth/access_token");
      longUrl.searchParams.set("grant_type", "fb_exchange_token");
      longUrl.searchParams.set("client_id", appId);
      longUrl.searchParams.set("client_secret", appSecret);
      longUrl.searchParams.set("fb_exchange_token", tJson.access_token);
      const longRes = await fetch(longUrl, { signal: AbortSignal.timeout(12_000) });
      const longJson = (await longRes.json().catch(() => ({}))) as { access_token?: string };
      const userToken = longJson.access_token || tJson.access_token;

      // 3. Fetch Pages + linked Instagram Business accounts
      const pagesRes = await fetch(
        `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token,instagram_business_account{id,username,name}&access_token=${encodeURIComponent(userToken)}`,
        { signal: AbortSignal.timeout(12_000) },
      );
      const pagesJson = (await pagesRes.json().catch(() => ({}))) as {
        data?: Array<{
          id: string;
          name: string;
          access_token: string;
          instagram_business_account?: { id: string; username?: string; name?: string };
        }>;
      };
      const pages = pagesJson.data || [];
      const primaryPage =
        pages.find((p) => p.instagram_business_account?.id) || pages[0];

      if (!primaryPage) {
        return redirectSocial(
          origin,
          verifiedState.returnTo,
          "meta",
          "error",
          "no_facebook_page_found",
        );
      }

      // Upsert Facebook Page
      const fbEnc = await encryptIntegrationJson({
        pageId: primaryPage.id,
        pageName: primaryPage.name,
        pageAccessToken: primaryPage.access_token,
      });
      await serviceClient.from("studio_site_integrations").upsert(
        {
          user_id: verifiedState.userId,
          site_id: verifiedState.siteId,
          provider: "facebook",
          status: "connected",
          account_label: primaryPage.name,
          site_url: `https://www.facebook.com/${primaryPage.id}`,
          encrypted_credentials: fbEnc,
          metadata: {
            pageId: primaryPage.id,
            pageName: primaryPage.name,
            availablePages: pages.map((p) => ({ id: p.id, name: p.name })),
          },
          last_synced_at: nowIso,
        },
        { onConflict: "user_id,site_id,provider" },
      );

      // Upsert linked Instagram Business if present AND plan allows a 2nd Meta channel slot
      const ig = primaryPage.instagram_business_account;
      let detail = `Facebook Page (${primaryPage.name})`;
      if (ig?.id && cbAllowance.allowSecondMetaChannel !== false) {
        const igHandle = ig.username || ig.name || ig.id;
        const igEnc = await encryptIntegrationJson({
          igUserId: ig.id,
          username: igHandle,
          accessToken: primaryPage.access_token,
          pageId: primaryPage.id,
        });
        await serviceClient.from("studio_site_integrations").upsert(
          {
            user_id: verifiedState.userId,
            site_id: verifiedState.siteId,
            provider: "instagram",
            status: "connected",
            account_label: ig.username ? `@${ig.username}` : igHandle,
            site_url: ig.username ? `https://www.instagram.com/${ig.username}` : "",
            encrypted_credentials: igEnc,
            metadata: {
              igUserId: ig.id,
              username: ig.username || "",
              pageId: primaryPage.id,
            },
            last_synced_at: nowIso,
          },
          { onConflict: "user_id,site_id,provider" },
        );
        detail = `Facebook (${primaryPage.name}) + Instagram (@${igHandle})`;
      } else if (ig?.id) {
        detail = `Facebook (${primaryPage.name}) — Upgrade to Starter+ to link Instagram alongside Facebook`;
      }

      return redirectSocial(origin, verifiedState.returnTo, "meta", "connected", detail);
    } catch {
      return redirectSocial(origin, verifiedState.returnTo, "meta", "error", "meta_exchange_error");
    }
  }

  // ---- THREADS ----
  if (provider === "threads") {
    const { appId, appSecret, redirectUri } = getThreadsOAuthConfig(request.url);
    if (!appId || !appSecret) {
      return redirectSocial(origin, verifiedState.returnTo, "threads", "error", "server_not_configured");
    }

    try {
      const tRes = await fetch("https://graph.threads.net/oauth/access_token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: appId,
          client_secret: appSecret,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
          code,
        }).toString(),
        signal: AbortSignal.timeout(12_000),
      });
      const tJson = (await tRes.json().catch(() => ({}))) as {
        access_token?: string;
        user_id?: string | number;
        error_message?: string;
      };
      if (!tRes.ok || !tJson.access_token) {
        return redirectSocial(
          origin,
          verifiedState.returnTo,
          "threads",
          "error",
          tJson.error_message || "token_exchange_failed",
        );
      }

      // Exchange for 60-day long-lived token
      let accessToken = tJson.access_token;
      let expiresAt: number | undefined;
      try {
        const longRes = await fetch(
          `https://graph.threads.net/access_token?grant_type=th_exchange_token&client_secret=${encodeURIComponent(appSecret)}&access_token=${encodeURIComponent(tJson.access_token)}`,
          { signal: AbortSignal.timeout(12_000) },
        );
        if (longRes.ok) {
          const longJson = (await longRes.json()) as {
            access_token?: string;
            expires_in?: number;
          };
          if (longJson.access_token) {
            accessToken = longJson.access_token;
            if (longJson.expires_in) {
              expiresAt = Date.now() + Number(longJson.expires_in) * 1000;
            }
          }
        }
      } catch {
        // Keep short-lived token if long-lived exchange fails
      }

      const meRes = await fetch(
        `https://graph.threads.net/v1.0/me?fields=id,username,name&access_token=${encodeURIComponent(accessToken)}`,
        { signal: AbortSignal.timeout(10_000) },
      );
      const meJson = (await meRes.json().catch(() => ({}))) as {
        id?: string;
        username?: string;
        name?: string;
      };
      const threadsUserId = String(meJson.id || tJson.user_id || "");
      const username = meJson.username || meJson.name || threadsUserId;

      const enc = await encryptIntegrationJson({
        threadsUserId,
        username,
        accessToken,
        expiresAt,
      });

      await serviceClient.from("studio_site_integrations").upsert(
        {
          user_id: verifiedState.userId,
          site_id: verifiedState.siteId,
          provider: "threads",
          status: "connected",
          account_label: meJson.username ? `@${meJson.username}` : username,
          site_url: meJson.username ? `https://www.threads.com/@${meJson.username}` : "",
          encrypted_credentials: enc,
          metadata: { threadsUserId, username, name: meJson.name || "" },
          last_synced_at: nowIso,
        },
        { onConflict: "user_id,site_id,provider" },
      );

      return redirectSocial(origin, verifiedState.returnTo, "threads", "connected", `@${username}`);
    } catch {
      return redirectSocial(origin, verifiedState.returnTo, "threads", "error", "threads_exchange_error");
    }
  }

  // ---- YOUTUBE ----
  if (provider === "youtube") {
    const { clientId, clientSecret, redirectUri } = getYouTubeOAuthConfig(request.url);
    if (!clientId || !clientSecret) {
      return redirectSocial(origin, verifiedState.returnTo, "youtube", "error", "server_not_configured");
    }

    try {
      const tRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }).toString(),
        signal: AbortSignal.timeout(12_000),
      });
      const tJson = (await tRes.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
        error?: string;
      };
      if (!tRes.ok || !tJson.access_token) {
        return redirectSocial(
          origin,
          verifiedState.returnTo,
          "youtube",
          "error",
          tJson.error || "token_exchange_failed",
        );
      }

      const chRes = await fetch(
        "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
        {
          headers: { Authorization: `Bearer ${tJson.access_token}` },
          signal: AbortSignal.timeout(10_000),
        },
      );
      const chJson = (await chRes.json().catch(() => ({}))) as {
        items?: Array<{ id: string; snippet?: { title?: string; customUrl?: string } }>;
      };
      const ch = chJson.items?.[0];
      const channelTitle = ch?.snippet?.title || "YouTube Channel";
      const customUrl = ch?.snippet?.customUrl || "";

      const enc = await encryptIntegrationJson({
        accessToken: tJson.access_token,
        refreshToken: tJson.refresh_token || "",
        expiresAt: Date.now() + Number(tJson.expires_in || 3600) * 1000,
        channelId: ch?.id || "",
        channelTitle,
      });

      await serviceClient.from("studio_site_integrations").upsert(
        {
          user_id: verifiedState.userId,
          site_id: verifiedState.siteId,
          provider: "youtube",
          status: "connected",
          account_label: customUrl || channelTitle,
          site_url: ch?.id ? `https://www.youtube.com/channel/${ch.id}` : "",
          encrypted_credentials: enc,
          metadata: { channelId: ch?.id || "", channelTitle, customUrl },
          last_synced_at: nowIso,
        },
        { onConflict: "user_id,site_id,provider" },
      );

      return redirectSocial(
        origin,
        verifiedState.returnTo,
        "youtube",
        "connected",
        customUrl || channelTitle,
      );
    } catch {
      return redirectSocial(origin, verifiedState.returnTo, "youtube", "error", "youtube_exchange_error");
    }
  }

  // ---- TIKTOK ----
  if (provider === "tiktok") {
    const { clientKey, clientSecret, redirectUri } = getTikTokOAuthConfig(request.url);
    if (!clientKey || !clientSecret || !verifiedState.codeVerifier) {
      return redirectSocial(origin, verifiedState.returnTo, "tiktok", "error", "server_or_pkce_missing");
    }

    try {
      const tRes = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_key: clientKey,
          client_secret: clientSecret,
          code,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
          code_verifier: verifiedState.codeVerifier,
        }).toString(),
        signal: AbortSignal.timeout(12_000),
      });
      const tJson = (await tRes.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
        open_id?: string;
        scope?: string;
        error_description?: string;
      };
      if (!tRes.ok || !tJson.access_token) {
        return redirectSocial(
          origin,
          verifiedState.returnTo,
          "tiktok",
          "error",
          tJson.error_description || "token_exchange_failed",
        );
      }

      let username = "";
      let nickname = "TikTok Account";
      try {
        const cRes = await fetch(
          "https://open.tiktokapis.com/v2/post/publish/creator_info/query/",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${tJson.access_token}`,
              "Content-Type": "application/json; charset=UTF-8",
            },
            body: "{}",
            signal: AbortSignal.timeout(10_000),
          },
        );
        if (cRes.ok) {
          const cJson = (await cRes.json()) as {
            data?: { creator_username?: string; creator_nickname?: string };
          };
          username = cJson.data?.creator_username || "";
          nickname = cJson.data?.creator_nickname || nickname;
        }
      } catch {
        // Non-fatal
      }

      const enc = await encryptIntegrationJson({
        accessToken: tJson.access_token,
        refreshToken: tJson.refresh_token || "",
        expiresAt: Date.now() + Number(tJson.expires_in || 7200) * 1000,
        openId: tJson.open_id || "",
        username,
      });

      await serviceClient.from("studio_site_integrations").upsert(
        {
          user_id: verifiedState.userId,
          site_id: verifiedState.siteId,
          provider: "tiktok",
          status: "connected",
          account_label: username ? `@${username}` : nickname,
          site_url: username ? `https://www.tiktok.com/@${username}` : "",
          encrypted_credentials: enc,
          metadata: {
            openId: tJson.open_id || "",
            username,
            nickname,
            scope: tJson.scope || "",
          },
          last_synced_at: nowIso,
        },
        { onConflict: "user_id,site_id,provider" },
      );

      return redirectSocial(
        origin,
        verifiedState.returnTo,
        "tiktok",
        "connected",
        username ? `@${username}` : nickname,
      );
    } catch {
      return redirectSocial(origin, verifiedState.returnTo, "tiktok", "error", "tiktok_exchange_error");
    }
  }

  // ---- LINKEDIN ----
  if (provider === "linkedin") {
    const { clientId, clientSecret, redirectUri } = getLinkedInOAuthConfig(request.url);
    if (!clientId || !clientSecret) {
      return redirectSocial(origin, verifiedState.returnTo, "linkedin", "error", "server_not_configured");
    }

    try {
      const tRes = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
        }).toString(),
        signal: AbortSignal.timeout(12_000),
      });
      const tJson = (await tRes.json().catch(() => ({}))) as {
        access_token?: string;
        expires_in?: number;
        error_description?: string;
      };
      if (!tRes.ok || !tJson.access_token) {
        return redirectSocial(
          origin,
          verifiedState.returnTo,
          "linkedin",
          "error",
          tJson.error_description || "token_exchange_failed",
        );
      }

      const uRes = await fetch("https://api.linkedin.com/v2/userinfo", {
        headers: { Authorization: `Bearer ${tJson.access_token}` },
        signal: AbortSignal.timeout(10_000),
      });
      const uJson = (await uRes.json().catch(() => ({}))) as {
        sub?: string;
        name?: string;
        email?: string;
      };
      if (!uRes.ok || !uJson.sub) {
        return redirectSocial(origin, verifiedState.returnTo, "linkedin", "error", "userinfo_failed");
      }

      const label = uJson.name || uJson.email || "LinkedIn Member";
      const enc = await encryptIntegrationJson({
        sub: uJson.sub,
        name: label,
        accessToken: tJson.access_token,
        expiresAt: Date.now() + Number(tJson.expires_in || 5_184_000) * 1000,
      });

      await serviceClient.from("studio_site_integrations").upsert(
        {
          user_id: verifiedState.userId,
          site_id: verifiedState.siteId,
          provider: "linkedin",
          status: "connected",
          account_label: label,
          site_url: "https://www.linkedin.com",
          encrypted_credentials: enc,
          metadata: { sub: uJson.sub, name: label },
          last_synced_at: nowIso,
        },
        { onConflict: "user_id,site_id,provider" },
      );

      return redirectSocial(origin, verifiedState.returnTo, "linkedin", "connected", label);
    } catch {
      return redirectSocial(origin, verifiedState.returnTo, "linkedin", "error", "linkedin_exchange_error");
    }
  }

  // ---- PINTEREST (Uses PINTEREST_API_BASE — defaults to Sandbox during Trial access) ----
  if (provider === "pinterest") {
    const { appId, appSecret, apiBase, redirectUri } = getPinterestOAuthConfig(request.url);
    if (!appId || !appSecret) {
      return redirectSocial(origin, verifiedState.returnTo, "pinterest", "error", "server_not_configured");
    }

    try {
      const tRes = await fetch(`${apiBase}/oauth/token`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${btoa(`${appId}:${appSecret}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: redirectUri,
        }).toString(),
        signal: AbortSignal.timeout(12_000),
      });
      const tJson = (await tRes.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
        message?: string;
      };
      if (!tRes.ok || !tJson.access_token) {
        return redirectSocial(
          origin,
          verifiedState.returnTo,
          "pinterest",
          "error",
          tJson.message || "token_exchange_failed",
        );
      }

      let username = "Pinterest Account";
      try {
        const uRes = await fetch(`${apiBase}/user_account`, {
          headers: { Authorization: `Bearer ${tJson.access_token}` },
          signal: AbortSignal.timeout(10_000),
        });
        if (uRes.ok) {
          const u = (await uRes.json()) as { username?: string };
          if (u.username) username = u.username;
        }
      } catch {
        // Non-fatal
      }

      let boards: Array<{ id: string; name: string }> = [];
      try {
        const bRes = await fetch(`${apiBase}/boards?page_size=25`, {
          headers: { Authorization: `Bearer ${tJson.access_token}` },
          signal: AbortSignal.timeout(10_000),
        });
        if (bRes.ok) {
          const bJson = (await bRes.json()) as {
            items?: Array<{ id?: string; name?: string }>;
          };
          boards = (bJson.items || [])
            .filter((b): b is { id: string; name: string } => Boolean(b.id && b.name))
            .map((b) => ({ id: b.id, name: b.name }));
        }
      } catch {
        // Non-fatal
      }

      const isSandbox = apiBase.includes("api-sandbox.pinterest.com");
      const enc = await encryptIntegrationJson({
        accessToken: tJson.access_token,
        refreshToken: tJson.refresh_token || "",
        expiresAt: Date.now() + Number(tJson.expires_in || 2_592_000) * 1000,
        username,
        apiBaseUrl: apiBase,
        defaultBoardId: boards[0]?.id || "",
      });

      await serviceClient.from("studio_site_integrations").upsert(
        {
          user_id: verifiedState.userId,
          site_id: verifiedState.siteId,
          provider: "pinterest",
          status: "connected",
          account_label: isSandbox ? `@${username} (Sandbox)` : `@${username}`,
          site_url: `https://www.pinterest.com/${username}`,
          encrypted_credentials: enc,
          metadata: { username, isSandbox, apiBaseUrl: apiBase, boards },
          last_synced_at: nowIso,
        },
        { onConflict: "user_id,site_id,provider" },
      );

      return redirectSocial(
        origin,
        verifiedState.returnTo,
        "pinterest",
        "connected",
        isSandbox ? `@${username} (Sandbox)` : `@${username}`,
      );
    } catch {
      return redirectSocial(origin, verifiedState.returnTo, "pinterest", "error", "pinterest_exchange_error");
    }
  }

  return redirectSocial(origin, verifiedState.returnTo, provider, "error", "unsupported_provider");
}
