import "server-only";

import {
  readRuntimeEnv,
} from "./crypto-state.server";
import { assertSafePublicUrl } from "@/lib/studio/security-guard.server";

export type SocialOAuthProvider =
  | "meta"
  | "threads"
  | "youtube"
  | "tiktok"
  | "linkedin"
  | "pinterest";
export type SocialPublishProvider =
  | "instagram"
  | "facebook"
  | "threads"
  | "youtube"
  | "tiktok"
  | "bluesky"
  | "linkedin"
  | "pinterest";

export const SOCIAL_OAUTH_PROVIDERS = new Set<string>([
  "meta",
  "threads",
  "youtube",
  "tiktok",
  "linkedin",
  "pinterest",
]);

export const SOCIAL_PUBLISH_PROVIDERS = new Set<string>([
  "instagram",
  "facebook",
  "threads",
  "youtube",
  "tiktok",
  "bluesky",
  "linkedin",
  "pinterest",
]);

export async function fetchBoundedPublicBinary(
  rawUrl: string,
  options: {
    maxBytes: number;
    timeoutMs?: number;
    maxRedirects?: number;
    rejectHtmlOrJson?: boolean;
    label?: string;
  },
): Promise<{ bytes: Uint8Array<ArrayBuffer>; contentType: string; finalUrl: string }> {
  const timeoutMs = Math.min(Math.max(options.timeoutMs ?? 20_000, 3_000), 30_000);
  const maxRedirects = Math.min(options.maxRedirects ?? 4, 6);
  const label = options.label || "media file";

  let currentUrl = assertSafePublicUrl(rawUrl).href;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    for (let hop = 0; hop <= maxRedirects; hop += 1) {
      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
      });

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (!loc || hop === maxRedirects) {
          throw new Error(`Too many redirects while fetching ${label}.`);
        }
        currentUrl = assertSafePublicUrl(new URL(loc, currentUrl).href).href;
        continue;
      }

      if (!res.ok) {
        throw new Error(`Could not fetch ${label} (HTTP ${res.status}).`);
      }

      const contentType = (res.headers.get("content-type") || "").split(";")[0]!.trim().toLowerCase();
      if (
        options.rejectHtmlOrJson &&
        (contentType.includes("text/html") || contentType.includes("application/json"))
      ) {
        throw new Error(
          "That URL points to a webpage instead of a direct media file. Upload the file from your PC or paste a direct file URL.",
        );
      }

      const declaredLen = Number(res.headers.get("content-length") || "0");
      if (Number.isFinite(declaredLen) && declaredLen > options.maxBytes) {
        throw new Error(
          `${label} exceeds the ${(options.maxBytes / (1024 * 1024)).toFixed(0)} MB transfer limit.`,
        );
      }

      const reader = res.body?.getReader();
      if (!reader) {
        const buf = new Uint8Array(await res.arrayBuffer());
        if (buf.byteLength === 0 || buf.byteLength > options.maxBytes) {
          throw new Error(
            `${label} must be between 1 byte and ${(options.maxBytes / (1024 * 1024)).toFixed(0)} MB.`,
          );
        }
        return { bytes: buf, contentType, finalUrl: currentUrl };
      }

      const chunks: Uint8Array[] = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        total += value.byteLength;
        if (total > options.maxBytes) {
          try {
            await reader.cancel();
          } catch {
            /* ignore */
          }
          throw new Error(
            `${label} exceeds the ${(options.maxBytes / (1024 * 1024)).toFixed(0)} MB transfer limit.`,
          );
        }
        chunks.push(value);
      }

      if (total === 0) {
        throw new Error(`${label} returned empty content.`);
      }

      const out = new Uint8Array(new ArrayBuffer(total));
      let offset = 0;
      for (const chunk of chunks) {
        out.set(chunk, offset);
        offset += chunk.byteLength;
      }
      return { bytes: out, contentType, finalUrl: currentUrl };
    }

    throw new Error(`Could not resolve ${label} URL.`);
  } finally {
    clearTimeout(timer);
  }
}

export function getSiteOrigin(requestUrl: string): string {
  const configured = readRuntimeEnv(["NEXT_PUBLIC_SITE_URL", "SITE_URL"]);
  const parsed = new URL(requestUrl);
  return (configured || parsed.origin).replace(/\/+$/, "");
}

export function getSocialCallbackUri(
  requestUrl: string,
  provider: SocialOAuthProvider,
): { origin: string; redirectUri: string } {
  const origin = getSiteOrigin(requestUrl);
  return {
    origin,
    redirectUri: `${origin}/api/studio/integrations/social/${provider}/callback`,
  };
}

export function getMetaOAuthConfig(requestUrl: string) {
  const { origin, redirectUri } = getSocialCallbackUri(requestUrl, "meta");
  return {
    appId: readRuntimeEnv(["META_APP_ID", "FACEBOOK_APP_ID"]),
    appSecret: readRuntimeEnv(["META_APP_SECRET", "FACEBOOK_APP_SECRET"]),
    origin,
    redirectUri,
  };
}

export function getThreadsOAuthConfig(requestUrl: string) {
  const { origin, redirectUri } = getSocialCallbackUri(requestUrl, "threads");
  return {
    appId: readRuntimeEnv(["THREADS_APP_ID"]),
    appSecret: readRuntimeEnv(["THREADS_APP_SECRET"]),
    origin,
    redirectUri,
  };
}

export function getYouTubeOAuthConfig(requestUrl: string) {
  const { origin, redirectUri } = getSocialCallbackUri(requestUrl, "youtube");
  return {
    clientId: readRuntimeEnv([
      "YOUTUBE_CLIENT_ID",
      "GOOGLE_GSC_CLIENT_ID",
      "GOOGLE_OAUTH_CLIENT_ID",
      "GOOGLE_CLIENT_ID",
    ]),
    clientSecret: readRuntimeEnv([
      "YOUTUBE_CLIENT_SECRET",
      "GOOGLE_GSC_CLIENT_SECRET",
      "GOOGLE_OAUTH_CLIENT_SECRET",
      "GOOGLE_CLIENT_SECRET",
    ]),
    origin,
    redirectUri,
  };
}

export function getTikTokOAuthConfig(requestUrl: string) {
  const { origin, redirectUri } = getSocialCallbackUri(requestUrl, "tiktok");
  return {
    clientKey: readRuntimeEnv(["TIKTOK_CLIENT_KEY"]),
    clientSecret: readRuntimeEnv(["TIKTOK_CLIENT_SECRET"]),
    origin,
    redirectUri,
  };
}

export function getLinkedInOAuthConfig(requestUrl: string) {
  const { origin, redirectUri } = getSocialCallbackUri(requestUrl, "linkedin");
  return {
    clientId: readRuntimeEnv(["LINKEDIN_CLIENT_ID"]),
    clientSecret: readRuntimeEnv(["LINKEDIN_CLIENT_SECRET"]),
    origin,
    redirectUri,
  };
}

export function getPinterestApiBase(): string {
  const configured = readRuntimeEnv([
    "PINTEREST_API_BASE",
    "PINTEREST_API_BASE_URL",
  ]);
  return (configured || "https://api-sandbox.pinterest.com/v5").replace(/\/+$/, "");
}

export function getPinterestOAuthConfig(requestUrl: string) {
  const { origin, redirectUri } = getSocialCallbackUri(requestUrl, "pinterest");
  return {
    appId: readRuntimeEnv(["PINTEREST_APP_ID"]),
    appSecret: readRuntimeEnv(["PINTEREST_APP_SECRET"]),
    apiBase: getPinterestApiBase(),
    origin,
    redirectUri,
  };
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]!);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i]!.toString(16).padStart(2, "0");
  }
  return hex;
}

/**
 * Generates PKCE pair for TikTok v2 OAuth (hex-encoded SHA-256 code_challenge).
 */
export async function generateTikTokPkcePair(): Promise<{
  codeVerifier: string;
  codeChallenge: string;
}> {
  const randomBytes = new Uint8Array(48);
  crypto.getRandomValues(randomBytes);
  const codeVerifier = bytesToBase64Url(randomBytes);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(codeVerifier),
  );
  const codeChallenge = bytesToHex(new Uint8Array(digest));
  return { codeVerifier, codeChallenge };
}

// ---------- Stored Credential Types ----------

export interface FacebookStoredCreds {
  pageId: string;
  pageName: string;
  pageAccessToken: string;
}

export interface InstagramStoredCreds {
  igUserId: string;
  username: string;
  accessToken: string;
  pageId?: string;
}

export interface ThreadsStoredCreds {
  threadsUserId: string;
  username: string;
  accessToken: string;
  expiresAt?: number;
}

export interface YouTubeStoredCreds {
  accessToken: string;
  refreshToken: string;
  expiresAt?: number;
  channelId?: string;
  channelTitle?: string;
}

export interface TikTokStoredCreds {
  accessToken: string;
  refreshToken: string;
  expiresAt?: number;
  openId?: string;
  username?: string;
}

export interface BlueskyStoredCreds {
  handle: string;
  appPassword: string;
  service: string;
  did?: string;
}

export interface LinkedInStoredCreds {
  sub: string;
  name?: string;
  accessToken: string;
  expiresAt?: number;
}

export interface PinterestStoredCreds {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  username?: string;
  apiBaseUrl?: string;
  defaultBoardId?: string;
}

// ---------- Bluesky Verification & Publishing (Pure Web Fetch / ATProto) ----------

export async function verifyBlueskyCredentials(params: {
  handle: string;
  appPassword: string;
  service?: string;
}): Promise<{
  did: string;
  handle: string;
  displayName: string;
  service: string;
}> {
  const service = (params.service || "https://bsky.social").replace(/\/+$/, "");
  assertSafePublicUrl(service);
  const identifier = params.handle.trim().replace(/^@/, "");
  const password = params.appPassword.trim();

  const sessionRes = await fetch(
    `${service}/xrpc/com.atproto.server.createSession`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
      signal: AbortSignal.timeout(12_000),
    },
  );
  const sessionJson = (await sessionRes.json().catch(() => ({}))) as {
    did?: string;
    handle?: string;
    accessJwt?: string;
    message?: string;
    error?: string;
  };
  if (!sessionRes.ok || !sessionJson.did || !sessionJson.accessJwt) {
    throw new Error(
      sessionJson.message ||
        sessionJson.error ||
        "Bluesky rejected your handle or App Password.",
    );
  }

  let displayName = sessionJson.handle || identifier;
  try {
    const profRes = await fetch(
      `${service}/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(sessionJson.did)}`,
      {
        headers: { Authorization: `Bearer ${sessionJson.accessJwt}` },
        signal: AbortSignal.timeout(8_000),
      },
    );
    if (profRes.ok) {
      const prof = (await profRes.json()) as { displayName?: string };
      if (prof.displayName?.trim()) displayName = prof.displayName.trim();
    }
  } catch {
    // Non-fatal
  }

  return {
    did: sessionJson.did,
    handle: sessionJson.handle || identifier,
    displayName,
    service,
  };
}

function buildBlueskyFacets(text: string): Array<Record<string, unknown>> {
  const encoder = new TextEncoder();
  const facets: Array<Record<string, unknown>> = [];

  const toByteOffset = (charIdx: number) =>
    encoder.encode(text.slice(0, charIdx)).byteLength;

  // Detect https:// URLs
  const urlRe = /https?:\/\/[^\s)<>]+/gi;
  let m: RegExpExecArray | null;
  while ((m = urlRe.exec(text)) !== null) {
    const raw = m[0].replace(/[.,!?;:]+$/, "");
    const byteStart = toByteOffset(m.index);
    const byteEnd = toByteOffset(m.index + raw.length);
    facets.push({
      index: { byteStart, byteEnd },
      features: [{ $type: "app.bsky.richtext.facet#link", uri: raw }],
    });
  }

  // Detect #hashtags
  const tagRe = /(^|\s)(#[A-Za-z][A-Za-z0-9_]{0,63})/g;
  while ((m = tagRe.exec(text)) !== null) {
    const leading = m[1] || "";
    const tagWithHash = m[2] || "";
    const startChar = m.index + leading.length;
    const byteStart = toByteOffset(startChar);
    const byteEnd = toByteOffset(startChar + tagWithHash.length);
    facets.push({
      index: { byteStart, byteEnd },
      features: [
        {
          $type: "app.bsky.richtext.facet#tag",
          tag: tagWithHash.slice(1),
        },
      ],
    });
  }

  return facets;
}

// ---------- Unified Social Publisher ----------

export interface SocialPublishInput {
  provider: SocialPublishProvider;
  caption: string;
  title?: string;
  linkUrl?: string;
  imageUrl?: string;
  videoUrl?: string;
  tags?: string[];
  privacyStatus?: "public" | "unlisted" | "private";
  topicTag?: string;
  boardId?: string;
  containsSyntheticMedia?: boolean;
  requestUrl: string;
}

export interface SocialPublishResult {
  provider: SocialPublishProvider;
  status: "published" | "sent_to_inbox";
  postId: string;
  permalink?: string;
  mode?: string;
  note?: string;
  updatedCreds?: Record<string, unknown>;
}

async function pollMetaContainer(
  url: string,
  maxAttempts = 12,
  intervalMs = 3500,
): Promise<void> {
  for (let i = 0; i < maxAttempts; i++) {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    const json = (await res.json().catch(() => ({}))) as {
      status_code?: string;
      status?: string;
      error_message?: string;
    };
    const st = (json.status_code || json.status || "").toUpperCase();
    if (st === "FINISHED" || st === "PUBLISHED") return;
    if (st === "ERROR" || st === "EXPIRED") {
      throw new Error(
        json.error_message || `Media processing failed with status: ${st}`,
      );
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
}

export async function publishToSocialChannel(
  credsRaw: Record<string, unknown>,
  input: SocialPublishInput,
): Promise<SocialPublishResult> {
  const caption = input.caption.trim();
  if (!caption) throw new Error("Caption cannot be empty.");

  // 1. FACEBOOK PAGE
  if (input.provider === "facebook") {
    const creds = credsRaw as unknown as FacebookStoredCreds;
    if (!creds.pageId || !creds.pageAccessToken) {
      throw new Error("Facebook Page credentials are incomplete. Please reconnect Meta.");
    }

    if (input.videoUrl) {
      assertSafePublicUrl(input.videoUrl);
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(creds.pageId)}/videos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            file_url: input.videoUrl,
            description: caption,
            ...(input.title ? { title: input.title.slice(0, 250) } : {}),
            access_token: creds.pageAccessToken,
          }).toString(),
          signal: AbortSignal.timeout(25_000),
        },
      );
      const json = (await res.json().catch(() => ({}))) as {
        id?: string;
        error?: { message?: string };
      };
      if (!res.ok || !json.id) {
        throw new Error(json.error?.message || `Facebook video publish failed (HTTP ${res.status}).`);
      }
      return {
        provider: "facebook",
        status: "published",
        postId: json.id,
        permalink: `https://www.facebook.com/${creds.pageId}/videos/${json.id}`,
        mode: "video",
      };
    }

    if (input.imageUrl) {
      assertSafePublicUrl(input.imageUrl);
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(creds.pageId)}/photos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            url: input.imageUrl,
            caption,
            access_token: creds.pageAccessToken,
          }).toString(),
          signal: AbortSignal.timeout(20_000),
        },
      );
      const json = (await res.json().catch(() => ({}))) as {
        id?: string;
        post_id?: string;
        error?: { message?: string };
      };
      if (!res.ok || (!json.post_id && !json.id)) {
        throw new Error(json.error?.message || `Facebook photo publish failed (HTTP ${res.status}).`);
      }
      const postId = json.post_id || json.id!;
      return {
        provider: "facebook",
        status: "published",
        postId,
        permalink: `https://www.facebook.com/${postId}`,
        mode: "photo",
      };
    }

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(creds.pageId)}/feed`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          message: caption,
          ...(input.linkUrl ? { link: input.linkUrl } : {}),
          access_token: creds.pageAccessToken,
        }).toString(),
        signal: AbortSignal.timeout(15_000),
      },
    );
    const json = (await res.json().catch(() => ({}))) as {
      id?: string;
      error?: { message?: string };
    };
    if (!res.ok || !json.id) {
      throw new Error(json.error?.message || `Facebook post failed (HTTP ${res.status}).`);
    }
    return {
      provider: "facebook",
      status: "published",
      postId: json.id,
      permalink: `https://www.facebook.com/${json.id}`,
      mode: "feed",
    };
  }

  // 2. INSTAGRAM BUSINESS
  if (input.provider === "instagram") {
    const creds = credsRaw as unknown as InstagramStoredCreds;
    if (!creds.igUserId || !creds.accessToken) {
      throw new Error("Instagram credentials are incomplete. Please reconnect Meta.");
    }
    if (!input.imageUrl && !input.videoUrl) {
      throw new Error("Instagram requires an image or video URL (text-only posts are not supported).");
    }

    const params = new URLSearchParams({
      caption,
      access_token: creds.accessToken,
    });
    const isVideo = Boolean(input.videoUrl);
    if (isVideo) {
      assertSafePublicUrl(input.videoUrl!);
      params.set("media_type", "REELS");
      params.set("video_url", input.videoUrl!);
      params.set("share_to_feed", "true");
    } else {
      assertSafePublicUrl(input.imageUrl!);
      params.set("image_url", input.imageUrl!);
    }

    const createRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(creds.igUserId)}/media`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
        signal: AbortSignal.timeout(20_000),
      },
    );
    const createJson = (await createRes.json().catch(() => ({}))) as {
      id?: string;
      error?: { message?: string };
    };
    if (!createRes.ok || !createJson.id) {
      throw new Error(createJson.error?.message || `Instagram container creation failed (HTTP ${createRes.status}).`);
    }

    // Meta fetches BOTH photos and Reels asynchronously — always wait for FINISHED
    await pollMetaContainer(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(createJson.id)}?fields=status_code,status&access_token=${encodeURIComponent(creds.accessToken)}`,
      isVideo ? 14 : 10,
      isVideo ? 4000 : 2000,
    );

    let pubJson: { id?: string; error?: { message?: string; code?: number } } = {};
    let pubResOk = false;
    let pubStatus = 0;
    for (let attempt = 1; attempt <= 3; attempt++) {
      const pubRes = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(creds.igUserId)}/media_publish`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            creation_id: createJson.id,
            access_token: creds.accessToken,
          }).toString(),
          signal: AbortSignal.timeout(20_000),
        },
      );
      pubResOk = pubRes.ok;
      pubStatus = pubRes.status;
      pubJson = (await pubRes.json().catch(() => ({}))) as {
        id?: string;
        error?: { message?: string; code?: number };
      };
      if (pubResOk && pubJson.id) break;
      const msg = (pubJson.error?.message || "").toLowerCase();
      if (
        attempt < 3 &&
        (msg.includes("media id is not available") ||
          msg.includes("not ready") ||
          pubJson.error?.code === 9007)
      ) {
        await new Promise((r) => setTimeout(r, 2500));
        continue;
      }
      break;
    }
    if (!pubResOk || !pubJson.id) {
      throw new Error(pubJson.error?.message || `Instagram publish failed (HTTP ${pubStatus}).`);
    }

    let permalink: string | undefined;
    try {
      const linkRes = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(pubJson.id)}?fields=permalink&access_token=${encodeURIComponent(creds.accessToken)}`,
        { signal: AbortSignal.timeout(8_000) },
      );
      if (linkRes.ok) {
        const linkJson = (await linkRes.json()) as { permalink?: string };
        permalink = linkJson.permalink;
      }
    } catch {
      // Non-fatal
    }

    return {
      provider: "instagram",
      status: "published",
      postId: pubJson.id,
      permalink,
      mode: isVideo ? "reel" : "photo",
    };
  }

  // 3. THREADS
  if (input.provider === "threads") {
    const creds = credsRaw as unknown as ThreadsStoredCreds;
    if (!creds.threadsUserId || !creds.accessToken) {
      throw new Error("Threads credentials are incomplete. Please reconnect Threads.");
    }
    if (caption.length > 500) {
      throw new Error(`Threads captions cannot exceed 500 characters (yours is ${caption.length}).`);
    }

    const params = new URLSearchParams({
      text: caption,
      access_token: creds.accessToken,
    });
    if (input.topicTag?.trim()) {
      params.set("topic_tag", input.topicTag.trim().slice(0, 50));
    }

    let mode = "text";
    if (input.videoUrl) {
      assertSafePublicUrl(input.videoUrl);
      params.set("media_type", "VIDEO");
      params.set("video_url", input.videoUrl);
      mode = "video";
    } else if (input.imageUrl) {
      assertSafePublicUrl(input.imageUrl);
      params.set("media_type", "IMAGE");
      params.set("image_url", input.imageUrl);
      mode = "image";
    } else {
      params.set("media_type", "TEXT");
    }

    const createRes = await fetch(
      `https://graph.threads.net/v1.0/${encodeURIComponent(creds.threadsUserId)}/threads`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
        signal: AbortSignal.timeout(20_000),
      },
    );
    const createJson = (await createRes.json().catch(() => ({}))) as {
      id?: string;
      error?: { message?: string };
    };
    if (!createRes.ok || !createJson.id) {
      throw new Error(createJson.error?.message || `Threads container creation failed (HTTP ${createRes.status}).`);
    }

    if (mode !== "text") {
      await pollMetaContainer(
        `https://graph.threads.net/v1.0/${encodeURIComponent(createJson.id)}?fields=status,error_message&access_token=${encodeURIComponent(creds.accessToken)}`,
        14,
        4000,
      );
    }

    const pubRes = await fetch(
      `https://graph.threads.net/v1.0/${encodeURIComponent(creds.threadsUserId)}/threads_publish`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          creation_id: createJson.id,
          access_token: creds.accessToken,
        }).toString(),
        signal: AbortSignal.timeout(20_000),
      },
    );
    const pubJson = (await pubRes.json().catch(() => ({}))) as {
      id?: string;
      error?: { message?: string };
    };
    if (!pubRes.ok || !pubJson.id) {
      throw new Error(pubJson.error?.message || `Threads publish failed (HTTP ${pubRes.status}).`);
    }

    let permalink: string | undefined;
    try {
      const linkRes = await fetch(
        `https://graph.threads.net/v1.0/${encodeURIComponent(pubJson.id)}?fields=permalink&access_token=${encodeURIComponent(creds.accessToken)}`,
        { signal: AbortSignal.timeout(8_000) },
      );
      if (linkRes.ok) {
        const linkJson = (await linkRes.json()) as { permalink?: string };
        permalink = linkJson.permalink;
      }
    } catch {
      // Non-fatal
    }

    return {
      provider: "threads",
      status: "published",
      postId: pubJson.id,
      permalink,
      mode,
    };
  }

  // 4. YOUTUBE SHORTS
  if (input.provider === "youtube") {
    const creds = credsRaw as unknown as YouTubeStoredCreds;
    if (!creds.refreshToken && !creds.accessToken) {
      throw new Error("YouTube credentials are incomplete. Please reconnect YouTube.");
    }
    if (!input.videoUrl) {
      throw new Error("YouTube Shorts requires a public MP4 video URL.");
    }
    assertSafePublicUrl(input.videoUrl);

    let accessToken = creds.accessToken;
    let updatedCreds: Record<string, unknown> | undefined;

    if (creds.refreshToken && (!accessToken || !creds.expiresAt || Date.now() >= creds.expiresAt - 120_000)) {
      const { clientId, clientSecret } = getYouTubeOAuthConfig(input.requestUrl);
      if (!clientId || !clientSecret) {
        throw new Error("Server is missing YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET.");
      }
      const tRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: creds.refreshToken,
          grant_type: "refresh_token",
        }).toString(),
        signal: AbortSignal.timeout(12_000),
      });
      const tJson = (await tRes.json().catch(() => ({}))) as {
        access_token?: string;
        expires_in?: number;
        error_description?: string;
      };
      if (!tRes.ok || !tJson.access_token) {
        throw new Error(tJson.error_description || "Failed to refresh YouTube access token.");
      }
      accessToken = tJson.access_token;
      updatedCreds = {
        ...creds,
        accessToken,
        expiresAt: Date.now() + Number(tJson.expires_in || 3600) * 1000,
      };
    }

    const fetchedVideo = await fetchBoundedPublicBinary(input.videoUrl, {
      maxBytes: 35 * 1024 * 1024,
      timeoutMs: 25_000,
      rejectHtmlOrJson: true,
      label: "YouTube video",
    });
    const videoBytes = fetchedVideo.bytes;

    const ytTitle = (input.title?.trim() || caption.split("\n")[0] || "New Short #Shorts").slice(0, 100);
    const initRes = await fetch(
      "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Length": String(videoBytes.byteLength),
          "X-Upload-Content-Type": "video/mp4",
        },
        body: JSON.stringify({
          snippet: {
            title: ytTitle,
            description: caption.slice(0, 5000),
            tags: (input.tags || ["Shorts", "AISEO"]).slice(0, 15),
            categoryId: "28",
          },
          status: {
            privacyStatus: input.privacyStatus || "public",
            selfDeclaredMadeForKids: false,
            ...(typeof input.containsSyntheticMedia === "boolean"
              ? { containsSyntheticMedia: input.containsSyntheticMedia }
              : {}),
          },
        }),
        signal: AbortSignal.timeout(15_000),
      },
    );
    const uploadUrl = initRes.headers.get("location");
    if (!initRes.ok || !uploadUrl) {
      const errText = await initRes.text().catch(() => "");
      throw new Error(`YouTube upload init failed (HTTP ${initRes.status}): ${errText.slice(0, 200)}`);
    }

    const putRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "video/mp4",
        "Content-Length": String(videoBytes.byteLength),
      },
      body: videoBytes as unknown as BodyInit,
      signal: AbortSignal.timeout(45_000),
    });
    const putJson = (await putRes.json().catch(() => ({}))) as {
      id?: string;
      error?: { message?: string };
    };
    if (!putRes.ok || !putJson.id) {
      throw new Error(putJson.error?.message || `YouTube video transfer failed (HTTP ${putRes.status}).`);
    }

    return {
      provider: "youtube",
      status: "published",
      postId: putJson.id,
      permalink: `https://www.youtube.com/shorts/${putJson.id}`,
      mode: input.privacyStatus || "public",
      updatedCreds,
    };
  }

  // 5. TIKTOK (Direct Post with automatic Inbox Draft fallback)
  if (input.provider === "tiktok") {
    const creds = credsRaw as unknown as TikTokStoredCreds;
    if (!creds.accessToken && !creds.refreshToken) {
      throw new Error("TikTok credentials are incomplete. Please reconnect TikTok.");
    }
    if (!input.videoUrl) {
      throw new Error("TikTok publishing requires a public MP4 video URL.");
    }
    assertSafePublicUrl(input.videoUrl);

    let accessToken = creds.accessToken;
    let updatedCreds: Record<string, unknown> | undefined;

    if (creds.refreshToken && (!accessToken || !creds.expiresAt || Date.now() >= creds.expiresAt - 180_000)) {
      const { clientKey, clientSecret } = getTikTokOAuthConfig(input.requestUrl);
      if (!clientKey || !clientSecret) {
        throw new Error("Server is missing TIKTOK_CLIENT_KEY / TIKTOK_CLIENT_SECRET.");
      }
      const rRes = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_key: clientKey,
          client_secret: clientSecret,
          grant_type: "refresh_token",
          refresh_token: creds.refreshToken,
        }).toString(),
        signal: AbortSignal.timeout(12_000),
      });
      const rJson = (await rRes.json().catch(() => ({}))) as {
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
        error_description?: string;
      };
      if (!rRes.ok || !rJson.access_token) {
        throw new Error(rJson.error_description || "Failed to refresh TikTok token.");
      }
      accessToken = rJson.access_token;
      updatedCreds = {
        ...creds,
        accessToken,
        refreshToken: rJson.refresh_token || creds.refreshToken,
        expiresAt: Date.now() + Number(rJson.expires_in || 7200) * 1000,
      };
    }

    const fetchedTtVideo = await fetchBoundedPublicBinary(input.videoUrl, {
      maxBytes: 35 * 1024 * 1024,
      timeoutMs: 25_000,
      rejectHtmlOrJson: true,
      label: "TikTok video",
    });
    const videoBytes = fetchedTtVideo.bytes;

    const sourceInfo = {
      source: "FILE_UPLOAD",
      video_size: videoBytes.byteLength,
      chunk_size: videoBytes.byteLength,
      total_chunk_count: 1,
    };

    const uploadChunk = async (uploadUrl: string) => {
      const up = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "video/mp4",
          "Content-Length": String(videoBytes.byteLength),
          "Content-Range": `bytes 0-${videoBytes.byteLength - 1}/${videoBytes.byteLength}`,
        },
        body: videoBytes,
        signal: AbortSignal.timeout(45_000),
      });
      if (!up.ok && up.status !== 201 && up.status !== 206) {
        throw new Error(`TikTok binary upload failed (HTTP ${up.status}).`);
      }
    };

    // Attempt Direct Post first
    const directRes = await fetch(
      "https://open.tiktokapis.com/v2/post/publish/video/init/",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
        body: JSON.stringify({
          post_info: {
            title: caption.slice(0, 2200),
            privacy_level: "PUBLIC_TO_EVERYONE",
            disable_duet: false,
            disable_stitch: false,
            disable_comment: false,
            is_aigc: Boolean(input.containsSyntheticMedia),
            brand_organic_toggle: true,
          },
          source_info: sourceInfo,
        }),
        signal: AbortSignal.timeout(15_000),
      },
    );
    const directJson = (await directRes.json().catch(() => ({}))) as {
      data?: { publish_id?: string; upload_url?: string };
      error?: { code?: string; message?: string };
    };

    if (directRes.ok && directJson.data?.upload_url && directJson.data?.publish_id) {
      await uploadChunk(directJson.data.upload_url);
      return {
        provider: "tiktok",
        status: "published",
        postId: directJson.data.publish_id,
        mode: "direct_post",
        updatedCreds,
      };
    }

    // Automatic fallback to Inbox Draft for unaudited TikTok apps
    const inboxRes = await fetch(
      "https://open.tiktokapis.com/v2/post/publish/inbox/video/init/",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json; charset=UTF-8",
        },
        body: JSON.stringify({ source_info: sourceInfo }),
        signal: AbortSignal.timeout(15_000),
      },
    );
    const inboxJson = (await inboxRes.json().catch(() => ({}))) as {
      data?: { publish_id?: string; upload_url?: string };
      error?: { code?: string; message?: string };
    };
    if (!inboxRes.ok || !inboxJson.data?.upload_url || !inboxJson.data?.publish_id) {
      throw new Error(
        inboxJson.error?.message ||
          directJson.error?.message ||
          `TikTok upload failed (HTTP ${inboxRes.status}).`,
      );
    }

    await uploadChunk(inboxJson.data.upload_url);
    return {
      provider: "tiktok",
      status: "sent_to_inbox",
      postId: inboxJson.data.publish_id,
      mode: "inbox_draft",
      note: "Uploaded to your TikTok app Inbox as a draft (pre-audit mode). Open TikTok → Inbox to paste caption & tap Post.",
      updatedCreds,
    };
  }

  // 6. BLUESKY (AT Protocol — Zero App Review, Instant Public Demo)
  if (input.provider === "bluesky") {
    const creds = credsRaw as unknown as BlueskyStoredCreds;
    if (!creds.handle || !creds.appPassword) {
      throw new Error("Bluesky credentials are incomplete. Please reconnect Bluesky.");
    }
    if (caption.length > 300) {
      throw new Error(`Bluesky posts cannot exceed 300 characters (yours is ${caption.length}).`);
    }

    const service = (creds.service || "https://bsky.social").replace(/\/+$/, "");
    assertSafePublicUrl(service);

    const sessionRes = await fetch(
      `${service}/xrpc/com.atproto.server.createSession`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: creds.handle,
          password: creds.appPassword,
        }),
        signal: AbortSignal.timeout(12_000),
      },
    );
    const session = (await sessionRes.json().catch(() => ({}))) as {
      did?: string;
      handle?: string;
      accessJwt?: string;
      message?: string;
    };
    if (!sessionRes.ok || !session.did || !session.accessJwt) {
      throw new Error(session.message || "Bluesky session login failed. Reconnect your App Password.");
    }

    const facets = buildBlueskyFacets(caption);
    const record: Record<string, unknown> = {
      $type: "app.bsky.feed.post",
      text: caption,
      ...(facets.length ? { facets } : {}),
      langs: ["en"],
      createdAt: new Date().toISOString(),
    };

    if (input.imageUrl) {
      try {
        const fetchedImg = await fetchBoundedPublicBinary(input.imageUrl, {
          maxBytes: 976_560,
          timeoutMs: 15_000,
          rejectHtmlOrJson: true,
          label: "Bluesky image",
        });
        const imgBytes = fetchedImg.bytes;
        const mime = fetchedImg.contentType || "image/jpeg";
        if (imgBytes.byteLength > 0 && imgBytes.byteLength <= 976_560) {
          const blobRes = await fetch(`${service}/xrpc/com.atproto.repo.uploadBlob`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${session.accessJwt}`,
              "Content-Type": mime,
            },
            body: imgBytes as unknown as BodyInit,
            signal: AbortSignal.timeout(15_000),
          });
          if (blobRes.ok) {
            const blobJson = (await blobRes.json()) as { blob?: unknown };
            if (blobJson.blob) {
              record.embed = {
                $type: "app.bsky.embed.images",
                images: [
                  {
                    alt: (input.title || "Studio visual").slice(0, 300),
                    image: blobJson.blob,
                  },
                ],
              };
            }
          }
        }
      } catch {
        /* fallback cleanly to text post if image exceeds Bluesky's 976 KB blob cap */
      }
    } else if (input.linkUrl) {
      assertSafePublicUrl(input.linkUrl);
      record.embed = {
        $type: "app.bsky.embed.external",
        external: {
          uri: input.linkUrl,
          title: (input.title || input.linkUrl).slice(0, 150),
          description: caption.slice(0, 200),
        },
      };
    }

    const postRes = await fetch(`${service}/xrpc/com.atproto.repo.createRecord`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessJwt}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        repo: session.did,
        collection: "app.bsky.feed.post",
        record,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const postJson = (await postRes.json().catch(() => ({}))) as {
      uri?: string;
      cid?: string;
      message?: string;
    };
    if (!postRes.ok || !postJson.uri) {
      throw new Error(postJson.message || `Bluesky post failed (HTTP ${postRes.status}).`);
    }

    const rkey = postJson.uri.split("/").pop() || "";
    const handle = session.handle || creds.handle;
    return {
      provider: "bluesky",
      status: "published",
      postId: postJson.uri,
      permalink: `https://bsky.app/profile/${handle}/post/${rkey}`,
      mode: record.embed ? "media_or_card" : "text",
    };
  }

  // 7. LINKEDIN (Member UGC Post — Text, Link Card, or Native Image)
  if (input.provider === "linkedin") {
    const creds = credsRaw as unknown as LinkedInStoredCreds;
    if (!creds.sub || !creds.accessToken) {
      throw new Error("LinkedIn credentials are incomplete. Please reconnect LinkedIn.");
    }
    const authorUrn = creds.sub.startsWith("urn:li:")
      ? creds.sub
      : `urn:li:person:${creds.sub}`;

    let shareMediaCategory: "NONE" | "ARTICLE" | "IMAGE" = "NONE";
    let media: Array<Record<string, unknown>> | undefined;

    if (input.imageUrl) {
      const fetchedLiImg = await fetchBoundedPublicBinary(input.imageUrl, {
        maxBytes: 10 * 1024 * 1024,
        timeoutMs: 15_000,
        rejectHtmlOrJson: true,
        label: "LinkedIn image",
      });
      const imgBytes = fetchedLiImg.bytes;
      const imgMime = fetchedLiImg.contentType || "image/png";

      const regRes = await fetch(
        "https://api.linkedin.com/v2/assets?action=registerUpload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${creds.accessToken}`,
            "Content-Type": "application/json",
            "X-Restli-Protocol-Version": "2.0.0",
          },
          body: JSON.stringify({
            registerUploadRequest: {
              recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
              owner: authorUrn,
              serviceRelationships: [
                {
                  relationshipType: "OWNER",
                  identifier: "urn:li:userGeneratedContent",
                },
              ],
            },
          }),
          signal: AbortSignal.timeout(12_000),
        },
      );
      const regJson = (await regRes.json().catch(() => ({}))) as {
        value?: {
          asset?: string;
          uploadMechanism?: {
            "com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"?: {
              uploadUrl?: string;
            };
          };
        };
        message?: string;
      };
      const uploadUrl =
        regJson.value?.uploadMechanism?.[
          "com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"
        ]?.uploadUrl;
      const assetUrn = regJson.value?.asset;
      if (!regRes.ok || !uploadUrl || !assetUrn) {
        throw new Error(regJson.message || `LinkedIn image upload registration failed (HTTP ${regRes.status}).`);
      }

      const upRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${creds.accessToken}`,
          "Content-Type": imgMime,
        },
        body: imgBytes,
        signal: AbortSignal.timeout(20_000),
      });
      if (!upRes.ok) {
        throw new Error(`LinkedIn image transfer failed (HTTP ${upRes.status}).`);
      }

      shareMediaCategory = "IMAGE";
      media = [
        {
          status: "READY",
          media: assetUrn,
          ...(input.title ? { title: { text: input.title.slice(0, 200) } } : {}),
        },
      ];
    } else if (input.linkUrl) {
      assertSafePublicUrl(input.linkUrl);
      shareMediaCategory = "ARTICLE";
      media = [
        {
          status: "READY",
          originalUrl: input.linkUrl,
          ...(input.title ? { title: { text: input.title.slice(0, 200) } } : {}),
        },
      ];
    }

    const postRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        author: authorUrn,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: { text: caption.slice(0, 3000) },
            shareMediaCategory,
            ...(media ? { media } : {}),
          },
        },
        visibility: {
          "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const postJson = (await postRes.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
    };
    const postId = postRes.headers.get("x-restli-id") || postJson.id || "";
    if (!postRes.ok || !postId) {
      throw new Error(postJson.message || `LinkedIn post failed (HTTP ${postRes.status}).`);
    }

    return {
      provider: "linkedin",
      status: "published",
      postId,
      permalink: `https://www.linkedin.com/feed/update/${encodeURIComponent(postId)}`,
      mode: shareMediaCategory.toLowerCase(),
    };
  }

  // 8. PINTEREST (API v5 Pin — Uses PINTEREST_API_BASE, defaulting to Sandbox in Trial mode)
  if (input.provider === "pinterest") {
    const creds = credsRaw as unknown as PinterestStoredCreds;
    if (!creds.accessToken && !creds.refreshToken) {
      throw new Error("Pinterest credentials are incomplete. Please reconnect Pinterest.");
    }
    if (!input.imageUrl) {
      throw new Error("Pinterest requires an image (enable the Studio Infographic attachment or provide an image URL).");
    }
    assertSafePublicUrl(input.imageUrl);

    let accessToken = creds.accessToken;
    let updatedCreds: Record<string, unknown> | undefined;
    const apiBase = getPinterestApiBase();

    if (
      creds.refreshToken &&
      (!accessToken || (creds.expiresAt && Date.now() >= creds.expiresAt - 180_000))
    ) {
      const { appId, appSecret } = getPinterestOAuthConfig(input.requestUrl);
      if (appId && appSecret) {
        const rRes = await fetch(`${apiBase}/oauth/token`, {
          method: "POST",
          headers: {
            Authorization: `Basic ${btoa(`${appId}:${appSecret}`)}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: creds.refreshToken,
          }).toString(),
          signal: AbortSignal.timeout(12_000),
        });
        const rJson = (await rRes.json().catch(() => ({}))) as {
          access_token?: string;
          refresh_token?: string;
          expires_in?: number;
        };
        if (rRes.ok && rJson.access_token) {
          accessToken = rJson.access_token;
          updatedCreds = {
            ...creds,
            accessToken,
            refreshToken: rJson.refresh_token || creds.refreshToken,
            expiresAt: Date.now() + Number(rJson.expires_in || 2_592_000) * 1000,
            apiBaseUrl: apiBase,
          };
        }
      }
    }

    // If stored credentials pointed to a different Pinterest host (e.g. prod -> sandbox),
    // ignore the old board ID and resolve a valid board on the active apiBase.
    const sameHost =
      creds.apiBaseUrl &&
      creds.apiBaseUrl.replace(/\/+$/, "") === apiBase;
    let boardId = input.boardId?.trim() || (sameHost ? creds.defaultBoardId || "" : "");

    if (!boardId) {
      const bRes = await fetch(`${apiBase}/boards?page_size=10`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(10_000),
      });
      const bJson = (await bRes.json().catch(() => ({}))) as {
        items?: Array<{ id?: string; name?: string }>;
      };
      boardId = bJson.items?.[0]?.id || "";
      if (!boardId) {
        const createBoardRes = await fetch(`${apiBase}/boards`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: "Do It With AI Studio",
            description: "Published from Do It With AI Studio",
            privacy: "PUBLIC",
          }),
          signal: AbortSignal.timeout(10_000),
        });
        const cbJson = (await createBoardRes.json().catch(() => ({}))) as { id?: string };
        boardId = cbJson.id || "";
      }
      if (boardId) {
        updatedCreds = {
          ...(updatedCreds || creds),
          apiBaseUrl: apiBase,
          defaultBoardId: boardId,
        };
      }
    }

    if (!boardId) {
      throw new Error(
        `Could not find or create a Pinterest board on ${apiBase}. Try reconnecting Pinterest in Studio → Integrations.`,
      );
    }

    const pinRes = await fetch(`${apiBase}/pins`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        board_id: boardId,
        title: (input.title?.trim() || caption.split("\n")[0] || "New Pin").slice(0, 100),
        description: caption.slice(0, 800),
        ...(input.linkUrl ? { link: input.linkUrl } : {}),
        media_source: {
          source_type: "image_url",
          url: input.imageUrl,
        },
      }),
      signal: AbortSignal.timeout(20_000),
    });
    const pinJson = (await pinRes.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
    };
    if (!pinRes.ok || !pinJson.id) {
      throw new Error(pinJson.message || `Pinterest Pin creation failed (HTTP ${pinRes.status}).`);
    }

    const isSandbox = apiBase.includes("api-sandbox.pinterest.com");
    return {
      provider: "pinterest",
      status: "published",
      postId: pinJson.id,
      permalink: isSandbox ? undefined : `https://www.pinterest.com/pin/${pinJson.id}/`,
      mode: isSandbox ? "sandbox_pin" : "pin",
      note: isSandbox
        ? "Published to Pinterest Sandbox mode while Standard API access is pending."
        : undefined,
      updatedCreds,
    };
  }

  throw new Error(`Unsupported social publish provider: ${input.provider}`);
}
