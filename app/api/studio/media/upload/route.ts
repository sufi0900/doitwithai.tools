import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { NextResponse } from "next/server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import {
  MAX_STUDIO_MEDIA_BYTES,
  MAX_STUDIO_PDF_BYTES,
  uploadStudioMediaToR2,
  validateStudioMediaUpload,
  type StudioMediaKind,
} from "@/lib/studio/media-storage.server";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

/**
 * Studio Binary Media Upload Endpoint (R2-ready with graceful fallback).
 * Accepts `multipart/form-data` (`file`, optional `kind`, `siteId`, `projectId`)
 * or JSON `{ dataUrl, kind, siteId, projectId }`.
 */
export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  try {
    const edgeLimit = await enforceEdgeRateLimit(
      request,
      "STUDIO_API_RATELIMIT",
      "studio-media-upload",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "Media upload rate limit reached. Please retry in a moment.",
        429,
        { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
      );
    }

    const burst = await checkStudioRateLimit(request, "studio-media-upload", {
      dailyLimit: 120,
      burstLimit: 15,
    });
    if (!burst.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "Daily media upload rate limit reached. Please retry shortly.",
        429,
        { retryable: true, retryAfterSec: 60 },
      );
    }

    const contentType = request.headers.get("content-type") || "";
    let mimeType = "";
    let bytes: Uint8Array | null = null;
    let kind: StudioMediaKind = "featured-banner";
    let siteId = "";
    let projectId = "";
    const userId = auth.userId;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      if (!(file instanceof File)) {
        return studioErrorResponse(
          "INVALID_INPUT",
          "Attach an image file in the 'file' form field.",
          400,
          { retryable: false },
        );
      }
      mimeType = file.type;
      kind = (String(form.get("kind") || "featured-banner") as StudioMediaKind);
      const isPdfAllowed = kind === "social-asset" && mimeType.toLowerCase() === "application/pdf";
      const maxSize = isPdfAllowed ? MAX_STUDIO_PDF_BYTES : MAX_STUDIO_MEDIA_BYTES;
      if (file.size > maxSize) {
        return studioErrorResponse(
          "INVALID_INPUT",
          `File exceeds the ${Math.round(maxSize / (1024 * 1024))} MB upload limit.`,
          413,
          { retryable: false },
        );
      }
      bytes = new Uint8Array(await file.arrayBuffer());
      siteId = String(form.get("siteId") || "");
      projectId = String(form.get("projectId") || "");
    } else {
      const body = (await request.json()) as {
        dataUrl?: string;
        kind?: StudioMediaKind;
        siteId?: string;
        projectId?: string;
      };
      const match = /^data:([^;]+);base64,([A-Za-z0-9+/=]+)$/.exec(
        (body.dataUrl || "").trim(),
      );
      if (!match) {
        return studioErrorResponse(
          "INVALID_INPUT",
          "Provide a valid base64 dataUrl or multipart/form-data file upload.",
          400,
          { retryable: false },
        );
      }
      mimeType = match[1]!;
      const rawBuf = Buffer.from(match[2]!, "base64");
      bytes = new Uint8Array(rawBuf);
      kind = body.kind || "featured-banner";
      siteId = body.siteId || "";
      projectId = body.projectId || "";
    }

    const allowPdf = kind === "social-asset";
    const allowSvg =
      kind !== "ca-proof" && kind !== "growth-proof" && kind !== "teammate-avatar";
    const check = validateStudioMediaUpload({
      mimeType,
      sizeBytes: bytes.byteLength,
      bytes,
      allowSvg,
      allowPdf,
    });
    if ("reason" in check) {
      return studioErrorResponse("INVALID_INPUT", check.reason, 400, {
        retryable: false,
      });
    }

    const uploaded = await uploadStudioMediaToR2({
      userId,
      siteId: siteId || undefined,
      projectId: projectId || undefined,
      kind,
      mimeType,
      bytes,
    });

    return NextResponse.json(
      { ok: true, asset: uploaded },
      { status: 200, headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INTERNAL_ERROR",
      err instanceof Error ? err.message : "Unable to upload media asset.",
      500,
      { retryable: true },
    );
  }
}
