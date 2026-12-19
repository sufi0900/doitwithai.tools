import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import {
  cancelCreemSubscription,
  getCreemSubscription,
} from "@/lib/billing/creem.server";
import { recordBillingEntitlementEvent } from "@/lib/billing/entitlement-events.server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: "Please sign in with Google to manage your subscription." },
      { status: 401, headers: privateResponseHeaders },
    );
  }

  const admin = getStudioServiceRoleClient();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Billing service is temporarily unavailable." },
      { status: 503, headers: privateResponseHeaders },
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    reason?: string;
    mode?: "scheduled";
  };
  const reason =
    typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";

  const { data: entitlement } = await admin
    .from("studio_user_entitlements")
    .select(
      "plan_tier, billing_cycle, source, status, period_end, provider_customer_id, provider_subscription_id",
    )
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (!entitlement || entitlement.plan_tier === "free") {
    return NextResponse.json(
      { ok: false, error: "No active paid subscription to cancel." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  if (entitlement.source === "admin_override") {
    return NextResponse.json(
      {
        ok: false,
        error:
          "This plan is managed directly by the Do It With AI Tools team with no recurring Creem charge.",
      },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  const subscriptionId =
    typeof entitlement.provider_subscription_id === "string"
      ? entitlement.provider_subscription_id.trim()
      : "";

  if (!subscriptionId) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "No Creem subscription ID is linked to this account yet. Use the billing link in your Creem receipt email or contact support@doitwithai.tools.",
      },
      { status: 404, headers: privateResponseHeaders },
    );
  }

  if (entitlement.status === "scheduled_cancel") {
    return NextResponse.json(
      {
        ok: true,
        alreadyScheduled: true,
        status: "scheduled_cancel",
        periodEnd: entitlement.period_end,
      },
      { headers: privateResponseHeaders },
    );
  }

  // Zero-trust guarantee: ALWAYS confirm cancellation directly with Creem FIRST.
  // Never flip Supabase to scheduled_cancel unless Creem confirms auto-renewal is stopped.
  let confirmedStatus: "scheduled_cancel" | "canceled" | null = null;
  let periodEnd =
    typeof entitlement.period_end === "string" ? entitlement.period_end : null;

  const cancelRes = await cancelCreemSubscription({
    subscriptionId,
    cancelMode: "scheduled",
  });

  if (cancelRes.ok && cancelRes.subscription) {
    const rawStatus = String(cancelRes.subscription.status ?? "").toLowerCase();
    confirmedStatus =
      rawStatus === "canceled" || rawStatus === "cancelled" || rawStatus === "expired"
        ? "canceled"
        : "scheduled_cancel";
    if (typeof cancelRes.subscription.current_period_end_date === "string") {
      const parsed = new Date(cancelRes.subscription.current_period_end_date);
      if (!Number.isNaN(parsed.getTime())) {
        periodEnd = parsed.toISOString();
      }
    }
  } else {
    // Double-check true remote state in case Creem succeeded right before a network glitch
    const check = await getCreemSubscription(subscriptionId);
    const remoteStatus = String(check.subscription?.status ?? "").toLowerCase();
    if (
      remoteStatus === "scheduled_cancel" ||
      remoteStatus === "canceled" ||
      remoteStatus === "cancelled" ||
      remoteStatus === "expired"
    ) {
      confirmedStatus =
        remoteStatus === "scheduled_cancel" ? "scheduled_cancel" : "canceled";
      if (typeof check.subscription?.current_period_end_date === "string") {
        const parsed = new Date(check.subscription.current_period_end_date);
        if (!Number.isNaN(parsed.getTime())) {
          periodEnd = parsed.toISOString();
        }
      }
    } else {
      return NextResponse.json(
        {
          ok: false,
          error:
            cancelRes.error ||
            "Could not confirm cancellation with Creem right now. Please retry or use the Billing Portal to make sure auto-renewal is turned off.",
        },
        {
          status: cancelRes.status >= 400 ? cancelRes.status : 502,
          headers: privateResponseHeaders,
        },
      );
    }
  }

  const nowIso = new Date().toISOString();
  const periodEndMs = periodEnd ? Date.parse(periodEnd) : NaN;
  const hasFuturePaidPeriod = Number.isFinite(periodEndMs) && periodEndMs > Date.now();
  // SaaS invariant: turning off auto-renewal during a paid billing period MUST keep the paid
  // plan active through `periodEnd`. Only drop to `free` immediately when the period has ended.
  const keepPaidAccessThroughPeriod = hasFuturePaidPeriod;
  const effectiveStatus = keepPaidAccessThroughPeriod ? "scheduled_cancel" : confirmedStatus;
  const isImmediate = effectiveStatus === "canceled" && !hasFuturePaidPeriod;

  const { error: updateErr } = await admin
    .from("studio_user_entitlements")
    .update({
      status: effectiveStatus,
      plan_tier: isImmediate ? "free" : entitlement.plan_tier,
      period_end: isImmediate ? nowIso : periodEnd,
      cancel_requested_at: nowIso,
      cancel_reason: reason || null,
      past_due_since: null,
    })
    .eq("user_id", auth.userId);

  if (updateErr) {
    return NextResponse.json(
      {
        ok: false,
        error: "Auto-renewal was updated with Creem, but saving status failed. Please refresh in a moment.",
      },
      { status: 500, headers: privateResponseHeaders },
    );
  }

  await recordBillingEntitlementEvent(admin, {
    userId: auth.userId,
    eventSource: "creem",
    eventType: isImmediate ? "subscription_canceled" : "subscription_scheduled_cancel",
    fromPlan: String(entitlement.plan_tier),
    toPlan: isImmediate ? "free" : String(entitlement.plan_tier),
    billingCycle: entitlement.billing_cycle === "yearly" ? "yearly" : "monthly",
    creemSubscriptionId: subscriptionId,
    creemCustomerId:
      typeof entitlement.provider_customer_id === "string"
        ? entitlement.provider_customer_id
        : null,
    note: reason
      ? `Auto-renewal turned off by user (${reason})`
      : "Auto-renewal turned off by user",
  });

  return NextResponse.json(
    {
      ok: true,
      status: effectiveStatus,
      periodEnd: isImmediate ? nowIso : periodEnd,
      cancelRequestedAt: nowIso,
    },
    { headers: privateResponseHeaders },
  );
}
