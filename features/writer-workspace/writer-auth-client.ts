"use client";

import { browserAccounts, browserAuthStorageKey } from "@/features/tools-workspace/supabase";
import { runWithOfflineAutoResume } from "@/lib/studio/network-resilience";
import type { Session, SupabaseClient } from "@supabase/supabase-js";

export class WriterAuthClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryable: boolean;

  constructor(
    message: string,
    options: { status?: number; code: string; retryable?: boolean },
  ) {
    super(message);
    this.name = "WriterAuthClientError";
    this.status = options.status ?? 503;
    this.code = options.code;
    this.retryable = options.retryable ?? true;
  }
}

const refreshing = new Map<string, Promise<Session | null>>();

function readStoredAccessTokenFallback(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const key = browserAuthStorageKey();
    if (!key) return null;
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      access_token?: unknown;
      currentSession?: { access_token?: unknown };
    };
    const token =
      typeof parsed.access_token === "string"
        ? parsed.access_token
        : typeof parsed.currentSession?.access_token === "string"
          ? parsed.currentSession.access_token
          : null;
    return token && token.length > 20 ? token : null;
  } catch {
    return null;
  }
}

function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  createError: () => Error,
): Promise<T> {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) return promise;
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(createError());
    }, timeoutMs);
    promise.then(
      (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function combineSignals(
  external: AbortSignal | null | undefined,
  timeoutMs: number,
) {
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort(external?.reason ?? new DOMException("Aborted", "AbortError"));
  };

  if (external) {
    if (external.aborted) {
      onExternalAbort();
    } else {
      external.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const timer =
    !controller.signal.aborted && Number.isFinite(timeoutMs) && timeoutMs > 0
      ? setTimeout(() => {
          timedOut = true;
          controller.abort(new DOMException("Request timed out", "TimeoutError"));
        }, timeoutMs)
      : undefined;

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      if (timer !== undefined) clearTimeout(timer);
      external?.removeEventListener("abort", onExternalAbort);
    },
  };
}

function refreshWriterSession(client: SupabaseClient, original: Session): Promise<Session | null> {
  const key = original.access_token;
  let pending = refreshing.get(key);
  if (!pending) {
    pending = withTimeout(
      (async () => {
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        const current = data.session;
        if (!current || current.user.id !== original.user.id) return null;
        if (current.access_token !== original.access_token) return current;
        const result = await client.auth.refreshSession();
        if (!result.error) {
          const session = result.data.session;
          return session?.user.id === original.user.id ? session : null;
        }
        // Another tab or WorkspaceProvider may have just rotated the refresh token.
        // Wait briefly and re-read local session storage before treating it as failed.
        await new Promise((resolve) => setTimeout(resolve, 180));
        const retryRead = await client.auth.getSession().catch(() => null);
        const latest = retryRead?.data.session;
        if (
          latest &&
          latest.user.id === original.user.id &&
          latest.access_token !== original.access_token
        ) {
          return latest;
        }
        throw result.error;
      })(),
      8_000,
      sessionUnavailable,
    ).finally(() => refreshing.delete(key));
    refreshing.set(key, pending);
  }
  return pending;
}

function sessionUnavailable() {
  return new WriterAuthClientError(
    "Studio couldn’t verify your session right now. Try again in a moment.",
    { status: 503, code: "writer_auth_unavailable", retryable: true },
  );
}

function fetchTimedOut() {
  return new WriterAuthClientError(
    "The background writing service timed out or could not be reached.",
    { status: 0, code: "writer_timeout", retryable: true },
  );
}

async function boundedFetch(
  input: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const combined = combineSignals(init.signal, timeoutMs);
  try {
    return await fetch(input, { ...init, signal: combined.signal });
  } catch (error) {
    if (init.signal?.aborted) throw error;
    if (combined.didTimeout()) throw fetchTimedOut();
    throw error;
  } finally {
    combined.cleanup();
  }
}

export async function writerAuthorizedFetch(
  input: string,
  init: RequestInit = {},
  getClient = browserAccounts,
  options?: {
    timeoutMs?: number;
    autoResumeOnOffline?: boolean;
    resumeLabel?: string;
    onWaitingForReconnect?: () => void;
    onResumed?: () => void;
  },
): Promise<Response> {
  const execute = async (): Promise<Response> => {
    let client: Awaited<ReturnType<typeof getClient>>;
    try {
      client = await withTimeout(getClient(), 5_000, sessionUnavailable);
    } catch {
      throw sessionUnavailable();
    }
    let get: Awaited<ReturnType<SupabaseClient["auth"]["getSession"]>> | undefined;
    if (client) {
      try {
        get = await withTimeout(client.auth.getSession(), 5_000, sessionUnavailable);
      } catch {
        throw sessionUnavailable();
      }
    }
    if (get?.error) throw sessionUnavailable();
    let session = get?.data.session ?? null;

    // Proactively recover or refresh if the in-memory session is missing or near expiry
    if (client && (!session?.access_token || (typeof session.expires_at === "number" && session.expires_at * 1000 <= Date.now() + 30_000))) {
      try {
        if (session?.access_token) {
          const refreshed = await refreshWriterSession(client, session);
          if (refreshed?.access_token) session = refreshed;
        } else {
          const refreshed = await withTimeout<Awaited<ReturnType<SupabaseClient["auth"]["refreshSession"]>>>(
            client.auth.refreshSession(),
            6_000,
            sessionUnavailable,
          );
          if (!refreshed.error && refreshed.data.session?.access_token) {
            session = refreshed.data.session;
          }
        }
      } catch {
        // Fall through and let the server response decide if a retry is needed
      }
    }

    const accessToken = session?.access_token || readStoredAccessTokenFallback();
    const headers = new Headers(init.headers);
    if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
    init.signal?.throwIfAborted();

    const method = (init.method ?? "GET").toUpperCase();
    const timeoutMs = options?.timeoutMs ?? (method === "GET" || method === "HEAD" ? 12_000 : 25_000);
    const response = await boundedFetch(input, { ...init, headers }, timeoutMs);
    if (!client || response.status !== 401) return response;

    const failure = await response.clone().json().catch(() => null);
    if (failure?.code !== "writer_session_expired" && failure?.code !== "writer_session_missing") {
      return response;
    }
    init.signal?.throwIfAborted();
    let renewed: Session | null = null;
    try {
      if (session?.access_token) {
        renewed = await refreshWriterSession(client, session);
      } else {
        const refreshed = await withTimeout<Awaited<ReturnType<SupabaseClient["auth"]["refreshSession"]>>>(
          client.auth.refreshSession(),
          8_000,
          sessionUnavailable,
        );
        if (!refreshed.error && refreshed.data.session?.access_token) {
          renewed = refreshed.data.session;
        }
      }
    } catch (error) {
      const status = (error as { status?: number } | null)?.status;
      if (status === 400 || status === 401 || status === 403) return response;
      throw sessionUnavailable();
    }
    if (!renewed?.access_token) return response;
    init.signal?.throwIfAborted();
    headers.set("Authorization", `Bearer ${renewed.access_token}`);
    // This response is issued by the authorization guard before any article mutation starts.
    return boundedFetch(input, { ...init, headers }, timeoutMs);
  };

  if (options?.autoResumeOnOffline === false) {
    return execute();
  }

  return runWithOfflineAutoResume(execute, {
    label: options?.resumeLabel || "Studio request",
    signal: init.signal,
    maxOfflineWaitMs: 90_000,
    maxRetries: 1,
    onWaitingForReconnect: options?.onWaitingForReconnect,
    onResumed: options?.onResumed,
  });
}
