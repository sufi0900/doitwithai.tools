import { randomUUID } from "node:crypto";
import { getStudioCloudflareEnv } from "./cloudflare-bindings.server";

/**
 * R2-Ready Binary Media Storage Layer for Studio (Featured Banners, Infographics, Exports).
 * - Enforces strict MIME allowlist and 5 MB max upload size to protect Worker RAM & storage.
 * - Enforces owner-scoped keys (`users/{userId}/{kind}/{YYYY-MM}/{uuid}.{ext}`) to prevent
 *   cross-tenant collisions or path traversal.
 * - Gracefully degrades when `STUDIO_MEDIA_R2` is not yet activated in Cloudflare Dashboard.
 */

export const MAX_STUDIO_MEDIA_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_STUDIO_MEDIA_MIMES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

export type StudioMediaKind =
  | "featured-banner"
  | "infographic"
  | "article-image"
  | "export";

const ALLOWED_KINDS = new Set<StudioMediaKind>([
  "featured-banner",
  "infographic",
  "article-image",
  "export",
]);

export function sanitizeMediaSegment(raw: string, fallback: string): string {
  const cleaned = (raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 64);
  return cleaned || fallback;
}

export function validateStudioMediaUpload(params: {
  mimeType: string;
  sizeBytes: number;
}): { ok: true; extension: string } | { ok: false; reason: string } {
  const normalizedMime = (params.mimeType || "").trim().toLowerCase();
  const extension = ALLOWED_STUDIO_MEDIA_MIMES[normalizedMime];
  if (!extension) {
    return {
      ok: false,
      reason:
        "Unsupported file type. Upload a PNG, JPEG, WebP, AVIF, or SVG image.",
    };
  }
  if (!Number.isFinite(params.sizeBytes) || params.sizeBytes <= 0) {
    return { ok: false, reason: "Uploaded file is empty." };
  }
  if (params.sizeBytes > MAX_STUDIO_MEDIA_BYTES) {
    return {
      ok: false,
      reason: `File exceeds the ${(MAX_STUDIO_MEDIA_BYTES / (1024 * 1024)).toFixed(0)} MB limit.`,
    };
  }
  return { ok: true, extension };
}

export function buildStudioMediaKey(params: {
  userId: string;
  kind?: string;
  extension: string;
  now?: Date;
}): string {
  const safeUser = sanitizeMediaSegment(params.userId, "guest");
  const safeKind: StudioMediaKind = ALLOWED_KINDS.has(
    params.kind as StudioMediaKind,
  )
    ? (params.kind as StudioMediaKind)
    : "article-image";
  const safeExt = sanitizeMediaSegment(params.extension, "png").slice(0, 8);
  const date = params.now || new Date();
  const ym = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  return `users/${safeUser}/${safeKind}/${ym}/${randomUUID()}.${safeExt}`;
}

export interface StudioMediaUploadResult {
  storedIn: "r2" | "inline-fallback";
  r2PendingActivation: boolean;
  r2Key: string;
  mimeType: string;
  sizeBytes: number;
  kind: StudioMediaKind;
  publicUrl?: string;
}

export async function uploadStudioMediaToR2(params: {
  userId: string;
  siteId?: string;
  projectId?: string;
  kind?: StudioMediaKind;
  mimeType: string;
  bytes: Uint8Array;
}): Promise<StudioMediaUploadResult> {
  const validation = validateStudioMediaUpload({
    mimeType: params.mimeType,
    sizeBytes: params.bytes.byteLength,
  });
  if ("reason" in validation) {
    throw new Error(validation.reason);
  }

  const kind: StudioMediaKind = params.kind && ALLOWED_KINDS.has(params.kind)
    ? params.kind
    : "article-image";

  const r2Key = buildStudioMediaKey({
    userId: params.userId,
    kind,
    extension: validation.extension,
  });

  const env = await getStudioCloudflareEnv();
  const bucket = env?.STUDIO_MEDIA_R2;

  if (!bucket || typeof bucket.put !== "function") {
    return {
      storedIn: "inline-fallback",
      r2PendingActivation: true,
      r2Key,
      mimeType: params.mimeType.toLowerCase(),
      sizeBytes: params.bytes.byteLength,
      kind,
    };
  }

  await bucket.put(r2Key, params.bytes, {
    httpMetadata: {
      contentType: params.mimeType.toLowerCase(),
      cacheControl: "public, max-age=31536000, immutable",
    },
    customMetadata: {
      userId: sanitizeMediaSegment(params.userId, "guest"),
      kind,
      ...(params.siteId ? { siteId: params.siteId.slice(0, 64) } : {}),
      ...(params.projectId ? { projectId: params.projectId.slice(0, 64) } : {}),
    },
  });

  const baseUrl = env?.STUDIO_MEDIA_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  return {
    storedIn: "r2",
    r2PendingActivation: false,
    r2Key,
    mimeType: params.mimeType.toLowerCase(),
    sizeBytes: params.bytes.byteLength,
    kind,
    ...(baseUrl ? { publicUrl: `${baseUrl}/${r2Key}` } : {}),
  };
}
