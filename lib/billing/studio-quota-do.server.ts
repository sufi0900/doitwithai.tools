import {
  FREE_DOMAIN_MONTHLY_CAPS,
  STUDIO_PLAN_POLICIES,
  getStudioActionLimit,
  normalizeStudioPlanTier,
  type StudioPlanTier,
} from "./studio-plans";

function readWorkerEnv(env: Record<string, unknown> | undefined, key: string): string {
  const fromBinding = env?.[key];
  if (typeof fromBinding === "string" && fromBinding.trim()) return fromBinding.trim();
  const fromProcess = typeof process !== "undefined" ? process.env?.[key] : undefined;
  if (typeof fromProcess === "string" && fromProcess.trim()) return fromProcess.trim();
  return "";
}

function isEnforcementActiveInDo(env: Record<string, unknown> | undefined): boolean {
  const explicit = readWorkerEnv(env, "STUDIO_BILLING_ENFORCEMENT").toLowerCase();
  if (explicit === "true" || explicit === "1" || explicit === "yes") return true;
  if (explicit === "false" || explicit === "0" || explicit === "no") return false;
  const legacyUnlimited = readWorkerEnv(env, "AGENCY_UNLIMITED_TESTING").toLowerCase();
  return legacyUnlimited !== "true" && legacyUnlimited !== "1";
}

function normalizeRootDomain(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  try {
    const withProto = trimmed.includes("://") ? trimmed : `https://${trimmed}`;
    const host = new URL(withProto).hostname.toLowerCase().replace(/^www\./, "");
    return host || null;
  } catch {
    return trimmed.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0] || null;
  }
}

export interface DoArticleQuotaChargeResult {
  allowed: boolean;
  charged: boolean;
  planTier: StudioPlanTier;
  used: number;
  limit: number;
  remaining: number;
  reason?: string;
  message?: string;
}

/**
 * Read-only Durable-Object-safe article quota pre-check used when a scheduled job
 * wakes up in `alarm()` so an exhausted account or Free domain never starts writing
 * and burning tokens before reaching the 50% threshold.
 */
export async function checkArticleQuotaInDurableObject(params: {
  env: Record<string, unknown> | undefined;
  userId: string;
  domain?: string | null;
}): Promise<DoArticleQuotaChargeResult> {
  const supabaseUrl = (
    readWorkerEnv(params.env, "NEXT_PUBLIC_SUPABASE_URL") ||
    readWorkerEnv(params.env, "SUPABASE_URL")
  ).replace(/\/+$/, "");
  const serviceKey =
    readWorkerEnv(params.env, "SUPABASE_SECRET_KEY") ||
    readWorkerEnv(params.env, "SUPABASE_SERVICE_ROLE_KEY");

  const enforcementEnabled = isEnforcementActiveInDo(params.env);
  if (!enforcementEnabled || !supabaseUrl || !serviceKey || !params.userId) {
    return {
      allowed: true,
      charged: false,
      planTier: "free",
      used: 0,
      limit: -1,
      remaining: -1,
    };
  }

  const headers = {
    "Content-Type": "application/json",
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
  };

  try {
    const snapRes = await fetch(`${supabaseUrl}/rest/v1/rpc/get_studio_quota_snapshot`, {
      method: "POST",
      headers,
      body: JSON.stringify({ p_user_id: params.userId }),
    });
    if (!snapRes.ok) {
      return { allowed: true, charged: false, planTier: "free", used: 0, limit: -1, remaining: -1 };
    }
    const snap = (await snapRes.json()) as Record<string, unknown> | null;
    if (!snap || typeof snap !== "object" || !snap.ok) {
      return { allowed: true, charged: false, planTier: "free", used: 0, limit: -1, remaining: -1 };
    }

    const planTier = normalizeStudioPlanTier(snap.plan_tier);
    const rawLimit = getStudioActionLimit(planTier, "article");
    if (planTier === "unlimited" || rawLimit < 0) {
      return { allowed: true, charged: false, planTier, used: 0, limit: -1, remaining: -1 };
    }

    if (snap.status === "suspended") {
      return {
        allowed: false,
        charged: false,
        planTier,
        used: 0,
        limit: rawLimit,
        remaining: 0,
        reason: "ACCOUNT_SUSPENDED",
        message: "This workspace is currently suspended. Contact support for assistance.",
      };
    }

    const usageObj = (snap.usage ?? {}) as Record<string, unknown>;
    const bonusObj = (snap.bonus ?? {}) as Record<string, unknown>;
    const used = Number(usageObj.articles ?? 0);
    const effectiveLimit = rawLimit + Number(bonusObj.articles ?? 0);
    if (used >= effectiveLimit) {
      const label = STUDIO_PLAN_POLICIES[planTier]?.label || "current";
      return {
        allowed: false,
        charged: false,
        planTier,
        used,
        limit: effectiveLimit,
        remaining: 0,
        reason: "QUOTA_EXCEEDED",
        message: `You've reached your ${label} monthly article limit (${used}/${effectiveLimit}). Upgrade your plan or wait for your monthly reset.`,
      };
    }

    const normalizedDomain = normalizeRootDomain(params.domain);
    const domainCap = planTier === "free" ? (FREE_DOMAIN_MONTHLY_CAPS.article ?? 0) : 0;
    if (domainCap > 0 && normalizedDomain) {
      const nowUtc = new Date();
      const domainPeriodKey = `${nowUtc.getUTCFullYear()}-${String(nowUtc.getUTCMonth() + 1).padStart(2, "0")}`;
      const domRes = await fetch(
        `${supabaseUrl}/rest/v1/studio_domain_free_usage?normalized_domain=eq.${encodeURIComponent(normalizedDomain)}&period_key=eq.${encodeURIComponent(domainPeriodKey)}&select=free_articles_used&limit=1`,
        { method: "GET", headers },
      );
      if (domRes.ok) {
        const rows = (await domRes.json()) as Array<{ free_articles_used?: number }>;
        const domUsed = Number(rows?.[0]?.free_articles_used ?? 0);
        if (domUsed >= domainCap) {
          return {
            allowed: false,
            charged: false,
            planTier,
            used: domUsed,
            limit: domainCap,
            remaining: 0,
            reason: "DOMAIN_FREE_LIMIT_REACHED",
            message:
              "This website has already reached its monthly Free-tier article allowance. Upgrade to Starter or Pro to continue.",
          };
        }
      }
    }

    return {
      allowed: true,
      charged: false,
      planTier,
      used,
      limit: effectiveLimit,
      remaining: Math.max(0, effectiveLimit - used),
    };
  } catch {
    return { allowed: true, charged: false, planTier: "free", used: 0, limit: -1, remaining: -1 };
  }
}

/**
 * Durable-Object-safe article quota charge called strictly ONCE per project
 * when an article reaches >= 50% progress (or completes).
 * Uses direct Supabase PostgREST RPC calls with zero Next.js `server-only` or
 * `@opennextjs/cloudflare` imports so Wrangler bundles `worker.ts` cleanly.
 */
export async function chargeArticleQuotaInDurableObject(params: {
  env: Record<string, unknown> | undefined;
  userId: string;
  domain?: string | null;
}): Promise<DoArticleQuotaChargeResult> {
  const supabaseUrl = (
    readWorkerEnv(params.env, "NEXT_PUBLIC_SUPABASE_URL") ||
    readWorkerEnv(params.env, "SUPABASE_URL")
  ).replace(/\/+$/, "");
  const serviceKey =
    readWorkerEnv(params.env, "SUPABASE_SECRET_KEY") ||
    readWorkerEnv(params.env, "SUPABASE_SERVICE_ROLE_KEY");

  const enforcementEnabled = isEnforcementActiveInDo(params.env);

  if (!supabaseUrl || !serviceKey || !params.userId) {
    // Fail-open inside DO if env bindings are missing in local/dev mocks
    return {
      allowed: true,
      charged: false,
      planTier: "free",
      used: 0,
      limit: -1,
      remaining: -1,
    };
  }

  const headers = {
    "Content-Type": "application/json",
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
  };

  let planTier: StudioPlanTier = "free";
  try {
    const snapRes = await fetch(`${supabaseUrl}/rest/v1/rpc/get_studio_quota_snapshot`, {
      method: "POST",
      headers,
      body: JSON.stringify({ p_user_id: params.userId }),
    });
    if (snapRes.ok) {
      const snap = (await snapRes.json()) as Record<string, unknown> | null;
      if (snap && typeof snap === "object" && snap.ok) {
        planTier = normalizeStudioPlanTier(snap.plan_tier);
      }
    }
  } catch {
    // Fall back to default_free if snapshot read transiently fails
  }

  const rawLimit = getStudioActionLimit(planTier, "article");
  const isUnlimited = !enforcementEnabled || planTier === "unlimited" || rawLimit < 0;
  const normalizedDomain = normalizeRootDomain(params.domain);
  const domainFreeLimit =
    !isUnlimited && planTier === "free" ? (FREE_DOMAIN_MONTHLY_CAPS.article ?? 0) : 0;

  try {
    const rpcRes = await fetch(`${supabaseUrl}/rest/v1/rpc/consume_studio_action_quota`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        p_user_id: params.userId,
        p_action: "article",
        p_amount: 1,
        p_limit: isUnlimited ? 999999 : rawLimit,
        p_normalized_domain: normalizedDomain,
        p_domain_free_limit: domainFreeLimit,
      }),
    });

    if (!rpcRes.ok) {
      return {
        allowed: true,
        charged: false,
        planTier,
        used: 0,
        limit: rawLimit,
        remaining: -1,
      };
    }

    const data = (await rpcRes.json()) as Record<string, unknown> | null;
    const allowed = Boolean(data?.allowed);
    const reason = typeof data?.reason === "string" ? data.reason : undefined;
    const used = Number(data?.used ?? 0);
    const limit = Number(data?.limit ?? rawLimit);
    const remaining = Number(data?.remaining ?? 0);

    if (!allowed && !isUnlimited) {
      const label = STUDIO_PLAN_POLICIES[planTier]?.label || "current";
      const message =
        reason === "ACCOUNT_SUSPENDED"
          ? "This workspace is currently suspended. Contact support for assistance."
          : reason === "DOMAIN_FREE_LIMIT_REACHED"
            ? "This website has already reached its monthly Free-tier article allowance. Upgrade to Starter or Pro to finish this article."
            : `You've reached your ${label} monthly article limit (${used}/${limit}). Upgrade your plan to finish this article.`;
      return {
        allowed: false,
        charged: false,
        planTier,
        used,
        limit,
        remaining,
        reason,
        message,
      };
    }

    return {
      allowed: true,
      charged: true,
      planTier,
      used,
      limit,
      remaining,
    };
  } catch {
    return {
      allowed: true,
      charged: false,
      planTier,
      used: 0,
      limit: rawLimit,
      remaining: -1,
    };
  }
}
