"use client";

/**
 * Synchronous same-tab + cross-tab action lock for Studio mutations
 * (scheduling, queuing, article creation, rescheduling).
 *
 * Prevents duplicate execution from:
 * - Rapid double-clicks within the same React render tick
 * - Repeated clicks during slow network responses or transient errors
 * - Concurrent clicks across multiple open browser tabs
 */

const LOCK_PREFIX = "studio:action-lock:";
const inMemoryLocks = new Set<string>();

function storageKey(lockKey: string): string {
  return `${LOCK_PREFIX}${lockKey}`;
}

/**
 * Attempts to synchronously acquire an exclusive lock for `lockKey`.
 * Returns a `release()` callback on success, or `null` if another click/tab
 * already holds an active lease.
 */
export function tryAcquireStudioActionLock(
  lockKey: string,
  ttlMs = 15_000,
): (() => void) | null {
  if (!lockKey) return () => {};
  if (inMemoryLocks.has(lockKey)) return null;

  const now = Date.now();
  const key = storageKey(lockKey);
  const token = `${now}-${Math.random().toString(36).slice(2, 10)}`;

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as { expiresAt?: number; token?: string };
        if (typeof parsed.expiresAt === "number" && parsed.expiresAt > now) {
          return null;
        }
      }
      window.localStorage.setItem(
        key,
        JSON.stringify({ token, expiresAt: now + Math.max(1_000, ttlMs) }),
      );
      // Re-read immediately to detect simultaneous cross-tab write races.
      const verify = window.localStorage.getItem(key);
      if (verify) {
        const parsed = JSON.parse(verify) as { token?: string };
        if (parsed.token && parsed.token !== token) {
          return null;
        }
      }
    } catch {
      // Restricted storage environments fall back to in-memory lock only.
    }
  }

  inMemoryLocks.add(lockKey);
  let released = false;

  return () => {
    if (released) return;
    released = true;
    inMemoryLocks.delete(lockKey);
    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw) as { token?: string };
          if (parsed.token === token) {
            window.localStorage.removeItem(key);
          }
        }
      } catch {
        // Ignore storage cleanup errors.
      }
    }
  };
}

/**
 * Runs an async mutation under a synchronous + cross-tab lock.
 */
export async function runWithStudioActionLock<T>(
  lockKey: string,
  task: () => Promise<T>,
  ttlMs = 15_000,
): Promise<{ skipped: true } | { skipped: false; value: T }> {
  const release = tryAcquireStudioActionLock(lockKey, ttlMs);
  if (!release) return { skipped: true };
  try {
    const value = await task();
    return { skipped: false, value };
  } finally {
    release();
  }
}
