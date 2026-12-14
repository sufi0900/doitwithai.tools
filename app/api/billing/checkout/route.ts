import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import {
  createCreemCheckoutSession,
  getCreemProductIdForPlan,
} from "@/lib/billing/creem.server";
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
    const { productId, missingYearly } = getCreemProductIdForPlan(tier, cycle);
    const policy = STUDIO_PLAN_POLICIES[tier];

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
