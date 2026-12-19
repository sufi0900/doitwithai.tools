import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { resumeCreemSubscription } from "@/lib/billing/creem.server";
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

  const { data: entitlement } = await admin
    .from("studio_user_entitlements")
    .select(
      "plan_tier, billing_cycle, source, status, period_end, provider_customer_id, provider_subscription_id",
    )
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (!entitlement || entitlement.plan_tier === "free") {
    return NextResponse.json(
      { ok: false, error: "No eligible subscription found to resume." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  const currentStatus = String(entitlement.status ?? "");
  if (currentStatus !== "scheduled_cancel" && currentStatus !== "paused") {
    return NextResponse.json(
      {
        ok: false,
        error: "Only scheduled-cancel or paused subscriptions can be resumed.",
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
        error: "No Creem subscription ID linked. Please open the Billing Portal.",
      },
      { status: 404, headers: privateResponseHeaders },
    );
  }

  const res = await resumeCreemSubscription(subscriptionId);
  if (!res.ok) {
    return NextResponse.json(
      {
        ok: false,
        error:
          res.error ||
          "Could not resume your subscription right now. Please try again or use the Billing Portal.",
      },
      {
        status: res.status >= 400 ? res.status : 502,
        headers: privateResponseHeaders,
      },
    );
  }

  let periodEnd =
    typeof entitlement.period_end === "string" ? entitlement.period_end : null;
  if (typeof res.subscription?.current_period_end_date === "string") {
    const parsed = new Date(res.subscription.current_period_end_date);
    if (!Number.isNaN(parsed.getTime())) {
      periodEnd = parsed.toISOString();
    }
  }

  await admin
    .from("studio_user_entitlements")
    .update({
      status: "active",
      period_end: periodEnd,
      cancel_requested_at: null,
      cancel_reason: null,
      past_due_since: null,
    })
    .eq("user_id", auth.userId);

  await recordBillingEntitlementEvent(admin, {
    userId: auth.userId,
    eventSource: "creem",
    eventType: "subscription_resumed",
    fromPlan: String(entitlement.plan_tier),
    toPlan: String(entitlement.plan_tier),
    billingCycle: entitlement.billing_cycle === "yearly" ? "yearly" : "monthly",
    creemSubscriptionId: subscriptionId,
    creemCustomerId:
      typeof entitlement.provider_customer_id === "string"
        ? entitlement.provider_customer_id
        : null,
    note: "Auto-renewal resumed by user",
  });

  return NextResponse.json(
    {
      ok: true,
      status: "active",
      periodEnd,
    },
    { headers: privateResponseHeaders },
  );
}
