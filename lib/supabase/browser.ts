"use client";

import { browserAccounts, verifiedAccountAccessToken } from "@/features/tools-workspace/supabase";

/**
 * Reuses the unified doitwithai.tools Google OAuth / Supabase Auth session so users
 * only ever sign in once across SEO Tools, AI Content Writer, Do It AI, and Website Builder.
 */
export async function createSupabaseBrowserClient() {
  const client = await browserAccounts();
  if (!client) {
    throw new Error("Supabase is not configured in this environment.");
  }
  return client;
}

export const getWebsiteAccessToken = verifiedAccountAccessToken;

export async function authorizedWebsiteFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const origin = window.location.origin;
  const url = new URL(input instanceof Request ? input.url : input, origin);
  if (url.origin !== origin) throw new Error("Private requests must stay on this origin.");
  const token = await getWebsiteAccessToken();
  const headers = new Headers(init.headers);
  if (token && !headers.has("authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(input, { ...init, headers, cache: "no-store", redirect: "error" });
}
