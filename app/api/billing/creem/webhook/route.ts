import { NextResponse } from "next/server";
import {
  getCreemWebhookSecret,
  resolvePlanFromCreemProductId,
  verifyCreemWebhookSignature,
  type CreemBillingCycle,
} from "@/lib/billing/creem.server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import { recordBillingEntitlementEvent } from "@/lib/billing/entitlement-events.server";
import { normalizeStudioPlanTier, type StudioPlanTier } from "@/lib/billing/studio-plans";

export const dynamic = "force-dynamic";

const TIER_RANK: Record<StudioPlanTier, number> = {
  free: 0,
  starter: 1,
  pro: 2,
  agency: 3,
  unlimited: 4,
};

function asRecord(val: unknown): Record<string, unknown> {
  return val && typeof val === "object" && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : {};
}

function extractId(val: unknown): string {
  if (typeof val === "string") return val.trim();
  const rec = asRecord(val);
  return typeof rec.id === "string" ? rec.id.trim() : "";
}

function parseIsoOrNull(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function fallbackPeriodEnd(startIso: string, cycle: CreemBillingCycle): string {
  const start = new Date(startIso);
  const days = cycle === "yearly" ? 365 : 31;
  return new Date(start.getTime() + days * 24 * 60 * 60 * 1000).toISOString();
}

export async function POST(request: Request) {
  const webhookSecret = getCreemWebhookSecret();
  if (!webhookSecret) {
    return NextResponse.json(
      { ok: false, error: "Creem webhook secret not configured." },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("creem-signature");
  const isValid = await verifyCreemWebhookSignature(rawBody, signature, webhookSecret);
  if (!isValid) {
    return NextResponse.json(
      { ok: false, error: "Invalid Creem webhook signature." },
      { status: 401 },
    );
  }

  let event: Record<string, unknown>;
  try {
    event = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed JSON." }, { status: 400 });
  }

  const eventId = String(event.id ?? "").trim();
  const eventType = String(event.eventType ?? event.event_type ?? "").trim();
  const obj = asRecord(event.object);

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

  // Idempotency guard (Creem retries keep the same event id)
  const { error: idempErr } = await admin
    .from("studio_creem_webhook_events")
    .insert({ event_id: eventId, event_type: eventType, payload: event });

  if (idempErr) {
    if (idempErr.code === "23505") {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    return NextResponse.json(
      { ok: false, error: "Could not record webhook event." },
      { status: 500 },
    );
  }

  const orderObj = asRecord(obj.order);
  const subObj = asRecord(obj.subscription);
  const txObj = asRecord(obj.transaction);

  const metadata = {
    ...asRecord(orderObj.metadata),
    ...asRecord(subObj.metadata),
    ...asRecord(obj.metadata),
  };

  let userId =
    typeof metadata.user_id === "string"
      ? metadata.user_id.trim()
      : typeof metadata.userId === "string"
        ? metadata.userId.trim()
        : "";

  const isSubscriptionObj = obj.object === "subscription";
  const subscriptionId =
    (isSubscriptionObj ? extractId(obj.id) : extractId(obj.subscription)) ||
    extractId(txObj.subscription);

  const customerId =
    extractId(obj.customer) ||
    extractId(subObj.customer) ||
    extractId(orderObj.customer) ||
    extractId(txObj.customer);

  const productId =
    extractId(obj.product) ||
    extractId(subObj.product) ||
    extractId(orderObj.product);

  // Fallback user resolution for renewals, cancellations, refunds, or disputes without metadata
  if (!userId && subscriptionId) {
    const { data: bySub } = await admin
      .from("studio_user_entitlements")
      .select("user_id")
      .eq("provider_subscription_id", subscriptionId)
      .maybeSingle();
    if (bySub?.user_id) userId = String(bySub.user_id);
  }

  if (!userId && customerId) {
    const { data: byCust } = await admin
      .from("studio_user_entitlements")
      .select("user_id")
      .eq("provider_customer_id", customerId)
      .maybeSingle();
    if (byCust?.user_id) userId = String(byCust.user_id);
  }

  if (!userId) {
    return NextResponse.json({ ok: true, ignored: "NO_USER_ID", eventType });
  }

  const { data: currentEnt } = await admin
    .from("studio_user_entitlements")
    .select("source, plan_tier, billing_cycle, period_end, provider_customer_id, provider_subscription_id")
    .eq("user_id", userId)
    .maybeSingle();

  const resolvedFromProduct = resolvePlanFromCreemProductId(productId);
  const metaTierRaw = typeof metadata.plan_tier === "string" ? metadata.plan_tier : "";
  const metaTier = metaTierRaw ? normalizeStudioPlanTier(metaTierRaw) : null;
  const resolvedTier: StudioPlanTier =
    resolvedFromProduct?.tier ??
    (metaTier && metaTier !== "free" && metaTier !== "unlimited" ? metaTier : null) ??
    normalizeStudioPlanTier(currentEnt?.plan_tier ?? "starter");

  const resolvedCycle: CreemBillingCycle =
    resolvedFromProduct?.billingCycle ??
    (metadata.billing_cycle === "yearly"
      ? "yearly"
      : currentEnt?.billing_cycle === "yearly"
        ? "yearly"
        : "monthly");

  // Protect Admin Studio overrides ONLY for `unlimited` or an equal/higher admin-assigned tier.
  // If an admin previously switched an account to `free` (or a lower tier) and the user
  // completed a paid Creem checkout for a higher tier, let the paid subscription take over.
  if (currentEnt?.source === "admin_override") {
    const currentAdminTier = normalizeStudioPlanTier(currentEnt.plan_tier);
    const isPaidActivationEvent =
      eventType === "checkout.completed" ||
      eventType === "subscription.active" ||
      eventType === "subscription.paid" ||
      eventType === "subscription.trialing" ||
      eventType === "subscription.update";

    if (
      currentAdminTier === "unlimited" ||
      !isPaidActivationEvent ||
      TIER_RANK[resolvedTier] <= TIER_RANK[currentAdminTier]
    ) {
      return NextResponse.json({ ok: true, skipped: "ADMIN_OVERRIDE_PROTECTED" });
    }
  }

  const nowIso = new Date().toISOString();
  const periodStart =
    parseIsoOrNull(obj.current_period_start_date) ||
    parseIsoOrNull(subObj.current_period_start_date) ||
    nowIso;
  const periodEnd =
    parseIsoOrNull(obj.current_period_end_date) ||
    parseIsoOrNull(subObj.current_period_end_date) ||
    fallbackPeriodEnd(periodStart, resolvedCycle);

  const resolvedCustomerId = customerId || currentEnt?.provider_customer_id || null;
  const resolvedSubscriptionId = subscriptionId || currentEnt?.provider_subscription_id || null;

  if (
    eventType === "checkout.completed" ||
    eventType === "subscription.active" ||
    eventType === "subscription.paid" ||
    eventType === "subscription.trialing" ||
    eventType === "subscription.update"
  ) {
    const rawStatus = String(obj.status ?? subObj.status ?? "active").toLowerCase();
    const mappedStatus =
      eventType === "subscription.trialing" || rawStatus === "trialing"
        ? "trialing"
        : rawStatus === "scheduled_cancel"
          ? "scheduled_cancel"
          : rawStatus === "canceled" || rawStatus === "cancelled" || rawStatus === "expired"
            ? "canceled"
            : rawStatus === "past_due" || rawStatus === "unpaid"
              ? "past_due"
              : rawStatus === "paused"
                ? "paused"
                : "active";

    await admin.from("studio_user_entitlements").upsert(
      {
        user_id: userId,
        plan_tier: mappedStatus === "canceled" ? "free" : resolvedTier,
        billing_cycle: resolvedCycle,
        source: "creem",
        status: mappedStatus,
        provider: "creem",
        provider_customer_id: resolvedCustomerId,
        provider_subscription_id: resolvedSubscriptionId,
        period_start: periodStart,
        period_end: periodEnd,
        cancel_requested_at: mappedStatus === "active" || mappedStatus === "trialing" ? null : undefined,
        cancel_reason: mappedStatus === "active" || mappedStatus === "trialing" ? null : undefined,
        past_due_since: mappedStatus === "active" || mappedStatus === "trialing" ? null : undefined,
        admin_note: "",
        admin_updated_by: null,
      },
      { onConflict: "user_id" },
    );

    const productObj = asRecord(obj.product);
    const rawAmount =
      typeof orderObj.amount === "number"
        ? orderObj.amount
        : typeof obj.amount === "number"
          ? obj.amount
          : typeof productObj.price === "number"
            ? productObj.price
            : null;
    const rawCurrency =
      typeof orderObj.currency === "string"
        ? orderObj.currency
        : typeof obj.currency === "string"
          ? obj.currency
          : "USD";
    const rawDiscount =
      typeof orderObj.discount_code === "string"
        ? orderObj.discount_code
        : typeof obj.discount_code === "string"
          ? obj.discount_code
          : null;
    const rawOrderId = typeof orderObj.id === "string" ? orderObj.id : null;
    const normalizedEventType =
      eventType === "checkout.completed"
        ? "checkout_completed"
        : eventType === "subscription.paid"
          ? "subscription_paid"
          : eventType === "subscription.update"
            ? "subscription_upgraded"
            : eventType.replaceAll(".", "_");

    await recordBillingEntitlementEvent(admin, {
      userId,
      eventSource: "creem",
      eventType: normalizedEventType,
      fromPlan: currentEnt?.plan_tier ?? "free",
      toPlan: mappedStatus === "canceled" ? "free" : resolvedTier,
      billingCycle: resolvedCycle,
      amountCents: rawAmount,
      currency: rawCurrency,
      discountCode: rawDiscount,
      creemEventId: eventId || null,
      creemOrderId: rawOrderId,
      creemSubscriptionId: resolvedSubscriptionId,
      creemCustomerId: resolvedCustomerId,
      creemProductId: productId || null,
      note: `Creem ${eventType}`,
    });

    return NextResponse.json({ ok: true, processed: eventType, planTier: resolvedTier });
  }

  if (eventType === "subscription.scheduled_cancel") {
    // Keep paid access active through the end of the already-paid billing period
    await admin
      .from("studio_user_entitlements")
      .update({
        source: "creem",
        status: "scheduled_cancel",
        provider: "creem",
        provider_customer_id: resolvedCustomerId,
        provider_subscription_id: resolvedSubscriptionId,
        period_end: periodEnd,
        cancel_requested_at: nowIso,
        past_due_since: null,
      })
      .eq("user_id", userId);

    await recordBillingEntitlementEvent(admin, {
      userId,
      eventSource: "creem",
      eventType: "subscription_scheduled_cancel",
      fromPlan: currentEnt?.plan_tier ?? resolvedTier,
      toPlan: currentEnt?.plan_tier ?? resolvedTier,
      billingCycle: resolvedCycle,
      creemEventId: eventId || null,
      creemSubscriptionId: resolvedSubscriptionId,
      creemCustomerId: resolvedCustomerId,
      creemProductId: productId || null,
      note: "Subscription scheduled to cancel at end of billing period",
    });

    return NextResponse.json({ ok: true, processed: eventType });
  }

  if (
    eventType === "subscription.canceled" ||
    eventType === "subscription.expired" ||
    eventType === "refund.created" ||
    eventType === "dispute.created"
  ) {
    const rawOrderId =
      typeof orderObj.id === "string"
        ? orderObj.id
        : typeof obj.order_id === "string"
          ? obj.order_id
          : null;
    const rawRefundAmount =
      typeof obj.refund_amount === "number"
        ? obj.refund_amount
        : typeof orderObj.amount === "number"
          ? orderObj.amount
          : typeof obj.amount === "number"
            ? obj.amount
            : null;
    const rawRefundCurrency =
      typeof obj.refund_currency === "string"
        ? obj.refund_currency
        : typeof orderObj.currency === "string"
          ? orderObj.currency
          : typeof obj.currency === "string"
            ? obj.currency
            : "USD";

    const existingPeriodEnd =
      parseIsoOrNull(currentEnt?.period_end) ||
      parseIsoOrNull(obj.current_period_end_date) ||
      parseIsoOrNull(subObj.current_period_end_date);
    const existingPeriodEndMs = existingPeriodEnd ? Date.parse(existingPeriodEnd) : NaN;
    const isRevocationEvent =
      eventType === "refund.created" ||
      eventType === "dispute.created" ||
      eventType === "subscription.expired";
    const preservePaidThroughPeriod =
      !isRevocationEvent &&
      Number.isFinite(existingPeriodEndMs) &&
      existingPeriodEndMs > Date.now() &&
      normalizeStudioPlanTier(currentEnt?.plan_tier ?? "free") !== "free";

    await admin
      .from("studio_user_entitlements")
      .update({
        plan_tier: preservePaidThroughPeriod ? currentEnt?.plan_tier : "free",
        status: preservePaidThroughPeriod ? "scheduled_cancel" : "canceled",
        source: "creem",
        provider: "creem",
        provider_customer_id: resolvedCustomerId,
        provider_subscription_id: resolvedSubscriptionId,
        period_end: preservePaidThroughPeriod ? existingPeriodEnd : nowIso,
        cancel_requested_at: nowIso,
        past_due_since: null,
      })
      .eq("user_id", userId);

    if (eventType === "refund.created" && rawOrderId) {
      await admin
        .from("studio_refund_requests")
        .update({
          status: "refunded",
          resolved_at: nowIso,
          admin_note: "Automatically marked refunded via Creem webhook.",
        })
        .eq("user_id", userId)
        .eq("creem_order_id", rawOrderId);
    }

    await recordBillingEntitlementEvent(admin, {
      userId,
      eventSource: "creem",
      eventType: eventType.replaceAll(".", "_"),
      fromPlan: currentEnt?.plan_tier ?? resolvedTier,
      toPlan: "free",
      billingCycle: resolvedCycle,
      amountCents: rawRefundAmount,
      currency: rawRefundCurrency,
      creemEventId: eventId || null,
      creemOrderId: rawOrderId,
      creemSubscriptionId: resolvedSubscriptionId,
      creemCustomerId: resolvedCustomerId,
      creemProductId: productId || null,
      note:
        eventType === "refund.created"
          ? `Refund processed via Creem${resolvedSubscriptionId ? " (verify subscription is canceled in Creem)" : ""}`
          : `Creem ${eventType}`,
    });

    return NextResponse.json({ ok: true, processed: eventType, planTier: "free" });
  }

  if (eventType === "subscription.past_due" || eventType === "subscription.unpaid") {
    const { data: existingPastDue } = await admin
      .from("studio_user_entitlements")
      .select("past_due_since")
      .eq("user_id", userId)
      .maybeSingle();

    await admin
      .from("studio_user_entitlements")
      .update({
        status: "past_due",
        provider_customer_id: resolvedCustomerId,
        provider_subscription_id: resolvedSubscriptionId,
        past_due_since: existingPastDue?.past_due_since || nowIso,
      })
      .eq("user_id", userId);

    await recordBillingEntitlementEvent(admin, {
      userId,
      eventSource: "creem",
      eventType: eventType.replaceAll(".", "_"),
      fromPlan: currentEnt?.plan_tier ?? resolvedTier,
      toPlan: currentEnt?.plan_tier ?? resolvedTier,
      billingCycle: resolvedCycle,
      creemEventId: eventId || null,
      creemSubscriptionId: resolvedSubscriptionId,
      creemCustomerId: resolvedCustomerId,
      creemProductId: productId || null,
      note:
        eventType === "subscription.unpaid"
          ? "Recurring renewal remained unpaid after retries"
          : "Recurring renewal payment failed — 7-day grace period active",
    });

    return NextResponse.json({ ok: true, processed: eventType });
  }

  if (eventType === "subscription.paused") {
    await admin
      .from("studio_user_entitlements")
      .update({
        status: "paused",
        provider_customer_id: resolvedCustomerId,
        provider_subscription_id: resolvedSubscriptionId,
      })
      .eq("user_id", userId);

    await recordBillingEntitlementEvent(admin, {
      userId,
      eventSource: "creem",
      eventType: "subscription_paused",
      fromPlan: currentEnt?.plan_tier ?? resolvedTier,
      toPlan: "free",
      billingCycle: resolvedCycle,
      creemEventId: eventId || null,
      creemSubscriptionId: resolvedSubscriptionId,
      creemCustomerId: resolvedCustomerId,
      creemProductId: productId || null,
      note: "Subscription paused — paid quota suspended until resumed",
    });

    return NextResponse.json({ ok: true, processed: eventType });
  }

  // Acknowledge all other Creem webhook events cleanly with 200 OK
  return NextResponse.json({ ok: true, ignored: eventType });
}
