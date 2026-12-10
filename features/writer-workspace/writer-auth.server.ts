import { privateResponseHeaders } from "@/lib/auth/private-response";
import { createClient } from "@supabase/supabase-js";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { NextRequest } from "next/server";

type AuthConfig = { url: string; key: string };
type AuthResult = { userId: string } | { failure: "expired" | "anonymous" | "unavailable" };

// Matches wrangler.jsonc `previews.vars` so *.workers.dev previews still verify
// preview-issued JWTs even when `keep_vars: true` injects production Worker vars at runtime.
const PREVIEW_SUPABASE_CONFIG: AuthConfig = {
  url: "https://xsxrriejjnxjkbffwdxh.supabase.co",
  key: "sb_publishable_pamlxeiKiGNjXxIk3KHt5Q__LbiT1l6",
};

function normalizeOrigin(url: string): string {
  try {
    return new URL(url.trim()).origin.toLowerCase();
  } catch {
    return "";
  }
}

function isPreviewOrLocalRequest(request: NextRequest): boolean {
  try {
    const rawHost =
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      request.nextUrl.hostname ||
      "";
    const host = rawHost.split(",")[0]!.split(":")[0]!.trim().toLowerCase();
    return (
      host.endsWith(".workers.dev") ||
      host === "localhost" ||
      host === "127.0.0.1"
    );
  } catch {
    return false;
  }
}

function configsFrom(env: Record<string, unknown> | undefined): AuthConfig[] {
  if (!env) return [];
  const results: AuthConfig[] = [];
  const pairs: Array<[unknown, unknown]> = [
    [env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY],
    [env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY],
    [env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY],
    [env.SUPABASE_URL, env.SUPABASE_ANON_KEY],
  ];
  for (const [url, key] of pairs) {
    if (typeof url === "string" && url.trim() && typeof key === "string" && key.trim()) {
      results.push({ url: url.trim(), key: key.trim() });
    }
  }
  return results;
}

function dedupeConfigs(configs: AuthConfig[]): AuthConfig[] {
  const seen = new Set<string>();
  const out: AuthConfig[] = [];
  for (const cfg of configs) {
    const k = `${normalizeOrigin(cfg.url)}|${cfg.key}`;
    if (!seen.has(k)) {
      seen.add(k);
      out.push(cfg);
    }
  }
  return out;
}

/**
 * Reads the unverified JWT `iss` origin strictly to pick which of our OWN
 * trusted configured Supabase environments (preview vs. production) issued the token.
 * Never trusts an arbitrary unconfigured URL.
 */
function extractJwtIssuerOrigin(token: string): string {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return "";
    const base64 = parts[1]!.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const decoded =
      typeof atob === "function"
        ? atob(padded)
        : Buffer.from(padded, "base64").toString("utf8");
    const payload = JSON.parse(decoded) as { iss?: unknown };
    return typeof payload.iss === "string" ? normalizeOrigin(payload.iss) : "";
  } catch {
    return "";
  }
}

async function writerAuthConfigs(includePreviewFallback: boolean): Promise<AuthConfig[]> {
  // Collect all trusted configs: Cloudflare runtime bindings first, then process.env,
  // then Next.js build-inlined NEXT_PUBLIC_* values, plus preview fallback on *.workers.dev.
  const collected: AuthConfig[] = [];
  try {
    collected.push(...configsFrom(getCloudflareContext().env as Record<string, unknown>));
  } catch {
    // Node development and tests supply the same settings via process.env.
  }
  collected.push(...configsFrom(process.env));
  collected.push(
    ...configsFrom({
      NEXT_PUBLIC_SUPABASE_URL: process.env.__BUILD_SUPABASE_URL__,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.__BUILD_SUPABASE_PUBLISHABLE_KEY__,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.__BUILD_SUPABASE_ANON_KEY__,
    }),
    ...configsFrom({
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    }),
  );
  if (includePreviewFallback) {
    collected.push(PREVIEW_SUPABASE_CONFIG);
  }
  return dedupeConfigs(collected);
}

const verifying = new Map<string, Promise<AuthResult>>();
const expiredCodes = new Set(["bad_jwt", "session_expired", "session_not_found", "user_not_found"]);

async function verifyToken(config: AuthConfig, token: string): Promise<AuthResult> {
  // Use the Supabase SDK transport for the user lookup, including its gateway headers
  // and response decoding. Session refresh remains the responsibility of the browser.
  let gatewayCode: string | null = null;
  const client = createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      fetch: async (input, init) => {
        const response = await fetch(input, {
          ...init,
          cache: "no-store",
          signal: AbortSignal.timeout(8_000),
        });
        gatewayCode = response.headers.get("x-sb-error-code");
        return response;
      },
    },
  });
  const { data: { user }, error } = await client.auth.getUser(token);
  if (error) {
    if ((error.code && expiredCodes.has(error.code)) || (gatewayCode && expiredCodes.has(gatewayCode))) {
      return { failure: "expired" };
    }
    return { failure: "unavailable" };
  }
  if (user?.is_anonymous === true) return { failure: "anonymous" };
  if (typeof user?.id !== "string" || !user.id) return { failure: "unavailable" };
  return { userId: user.id };
}

function verifyOnce(config: AuthConfig, token: string): Promise<AuthResult> {
  const key = JSON.stringify([config.url, config.key, token]);
  let pending = verifying.get(key);
  if (!pending) {
    // Coalesce polling and generation requests that arrive together. A later request revalidates.
    pending = verifyToken(config, token).catch(() => ({ failure: "unavailable" } as const))
      .finally(() => verifying.delete(key));
    verifying.set(key, pending);
  }
  return pending;
}

const authError = (
  status: number,
  code: string,
  error: string,
  meta?: Record<string, unknown>,
) =>
  Response.json(meta ? { code, error, ...meta } : { code, error }, {
    status,
    headers: privateResponseHeaders,
  });
const unavailable = () =>
  authError(503, "writer_auth_unavailable", "Studio couldn’t verify your session right now. Try again in a moment.");

export function requireWriterAccount(
  handler: (request: NextRequest, userId: string) => Promise<Response>,
  getConfig?: () => Promise<AuthConfig | undefined>,
) {
  return async (request: NextRequest) => {
    const isPreview = isPreviewOrLocalRequest(request);
    const rawAuth = (request.headers.get("authorization") || "").trim();
    const token = rawAuth.match(/^Bearer\s+([^\s]+)$/i)?.[1];
    if (!token) {
      return authError(
        401,
        "writer_session_missing",
        "Sign in with Google to continue writing.",
        isPreview
          ? { reason: rawAuth ? "malformed_authorization_header" : "missing_authorization_header" }
          : undefined,
      );
    }

    let candidates: AuthConfig[];
    if (getConfig) {
      const custom = await getConfig().catch(() => undefined);
      candidates = custom ? [custom] : [];
    } else {
      candidates = await writerAuthConfigs(isPreview).catch(() => []);
    }
    if (!candidates.length) return unavailable();

    // Order trusted configs so any config matching the JWT's issuer origin is verified first.
    const jwtOrigin = extractJwtIssuerOrigin(token);
    const ordered = jwtOrigin
      ? [
          ...candidates.filter((c) => normalizeOrigin(c.url) === jwtOrigin),
          ...candidates.filter((c) => normalizeOrigin(c.url) !== jwtOrigin),
        ]
      : candidates;

    let lastResult: AuthResult = { failure: "unavailable" };
    for (const config of ordered) {
      const result = await verifyOnce(config, token);
      if ("userId" in result) {
        const response = await handler(request, result.userId);
        for (const [header, value] of Object.entries(privateResponseHeaders)) {
          response.headers.set(header, value);
        }
        return response;
      }
      lastResult = result;
      if (result.failure === "anonymous") break;
      // Only stop early if this config's origin matched the JWT issuer AND Supabase
      // explicitly rejected the token itself (not an API key mismatch / unavailable error).
      if (
        result.failure === "expired" &&
        jwtOrigin &&
        normalizeOrigin(config.url) === jwtOrigin
      ) {
        break;
      }
    }

    const checkedOrigins = ordered.map((c) => normalizeOrigin(c.url));
    if (lastResult.failure === "anonymous") {
      return authError(
        401,
        "writer_session_missing",
        "Sign in with Google to continue writing.",
        isPreview ? { reason: "anonymous_supabase_user", jwtOrigin, checkedOrigins } : undefined,
      );
    }
    if (lastResult.failure === "expired") {
      return authError(
        401,
        "writer_session_expired",
        "Your writing session expired. Sign in again to continue.",
        isPreview ? { reason: "token_rejected_by_supabase", jwtOrigin, checkedOrigins } : undefined,
      );
    }
    return unavailable();
  };
}
