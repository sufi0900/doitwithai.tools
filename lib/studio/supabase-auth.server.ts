import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Zero-Trust Server-Side Supabase Auth Helper for /api/studio/cloud/* routes.
 * - Extracts the Bearer JWT from the Authorization header (never trusts body.userId)
 * - Cryptographically verifies the user via `supabase.auth.getUser(token)`
 * - Returns a user-scoped Supabase client so Postgres RLS (`auth.uid() = user_id`)
 *   enforces strict multi-tenant isolation at the database layer.
 */

export type StudioAuthResult =
  | {
      ok: true;
      supabase: SupabaseClient;
      userId: string;
      email: string | null;
    }
  | {
      ok: false;
      reason: string;
      status: 401 | 503;
    };

type AuthConfig = { url: string; key: string };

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

function isPreviewOrLocalRequest(request: Request): boolean {
  try {
    const rawHost =
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      new URL(request.url).hostname ||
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

export function extractBearerToken(request: Request): string {
  const header = request.headers.get("authorization") || "";
  const match = /^Bearer\s+([^\s]+)$/i.exec(header.trim());
  return match?.[1]?.trim() || "";
}

export async function getAuthenticatedStudioSupabase(
  request: Request,
): Promise<StudioAuthResult> {
  const token = extractBearerToken(request);
  if (!token) {
    return {
      ok: false,
      reason: "Sign in to sync your Studio workspace across devices.",
      status: 401,
    };
  }

  const collected: AuthConfig[] = [];
  try {
    collected.push(...configsFrom(getCloudflareContext().env as Record<string, unknown>));
  } catch {
    /* Node development uses process.env. */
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
  if (isPreviewOrLocalRequest(request)) {
    collected.push(PREVIEW_SUPABASE_CONFIG);
  }
  const candidates = dedupeConfigs(collected);

  if (!candidates.length) {
    return {
      ok: false,
      reason: "Cloud persistence is not configured on this environment.",
      status: 503,
    };
  }

  const jwtOrigin = extractJwtIssuerOrigin(token);
  const ordered = jwtOrigin
    ? [
        ...candidates.filter((c) => normalizeOrigin(c.url) === jwtOrigin),
        ...candidates.filter((c) => normalizeOrigin(c.url) !== jwtOrigin),
      ]
    : candidates;

  for (const config of ordered) {
    const supabase = createClient(config.url, config.key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    try {
      const { data, error } = await supabase.auth.getUser(token);
      if (!error && data?.user?.id && !data.user.is_anonymous) {
        return {
          ok: true,
          supabase,
          userId: data.user.id,
          email: data.user.email ?? null,
        };
      }
      if (!error && data?.user?.is_anonymous) {
        return {
          ok: false,
          reason: "Your session has expired. Please sign in again.",
          status: 401,
        };
      }
    } catch {
      // Try next trusted config if available
    }
  }

  return {
    ok: false,
    reason: "Your session has expired. Please sign in again.",
    status: 401,
  };
}

type AuthenticatedStudio = Extract<StudioAuthResult, { ok: true }>;

export async function getOwnedStudioSite(auth: AuthenticatedStudio, siteId: string): Promise<boolean> {
  const { data, error } = await auth.supabase.from("studio_sites").select("id")
    .eq("id", siteId).eq("user_id", auth.userId).maybeSingle();
  return !error && !!data;
}

export async function getOwnedBuilderSite(auth: AuthenticatedStudio, siteId: string): Promise<boolean> {
  if (/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(siteId)) {
    const { data, error } = await auth.supabase.from("website_projects").select("id")
      .eq("id", siteId).eq("owner_id", auth.userId).maybeSingle();
    return !error && !!data;
  }
  const { data, error } = await auth.supabase.from("studio_private_documents").select("document_id")
    .eq("user_id", auth.userId).eq("document_id", siteId)
    .in("kind", ["builder_site", "builder_index", "composable_site"]).limit(1).maybeSingle();
  return !error && !!data;
}

export async function getVerifiedStudioPlan(auth: AuthenticatedStudio) {
  const { data } = await auth.supabase.from("studio_user_entitlements")
    .select("plan_tier,period_end").eq("user_id", auth.userId).maybeSingle();
  if (data?.period_end && Date.parse(data.period_end) <= Date.now()) return "free";
  if (data?.plan_tier === "pro_creator") return "pro_creator";
  if (data?.plan_tier === "pro_plus" || data?.plan_tier === "agency") return "pro_plus";
  return "free";
}
