import { createSupabaseServiceClient } from "@/lib/supabase/server";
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
}

function normalizeUuid(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().toLowerCase();
  return UUID_RE.test(trimmed) ? trimmed : null;
}

async function isAiQualityLoggingAllowed(
  userId: string | null,
): Promise<boolean> {
  if (!userId) return true;
  const supabase = createSupabaseServiceClient();
  if (!supabase) return true;
  try {
    const { data, error } = await supabase
      .from("user_privacy_preferences")
      .select("ai_quality_logging_enabled")
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !data) return true;
    return data.ai_quality_logging_enabled !== false;
  } catch {
    return true;
  }
}

async function persistAiAgentTurn(
  evalLogId: string,
  input: LogAiAgentTurnInput,
  resolvedUserId: string | null,
  resolvedSiteId: string | null,
  resolvedProjectId: string | null,
): Promise<void> {
  try {
    const supabase = createSupabaseServiceClient();
    if (!supabase) return;

    const allowed = await isAiQualityLoggingAllowed(resolvedUserId);
    if (!allowed) return;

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

    await supabase.from("ai_agent_eval_logs").insert({
      id: evalLogId,
      agent_type: input.agentType,
      route_path: input.routePath.slice(0, 120),
      user_id: resolvedUserId,
      site_id: resolvedSiteId,
      project_id: resolvedProjectId,
      user_query_scrubbed: queryScrub.text,
      ai_reply_scrubbed: replyScrub.text,
      context_meta: safeMeta,
      model: input.model ? input.model.slice(0, 80) : null,
      provider: input.provider ? input.provider.slice(0, 32) : null,
      latency_ms: latencyMs,
      status,
      error_code: input.errorCode ? input.errorCode.slice(0, 64) : null,
      watchdog_flags: watchdogFlags,
      review_status: "unreviewed",
    });
  } catch {
    // Strictly fail-open: never break user chat flows
  }
}

/**
 * Fail-open, zero-latency AI chat turn logger.
 * Synchronously returns an `evalLogId` UUID so API routes can include it in the
 * JSON response immediately (enabling 👍/👎 feedback) while DB persistence runs asynchronously.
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

    void persistAiAgentTurn(
      evalLogId,
      input,
      resolvedUserId,
      resolvedSiteId,
      resolvedProjectId,
    );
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
  const supabase = createSupabaseServiceClient();
  if (!supabase) {
    return { ok: false, error: "Feedback storage is unavailable." };
  }
  try {
    const { data: existing, error: readErr } = await supabase
      .from("ai_agent_eval_logs")
      .select("id, user_id, watchdog_flags")
      .eq("id", id)
      .maybeSingle();

    if (readErr || !existing) {
      return { ok: false, error: "Chat turn not found." };
    }

    // If the logged turn belongs to a specific signed-in user, verify ownership when caller is authenticated
    const callerUserId = normalizeUuid(params.userId);
    if (existing.user_id && callerUserId && existing.user_id !== callerUserId) {
      return { ok: false, error: "Not authorized to rate this response." };
    }

    const currentFlags = Array.isArray(existing.watchdog_flags)
      ? existing.watchdog_flags.filter(
          (f): f is string => typeof f === "string",
        )
      : [];
    const flagSet = new Set<string>(currentFlags);
    if (params.feedback === -1) {
      flagSet.add("user_thumbs_down");
    } else {
      flagSet.delete("user_thumbs_down");
    }

    const scrubbedNote = params.note ? scrubPii(params.note, 400).text : null;

    const { error: updateErr } = await supabase
      .from("ai_agent_eval_logs")
      .update({
        user_feedback: params.feedback,
        user_feedback_note: scrubbedNote,
        watchdog_flags: Array.from(flagSet).slice(0, 12),
      })
      .eq("id", id);

    if (updateErr) {
      return { ok: false, error: "Could not save feedback." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save feedback." };
  }
}
