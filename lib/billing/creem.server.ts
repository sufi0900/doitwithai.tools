import "server-only";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { StudioPlanTier } from "./studio-plans";

export type CreemBillingCycle = "monthly" | "yearly";

function readRuntimeEnv(name: string): string {
  const fromProcess = process.env[name];
  if (typeof fromProcess === "string" && fromProcess.trim()) {
    return fromProcess.trim();
  }
  try {
    const cfEnv = getCloudflareContext().env as Record<string, unknown> | undefined;
    const raw = cfEnv?.[name];
    if (typeof raw === "string" && raw.trim()) return raw.trim();
  } catch {
    // Non-Workers environment
  }
  return "";
}

export function isCreemTestMode(): boolean {
  const flag = readRuntimeEnv("CREEM_TEST_MODE").toLowerCase();
  return flag === "true" || flag === "1" || flag === "yes";
}

export function getCreemBaseUrl(): string {
  return isCreemTestMode()
    ? "https://test-api.creem.io/v1"
    : "https://api.creem.io/v1";
}

export function getCreemApiKey(): string {
  return readRuntimeEnv("CREEM_API_KEY");
}

export function getCreemWebhookSecret(): string {
  return readRuntimeEnv("CREEM_WEBHOOK_SECRET");
}

export function getCreemProductIdForPlan(
  tier: Exclude<StudioPlanTier, "free" | "unlimited">,
  billingCycle: CreemBillingCycle,
): { productId: string; missingYearly: boolean } {
  const upper = tier.toUpperCase();
  if (billingCycle === "yearly") {
    const yearlyId = readRuntimeEnv(`CREEM_PRODUCT_${upper}_YEARLY`);
    if (yearlyId) {
      return { productId: yearlyId, missingYearly: false };
    }
    return { productId: "", missingYearly: true };
  }

  const monthlyId =
    readRuntimeEnv(`CREEM_PRODUCT_${upper}`) ||
    readRuntimeEnv(`CREEM_PRODUCT_${upper}_MONTHLY`);
  return { productId: monthlyId, missingYearly: false };
}

export function resolvePlanFromCreemProductId(
  productId: string | null | undefined,
): { tier: StudioPlanTier; billingCycle: CreemBillingCycle } | null {
  const cleanId = typeof productId === "string" ? productId.trim() : "";
  if (!cleanId) return null;

  const candidates: Array<[string, StudioPlanTier, CreemBillingCycle]> = [
    [readRuntimeEnv("CREEM_PRODUCT_STARTER"), "starter", "monthly"],
    [readRuntimeEnv("CREEM_PRODUCT_STARTER_MONTHLY"), "starter", "monthly"],
    [readRuntimeEnv("CREEM_PRODUCT_STARTER_YEARLY"), "starter", "yearly"],
    [readRuntimeEnv("CREEM_PRODUCT_PRO"), "pro", "monthly"],
    [readRuntimeEnv("CREEM_PRODUCT_PRO_MONTHLY"), "pro", "monthly"],
    [readRuntimeEnv("CREEM_PRODUCT_PRO_YEARLY"), "pro", "yearly"],
    [readRuntimeEnv("CREEM_PRODUCT_AGENCY"), "agency", "monthly"],
    [readRuntimeEnv("CREEM_PRODUCT_AGENCY_MONTHLY"), "agency", "monthly"],
    [readRuntimeEnv("CREEM_PRODUCT_AGENCY_YEARLY"), "agency", "yearly"],
  ];

  for (const [configuredId, tier, billingCycle] of candidates) {
    if (configuredId && configuredId === cleanId) {
      return { tier, billingCycle };
    }
  }
  return null;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Verifies Creem's `creem-signature` header using Web Crypto HMAC-SHA256 (Cloudflare Workers compatible).
 */
export async function verifyCreemWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string,
): Promise<boolean> {
  if (!signatureHeader || !webhookSecret) return false;
  const receivedHex = signatureHeader.trim().toLowerCase();
  if (!receivedHex) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(webhookSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody));
  const expectedHex = Array.from(new Uint8Array(signed))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return timingSafeEqualHex(expectedHex, receivedHex);
}

export interface CreateCreemCheckoutInput {
  productId: string;
  requestId: string;
  customerEmail?: string;
  successUrl: string;
  metadata: Record<string, string>;
}

export interface CreateCreemCheckoutResult {
  ok: boolean;
  checkoutUrl?: string;
  checkoutId?: string;
  status: number;
  error?: string;
}

export async function createCreemCheckoutSession(
  input: CreateCreemCheckoutInput,
): Promise<CreateCreemCheckoutResult> {
  const apiKey = getCreemApiKey();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      error: "Creem API key is not configured in this environment.",
    };
  }

  const payload: Record<string, unknown> = {
    product_id: input.productId,
    request_id: input.requestId,
    success_url: input.successUrl,
    metadata: input.metadata,
  };
  if (input.customerEmail) {
    payload.customer = { email: input.customerEmail };
  }

  try {
    const res = await fetch(`${getCreemBaseUrl()}/checkouts`, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
      checkout_url?: string;
      message?: string | string[];
      error?: string;
    };

    if (!res.ok || !data.checkout_url) {
      const msg = Array.isArray(data.message)
        ? data.message.join(", ")
        : data.message || data.error || "Creem could not create a checkout session.";
      return {
        ok: false,
        status: res.status || 502,
        error: msg,
      };
    }

    return {
      ok: true,
      checkoutUrl: data.checkout_url,
      checkoutId: data.id,
      status: 200,
    };
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Network error while contacting Creem checkout. Please retry in a moment.",
    };
  }
}

export interface CreateCreemPortalResult {
  ok: boolean;
  url?: string;
  status: number;
  error?: string;
}

export async function createCreemCustomerPortalLink(
  customerId: string,
): Promise<CreateCreemPortalResult> {
  const apiKey = getCreemApiKey();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      error: "Creem API key is not configured in this environment.",
    };
  }

  try {
    const res = await fetch(`${getCreemBaseUrl()}/customers/billing`, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ customer_id: customerId }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      customer_portal_link?: string;
      message?: string | string[];
      error?: string;
    };

    if (!res.ok || !data.customer_portal_link) {
      const msg = Array.isArray(data.message)
        ? data.message.join(", ")
        : data.message || data.error || "Could not open the Creem billing portal right now.";
      return {
        ok: false,
        status: res.status || 502,
        error: msg,
      };
    }

    return {
      ok: true,
      url: data.customer_portal_link,
      status: 200,
    };
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Network error while contacting Creem billing portal. Please retry in a moment.",
    };
  }
}

export interface CreemCheckoutSessionResult {
  ok: boolean;
  status: number;
  checkout?: Record<string, unknown>;
  error?: string;
}

export async function getCreemCheckoutSession(
  checkoutId: string,
): Promise<CreemCheckoutSessionResult> {
  const apiKey = getCreemApiKey();
  if (!apiKey) {
    return { ok: false, status: 503, error: "Creem API key is not configured." };
  }

  try {
    const url = `${getCreemBaseUrl()}/checkouts?checkout_id=${encodeURIComponent(checkoutId)}`;
    const res = await fetch(url, {
      method: "GET",
      headers: { "x-api-key": apiKey },
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status || 502,
        error: String(data.message ?? data.error ?? "Unable to retrieve Creem checkout."),
      };
    }
    return { ok: true, status: 200, checkout: data };
  } catch {
    return { ok: false, status: 502, error: "Network error contacting Creem." };
  }
}

export interface CreemSubscriptionResult {
  ok: boolean;
  status: number;
  subscription?: Record<string, unknown>;
  error?: string;
}

export async function getCreemSubscription(
  subscriptionId: string,
): Promise<CreemSubscriptionResult> {
  const apiKey = getCreemApiKey();
  if (!apiKey) {
    return { ok: false, status: 503, error: "Creem API key is not configured." };
  }

  try {
    const url = `${getCreemBaseUrl()}/subscriptions?subscription_id=${encodeURIComponent(subscriptionId)}`;
    const res = await fetch(url, {
      method: "GET",
      headers: { "x-api-key": apiKey },
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status || 502,
        error: String(data.message ?? data.error ?? "Unable to retrieve Creem subscription."),
      };
    }
    return { ok: true, status: 200, subscription: data };
  } catch {
    return { ok: false, status: 502, error: "Network error contacting Creem." };
  }
}

export async function upgradeCreemSubscription(params: {
  subscriptionId: string;
  productId: string;
  updateBehavior?: "proration-charge-immediately" | "proration-none";
}): Promise<CreemSubscriptionResult> {
  const apiKey = getCreemApiKey();
  if (!apiKey) {
    return { ok: false, status: 503, error: "Creem API key is not configured." };
  }

  try {
    const res = await fetch(
      `${getCreemBaseUrl()}/subscriptions/${encodeURIComponent(params.subscriptionId)}/upgrade`,
      {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: params.productId,
          update_behavior: params.updateBehavior ?? "proration-charge-immediately",
        }),
      },
    );

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const msg = Array.isArray(data.message)
        ? data.message.join(", ")
        : String(data.message ?? data.error ?? "Creem could not update the subscription.");
      return { ok: false, status: res.status || 502, error: msg };
    }

    return { ok: true, status: 200, subscription: data };
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Network error while updating Creem subscription. Please retry in a moment.",
    };
  }
}

export async function cancelCreemSubscription(params: {
  subscriptionId: string;
  cancelMode?: "scheduled" | "immediate";
}): Promise<CreemSubscriptionResult> {
  const apiKey = getCreemApiKey();
  if (!apiKey) {
    return { ok: false, status: 503, error: "Creem API key is not configured." };
  }

  try {
    const res = await fetch(
      `${getCreemBaseUrl()}/subscriptions/${encodeURIComponent(params.subscriptionId)}/cancel`,
      {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cancel_mode: params.cancelMode ?? "scheduled",
        }),
      },
    );

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const msg = Array.isArray(data.message)
        ? data.message.join(", ")
        : String(data.message ?? data.error ?? "Creem could not cancel the subscription.");
      return { ok: false, status: res.status || 502, error: msg };
    }

    return { ok: true, status: 200, subscription: data };
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Network error while canceling Creem subscription. Please retry in a moment.",
    };
  }
}

export async function resumeCreemSubscription(
  subscriptionId: string,
): Promise<CreemSubscriptionResult> {
  const apiKey = getCreemApiKey();
  if (!apiKey) {
    return { ok: false, status: 503, error: "Creem API key is not configured." };
  }

  try {
    const res = await fetch(
      `${getCreemBaseUrl()}/subscriptions/${encodeURIComponent(subscriptionId)}/resume`,
      {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "Content-Type": "application/json",
        },
      },
    );

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const msg = Array.isArray(data.message)
        ? data.message.join(", ")
        : String(data.message ?? data.error ?? "Creem could not resume the subscription.");
      return { ok: false, status: res.status || 502, error: msg };
    }

    return { ok: true, status: 200, subscription: data };
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Network error while resuming Creem subscription. Please retry in a moment.",
    };
  }
}

export async function pauseCreemSubscription(
  subscriptionId: string,
): Promise<CreemSubscriptionResult> {
  const apiKey = getCreemApiKey();
  if (!apiKey) {
    return { ok: false, status: 503, error: "Creem API key is not configured." };
  }

  try {
    const res = await fetch(
      `${getCreemBaseUrl()}/subscriptions/${encodeURIComponent(subscriptionId)}/pause`,
      {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "Content-Type": "application/json",
        },
      },
    );

    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const msg = Array.isArray(data.message)
        ? data.message.join(", ")
        : String(data.message ?? data.error ?? "Creem could not pause the subscription.");
      return { ok: false, status: res.status || 502, error: msg };
    }

    return { ok: true, status: 200, subscription: data };
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Network error while pausing Creem subscription. Please retry in a moment.",
    };
  }
}
