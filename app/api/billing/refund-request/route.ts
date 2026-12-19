import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { recordBillingEntitlementEvent } from "@/lib/billing/entitlement-events.server";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: "Please sign in with Google to request a refund." },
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

  const body = (await request.json().catch(() => ({}))) as {
    orderId?: string;
    reason?: string;
  };

  const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 600) : "";

  if (!orderId) {
    return NextResponse.json(
      { ok: false, error: "Missing order ID for refund request." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  if (reason.length < 5) {
    return NextResponse.json(
      { ok: false, error: "Please provide a brief reason for your refund request." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  // Verify the order belongs to this exact signed-in user and is within the 14-day window
  const { data: orderEvent } = await admin
    .from("studio_entitlement_events")
    .select(
      "creem_order_id, creem_subscription_id, creem_customer_id, amount_cents, currency, to_plan, created_at",
    )
    .eq("user_id", auth.userId)
    .eq("creem_order_id", orderId)
    .eq("event_source", "creem")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!orderEvent) {
    return NextResponse.json(
      { ok: false, error: "Order not found for your account." },
      { status: 404, headers: privateResponseHeaders },
    );
  }

  const createdMs = Date.parse(String(orderEvent.created_at || ""));
  if (!Number.isFinite(createdMs) || Date.now() - createdMs > 14 * 86_400_000) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "This payment is outside the 14-day self-serve refund window. Contact support@doitwithai.tools for assistance.",
      },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  const { data: inserted, error: insertErr } = await admin
    .from("studio_refund_requests")
    .insert({
      user_id: auth.userId,
      creem_order_id: orderId,
      creem_subscription_id: orderEvent.creem_subscription_id ?? null,
      creem_customer_id: orderEvent.creem_customer_id ?? null,
      amount_cents:
        typeof orderEvent.amount_cents === "number" ? orderEvent.amount_cents : null,
      currency: String(orderEvent.currency || "USD"),
      reason,
      status: "pending",
    })
    .select("id, status, created_at")
    .single();

  if (insertErr) {
    if (insertErr.code === "23505") {
      return NextResponse.json(
        {
          ok: false,
          error: "A refund request for this order is already open and under review.",
        },
        { status: 409, headers: privateResponseHeaders },
      );
    }
    return NextResponse.json(
      { ok: false, error: "Could not submit refund request right now." },
      { status: 500, headers: privateResponseHeaders },
    );
  }

  await recordBillingEntitlementEvent(admin, {
    userId: auth.userId,
    eventSource: "system",
    eventType: "refund_requested",
    fromPlan: orderEvent.to_plan ? String(orderEvent.to_plan) : null,
    toPlan: orderEvent.to_plan ? String(orderEvent.to_plan) : null,
    amountCents:
      typeof orderEvent.amount_cents === "number" ? orderEvent.amount_cents : null,
    currency: String(orderEvent.currency || "USD"),
    creemOrderId: orderId,
    creemSubscriptionId: orderEvent.creem_subscription_id ?? null,
    creemCustomerId: orderEvent.creem_customer_id ?? null,
    note: `Refund requested by user: ${reason.slice(0, 180)}`,
  });

  return NextResponse.json(
    {
      ok: true,
      request: inserted,
      message:
        "Refund request submitted. Our team reviews all requests within 1–2 business days and Creem returns approved refunds to your original card in 5–10 business days.",
    },
    { headers: privateResponseHeaders },
  );
}
