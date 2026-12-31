import "server-only";

import { getStudioCacheKv } from "@/lib/studio/cloudflare-bindings.server";

/**
 * Races an auxiliary DB/RAG lookup against a strict wall-clock ceiling so slow
 * optional context (Site Brain / Knowledge Vault) never pushes an interactive
 * Social Studio route near Cloudflare Workers' timeout boundary.
 */
export async function withBoundedTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  fallback: T,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise.catch(() => fallback),
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), Math.max(500, timeoutMs));
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function lockKvKey(userId: string, scopeKey: string): string {
  return `social_inflight_lock:v1:${userId}:${scopeKey}`;
}

/**
 * Per-user KV concurrency guard (anti-double-click & multi-tab LLM spam defense).
 * Fails open if KV is unavailable in local dev.
 */
export async function acquireSocialInFlightLock(
  userId: string,
  scopeKey: string,
  ttlSec = 22,
): Promise<{ acquired: boolean }> {
  try {
    const kv = await getStudioCacheKv();
    if (!kv) return { acquired: true };
    const key = lockKvKey(userId, scopeKey);
    const existing = await kv.get(key);
    if (existing) {
      const startedMs = Number(existing);
      if (Number.isFinite(startedMs) && Date.now() - startedMs < ttlSec * 1000) {
        return { acquired: false };
      }
    }
    await kv.put(key, String(Date.now()), { expirationTtl: Math.max(15, ttlSec) });
    return { acquired: true };
  } catch {
    return { acquired: true };
  }
}

export async function releaseSocialInFlightLock(
  userId: string,
  scopeKey: string,
): Promise<void> {
  try {
    const kv = await getStudioCacheKv();
    if (kv && typeof kv.delete === "function") {
      await kv.delete(lockKvKey(userId, scopeKey)).catch(() => {});
    }
  } catch {
    // non-fatal
  }
}
