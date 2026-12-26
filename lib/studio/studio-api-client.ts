"use client";

import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { runWithOfflineAutoResume } from "@/lib/studio/network-resilience";

/**
 * Resilient Client API Fetcher for /api/studio/* endpoints.
 * - Auto-attaches a unique Idempotency-Key on POST mutations to prevent duplicate submissions
 * - Enforces clean AbortController timeouts
 * - Normalizes standardized `{ ok: false, code, message, retryable, retryAfterSec }` envelopes
 */

export interface StudioApiClientError {
  code: string;
  message: string;
  status: number;
  retryable: boolean;
  retryAfterSec?: number;
}

export type StudioApiResult<T> =
  | { ok: true; data: T; status: number }
  | { ok: false; error: StudioApiClientError };

export interface StudioApiRequestOptions {
  timeoutMs?: number;
  idempotencyKey?: string;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export function createIdempotencyKey(prefix = "studio"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function parseJsonSafe(res: Response): Promise<Record<string, unknown> | null> {
  try {
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function buildClientError(
  status: number,
  payload: Record<string, unknown> | null,
  retryAfterHeader: string | null,
): StudioApiClientError {
  const code =
    typeof payload?.code === "string" && payload.code
      ? payload.code
      : status === 429
        ? "RATE_LIMITED"
        : status >= 500
          ? "UPSTREAM_UNAVAILABLE"
          : "REQUEST_FAILED";

  const message =
    (typeof payload?.message === "string" && payload.message) ||
    (typeof payload?.error === "string" && payload.error) ||
    (status === 429
      ? "Too many requests right now. Please wait a moment and retry."
      : status >= 500
        ? "The Studio service hit a temporary snag. Please retry."
        : "Unable to complete that request. Please check your input and try again.");

  const headerSec = retryAfterHeader ? Number.parseInt(retryAfterHeader, 10) : NaN;
  const payloadSec =
    typeof payload?.retryAfterSec === "number" ? payload.retryAfterSec : NaN;
  const retryAfterSec = Number.isFinite(payloadSec)
    ? payloadSec
    : Number.isFinite(headerSec) && headerSec > 0
      ? headerSec
      : undefined;

  const retryable =
    typeof payload?.retryable === "boolean"
      ? payload.retryable
      : status === 408 || status === 429 || status >= 500;

  return {
    code,
    message,
    status,
    retryable,
    ...(retryAfterSec ? { retryAfterSec } : {}),
  };
}

export async function studioApiPost<TResponse>(
  url: string,
  body: unknown,
  options: StudioApiRequestOptions = {},
): Promise<StudioApiResult<TResponse>> {
  const timeoutMs = Math.min(Math.max(options.timeoutMs ?? 35_000, 3_000), 90_000);
  const idempotencyKey = options.idempotencyKey || createIdempotencyKey("post");

  try {
    const res = await runWithOfflineAutoResume(
      async () => {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), timeoutMs);
        const onExternalAbort = () => controller.abort();
        options.signal?.addEventListener("abort", onExternalAbort, { once: true });
        try {
          return await authorizedWebsiteFetch(url, {
            method: "POST",
            signal: controller.signal,
            headers: {
              "Content-Type": "application/json",
              "Idempotency-Key": idempotencyKey,
              ...(options.headers || {}),
            },
            body: JSON.stringify(body),
          });
        } finally {
          window.clearTimeout(timer);
          options.signal?.removeEventListener("abort", onExternalAbort);
        }
      },
      {
        label: "Studio action",
        signal: options.signal,
        maxOfflineWaitMs: 90_000,
        maxRetries: 1,
      },
    );

    const payload = await parseJsonSafe(res);
    if (!res.ok || payload?.ok === false) {
      return {
        ok: false,
        error: buildClientError(res.status, payload, res.headers.get("retry-after")),
      };
    }

    return {
      ok: true,
      data: (payload ?? {}) as TResponse,
      status: res.status,
    };
  } catch (err) {
    const isAbort =
      err instanceof DOMException && err.name === "AbortError";
    return {
      ok: false,
      error: {
        code: isAbort ? "UPSTREAM_TIMEOUT" : "NETWORK_ERROR",
        message: isAbort
          ? "The request took longer than expected. Click Retry to try again."
          : "Network connection interrupted. Check your connection and retry.",
        status: isAbort ? 408 : 0,
        retryable: true,
      },
    };
  }
}

export async function studioApiGet<TResponse>(
  url: string,
  options: Omit<StudioApiRequestOptions, "idempotencyKey"> = {},
): Promise<StudioApiResult<TResponse>> {
  const timeoutMs = Math.min(Math.max(options.timeoutMs ?? 20_000, 3_000), 60_000);

  try {
    const res = await runWithOfflineAutoResume(
      async () => {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), timeoutMs);
        const onExternalAbort = () => controller.abort();
        options.signal?.addEventListener("abort", onExternalAbort, { once: true });
        try {
          return await authorizedWebsiteFetch(url, {
            method: "GET",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
              ...(options.headers || {}),
            },
          });
        } finally {
          window.clearTimeout(timer);
          options.signal?.removeEventListener("abort", onExternalAbort);
        }
      },
      {
        label: "Loading Studio data",
        signal: options.signal,
        maxOfflineWaitMs: 60_000,
        maxRetries: 1,
      },
    );

    const payload = await parseJsonSafe(res);
    if (!res.ok || payload?.ok === false) {
      return {
        ok: false,
        error: buildClientError(res.status, payload, res.headers.get("retry-after")),
      };
    }

    return {
      ok: true,
      data: (payload ?? {}) as TResponse,
      status: res.status,
    };
  } catch (err) {
    const isAbort =
      err instanceof DOMException && err.name === "AbortError";
    return {
      ok: false,
      error: {
        code: isAbort ? "UPSTREAM_TIMEOUT" : "NETWORK_ERROR",
        message: isAbort
          ? "Loading took longer than expected. Click Retry to refresh."
          : "Network connection interrupted. Please retry.",
        status: isAbort ? 408 : 0,
        retryable: true,
      },
    };
  }
}
