/**
 * Zero-dependency lightweight PostgREST helper for Cloudflare Durable Objects (`WriterJobs`).
 *
 * Avoids dynamically importing heavy Node/DOM libraries (`cheerio`, `@supabase/supabase-js`)
 * inside the 128 MB Durable Object V8 isolate during `draft_section` steps.
 */

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function resolveSupabaseRestConfig(env?: Record<string, unknown>): {
  url: string;
  serviceKey: string;
} | null {
  const procEnv =
    typeof process !== "undefined" && process.env
      ? (process.env as Record<string, string | undefined>)
      : {};
  const url = String(
    env?.NEXT_PUBLIC_SUPABASE_URL ||
      env?.SUPABASE_URL ||
      procEnv.NEXT_PUBLIC_SUPABASE_URL ||
      procEnv.SUPABASE_URL ||
      "",
  )
    .trim()
    .replace(/\/+$/, "");
  const serviceKey = String(
    env?.SUPABASE_SERVICE_ROLE_KEY ||
      procEnv.SUPABASE_SERVICE_ROLE_KEY ||
      "",
  ).trim();
  if (!url || !serviceKey) return null;
  return { url, serviceKey };
}

export interface LiteRagLink {
  url: string;
  title: string;
  snippet?: string;
}

/**
 * Lightweight PostgREST RPC query for per-section internal links (`search_studio_site_pages_rag_service`).
 * Uses native `fetch()` with a strict abort timeout — zero `@supabase/supabase-js` or `cheerio` overhead.
 */
export async function querySiteInventoryRagLite(params: {
  userId: string;
  siteId: string;
  queryText: string;
  limit?: number;
  timeoutMs?: number;
  env?: Record<string, unknown>;
}): Promise<LiteRagLink[]> {
  const { userId, siteId, queryText, limit = 16, timeoutMs = 2_000, env } = params;
  if (!UUID_RE.test(userId) || !siteId.trim() || !queryText.trim()) return [];
  const cfg = resolveSupabaseRestConfig(env);
  if (!cfg) return [];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/rpc/search_studio_site_pages_rag_service`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
        },
        body: JSON.stringify({
          p_user_id: userId,
          p_site_id: siteId,
          p_query: queryText.slice(0, 280),
          p_limit: limit,
        }),
        signal: controller.signal,
      },
    );
    if (!res.ok) return [];
    const rows = (await res.json().catch(() => null)) as Array<{
      url?: string;
      title?: string;
      h1?: string;
      meta_description?: string;
      excerpt?: string;
    }> | null;
    if (!Array.isArray(rows)) return [];
    return rows
      .filter((r) => typeof r?.url === "string" && /^https?:\/\//i.test(r.url))
      .map((r) => ({
        url: r.url!.trim(),
        title: String(r.title || r.h1 || r.url || "").trim().slice(0, 260),
        snippet: String(r.meta_description || r.excerpt || "").trim().slice(0, 220) || undefined,
      }));
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Ultra-lightweight PostgREST existence check (~150 bytes) to see if a site has ANY
 * ready Knowledge Vault assets before ever loading `knowledge-vault.server.ts` (which imports `cheerio`).
 */
export async function siteHasReadyKnowledgeVaultAssetsLite(params: {
  userId: string;
  siteId: string;
  timeoutMs?: number;
  env?: Record<string, unknown>;
}): Promise<boolean> {
  const { userId, siteId, timeoutMs = 1_500, env } = params;
  if (!UUID_RE.test(userId) || !siteId.trim()) return false;
  const cfg = resolveSupabaseRestConfig(env);
  if (!cfg) return false;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const qs = new URLSearchParams({
      select: "id",
      user_id: `eq.${userId}`,
      site_id: `eq.${siteId}`,
      status: "eq.ready",
      limit: "1",
    });
    const res = await fetch(
      `${cfg.url}/rest/v1/studio_knowledge_assets?${qs.toString()}`,
      {
        method: "GET",
        headers: {
          apikey: cfg.serviceKey,
          Authorization: `Bearer ${cfg.serviceKey}`,
        },
        signal: controller.signal,
      },
    );
    if (!res.ok) return false;
    const rows = (await res.json().catch(() => null)) as unknown[] | null;
    return Array.isArray(rows) && rows.length > 0;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
