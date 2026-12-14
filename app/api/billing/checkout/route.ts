import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import {
  createCreemCheckoutSession,
  getCreemProductIdForPlan,
} from "@/lib/billing/creem.server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import {
  STUDIO_PLAN_POLICIES,
  normalizeStudioPlanTier,
} from "@/lib/billing/studio-plans";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

function resolveSuccessOrigin(request: Request): string {
  try {
    const parsed = new URL(request.url);
    if (
      parsed.hostname === "doitwithai.tools" ||
      parsed.hostname === "www.doitwithai.tools" ||
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1"
    ) {
      return parsed.origin;
    }
  } catch {
    // fallback below
  }
  return "https://doitwithai.tools";
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: "Please sign in with Google before upgrading your plan." },
      { status: 401, headers: privateResponseHeaders },
    );
  }

  try {
    const body = (await request.json()) as {
      planTier?: string;
      billingCycle?: "monthly" | "yearly";
    };

    const tier = normalizeStudioPlanTier(body.planTier);
    if (tier === "free" || tier === "unlimited") {
      return NextResponse.json(
        { ok: false, error: "Select Starter, Pro, or Agency to open checkout." },
        { status: 400, headers: privateResponseHeaders },
      );
    }

    const cycle = body.billingCycle === "yearly" ? "yearly" : "monthly";
    const policy = STUDIO_PLAN_POLICIES[tier];

    // Duplicate-subscription & active-plan guard
    const admin = getStudioServiceRoleClient();
    if (admin) {
      const { data: currentEnt } = await admin
        .from("studio_user_entitlements")
        .select("plan_tier, billing_cycle, source, status, period_end, provider_subscription_id")
        .eq("user_id", auth.userId)
        .maybeSingle();

      if (currentEnt) {
        const currentTier = normalizeStudioPlanTier(currentEnt.plan_tier);
        const currentCycle = currentEnt.billing_cycle === "yearly" ? "yearly" : "monthly";
        const periodValid =
          !currentEnt.period_end || Date.parse(String(currentEnt.period_end)) > Date.now();
        const isActivePaidCreem =
          currentEnt.source === "creem" &&
          currentTier !== "free" &&
          Boolean(currentEnt.provider_subscription_id) &&
          periodValid &&
          ["active", "trialing", "scheduled_cancel"].includes(String(currentEnt.status ?? "active"));

        if (currentEnt.source === "admin_override" && currentTier === "unlimited") {
          return NextResponse.json(
            {
              ok: false,
              code: "ADMIN_UNLIMITED_ACTIVE",
              error: "Your account already has Unlimited Admin access.",
            },
            { status: 409, headers: privateResponseHeaders },
          );
        }

        if (isActivePaidCreem) {
          if (currentTier === tier && currentCycle === cycle) {
            return NextResponse.json(
              {
                ok: false,
                code: "ALREADY_ON_PLAN",
                error: `You are already subscribed to ${policy.label} (${cycle}). Use Manage Billing to view invoices or cancel.`,
              },
              { status: 409, headers: privateResponseHeaders },
            );
          }

          return NextResponse.json(
            {
              ok: false,
              code: "ACTIVE_SUBSCRIPTION_EXISTS",
              currentTier,
              targetTier: tier,
              billingCycle: cycle,
              error: "You already have an active Creem subscription. Switch plans in-place instead of creating a duplicate checkout.",
            },
            { status: 409, headers: privateResponseHeaders },
          );
        }
      }
    }

    const { productId, missingYearly } = getCreemProductIdForPlan(tier, cycle);

    if (!productId) {
      const errorMessage = missingYearly
        ? `Annual billing for ${policy.label} is coming soon. Switch to Monthly billing to upgrade right now.`
        : `Checkout product for ${policy.label} (${cycle}) is not configured yet.`;
      return NextResponse.json(
        {
          ok: false,
          mode: "creem-pending-config",
          planTier: tier,
          billingCycle: cycle,
          error: errorMessage,
        },
        { status: missingYearly ? 400 : 503, headers: privateResponseHeaders },
      );
    }

    const origin = resolveSuccessOrigin(request);
    const successUrl = `${origin}/studio/usage?checkout=success&plan=${tier}`;
    const requestId = `studio_${auth.userId}_${tier}_${Date.now()}`;

    const session = await createCreemCheckoutSession({
      productId,
      requestId,
      customerEmail: auth.email ?? undefined,
      successUrl,
      metadata: {
        user_id: auth.userId,
        plan_tier: tier,
        billing_cycle: cycle,
      },
    });

    if (!session.ok || !session.checkoutUrl) {
      return NextResponse.json(
        {
          ok: false,
          mode: "creem-error",
          planTier: tier,
          billingCycle: cycle,
          error: session.error || "Could not start Creem checkout right now. Please try again.",
        },
        { status: session.status >= 400 ? session.status : 502, headers: privateResponseHeaders },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        mode: "external-checkout",
        provider: "creem",
        checkoutUrl: session.checkoutUrl,
        checkoutId: session.checkoutId ?? null,
        planTier: tier,
        billingCycle: cycle,
      },
      { headers: privateResponseHeaders },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid checkout request." },
      { status: 400, headers: privateResponseHeaders },
    );
  }
}
