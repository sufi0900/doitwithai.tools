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
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !key) {
    return {
      ok: false,
      reason: "Cloud persistence is not configured on this environment.",
      status: 503,
    };
  }

  const token = extractBearerToken(request);
  if (!token) {
    return {
      ok: false,
      reason: "Sign in to sync your Studio workspace across devices.",
      status: 401,
    };
  }

  const supabase = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  try {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user?.id) {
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
