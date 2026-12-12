"use client";

import { useCallback, useEffect, useState } from "react";
import { authorizedWebsiteFetch, getBrowserSupabaseClient } from "@/lib/supabase/browser";
import {
  STUDIO_PLAN_POLICIES,
  getStudioActionLimit,
  type StudioGatedModule,
  type StudioPlanPolicy,
  type StudioPlanTier,
  type StudioQuotaAction,
} from "./studio-plans";

export interface ClientStudioQuotaSnapshot {
  userId: string;
  planTier: StudioPlanTier;
  source: "default_free" | "paddle" | "admin_override";
  status: string;
  billingCycle: "monthly" | "yearly";
  periodKey: string;
  periodStart: string;
  periodEnd: string;
  daysUntilReset: number;
  selectedSocialChannels: string[];
  policy: StudioPlanPolicy;
  usage: {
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
  };
  bonus: { articles: number; visuals: number };
  siteBreakdown: Array<{
    site_id: string | null;
    site_name: string;
    domain: string;
    articles_used: number;
    visuals_used: number;
    social_posts_used: number;
  }>;
  enforcementEnabled: boolean;
}

interface QuotaApiPayload {
  authenticated?: boolean;
  tier?: StudioPlanTier;
  unlimitedTesting?: boolean;
  plans?: StudioPlanPolicy[];
  studioSnapshot?: ClientStudioQuotaSnapshot | null;
}

const STALE_TTL_MS = 10_000;

let cachedPayload: QuotaApiPayload | null = null;
let lastFetchedAt = 0;
let inflightRequest: Promise<QuotaApiPayload | null> | null = null;
let globalListenersAttached = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

async function fetchQuotaOnce(force = false): Promise<QuotaApiPayload | null> {
  const isFresh =
    cachedPayload !== null &&
    cachedPayload.authenticated === true &&
    Date.now() - lastFetchedAt < STALE_TTL_MS;

  if (!force && isFresh) return cachedPayload;
  if (!force && inflightRequest) return inflightRequest;

  const url = force ? `/api/billing/quota?_t=${Date.now()}` : "/api/billing/quota";
  inflightRequest = authorizedWebsiteFetch(url, {
    credentials: "include",
    cache: "no-store",
    headers: {
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    },
  })
    .then((r) => (r.ok ? (r.json() as Promise<QuotaApiPayload>) : null))
    .then((data) => {
      if (data) {
        // Never permanently cache an unauthenticated response while auth may still be hydrating
        if (data.authenticated) {
          cachedPayload = data;
          lastFetchedAt = Date.now();
        } else if (!cachedPayload) {
          cachedPayload = data;
          lastFetchedAt = 0;
        }
        notifyListeners();
      }
      return data;
    })
    .catch(() => null)
    .finally(() => {
      inflightRequest = null;
    });

  return inflightRequest;
}

function attachGlobalQuotaListeners() {
  if (globalListenersAttached || typeof window === "undefined") return;
  globalListenersAttached = true;

  const refreshIfStale = () => {
    if (document.visibilityState === "hidden") return;
    if (!cachedPayload?.authenticated || Date.now() - lastFetchedAt >= STALE_TTL_MS) {
      void fetchQuotaOnce(true);
    }
  };

  window.addEventListener("focus", refreshIfStale);
  document.addEventListener("visibilitychange", refreshIfStale);

  try {
    const supabase = getBrowserSupabaseClient();
    supabase?.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED" || event === "SIGNED_OUT") {
        cachedPayload = null;
        lastFetchedAt = 0;
        void fetchQuotaOnce(true);
      }
    });
  } catch {
    // Ignore when Supabase browser client is unavailable
  }
}

export function invalidateStudioQuotaCache() {
  cachedPayload = null;
  lastFetchedAt = 0;
  void fetchQuotaOnce(true);
}

function getActionUsedCount(snapshot: ClientStudioQuotaSnapshot | null, action: StudioQuotaAction): number {
  if (!snapshot) return 0;
  switch (action) {
    case "article":
      return snapshot.usage.articles;
    case "visual":
      return snapshot.usage.visuals;
    case "inline_edit":
      return snapshot.usage.inline_edits;
    case "keyword_run":
      return snapshot.usage.keyword_runs;
    case "social_post":
      return snapshot.usage.social_posts;
    case "newsletter":
      return snapshot.usage.newsletters;
    case "seo_audit_onpage":
      return snapshot.usage.seo_audits_onpage;
    case "seo_audit_tech":
      return snapshot.usage.seo_audits_tech;
    case "seo_audit_offpage":
      return snapshot.usage.seo_audits_offpage;
    case "copilot_msg":
      return snapshot.usage.copilot_msgs;
    case "prompt_run":
      return snapshot.usage.prompt_runs;
    default:
      return 0;
  }
}

export function useStudioQuota() {
  const [data, setData] = useState<QuotaApiPayload | null>(cachedPayload);
  const [loading, setLoading] = useState<boolean>(!cachedPayload?.authenticated);

  const refresh = useCallback(async () => {
    setLoading(true);
    const next = await fetchQuotaOnce(true);
    setData(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    attachGlobalQuotaListeners();
    let active = true;
    const onUpdate = () => {
      if (active) {
        setData(cachedPayload);
        setLoading(false);
      }
    };
    listeners.add(onUpdate);

    const needsFetch =
      !cachedPayload ||
      !cachedPayload.authenticated ||
      Date.now() - lastFetchedAt >= STALE_TTL_MS;

    if (needsFetch) {
      void fetchQuotaOnce(false).then((res) => {
        if (active) {
          if (res) setData(res);
          setLoading(false);
        }
      });
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
      listeners.delete(onUpdate);
    };
  }, []);

  const snapshot = data?.studioSnapshot ?? null;
  const planTier: StudioPlanTier = snapshot?.planTier ?? data?.tier ?? "free";
  const policy = snapshot?.policy ?? STUDIO_PLAN_POLICIES[planTier] ?? STUDIO_PLAN_POLICIES.free;
  const enforcementEnabled = snapshot ? snapshot.enforcementEnabled : false;
  const isUnlimited = planTier === "unlimited" || (!enforcementEnabled && Boolean(data?.unlimitedTesting));

  const isModuleLocked = (mod: StudioGatedModule): boolean => {
    if (!enforcementEnabled || isUnlimited) return false;
    switch (mod) {
      case "editorial_planner":
        return !policy.features.editorialPlannerUnlocked;
      case "email_newsletter":
        return !policy.features.emailNewsletterUnlocked;
      case "seo_ai_fixes":
        return !policy.features.seoAiFixesUnlocked;
      case "prompt_custom_saved":
        return !policy.features.promptCustomSaved;
      default:
        return false;
    }
  };

  const limitFor = (action: StudioQuotaAction): number => {
    if (!enforcementEnabled || isUnlimited) return -1;
    const base = getStudioActionLimit(planTier, action);
    if (base < 0) return -1;
    const bonus =
      action === "article"
        ? snapshot?.bonus?.articles ?? 0
        : action === "visual"
          ? snapshot?.bonus?.visuals ?? 0
          : 0;
    return base + bonus;
  };

  const usedFor = (action: StudioQuotaAction): number => getActionUsedCount(snapshot, action);

  const remaining = (action: StudioQuotaAction): number => {
    const limit = limitFor(action);
    if (limit < 0) return Number.POSITIVE_INFINITY;
    return Math.max(0, limit - usedFor(action));
  };

  const isExhausted = (action: StudioQuotaAction): boolean => {
    if (loading || !enforcementEnabled || isUnlimited) return false;
    const limit = limitFor(action);
    if (limit < 0) return false;
    return usedFor(action) >= limit;
  };

  const maxSocialChannels = policy.limits.socialChannelsMax;
  const selectedSocialChannels = snapshot?.selectedSocialChannels ?? [];
  const needsSocialChannelPick =
    !loading &&
    enforcementEnabled &&
    !isUnlimited &&
    maxSocialChannels > 0 &&
    maxSocialChannels < 10 &&
    selectedSocialChannels.length < maxSocialChannels;

  return {
    loading,
    authenticated: Boolean(data?.authenticated),
    snapshot,
    planTier,
    policy,
    enforcementEnabled,
    isUnlimited,
    plans: data?.plans ?? [],
    isModuleLocked,
    limitFor,
    usedFor,
    remaining,
    isExhausted,
    maxSocialChannels,
    selectedSocialChannels,
    needsSocialChannelPick,
    refresh,
  };
}
