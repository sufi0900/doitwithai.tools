import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import {
  getCreemCheckoutSession,
  getCreemSubscription,
  resolvePlanFromCreemProductId,
  type CreemBillingCycle,
} from "@/lib/billing/creem.server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import { recordBillingEntitlementEvent } from "@/lib/billing/entitlement-events.server";
import { normalizeStudioPlanTier, type StudioPlanTier } from "@/lib/billing/studio-plans";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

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
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: "Please sign in with Google." },
      { status: 401, headers: privateResponseHeaders },
    );
  }

  const admin = getStudioServiceRoleClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Billing service unavailable." },
      { status: 503, headers: privateResponseHeaders },
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      checkoutId?: string;
      subscriptionId?: string;
    };
    const checkoutId = typeof body.checkoutId === "string" ? body.checkoutId.trim() : "";
    let subscriptionId =
      typeof body.subscriptionId === "string" ? body.subscriptionId.trim() : "";

    let productId = "";
    let customerId = "";
    let metaUserId = "";
    let metaTierRaw = "";
    let metaCycleRaw = "";
    let subRecord: Record<string, unknown> = {};

    if (checkoutId) {
      const res = await getCreemCheckoutSession(checkoutId);
      if (res.ok && res.checkout) {
        const checkout = res.checkout;
        const status = String(checkout.status ?? "").toLowerCase();
        if (status !== "completed") {
          return NextResponse.json(
            { ok: false, pending: true, status },
            { status: 202, headers: privateResponseHeaders },
          );
        }
        const meta = asRecord(checkout.metadata);
        metaUserId = String(meta.user_id ?? meta.userId ?? "").trim();
        metaTierRaw = String(meta.plan_tier ?? "").trim();
        metaCycleRaw = String(meta.billing_cycle ?? "").trim();
        productId = extractId(checkout.product);
        customerId = extractId(checkout.customer);
        subscriptionId = subscriptionId || extractId(checkout.subscription);
      }
    }

    if (subscriptionId) {
      const subRes = await getCreemSubscription(subscriptionId);
      if (subRes.ok && subRes.subscription) {
        subRecord = subRes.subscription;
        const meta = asRecord(subRecord.metadata);
        if (!metaUserId) metaUserId = String(meta.user_id ?? meta.userId ?? "").trim();
        if (!metaTierRaw) metaTierRaw = String(meta.plan_tier ?? "").trim();
        if (!metaCycleRaw) metaCycleRaw = String(meta.billing_cycle ?? "").trim();
        if (!productId) productId = extractId(subRecord.product);
        if (!customerId) customerId = extractId(subRecord.customer);
      }
    }

    if (!checkoutId && !subscriptionId) {
      return NextResponse.json(
        { ok: false, error: "Missing checkoutId or subscriptionId." },
        { status: 400, headers: privateResponseHeaders },
      );
    }

    // Security check: ensure this checkout/subscription belongs to the authenticated user
    if (metaUserId && metaUserId !== auth.userId) {
      return NextResponse.json(
        { ok: false, error: "Subscription does not belong to the signed-in account." },
        { status: 403, headers: privateResponseHeaders },
      );
    }

    const { data: currentEnt } = await admin
      .from("studio_user_entitlements")
      .select("source, plan_tier, billing_cycle, provider_customer_id, provider_subscription_id")
      .eq("user_id", auth.userId)
      .maybeSingle();

    if (
      currentEnt?.source === "admin_override" &&
      normalizeStudioPlanTier(currentEnt.plan_tier) === "unlimited"
    ) {
      return NextResponse.json(
        { ok: true, planTier: "unlimited", synced: false },
        { headers: privateResponseHeaders },
      );
    }

    const resolvedFromProduct = resolvePlanFromCreemProductId(productId);
    const metaTier = metaTierRaw ? normalizeStudioPlanTier(metaTierRaw) : null;
    const resolvedTier: StudioPlanTier =
      resolvedFromProduct?.tier ??
      (metaTier && metaTier !== "free" && metaTier !== "unlimited" ? metaTier : null) ??
      "starter";

    const resolvedCycle: CreemBillingCycle =
      resolvedFromProduct?.billingCycle ?? (metaCycleRaw === "yearly" ? "yearly" : "monthly");

    const nowIso = new Date().toISOString();
    const periodStart = parseIsoOrNull(subRecord.current_period_start_date) || nowIso;
    const periodEnd =
      parseIsoOrNull(subRecord.current_period_end_date) ||
      fallbackPeriodEnd(periodStart, resolvedCycle);

    const rawStatus = String(subRecord.status ?? "active").toLowerCase();
    const mappedStatus =
      rawStatus === "scheduled_cancel"
        ? "scheduled_cancel"
        : rawStatus === "trialing"
          ? "trialing"
          : "active";

    await admin.from("studio_user_entitlements").upsert(
      {
        user_id: auth.userId,
        plan_tier: resolvedTier,
        billing_cycle: resolvedCycle,
        source: "creem",
        status: mappedStatus,
        provider: "creem",
        provider_customer_id: customerId || currentEnt?.provider_customer_id || null,
        provider_subscription_id: subscriptionId || currentEnt?.provider_subscription_id || null,
        period_start: periodStart,
        period_end: periodEnd,
        admin_note: "",
        admin_updated_by: null,
      },
      { onConflict: "user_id" },
    );

    await recordBillingEntitlementEvent(admin, {
      userId: auth.userId,
      eventSource: "creem",
      eventType: "checkout_completed",
      fromPlan: currentEnt?.plan_tier ?? "free",
      toPlan: resolvedTier,
      billingCycle: resolvedCycle,
      creemEventId: checkoutId ? `sync_checkout_${checkoutId}` : null,
      creemSubscriptionId: subscriptionId || currentEnt?.provider_subscription_id || null,
      creemCustomerId: customerId || currentEnt?.provider_customer_id || null,
      creemProductId: productId || null,
      note: "Synced immediately on return from Creem checkout",
    });

    return NextResponse.json(
      {
        ok: true,
        synced: true,
        planTier: resolvedTier,
        billingCycle: resolvedCycle,
      },
      { headers: privateResponseHeaders },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not sync checkout status." },
      { status: 500, headers: privateResponseHeaders },
    );
  }
}
