"use client";

import { useCallback, useEffect, useState } from "react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import {
  STUDIO_PLAN_POLICIES,
  type StudioGatedModule,
  type StudioPlanPolicy,
  type StudioPlanTier,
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

let cachedPayload: QuotaApiPayload | null = null;
let inflightRequest: Promise<QuotaApiPayload | null> | null = null;
const listeners = new Set<() => void>();

async function fetchQuotaOnce(force = false): Promise<QuotaApiPayload | null> {
  if (!force && cachedPayload) return cachedPayload;
  if (!force && inflightRequest) return inflightRequest;

  inflightRequest = authorizedWebsiteFetch("/api/billing/quota", {
    credentials: "include",
    cache: "no-store",
  })
    .then((r) => (r.ok ? (r.json() as Promise<QuotaApiPayload>) : null))
    .then((data) => {
      if (data) {
        cachedPayload = data;
        listeners.forEach((fn) => fn());
      }
      return data;
    })
    .catch(() => null)
    .finally(() => {
      inflightRequest = null;
    });

  return inflightRequest;
}

export function invalidateStudioQuotaCache() {
  cachedPayload = null;
  void fetchQuotaOnce(true);
}

export function useStudioQuota() {
  const [data, setData] = useState<QuotaApiPayload | null>(cachedPayload);
  const [loading, setLoading] = useState<boolean>(!cachedPayload);

  const refresh = useCallback(async () => {
    setLoading(true);
    const next = await fetchQuotaOnce(true);
    setData(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    const onUpdate = () => {
      if (active) setData(cachedPayload);
    };
    listeners.add(onUpdate);
    if (!cachedPayload) {
      void fetchQuotaOnce(false).then((res) => {
        if (active) {
          setData(res);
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
    refresh,
  };
}
