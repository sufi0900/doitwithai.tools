import "server-only";

import {
  decryptIntegrationJson,
  encryptIntegrationJson,
  readRuntimeEnv,
} from "@/lib/studio/integrations/crypto-state.server";
import {
  getPinterestOAuthConfig,
  getYouTubeOAuthConfig,
  type BlueskyStoredCreds,
  type FacebookStoredCreds,
  type InstagramStoredCreds,
  type LinkedInStoredCreds,
  type PinterestStoredCreds,
  type ThreadsStoredCreds,
  type TikTokStoredCreds,
  type YouTubeStoredCreds,
} from "@/lib/studio/integrations/social-providers.server";
import {
  assertSafePublicUrl,
  safePublicFetch,
} from "@/lib/studio/security-guard.server";
import {
  checkProviderCircuitBreaker,
  recordProviderFailure,
  recordProviderSuccess,
} from "./entitlements.server";
import type {
  GrowthMetricsMap,
  SnapshotSource,
  SocialPlatformId,
  VerificationTier,
} from "./types";

export interface ConnectorSyncOutcome {
  ok: boolean;
  platformId: SocialPlatformId;
  metricsPatch: GrowthMetricsMap;
  verificationTier: VerificationTier;
  ownershipVerified: boolean;
  source: SnapshotSource;
  resolvedHandle?: string;
  resolvedProfileUrl?: string;
  needsReconnect?: boolean;
  circuitOpen?: boolean;
  retryAfterSec?: number;
  updatedEncryptedCredentials?: string;
  detail: string;
}

export interface StudioIntegrationRowForSync {
  id: string;
  provider: string;
  status: string;
  account_label: string | null;
  site_url: string | null;
  encrypted_credentials: string;
}

import { parseRssFeedStats } from "./rss";
export { parseRssFeedStats };

function cleanHandle(raw: string): string {
  return (raw || "").trim().replace(/^@+/, "");
}

/**
 * Generates an ephemeral, non-secret bio/about ownership challenge token.
 */
export function generateChallengeToken(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i]!.toString(16).padStart(2, "0");
  }
  return `diwai-v1-${hex}`;
}

/**
 * Live Public Bluesky ATProto API (no OAuth required, zero rate-limit friction).
 */
export async function fetchBlueskyPublicStats(
  rawHandle: string,
  challengeToken?: string,
): Promise<{
  ok: boolean;
  handle: string;
  displayName: string;
  followers: number;
  posts: number;
  bioContainsToken: boolean;
  detail: string;
}> {
  const actor = cleanHandle(rawHandle);
  if (!actor || !actor.includes(".")) {
    return {
      ok: false,
      handle: actor,
      displayName: actor,
      followers: 0,
      posts: 0,
      bioContainsToken: false,
      detail: "Enter a full Bluesky handle (e.g. yourname.bsky.social).",
    };
  }

  const url = `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(actor)}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) {
    if (res.status === 429 || res.status >= 500) {
      await recordProviderFailure("bluesky");
    }
    return {
      ok: false,
      handle: actor,
      displayName: actor,
      followers: 0,
      posts: 0,
      bioContainsToken: false,
      detail: `Bluesky API returned HTTP ${res.status}.`,
    };
  }

  await recordProviderSuccess("bluesky");
  const json = (await res.json()) as {
    handle?: string;
    displayName?: string;
    description?: string;
    followersCount?: number;
    postsCount?: number;
  };
  const bio = String(json.description || "");
  const bioContainsToken = Boolean(
    challengeToken && challengeToken.length >= 8 && bio.includes(challengeToken),
  );

  return {
    ok: true,
    handle: json.handle || actor,
    displayName: json.displayName || json.handle || actor,
    followers: Math.max(0, Number(json.followersCount ?? 0) || 0),
    posts: Math.max(0, Number(json.postsCount ?? 0) || 0),
    bioContainsToken,
    detail: `Live ATProto sync complete (${Number(json.followersCount ?? 0).toLocaleString("en-US")} followers, ${Number(json.postsCount ?? 0).toLocaleString("en-US")} posts).`,
  };
}

/**
 * Live Public Hacker News Firebase API (official public JSON endpoint).
 */
export async function fetchHackerNewsPublicStats(
  rawHandle: string,
  challengeToken?: string,
): Promise<{
  ok: boolean;
  handle: string;
  karma: number;
  submissions: number;
  bioContainsToken: boolean;
  detail: string;
}> {
  const user = cleanHandle(rawHandle);
  if (!user || !/^[a-zA-Z0-9_-]{2,32}$/.test(user)) {
    return {
      ok: false,
      handle: user,
      karma: 0,
      submissions: 0,
      bioContainsToken: false,
      detail: "Enter a valid Hacker News username.",
    };
  }

  const res = await fetch(
    `https://hacker-news.firebaseio.com/v0/user/${encodeURIComponent(user)}.json`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    },
  );
  if (!res.ok) {
    if (res.status === 429 || res.status >= 500) {
      await recordProviderFailure("hackernews");
    }
    return {
      ok: false,
      handle: user,
      karma: 0,
      submissions: 0,
      bioContainsToken: false,
      detail: `Hacker News API returned HTTP ${res.status}.`,
    };
  }

  await recordProviderSuccess("hackernews");
  const json = (await res.json()) as {
    id?: string;
    karma?: number;
    about?: string;
    submitted?: number[];
  } | null;

  if (!json || !json.id) {
    return {
      ok: false,
      handle: user,
      karma: 0,
      submissions: 0,
      bioContainsToken: false,
      detail: `Hacker News user "${user}" was not found.`,
    };
  }

  const about = String(json.about || "");
  const bioContainsToken = Boolean(
    challengeToken && challengeToken.length >= 8 && about.includes(challengeToken),
  );
  const karma = Math.max(0, Number(json.karma ?? 0) || 0);
  const submissions = Array.isArray(json.submitted) ? json.submitted.length : 0;

  return {
    ok: true,
    handle: json.id,
    karma,
    submissions,
    bioContainsToken,
    detail: `Live Hacker News Firebase sync complete (${karma.toLocaleString("en-US")} karma, ${submissions.toLocaleString("en-US")} submissions).`,
  };
}

/**
 * Public YouTube Channel Stats via server YOUTUBE_API_KEY (used only for public "Verify Live Now"
 * without ever exposing API keys or OAuth tokens).
 */
export async function fetchYouTubePublicStatsByHandleOrId(
  rawHandleOrUrl: string,
): Promise<{
  ok: boolean;
  subscribers: number;
  views: number;
  videos: number;
  channelTitle: string;
  detail: string;
}> {
  const apiKey = readRuntimeEnv(["YOUTUBE_API_KEY", "GOOGLE_API_KEY"]);
  if (!apiKey) {
    return {
      ok: false,
      subscribers: 0,
      views: 0,
      videos: 0,
      channelTitle: "",
      detail: "Public YouTube API key is not configured; verified via owner OAuth sync.",
    };
  }

  const cleaned = (rawHandleOrUrl || "").trim();
  const channelIdMatch = /\/channel\/(UC[a-zA-Z0-9_-]{18,32})/i.exec(cleaned);
  const queryParam = channelIdMatch?.[1]
    ? `id=${encodeURIComponent(channelIdMatch[1])}`
    : `forHandle=${encodeURIComponent(cleanHandle(cleaned.replace(/^https?:\/\/(www\.)?youtube\.com\/@/i, "")))}`;

  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&${queryParam}&key=${encodeURIComponent(apiKey)}`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
    },
  );
  if (!res.ok) {
    if (res.status === 429 || res.status >= 500) {
      await recordProviderFailure("youtube");
    }
    return {
      ok: false,
      subscribers: 0,
      views: 0,
      videos: 0,
      channelTitle: "",
      detail: `YouTube Data API returned HTTP ${res.status}.`,
    };
  }
  await recordProviderSuccess("youtube");
  const data = (await res.json()) as {
    items?: Array<{
      snippet?: { title?: string };
      statistics?: {
        subscriberCount?: string;
        viewCount?: string;
        videoCount?: string;
      };
    }>;
  };
  const ch = data.items?.[0];
  if (!ch?.statistics) {
    return {
      ok: false,
      subscribers: 0,
      views: 0,
      videos: 0,
      channelTitle: "",
      detail: "YouTube channel was not found.",
    };
  }
  return {
    ok: true,
    subscribers: Math.max(0, Number(ch.statistics.subscriberCount ?? 0) || 0),
    views: Math.max(0, Number(ch.statistics.viewCount ?? 0) || 0),
    videos: Math.max(0, Number(ch.statistics.videoCount ?? 0) || 0),
    channelTitle: ch.snippet?.title || "",
    detail: "Live YouTube Data API v3 verification succeeded.",
  };
}

/**
 * Refreshes a Google YouTube OAuth access token if expiring soon.
 */
async function ensureFreshYouTubeToken(
  requestUrl: string,
  creds: YouTubeStoredCreds,
): Promise<{ accessToken: string; updatedCreds: YouTubeStoredCreds | null }> {
  if (creds.accessToken && creds.expiresAt && creds.expiresAt > Date.now() + 120_000) {
    return { accessToken: creds.accessToken, updatedCreds: null };
  }
  if (!creds.refreshToken) {
    if (creds.accessToken) return { accessToken: creds.accessToken, updatedCreds: null };
    throw new Error("RECONNECT_REQUIRED");
  }

  const { clientId, clientSecret } = getYouTubeOAuthConfig(requestUrl);
  if (!clientId || !clientSecret) {
    throw new Error("YouTube OAuth is not configured on the server.");
  }

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: creds.refreshToken,
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const refreshed = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!res.ok || !refreshed.access_token) {
    throw new Error("RECONNECT_REQUIRED");
  }

  const updated: YouTubeStoredCreds = {
    ...creds,
    accessToken: refreshed.access_token,
    expiresAt: Date.now() + (refreshed.expires_in ?? 3500) * 1000,
  };
  return { accessToken: refreshed.access_token, updatedCreds: updated };
}

/**
 * Hardened Single-Channel Live Sync Dispatcher.
 * Reuses existing Studio OAuth credentials whenever linked (zero duplicate logins),
 * enforces circuit breakers + 8s timeouts + SSRF guards, and NEVER scrapes blocked sites.
 */
export async function syncPlatformAccountLive(params: {
  requestUrl: string;
  platformId: SocialPlatformId;
  accountHandle: string;
  profileUrl: string;
  feedUrl: string;
  challengeToken: string;
  existingOwnershipVerified: boolean;
  existingHasProof: boolean;
  studioIntegration?: StudioIntegrationRowForSync | null;
}): Promise<ConnectorSyncOutcome> {
  const cb = await checkProviderCircuitBreaker(params.platformId);
  if (cb.open) {
    return {
      ok: false,
      platformId: params.platformId,
      metricsPatch: {},
      verificationTier: params.existingOwnershipVerified
        ? "identity_proof_audited"
        : "self_reported",
      ownershipVerified: params.existingOwnershipVerified,
      source: "manual",
      circuitOpen: true,
      retryAfterSec: cb.retryAfterSec,
      detail: `Upstream ${params.platformId} API is temporarily cooling down after errors. Showing your last verified snapshot (retry in ${Math.ceil((cb.retryAfterSec || 60) / 60)}m).`,
    };
  }

  // 1. BLUESKY (Public ATProto API + Studio Integration OR Bio Challenge Token)
  if (params.platformId === "bluesky") {
    let targetHandle = cleanHandle(params.accountHandle);
    let oauthVerified = false;
    if (params.studioIntegration?.encrypted_credentials) {
      try {
        const creds = await decryptIntegrationJson<BlueskyStoredCreds>(
          params.studioIntegration.encrypted_credentials,
        );
        if (creds.handle) {
          targetHandle = cleanHandle(creds.handle);
          oauthVerified = true;
        }
      } catch {
        /* fallback to manual handle */
      }
    }

    const bsky = await fetchBlueskyPublicStats(targetHandle, params.challengeToken);
    if (!bsky.ok) {
      return {
        ok: false,
        platformId: "bluesky",
        metricsPatch: {},
        verificationTier: params.existingOwnershipVerified ? "api_verified" : "self_reported",
        ownershipVerified: params.existingOwnershipVerified,
        source: "public_api",
        detail: bsky.detail,
      };
    }

    const ownershipVerified =
      oauthVerified || bsky.bioContainsToken || params.existingOwnershipVerified;
    return {
      ok: true,
      platformId: "bluesky",
      metricsPatch: {
        followers: bsky.followers,
        posts_total: bsky.posts,
      },
      verificationTier: ownershipVerified ? "api_verified" : "ownership_feed_verified",
      ownershipVerified,
      source: oauthVerified ? "oauth_api" : "public_api",
      resolvedHandle: bsky.handle,
      resolvedProfileUrl: `https://bsky.app/profile/${bsky.handle}`,
      detail: ownershipVerified
        ? bsky.detail
        : `${bsky.detail} Add token "${params.challengeToken}" to your Bluesky bio or connect Bluesky in Studio Integrations to lock Tier 1 API Verified.`,
    };
  }

  // 2. HACKER NEWS (Public Firebase API + Bio Challenge Token)
  if (params.platformId === "hackernews") {
    const hn = await fetchHackerNewsPublicStats(
      params.accountHandle,
      params.challengeToken,
    );
    if (!hn.ok) {
      return {
        ok: false,
        platformId: "hackernews",
        metricsPatch: {},
        verificationTier: params.existingOwnershipVerified ? "api_verified" : "self_reported",
        ownershipVerified: params.existingOwnershipVerified,
        source: "public_api",
        detail: hn.detail,
      };
    }
    const ownershipVerified = hn.bioContainsToken || params.existingOwnershipVerified;
    return {
      ok: true,
      platformId: "hackernews",
      metricsPatch: {
        karma: hn.karma,
        submissions_total: hn.submissions,
      },
      verificationTier: ownershipVerified ? "api_verified" : "ownership_feed_verified",
      ownershipVerified,
      source: "public_api",
      resolvedHandle: hn.handle,
      resolvedProfileUrl: `https://news.ycombinator.com/user?id=${encodeURIComponent(hn.handle)}`,
      detail: ownershipVerified
        ? hn.detail
        : `${hn.detail} Place "${params.challengeToken}" in your HN About field to lock Tier 1 API Verified.`,
    };
  }

  // 3. YOUTUBE (Existing Studio OAuth `youtube.readonly` -> channels?part=statistics&mine=true)
  if (params.platformId === "youtube") {
    if (!params.studioIntegration?.encrypted_credentials) {
      return {
        ok: false,
        platformId: "youtube",
        metricsPatch: {},
        verificationTier: params.existingHasProof ? "identity_proof_audited" : "self_reported",
        ownershipVerified: params.existingOwnershipVerified,
        source: "oauth_api",
        detail:
          "Connect YouTube in Studio → Integrations to unlock 1-click live API Verified syncing (Subscribers, Views & Video Count).",
      };
    }

    try {
      const creds = await decryptIntegrationJson<YouTubeStoredCreds>(
        params.studioIntegration.encrypted_credentials,
      );
      const refreshed = await ensureFreshYouTubeToken(params.requestUrl, creds);
      const res = await fetch(
        "https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&mine=true",
        {
          headers: {
            Authorization: `Bearer ${refreshed.accessToken}`,
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(8_000),
        },
      );
      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          platformId: "youtube",
          metricsPatch: {},
          verificationTier: "api_verified",
          ownershipVerified: true,
          source: "oauth_api",
          needsReconnect: true,
          detail: "YouTube OAuth session expired. Reconnect YouTube in Studio → Integrations.",
        };
      }
      if (!res.ok) {
        if (res.status === 429 || res.status >= 500) await recordProviderFailure("youtube");
        return {
          ok: false,
          platformId: "youtube",
          metricsPatch: {},
          verificationTier: "api_verified",
          ownershipVerified: true,
          source: "oauth_api",
          detail: `YouTube Data API returned HTTP ${res.status}.`,
        };
      }

      await recordProviderSuccess("youtube");
      const json = (await res.json()) as {
        items?: Array<{
          id?: string;
          snippet?: { title?: string; customUrl?: string };
          statistics?: {
            subscriberCount?: string;
            viewCount?: string;
            videoCount?: string;
          };
        }>;
      };
      const ch = json.items?.[0];
      if (!ch?.statistics) {
        return {
          ok: false,
          platformId: "youtube",
          metricsPatch: {},
          verificationTier: "api_verified",
          ownershipVerified: true,
          source: "oauth_api",
          detail: "No YouTube channel found on the connected Google account.",
        };
      }

      const subscribers = Math.max(0, Number(ch.statistics.subscriberCount ?? 0) || 0);
      const channelViews = Math.max(0, Number(ch.statistics.viewCount ?? 0) || 0);
      const videosTotal = Math.max(0, Number(ch.statistics.videoCount ?? 0) || 0);
      const updatedEncrypted = refreshed.updatedCreds
        ? await encryptIntegrationJson(refreshed.updatedCreds)
        : undefined;

      return {
        ok: true,
        platformId: "youtube",
        metricsPatch: {
          subscribers,
          channel_views: channelViews,
          videos_total: videosTotal,
        },
        verificationTier: "api_verified",
        ownershipVerified: true,
        source: "oauth_api",
        resolvedHandle: ch.snippet?.customUrl?.replace(/^@/, "") || params.accountHandle,
        resolvedProfileUrl: ch.id
          ? `https://www.youtube.com/channel/${ch.id}`
          : params.profileUrl,
        updatedEncryptedCredentials: updatedEncrypted,
        detail: `Live YouTube API sync complete (${subscribers.toLocaleString("en-US")} subscribers, ${channelViews.toLocaleString("en-US")} views, ${videosTotal} videos).`,
      };
    } catch (err) {
      const reconnect = err instanceof Error && err.message === "RECONNECT_REQUIRED";
      return {
        ok: false,
        platformId: "youtube",
        metricsPatch: {},
        verificationTier: "api_verified",
        ownershipVerified: true,
        source: "oauth_api",
        needsReconnect: reconnect,
        detail: reconnect
          ? "YouTube OAuth session expired. Reconnect YouTube in Studio → Integrations."
          : "Could not reach YouTube Data API right now.",
      };
    }
  }

  // 4. INSTAGRAM BUSINESS (Existing Studio Meta OAuth)
  if (params.platformId === "instagram") {
    if (!params.studioIntegration?.encrypted_credentials) {
      return {
        ok: false,
        platformId: "instagram",
        metricsPatch: {},
        verificationTier: params.existingHasProof ? "identity_proof_audited" : "self_reported",
        ownershipVerified: params.existingOwnershipVerified,
        source: "oauth_api",
        detail: "Connect Instagram Business in Studio → Integrations to sync Followers & Posts live.",
      };
    }
    try {
      const creds = await decryptIntegrationJson<InstagramStoredCreds>(
        params.studioIntegration.encrypted_credentials,
      );
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(creds.igUserId)}?fields=followers_count,media_count,username&access_token=${encodeURIComponent(creds.accessToken)}`,
        { signal: AbortSignal.timeout(8_000) },
      );
      if (res.status === 401 || res.status === 400) {
        return {
          ok: false,
          platformId: "instagram",
          metricsPatch: {},
          verificationTier: "api_verified",
          ownershipVerified: true,
          source: "oauth_api",
          needsReconnect: true,
          detail: "Instagram Meta token expired or revoked. Reconnect in Studio → Integrations.",
        };
      }
      if (!res.ok) {
        if (res.status === 429 || res.status >= 500) await recordProviderFailure("instagram");
        return {
          ok: false,
          platformId: "instagram",
          metricsPatch: {},
          verificationTier: "api_verified",
          ownershipVerified: true,
          source: "oauth_api",
          detail: `Instagram Graph API returned HTTP ${res.status}.`,
        };
      }
      await recordProviderSuccess("instagram");
      const json = (await res.json()) as {
        followers_count?: number;
        media_count?: number;
        username?: string;
      };
      const followers = Math.max(0, Number(json.followers_count ?? 0) || 0);
      const mediaCount = Math.max(0, Number(json.media_count ?? 0) || 0);
      return {
        ok: true,
        platformId: "instagram",
        metricsPatch: {
          followers,
          media_count: mediaCount,
        },
        verificationTier: "api_verified",
        ownershipVerified: true,
        source: "oauth_api",
        resolvedHandle: json.username || creds.username || params.accountHandle,
        resolvedProfileUrl: json.username
          ? `https://www.instagram.com/${json.username}`
          : params.profileUrl,
        detail: `Live Instagram Graph API sync complete (${followers.toLocaleString("en-US")} followers, ${mediaCount} posts).`,
      };
    } catch {
      return {
        ok: false,
        platformId: "instagram",
        metricsPatch: {},
        verificationTier: "api_verified",
        ownershipVerified: true,
        source: "oauth_api",
        detail: "Could not reach Instagram Graph API right now.",
      };
    }
  }

  // 5. FACEBOOK PAGE (Existing Studio Meta OAuth)
  if (params.platformId === "facebook") {
    if (!params.studioIntegration?.encrypted_credentials) {
      return {
        ok: false,
        platformId: "facebook",
        metricsPatch: {},
        verificationTier: params.existingHasProof ? "identity_proof_audited" : "self_reported",
        ownershipVerified: params.existingOwnershipVerified,
        source: "oauth_api",
        detail: "Connect your Facebook Page in Studio → Integrations to sync Page Followers live.",
      };
    }
    try {
      const creds = await decryptIntegrationJson<FacebookStoredCreds>(
        params.studioIntegration.encrypted_credentials,
      );
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(creds.pageId)}?fields=followers_count,fan_count,name&access_token=${encodeURIComponent(creds.pageAccessToken)}`,
        { signal: AbortSignal.timeout(8_000) },
      );
      if (res.status === 401 || res.status === 400) {
        return {
          ok: false,
          platformId: "facebook",
          metricsPatch: {},
          verificationTier: "api_verified",
          ownershipVerified: true,
          source: "oauth_api",
          needsReconnect: true,
          detail: "Facebook Page token expired. Reconnect Meta in Studio → Integrations.",
        };
      }
      if (!res.ok) {
        if (res.status === 429 || res.status >= 500) await recordProviderFailure("facebook");
        return {
          ok: false,
          platformId: "facebook",
          metricsPatch: {},
          verificationTier: "api_verified",
          ownershipVerified: true,
          source: "oauth_api",
          detail: `Facebook Graph API returned HTTP ${res.status}.`,
        };
      }
      await recordProviderSuccess("facebook");
      const json = (await res.json()) as {
        followers_count?: number;
        fan_count?: number;
        name?: string;
      };
      const followers = Math.max(
        0,
        Number(json.followers_count ?? json.fan_count ?? 0) || 0,
      );
      return {
        ok: true,
        platformId: "facebook",
        metricsPatch: { followers },
        verificationTier: "api_verified",
        ownershipVerified: true,
        source: "oauth_api",
        resolvedHandle: json.name || creds.pageName || params.accountHandle,
        detail: `Live Facebook Page Graph API sync complete (${followers.toLocaleString("en-US")} page followers).`,
      };
    } catch {
      return {
        ok: false,
        platformId: "facebook",
        metricsPatch: {},
        verificationTier: "api_verified",
        ownershipVerified: true,
        source: "oauth_api",
        detail: "Could not reach Facebook Graph API right now.",
      };
    }
  }

  // 6. PINTEREST (Existing Studio Pinterest v5 OAuth)
  if (params.platformId === "pinterest") {
    if (!params.studioIntegration?.encrypted_credentials) {
      return {
        ok: false,
        platformId: "pinterest",
        metricsPatch: {},
        verificationTier: params.existingHasProof ? "identity_proof_audited" : "self_reported",
        ownershipVerified: params.existingOwnershipVerified,
        source: "oauth_api",
        detail: "Connect Pinterest in Studio → Integrations to sync Followers, Pins & Monthly Views live.",
      };
    }
    try {
      const creds = await decryptIntegrationJson<PinterestStoredCreds>(
        params.studioIntegration.encrypted_credentials,
      );
      const { apiBase } = getPinterestOAuthConfig(params.requestUrl);
      const base = (creds.apiBaseUrl || apiBase).replace(/\/+$/, "");
      const res = await fetch(`${base}/user_account`, {
        headers: {
          Authorization: `Bearer ${creds.accessToken}`,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8_000),
      });
      if (res.status === 401) {
        return {
          ok: false,
          platformId: "pinterest",
          metricsPatch: {},
          verificationTier: "api_verified",
          ownershipVerified: true,
          source: "oauth_api",
          needsReconnect: true,
          detail: "Pinterest OAuth token expired. Reconnect in Studio → Integrations.",
        };
      }
      if (!res.ok) {
        if (res.status === 429 || res.status >= 500) await recordProviderFailure("pinterest");
        return {
          ok: false,
          platformId: "pinterest",
          metricsPatch: {},
          verificationTier: "api_verified",
          ownershipVerified: true,
          source: "oauth_api",
          detail: `Pinterest API returned HTTP ${res.status}.`,
        };
      }
      await recordProviderSuccess("pinterest");
      const json = (await res.json()) as {
        username?: string;
        follower_count?: number;
        pin_count?: number;
        monthly_views?: number;
      };
      const patch: GrowthMetricsMap = {
        followers: Math.max(0, Number(json.follower_count ?? 0) || 0),
        pins_total: Math.max(0, Number(json.pin_count ?? 0) || 0),
      };
      if (typeof json.monthly_views === "number" && json.monthly_views >= 0) {
        patch.monthly_views = json.monthly_views;
      }
      return {
        ok: true,
        platformId: "pinterest",
        metricsPatch: patch,
        verificationTier: "api_verified",
        ownershipVerified: true,
        source: "oauth_api",
        resolvedHandle: json.username || creds.username || params.accountHandle,
        detail: `Live Pinterest API v5 sync complete (${patch.followers.toLocaleString("en-US")} followers, ${patch.pins_total} pins).`,
      };
    } catch {
      return {
        ok: false,
        platformId: "pinterest",
        metricsPatch: {},
        verificationTier: "api_verified",
        ownershipVerified: true,
        source: "oauth_api",
        detail: "Could not reach Pinterest API right now.",
      };
    }
  }

  // 7. THREADS / LINKEDIN / TIKTOK (OAuth Verified Identity -> Identity + Proof Audited!)
  if (
    params.platformId === "threads" ||
    params.platformId === "linkedin" ||
    params.platformId === "tiktok"
  ) {
    if (params.studioIntegration?.encrypted_credentials) {
      try {
        if (params.platformId === "threads") {
          const creds = await decryptIntegrationJson<ThreadsStoredCreds>(
            params.studioIntegration.encrypted_credentials,
          );
          const res = await fetch(
            `https://graph.threads.net/v1.0/me?fields=id,username&access_token=${encodeURIComponent(creds.accessToken)}`,
            { signal: AbortSignal.timeout(8_000) },
          );
          if (res.status === 401) {
            return {
              ok: false,
              platformId: "threads",
              metricsPatch: {},
              verificationTier: "identity_proof_audited",
              ownershipVerified: true,
              source: "oauth_api",
              needsReconnect: true,
              detail: "Threads OAuth session expired. Reconnect in Studio → Integrations.",
            };
          }
          const json = (await res.json().catch(() => ({}))) as { username?: string };
          return {
            ok: true,
            platformId: "threads",
            metricsPatch: {},
            verificationTier: params.existingHasProof
              ? "identity_proof_audited"
              : "identity_proof_audited",
            ownershipVerified: true,
            source: "oauth_api",
            resolvedHandle: json.username || creds.username || params.accountHandle,
            detail:
              "Threads OAuth identity verified! Log your latest Views/Replies with an analytics proof screenshot to keep your ledger audited.",
          };
        }

        if (params.platformId === "linkedin") {
          const creds = await decryptIntegrationJson<LinkedInStoredCreds>(
            params.studioIntegration.encrypted_credentials,
          );
          return {
            ok: true,
            platformId: "linkedin",
            metricsPatch: {},
            verificationTier: "identity_proof_audited",
            ownershipVerified: Boolean(creds.sub || creds.accessToken),
            source: "oauth_api",
            resolvedHandle: creds.name || params.accountHandle,
            detail:
              "LinkedIn OAuth identity verified! LinkedIn blocks public stat scraping, so attach a proof screenshot or native Creator Analytics numbers to log an audited snapshot.",
          };
        }

        const creds = await decryptIntegrationJson<TikTokStoredCreds>(
          params.studioIntegration.encrypted_credentials,
        );
        return {
          ok: true,
          platformId: "tiktok",
          metricsPatch: {},
          verificationTier: "identity_proof_audited",
          ownershipVerified: Boolean(creds.openId || creds.accessToken),
          source: "oauth_api",
          resolvedHandle: creds.username || params.accountHandle,
          detail:
            "TikTok OAuth identity verified! Attach a TikTok Analytics screenshot when logging follower & view milestones.",
        };
      } catch {
        /* fallback */
      }
    }

    return {
      ok: false,
      platformId: params.platformId,
      metricsPatch: {},
      verificationTier: params.existingOwnershipVerified
        ? "identity_proof_audited"
        : "self_reported",
      ownershipVerified: params.existingOwnershipVerified,
      source: "manual",
      detail: `Connect ${params.platformId} in Studio → Integrations to verify ownership automatically, or log a manual check-in with proof screenshot.`,
    };
  }

  // 8. SUBSTACK & MEDIUM (Official Public RSS/Atom Feed Verification!)
  if (params.platformId === "substack" || params.platformId === "medium") {
    const clean = cleanHandle(params.accountHandle);
    const derivedFeed =
      params.feedUrl.trim() ||
      (params.platformId === "substack"
        ? `https://${encodeURIComponent(clean)}.substack.com/feed`
        : `https://medium.com/feed/@${encodeURIComponent(clean)}`);

    try {
      assertSafePublicUrl(derivedFeed);
    } catch (err) {
      return {
        ok: false,
        platformId: params.platformId,
        metricsPatch: {},
        verificationTier: "self_reported",
        ownershipVerified: params.existingOwnershipVerified,
        source: "rss_feed",
        detail: err instanceof Error ? err.message : "Invalid RSS feed URL.",
      };
    }

    const fetched = await safePublicFetch(derivedFeed, {
      timeoutMs: 8_000,
      maxBytes: 512_000,
      headers: {
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
      },
    });
    if (fetched.status < 200 || fetched.status >= 300 || !fetched.text) {
      if (fetched.status === 429 || fetched.status >= 500) {
        await recordProviderFailure(params.platformId);
      }
      return {
        ok: false,
        platformId: params.platformId,
        metricsPatch: {},
        verificationTier: params.existingOwnershipVerified
          ? "ownership_feed_verified"
          : "self_reported",
        ownershipVerified: params.existingOwnershipVerified,
        source: "rss_feed",
        detail: `Could not fetch official RSS feed (${derivedFeed}, HTTP ${fetched.status || "timeout"}).`,
      };
    }

    await recordProviderSuccess(params.platformId);
    const stats = parseRssFeedStats(fetched.text);
    const tokenFound = Boolean(
      params.challengeToken &&
        params.challengeToken.length >= 8 &&
        stats.channelText.includes(params.challengeToken),
    );
    const ownershipVerified = tokenFound || params.existingOwnershipVerified;
    const outputKey =
      params.platformId === "substack"
        ? "issues_verified_rss"
        : "articles_verified_rss";

    return {
      ok: true,
      platformId: params.platformId,
      metricsPatch: {
        [outputKey]: stats.totalItems,
      },
      verificationTier: "ownership_feed_verified",
      ownershipVerified,
      source: "rss_feed",
      detail: `Verified ${stats.totalItems} published posts via official RSS feed (${stats.itemsLast30d} in last 30d${stats.latestPubDate ? `, latest ${stats.latestPubDate}` : ""}).`,
    };
  }

  // 9. REDDIT / QUORA / X (Never scrape anti-bot sites — verify via proof check-in or website rel=me!)
  return {
    ok: false,
    platformId: params.platformId,
    metricsPatch: {},
    verificationTier: params.existingOwnershipVerified
      ? "identity_proof_audited"
      : "self_reported",
    ownershipVerified: params.existingOwnershipVerified,
    source: "manual",
    detail: `${params.platformId.toUpperCase()} restricts unauthenticated API scraping. Use "Log Verified Check-In" with an analytics proof screenshot to keep your ledger audited.`,
  };
}

/**
 * Checks whether the user's verified public website (`websiteUrl`) contains either
 * their challenge token or a `<a rel="me" href="...profileUrl...">` link back to their social account.
 */
export async function verifyWebsiteRelMeOwnership(params: {
  websiteUrl: string;
  profileUrl: string;
  challengeToken: string;
}): Promise<{ verified: boolean; detail: string }> {
  try {
    assertSafePublicUrl(params.websiteUrl);
  } catch (err) {
    return {
      verified: false,
      detail: err instanceof Error ? err.message : "Invalid website URL.",
    };
  }

  const res = await safePublicFetch(params.websiteUrl, {
    timeoutMs: 8_000,
    maxBytes: 300_000,
  });
  if (res.status < 200 || res.status >= 300 || !res.text) {
    return {
      verified: false,
      detail: `Could not reach ${params.websiteUrl} (HTTP ${res.status || "timeout"}).`,
    };
  }

  const html = res.text;
  if (params.challengeToken && html.includes(params.challengeToken)) {
    return {
      verified: true,
      detail: `Ownership verified via challenge token on ${params.websiteUrl}.`,
    };
  }

  const normalizedProfile = params.profileUrl
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, "")
    .replace(/\/+$/, "");

  if (normalizedProfile && html.toLowerCase().includes(normalizedProfile)) {
    return {
      verified: true,
      detail: `Ownership verified via bidirectional link to ${normalizedProfile} on ${params.websiteUrl}.`,
    };
  }

  return {
    verified: false,
    detail: `Add either "${params.challengeToken}" or a link to ${params.profileUrl} on ${params.websiteUrl}, then retry.`,
  };
}
