import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

interface PaddlePortalSessionResponse {
  data?: {
    id?: string;
    customer_id?: string;
    urls?: {
      general?: {
        overview?: string;
      };
      subscriptions?: Array<{
        id?: string;
        cancel_subscription?: string;
        update_subscription_payment_method?: string;
      }>;
    };
  };
  error?: {
    detail?: string;
    code?: string;
  };
}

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

  if (entitlement.source === "admin_override") {
    return NextResponse.json(
      {
        ok: false,
        code: "ADMIN_ASSIGNED_PLAN",
        error:
          "Your current plan is managed directly by the Do It With AI Tools team (no recurring Paddle charge is active on this account).",
      },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  const customerId =
    typeof entitlement.provider_customer_id === "string"
      ? entitlement.provider_customer_id.trim()
      : "";
  const subscriptionId =
    typeof entitlement.provider_subscription_id === "string"
      ? entitlement.provider_subscription_id.trim()
      : "";

  if (!customerId) {
    return NextResponse.json(
      {
        ok: false,
        code: "MISSING_PADDLE_CUSTOMER",
        error:
          "No Paddle customer record is linked to this account yet. You can also manage your subscription via the link in your Paddle receipt email or contact support@doitwithai.tools.",
      },
      { status: 404, headers: privateResponseHeaders },
    );
  }

  const paddleApiKey = process.env.PADDLE_API_KEY?.trim() || "";
  if (!paddleApiKey) {
    return NextResponse.json(
      {
        ok: false,
        code: "PADDLE_PORTAL_PENDING_CONFIG",
        error:
          "Billing portal is ready — attach PADDLE_API_KEY in production environment variables to enable 1-click Customer Portal sessions. In the meantime, use the billing link in your Paddle receipt email.",
      },
      { status: 503, headers: privateResponseHeaders },
    );
  }

  const isSandbox = process.env.NEXT_PUBLIC_PADDLE_ENV === "sandbox";
  const baseUrl = isSandbox
    ? "https://sandbox-api.paddle.com"
    : "https://api.paddle.com";

  try {
    const res = await fetch(
      `${baseUrl}/customers/${encodeURIComponent(customerId)}/portal-sessions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${paddleApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          subscriptionId ? { subscription_ids: [subscriptionId] } : {},
        ),
      },
    );

    const payload = (await res.json().catch(() => ({}))) as PaddlePortalSessionResponse;
    const overviewUrl = payload.data?.urls?.general?.overview;
    const cancelUrl = payload.data?.urls?.subscriptions?.[0]?.cancel_subscription;

    if (!res.ok || !overviewUrl) {
      return NextResponse.json(
        {
          ok: false,
          code: "PADDLE_PORTAL_ERROR",
          error:
            payload.error?.detail ||
            "Could not open the Paddle billing portal right now. Please try again or use the link in your Paddle receipt email.",
        },
        { status: 502, headers: privateResponseHeaders },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        url: overviewUrl,
        cancelUrl: cancelUrl ?? null,
      },
      { headers: privateResponseHeaders },
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "PADDLE_PORTAL_NETWORK_ERROR",
        error:
          "Network error while contacting Paddle billing portal. Please retry in a moment.",
      },
      { status: 502, headers: privateResponseHeaders },
    );
  }
}
