"use client";

import { browserAccounts } from "@/features/tools-workspace/supabase";
import type { Session, SupabaseClient } from "@supabase/supabase-js";

const refreshing = new Map<string, Promise<Session | null>>();

function refreshWriterSession(client: SupabaseClient, original: Session): Promise<Session | null> {
  const key = original.access_token;
  let pending = refreshing.get(key);
  if (!pending) {
    pending = (async () => {
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      const current = data.session;
      if (!current || current.user.id !== original.user.id) return null;
      if (current.access_token !== original.access_token) return current;
      const result = await client.auth.refreshSession();
      if (result.error) throw result.error;
      const session = result.data.session;
      return session?.user.id === original.user.id ? session : null;
    })().finally(() => refreshing.delete(key));
    refreshing.set(key, pending);
  }
  return pending;
}

function sessionUnavailable() {
  return new Error("Studio couldn’t verify your session right now. Try again in a moment.");
}

export async function writerAuthorizedFetch(
  input: string,
  init: RequestInit = {},
  getClient = browserAccounts,
): Promise<Response> {
  const client = await getClient().catch(() => { throw sessionUnavailable(); });
  const get = await client?.auth.getSession().catch(() => { throw sessionUnavailable(); });
  if (get?.error) throw sessionUnavailable();
  const session = get?.data.session;
  const headers = new Headers(init.headers);
  if (session) headers.set("Authorization", `Bearer ${session.access_token}`);
  init.signal?.throwIfAborted();
  const response = await fetch(input, { ...init, headers });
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
  return fetch(input, { ...init, headers });
}
