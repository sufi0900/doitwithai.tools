import { NextResponse } from "next/server";
import { z } from "zod";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  decryptIntegrationJson,
  encryptIntegrationJson,
} from "@/lib/studio/integrations/crypto-state.server";
import {
  publishToSocialChannel,
  type SocialPublishProvider,
} from "@/lib/studio/integrations/social-providers.server";
import { uploadStudioMediaToR2 } from "@/lib/studio/media-storage.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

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

  // If Studio passed a rasterized PNG infographic dataUrl, upload to R2 automatically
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

    try {
      const uploaded = await uploadStudioMediaToR2({
        userId: auth.userId,
        siteId: input.siteId,
        kind: "infographic",
        mimeType,
        bytes,
      });
      if (!uploaded.publicUrl) {
        return studioErrorResponse(
          "UPSTREAM_UNAVAILABLE",
          "Public R2 media URL is unavailable (STUDIO_MEDIA_R2 / STUDIO_MEDIA_PUBLIC_BASE_URL not active).",
          503,
        );
      }
      resolvedImageUrl = uploaded.publicUrl;
    } catch (err) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        err instanceof Error ? err.message : "Could not upload visual to R2.",
        502,
      );
    }
  }

  try {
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

    return NextResponse.json(
      {
        ok: true,
        result: {
          provider: result.provider,
          status: result.status,
          postId: result.postId,
          permalink: result.permalink || null,
          mode: result.mode || null,
          note: result.note || null,
          hostedImageUrl: resolvedImageUrl || null,
        },
      },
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
