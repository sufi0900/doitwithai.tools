import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import {
  getSecretSupabaseKey,
  getSupabaseConfig,
} from "@/lib/supabase/config";
import { classifyContactSubmission } from "@/lib/contact/contact-triage";

export const runtime = "nodejs";

const FALLBACK_SUPABASE = {
  url: "https://xsxrriejjnxjkbffwdxh.supabase.co",
  key: "sb_publishable_pamlxeiKiGNjXxIk3KHt5Q__LbiT1l6",
};

function readClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "";
  const realIp = request.headers.get("x-real-ip");
  return realIp?.trim() || "";
}

function hashClientIp(ip: string): string | null {
  if (!ip) return null;
  return createHash("sha256")
    .update(`${ip}:doitwithai-contact-v1`)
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

async function readOptionalWebhookUrl(): Promise<string> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx?.env as Record<string, unknown> | undefined;
    const raw = typeof env?.CONTACT_ALERT_WEBHOOK_URL === "string"
      ? env.CONTACT_ALERT_WEBHOOK_URL
      : process.env.CONTACT_ALERT_WEBHOOK_URL;
    return typeof raw === "string" && /^https:\/\//i.test(raw.trim()) ? raw.trim() : "";
  } catch {
    const raw = process.env.CONTACT_ALERT_WEBHOOK_URL;
    return typeof raw === "string" && /^https:\/\//i.test(raw.trim()) ? raw.trim() : "";
  }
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

  // 1) Cloudflare KV edge rate limit: max 4 burst / 10 daily submissions per IP
  const rate = await checkStudioRateLimit(request, "public-contact-form", {
    burstLimit: 4,
    dailyLimit: 10,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many messages sent recently. Please try again in a little while.",
      },
      { status: 429 },
    );
  }

  // 2) Deterministic validation, honeypot, timing & auto-spam classification
  const triage = classifyContactSubmission({
    name: typeof body.name === "string" ? body.name : "",
    email: typeof body.email === "string" ? body.email : "",
    category: typeof body.category === "string" ? body.category : "general",
    subject: typeof body.subject === "string" ? body.subject : "",
    message: typeof body.message === "string" ? body.message : "",
    sourcePage: typeof body.sourcePage === "string" ? body.sourcePage : "/contact",
    honeypot: typeof body.companyWebsite === "string" ? body.companyWebsite : "",
    elapsedMs: typeof body.elapsedMs === "number" ? body.elapsedMs : undefined,
  });

  if (!triage.valid) {
    return NextResponse.json(
      { ok: false, error: triage.error || "Please check all required fields." },
      { status: 400 },
    );
  }

  // Honeypot / bot timing trap: silently accept without writing to DB
  if (triage.silentDrop) {
    return NextResponse.json({
      ok: true,
      message: "Thank you for reaching out! We have received your message.",
    });
  }

  const ipHash = hashClientIp(readClientIp(request));
  const userAgent = (request.headers.get("user-agent") || "").slice(0, 280);
  const sb = resolveSupabaseRestConfig();

  const headers: Record<string, string> = {
    apikey: sb.apiKey,
    "Content-Type": "application/json",
  };
  if (sb.authHeader) {
    headers.Authorization = sb.authHeader;
  }

  let rpcResult: { accepted?: boolean; blocked?: boolean; rateLimited?: boolean; id?: string } = {};
  try {
    const res = await fetch(`${sb.url}/rest/v1/rpc/submit_contact_inquiry_v1`, {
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
        p_priority: triage.priority,
        p_spam_score: triage.spamScore,
        p_spam_reasons: triage.spamReasons,
        p_ip_hash: ipHash,
        p_user_agent: userAgent || null,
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
    return NextResponse.json(
      {
        ok: false,
        error: "You have reached the hourly message limit. Please try again shortly.",
      },
      { status: 429 },
    );
  }

  // Optional webhook notification ONLY for non-spam, non-blocked genuine inquiries
  if (!rpcResult.blocked && triage.status !== "spam") {
    const webhookUrl = await readOptionalWebhookUrl();
    if (webhookUrl) {
      void fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `[${triage.priority.toUpperCase()} · ${triage.normalized.category}] New contact message from ${triage.normalized.name} (${triage.normalized.email})${triage.normalized.subject ? ` — ${triage.normalized.subject}` : ""}`,
        }),
        signal: AbortSignal.timeout(3500),
      }).catch(() => {});
    }
  }

  return NextResponse.json({
    ok: true,
    id: rpcResult.id ?? null,
    category: triage.normalized.category,
    message: "Thank you for reaching out! We have received your message and will reply within 24 hours.",
  });
}
