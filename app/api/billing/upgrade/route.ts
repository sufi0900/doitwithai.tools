import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import {
  getCreemProductIdForPlan,
  upgradeCreemSubscription,
  type CreemBillingCycle,
} from "@/lib/billing/creem.server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import { recordBillingEntitlementEvent } from "@/lib/billing/entitlement-events.server";
import {
  STUDIO_PLAN_POLICIES,
  normalizeStudioPlanTier,
} from "@/lib/billing/studio-plans";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

function parseIsoOrNull(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: "Please sign in with Google before changing plans." },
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

  try {
    const body = (await request.json()) as {
      planTier?: string;
      billingCycle?: CreemBillingCycle;
    };

    const targetTier = normalizeStudioPlanTier(body.planTier);
    if (targetTier === "free" || targetTier === "unlimited") {
      return NextResponse.json(
        {
          ok: false,
          error: "To cancel back to Free, open Manage Billing & Invoices.",
        },
        { status: 400, headers: privateResponseHeaders },
      );
    }

    const cycle: CreemBillingCycle = body.billingCycle === "yearly" ? "yearly" : "monthly";
    const { data: currentEnt } = await admin
      .from("studio_user_entitlements")
      .select(
        "plan_tier, billing_cycle, source, status, period_start, period_end, provider_customer_id, provider_subscription_id",
      )
      .eq("user_id", auth.userId)
      .maybeSingle();

    if (
      !currentEnt ||
      currentEnt.source !== "creem" ||
      !currentEnt.provider_subscription_id
    ) {
      return NextResponse.json(
        {
          ok: false,
          code: "NO_ACTIVE_SUBSCRIPTION",
          error: "No active Creem subscription found. Start a checkout instead.",
        },
        { status: 404, headers: privateResponseHeaders },
      );
    }

    const currentTier = normalizeStudioPlanTier(currentEnt.plan_tier);
    const currentCycle: CreemBillingCycle =
      currentEnt.billing_cycle === "yearly" ? "yearly" : "monthly";

    if (currentTier === targetTier && currentCycle === cycle) {
      return NextResponse.json(
        {
          ok: false,
          code: "ALREADY_ON_PLAN",
          error: `You are already on the ${STUDIO_PLAN_POLICIES[targetTier].label} (${cycle}) plan.`,
        },
        { status: 409, headers: privateResponseHeaders },
      );
    }

    const { productId, missingYearly } = getCreemProductIdForPlan(targetTier, cycle);
    if (!productId) {
      const policy = STUDIO_PLAN_POLICIES[targetTier];
      return NextResponse.json(
        {
          ok: false,
          error: missingYearly
            ? `Annual billing for ${policy.label} is coming soon. Switch to Monthly billing to change plans right now.`
            : `Product for ${policy.label} (${cycle}) is not configured yet.`,
        },
        { status: missingYearly ? 400 : 503, headers: privateResponseHeaders },
      );
    }

    const result = await upgradeCreemSubscription({
      subscriptionId: String(currentEnt.provider_subscription_id),
      productId,
      updateBehavior: "proration-charge-immediately",
    });

    if (!result.ok || !result.subscription) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error || "Could not switch your Creem subscription right now.",
        },
        { status: result.status >= 400 ? result.status : 502, headers: privateResponseHeaders },
      );
    }

    const sub = result.subscription;
    const periodStart =
      parseIsoOrNull(sub.current_period_start_date) ||
      (typeof currentEnt.period_start === "string" ? currentEnt.period_start : new Date().toISOString());
    const periodEnd =
      parseIsoOrNull(sub.current_period_end_date) ||
      (typeof currentEnt.period_end === "string" ? currentEnt.period_end : null);

    await admin
      .from("studio_user_entitlements")
      .update({
        plan_tier: targetTier,
        billing_cycle: cycle,
        source: "creem",
        status: "active",
        provider: "creem",
        period_start: periodStart,
        ...(periodEnd ? { period_end: periodEnd } : {}),
        admin_note: "",
        admin_updated_by: null,
      })
      .eq("user_id", auth.userId);

    await recordBillingEntitlementEvent(admin, {
      userId: auth.userId,
      eventSource: "creem",
      eventType: "subscription_upgraded",
      fromPlan: currentTier,
      toPlan: targetTier,
      billingCycle: cycle,
      creemSubscriptionId: currentEnt.provider_subscription_id,
      creemCustomerId: currentEnt.provider_customer_id ?? null,
      creemProductId: productId,
      note: `In-place plan switch ${currentTier} -> ${targetTier} (${cycle})`,
    });

    return NextResponse.json(
      {
        ok: true,
        previousTier: currentTier,
        planTier: targetTier,
        billingCycle: cycle,
      },
      { headers: privateResponseHeaders },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid plan change request." },
      { status: 400, headers: privateResponseHeaders },
    );
  }
}
