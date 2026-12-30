import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  enforceEdgeRateLimit,
  getStudioCloudflareEnv,
} from "@/lib/studio/cloudflare-bindings.server";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import {
  getMonthlySocialPublishUsage,
  incrementMonthlySocialPublishUsage,
} from "@/lib/studio/integrations/social-entitlements.server";
import { sanitizeMediaSegment } from "@/lib/studio/media-storage.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const ALLOWED_VIDEO_MIMES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};

function detectVideoMagic(bytes: Uint8Array): "mp4" | "webm" | null {
  if (bytes.byteLength < 12) return null;
  // ISO-BMFF (MP4 / MOV): offset 4..8 === "ftyp"
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return "mp4";
  }
  // WebM / EBML: 1A 45 DF A3
  if (
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return "webm";
  }
  return null;
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-video-upload",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many video uploads. Please wait a moment.",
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

  const [quota, usage] = await Promise.all([
    getStudioQuotaSnapshotForUser(auth.userId),
    getMonthlySocialPublishUsage(auth.userId),
  ]);
  const policy = STUDIO_PLAN_POLICIES[quota.planTier];

  if (quota.enforcementEnabled && !policy.features.directSocialVideoPublishUnlocked) {
    return NextResponse.json(
      {
        ok: false,
        code: "PLAN_UPGRADE_REQUIRED",
        error:
          "Direct MP4 video uploads for YouTube Shorts & TikTok are available on Pro and Agency plans.",
        upgradeTarget: "pro",
      },
      { status: 403, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const monthlyCap = policy.limits.directSocialVideoUploadsPerMonth;
  if (quota.enforcementEnabled && monthlyCap >= 0 && usage.videoUploads >= monthlyCap) {
    return NextResponse.json(
      {
        ok: false,
        code: "QUOTA_EXCEEDED",
        error: `You have used all ${monthlyCap} monthly video uploads on your ${policy.label} plan. Upgrade for higher video publishing capacity.`,
        upgradeTarget: quota.planTier === "pro" ? "agency" : "pro",
        videoUploadsUsed: usage.videoUploads,
        videoUploadsLimit: monthlyCap,
      },
      { status: 403, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const burst = await checkStudioRateLimit(request, "studio-video-upload", {
    dailyLimit: quota.planTier === "agency" ? 20 : 8,
    burstLimit: 3,
  });
  if (!burst.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Video upload burst limit reached. Pause briefly before uploading another clip.",
      429,
      { retryable: true, retryAfterSec: 60 },
    );
  }

  const maxVideoMb = Math.min(Math.max(policy.limits.directSocialMaxVideoMb || 25, 10), 40);
  const maxVideoBytes = maxVideoMb * 1024 * 1024;

  // Pre-check Content-Length before buffering multipart body in Worker RAM
  const reqContentLen = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(reqContentLen) && reqContentLen > maxVideoBytes + 512_000) {
    return studioErrorResponse(
      "INVALID_INPUT",
      `Video exceeds your ${policy.label} plan limit of ${maxVideoMb} MB per upload.`,
      413,
    );
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "Attach an MP4, MOV, or WebM video file in the 'file' form field.",
        400,
      );
    }

    const declaredMime = (file.type || "video/mp4").trim().toLowerCase();
    const ext = ALLOWED_VIDEO_MIMES[declaredMime];
    if (!ext) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "Unsupported video type. Upload an MP4, MOV, or WebM file.",
        400,
      );
    }
    if (file.size <= 0) {
      return studioErrorResponse("INVALID_INPUT", "Uploaded video file is empty.", 400);
    }
    if (file.size > maxVideoBytes) {
      return studioErrorResponse(
        "INVALID_INPUT",
        `Video exceeds your ${policy.label} plan limit of ${maxVideoMb} MB per upload.`,
        413,
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const magic = detectVideoMagic(bytes);
    if (!magic) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "File failed video signature check. Please upload a valid MP4, MOV, or WebM video.",
        400,
      );
    }

    const env = await getStudioCloudflareEnv();
    const bucket = env?.STUDIO_MEDIA_R2;
    const baseUrl = env?.STUDIO_MEDIA_PUBLIC_BASE_URL?.replace(/\/+$/, "");
    if (!bucket || typeof bucket.put !== "function" || !baseUrl) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        "Video hosting is temporarily unavailable. Retry in a moment.",
        503,
      );
    }

    const safeUser = sanitizeMediaSegment(auth.userId, "guest");
    const now = new Date();
    const ym = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
    // Date-partitioned ephemeral prefix enables clean scheduled R2 lifecycle cleanup
    const r2Key = `ephemeral-social-video/${ym}/${safeUser}/${randomUUID()}.${ext}`;

    await bucket.put(r2Key, bytes, {
      httpMetadata: {
        contentType: declaredMime,
        cacheControl: "public, max-age=2592000",
      },
      customMetadata: {
        userId: safeUser,
        kind: "ephemeral-social-video",
      },
    });

    const updatedUsage = await incrementMonthlySocialPublishUsage(auth.userId, {
      videoUploads: 1,
    });

    return NextResponse.json(
      {
        ok: true,
        r2Key,
        mimeType: declaredMime,
        sizeBytes: bytes.byteLength,
        publicUrl: `${baseUrl}/${r2Key}`,
        videoUploadsUsed: updatedUsage.videoUploads,
        videoUploadsLimit: monthlyCap,
      },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INTERNAL_ERROR",
      err instanceof Error ? err.message : "Unable to upload video right now.",
      500,
      { retryable: true },
    );
  }
}
