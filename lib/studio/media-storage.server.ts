import { randomUUID } from "node:crypto";
import { getStudioCloudflareEnv } from "./cloudflare-bindings.server";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

/**
 * R2-Ready Binary Media Storage Layer for Studio (Featured Banners, Infographics, Exports).
 * - Enforces strict MIME allowlist, binary magic-byte inspection, SVG XSS sanitization,
 *   and 5 MB max upload size to protect Worker RAM, users, & storage.
 * - Enforces owner-scoped keys (`users/{userId}/{kind}/{YYYY-MM}/{uuid}.{ext}`) to prevent
 *   cross-tenant collisions or path traversal.
 * - Supports deleting stored objects cleanly from both Cloudflare R2 and Supabase Storage.
 * - Gracefully degrades when `STUDIO_MEDIA_R2` is not yet activated in Cloudflare Dashboard.
 */

export const MAX_STUDIO_MEDIA_BYTES = 5 * 1024 * 1024; // 5 MB (images)
export const MAX_STUDIO_PDF_BYTES = 10 * 1024 * 1024; // 10 MB (PDF carousels)

export const ALLOWED_STUDIO_MEDIA_MIMES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "application/pdf": "pdf",
};

export type StudioMediaKind =
  | "featured-banner"
  | "infographic"
  | "article-image"
  | "growth-proof"
  | "social-asset"
  | "ca-proof"
  | "teammate-avatar"
  | "export";

const ALLOWED_KINDS = new Set<StudioMediaKind>([
  "featured-banner",
  "infographic",
  "article-image",
  "growth-proof",
  "social-asset",
  "ca-proof",
  "teammate-avatar",
  "export",
]);

export function sanitizeMediaSegment(raw: string, fallback: string): string {
  const cleaned = (raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 64);
  return cleaned || fallback;
}

/**
 * Inspects actual leading binary magic bytes so spoofed extensions or Content-Types
 * (e.g., an HTML/JS file renamed to `.png`) are rejected pre-storage.
 */
export function detectImageMagicMime(bytes: Uint8Array): string | null {
  if (!bytes || bytes.byteLength < 8) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    bytes.byteLength >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  // AVIF / ISO-BMFF: offset 4..8 = "ftyp", followed by "avif" | "avis" | "mif1"
  if (
    bytes.byteLength >= 12 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const brand = String.fromCharCode(bytes[8]!, bytes[9]!, bytes[10]!, bytes[11]!);
    if (brand === "avif" || brand === "avis" || brand === "mif1") {
      return "image/avif";
    }
  }

  // PDF: "%PDF-" (25 50 44 46 2D)
  if (
    bytes.byteLength >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return "application/pdf";
  }

  // SVG: XML/UTF-8 text beginning with optional BOM/XML decl/comments then <svg
  const head = new TextDecoder("utf-8", { fatal: false })
    .decode(bytes.subarray(0, Math.min(bytes.byteLength, 512)))
    .replace(/^\uFEFF/, "")
    .trimStart();
  if (/^(?:<\?xml[\s\S]*?\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b/i.test(head)) {
    return "image/svg+xml";
  }

  return null;
}

/**
 * Strips executable XSS vectors from uploaded SVG payloads before storage.
 */
export function sanitizeSvgBytes(bytes: Uint8Array): Uint8Array {
  const raw = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  const cleaned = raw
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<script\b[^>]*\/?>/gi, "")
    .replace(/<(?:iframe|object|embed|foreignObject)\b[\s\S]*?<\/(?:iframe|object|embed|foreignObject)>/gi, "")
    .replace(/<(?:iframe|object|embed|foreignObject)\b[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(?:href|xlink:href)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*')/gi, "");
  return new TextEncoder().encode(cleaned);
}

export function validateStudioMediaUpload(params: {
  mimeType: string;
  sizeBytes: number;
  bytes?: Uint8Array;
  allowSvg?: boolean;
  allowPdf?: boolean;
  maxBytes?: number;
}): { ok: true; extension: string; normalizedMime: string } | { ok: false; reason: string } {
  const normalizedMime = (params.mimeType || "").trim().toLowerCase() === "image/jpg"
    ? "image/jpeg"
    : (params.mimeType || "").trim().toLowerCase();
  const allowSvg = params.allowSvg !== false;
  const allowPdf = params.allowPdf === true;
  if (!allowSvg && normalizedMime === "image/svg+xml") {
    return {
      ok: false,
      reason: "SVG images are not allowed for visual proof uploads. Upload a PNG, JPEG, or WebP image.",
    };
  }
  if (!allowPdf && normalizedMime === "application/pdf") {
    return {
      ok: false,
      reason: "PDF documents are only allowed for carousel/document asset uploads.",
    };
  }
  const extension = ALLOWED_STUDIO_MEDIA_MIMES[normalizedMime];
  if (!extension) {
    return {
      ok: false,
      reason: allowPdf
        ? "Unsupported file type. Upload a PNG, JPEG, WebP, AVIF, or PDF document."
        : "Unsupported file type. Upload a PNG, JPEG, WebP, AVIF, or SVG image.",
    };
  }
  if (!Number.isFinite(params.sizeBytes) || params.sizeBytes <= 0) {
    return { ok: false, reason: "Uploaded file is empty." };
  }
  const ceiling = normalizedMime === "application/pdf" ? MAX_STUDIO_PDF_BYTES : MAX_STUDIO_MEDIA_BYTES;
  const cap = params.maxBytes ? Math.min(params.maxBytes, ceiling) : ceiling;
  if (params.sizeBytes > cap) {
    return {
      ok: false,
      reason: `File exceeds the ${(cap / (1024 * 1024)).toFixed(0)} MB limit.`,
    };
  }

  if (params.bytes) {
    const detected = detectImageMagicMime(params.bytes);
    if (!detected) {
      return {
        ok: false,
        reason: allowPdf
          ? "Uploaded file failed binary signature verification. Upload a valid PNG, JPEG, WebP, AVIF, or PDF."
          : "Uploaded file failed binary image signature verification. Upload a valid PNG, JPEG, WebP, or AVIF image.",
      };
    }
    if (!allowSvg && detected === "image/svg+xml") {
      return {
        ok: false,
        reason: "SVG payloads are not allowed here. Upload a raster PNG, JPEG, or WebP image.",
      };
    }
    if (!allowPdf && detected === "application/pdf") {
      return {
        ok: false,
        reason: "PDF payloads are not allowed here.",
      };
    }
    if (detected !== normalizedMime) {
      return {
        ok: false,
        reason: `File signature (${detected}) does not match declared type (${normalizedMime}).`,
      };
    }
  }

  return { ok: true, extension, normalizedMime };
}

/**
 * Permanently deletes a stored Studio media object from either Supabase Storage
 * (`supabase:website-media/<path>`) or Cloudflare R2 (`users/...`).
 * Fails open cleanly if the object was already deleted or bindings are absent.
 */
export async function deleteStudioStoredObject(
  r2Key: string | null | undefined,
): Promise<boolean> {
  const key = (r2Key || "").trim();
  if (!key) return false;

  if (key.startsWith("supabase:")) {
    const rest = key.slice("supabase:".length);
    const slashIdx = rest.indexOf("/");
    if (slashIdx <= 0) return false;
    const bucketName = rest.slice(0, slashIdx);
    const objectPath = rest.slice(slashIdx + 1);
    if (!bucketName || !objectPath) return false;
    try {
      const service = createSupabaseServiceClient();
      if (!service) return false;
      const { error } = await service.storage.from(bucketName).remove([objectPath]);
      return !error;
    } catch {
      return false;
    }
  }

  try {
    const env = await getStudioCloudflareEnv();
    const bucket = env?.STUDIO_MEDIA_R2 as
      | { delete?: (k: string) => Promise<void> }
      | undefined;
    if (bucket && typeof bucket.delete === "function") {
      await bucket.delete(key);
      return true;
    }
  } catch {
    /* ignore */
  }
  return false;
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
    bytes: params.bytes,
  });
  if ("reason" in validation) {
    throw new Error(validation.reason);
  }

  const safeBytes =
    validation.normalizedMime === "image/svg+xml"
      ? sanitizeSvgBytes(params.bytes)
      : params.bytes;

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
      mimeType: validation.normalizedMime,
      sizeBytes: safeBytes.byteLength,
      kind,
    };
  }

  await bucket.put(r2Key, safeBytes, {
    httpMetadata: {
      contentType: validation.normalizedMime,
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
    mimeType: validation.normalizedMime,
    sizeBytes: safeBytes.byteLength,
    kind,
    ...(baseUrl ? { publicUrl: `${baseUrl}/${r2Key}` } : {}),
  };
}
