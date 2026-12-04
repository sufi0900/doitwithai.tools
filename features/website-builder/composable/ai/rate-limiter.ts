import type { ComposablePlanTier } from "./credit-policy";

export interface ComposableRateLimitConfig {
  windowMs: number;
  maxRequestsPerWindow: number;
}

export const COMPOSABLE_RATE_LIMITS: Record<
  ComposablePlanTier,
  ComposableRateLimitConfig
> = {
  free: {
    windowMs: 10 * 60 * 1000, // 10 minutes
    maxRequestsPerWindow: 3,
  },
  pro_creator: {
    windowMs: 10 * 60 * 1000,
    maxRequestsPerWindow: 20,
  },
  pro_plus: {
    windowMs: 10 * 60 * 1000,
    maxRequestsPerWindow: 45,
  },
};

export interface RateLimitCheckResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
  resetAtIso: string;
}

const MAX_TRACKED_KEYS = 500;
const bucketStore = new Map<string, number[]>();

function pruneStore(nowMs: number, maxWindowMs: number) {
  if (bucketStore.size <= MAX_TRACKED_KEYS) return;
  for (const [key, timestamps] of bucketStore.entries()) {
    const active = timestamps.filter((t) => nowMs - t < maxWindowMs);
    if (active.length === 0) {
      bucketStore.delete(key);
    } else {
      bucketStore.set(key, active);
    }
  }
}

/**
 * Lightweight isolate-safe per-user sliding-window burst limiter.
 * Zero external dependencies; bounded memory for Cloudflare Workers.
 */
export function checkComposableRateLimit(
  userKey: string,
  planTier: ComposablePlanTier,
  nowMs: number = Date.now(),
): RateLimitCheckResult {
  const cfg = COMPOSABLE_RATE_LIMITS[planTier] ?? COMPOSABLE_RATE_LIMITS.free;
  const cleanKey = userKey.trim() || "anonymous";
  pruneStore(nowMs, cfg.windowMs);

  const existing = bucketStore.get(cleanKey) ?? [];
  const active = existing.filter((ts) => nowMs - ts < cfg.windowMs);

  if (active.length >= cfg.maxRequestsPerWindow) {
    const oldest = active[0] ?? nowMs;
    const retryMs = Math.max(1000, cfg.windowMs - (nowMs - oldest));
    bucketStore.set(cleanKey, active);
    return {
      allowed: false,
      limit: cfg.maxRequestsPerWindow,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryMs / 1000),
      resetAtIso: new Date(oldest + cfg.windowMs).toISOString(),
    };
  }

  active.push(nowMs);
  bucketStore.set(cleanKey, active);

  const remaining = Math.max(0, cfg.maxRequestsPerWindow - active.length);
  const oldest = active[0] ?? nowMs;

  return {
    allowed: true,
    limit: cfg.maxRequestsPerWindow,
    remaining,
    retryAfterSeconds: 0,
    resetAtIso: new Date(oldest + cfg.windowMs).toISOString(),
  };
}

export function resetComposableRateLimitStore() {
  bucketStore.clear();
}

export function buildRateLimitHeaders(
  result: RateLimitCheckResult,
): Record<string, string> {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": result.resetAtIso,
    ...(result.retryAfterSeconds > 0
      ? { "Retry-After": String(result.retryAfterSeconds) }
      : {}),
  };
}
