import { accountStorageGeneration, currentAccountId } from "@/lib/auth/session-isolation";
import type { SupabaseClient } from "@supabase/supabase-js";
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const accountsConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && supabasePublishableKey);
export function browserAuthStorageKey(): string | undefined {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return url ? `sb-${new URL(url).hostname.split(".")[0]}-auth-token` : undefined;
}

export async function verifiedAccountAccessToken(): Promise<string | null> {
  const accountId = currentAccountId();
  const generation = accountStorageGeneration();
  if (!accountId) return null;
  try {
    const client = await browserAccounts();
    const result = await client?.auth.getSession();
    const session = result?.data.session;
    return accountStorageGeneration() === generation && session?.user.id === accountId
      ? session.access_token
      : null;
  } catch {
    return null;
  }
}

let pending: Promise<SupabaseClient> | undefined;
export function browserAccounts() {
  if (!accountsConfigured) return Promise.resolve(null);
  return (pending ||= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      supabasePublishableKey!,
      {
        auth: {
          flowType: "pkce",
          detectSessionInUrl: false,
          persistSession: true,
          autoRefreshToken: true,
        },
      },
    ),
  ));
}
export const DEFAULT_SIGN_IN_DESTINATION = "/studio";

export function safeReturnPath(value: string | null) {
  const allowedPattern =
    /^\/(?:tools|studio|pricing|do-it-ai|ai-website-builder|ai-content-writer|p|s)(?:\/|\?|#|$)/;
  const pathnamePattern =
    /^\/(?:tools|studio|pricing|do-it-ai|ai-website-builder|ai-content-writer|p|s)(?:\/|$)/;
  if (
    !value ||
    value.length > 4096 ||
    /[\\\u0000-\u0020]/.test(value) ||
    !allowedPattern.test(value)
  )
    return DEFAULT_SIGN_IN_DESTINATION;
  const target = new URL(value, "https://return.invalid");
  if (
    target.origin !== "https://return.invalid" ||
    !pathnamePattern.test(target.pathname)
  )
    return DEFAULT_SIGN_IN_DESTINATION;
  return value;
}
