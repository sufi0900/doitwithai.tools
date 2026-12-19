import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { getStudioServiceRoleClient } from "@/lib/billing/studio-entitlements.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: "Please sign in with Google to view billing history." },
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

  const [eventsRes, refundsRes, entRes] = await Promise.all([
    admin
      .from("studio_entitlement_events")
      .select(
        "id, event_source, event_type, from_plan, to_plan, billing_cycle, amount_cents, currency, creem_order_id, creem_subscription_id, note, created_at",
      )
      .eq("user_id", auth.userId)
      .order("created_at", { ascending: false })
      .limit(30),
    admin
      .from("studio_refund_requests")
      .select(
        "id, creem_order_id, creem_subscription_id, amount_cents, currency, reason, status, admin_note, created_at, resolved_at",
      )
      .eq("user_id", auth.userId)
      .order("created_at", { ascending: false })
      .limit(20),
    admin
      .from("studio_user_entitlements")
      .select("cancel_requested_at, cancel_reason, past_due_since")
      .eq("user_id", auth.userId)
      .maybeSingle(),
  ]);

  const nowMs = Date.now();
  const fourteenDaysMs = 14 * 86_400_000;
  const refundByOrder = new Map<string, string>();
  const refunds = Array.isArray(refundsRes.data) ? refundsRes.data : [];
  for (const r of refunds) {
    if (typeof r.creem_order_id === "string" && r.creem_order_id.trim()) {
      refundByOrder.set(r.creem_order_id.trim(), String(r.status || "pending"));
    }
  }

  const events = (Array.isArray(eventsRes.data) ? eventsRes.data : []).map((e) => {
    const createdMs = Date.parse(String(e.created_at || ""));
    const isPaidEvent =
      e.event_source === "creem" &&
      (e.event_type === "checkout_completed" ||
        e.event_type === "subscription_paid" ||
        e.event_type === "subscription_upgraded") &&
      typeof e.amount_cents === "number" &&
      e.amount_cents > 0;
    const orderId =
      typeof e.creem_order_id === "string" && e.creem_order_id.trim()
        ? e.creem_order_id.trim()
        : null;
    const withinRefundWindow =
      isPaidEvent && Number.isFinite(createdMs) && nowMs - createdMs <= fourteenDaysMs;
    const refundStatus = orderId ? refundByOrder.get(orderId) ?? null : null;

    return {
      id: String(e.id),
      source: String(e.event_source || "creem"),
      eventType: String(e.event_type || ""),
      fromPlan: e.from_plan ? String(e.from_plan) : null,
      toPlan: e.to_plan ? String(e.to_plan) : null,
      billingCycle: e.billing_cycle ? String(e.billing_cycle) : null,
      amountCents: typeof e.amount_cents === "number" ? e.amount_cents : null,
      currency: String(e.currency || "USD"),
      orderId,
      subscriptionId: e.creem_subscription_id ? String(e.creem_subscription_id) : null,
      note: String(e.note || ""),
      createdAt: String(e.created_at || ""),
      refundEligible: Boolean(withinRefundWindow && !refundStatus),
      refundStatus,
    };
  });

  return NextResponse.json(
    {
      ok: true,
      events,
      refundRequests: refunds.map((r) => ({
        id: String(r.id),
        orderId: r.creem_order_id ? String(r.creem_order_id) : null,
        amountCents: typeof r.amount_cents === "number" ? r.amount_cents : null,
        currency: String(r.currency || "USD"),
        reason: String(r.reason || ""),
        status: String(r.status || "pending"),
        adminNote: String(r.admin_note || ""),
        createdAt: String(r.created_at || ""),
        resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
      })),
      meta: {
        cancelRequestedAt: entRes.data?.cancel_requested_at ?? null,
        cancelReason: entRes.data?.cancel_reason ?? null,
        pastDueSince: entRes.data?.past_due_since ?? null,
      },
    },
    { headers: privateResponseHeaders },
  );
}
