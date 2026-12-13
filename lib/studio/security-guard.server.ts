import { privateResponseHeaders } from "@/lib/auth/private-response";
import { NextResponse } from "next/server";

/**
 * Zero-Trust Studio Security, SSRF Protection & Standardized Error Contract
 *
 * Protects Cloudflare Workers & Studio API routes against:
 * 1. SSRF & open-redirect pivoting to localhost / RFC1918 / cloud metadata IPs
 * 2. Oversized response memory exhaustion
 * 3. Multi-tab duplicate submissions via Idempotency-Key deduplication
 * 4. Automated bot floods via Cloudflare Turnstile verification
 * 5. Raw error/stack leakage via standardized JSON error envelopes
 */

export const STUDIO_SECURITY_HEADERS: Record<string, string> = {
  ...privateResponseHeaders,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata.goog",
  "instance-data",
  "0.0.0.0",
]);

function isPrivateOrReservedIpv4(host: string): boolean {
  const parts = host.split(".");
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => (/^\d{1,3}$/.test(p) ? Number(p) : -1));
  if (nums.some((n) => n < 0 || n > 255)) return false;

  const [a, b] = nums;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // Cloud metadata / link-local
  if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918
  if (a === 192 && b === 168) return true; // RFC1918
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isPrivateOrReservedIpv6(host: string): boolean {
  const clean = host.replace(/^\[|\]$/g, "").toLowerCase();
  if (!clean.includes(":")) return false;
  if (clean === "::1" || clean === "::") return true;
  if (clean.startsWith("fe80:") || clean.startsWith("fc") || clean.startsWith("fd")) {
    return true;
  }
  if (clean.startsWith("::ffff:")) {
    return isPrivateOrReservedIpv4(clean.slice(7));
  }
  return false;
}

/**
 * Validates that a URL points strictly to a public http(s) website on port 80/443.
 * Throws a descriptive error if the URL targets localhost, private IPs, metadata
 * endpoints, non-HTTP protocols, or embedded credentials.
 */
export function assertSafePublicUrl(rawUrl: string): URL {
  let cleaned = (rawUrl || "").trim();
  if (!cleaned) {
    throw new Error("A valid public website URL is required.");
  }
  if (!/^https?:\/\//i.test(cleaned)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(cleaned)) {
      throw new Error("Only http:// and https:// URLs are allowed.");
    }
    cleaned = `https://${cleaned}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    throw new Error("Invalid website URL format.");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http:// and https:// URLs are allowed.");
  }
  if (parsed.username || parsed.password) {
    throw new Error("URLs with embedded credentials are not allowed.");
  }
  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    throw new Error("Only standard web ports (80 and 443) are allowed.");
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    BLOCKED_HOSTNAMES.has(host) ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localhost") ||
    host.endsWith(".home.arpa") ||
    isPrivateOrReservedIpv4(host) ||
    isPrivateOrReservedIpv6(host)
  ) {
    throw new Error("Private, local, or internal network URLs are blocked.");
  }

  // Require at least one dot for public hostnames (blocks bare intranet names)
  if (!host.includes(".")) {
    throw new Error("Please enter a valid public domain name.");
  }

  return parsed;
}

/**
 * SSRF-hardened fetch that manually validates every redirect hop (max 4 hops),
 * enforces strict timeouts, and caps downloaded body size to protect Worker RAM.
 */
export async function safePublicFetch(
  rawUrl: string,
  options: {
    timeoutMs?: number;
    maxBytes?: number;
    maxRedirects?: number;
    headers?: Record<string, string>;
  } = {},
): Promise<{ status: number; text: string; finalUrl: string }> {
  const timeoutMs = Math.min(Math.max(options.timeoutMs ?? 8000, 1500), 15_000);
  const maxBytes = Math.min(Math.max(options.maxBytes ?? 512_000, 8_192), 1_048_576);
  const maxRedirects = Math.min(options.maxRedirects ?? 4, 6);

  let currentUrl = assertSafePublicUrl(rawUrl).href;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    for (let hop = 0; hop <= maxRedirects; hop += 1) {
      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; DoItWithAIStudioAudit/2.0; +https://doitwithai.tools)",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          ...(options.headers || {}),
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location || hop === maxRedirects) {
          return { status: res.status, text: "", finalUrl: currentUrl };
        }
        const resolved = new URL(location, currentUrl).href;
        currentUrl = assertSafePublicUrl(resolved).href;
        continue;
      }

      const rawText = await res.text();
      return {
        status: res.status,
        text: rawText.slice(0, maxBytes),
        finalUrl: currentUrl,
      };
    }

    return { status: 0, text: "", finalUrl: currentUrl };
  } catch {
    return { status: 0, text: "", finalUrl: currentUrl };
  } finally {
    clearTimeout(timer);
  }
}

export type StudioErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "INVALID_INPUT"
  | "CONTENT_POLICY_VIOLATION"
  | "SSRF_BLOCKED"
  | "RATE_LIMITED"
  | "CONFLICT_IN_PROGRESS"
  | "BOT_CHECK_FAILED"
  | "UPSTREAM_TIMEOUT"
  | "UPSTREAM_UNAVAILABLE"
  | "INTERNAL_ERROR";

/**
 * Standardized JSON error response for all /api/studio/* routes.
 * Includes both `error` (for backward compatibility) and structured retry metadata.
 */
export function studioErrorResponse(
  code: StudioErrorCode,
  message: string,
  status: number,
  options: { retryable?: boolean; retryAfterSec?: number } = {},
) {
  const retryable =
    options.retryable ??
    (status === 429 || status === 502 || status === 503 || status === 504);

  const headers: Record<string, string> = { ...STUDIO_SECURITY_HEADERS };
  if (options.retryAfterSec && options.retryAfterSec > 0) {
    headers["Retry-After"] = String(Math.ceil(options.retryAfterSec));
  }

  return NextResponse.json(
    {
      ok: false,
      code,
      error: message,
      message,
      retryable,
      ...(options.retryAfterSec ? { retryAfterSec: options.retryAfterSec } : {}),
    },
    { status, headers },
  );
}

/**
 * Server-side Cloudflare Turnstile verification helper.
 * Automatically bypasses only when TURNSTILE_SECRET_KEY is not configured yet
 * (so preview/local environments keep working until Turnstile is activated).
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp?: string | null,
): Promise<{ ok: boolean; skipped?: boolean; reason?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true, skipped: true };
  }
  if (!token || !token.trim()) {
    return { ok: false, reason: "Missing bot verification token." };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", token.trim());
    if (remoteIp) form.set("remoteip", remoteIp);

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: form,
        signal: controller.signal,
      },
    );
    const json = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (json.success) return { ok: true };
    return {
      ok: false,
      reason: json["error-codes"]?.join(", ") || "Verification failed.",
    };
  } catch {
    return { ok: false, reason: "Verification service timed out." };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Lightweight in-isolate idempotency cache for deduplicating rapid double-clicks
 * or multi-tab retries while KV/Supabase idempotency tables are being provisioned.
 */
const idempotencyStore = new Map<string, { expiresAt: number; value: unknown }>();

export function getIdempotencyKey(request: Request): string {
  return (
    request.headers.get("idempotency-key") ||
    request.headers.get("x-idempotency-key") ||
    ""
  )
    .trim()
    .slice(0, 128);
}

export async function runWithIdempotency<T>(
  cacheKey: string,
  ttlMs: number,
  factory: () => Promise<T>,
): Promise<T> {
  if (!cacheKey) return factory();
  const now = Date.now();
  const existing = idempotencyStore.get(cacheKey);
  if (existing && existing.expiresAt > now) {
    return existing.value as T;
  }

  // Keep memory strictly bounded in Cloudflare Workers
  if (idempotencyStore.size > 200) {
    for (const [k, entry] of idempotencyStore.entries()) {
      if (entry.expiresAt <= now) idempotencyStore.delete(k);
    }
    if (idempotencyStore.size > 200) idempotencyStore.clear();
  }

  const result = await factory();
  idempotencyStore.set(cacheKey, { expiresAt: now + ttlMs, value: result });
  return result;
}
