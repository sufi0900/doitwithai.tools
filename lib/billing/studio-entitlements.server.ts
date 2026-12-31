import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getPublicSupabaseEnv, getSecretSupabaseKey } from "@/lib/supabase/config";
import {
  FREE_DOMAIN_MONTHLY_CAPS,
  STUDIO_PLAN_POLICIES,
  getNextUpgradeTier,
  getStudioActionLimit,
  isStudioModuleUnlocked,
  normalizeStudioPlanTier,
  type StudioGatedModule,
  type StudioPlanPolicy,
  type StudioPlanTier,
  type StudioQuotaAction,
} from "./studio-plans";

export interface StudioQuotaUsageMap {
  articles: number;
  visuals: number;
  inline_edits: number;
  keyword_runs: number;
  social_posts: number;
  newsletters: number;
  seo_audits_onpage: number;
  seo_audits_tech: number;
  seo_audits_offpage: number;
  copilot_msgs: number;
  prompt_runs: number;
}

export interface StudioSiteBreakdownRow {
  site_id: string | null;
  site_name: string;
  domain: string;
  articles_used: number;
  visuals_used: number;
  social_posts_used: number;
}

export interface StudioDomainFreeUsageRow {
  domain: string;
  articlesUsed: number;
  articlesLimit: number;
  visualsUsed: number;
  visualsLimit: number;
  keywordRunsUsed: number;
  keywordRunsLimit: number;
}

export interface StudioEntitlementSnapshot {
  userId: string;
  planTier: StudioPlanTier;
  source: "default_free" | "paddle" | "creem" | "admin_override";
  status: string;
  billingCycle: "monthly" | "yearly";
  periodKey: string;
  periodStart: string;
  periodEnd: string;
  daysUntilReset: number;
  selectedSocialChannels: string[];
  policy: StudioPlanPolicy;
  usage: StudioQuotaUsageMap;
  bonus: { articles: number; visuals: number };
  siteBreakdown: StudioSiteBreakdownRow[];
  domainFreeUsage?: StudioDomainFreeUsageRow[];
  enforcementEnabled: boolean;
}

export interface StudioQuotaConsumptionResult {
  allowed: boolean;
  unlimited?: boolean;
  planTier: StudioPlanTier;
  action: StudioQuotaAction;
  used: number;
  limit: number;
  remaining: number;
  periodKey?: string;
  periodEnd?: string;
  reason?: string;
  upgradeTarget?: StudioPlanTier | null;
  message?: string;
  httpStatus: number;
}

function readEnvFlag(name: string): string {
  const fromProcess = process.env[name];
  if (typeof fromProcess === "string" && fromProcess.trim()) {
    return fromProcess.trim().toLowerCase();
  }
  try {
    const cfEnv = getCloudflareContext().env as Record<string, unknown> | undefined;
    const raw = cfEnv?.[name];
    if (typeof raw === "string" && raw.trim()) return raw.trim().toLowerCase();
  } catch {
    // Non-Workers environment
  }
  return "";
}

/**
 * Returns true when strict billing quota enforcement is active.
 * Always active when STUDIO_BILLING_ENFORCEMENT=true, or in production when
 * AGENCY_UNLIMITED_TESTING is not explicitly forced true.
 */
export function isStudioBillingEnforcementActive(): boolean {
  const explicit = readEnvFlag("STUDIO_BILLING_ENFORCEMENT");
  if (explicit === "true" || explicit === "1" || explicit === "yes") return true;
  if (explicit === "false" || explicit === "0" || explicit === "no") return false;
  const legacyUnlimited = readEnvFlag("AGENCY_UNLIMITED_TESTING");
  return legacyUnlimited !== "true" && legacyUnlimited !== "1";
}

function readEnvString(name: string): string {
  const fromProcess = process.env[name];
  if (typeof fromProcess === "string" && fromProcess.trim()) return fromProcess.trim();
  try {
    const cfEnv = getCloudflareContext().env as Record<string, unknown> | undefined;
    const raw = cfEnv?.[name];
    if (typeof raw === "string" && raw.trim()) return raw.trim();
  } catch {
    // Non-Workers environment
  }
  return "";
}

export function getStudioServiceRoleClient() {
  const { url: envUrl } = getPublicSupabaseEnv();
  const url = envUrl || readEnvString("NEXT_PUBLIC_SUPABASE_URL");
  const secretKey =
    getSecretSupabaseKey() ||
    readEnvString("SUPABASE_SECRET_KEY") ||
    readEnvString("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !secretKey) return null;
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function normalizeRootDomain(raw: string | null | undefined): string | null {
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

export async function getStudioQuotaSnapshotForUser(
  userId: string,
): Promise<StudioEntitlementSnapshot> {
  const enforcementEnabled = isStudioBillingEnforcementActive();
  const now = new Date();
  const defaultPeriodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const defaultPeriodEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString();
  const defaultPeriodKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;

  const fallback: StudioEntitlementSnapshot = {
    userId,
    planTier: "free",
    source: "default_free",
    status: "active",
    billingCycle: "monthly",
    periodKey: defaultPeriodKey,
    periodStart: defaultPeriodStart,
    periodEnd: defaultPeriodEnd,
    daysUntilReset: Math.max(1, Math.ceil((Date.parse(defaultPeriodEnd) - Date.now()) / 86_400_000)),
    selectedSocialChannels: [],
    policy: STUDIO_PLAN_POLICIES.free,
    usage: {
      articles: 0,
      visuals: 0,
      inline_edits: 0,
      keyword_runs: 0,
      social_posts: 0,
      newsletters: 0,
      seo_audits_onpage: 0,
      seo_audits_tech: 0,
      seo_audits_offpage: 0,
      copilot_msgs: 0,
      prompt_runs: 0,
    },
    bonus: { articles: 0, visuals: 0 },
    siteBreakdown: [],
    enforcementEnabled,
  };

  const admin = getStudioServiceRoleClient();
  if (!admin) return fallback;

  const { data, error } = await admin.rpc("get_studio_quota_snapshot", {
    p_user_id: userId,
  });

  if (error || !data || typeof data !== "object" || !("ok" in data) || !(data as { ok?: boolean }).ok) {
    return fallback;
  }

  const row = data as Record<string, unknown>;
  const rawPlanTier = normalizeStudioPlanTier(row.plan_tier);
  const rawSource =
    row.source === "creem" || row.source === "paddle" || row.source === "admin_override"
      ? row.source
      : "default_free";
  const rawStatus = typeof row.status === "string" ? row.status : "active";
  const periodEnd = typeof row.period_end === "string" ? row.period_end : defaultPeriodEnd;
  const periodStart = typeof row.period_start === "string" ? row.period_start : defaultPeriodStart;
  const periodEndMs = Date.parse(periodEnd);

  // Defense-in-depth lifecycle guards for Creem subscriptions:
  // 1. Paused subscription -> suspend paid quota immediately (Free tier) until resumed.
  // 2. Scheduled cancel whose period_end has already passed -> auto-fallback to Free even if webhook lagged.
  const isScheduledCancelExpired =
    rawSource === "creem" &&
    rawStatus === "scheduled_cancel" &&
    Number.isFinite(periodEndMs) &&
    periodEndMs < Date.now();
  const isPausedCreem = rawSource === "creem" && rawStatus === "paused";
  const planTier: StudioPlanTier =
    isScheduledCancelExpired || isPausedCreem ? "free" : rawPlanTier;
  const effectiveStatus = isScheduledCancelExpired ? "canceled" : rawStatus;

  const daysUntilReset = Math.max(
    1,
    Math.ceil((Date.parse(periodEnd) - Date.now()) / 86_400_000),
  );
  const usageRaw = (row.usage ?? {}) as Record<string, unknown>;
  const bonusRaw = (row.bonus ?? {}) as Record<string, unknown>;

  const periodKey = typeof row.period_key === "string" ? row.period_key : defaultPeriodKey;
  const siteBreakdown = Array.isArray(row.site_breakdown)
    ? (row.site_breakdown as StudioSiteBreakdownRow[])
    : [];

  let domainFreeUsage: StudioDomainFreeUsageRow[] | undefined;
  if (planTier === "free") {
    try {
      const domainSet = new Set<string>();
      for (const s of siteBreakdown) {
        const clean = normalizeRootDomain(s.domain);
        if (clean) domainSet.add(clean);
      }
      const { data: siteRows } = await admin
        .from("studio_sites")
        .select("url")
        .eq("user_id", userId);
      if (Array.isArray(siteRows)) {
        for (const sr of siteRows as Array<{ url?: string | null }>) {
          const clean = normalizeRootDomain(sr.url);
          if (clean) domainSet.add(clean);
        }
      }
      const domains = Array.from(domainSet);
      if (domains.length > 0) {
        const domainPeriodKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
        const { data: domRows } = await admin
          .from("studio_domain_free_usage")
          .select("normalized_domain, free_articles_used, free_visuals_used, free_keyword_runs_used")
          .in("normalized_domain", domains)
          .eq("period_key", domainPeriodKey);
        if (Array.isArray(domRows)) {
          domainFreeUsage = domRows.map((d: Record<string, unknown>) => ({
            domain: String(d.normalized_domain || ""),
            articlesUsed: Number(d.free_articles_used ?? 0),
            articlesLimit: FREE_DOMAIN_MONTHLY_CAPS.article ?? 2,
            visualsUsed: Number(d.free_visuals_used ?? 0),
            visualsLimit: FREE_DOMAIN_MONTHLY_CAPS.visual ?? 6,
            keywordRunsUsed: Number(d.free_keyword_runs_used ?? 0),
            keywordRunsLimit: FREE_DOMAIN_MONTHLY_CAPS.keyword_run ?? 4,
          }));
        }
      }
    } catch {
      // Non-blocking visibility metadata read
    }
  }

  return {
    userId,
    planTier,
    source: rawSource,
    status: effectiveStatus,
    billingCycle: row.billing_cycle === "yearly" ? "yearly" : "monthly",
    periodKey,
    periodStart,
    periodEnd,
    daysUntilReset,
    selectedSocialChannels: Array.isArray(row.selected_social_channels)
      ? row.selected_social_channels.filter((c): c is string => typeof c === "string")
      : [],
    policy: STUDIO_PLAN_POLICIES[planTier],
    usage: {
      articles: Number(usageRaw.articles ?? 0),
      visuals: Number(usageRaw.visuals ?? 0),
      inline_edits: Number(usageRaw.inline_edits ?? 0),
      keyword_runs: Number(usageRaw.keyword_runs ?? 0),
      social_posts: Number(usageRaw.social_posts ?? 0),
      newsletters: Number(usageRaw.newsletters ?? 0),
      seo_audits_onpage: Number(usageRaw.seo_audits_onpage ?? 0),
      seo_audits_tech: Number(usageRaw.seo_audits_tech ?? 0),
      seo_audits_offpage: Number(usageRaw.seo_audits_offpage ?? 0),
      copilot_msgs: Number(usageRaw.copilot_msgs ?? 0),
      prompt_runs: Number(usageRaw.prompt_runs ?? 0),
    },
    bonus: {
      articles: Number(bonusRaw.articles ?? 0),
      visuals: Number(bonusRaw.visuals ?? 0),
    },
    siteBreakdown,
    ...(domainFreeUsage && domainFreeUsage.length > 0 ? { domainFreeUsage } : {}),
    enforcementEnabled,
  };
}

export function checkStudioModuleAccess(
  planTier: StudioPlanTier,
  mod: StudioGatedModule,
): { allowed: boolean; requiredTier: StudioPlanTier; message?: string } {
  if (isStudioModuleUnlocked(planTier, mod)) {
    return { allowed: true, requiredTier: planTier };
  }
  const requiredTier: StudioPlanTier = mod === "prompt_custom_saved" ? "agency" : "pro";
  const labels: Record<StudioGatedModule, string> = {
    editorial_planner: "Editorial Planner Calendar",
    email_newsletter: "Email Newsletter Studio",
    seo_ai_fixes: "AI 1-Click SEO Fix Patches",
    prompt_custom_saved: "Custom Saved Prompts",
  };
  return {
    allowed: false,
    requiredTier,
    message: `${labels[mod]} is unlocked on ${STUDIO_PLAN_POLICIES[requiredTier].label} ($${STUDIO_PLAN_POLICIES[requiredTier].monthlyPriceUsd}/mo) and above.`,
  };
}

const ACTION_USAGE_KEY_MAP: Record<StudioQuotaAction, keyof StudioQuotaUsageMap> = {
  article: "articles",
  visual: "visuals",
  inline_edit: "inline_edits",
  keyword_run: "keyword_runs",
  social_post: "social_posts",
  newsletter: "newsletters",
  seo_audit_onpage: "seo_audits_onpage",
  seo_audit_tech: "seo_audits_tech",
  seo_audit_offpage: "seo_audits_offpage",
  copilot_msg: "copilot_msgs",
  prompt_run: "prompt_runs",
};

/**
 * Read-only pre-flight quota check (NEVER increments counters).
 * Used before starting or resuming an article job so credits are only consumed
 * once the article crosses the 50% generation threshold inside WriterJobs DO.
 */
export async function checkStudioQuotaAvailable(params: {
  userId: string;
  action: StudioQuotaAction;
  amount?: number;
  domain?: string | null;
}): Promise<StudioQuotaConsumptionResult> {
  const amount = Math.max(1, Math.floor(params.amount ?? 1));
  const snapshot = await getStudioQuotaSnapshotForUser(params.userId);
  const planTier = snapshot.planTier;
  const baseLimit = getStudioActionLimit(planTier, params.action);
  const usageKey = ACTION_USAGE_KEY_MAP[params.action];
  const used = Number(snapshot.usage[usageKey] ?? 0);

  if (!snapshot.enforcementEnabled || planTier === "unlimited" || baseLimit < 0) {
    return {
      allowed: true,
      unlimited: true,
      planTier,
      action: params.action,
      used,
      limit: -1,
      remaining: -1,
      periodKey: snapshot.periodKey,
      periodEnd: snapshot.periodEnd,
      httpStatus: 200,
    };
  }

  if (snapshot.status === "suspended") {
    return {
      allowed: false,
      planTier,
      action: params.action,
      used,
      limit: baseLimit,
      remaining: 0,
      periodKey: snapshot.periodKey,
      periodEnd: snapshot.periodEnd,
      reason: "ACCOUNT_SUSPENDED",
      upgradeTarget: null,
      message: "This workspace is currently suspended. Contact support for assistance.",
      httpStatus: 403,
    };
  }

  if (baseLimit === 0) {
    const upgradeTarget = getNextUpgradeTier(planTier) ?? "pro";
    return {
      allowed: false,
      planTier,
      action: params.action,
      used,
      limit: 0,
      remaining: 0,
      periodKey: snapshot.periodKey,
      periodEnd: snapshot.periodEnd,
      reason: "PLAN_UPGRADE_REQUIRED",
      upgradeTarget,
      message: `This feature requires upgrading from ${snapshot.policy.label} to ${STUDIO_PLAN_POLICIES[upgradeTarget].label}.`,
      httpStatus: 403,
    };
  }

  const bonus =
    params.action === "article"
      ? snapshot.bonus.articles
      : params.action === "visual"
        ? snapshot.bonus.visuals
        : 0;
  const effectiveLimit = baseLimit + bonus;
  const remaining = Math.max(0, effectiveLimit - used);

  if (used + amount > effectiveLimit) {
    const upgradeTarget = getNextUpgradeTier(planTier);
    return {
      allowed: false,
      planTier,
      action: params.action,
      used,
      limit: effectiveLimit,
      remaining: 0,
      periodKey: snapshot.periodKey,
      periodEnd: snapshot.periodEnd,
      reason: "QUOTA_EXCEEDED",
      upgradeTarget,
      message: `You've reached your ${snapshot.policy.label} monthly limit (${used}/${effectiveLimit}). Upgrade or wait for your monthly reset.`,
      httpStatus: 429,
    };
  }

  if (snapshot.enforcementEnabled && planTier === "free") {
    const domainCap = FREE_DOMAIN_MONTHLY_CAPS[params.action] ?? 0;
    const cleanDomain = normalizeRootDomain(params.domain);
    if (domainCap > 0 && cleanDomain) {
      const admin = getStudioServiceRoleClient();
      if (admin) {
        const nowUtc = new Date();
        const domainPeriodKey = `${nowUtc.getUTCFullYear()}-${String(nowUtc.getUTCMonth() + 1).padStart(2, "0")}`;
        const { data: domRow } = await admin
          .from("studio_domain_free_usage")
          .select("free_articles_used, free_visuals_used, free_keyword_runs_used")
          .eq("normalized_domain", cleanDomain)
          .eq("period_key", domainPeriodKey)
          .maybeSingle();
        const domUsed =
          params.action === "article"
            ? Number(domRow?.free_articles_used ?? 0)
            : params.action === "visual"
              ? Number(domRow?.free_visuals_used ?? 0)
              : Number(domRow?.free_keyword_runs_used ?? 0);
        if (domUsed + amount > domainCap) {
          return {
            allowed: false,
            planTier,
            action: params.action,
            used: domUsed,
            limit: domainCap,
            remaining: 0,
            periodKey: snapshot.periodKey,
            periodEnd: snapshot.periodEnd,
            reason: "DOMAIN_FREE_LIMIT_REACHED",
            upgradeTarget: getNextUpgradeTier(planTier) ?? "starter",
            message:
              "This website has already reached its monthly Free-tier allowance. Upgrade to Starter or Pro to continue.",
            httpStatus: 429,
          };
        }
      }
    }
  }

  return {
    allowed: true,
    planTier,
    action: params.action,
    used,
    limit: effectiveLimit,
    remaining,
    periodKey: snapshot.periodKey,
    periodEnd: snapshot.periodEnd,
    httpStatus: 200,
  };
}

export async function consumeStudioQuotaOrReject(params: {
  userId: string;
  action: StudioQuotaAction;
  amount?: number;
  domain?: string | null;
}): Promise<StudioQuotaConsumptionResult> {
  const amount = Math.max(1, Math.floor(params.amount ?? 1));
  const snapshot = await getStudioQuotaSnapshotForUser(params.userId);
  const planTier = snapshot.planTier;
  const limit = getStudioActionLimit(planTier, params.action);

  if (!snapshot.enforcementEnabled || planTier === "unlimited") {
    const admin = getStudioServiceRoleClient();
    if (admin) {
      // Still increment counters for Admin Studio telemetry even on unlimited
      await admin.rpc("consume_studio_action_quota", {
        p_user_id: params.userId,
        p_action: params.action,
        p_amount: amount,
        p_limit: 999999,
        p_normalized_domain: normalizeRootDomain(params.domain),
        p_domain_free_limit: 0,
      });
    }
    return {
      allowed: true,
      unlimited: true,
      planTier,
      action: params.action,
      used: 0,
      limit: -1,
      remaining: -1,
      periodKey: snapshot.periodKey,
      periodEnd: snapshot.periodEnd,
      httpStatus: 200,
    };
  }

  if (limit === 0) {
    const upgradeTarget = getNextUpgradeTier(planTier) ?? "pro";
    return {
      allowed: false,
      planTier,
      action: params.action,
      used: 0,
      limit: 0,
      remaining: 0,
      periodKey: snapshot.periodKey,
      periodEnd: snapshot.periodEnd,
      reason: "PLAN_UPGRADE_REQUIRED",
      upgradeTarget,
      message: `This feature requires upgrading from ${snapshot.policy.label} to ${STUDIO_PLAN_POLICIES[upgradeTarget].label}.`,
      httpStatus: 403,
    };
  }

  const admin = getStudioServiceRoleClient();
  if (!admin) {
    return {
      allowed: false,
      planTier,
      action: params.action,
      used: 0,
      limit,
      remaining: 0,
      reason: "QUOTA_SERVICE_UNAVAILABLE",
      message: "Quota verification service is temporarily unavailable. Please retry.",
      httpStatus: 503,
    };
  }

  const domainFreeLimit =
    planTier === "free" ? (FREE_DOMAIN_MONTHLY_CAPS[params.action] ?? 0) : 0;

  const { data, error } = await admin.rpc("consume_studio_action_quota", {
    p_user_id: params.userId,
    p_action: params.action,
    p_amount: amount,
    p_limit: limit < 0 ? 999999 : limit,
    p_normalized_domain: normalizeRootDomain(params.domain),
    p_domain_free_limit: domainFreeLimit,
  });

  if (error || !data || typeof data !== "object") {
    return {
      allowed: false,
      planTier,
      action: params.action,
      used: 0,
      limit,
      remaining: 0,
      reason: "QUOTA_CHECK_FAILED",
      message: "Unable to verify monthly quota right now. Please retry.",
      httpStatus: 503,
    };
  }

  const res = data as Record<string, unknown>;
  const allowed = Boolean(res.allowed);
  const reason = typeof res.reason === "string" ? res.reason : undefined;
  const used = Number(res.used ?? 0);
  const resLimit = Number(res.limit ?? limit);
  const remaining = Number(res.remaining ?? 0);
  const upgradeTarget = getNextUpgradeTier(planTier);

  if (!allowed) {
    const message =
      reason === "ACCOUNT_SUSPENDED"
        ? "This workspace is currently suspended. Contact support for assistance."
        : reason === "DOMAIN_FREE_LIMIT_REACHED"
          ? "This website has already reached its monthly Free-tier allowance. Upgrade to Starter or Pro to continue."
          : `You've reached your ${snapshot.policy.label} monthly limit (${used}/${resLimit}). Upgrade or wait for your monthly reset.`;

    return {
      allowed: false,
      planTier,
      action: params.action,
      used,
      limit: resLimit,
      remaining,
      periodKey: typeof res.period_key === "string" ? res.period_key : snapshot.periodKey,
      periodEnd: typeof res.period_end === "string" ? res.period_end : snapshot.periodEnd,
      reason,
      upgradeTarget,
      message,
      httpStatus: reason === "ACCOUNT_SUSPENDED" ? 403 : 429,
    };
  }

  return {
    allowed: true,
    unlimited: Boolean(res.unlimited),
    planTier,
    action: params.action,
    used,
    limit: resLimit,
    remaining,
    periodKey: typeof res.period_key === "string" ? res.period_key : snapshot.periodKey,
    periodEnd: typeof res.period_end === "string" ? res.period_end : snapshot.periodEnd,
    httpStatus: 200,
  };
}

export async function logStudioUsageLedger(params: {
  userId: string;
  siteId?: string | null;
  domain?: string | null;
  actionType: string;
  model: string;
  provider?: string;
  lane?: "free_lane" | "paid_lane" | "fallback";
  planTier: StudioPlanTier;
  periodKey: string;
  promptTokens?: number;
  completionTokens?: number;
  estimatedUsdMicros?: number;
  ipHash?: string | null;
}): Promise<void> {
  const admin = getStudioServiceRoleClient();
  if (!admin) return;
  try {
    await admin.from("studio_usage_ledger").insert({
      user_id: params.userId,
      site_id: params.siteId ?? null,
      normalized_domain: normalizeRootDomain(params.domain),
      action_type: params.actionType,
      model: params.model,
      provider: params.provider ?? "gemini",
      lane: params.lane ?? (params.planTier === "free" ? "free_lane" : "paid_lane"),
      plan_tier: params.planTier,
      period_key: params.periodKey,
      prompt_tokens: Math.max(0, Math.floor(params.promptTokens ?? 0)),
      completion_tokens: Math.max(0, Math.floor(params.completionTokens ?? 0)),
      estimated_usd_micros: Math.max(0, Math.floor(params.estimatedUsdMicros ?? 0)),
      ip_hash: params.ipHash ?? null,
    });
  } catch {
    // Non-blocking telemetry insert
  }
}

export async function enforceSocialChannelAllowance(params: {
  userId: string;
  platform: string;
}): Promise<{
  allowed: boolean;
  planTier: StudioPlanTier;
  selectedChannels: string[];
  maxChannels: number;
  upgradeTarget?: StudioPlanTier | null;
  message?: string;
}> {
  const snapshot = await getStudioQuotaSnapshotForUser(params.userId);
  const maxChannels = snapshot.policy.limits.socialChannelsMax;
  if (!snapshot.enforcementEnabled || snapshot.planTier === "unlimited" || maxChannels >= 13) {
    return {
      allowed: true,
      planTier: snapshot.planTier,
      selectedChannels: snapshot.selectedSocialChannels,
      maxChannels: 13,
    };
  }

  // Map LinkedIn Personal / LinkedIn Company to the single "LinkedIn" channel slot
  const rawLower = params.platform.trim().toLowerCase();
  const normalizedPlatform =
    rawLower === "linkedin_personal" || rawLower === "linkedin_company" || rawLower === "linkedin"
      ? "LinkedIn"
      : params.platform.trim();
  const current = snapshot.selectedSocialChannels;
  if (current.some((c) => c.trim().toLowerCase() === normalizedPlatform.toLowerCase())) {
    return {
      allowed: true,
      planTier: snapshot.planTier,
      selectedChannels: current,
      maxChannels,
    };
  }

  if (current.length < maxChannels) {
    // Do not permanently claim a channel slot if the user already exhausted their monthly social post quota
    const socialLimit = getStudioActionLimit(snapshot.planTier, "social_post");
    if (socialLimit >= 0 && snapshot.usage.social_posts >= socialLimit) {
      return {
        allowed: true,
        planTier: snapshot.planTier,
        selectedChannels: current,
        maxChannels,
      };
    }
    const next = [...current, normalizedPlatform];
    const admin = getStudioServiceRoleClient();
    if (admin) {
      await admin
        .from("studio_user_entitlements")
        .update({ selected_social_channels: next })
        .eq("user_id", params.userId);
    }
    return {
      allowed: true,
      planTier: snapshot.planTier,
      selectedChannels: next,
      maxChannels,
    };
  }

  const upgradeTarget = getNextUpgradeTier(snapshot.planTier) ?? "pro";
  return {
    allowed: false,
    planTier: snapshot.planTier,
    selectedChannels: current,
    maxChannels,
    upgradeTarget,
    message: `Your ${snapshot.policy.label} plan includes ${maxChannels} active social channels (${current.join(", ")}). Upgrade to ${STUDIO_PLAN_POLICIES[upgradeTarget].label} to unlock more channels.`,
  };
}
