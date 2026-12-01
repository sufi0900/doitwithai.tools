"use client";

import { browserAccounts } from "@/features/tools-workspace/supabase";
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
        if (result.error) throw result.error;
        const session = result.data.session;
        return session?.user.id === original.user.id ? session : null;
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
  options?: { timeoutMs?: number },
): Promise<Response> {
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
  const session = get?.data.session;
  const headers = new Headers(init.headers);
  if (session) headers.set("Authorization", `Bearer ${session.access_token}`);
  init.signal?.throwIfAborted();

  const method = (init.method ?? "GET").toUpperCase();
  const timeoutMs = options?.timeoutMs ?? (method === "GET" || method === "HEAD" ? 12_000 : 25_000);
  const response = await boundedFetch(input, { ...init, headers }, timeoutMs);
  if (!client || !session || response.status !== 401) return response;

  const failure = await response.clone().json().catch(() => null);
  if (failure?.code !== "writer_session_expired") return response;
  init.signal?.throwIfAborted();
  let renewed: Session | null;
  try {
    renewed = await refreshWriterSession(client, session);
  } catch (error) {
    const status = (error as { status?: number } | null)?.status;
    if (status === 400 || status === 401 || status === 403) return response;
    throw sessionUnavailable();
  }
  if (!renewed) return response;
  init.signal?.throwIfAborted();
  headers.set("Authorization", `Bearer ${renewed.access_token}`);
  // This response is issued by the authorization guard before any article mutation starts.
  return boundedFetch(input, { ...init, headers }, timeoutMs);
}
