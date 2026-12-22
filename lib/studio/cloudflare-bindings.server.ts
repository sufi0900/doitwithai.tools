import { createHash } from "node:crypto";

/**
 * Typed runtime accessor for Cloudflare Workers bindings declared in wrangler.jsonc:
 * - STUDIO_API_RATELIMIT (30/60s, namespace 11903)
 * - WRITER_GENERATE_RATELIMIT (10/60s, namespace 11904)
 * - STUDIO_CACHE_KV (edge cache & idempotency store)
 * - STUDIO_MEDIA_R2 (optional R2 bucket once activated in Cloudflare Dashboard)
 *
 * Gracefully returns null outside the Cloudflare Workers runtime (local Node dev / tests).
 */

export interface StudioRateLimitBinding {
  limit: (options: { key: string }) => Promise<{ success: boolean }>;
}

export interface StudioKvBinding {
  get: (key: string, type?: "text" | "json") => Promise<unknown>;
  put: (
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ) => Promise<void>;
  delete: (key: string) => Promise<void>;
}

export interface StudioR2ObjectLike {
  key: string;
  size: number;
  httpEtag?: string;
}

export interface StudioR2Binding {
  put: (
    key: string,
    value: ArrayBuffer | Uint8Array | string,
    options?: {
      httpMetadata?: { contentType?: string; cacheControl?: string };
      customMetadata?: Record<string, string>;
    },
  ) => Promise<StudioR2ObjectLike | null>;
  delete?: (key: string) => Promise<void>;
}

export interface StudioAnalyticsEngineBinding {
  writeDataPoint: (point: {
    indexes?: string[];
    blobs?: (string | ArrayBuffer | null)[];
    doubles?: number[];
  }) => void;
}

export interface StudioCloudflareEnv {
  STUDIO_TELEMETRY?: StudioAnalyticsEngineBinding;
  STUDIO_API_RATELIMIT?: StudioRateLimitBinding;
  WRITER_GENERATE_RATELIMIT?: StudioRateLimitBinding;
  STUDIO_CACHE_KV?: StudioKvBinding;
  STUDIO_MEDIA_R2?: StudioR2Binding;
  STUDIO_MEDIA_PUBLIC_BASE_URL?: string;
}

export async function getStudioCloudflareEnv(): Promise<StudioCloudflareEnv | null> {
  try {
    const mod = (await import("@opennextjs/cloudflare")) as {
      getCloudflareContext?: (options?: {
        async?: boolean;
      }) => Promise<{ env?: StudioCloudflareEnv }>;
    };
    if (typeof mod.getCloudflareContext !== "function") return null;
    const ctx = await mod.getCloudflareContext({ async: true });
    return ctx?.env ?? null;
  } catch {
    return null;
  }
}

export async function getStudioCacheKv(): Promise<StudioKvBinding | null> {
  const env = await getStudioCloudflareEnv();
  return env?.STUDIO_CACHE_KV ?? null;
}

export function resolveEdgeClientFingerprint(
  request: Request,
  explicitKey?: string,
): string {
  if (explicitKey && explicitKey.trim()) {
    return createHash("sha256")
      .update(explicitKey.trim())
      .digest("hex")
      .slice(0, 24);
  }
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  const forwarded = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  const raw = cfIp || forwarded || realIp || "anon";
  return createHash("sha256").update(raw).digest("hex").slice(0, 24);
}

/**
 * Checks Cloudflare Workers native rate-limit binding when available.
 * Fails open only if the binding is absent (local dev/tests) or throws unexpectedly.
 */
export async function enforceEdgeRateLimit(
  request: Request,
  bindingName: "STUDIO_API_RATELIMIT" | "WRITER_GENERATE_RATELIMIT",
  scopePrefix = "studio",
): Promise<{ allowed: boolean; retryAfterSec?: number; enforced: boolean }> {
  const env = await getStudioCloudflareEnv();
  const binding = env?.[bindingName];
  if (!binding || typeof binding.limit !== "function") {
    return { allowed: true, enforced: false };
  }

  try {
    const fingerprint = resolveEdgeClientFingerprint(request);
    const { success } = await binding.limit({
      key: `${scopePrefix}:${fingerprint}`,
    });
    if (!success) {
      return { allowed: false, retryAfterSec: 60, enforced: true };
    }
    return { allowed: true, enforced: true };
  } catch {
    return { allowed: true, enforced: false };
  }
}

export async function readStudioKvJson<T>(key: string): Promise<T | null> {
  const env = await getStudioCloudflareEnv();
  const kv = env?.STUDIO_CACHE_KV;
  if (!kv || typeof kv.get !== "function") return null;
  try {
    const raw = await kv.get(key, "text");
    if (typeof raw !== "string" || !raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function writeStudioKvJson(
  key: string,
  value: unknown,
  expirationTtlSeconds = 300,
): Promise<boolean> {
  const env = await getStudioCloudflareEnv();
  const kv = env?.STUDIO_CACHE_KV;
  if (!kv || typeof kv.put !== "function") return false;
  try {
    const safeTtl = Math.max(60, Math.min(2_592_000, Math.round(expirationTtlSeconds)));
    await kv.put(key, JSON.stringify(value), { expirationTtl: safeTtl });
    return true;
  } catch {
    return false;
  }
}
