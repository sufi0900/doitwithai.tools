import type { SupabaseClient } from "@supabase/supabase-js";

export interface BillingEntitlementEventInput {
  userId: string;
  eventSource: "creem" | "paddle" | "admin_override" | "system";
  eventType: string;
  fromPlan?: string | null;
  toPlan?: string | null;
  billingCycle?: string | null;
  amountCents?: number | null;
  currency?: string | null;
  discountCode?: string | null;
  creemEventId?: string | null;
  creemOrderId?: string | null;
  creemSubscriptionId?: string | null;
  creemCustomerId?: string | null;
  creemProductId?: string | null;
  adminActor?: string | null;
  note?: string | null;
  metadata?: Record<string, unknown>;
}

export interface StudioUserNotification {
  id: string;
  type: string;
  source: string;
  title: string;
  message: string;
  fromPlan: string | null;
  toPlan: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export async function recordBillingEntitlementEvent(
  admin: SupabaseClient,
  input: BillingEntitlementEventInput,
): Promise<void> {
  if (!input.userId || !input.eventType) return;

  const row = {
    user_id: input.userId,
    event_source: input.eventSource,
    event_type: input.eventType,
    from_plan: input.fromPlan ?? null,
    to_plan: input.toPlan ?? null,
    billing_cycle: input.billingCycle ?? null,
    amount_cents: typeof input.amountCents === "number" && Number.isFinite(input.amountCents)
      ? Math.round(input.amountCents)
      : null,
    currency: (input.currency || "USD").toUpperCase(),
    discount_code: input.discountCode ?? null,
    creem_event_id: input.creemEventId ?? null,
    creem_order_id: input.creemOrderId ?? null,
    creem_subscription_id: input.creemSubscriptionId ?? null,
    creem_customer_id: input.creemCustomerId ?? null,
    creem_product_id: input.creemProductId ?? null,
    admin_actor: input.adminActor ?? null,
    note: input.note ?? "",
    metadata: input.metadata ?? {},
  };

  try {
    const { error } = await admin.from("studio_entitlement_events").insert(row);
    // Ignore duplicate creem_event_id unique constraint violations (23505)
    if (error && error.code !== "23505") {
      console.warn("[billing-ledger] insert failed:", error.message);
    }
  } catch (err) {
    console.warn("[billing-ledger] unexpected error:", err);
  }
}

export async function getUnreadStudioNotifications(
  admin: SupabaseClient,
  userId: string,
): Promise<StudioUserNotification[]> {
  if (!userId) return [];
  try {
    const { data, error } = await admin
      .from("studio_user_notifications")
      .select("id, type, source, title, message, from_plan, to_plan, metadata, created_at")
      .eq("user_id", userId)
      .is("read_at", null)
      .order("created_at", { ascending: false })
      .limit(5);

    if (error || !Array.isArray(data)) return [];
    return data.map((row) => ({
      id: String(row.id),
      type: String(row.type || "plan_changed"),
      source: String(row.source || "admin_override"),
      title: String(row.title || "Plan updated"),
      message: String(row.message || ""),
      fromPlan: typeof row.from_plan === "string" ? row.from_plan : null,
      toPlan: typeof row.to_plan === "string" ? row.to_plan : null,
      metadata:
        row.metadata && typeof row.metadata === "object"
          ? (row.metadata as Record<string, unknown>)
          : {},
      createdAt: String(row.created_at || new Date().toISOString()),
    }));
  } catch {
    return [];
  }
}

export async function dismissStudioNotifications(
  admin: SupabaseClient,
  userId: string,
  notificationId?: string | null,
): Promise<boolean> {
  if (!userId) return false;
  try {
    let query = admin
      .from("studio_user_notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .is("read_at", null);

    if (notificationId && typeof notificationId === "string" && notificationId.trim()) {
      query = query.eq("id", notificationId.trim());
    }

    const { error } = await query;
    return !error;
  } catch {
    return false;
  }
}
