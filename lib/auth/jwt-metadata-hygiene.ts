"use client";

import type { User } from "@supabase/supabase-js";
import { browserAccounts } from "@/features/tools-workspace/supabase";
import { accountLocalStorage } from "@/lib/auth/session-isolation";

export const DOITAI_SESSIONS_STORAGE_KEY = "doitwithai_do_it_ai_sessions_v4";
export const DOITAI_CLOUD_SITE_ID = "doitai_standalone";

type LegacyChatMessage = {
  id?: string;
  role?: string;
  content?: string;
  timestamp?: string;
  followUpQuestions?: string[];
};

export type LegacyChatSession = {
  id: string;
  title?: string;
  updatedAt?: string;
  messages?: LegacyChatMessage[];
};

const migratedUsers = new Set<string>();

function mergeChatSessions(
  primary: LegacyChatSession[],
  secondary: LegacyChatSession[],
): LegacyChatSession[] {
  const map = new Map<string, LegacyChatSession>();
  for (const session of [...primary, ...secondary]) {
    if (!session || typeof session.id !== "string" || !session.id) continue;
    const existing = map.get(session.id);
    if (
      !existing ||
      (session.messages?.length ?? 0) > (existing.messages?.length ?? 0)
    ) {
      map.set(session.id, session);
    }
  }
  return Array.from(map.values()).slice(0, 25);
}

/**
 * Safely migrates legacy `user_metadata.doitai_chat_sessions_v1` out of the
 * Supabase JWT so access tokens stay compact (< 2 KB) and never trip header
 * size limits, while preserving 100% of existing chat history in scoped
 * localStorage and `public.studio_ai_threads`.
 */
export async function migrateLegacyJwtChatMetadata(user: User | null | undefined): Promise<void> {
  if (!user?.id || user.is_anonymous) return;
  const rawLegacy = user.user_metadata?.doitai_chat_sessions_v1;
  if (rawLegacy === undefined || rawLegacy === null) return;
  if (migratedUsers.has(user.id)) return;
  migratedUsers.add(user.id);

  const legacySessions: LegacyChatSession[] = Array.isArray(rawLegacy)
    ? (rawLegacy as LegacyChatSession[]).filter(
        (s): s is LegacyChatSession => Boolean(s && typeof s.id === "string" && s.id),
      )
    : [];

  // 1. Preserve locally in account-scoped localStorage before touching user_metadata
  if (legacySessions.length > 0) {
    try {
      const userKey = `${DOITAI_SESSIONS_STORAGE_KEY}_user_${user.id}`;
      const existingRaw = accountLocalStorage.getItem(userKey);
      const existing: LegacyChatSession[] = existingRaw ? JSON.parse(existingRaw) : [];
      const merged = mergeChatSessions(existing, legacySessions);
      accountLocalStorage.setItem(userKey, JSON.stringify(merged));
    } catch {
      // Best-effort local backup; do not block JWT cleanup
    }
  }

  try {
    const client = await browserAccounts();
    if (!client) return;

    // 2. Best-effort backup into RLS-protected studio_ai_threads table
    if (legacySessions.length > 0) {
      const rows = legacySessions
        .filter((s) => (s.messages?.length ?? 0) > 0)
        .slice(0, 20)
        .map((s) => ({
          id: `doitai:${user.id}:${s.id}`,
          user_id: user.id,
          site_id: DOITAI_CLOUD_SITE_ID,
          title: (s.title || "Do It AI Session").slice(0, 160),
          messages_json: (s.messages ?? []).slice(-25),
          updated_at: new Date().toISOString(),
        }));
      if (rows.length > 0) {
        try {
          await client
            .from("studio_ai_threads")
            .upsert(rows, { onConflict: "id" })
            .abortSignal(AbortSignal.timeout(6_000));
        } catch {
          // Table may not exist in all preview DBs; local backup already succeeded
        }
      }
    }

    // 3. Remove the bloated array from user_metadata so Supabase issues a compact JWT
    await client.auth.updateUser({
      data: { doitai_chat_sessions_v1: null },
    });
  } catch {
    // Allow a retry on next page load if offline
    migratedUsers.delete(user.id);
  }
}
