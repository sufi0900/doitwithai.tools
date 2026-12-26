"use client";

/**
 * Platform-Wide Network Disconnect Detection & Auto-Resume Engine
 * (Website + Studio)
 *
 * Guarantees:
 * 1. ZERO background polling or Supabase egress while online and healthy.
 * 2. Detects BOTH browser `offline` events AND silent network drops (when Wi-Fi
 *    stays connected but internet drops and `fetch()` throws TypeError/NetworkError).
 * 3. Verifies true server reachability via zero-cost edge `/api/studio/time` before
 *    declaring connection restored (prevents false positives on captive portals).
 * 4. Automatically wakes every paused `waitForOnline()` caller (uploads, API calls,
 *    interview questions, Brand Vault saves, Studio actions) and dispatches
 *    `doitwithai:network-restored` so loading/polling states resume seamlessly.
 */

export type NetworkConnectivityStatus =
  | "online"
  | "offline"
  | "reconnecting"
  | "restored";

export interface NetworkResilienceSnapshot {
  status: NetworkConnectivityStatus;
  pendingCount: number;
  pendingLabel: string | null;
  lastOfflineAt: number | null;
  lastRestoredAt: number | null;
}

export const NETWORK_RESTORED_EVENT = "doitwithai:network-restored";

type StateListener = (snapshot: NetworkResilienceSnapshot) => void;

interface PendingTask {
  id: number;
  label: string;
}

let status: NetworkConnectivityStatus = "online";
let lastOfflineAt: number | null = null;
let lastRestoredAt: number | null = null;
let installed = false;
let probeTimer: ReturnType<typeof setTimeout> | null = null;
let restoredClearTimer: ReturnType<typeof setTimeout> | null = null;
let probeInFlight: Promise<boolean> | null = null;
let consecutiveProbeFailures = 0;
let nextTaskId = 1;

const pendingTasks = new Map<number, PendingTask>();
const stateListeners = new Set<StateListener>();
const onlineWaiters = new Set<() => void>();

function getSnapshot(): NetworkResilienceSnapshot {
  const firstTask = pendingTasks.values().next().value as PendingTask | undefined;
  return {
    status,
    pendingCount: pendingTasks.size,
    pendingLabel: firstTask?.label ?? null,
    lastOfflineAt,
    lastRestoredAt,
  };
}

function emitState() {
  const snap = getSnapshot();
  stateListeners.forEach((listener) => {
    try {
      listener(snap);
    } catch {
      /* isolate listener errors */
    }
  });
}

function clearTimers() {
  if (probeTimer !== null) {
    clearTimeout(probeTimer);
    probeTimer = null;
  }
}

function scheduleNextProbe() {
  clearTimers();
  if (typeof window === "undefined") return;
  if (status === "online" || status === "restored") return;
  // Adaptive backoff: 2.2s -> 3.5s -> 5s -> 6s max
  const delayMs =
    consecutiveProbeFailures <= 1
      ? 2_200
      : consecutiveProbeFailures <= 3
        ? 3_500
        : consecutiveProbeFailures <= 6
          ? 5_000
          : 6_000;

  probeTimer = setTimeout(() => {
    probeTimer = null;
    if (typeof document !== "undefined" && document.hidden) {
      // Pause background probes while tab is hidden; visibilitychange resumes immediately
      return;
    }
    void probeAndRecover();
  }, delayMs);
}

/**
 * Classifies whether an unknown thrown error represents a genuine network/connectivity
 * failure (vs. a normal HTTP 4xx/5xx error or an intentional user AbortError).
 */
export function isNetworkError(error: unknown, externalSignal?: AbortSignal | null): boolean {
  if (externalSignal?.aborted) return false;
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return true;
  }
  if (!error) return false;

  if (error instanceof DOMException) {
    // Explicit user abort is NOT a network drop; TimeoutError might be a dropped link if offline
    if (error.name === "AbortError") return false;
  }

  const msg =
    error instanceof Error
      ? `${error.name} ${error.message}`.toLowerCase()
      : String(error).toLowerCase();

  if (
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed") ||
    msg.includes("load failed") ||
    msg.includes("err_internet_disconnected") ||
    msg.includes("err_network_changed") ||
    msg.includes("err_name_not_resolved") ||
    msg.includes("err_connection_reset") ||
    msg.includes("err_connection_refused") ||
    msg.includes("err_address_unreachable") ||
    msg.includes("internet connection appears to be offline") ||
    msg.includes("the network connection was lost")
  ) {
    return true;
  }

  // Standard browser fetch network failure is TypeError with no status
  if (error instanceof TypeError && /fetch|network|load/i.test(error.message)) {
    return true;
  }

  return false;
}

/**
 * Verifies real server reachability against the zero-cost edge `/api/studio/time` endpoint.
 */
export async function verifyInternetReachable(timeoutMs = 3_500): Promise<boolean> {
  if (typeof window === "undefined") return true;
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`/api/studio/time?ping=${Date.now()}`, {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
      signal: controller.signal,
    });
    return res.ok || (res.status >= 200 && res.status < 500);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function markRestored() {
  clearTimers();
  consecutiveProbeFailures = 0;
  const wasOffline = status === "offline" || status === "reconnecting";
  lastRestoredAt = Date.now();
  status = wasOffline ? "restored" : "online";
  emitState();

  // Wake all waiting async operations immediately so they resume from where they paused
  const waiters = Array.from(onlineWaiters);
  onlineWaiters.clear();
  for (const wake of waiters) {
    try {
      wake();
    } catch {
      /* ignore */
    }
  }

  if (wasOffline && typeof window !== "undefined") {
    try {
      window.dispatchEvent(
        new CustomEvent(NETWORK_RESTORED_EVENT, {
          detail: { restoredAt: lastRestoredAt, offlineDurationMs: lastOfflineAt ? lastRestoredAt - lastOfflineAt : 0 },
        }),
      );
    } catch {
      /* ignore */
    }
  }

  if (restoredClearTimer !== null) {
    clearTimeout(restoredClearTimer);
  }
  if (status === "restored") {
    restoredClearTimer = setTimeout(() => {
      restoredClearTimer = null;
      if (status === "restored") {
        status = "online";
        emitState();
      }
    }, 3_000);
  }
}

/**
 * Actively probes connectivity and transitions back to online/restored as soon as reachable.
 */
export async function probeAndRecover(): Promise<boolean> {
  if (typeof window === "undefined") return true;
  if (probeInFlight) return probeInFlight;

  probeInFlight = (async () => {
    if (status === "offline") {
      status = "reconnecting";
      emitState();
    }
    const ok = await verifyInternetReachable(3_500);
    if (ok) {
      markRestored();
      return true;
    }
    consecutiveProbeFailures += 1;
    status = "offline";
    if (!lastOfflineAt) lastOfflineAt = Date.now();
    emitState();
    scheduleNextProbe();
    return false;
  })().finally(() => {
    probeInFlight = null;
  });

  return probeInFlight;
}

/**
 * Reports an observed network failure from any fetch/upload layer so the global monitor
 * immediately enters offline/reconnecting recovery even if `navigator.onLine` is stale.
 */
export function reportNetworkFailure(): void {
  if (typeof window === "undefined") return;
  if (restoredClearTimer !== null) {
    clearTimeout(restoredClearTimer);
    restoredClearTimer = null;
  }
  if (status === "online" || status === "restored") {
    status = "offline";
    lastOfflineAt = Date.now();
    consecutiveProbeFailures = 0;
    emitState();
    scheduleNextProbe();
  } else if (!probeTimer && !probeInFlight) {
    scheduleNextProbe();
  }
}

/**
 * Installs global window online/offline/visibility listeners once per browser tab.
 */
export function installGlobalNetworkResilience(): () => void {
  if (typeof window === "undefined") return () => {};
  if (installed) return () => {};
  installed = true;

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    status = "offline";
    lastOfflineAt = Date.now();
    emitState();
    scheduleNextProbe();
  }

  const handleOffline = () => {
    reportNetworkFailure();
  };

  const handleOnline = () => {
    // Always verify actual reachability before resolving paused tasks
    void probeAndRecover();
  };

  const handleVisibilityOrFocus = () => {
    if (typeof document !== "undefined" && document.hidden) return;
    if (status === "offline" || status === "reconnecting") {
      void probeAndRecover();
    }
  };

  window.addEventListener("offline", handleOffline);
  window.addEventListener("online", handleOnline);
  window.addEventListener("focus", handleVisibilityOrFocus);
  document.addEventListener("visibilitychange", handleVisibilityOrFocus);

  return () => {
    installed = false;
    clearTimers();
    if (restoredClearTimer !== null) {
      clearTimeout(restoredClearTimer);
      restoredClearTimer = null;
    }
    window.removeEventListener("offline", handleOffline);
    window.removeEventListener("online", handleOnline);
    window.removeEventListener("focus", handleVisibilityOrFocus);
    document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
  };
}

export function getNetworkResilienceSnapshot(): NetworkResilienceSnapshot {
  return getSnapshot();
}

export function subscribeNetworkStatus(listener: StateListener): () => void {
  stateListeners.add(listener);
  listener(getSnapshot());
  return () => {
    stateListeners.delete(listener);
  };
}

export function onNetworkRestored(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => {
    try {
      callback();
    } catch {
      /* ignore */
    }
  };
  window.addEventListener(NETWORK_RESTORED_EVENT, handler);
  return () => {
    window.removeEventListener(NETWORK_RESTORED_EVENT, handler);
  };
}

/**
 * Registers an in-flight paused operation so the floating status bar shows the user
 * that their action is safely paused and will auto-resume upon reconnection.
 */
export function trackPendingNetworkResume(label: string): () => void {
  const id = nextTaskId++;
  pendingTasks.set(id, { id, label });
  emitState();
  return () => {
    if (pendingTasks.delete(id)) {
      emitState();
    }
  };
}

/**
 * Suspends execution until verified internet connectivity is restored (or until
 * `signal` aborts / `maxWaitMs` expires). Returns `true` when back online, `false` on timeout/abort.
 */
export async function waitForOnline(
  signal?: AbortSignal | null,
  maxWaitMs = 90_000,
): Promise<boolean> {
  if (typeof window === "undefined") return true;
  if (signal?.aborted) return false;

  // If browser claims online and we aren't currently marked offline, do a fast reachability check
  if (status === "online" || status === "restored") {
    const ok = await verifyInternetReachable(2_500);
    if (ok) return true;
    reportNetworkFailure();
  } else {
    scheduleNextProbe();
  }

  return new Promise<boolean>((resolve) => {
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      onlineWaiters.delete(onWake);
      if (timer !== null) clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    };

    const onWake = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(true);
    };

    const onAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(false);
    };

    onlineWaiters.add(onWake);
    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener("abort", onAbort, { once: true });
    }

    if (Number.isFinite(maxWaitMs) && maxWaitMs > 0) {
      timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(false);
      }, maxWaitMs);
    }
  });
}

/**
 * Wraps any async network operation so that if a genuine network disconnect happens
 * mid-flight (or before starting), it pauses cleanly, displays status in the global
 * network monitor, waits for verified reconnect, and automatically resumes.
 */
export async function runWithOfflineAutoResume<T>(
  operation: () => Promise<T>,
  options: {
    label?: string;
    signal?: AbortSignal | null;
    maxOfflineWaitMs?: number;
    maxRetries?: number;
    onWaitingForReconnect?: () => void;
    onResumed?: () => void;
  } = {},
): Promise<T> {
  const maxRetries = options.maxRetries ?? 1;
  const maxOfflineWaitMs = options.maxOfflineWaitMs ?? 90_000;
  let attempt = 0;

  while (true) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      reportNetworkFailure();
      const release = trackPendingNetworkResume(options.label || "Resuming request");
      options.onWaitingForReconnect?.();
      try {
        const back = await waitForOnline(options.signal, maxOfflineWaitMs);
        if (!back) {
          throw new Error("Connection is still offline. Please check your internet and retry.");
        }
        options.onResumed?.();
      } finally {
        release();
      }
    }

    try {
      return await operation();
    } catch (err) {
      if (attempt >= maxRetries || !isNetworkError(err, options.signal)) {
        throw err;
      }
      attempt += 1;
      reportNetworkFailure();
      const release = trackPendingNetworkResume(options.label || "Resuming request");
      options.onWaitingForReconnect?.();
      try {
        const back = await waitForOnline(options.signal, maxOfflineWaitMs);
        if (!back) {
          throw err;
        }
        options.onResumed?.();
      } finally {
        release();
      }
    }
  }
}
