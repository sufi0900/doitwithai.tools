import { getCloudflareContext } from "@opennextjs/cloudflare";
import {
  extractUserIdFromRequest,
  getTelemetryContext,
  sanitizeResourceId,
  sanitizeSiteId,
} from "@/lib/studio/telemetry.server";

export type AiEvalAgentType = "public_ai" | "studio_ai" | "article_ai";

export interface ScrubResult {
  text: string;
  redactedCount: number;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const SECRET_RE =
  /\b(?:sk-[a-zA-Z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,}|ghp_[a-zA-Z0-9]{20,}|gho_[a-zA-Z0-9]{20,}|sb_(?:secret|publishable)_[a-zA-Z0-9_-]{12,}|eyJ[a-zA-Z0-9_-]{20,}\.[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}|Bearer\s+[A-Za-z0-9._-]{20,})\b/gi;
const CARD_RE = /\b(?:\d[ -]*?){13,19}\b/g;
const PHONE_RE =
  /(?<!\w)(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]\d{3,4}[\s.-]\d{3,4}(?!\w)/g;
const IPV4_RE = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;

// Matches lib/studio/supabase-auth.server.ts preview fallback so Cloudflare Preview
// Workers without SUPABASE_SECRET_KEY still log via the write-only SECURITY DEFINER RPC.
const PREVIEW_SUPABASE_FALLBACK = {
  url: "https://xsxrriejjnxjkbffwdxh.supabase.co",
  key: "sb_publishable_pamlxeiKiGNjXxIk3KHt5Q__LbiT1l6",
};

/**
 * $0 Deterministic PII & Secret Scrubber.
 * Redacts emails, API keys/JWTs, credit card numbers, phone numbers, and IPv4 addresses
 * before any chat query or AI reply excerpt is stored in Postgres.
 */
export function scrubPii(input: string, maxLen: number): ScrubResult {
  if (!input || typeof input !== "string") {
    return { text: "", redactedCount: 0 };
  }

  let redactedCount = 0;
  let cleaned = input
    .replace(SECRET_RE, () => {
      redactedCount += 1;
      return "[SECRET_REDACTED]";
    })
    .replace(EMAIL_RE, () => {
      redactedCount += 1;
      return "[EMAIL_REDACTED]";
    })
    .replace(CARD_RE, (match) => {
      const digits = match.replace(/\D/g, "");
      if (digits.length >= 13 && digits.length <= 19) {
        redactedCount += 1;
        return "[CARD_REDACTED]";
      }
      return match;
    })
    .replace(PHONE_RE, (match) => {
      const digits = match.replace(/\D/g, "");
      if (digits.length >= 9 && digits.length <= 15) {
        redactedCount += 1;
        return "[PHONE_REDACTED]";
      }
      return match;
    })
    .replace(IPV4_RE, (match) => {
      const octets = match.split(".").map(Number);
      if (octets.every((n) => Number.isFinite(n) && n >= 0 && n <= 255)) {
        redactedCount += 1;
        return "[IP_REDACTED]";
      }
      return match;
    });

  cleaned = cleaned.replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (cleaned.length > maxLen) {
    cleaned = cleaned.slice(0, Math.max(0, maxLen - 1)).trimEnd() + "…";
  }

  return { text: cleaned, redactedCount };
}

export interface WatchdogInput {
  userQuery: string;
  aiReply: string;
  status: "ok" | "error";
  latencyMs: number;
  errorCode?: string | null;
  extraFlags?: string[];
}

const REFUSAL_RE =
  /\b(?:as an ai language model|i cannot complete|could not complete that answer|couldn['’]t complete that reply|i don['’]t have access to real-time|unable to fulfill this request)\b/i;

const PLACEHOLDER_RE =
  /\[insert [^\]]{2,40}\]|\[your [^\]]{2,40}\]|\blorem ipsum\b|TBD_PLACEHOLDER/i;

function hasSentenceLoop(text: string): boolean {
  const sentences = text
    .split(/[.!?\n]+/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length >= 40);
  if (sentences.length < 3) return false;
  const counts = new Map<string, number>();
  for (const s of sentences) {
    const next = (counts.get(s) || 0) + 1;
    if (next >= 3) return true;
    counts.set(s, next);
  }
  return false;
}

/**
 * Watchdog 1 ($0 Instant Rule Checker):
 * Flags provider errors, empty/too-short replies, high latency, AI refusals,
 * placeholder leakage, and repetitive loops at zero LLM cost.
 */
export function runWatchdog1(input: WatchdogInput): string[] {
  const flags = new Set<string>();

  if (input.status === "error" || input.errorCode) {
    flags.add("provider_error");
  }
  const replyTrimmed = (input.aiReply || "").trim();
  if (input.status === "ok" && replyTrimmed.length === 0) {
    flags.add("empty_reply");
  } else if (input.status === "ok" && replyTrimmed.length < 25) {
    flags.add("too_short");
  }
  if (Number.isFinite(input.latencyMs) && input.latencyMs > 18_000) {
    flags.add("high_latency");
  }
  if (replyTrimmed && REFUSAL_RE.test(replyTrimmed)) {
    flags.add("ai_refusal");
  }
  if (replyTrimmed && PLACEHOLDER_RE.test(replyTrimmed)) {
    flags.add("hallucinated_placeholder");
  }
  if (replyTrimmed && hasSentenceLoop(replyTrimmed)) {
    flags.add("loop_repetition");
  }
  if (Array.isArray(input.extraFlags)) {
    for (const flag of input.extraFlags) {
      if (typeof flag === "string" && flag.trim()) {
        flags.add(flag.trim().slice(0, 48));
      }
    }
  }

  return Array.from(flags).slice(0, 12);
}

export interface LogAiAgentTurnInput {
  agentType: AiEvalAgentType;
  routePath: string;
  request?: Request;
  userId?: string | null;
  siteId?: string | null;
  projectId?: string | null;
  userQuery: string;
  aiReply: string;
  model?: string | null;
  provider?: string | null;
  latencyMs?: number;
  status?: "ok" | "error";
  errorCode?: string | null;
  extraFlags?: string[];
  contextMeta?: Record<string, unknown>;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  estCostUsd?: number;
  llmCalls?: number;
}

function normalizeUuid(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().toLowerCase();
  return UUID_RE.test(trimmed) ? trimmed : null;
}

function pickString(
  sources: Array<Record<string, unknown> | undefined>,
  keys: string[],
): string {
  for (const src of sources) {
    if (!src) continue;
    for (const k of keys) {
      const val = src[k];
      if (typeof val === "string" && val.trim()) {
        return val.trim();
      }
    }
  }
  return "";
}

function resolveSupabaseRpcConfig(
  cfEnv?: Record<string, unknown>,
): { url: string; key: string } {
  const sources: Array<Record<string, unknown> | undefined> = [
    cfEnv,
    process.env as Record<string, unknown>,
  ];
  const url =
    pickString(sources, ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL"]) ||
    PREVIEW_SUPABASE_FALLBACK.url;
  const key =
    pickString(sources, [
      "SUPABASE_SECRET_KEY",
      "SUPABASE_SERVICE_ROLE_KEY",
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "SUPABASE_PUBLISHABLE_KEY",
      "SUPABASE_ANON_KEY",
    ]) || PREVIEW_SUPABASE_FALLBACK.key;
  return { url: url.replace(/\/+$/, ""), key };
}

async function callSupabaseEvalRpc(
  rpcName: string,
  payload: Record<string, unknown>,
  cfEnv?: Record<string, unknown>,
): Promise<Response> {
  const { url, key } = resolveSupabaseRpcConfig(cfEnv);
  const headers: Record<string, string> = {
    apikey: key,
    "Content-Type": "application/json",
  };
  // Legacy JWT keys require Authorization Bearer; sb_publishable_/sb_secret_ keys work with apikey header.
  if (key.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return fetch(`${url}/rest/v1/rpc/${rpcName}`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(5_000),
  });
}

interface ResolvedLlmMetrics {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estCostUsd: number;
  llmCalls: number;
  model: string | null;
  provider: string | null;
}

async function persistAiAgentTurn(
  evalLogId: string,
  input: LogAiAgentTurnInput,
  resolvedUserId: string | null,
  resolvedSiteId: string | null,
  resolvedProjectId: string | null,
  metrics: ResolvedLlmMetrics,
  cfEnv?: Record<string, unknown>,
): Promise<void> {
  try {
    const queryScrub = scrubPii(input.userQuery, 1000);
    const replyScrub = scrubPii(input.aiReply, 1500);
    const latencyMs = Math.max(0, Math.round(Number(input.latencyMs) || 0));
    const status: "ok" | "error" = input.status === "error" ? "error" : "ok";

    const watchdogFlags = runWatchdog1({
      userQuery: queryScrub.text,
      aiReply: replyScrub.text,
      status,
      latencyMs,
      errorCode: input.errorCode,
      extraFlags: input.extraFlags,
    });

    const piiRedactedCount =
      queryScrub.redactedCount + replyScrub.redactedCount;

    const safeMeta: Record<string, unknown> = {
      ...(input.contextMeta || {}),
      ...(piiRedactedCount > 0 ? { piiRedactedCount } : {}),
    };

    const res = await callSupabaseEvalRpc(
      "log_ai_agent_eval_turn_v1",
      {
        p_id: evalLogId,
        p_agent_type: input.agentType,
        p_route_path: input.routePath.slice(0, 120),
        p_user_id: resolvedUserId,
        p_site_id: resolvedSiteId,
        p_project_id: resolvedProjectId,
        p_user_query_scrubbed: queryScrub.text,
        p_ai_reply_scrubbed: replyScrub.text,
        p_context_meta: safeMeta,
        p_model: metrics.model ? metrics.model.slice(0, 80) : null,
        p_provider: metrics.provider ? metrics.provider.slice(0, 32) : null,
        p_latency_ms: latencyMs,
        p_status: status,
        p_error_code: input.errorCode ? input.errorCode.slice(0, 64) : null,
        p_watchdog_flags: watchdogFlags,
        p_input_tokens: metrics.inputTokens,
        p_output_tokens: metrics.outputTokens,
        p_total_tokens: metrics.totalTokens,
        p_est_cost_usd: metrics.estCostUsd,
        p_llm_calls: metrics.llmCalls,
      },
      cfEnv,
    );

    if (!res.ok) {
      // Fail open, but log status for Cloudflare Observability debugging
      console.warn(
        `[ai-eval-logger] log_ai_agent_eval_turn_v1 returned ${res.status}`,
      );
    }
  } catch (err) {
    // Strictly fail-open: never break user chat flows
    console.warn("[ai-eval-logger] persistAiAgentTurn failed:", err);
  }
}

/**
 * Fail-open, zero-latency AI chat turn logger.
 * Synchronously returns an `evalLogId` UUID so API routes can include it in the
 * JSON response immediately (enabling 👍/👎 feedback) while DB persistence is
 * registered with Cloudflare Workers `ctx.waitUntil(...)` so it completes reliably
 * after the HTTP response is sent.
 */
export function logAiAgentTurn(input: LogAiAgentTurnInput): string {
  const evalLogId = crypto.randomUUID();
  try {
    const store = getTelemetryContext();
    const rawUserId =
      input.userId ||
      (input.request ? extractUserIdFromRequest(input.request) : null) ||
      store?.userId ||
      null;
    const resolvedUserId = normalizeUuid(rawUserId);

    const rawSiteId =
      sanitizeSiteId(input.siteId) ||
      (input.request
        ? sanitizeSiteId(input.request.headers.get("x-studio-site-id"))
        : "") ||
      store?.siteId ||
      "";
    const resolvedSiteId = rawSiteId || null;

    const rawProjectId =
      sanitizeResourceId(input.projectId) ||
      (input.request
        ? sanitizeResourceId(input.request.headers.get("x-studio-resource-id"))
        : "") ||
      store?.resourceId ||
      "";
    const resolvedProjectId = rawProjectId || null;

    let cfEnv: Record<string, unknown> | undefined;
    let waitUntilFn: ((promise: Promise<unknown>) => void) | null = null;
    try {
      const cf = getCloudflareContext();
      cfEnv = cf?.env as Record<string, unknown> | undefined;
      if (cf?.ctx && typeof cf.ctx.waitUntil === "function") {
        waitUntilFn = cf.ctx.waitUntil.bind(cf.ctx);
      }
    } catch {
      // Outside synchronous Cloudflare context; handled below
    }

    const accum = store?.llmTurnAccum;
    const inputTokens = Math.max(0, Math.round(Number(input.inputTokens ?? accum?.inputTokens ?? 0) || 0));
    const outputTokens = Math.max(0, Math.round(Number(input.outputTokens ?? accum?.outputTokens ?? 0) || 0));
    const totalTokens = Math.max(
      inputTokens + outputTokens,
      Math.round(Number(input.totalTokens ?? accum?.totalTokens ?? 0) || 0),
    );
    const estCostUsd =
      typeof input.estCostUsd === "number" && Number.isFinite(input.estCostUsd)
        ? Math.max(0, Number(input.estCostUsd.toFixed(6)))
        : accum && accum.usdMicros > 0
          ? Number((accum.usdMicros / 1_000_000).toFixed(6))
          : 0;
    const llmCalls = Math.max(
      0,
      Math.round(Number(input.llmCalls ?? accum?.llmCalls ?? 1) || 0),
    );
    const metrics: ResolvedLlmMetrics = {
      inputTokens,
      outputTokens,
      totalTokens,
      estCostUsd,
      llmCalls,
      model: input.model || accum?.lastModel || null,
      provider: input.provider || accum?.lastProvider || null,
    };

    const task = persistAiAgentTurn(
      evalLogId,
      input,
      resolvedUserId,
      resolvedSiteId,
      resolvedProjectId,
      metrics,
      cfEnv,
    );

    if (waitUntilFn) {
      waitUntilFn(task);
    } else {
      // Async Cloudflare context fallback (or local Node dev where process stays alive)
      void getCloudflareContext({ async: true })
        .then((cf) => {
          if (cf?.ctx && typeof cf.ctx.waitUntil === "function") {
            cf.ctx.waitUntil(task);
          }
        })
        .catch(() => {
          void task;
        });
    }
  } catch {
    // Fail open
  }
  return evalLogId;
}

export async function recordAiAgentFeedback(params: {
  evalLogId: string;
  feedback: 1 | -1;
  note?: string;
  userId?: string | null;
}): Promise<{ ok: boolean; error?: string }> {
  const id = normalizeUuid(params.evalLogId);
  if (!id) {
    return { ok: false, error: "Invalid evaluation log ID." };
  }

  let cfEnv: Record<string, unknown> | undefined;
  try {
    const cf = await getCloudflareContext({ async: true });
    cfEnv = cf?.env as Record<string, unknown> | undefined;
  } catch {
    // Local Node dev uses process.env
  }

  try {
    const callerUserId = normalizeUuid(params.userId);
    const scrubbedNote = params.note ? scrubPii(params.note, 400).text : null;

    const res = await callSupabaseEvalRpc(
      "record_ai_agent_eval_feedback_v1",
      {
        p_id: id,
        p_feedback: params.feedback,
        p_note: scrubbedNote,
        p_user_id: callerUserId,
      },
      cfEnv,
    );

    if (!res.ok) {
      return { ok: false, error: "Could not save feedback." };
    }

    const data = (await res.json()) as { ok?: boolean; error?: string } | null;
    if (!data || data.ok !== true) {
      return { ok: false, error: data?.error || "Could not save feedback." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save feedback." };
  }
}
