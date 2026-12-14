"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Crown,
  ExternalLink,
  Globe,
  Infinity as InfinityIcon,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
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

interface MeterCardProps {
  label: string;
  used: number;
  limit: number;
  bonus?: number;
  helper?: string;
  locked?: boolean;
  lockedLabel?: string;
}

function QuotaMeterCard({
  label,
  used,
  limit,
  bonus = 0,
  helper,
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
      : "bg-[#5271FF]";

  const countColor = isFull
    ? "text-rose-600 dark:text-rose-400"
    : isWarning
      ? "text-amber-600 dark:text-amber-400"
      : "text-slate-700 dark:text-slate-200";

  const cardBorder = isFull
    ? "border-rose-500/40 bg-rose-500/[0.04] dark:border-rose-500/35 dark:bg-rose-500/[0.06]"
    : isWarning
      ? "border-amber-500/40 bg-amber-500/[0.04] dark:border-amber-400/30 dark:bg-amber-500/[0.06]"
      : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/70";

  return (
    <div className={`rounded-2xl border p-4 transition ${cardBorder}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{label}</p>
        {isUnlimited ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            <InfinityIcon size={11} />
            Unlimited
          </span>
        ) : (
          <span className={`text-xs font-extrabold tabular-nums ${countColor}`}>
            {used} / {effectiveLimit}
          </span>
        )}
      </div>

      {!isUnlimited && (
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span className={isFull ? "font-semibold text-rose-600 dark:text-rose-400" : isWarning ? "font-semibold text-amber-600 dark:text-amber-400" : ""}>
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
  const { loading, snapshot, planTier, policy, isUnlimited, refresh } = useStudioQuota();
  const [annual, setAnnual] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [openingPortal, setOpeningPortal] = useState(false);
  const [portalNotice, setPortalNotice] = useState<string | null>(null);
  const [checkoutSuccessBanner, setCheckoutSuccessBanner] = useState<string | null>(null);
  const [upgradingTier, setUpgradingTier] = useState<StudioPlanTier | null>(null);

  const showSkeleton = loading && !snapshot;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success") {
      const planParam = params.get("plan");
      setCheckoutSuccessBanner(
        planParam
          ? `Payment confirmed! Your ${planParam.charAt(0).toUpperCase() + planParam.slice(1)} plan is activating now.`
          : "Payment confirmed! Your upgraded Studio plan is now active.",
      );
      invalidateStudioQuotaCache();
      void refresh();
      const timer = window.setTimeout(() => {
        invalidateStudioQuotaCache();
        void refresh();
      }, 2500);
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, "", cleanUrl);
      return () => window.clearTimeout(timer);
    }
  }, [refresh]);

  const handleDirectCheckout = async (tier: StudioPlanTier) => {
    if (tier === "free" || tier === planTier) return;
    setUpgradingTier(tier);
    setPortalNotice(null);
    try {
      const res = await authorizedWebsiteFetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          planTier: tier,
          billingCycle: annual ? "yearly" : "monthly",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: string;
        checkoutUrl?: string;
        error?: string;
      };
      if (res.ok && data.ok && data.mode === "external-checkout" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setPortalNotice(data.error || "Could not open Creem checkout right now. Please try again.");
    } catch {
      setPortalNotice("Network error while opening checkout. Please try again shortly.");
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
      const res = await authorizedWebsiteFetch("/api/billing/portal", { method: "POST", credentials: "include" });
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
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 size={15} className="shrink-0 text-emerald-500" />
            {checkoutSuccessBanner}
          </span>
          <button
            type="button"
            onClick={() => setCheckoutSuccessBanner(null)}
            className="rounded-lg px-2 py-1 text-[11px] font-bold hover:bg-emerald-500/20"
          >
            Dismiss
          </button>
        </div>
      )}

      {portalNotice && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-900 dark:text-amber-200">
          {portalNotice}
        </div>
      )}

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
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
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
          />
          <QuotaMeterCard
            label="AI Images & Infographic V5"
            used={usage.visuals}
            limit={isUnlimited ? -1 : policy.limits.visuals}
            bonus={snapshot?.bonus.visuals ?? 0}
            helper="Featured + in-article"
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
          />
          <QuotaMeterCard
            label="Article AI Inline Edits"
            used={usage.inline_edits}
            limit={isUnlimited ? -1 : policy.limits.inlineEdits}
          />
          <QuotaMeterCard
            label="DoIt AI Copilot Messages"
            used={usage.copilot_msgs}
            limit={isUnlimited ? -1 : policy.limits.copilotMsgs}
          />
          <QuotaMeterCard
            label="On-Page SEO Audits"
            used={usage.seo_audits_onpage}
            limit={isUnlimited ? -1 : policy.limits.seoAuditsPerWorkbench}
            helper={policy.features.seoAiFixesUnlocked ? "AI Fixes unlocked" : "AI Fixes on Pro+"}
          />
          <QuotaMeterCard
            label="Technical SEO Audits"
            used={usage.seo_audits_tech}
            limit={isUnlimited ? -1 : policy.limits.seoAuditsPerWorkbench}
          />
          <QuotaMeterCard
            label="Off-Page SEO Audits"
            used={usage.seo_audits_offpage}
            limit={isUnlimited ? -1 : policy.limits.seoAuditsPerWorkbench}
            helper={policy.features.seoAiFixesUnlocked ? "PR Outreach unlocked" : "PR Outreach on Pro+"}
          />
          {(isUnlimited || (policy.features.emailNewsletterUnlocked && policy.limits.newsletters !== 0)) && (
            <QuotaMeterCard
              label="Email Newsletters"
              used={usage.newsletters}
              limit={isUnlimited ? -1 : policy.limits.newsletters}
              helper="Renews monthly"
            />
          )}
          </div>
        )}

        {/* Non-Meter Plan Entitlements (no misleading progress bars) */}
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
            {isUnlimited || policy.features.editorialPlannerUnlocked ? (
              <CheckCircle2 size={12} className="text-emerald-500" />
            ) : (
              <Lock size={11} className="text-amber-500" />
            )}
            Editorial Planner: {isUnlimited || policy.features.editorialPlannerUnlocked ? "Unlocked" : "Pro+"}
          </span>
        </div>
      </section>

      {/* Per-Site Usage Breakdown (when multi-site usage exists) */}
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
              Upgrade anytime via Creem (global cards, Apple Pay, Google Pay).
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
            const displayPrice = annual ? plan.annualMonthlyPriceUsd : plan.monthlyPriceUsd;
            return (
              <div
                key={plan.tier}
                className={`flex flex-col justify-between rounded-2xl border p-5 ${
                  plan.isPopular
                    ? "border-amber-500/50 bg-amber-500/[0.04] shadow-md dark:border-amber-400/40"
                    : "border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/70"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {plan.label}
                    </h3>
                    {plan.isPopular && (
                      <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                        Most Popular
                      </span>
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

                {isCurrent || plan.tier === "free" ? (
                  <Link
                    href="/pricing"
                    className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {isCurrent ? "Current Plan" : "Compare Plans"}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={upgradingTier !== null}
                    onClick={() => void handleDirectCheckout(plan.tier)}
                    className={`mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition disabled:opacity-60 ${
                      plan.isPopular
                        ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                        : "bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                    }`}
                  >
                    {upgradingTier === plan.tier ? "Opening Checkout..." : `Choose ${plan.label}`}
                    {upgradingTier !== plan.tier && <ArrowRight size={13} />}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </StudioPageCanvas>
  );
}
