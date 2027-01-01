import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import { moderateStudioInput } from "@/lib/safety/content-moderation.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import {
  decryptIntegrationJson,
  encryptIntegrationJson,
} from "@/lib/studio/integrations/crypto-state.server";
import {
  evaluateSocialPublishAllowance,
  getMonthlySocialPublishUsage,
  incrementMonthlySocialPublishUsage,
  listConnectedDirectSocialProviders,
} from "@/lib/studio/integrations/social-entitlements.server";
import {
  publishToSocialChannel,
  type SocialPublishProvider,
} from "@/lib/studio/integrations/social-providers.server";
import {
  uploadStudioMediaToR2,
  validateStudioMediaUpload,
} from "@/lib/studio/media-storage.server";
import {
  STUDIO_SECURITY_HEADERS,
  getIdempotencyKey,
  runWithIdempotency,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { emitStudioFeedEvent } from "@/lib/studio/team-feed/engine.server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const publishSocialSchema = z.object({
  siteId: z.string().uuid(),
  provider: z.enum([
    "instagram",
    "facebook",
    "threads",
    "youtube",
    "tiktok",
    "bluesky",
    "linkedin",
    "pinterest",
  ]),
  caption: z.string().min(1).max(5000),
  title: z.string().max(300).optional(),
  linkUrl: z.string().url().max(2000).optional(),
  imageUrl: z.string().url().max(2000).optional(),
  imageDataUrl: z.string().max(7_000_000).optional(),
  videoUrl: z.string().url().max(2000).optional(),
  tags: z.array(z.string().max(60)).max(20).optional(),
  privacyStatus: z.enum(["public", "unlisted", "private"]).optional(),
  topicTag: z.string().max(50).optional(),
  boardId: z.string().max(80).optional(),
  containsSyntheticMedia: z.boolean().optional(),
});

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-social-publish",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many social publish requests. Please retry shortly.",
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

  const parsed = publishSocialSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid social publish payload.",
      400,
    );
  }

  const input = parsed.data;

  // 0. Strict Media-Gated Publish Matrix (Server-side enforcement — prevents caption-only video/visual publishes!)
  const isVideoMandatoryProvider =
    input.provider === "youtube" || input.provider === "tiktok";
  if (isVideoMandatoryProvider && !input.videoUrl) {
    return studioErrorResponse(
      "INVALID_INPUT",
      `${input.provider === "youtube" ? "YouTube" : "TikTok"} requires an uploaded video (.mp4 / .mov / .webm) before publishing. Copy or download the AI Video Production Blueprint, render your video, and upload it first.`,
      400,
      { retryable: false },
    );
  }
  const isVisualMandatoryProvider =
    input.provider === "pinterest" || input.provider === "instagram";
  if (
    isVisualMandatoryProvider &&
    !input.imageUrl &&
    !input.imageDataUrl &&
    !input.videoUrl
  ) {
    return studioErrorResponse(
      "INVALID_INPUT",
      `${input.provider === "pinterest" ? "Pinterest" : "Instagram"} requires an uploaded visual or video asset before publishing. Generate your asset with the Visual Production Card and upload it first.`,
      400,
      { retryable: false },
    );
  }

  // 1. Zero-latency AUP content moderation BEFORE touching external Developer Apps
  const moderation = moderateStudioInput({
    texts: [
      input.caption,
      input.title,
      input.topicTag,
      input.linkUrl,
      ...(input.tags || []),
    ],
    route: "/api/studio/social/publish",
    userId: auth.userId,
  });
  if (!moderation.allowed) {
    return studioErrorResponse(
      "CONTENT_POLICY_VIOLATION",
      moderation.message || "This post cannot be published because it violates our Acceptable Use Policy.",
      400,
      { retryable: false },
    );
  }

  // 2. Plan tier quota, downgrade guard & daily burst protection
  const [quota, usage, connectedProvidersOrdered] = await Promise.all([
    getStudioQuotaSnapshotForUser(auth.userId),
    getMonthlySocialPublishUsage(auth.userId),
    listConnectedDirectSocialProviders({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId: input.siteId,
    }),
  ]);
  const policy = STUDIO_PLAN_POLICIES[quota.planTier];

  const dailyCap = quota.enforcementEnabled
    ? policy.limits.directSocialDailyBurstMax
    : 200;
  const burstRate = await checkStudioRateLimit(request, "studio-social-publish", {
    dailyLimit: dailyCap,
    burstLimit: Math.min(10, Math.max(3, dailyCap)),
  });
  if (!burstRate.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      `Daily direct publishing rate limit reached (${dailyCap}/day on ${policy.label}). Retry tomorrow or upgrade.`,
      429,
      { retryable: true, retryAfterSec: 60 },
    );
  }

  const publishAllowance = evaluateSocialPublishAllowance({
    connectedProvidersOrdered,
    targetProvider: input.provider,
    tier: quota.planTier,
    enforcementEnabled: quota.enforcementEnabled,
    publishesUsed: usage.publishes,
    isVideo: Boolean(input.videoUrl),
    selectedSocialChannels: quota.selectedSocialChannels,
  });
  if (!publishAllowance.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: publishAllowance.code || "FORBIDDEN",
        error: publishAllowance.message,
        upgradeTarget: publishAllowance.upgradeTarget,
        publishesUsed: usage.publishes,
        publishesLimit: policy.limits.directSocialPublishesPerMonth,
      },
      { status: 403, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const { data: integration, error: intErr } = await auth.supabase
    .from("studio_site_integrations")
    .select("id, provider, encrypted_credentials, account_label")
    .eq("user_id", auth.userId)
    .eq("site_id", input.siteId)
    .eq("provider", input.provider)
    .eq("status", "connected")
    .maybeSingle();

  if (intErr || !integration) {
    return studioErrorResponse(
      "NOT_FOUND",
      `${input.provider} is not connected for this website yet. Connect it under Studio → Integrations first.`,
      404,
    );
  }

  let creds: Record<string, unknown>;
  try {
    creds = await decryptIntegrationJson<Record<string, unknown>>(
      integration.encrypted_credentials,
    );
  } catch {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      `Stored ${input.provider} credentials could not be decrypted. Please reconnect.`,
      500,
    );
  }

  // If Studio passed a rasterized PNG/JPEG infographic dataUrl, validate magic bytes & host on R2
  let resolvedImageUrl = input.imageUrl;
  if (!resolvedImageUrl && input.imageDataUrl) {
    const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/i.exec(
      input.imageDataUrl.trim(),
    );
    if (!match) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "Attached imageDataUrl must be a valid PNG, JPEG, or WebP base64 data URI.",
        400,
      );
    }
    const mimeType = match[1]!.toLowerCase();
    const rawBin = atob(match[2]!);
    const bytes = new Uint8Array(rawBin.length);
    for (let i = 0; i < rawBin.length; i++) {
      bytes[i] = rawBin.charCodeAt(i);
    }

    const imgValidation = validateStudioMediaUpload({
      mimeType,
      sizeBytes: bytes.byteLength,
      bytes,
      allowSvg: false,
    });
    if ("reason" in imgValidation) {
      return studioErrorResponse("INVALID_INPUT", imgValidation.reason, 400);
    }

    try {
      const uploaded = await uploadStudioMediaToR2({
        userId: auth.userId,
        siteId: input.siteId,
        kind: "infographic",
        mimeType: imgValidation.normalizedMime,
        bytes,
      });
      if (!uploaded.publicUrl) {
        return studioErrorResponse(
          "UPSTREAM_UNAVAILABLE",
          "Media hosting is temporarily unavailable. Retry in a moment.",
          503,
        );
      }
      resolvedImageUrl = uploaded.publicUrl;
    } catch (err) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        err instanceof Error ? err.message : "Could not upload visual for publishing.",
        502,
      );
    }
  }

  // 3. 60-second Idempotency-Key deduplication to prevent duplicate posts on retries/double-clicks
  const idemRaw = getIdempotencyKey(request);
  const idemCacheKey = idemRaw
    ? `social-pub:${auth.userId}:${input.siteId}:${input.provider}:${idemRaw}`
    : "";

  try {
    const publishPayload = await runWithIdempotency(idemCacheKey, 60_000, async () => {
      const result = await publishToSocialChannel(creds, {
        provider: input.provider as SocialPublishProvider,
        caption: input.caption,
        title: input.title,
        linkUrl: input.linkUrl,
        imageUrl: resolvedImageUrl,
        videoUrl: input.videoUrl,
        tags: input.tags,
        privacyStatus: input.privacyStatus,
        topicTag: input.topicTag,
        boardId: input.boardId,
        containsSyntheticMedia: input.containsSyntheticMedia,
        requestUrl: request.url,
      });

      const updateFields: Record<string, unknown> = {
        last_synced_at: new Date().toISOString(),
      };
      if (result.updatedCreds) {
        updateFields.encrypted_credentials = await encryptIntegrationJson(
          result.updatedCreds,
        );
      }

      await auth.supabase
        .from("studio_site_integrations")
        .update(updateFields)
        .eq("id", integration.id)
        .eq("user_id", auth.userId);

      const updatedUsage = await incrementMonthlySocialPublishUsage(auth.userId, {
        publishes: 1,
      });

      // Fire-and-forget live completion card into this site's Private AI Team Feed (non-fatal)
      void emitStudioFeedEvent({
        supabase: auth.supabase,
        userId: auth.userId,
        siteId: input.siteId,
        channelSlot: input.provider,
        title: `Live ${input.provider.charAt(0).toUpperCase() + input.provider.slice(1)} post published`,
        caption: `Your ${input.provider} post "${(input.title || input.caption).slice(0, 80)}" is now live. I will track engagement signals in Growth Tracker and flag when it's ready for a follow-up angle.`,
        cardPayload: {
          subtitle: result.permalink || undefined,
          badge: "Published Live",
        },
        ctaPrimary: result.permalink
          ? { label: "View Live Post", href: result.permalink, external: true, variant: "primary" }
          : { label: "Open Growth Tracker", href: "/studio/growth", variant: "primary" },
        ctaSecondary: { label: "Open Social Studio", href: "/studio/social", variant: "secondary" },
        targetEntityId: `pub:${input.provider}:${result.postId || Date.now()}`,
      });

      return {
        result: {
          provider: result.provider,
          status: result.status,
          postId: result.postId,
          permalink: result.permalink || null,
          mode: result.mode || null,
          note: result.note || null,
          hostedImageUrl: resolvedImageUrl || null,
        },
        publishesUsed: updatedUsage.publishes,
        publishesLimit: policy.limits.directSocialPublishesPerMonth,
      };
    });

    return NextResponse.json(
      { ok: true, ...publishPayload },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error ? err.message : `Publishing to ${input.provider} failed.`,
      502,
      { retryable: true },
    );
  }
}
