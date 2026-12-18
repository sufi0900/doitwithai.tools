"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Crown,
  ExternalLink,
  Globe,
  Infinity as InfinityIcon,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  PUBLIC_STUDIO_PLANS,
  STUDIO_PLAN_POLICIES,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import {
  invalidateStudioQuotaCache,
  useStudioQuota,
} from "@/lib/billing/use-studio-quota";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { StudioPageCanvas, StudioPageHeader } from "./ui";

const TIER_RANK: Record<StudioPlanTier, number> = {
  free: 0,
  starter: 1,
  pro: 2,
  agency: 3,
  unlimited: 4,
};

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    if (start === end) {
      setDisplay(end);
      return;
    }
    const duration = 550;
    const startedAt = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        prevRef.current = end;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [value]);

  return <>{display}</>;
}

interface MeterCardProps {
  label: string;
  used: number;
  limit: number;
  bonus?: number;
  helper?: string;
  celebrating?: boolean;
}

function QuotaMeterCard({
  label,
  used,
  limit,
  bonus = 0,
  helper,
  celebrating = false,
}: MeterCardProps) {
  const isUnlimited = limit < 0;
  const effectiveLimit = isUnlimited ? -1 : limit + bonus;
  const pct = isUnlimited
    ? 0
    : effectiveLimit <= 0
      ? 100
      : Math.min(100, Math.round((used / Math.max(1, effectiveLimit)) * 100));
  const isFull = !isUnlimited && effectiveLimit >= 0 && used >= effectiveLimit;
  const isWarning = !isUnlimited && !isFull && pct >= 80;

  const barColor = isFull
    ? "bg-rose-500"
    : isWarning
      ? "bg-amber-500"
      : celebrating
        ? "bg-emerald-500"
        : "bg-[#5271FF]";

  const countColor = isFull
    ? "text-rose-600 dark:text-rose-400"
    : isWarning
      ? "text-amber-600 dark:text-amber-400"
      : celebrating
        ? "text-emerald-600 dark:text-emerald-400"
        : "text-slate-700 dark:text-slate-200";

  const cardBorder = celebrating
    ? "border-emerald-500/60 bg-emerald-500/[0.06] ring-2 ring-emerald-500/20 dark:border-emerald-400/50 dark:bg-emerald-500/[0.08]"
    : isFull
      ? "border-rose-500/40 bg-rose-500/[0.04] dark:border-rose-500/35 dark:bg-rose-500/[0.06]"
      : isWarning
        ? "border-amber-500/40 bg-amber-500/[0.04] dark:border-amber-400/30 dark:bg-amber-500/[0.06]"
        : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/70";

  return (
    <div className={`rounded-2xl border p-4 transition-all duration-500 ${cardBorder}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{label}</p>
        {isUnlimited ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            <InfinityIcon size={11} />
            Unlimited
          </span>
        ) : (
          <span className={`text-xs font-extrabold tabular-nums ${countColor}`}>
            <AnimatedNumber value={used} /> / <AnimatedNumber value={effectiveLimit} />
          </span>
        )}
      </div>

      {!isUnlimited && (
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${barColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span
          className={
            isFull
              ? "font-semibold text-rose-600 dark:text-rose-400"
              : isWarning
                ? "font-semibold text-amber-600 dark:text-amber-400"
                : celebrating
                  ? "font-semibold text-emerald-600 dark:text-emerald-400"
                  : ""
          }
        >
          {isUnlimited
            ? `${used} used this cycle`
            : isFull
              ? "Limit reached"
              : `${Math.max(0, effectiveLimit - used)} remaining${bonus > 0 ? ` (+${bonus} bonus)` : ""}`}
        </span>
        {helper && <span className="truncate text-right">{helper}</span>}
      </div>
    </div>
  );
}

export function StudioUsageClient() {
  const router = useRouter();
  const { loading, snapshot, planTier, policy, isUnlimited, refresh } = useStudioQuota();
  const [annual, setAnnual] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [openingPortal, setOpeningPortal] = useState(false);
  const [portalNotice, setPortalNotice] = useState<string | null>(null);
  const [checkoutSuccessBanner, setCheckoutSuccessBanner] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [upgradingTier, setUpgradingTier] = useState<StudioPlanTier | null>(null);
  const [confirmSwitchTier, setConfirmSwitchTier] = useState<StudioPlanTier | null>(null);

  const showSkeleton = loading && !snapshot;
  const hasActiveCreemSub =
    snapshot?.source === "creem" &&
    planTier !== "free" &&
    ["active", "trialing", "scheduled_cancel"].includes(snapshot?.status ?? "active");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const isCheckoutSuccess = params.get("checkout") === "success";
    const isUpgraded = params.get("upgraded") === "1";

    if (!isCheckoutSuccess && !isUpgraded) return;

    const planParam = params.get("plan");
    const checkoutId = params.get("checkout_id") || "";
    const subscriptionId = params.get("subscription_id") || "";

    setCheckoutSuccessBanner(
      planParam
        ? `Plan activated! Your ${planParam.charAt(0).toUpperCase() + planParam.slice(1)} plan & refreshed credits are now live.`
        : "Plan activated! Your upgraded Studio plan & refreshed credits are now live.",
    );
    setCelebrating(true);

    const runSync = async () => {
      if (isCheckoutSuccess && (checkoutId || subscriptionId)) {
        try {
          await authorizedWebsiteFetch("/api/billing/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              ...(checkoutId ? { checkoutId } : {}),
              ...(subscriptionId ? { subscriptionId } : {}),
            }),
          });
        } catch {
          // Webhook or fallback refresh still handles activation
        }
      }
      invalidateStudioQuotaCache();
      await refresh();
    };

    void runSync();

    const retryTimer = window.setTimeout(() => {
      invalidateStudioQuotaCache();
      void refresh();
    }, 2000);

    const celebrateTimer = window.setTimeout(() => {
      setCelebrating(false);
    }, 4500);

    window.history.replaceState({}, "", window.location.pathname);

    return () => {
      window.clearTimeout(retryTimer);
      window.clearTimeout(celebrateTimer);
    };
  }, [refresh]);

  const handlePlanAction = async (tier: StudioPlanTier) => {
    if (tier === "free") {
      if (hasActiveCreemSub) {
        await handleOpenBillingPortal();
      }
      return;
    }
    if (tier === planTier && (!hasActiveCreemSub || (annual ? "yearly" : "monthly") === snapshot?.billingCycle)) {
      return;
    }

    if (hasActiveCreemSub) {
      setConfirmSwitchTier(tier);
      return;
    }

    await startNewCreemCheckout(tier);
  };

  const startNewCreemCheckout = async (tier: StudioPlanTier) => {
    setUpgradingTier(tier);
    setPortalNotice(null);
    const cycle = annual ? "yearly" : "monthly";
    router.push(`/studio/checkout?plan=${tier}&cycle=${cycle}`);
  };

  const handleConfirmInPlaceSwitch = async () => {
    if (!confirmSwitchTier) return;
    const targetTier = confirmSwitchTier;
    setUpgradingTier(targetTier);
    setPortalNotice(null);
    try {
      const res = await authorizedWebsiteFetch("/api/billing/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          planTier: targetTier,
          billingCycle: annual ? "yearly" : "monthly",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setPortalNotice(data.error || "Could not switch your plan right now.");
        setConfirmSwitchTier(null);
        return;
      }
      setConfirmSwitchTier(null);
      invalidateStudioQuotaCache();
      await refresh();
      const label = STUDIO_PLAN_POLICIES[targetTier].label;
      setCheckoutSuccessBanner(
        `Switched to ${label}! Your updated plan limits and unlocked features are active immediately.`,
      );
      setCelebrating(true);
      window.setTimeout(() => setCelebrating(false), 4500);
    } catch {
      setPortalNotice("Network error while switching plans. Please try again.");
    } finally {
      setUpgradingTier(null);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    invalidateStudioQuotaCache();
    await refresh();
    setRefreshing(false);
  };

  const handleOpenBillingPortal = async () => {
    setOpeningPortal(true);
    setPortalNotice(null);
    try {
      const res = await authorizedWebsiteFetch("/api/billing/portal", {
        method: "POST",
        credentials: "include",
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (res.ok && data.ok && data.url) {
        window.open(data.url, "_blank", "noopener,noreferrer");
      } else {
        setPortalNotice(
          data.error ||
            "Could not open the billing portal right now. Use the billing link in your Creem receipt email or contact support@doitwithai.tools.",
        );
      }
    } catch {
      setPortalNotice(
        "Network error while opening the billing portal. Please try again shortly.",
      );
    } finally {
      setOpeningPortal(false);
    }
  };

  const usage = snapshot?.usage ?? {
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
  };

  const resetDateFormatted = snapshot?.periodEnd
    ? new Date(snapshot.periodEnd).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Next month";

  const tierBadgeColors: Record<StudioPlanTier, string> = {
    free: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
    starter: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
    pro: "bg-amber-500/20 text-amber-800 dark:text-amber-300",
    agency: "bg-purple-500/20 text-purple-800 dark:text-purple-300",
    unlimited: "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300",
  };

  const confirmTargetPolicy = confirmSwitchTier ? STUDIO_PLAN_POLICIES[confirmSwitchTier] : null;
  const isConfirmUpgrade =
    confirmSwitchTier ? TIER_RANK[confirmSwitchTier] > TIER_RANK[planTier] : true;

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Plan & Monthly Usage"
        subtitle="Track every Studio action allowance, monthly renewal date, connected site usage, and available plan upgrades in real time."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
              Refresh Plan Status
            </button>
            {planTier !== "free" && (
              <button
                type="button"
                onClick={handleOpenBillingPortal}
                disabled={openingPortal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#5271FF]"
              >
                <CreditCard size={13} />
                {openingPortal ? "Opening Portal..." : "Manage Billing & Invoices"}
                <ExternalLink size={11} />
              </button>
            )}
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-400"
            >
              <Crown size={13} />
              {planTier === "free" || planTier === "starter" ? "Upgrade Plan" : "Compare Plans"}
            </Link>
          </div>
        }
      />

      {checkoutSuccessBanner && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
          <div className="flex flex-wrap items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
            <span>{checkoutSuccessBanner}</span>
            <Link
              href="/studio/writer"
              className="ml-2 inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
            >
              Open Content Writer
              <ArrowRight size={11} />
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setCheckoutSuccessBanner(null)}
            className="rounded-lg px-2 py-1 text-[11px] font-bold hover:bg-emerald-500/20"
          >
            Dismiss
          </button>
        </div>
      )}

      {snapshot?.status === "scheduled_cancel" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-900 dark:text-amber-200">
          <span>
            Your {policy.label} subscription is scheduled to cancel on{" "}
            <strong>{resetDateFormatted}</strong>. You retain full {policy.label} access until then.
          </span>
          <button
            type="button"
            onClick={handleOpenBillingPortal}
            className="rounded-lg bg-amber-500 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-400"
          >
            Resume in Billing Portal
          </button>
        </div>
      )}

      {portalNotice && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-900 dark:text-amber-200">
          {portalNotice}
        </div>
      )}

      {planTier === "free" &&
        snapshot?.domainFreeUsage &&
        (() => {
          const cappedDomains = snapshot.domainFreeUsage.filter(
            (d) =>
              d.articlesUsed >= d.articlesLimit ||
              d.keywordRunsUsed >= d.keywordRunsLimit ||
              d.visualsUsed >= d.visualsLimit,
          );
          if (cappedDomains.length === 0) return null;
          return (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
              <div className="space-y-1">
                <p className="font-bold">
                  Shared Monthly Free-Tier Website Allowance Reached
                </p>
                {cappedDomains.map((d) => (
                  <p key={d.domain} className="text-[11px] leading-relaxed">
                    <strong>{d.domain}</strong> has already used its shared Free-tier monthly website allowance (Articles:{" "}
                    <strong>
                      {d.articlesUsed}/{d.articlesLimit}
                    </strong>
                    , Keyword Discovery:{" "}
                    <strong>
                      {d.keywordRunsUsed}/{d.keywordRunsLimit}
                    </strong>
                    , Visuals:{" "}
                    <strong>
                      {d.visualsUsed}/{d.visualsLimit}
                    </strong>
                    ). Even with remaining personal account slots, new Free items on this domain require Starter ($9/mo) or Pro ($19/mo).
                  </p>
                ))}
              </div>
              <Link
                href="/pricing"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-[11px] font-extrabold text-slate-950 transition hover:bg-amber-400"
              >
                <Crown size={12} />
                Upgrade to Unlock Domain
              </Link>
            </div>
          );
        })()}

      {/* Top Active Plan Summary Banner */}
      {showSkeleton ? (
        <section
          aria-label="Loading active plan summary"
          className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900/70"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2.5">
              <div className="h-6 w-32 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-72 animate-pulse rounded-md bg-slate-100 dark:bg-slate-800/70" />
            </div>
            <div className="h-14 w-48 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </section>
      ) : (
        <section
          className={`rounded-3xl border p-5 shadow-sm transition-all duration-500 sm:p-6 ${
            celebrating
              ? "border-emerald-500/60 bg-emerald-500/[0.04] ring-2 ring-emerald-500/20 dark:border-emerald-400/50 dark:bg-slate-900/80"
              : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/70"
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${tierBadgeColors[planTier]}`}
                >
                  <Crown size={12} />
                  {policy.label} Plan
                </span>
                {snapshot?.source === "admin_override" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck size={12} />
                    Admin Assigned
                  </span>
                )}
                {snapshot?.source === "creem" && snapshot?.status === "active" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 size={12} />
                    Active Subscription ({snapshot.billingCycle})
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {policy.tagline}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/70">
              <CalendarClock size={18} className="shrink-0 text-[#5271FF]" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Monthly Quota Reset
                </p>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {resetDateFormatted}
                  {snapshot ? ` (${snapshot.daysUntilReset}d left)` : ""}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Metered Action Quotas Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Monthly Action Quotas (Shared Across Your Connected Sites)
          </h2>
          {showSkeleton ? (
            <div className="h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isUnlimited
                ? "Unrestricted Access"
                : `${policy.limits.maxSites} Website / Brand Profile Slot${policy.limits.maxSites === 1 ? "" : "s"}`}
            </span>
          )}
        </div>

        {showSkeleton ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-900/60"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <QuotaMeterCard
              label="Content Writer Articles"
              used={usage.articles}
              limit={isUnlimited ? -1 : policy.limits.articles}
              bonus={snapshot?.bonus.articles ?? 0}
              helper="Renews monthly"
              celebrating={celebrating}
            />
            <QuotaMeterCard
              label="AI Visuals & Infographics"
              used={usage.visuals}
              limit={isUnlimited ? -1 : policy.limits.visuals}
              bonus={snapshot?.bonus.visuals ?? 0}
              helper="Featured + in-article"
              celebrating={celebrating}
            />
            <QuotaMeterCard
              label="Social & Video Studio Posts"
              used={usage.social_posts}
              limit={isUnlimited ? -1 : policy.limits.socialPosts}
              helper={
                policy.limits.socialChannelsMax >= 10
                  ? "All 10 channels"
                  : `${snapshot?.selectedSocialChannels.length ?? 0}/${policy.limits.socialChannelsMax} channels picked`
              }
              celebrating={celebrating}
            />
            <QuotaMeterCard
              label="Keyword Discovery Runs"
              used={usage.keyword_runs}
              limit={isUnlimited ? -1 : policy.limits.keywordRuns}
              helper={
                policy.limits.keywordsVisibleRows > 0
                  ? `Top ${policy.limits.keywordsVisibleRows} rows visible`
                  : "Full table + CSV"
              }
              celebrating={celebrating}
            />
            <QuotaMeterCard
              label="Article AI Inline Edits"
              used={usage.inline_edits}
              limit={isUnlimited ? -1 : policy.limits.inlineEdits}
              celebrating={celebrating}
            />
            <QuotaMeterCard
              label="DoIt AI Copilot Messages"
              used={usage.copilot_msgs}
              limit={isUnlimited ? -1 : policy.limits.copilotMsgs}
              celebrating={celebrating}
            />
            <QuotaMeterCard
              label="On-Page SEO Audits"
              used={usage.seo_audits_onpage}
              limit={isUnlimited ? -1 : policy.limits.seoAuditsPerWorkbench}
              helper={policy.features.seoAiFixesUnlocked ? "AI Fixes unlocked" : "AI Fixes on Pro+"}
              celebrating={celebrating}
            />
            <QuotaMeterCard
              label="Technical SEO Audits"
              used={usage.seo_audits_tech}
              limit={isUnlimited ? -1 : policy.limits.seoAuditsPerWorkbench}
              celebrating={celebrating}
            />
            <QuotaMeterCard
              label="Off-Page SEO Audits"
              used={usage.seo_audits_offpage}
              limit={isUnlimited ? -1 : policy.limits.seoAuditsPerWorkbench}
              helper={policy.features.seoAiFixesUnlocked ? "PR Outreach unlocked" : "PR Outreach on Pro+"}
              celebrating={celebrating}
            />
            {(isUnlimited || (policy.features.emailNewsletterUnlocked && policy.limits.newsletters !== 0)) && (
              <QuotaMeterCard
                label="Email Newsletters"
                used={usage.newsletters}
                limit={isUnlimited ? -1 : policy.limits.newsletters}
                helper="Renews monthly"
                celebrating={celebrating}
              />
            )}
          </div>
        )}

        {/* Non-Meter Plan Entitlements */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
            <CheckCircle2 size={12} className="text-emerald-500" />
            Prompt Vault:{" "}
            {isUnlimited || policy.limits.promptsVisibleCount < 0
              ? "All 650+ Prompts Unlocked"
              : `${policy.limits.promptsVisibleCount} of 650+ Prompts Visible`}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
            <CheckCircle2 size={12} className="text-[#5271FF]" />
            Social Channels:{" "}
            {isUnlimited || policy.limits.socialChannelsMax >= 10
              ? "All 10 Channels"
              : `${snapshot?.selectedSocialChannels.length ?? 0}/${policy.limits.socialChannelsMax} Active`}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
            {isUnlimited || policy.features.liveWebSerpResearch ? (
              <CheckCircle2 size={12} className="text-emerald-500" />
            ) : (
              <Lock size={11} className="text-amber-500" />
            )}
            Live Google SERP Research:{" "}
            {isUnlimited || policy.features.liveWebSerpResearch
              ? "Unlocked"
              : "Pro+ (Standard Site Research Active)"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1 font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
            {isUnlimited || policy.features.editorialPlannerUnlocked ? (
              <CheckCircle2 size={12} className="text-emerald-500" />
            ) : (
              <Lock size={11} className="text-amber-500" />
            )}
            Editorial Planner: {isUnlimited || policy.features.editorialPlannerUnlocked ? "Unlocked" : "Pro+"}
          </span>
        </div>
      </section>

      {/* Per-Site Usage Breakdown */}
      {snapshot && snapshot.siteBreakdown.length > 0 && (
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Globe size={15} className="text-[#5271FF]" />
            Per-Site Usage This Cycle
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-4">Website / Profile</th>
                  <th className="py-2 pr-4">Articles</th>
                  <th className="py-2 pr-4">Visuals</th>
                  <th className="py-2">Social Posts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {snapshot.siteBreakdown.map((row, i) => (
                  <tr key={`${row.site_id ?? row.domain}-${i}`}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-800 dark:text-slate-100">
                      {row.site_name}
                      {row.domain && (
                        <span className="ml-1.5 font-normal text-slate-400">({row.domain})</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 tabular-nums">{row.articles_used}</td>
                    <td className="py-2.5 pr-4 tabular-nums">{row.visuals_used}</td>
                    <td className="py-2.5 tabular-nums">{row.social_posts_used}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Quick Plan Comparison Strip */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Available Studio Plans
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {hasActiveCreemSub
                ? "Switch tiers anytime — upgrades apply immediately with prorated Creem billing."
                : "Upgrade anytime via Creem (global cards, Apple Pay, Google Pay)."}
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`rounded-lg px-3 py-1 transition ${
                !annual
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`rounded-lg px-3 py-1 transition ${
                annual
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Annual (-20%)
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PUBLIC_STUDIO_PLANS.map((plan) => {
            const isCurrent = plan.tier === planTier;
            const isHigher = TIER_RANK[plan.tier] > TIER_RANK[planTier];
            const displayPrice = annual ? plan.annualMonthlyPriceUsd : plan.monthlyPriceUsd;
            const buttonLabel = isCurrent
              ? "Current Plan"
              : plan.tier === "free"
                ? hasActiveCreemSub
                  ? "Cancel in Billing Portal"
                  : "Included Free"
                : upgradingTier === plan.tier
                  ? hasActiveCreemSub
                    ? "Switching Plan..."
                    : "Opening Checkout..."
                  : hasActiveCreemSub
                    ? isHigher
                      ? `Upgrade to ${plan.label}`
                      : `Downgrade to ${plan.label}`
                    : `Choose ${plan.label}`;

            return (
              <div
                key={plan.tier}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  isCurrent
                    ? "border-[#5271FF]/60 bg-[#5271FF]/[0.04] dark:border-[#5271FF]/50"
                    : plan.isPopular
                      ? "border-amber-500/50 bg-amber-500/[0.04] shadow-md dark:border-amber-400/40"
                      : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/70"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {plan.label}
                    </h3>
                    {isCurrent ? (
                      <span className="rounded-full bg-[#5271FF]/15 px-2 py-0.5 text-[10px] font-bold text-[#5271FF]">
                        Active
                      </span>
                    ) : (
                      plan.isPopular && (
                        <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                          Most Popular
                        </span>
                      )
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      ${displayPrice}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">/mo</span>
                  </div>
                  <ul className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="shrink-0 text-emerald-500" />
                      {plan.limits.maxSites} website{plan.limits.maxSites === 1 ? "" : "s"} ·{" "}
                      {plan.limits.articles} articles/mo
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="shrink-0 text-emerald-500" />
                      {plan.limits.visuals} AI visuals/mo
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="shrink-0 text-emerald-500" />
                      {plan.limits.socialChannelsMax} Social channels ({plan.limits.socialPosts} posts)
                    </li>
                    <li className="flex items-center gap-1.5">
                      {plan.features.editorialPlannerUnlocked ? (
                        <Sparkles size={13} className="shrink-0 text-amber-500" />
                      ) : (
                        <Lock size={13} className="shrink-0 text-slate-400" />
                      )}
                      {plan.features.editorialPlannerUnlocked
                        ? "Calendar + Email + AI SEO Fixes"
                        : "Calendar & Email locked"}
                    </li>
                  </ul>
                </div>

                {isCurrent || (plan.tier === "free" && !hasActiveCreemSub) ? (
                  <button
                    type="button"
                    disabled
                    className="mt-5 inline-flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                  >
                    {buttonLabel}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={upgradingTier !== null || openingPortal}
                    onClick={() => void handlePlanAction(plan.tier)}
                    className={`mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition disabled:opacity-60 ${
                      plan.tier === "free"
                        ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        : plan.isPopular
                          ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                          : "bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                    }`}
                  >
                    {buttonLabel}
                    {upgradingTier !== plan.tier && <ArrowRight size={13} />}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* In-Place Upgrade / Downgrade Confirmation Modal */}
      {confirmSwitchTier && confirmTargetPolicy && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#0F172A]">
            <button
              type="button"
              onClick={() => setConfirmSwitchTier(null)}
              disabled={upgradingTier !== null}
              aria-label="Close plan switch dialog"
              className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X size={16} />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5271FF]/15 px-3 py-1 text-[11px] font-bold text-[#5271FF]">
              <Crown size={12} />
              {isConfirmUpgrade ? "Confirm Plan Upgrade" : "Confirm Plan Downgrade"}
            </span>

            <h3 className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
              Switch from {policy.label} to {confirmTargetPolicy.label}?
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {isConfirmUpgrade
                ? `Your subscription switches immediately to ${confirmTargetPolicy.label} ($${annual ? confirmTargetPolicy.annualMonthlyPriceUsd : confirmTargetPolicy.monthlyPriceUsd}/mo) with Creem prorated billing. Current-cycle usage is preserved against your higher ${confirmTargetPolicy.limits.articles}-article ceiling, and all new features unlock right away.`
                : `Your subscription switches to ${confirmTargetPolicy.label} ($${annual ? confirmTargetPolicy.annualMonthlyPriceUsd : confirmTargetPolicy.monthlyPriceUsd}/mo). Existing articles and sites remain safe, though creating new items above the lower cap will be locked.`}
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={upgradingTier !== null}
                onClick={() => setConfirmSwitchTier(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={upgradingTier !== null}
                onClick={() => void handleConfirmInPlaceSwitch()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#415ce0] disabled:opacity-60"
              >
                {upgradingTier && <Loader2 size={13} className="animate-spin" />}
                {isConfirmUpgrade
                  ? `Upgrade to ${confirmTargetPolicy.label}`
                  : `Switch to ${confirmTargetPolicy.label}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </StudioPageCanvas>
  );
}
