import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import {
  STUDIO_PLAN_POLICIES,
  normalizeStudioPlanTier,
} from "@/lib/billing/studio-plans";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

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
    const priceIdMap: Record<string, string | undefined> = {
      "starter:monthly": process.env.PADDLE_PRICE_STARTER_MONTHLY,
      "starter:yearly": process.env.PADDLE_PRICE_STARTER_YEARLY,
      "pro:monthly": process.env.PADDLE_PRICE_PRO_MONTHLY,
      "pro:yearly": process.env.PADDLE_PRICE_PRO_YEARLY,
      "agency:monthly": process.env.PADDLE_PRICE_AGENCY_MONTHLY,
      "agency:yearly": process.env.PADDLE_PRICE_AGENCY_YEARLY,
    };

    const priceId = priceIdMap[`${tier}:${cycle}`]?.trim() || "";
    const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN?.trim() || "";
    const environment =
      process.env.NEXT_PUBLIC_PADDLE_ENV === "sandbox" ? "sandbox" : "production";

    if (priceId && clientToken) {
      return NextResponse.json(
        {
          ok: true,
          mode: "paddle-overlay",
          environment,
          clientToken,
          priceId,
          planTier: tier,
          billingCycle: cycle,
          customerEmail: auth.email ?? undefined,
          customData: { user_id: auth.userId, plan_tier: tier, billing_cycle: cycle },
        },
        { headers: privateResponseHeaders },
      );
    }

    const policy = STUDIO_PLAN_POLICIES[tier];
    return NextResponse.json(
      {
        ok: false,
        mode: "paddle-pending-config",
        planTier: tier,
        billingCycle: cycle,
        error: `Paddle checkout for ${policy.label} (${cycle}) is ready — attach PADDLE_PRICE_${tier.toUpperCase()}_${cycle.toUpperCase()} and NEXT_PUBLIC_PADDLE_CLIENT_TOKEN once your Paddle domain approval completes.`,
      },
      { status: 503, headers: privateResponseHeaders },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid checkout request." },
      { status: 400, headers: privateResponseHeaders },
    );
  }
}
