import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  enforceEdgeRateLimit,
  getStudioCloudflareEnv,
} from "@/lib/studio/cloudflare-bindings.server";
import { sanitizeMediaSegment } from "@/lib/studio/media-storage.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const MAX_VIDEO_BYTES = 40 * 1024 * 1024; // 40 MB Worker-safe cap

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
    if (file.size > MAX_VIDEO_BYTES) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "Video exceeds the 40 MB direct Studio upload limit.",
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
        "Cloudflare R2 video storage is not configured on this worker.",
        503,
      );
    }

    const safeUser = sanitizeMediaSegment(auth.userId, "guest");
    const now = new Date();
    const ym = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
    const r2Key = `users/${safeUser}/video/${ym}/${randomUUID()}.${ext}`;

    await bucket.put(r2Key, bytes, {
      httpMetadata: {
        contentType: declaredMime,
        cacheControl: "public, max-age=31536000, immutable",
      },
      customMetadata: {
        userId: safeUser,
        kind: "social-video",
      },
    });

    return NextResponse.json(
      {
        ok: true,
        r2Key,
        mimeType: declaredMime,
        sizeBytes: bytes.byteLength,
        publicUrl: `${baseUrl}/${r2Key}`,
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
