import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import {
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";
import {
  getSecretSupabaseKey,
  getSupabaseConfig,
} from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  classifyContactSubmission,
  computeContactMessageHash,
  formatContactRateLimitMessage,
} from "@/lib/contact/contact-triage";

export const runtime = "nodejs";

const FALLBACK_SUPABASE = {
  url: "https://xsxrriejjnxjkbffwdxh.supabase.co",
  key: "sb_publishable_pamlxeiKiGNjXxIk3KHt5Q__LbiT1l6",
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "";
  const realIp = request.headers.get("x-real-ip");
  return realIp?.trim() || "";
}

function sha256Short(value: string, salt: string): string {
  return createHash("sha256")
    .update(`${salt}:${value}`)
    .digest("hex")
    .slice(0, 24);
}

function resolveSupabaseRestConfig(): { url: string; apiKey: string; authHeader?: string } {
  const cfg = getSupabaseConfig();
  const secret = getSecretSupabaseKey();
  const url = (cfg.url || FALLBACK_SUPABASE.url).replace(/\/+$/, "");
  if (secret) {
    return {
      url,
      apiKey: secret,
      authHeader: `Bearer ${secret}`,
    };
  }
  return {
    url,
    apiKey: cfg.key || FALLBACK_SUPABASE.key,
  };
}

async function resolveOptionalSignedInUserId(): Promise<string | null> {
  try {
    const sb = await createSupabaseServerClient();
    const { data, error } = await sb.auth.getUser();
    if (error || !data?.user?.id) return null;
    return UUID_RE.test(data.user.id) ? data.user.id : null;
  } catch {
    return null;
  }
}

interface StrikeRecord {
  count: number;
  blockedUntilMs?: number;
}

async function recordEdgeStrike(key: string, triggerThreshold: number, cooldownSec: number): Promise<void> {
  try {
    const current = (await readStudioKvJson<StrikeRecord>(key)) ?? { count: 0 };
    const nextCount = (Number(current.count) || 0) + 1;
    const next: StrikeRecord = {
      count: nextCount,
      blockedUntilMs:
        nextCount >= triggerThreshold
          ? Date.now() + cooldownSec * 1000
          : current.blockedUntilMs,
    };
    await writeStudioKvJson(key, next, Math.max(600, cooldownSec));
  } catch {
    /* fail open on KV errors */
  }
}

async function checkEdgeCooldown(key: string): Promise<{ blocked: boolean; retryAfterSec: number }> {
  try {
    const rec = await readStudioKvJson<StrikeRecord>(key);
    if (rec?.blockedUntilMs && rec.blockedUntilMs > Date.now()) {
      return {
        blocked: true,
        retryAfterSec: Math.max(30, Math.ceil((rec.blockedUntilMs - Date.now()) / 1000)),
      };
    }
  } catch {
    /* fail open */
  }
  return { blocked: false, retryAfterSec: 0 };
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const rawIp = readClientIp(request);
  const ipHash = rawIp ? sha256Short(rawIp, "doitwithai-contact-v1") : null;
  const signedInUserId = await resolveOptionalSignedInUserId();

  // 1) Fast Edge Cooldown check ONLY for anonymous repeat flooders (signed-in Studio users bypass shared-IP cooldown)
  if (!signedInUserId && ipHash) {
    const ipCool = await checkEdgeCooldown(`contact:edge:strikes:ip:${ipHash}`);
    if (ipCool.blocked) {
      return NextResponse.json(
        {
          ok: false,
          code: "edge_cooldown",
          retryAfterSec: ipCool.retryAfterSec,
          error: formatContactRateLimitMessage("edge_cooldown", ipCool.retryAfterSec),
        },
        {
          status: 429,
          headers: { "Retry-After": String(ipCool.retryAfterSec) },
        },
      );
    }
  }

  // 2) Deterministic validation, non-autofillable honeypot & auto-spam classification
  const triage = classifyContactSubmission({
    name: typeof body.name === "string" ? body.name : "",
    email: typeof body.email === "string" ? body.email : "",
    category: typeof body.category === "string" ? body.category : "general",
    subject: typeof body.subject === "string" ? body.subject : "",
    message: typeof body.message === "string" ? body.message : "",
    sourcePage: typeof body.sourcePage === "string" ? body.sourcePage : "/contact",
    honeypot: typeof body.hpToken === "string" ? body.hpToken : "",
    elapsedMs: typeof body.elapsedMs === "number" ? body.elapsedMs : undefined,
  });

  if (!triage.valid) {
    return NextResponse.json(
      { ok: false, error: triage.error || "Please check all required fields." },
      { status: 400 },
    );
  }

  // Honeypot trap: record anonymous IP strike & silently accept without touching Postgres
  if (triage.silentDrop) {
    if (!signedInUserId && ipHash) {
      await recordEdgeStrike(`contact:edge:strikes:ip:${ipHash}`, 3, 7200);
    }
    return NextResponse.json({
      ok: true,
      message: "Thank you for reaching out! We have received your message.",
    });
  }

  // 3) Isolated per-email edge cooldown check (protects Postgres from same-email flooders without affecting anyone else)
  const emailHash = sha256Short(triage.normalized.email, "doitwithai-contact-email-v1");
  const emailCool = await checkEdgeCooldown(`contact:edge:strikes:email:${emailHash}`);
  if (emailCool.blocked) {
    return NextResponse.json(
      {
        ok: false,
        code: "edge_cooldown",
        retryAfterSec: emailCool.retryAfterSec,
        error: formatContactRateLimitMessage("edge_cooldown", emailCool.retryAfterSec),
      },
      {
        status: 429,
        headers: { "Retry-After": String(emailCool.retryAfterSec) },
      },
    );
  }

  // Signed-in Studio users who submit non-spam support inquiries get high priority automatically
  const finalPriority =
    signedInUserId && triage.status !== "spam" && triage.normalized.category === "support_billing"
      ? "high"
      : triage.priority;

  const messageHash = computeContactMessageHash(triage.normalized.message);
  const userAgent = (request.headers.get("user-agent") || "").slice(0, 280);
  const sb = resolveSupabaseRestConfig();

  const headers: Record<string, string> = {
    apikey: sb.apiKey,
    "Content-Type": "application/json",
  };
  if (sb.authHeader) {
    headers.Authorization = sb.authHeader;
  }

  let rpcResult: {
    accepted?: boolean;
    blocked?: boolean;
    rateLimited?: boolean;
    code?: string;
    retryAfterSec?: number;
    id?: string;
  } = {};

  try {
    const res = await fetch(`${sb.url}/rest/v1/rpc/submit_contact_inquiry_v2`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        p_name: triage.normalized.name,
        p_email: triage.normalized.email,
        p_category: triage.normalized.category,
        p_subject: triage.normalized.subject,
        p_message: triage.normalized.message,
        p_source_page: triage.normalized.sourcePage,
        p_status: triage.status,
        p_priority: finalPriority,
        p_spam_score: triage.spamScore,
        p_spam_reasons: triage.spamReasons,
        p_ip_hash: ipHash,
        p_user_agent: userAgent || null,
        p_user_id: signedInUserId,
        p_message_hash: messageHash,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: "Could not deliver your message right now. Please try again shortly." },
        { status: 502 },
      );
    }
    rpcResult = (await res.json().catch(() => ({}))) as typeof rpcResult;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Temporary connection issue while sending your message. Please try again." },
      { status: 503 },
    );
  }

  if (rpcResult.rateLimited) {
    const retryAfterSec = Number(rpcResult.retryAfterSec) || 60;
    const code = rpcResult.code || "rate_limited";

    // Escalate repeat burst/duplicate floods into temporary edge cooldown (never touches innocent users)
    if (code === "email_burst" || code === "duplicate_message") {
      await recordEdgeStrike(`contact:edge:strikes:email:${emailHash}`, 4, 3600);
    }
    if (!signedInUserId && ipHash && (code === "ip_burst" || code === "duplicate_message")) {
      await recordEdgeStrike(`contact:edge:strikes:ip:${ipHash}`, 5, 7200);
    }

    return NextResponse.json(
      {
        ok: false,
        code,
        retryAfterSec,
        error: formatContactRateLimitMessage(code, retryAfterSec),
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSec) },
      },
    );
  }

  // Strictly stored in Admin Studio Inbox only (zero emails sent to Gmail)
  return NextResponse.json({
    ok: true,
    id: rpcResult.id ?? null,
    category: triage.normalized.category,
    cooldownSec: 60,
    message: "Thank you for reaching out! Your message is now in our team inbox and we typically reply within 24 hours.",
  });
}
