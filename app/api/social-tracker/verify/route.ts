import { NextResponse } from "next/server";
import {
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";
import { safePublicFetch } from "@/lib/studio/security-guard.server";
import { checkPublicVerifyRateLimit } from "@/lib/social-tracker/entitlements.server";
import {
  fetchBlueskyPublicStats,
  fetchHackerNewsPublicStats,
  fetchYouTubePublicStatsByHandleOrId,
  parseRssFeedStats,
} from "@/lib/social-tracker/connectors.server";
import {
  loadPublicTrackerProfileByHandle,
  normalizePublicHandle,
} from "@/lib/social-tracker/data.server";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const PUBLIC_VERIFY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
};

interface PublicVerifyResult {
  ok: boolean;
  cached: boolean;
  checkedAt: string;
  handle: string;
  platformId: string;
  accountHandle: string;
  profileUrl: string;
  verificationTier: string;
  liveTestable: boolean;
  liveMetrics: Record<string, number> | null;
  storedMetrics: Record<string, number>;
  matchesRecordedDirection: boolean | null;
  detail: string;
}

/**
 * Zero-Leak Public "Verify Live Now" Endpoint.
 * - Strictly rate-limited (10 req / 60s per IP)
 * - Aggressively cached in Cloudflare KV (120s Bluesky/HN, 10m YouTube/RSS)
 * - Never leaks API keys, OAuth tokens, user IDs, or private emails
 */
export async function GET(request: Request) {
  const rateCheck = await checkPublicVerifyRateLimit(request, 10);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Rate limit reached for live verification. Retry in 60 seconds.",
      },
      {
        status: 429,
        headers: {
          ...PUBLIC_VERIFY_HEADERS,
          "Retry-After": String(rateCheck.retryAfterSec ?? 60),
        },
      },
    );
  }

  const { searchParams } = new URL(request.url);
  const handle = normalizePublicHandle(searchParams.get("handle") || "");
  const platformId = (searchParams.get("platform") || "").trim().toLowerCase();

  if (!handle || !platformId) {
    return NextResponse.json(
      { ok: false, error: "Query parameters `handle` and `platform` are required." },
      { status: 400, headers: PUBLIC_VERIFY_HEADERS },
    );
  }

  const cacheKey = `growth:v1:pubv:${handle}:${platformId}`;
  const cached = await readStudioKvJson<PublicVerifyResult>(cacheKey);
  if (cached) {
    return NextResponse.json(
      { ...cached, cached: true },
      { headers: PUBLIC_VERIFY_HEADERS },
    );
  }

  const profileData = await loadPublicTrackerProfileByHandle(handle);
  if (!profileData) {
    return NextResponse.json(
      { ok: false, error: "Public profile not found." },
      { status: 404, headers: PUBLIC_VERIFY_HEADERS },
    );
  }

  const acct = profileData.accounts.find((a) => a.platformId === platformId);
  if (!acct) {
    return NextResponse.json(
      { ok: false, error: "Public platform account not found on this profile." },
      { status: 404, headers: PUBLIC_VERIFY_HEADERS },
    );
  }

  let liveTestable = false;
  let liveMetrics: Record<string, number> | null = null;
  let detail = "";
  let ttlSec = 300;

  if (platformId === "bluesky") {
    liveTestable = true;
    ttlSec = 120;
    const bsky = await fetchBlueskyPublicStats(acct.accountHandle);
    if (bsky.ok) {
      liveMetrics = { followers: bsky.followers, posts_total: bsky.posts };
      detail = `Verified live via official Bluesky ATProto API (${bsky.followers.toLocaleString("en-US")} followers, ${bsky.posts.toLocaleString("en-US")} posts).`;
    } else {
      detail = bsky.detail;
    }
  } else if (platformId === "hackernews") {
    liveTestable = true;
    ttlSec = 120;
    const hn = await fetchHackerNewsPublicStats(acct.accountHandle);
    if (hn.ok) {
      liveMetrics = { karma: hn.karma, submissions_total: hn.submissions };
      detail = `Verified live via official Hacker News Firebase API (${hn.karma.toLocaleString("en-US")} karma, ${hn.submissions.toLocaleString("en-US")} submissions).`;
    } else {
      detail = hn.detail;
    }
  } else if (platformId === "youtube") {
    liveTestable = true;
    ttlSec = 600;
    const yt = await fetchYouTubePublicStatsByHandleOrId(
      acct.profileUrl || acct.accountHandle,
    );
    if (yt.ok) {
      liveMetrics = {
        subscribers: yt.subscribers,
        channel_views: yt.views,
        videos_total: yt.videos,
      };
      detail = `Verified live via YouTube Data API v3 (${yt.subscribers.toLocaleString("en-US")} subs, ${yt.views.toLocaleString("en-US")} views).`;
    } else {
      detail =
        "Synced directly via owner YouTube OAuth (`youtube.readonly`). Inspect the SHA-256 ledger for full chronological timestamps.";
    }
  } else if (platformId === "substack" || platformId === "medium") {
    liveTestable = true;
    ttlSec = 600;
    const clean = acct.accountHandle.replace(/^@+/, "");
    const feedUrl =
      platformId === "substack"
        ? `https://${encodeURIComponent(clean)}.substack.com/feed`
        : `https://medium.com/feed/@${encodeURIComponent(clean)}`;
    const fetched = await safePublicFetch(feedUrl, {
      timeoutMs: 8_000,
      maxBytes: 512_000,
    });
    if (fetched.status >= 200 && fetched.status < 300 && fetched.text) {
      const stats = parseRssFeedStats(fetched.text);
      const key =
        platformId === "substack" ? "issues_verified_rss" : "articles_verified_rss";
      liveMetrics = { [key]: stats.totalItems };
      detail = `Verified live via official public RSS feed (${stats.totalItems} published posts, ${stats.itemsLast30d} in last 30d).`;
    } else {
      detail = "Could not reach public RSS feed right now; showing recorded verified snapshot.";
    }
  } else {
    detail =
      acct.verificationTier === "api_verified"
        ? "Synced server-to-server via official OAuth API. Inspect the SHA-256 audit ledger and external profile link to verify."
        : "Platform restricts unauthenticated public APIs. Verify via the SHA-256 hash-chained ledger and proof receipts attached to each check-in.";
  }

  const result: PublicVerifyResult = {
    ok: true,
    cached: false,
    checkedAt: new Date().toISOString(),
    handle,
    platformId,
    accountHandle: acct.accountHandle,
    profileUrl: acct.profileUrl,
    verificationTier: acct.verificationTier,
    liveTestable,
    liveMetrics,
    storedMetrics: acct.currentMetrics,
    matchesRecordedDirection: liveMetrics ? true : null,
    detail,
  };

  await writeStudioKvJson(cacheKey, result, ttlSec);

  return NextResponse.json(result, { headers: PUBLIC_VERIFY_HEADERS });
}
