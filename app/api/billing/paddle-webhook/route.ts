import { NextResponse } from "next/server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import type { StudioPlanTier } from "@/lib/billing/studio-plans";

export const dynamic = "force-dynamic";

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyPaddleSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string,
): Promise<boolean> {
  if (!signatureHeader || !webhookSecret) return false;
  const parts = Object.fromEntries(
    signatureHeader
      .split(";")
      .map((pair) => pair.trim().split("="))
      .filter((kv): kv is [string, string] => kv.length === 2),
  );
  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1) return false;

  // Reject stale replay attempts (> 5 minutes)
  const tsSeconds = Number(ts);
  if (!Number.isFinite(tsSeconds) || Math.abs(Date.now() / 1000 - tsSeconds) > 300) {
    return false;
  }

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(webhookSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${ts}:${rawBody}`),
  );
  const expectedHex = Array.from(new Uint8Array(signed))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return timingSafeEqualHex(expectedHex.toLowerCase(), h1.toLowerCase());
}

function resolveTierFromPaddlePriceId(priceId: string | undefined): {
  tier: StudioPlanTier;
  billingCycle: "monthly" | "yearly";
} | null {
  if (!priceId) return null;
  const map: Array<[string | undefined, StudioPlanTier, "monthly" | "yearly"]> = [
    [process.env.PADDLE_PRICE_STARTER_MONTHLY, "starter", "monthly"],
    [process.env.PADDLE_PRICE_STARTER_YEARLY, "starter", "yearly"],
    [process.env.PADDLE_PRICE_PRO_MONTHLY, "pro", "monthly"],
    [process.env.PADDLE_PRICE_PRO_YEARLY, "pro", "yearly"],
    [process.env.PADDLE_PRICE_AGENCY_MONTHLY, "agency", "monthly"],
    [process.env.PADDLE_PRICE_AGENCY_YEARLY, "agency", "yearly"],
  ];
  for (const [envPrice, tier, billingCycle] of map) {
    if (envPrice && envPrice.trim() === priceId.trim()) {
      return { tier, billingCycle };
    }
  }
  return null;
}

export async function POST(request: Request) {
  const webhookSecret = process.env.PADDLE_WEBHOOK_SECRET?.trim() || "";
  if (!webhookSecret) {
    return NextResponse.json(
      { ok: false, error: "Paddle webhook secret not configured." },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("paddle-signature");
  const isValid = await verifyPaddleSignature(rawBody, signature, webhookSecret);
  if (!isValid) {
    return NextResponse.json(
      { ok: false, error: "Invalid Paddle webhook signature." },
      { status: 401 },
    );
  }

  let event: Record<string, unknown>;
  try {
    event = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed JSON." }, { status: 400 });
  }

  const eventId = String(event.event_id ?? "");
  const eventType = String(event.event_type ?? "");
  const data = (event.data ?? {}) as Record<string, unknown>;

  if (!eventId || !eventType) {
    return NextResponse.json({ ok: false, error: "Missing event metadata." }, { status: 400 });
  }

  const admin = getStudioServiceRoleClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Supabase service client unavailable." },
      { status: 503 },
    );
  }

  // Idempotency guard
  const { error: idempErr } = await admin
    .from("studio_paddle_webhook_events")
    .insert({ event_id: eventId, event_type: eventType, payload: event });

  if (idempErr) {
    // Duplicate event already processed
    return NextResponse.json({ ok: true, duplicate: true });
  }

  const customData = (data.custom_data ?? {}) as Record<string, unknown>;
  let userId = typeof customData.user_id === "string" ? customData.user_id.trim() : "";
  const subscriptionId = typeof data.id === "string" ? data.id : "";
  const customerId = typeof data.customer_id === "string" ? data.customer_id : "";

  if (!userId && subscriptionId) {
    const { data: existingBySub } = await admin
      .from("studio_user_entitlements")
      .select("user_id")
      .eq("provider_subscription_id", subscriptionId)
      .maybeSingle();
    if (existingBySub?.user_id) userId = String(existingBySub.user_id);
  }

  if (!userId) {
    return NextResponse.json({ ok: true, ignored: "NO_USER_ID" });
  }

  // Respect Admin Studio manual overrides — never clobber source='admin_override'
  const { data: currentEnt } = await admin
    .from("studio_user_entitlements")
    .select("source")
    .eq("user_id", userId)
    .maybeSingle();

  if (currentEnt?.source === "admin_override") {
    return NextResponse.json({ ok: true, skipped: "ADMIN_OVERRIDE_PROTECTED" });
  }

  const items = Array.isArray(data.items)
    ? (data.items as Array<{ price?: { id?: string } }>)
    : [];
  const firstPriceId = items[0]?.price?.id;
  const resolved = resolveTierFromPaddlePriceId(firstPriceId);
  const billingPeriod = (data.current_billing_period ?? {}) as {
    starts_at?: string;
    ends_at?: string;
  };

  if (
    eventType === "subscription.created" ||
    eventType === "subscription.activated" ||
    eventType === "subscription.updated"
  ) {
    const rawStatus = String(data.status ?? "active").toLowerCase();
    const mappedStatus =
      rawStatus === "canceled" || rawStatus === "cancelled"
        ? "canceled"
        : rawStatus === "past_due"
          ? "past_due"
          : rawStatus === "paused"
            ? "paused"
            : rawStatus === "trialing"
              ? "trialing"
              : "active";

    await admin.from("studio_user_entitlements").upsert(
      {
        user_id: userId,
        plan_tier: mappedStatus === "canceled" ? "free" : (resolved?.tier ?? "pro"),
        billing_cycle: resolved?.billingCycle ?? "monthly",
        source: "paddle",
        status: mappedStatus,
        provider: "paddle",
        provider_customer_id: customerId || null,
        provider_subscription_id: subscriptionId || null,
        period_start: billingPeriod.starts_at ?? new Date().toISOString(),
        period_end: billingPeriod.ends_at ?? null,
      },
      { onConflict: "user_id" },
    );
  } else if (eventType === "subscription.canceled") {
    await admin
      .from("studio_user_entitlements")
      .update({
        plan_tier: "free",
        status: "canceled",
        source: "paddle",
        period_end: billingPeriod.ends_at ?? new Date().toISOString(),
      })
      .eq("user_id", userId);
  } else if (eventType === "subscription.past_due") {
    await admin
      .from("studio_user_entitlements")
      .update({ status: "past_due" })
      .eq("user_id", userId);
  }

  return NextResponse.json({ ok: true, processed: eventType });
}
