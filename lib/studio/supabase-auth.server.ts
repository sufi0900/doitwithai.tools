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

  let runtime: Record<string, unknown> | undefined;
  try { runtime = getCloudflareContext().env as Record<string, unknown>; }
  catch { /* Node development uses process.env. */ }
  const binding = (names: string[]) => {
    for (const name of names) {
      const value = runtime?.[name] ?? process.env[name];
      if (typeof value === "string" && value.trim()) return value.trim();
    }
    return undefined;
  };
  const url = binding(["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL"])
    ?? process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = binding(["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY"])
    ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
    ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !key) {
    return {
      ok: false,
      reason: "Cloud persistence is not configured on this environment.",
      status: 503,
    };
  }

  const supabase = createClient(url, key, {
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
    if (error || !data?.user?.id || data.user.is_anonymous) {
      return {
        ok: false,
        reason: "Your session has expired. Please sign in again.",
        status: 401,
      };
    }

    return {
      ok: true,
      supabase,
      userId: data.user.id,
      email: data.user.email ?? null,
    };
  } catch {
    return {
      ok: false,
      reason: "Unable to verify your session right now.",
      status: 401,
    };
  }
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
