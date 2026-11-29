import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { NextRequest } from "next/server";

type AuthConfig = { url: string; key: string };
type AuthResult = { userId: string } | { failure: "expired" | "anonymous" | "unavailable" };

function configFrom(env: Record<string, unknown> | undefined): AuthConfig | undefined {
  if (!env) return;
  for (const [url, key] of [
    [env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY],
    [env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY],
  ]) {
    if (typeof url === "string" && url.trim() && typeof key === "string" && key.trim()) {
      return { url: url.trim(), key: key.trim() };
    }
  }
}

async function writerAuthConfig(): Promise<AuthConfig | undefined> {
  // Preview variables are runtime bindings. Next can inline NEXT_PUBLIC variables at build time.
  try {
    const runtime = configFrom(getCloudflareContext().env as Record<string, unknown>);
    if (runtime) return runtime;
  } catch {
    // Node development and tests can supply the same settings via process.env.
  }
  return configFrom(process.env) ?? configFrom({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}

const verifying = new Map<string, Promise<AuthResult>>();
const expiredCodes = new Set(["bad_jwt", "session_expired", "session_not_found", "user_not_found"]);

async function verifyToken(config: AuthConfig, token: string): Promise<AuthResult> {
  const endpoint = new URL("/auth/v1/user", config.url).href;
  const response = await fetch(endpoint, {
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${token}`,
      "X-Supabase-Api-Version": "2024-01-01",
      "Cache-Control": "no-store",
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(8_000),
    redirect: "error",
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const codes = [response.headers.get("x-sb-error-code"), data?.code, data?.error_code];
    if (codes.some((code) => expiredCodes.has(code))) return { failure: "expired" };
    console.warn("Writer auth upstream rejected verification", { status: response.status });
    return { failure: "unavailable" };
  }
  if (data?.is_anonymous === true) return { failure: "anonymous" };
  if (typeof data?.id !== "string" || !data.id) return { failure: "unavailable" };
  return { userId: data.id };
}

function verifyOnce(config: AuthConfig, token: string): Promise<AuthResult> {
  const key = JSON.stringify([config.url, config.key, token]);
  let pending = verifying.get(key);
  if (!pending) {
    // Coalesce polling and generation requests that arrive together. A later request revalidates.
    pending = verifyToken(config, token).catch((error: unknown) => {
      console.warn("Writer auth request failed", { kind: error instanceof Error ? error.name : "Unknown" });
      return { failure: "unavailable" } as const;
    })
      .finally(() => verifying.delete(key));
    verifying.set(key, pending);
  }
  return pending;
}

const authError = (status: number, code: string, error: string) =>
  Response.json({ code, error }, { status, headers: { "Cache-Control": "private, no-store" } });
const unavailable = () =>
  authError(503, "writer_auth_unavailable", "Studio couldn’t verify your session right now. Try again in a moment.");

export function requireWriterAccount(
  handler: (request: NextRequest, userId: string) => Promise<Response>,
  getConfig = writerAuthConfig,
) {
  return async (request: NextRequest) => {
    const token = request.headers.get("authorization")?.match(/^Bearer ([\w.-]{1,8192})$/i)?.[1];
    if (!token) return authError(401, "writer_session_missing", "Sign in with Google to continue writing.");
    const config = await getConfig().catch(() => undefined);
    if (!config) {
      console.warn("Writer auth configuration missing");
      return unavailable();
    }

    const result = await verifyOnce(config, token);
    if ("userId" in result) return handler(request, result.userId);
    if (result.failure === "anonymous") {
      return authError(401, "writer_session_missing", "Sign in with Google to continue writing.");
    }
    if (result.failure === "expired") {
      return authError(401, "writer_session_expired", "Your writing session expired. Sign in again to continue.");
    }
    return unavailable();
  };
}
