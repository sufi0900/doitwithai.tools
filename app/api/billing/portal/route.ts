import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { createCreemCustomerPortalLink } from "@/lib/billing/creem.server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: "Please sign in with Google to manage your billing." },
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
    .select("plan_tier, source, status, provider_customer_id, provider_subscription_id")
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (!entitlement || entitlement.plan_tier === "free") {
    return NextResponse.json(
      {
        ok: false,
        code: "NO_PAID_SUBSCRIPTION",
        error:
          "You are currently on the Free plan. Upgrade to Starter, Pro, or Agency to access invoices and subscription management.",
      },
      { status: 404, headers: privateResponseHeaders },
    );
  }

  const customerId =
    typeof entitlement.provider_customer_id === "string"
      ? entitlement.provider_customer_id.trim()
      : "";

  if (entitlement.source === "admin_override" && !customerId) {
    return NextResponse.json(
      {
        ok: false,
        code: "ADMIN_ASSIGNED_PLAN",
        error:
          "Your current plan is managed directly by the Do It With AI Tools team (no recurring Creem charge is active on this account).",
      },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  if (!customerId) {
    return NextResponse.json(
      {
        ok: false,
        code: "MISSING_CREEM_CUSTOMER",
        error:
          "No Creem customer record is linked to this account yet. You can manage your subscription via the link in your Creem receipt email or contact support@doitwithai.tools.",
      },
      { status: 404, headers: privateResponseHeaders },
    );
  }

  const portal = await createCreemCustomerPortalLink(customerId);
  if (!portal.ok || !portal.url) {
    return NextResponse.json(
      {
        ok: false,
        code: "CREEM_PORTAL_ERROR",
        error:
          portal.error ||
          "Could not open the Creem billing portal right now. Use the billing link in your Creem receipt email or contact support@doitwithai.tools.",
      },
      { status: portal.status >= 400 ? portal.status : 502, headers: privateResponseHeaders },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      url: portal.url,
    },
    { headers: privateResponseHeaders },
  );
}
