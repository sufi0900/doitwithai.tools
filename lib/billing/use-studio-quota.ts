"use client";

import { useCallback, useEffect, useState } from "react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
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
  source: "default_free" | "paddle" | "creem" | "admin_override";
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
  domainFreeUsage?: Array<{
    domain: string;
    articlesUsed: number;
    articlesLimit: number;
    visualsUsed: number;
    visualsLimit: number;
    keywordRunsUsed: number;
    keywordRunsLimit: number;
  }>;
  enforcementEnabled: boolean;
}

export interface StudioPlanNotificationItem {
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

interface QuotaApiPayload {
  authenticated?: boolean;
  tier?: StudioPlanTier;
  unlimitedTesting?: boolean;
  plans?: StudioPlanPolicy[];
  studioSnapshot?: ClientStudioQuotaSnapshot | null;
  unreadNotifications?: StudioPlanNotificationItem[];
}

const STALE_TTL_MS = 10_000;
const SESSION_CACHE_KEY = "doitwithai_studio_quota_cache_v1";
const QUOTA_BROADCAST_CHANNEL = "doitwithai-studio-quota-sync";

function readSessionQuotaCache(): QuotaApiPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuotaApiPayload;
    return parsed && parsed.authenticated ? parsed : null;
  } catch {
    return null;
  }
}

function writeSessionQuotaCache(payload: QuotaApiPayload | null) {
  if (typeof window === "undefined") return;
  try {
    if (payload && payload.authenticated) {
      window.sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(payload));
    } else {
      window.sessionStorage.removeItem(SESSION_CACHE_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

let cachedPayload: QuotaApiPayload | null = readSessionQuotaCache();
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
          writeSessionQuotaCache(data);
        } else {
          cachedPayload = data;
          lastFetchedAt = 0;
          writeSessionQuotaCache(null);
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
  window.setInterval(() => {
    if (document.visibilityState === "visible" && cachedPayload?.authenticated) {
      void fetchQuotaOnce(true);
    }
  }, 60_000);

  if (typeof BroadcastChannel !== "undefined") {
    try {
      const bc = new BroadcastChannel(QUOTA_BROADCAST_CHANNEL);
      bc.onmessage = (event) => {
        if (event?.data === "invalidate") {
          cachedPayload = null;
          lastFetchedAt = 0;
          writeSessionQuotaCache(null);
          void fetchQuotaOnce(true);
        }
      };
    } catch {
      // ignore BroadcastChannel failures
    }
  }
}

export function invalidateStudioQuotaCache() {
  cachedPayload = null;
  lastFetchedAt = 0;
  writeSessionQuotaCache(null);
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const bc = new BroadcastChannel(QUOTA_BROADCAST_CHANNEL);
      bc.postMessage("invalidate");
      bc.close();
    } catch {
      // ignore
    }
  }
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

export function useStudioQuota(options?: { enabled?: boolean }) {
  const enabled = options?.enabled ?? true;
  const [data, setData] = useState<QuotaApiPayload | null>(cachedPayload);
  const [loading, setLoading] = useState<boolean>(enabled && !cachedPayload?.authenticated);

  const refresh = useCallback(async () => {
    setLoading(true);
    const next = await fetchQuotaOnce(true);
    setData(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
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
  }, [enabled]);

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

  const unreadNotifications = data?.unreadNotifications ?? [];

  const dismissNotification = useCallback(async (notificationId?: string) => {
    if (cachedPayload) {
      const filtered = notificationId
        ? (cachedPayload.unreadNotifications ?? []).filter((n) => n.id !== notificationId)
        : [];
      cachedPayload = { ...cachedPayload, unreadNotifications: filtered };
      writeSessionQuotaCache(cachedPayload);
      notifyListeners();
    }
    try {
      await authorizedWebsiteFetch("/api/billing/notifications/dismiss", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(notificationId ? { notificationId } : {}),
      });
    } catch {
      // ignore dismiss network errors
    }
  }, []);

  return {
    loading,
    authenticated: Boolean(data?.authenticated),
    snapshot,
    planTier,
    policy,
    enforcementEnabled,
    isUnlimited,
    plans: data?.plans ?? [],
    unreadNotifications,
    dismissNotification,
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
