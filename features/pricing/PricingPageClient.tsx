"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  Crown,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import {
  PUBLIC_STUDIO_PLANS,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import {
  invalidateStudioQuotaCache,
  useStudioQuota,
} from "@/lib/billing/use-studio-quota";

interface ComparisonRow {
  label: string;
  free: string | boolean;
  starter: string | boolean;
  pro: string | boolean;
  agency: string | boolean;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  { label: "Connected Websites / Brand Profiles", free: "1 site (200 URLs)", starter: "1 site (1,000 URLs)", pro: "3 sites (2,500 URLs)", agency: "15 sites (Unlimited)" },
  { label: "Content Writer (Full E-E-A-T Articles)", free: "2 / mo (renews)", starter: "10 / mo", pro: "25 / mo", agency: "75 / mo" },
  { label: "Article Depth & Section Budget", free: "Up to 1,200w (4 sections)", starter: "Up to 2,000w (6 sections)", pro: "Up to 3,500w (9 sections)", agency: "Up to 4,500w+ (10 sections)" },
  { label: "WordPress 1-Click Gutenberg + Media Upload", free: "1 site (Unlocked)", starter: "1 site (Unlocked)", pro: "3 sites (Unlocked)", agency: "15 sites (Unlocked)" },
  { label: "Google Search Console Live Sync", free: "1 site (Top 5 queries)", starter: "1 site (Full Insights)", pro: "3 sites (Full Insights)", agency: "15 sites (Full Insights)" },
  { label: "AI Images & Infographic Studio", free: "6 visuals / mo", starter: "30 visuals / mo", pro: "75 visuals / mo", agency: "225 visuals / mo" },
  { label: "Article AI Inline Edits", free: "10 / mo", starter: "50 / mo", pro: "125 / mo", agency: "375 / mo" },
  { label: "Keyword Research & Topic Clusters", free: "1 run (Top 5 visible)", starter: "15 runs (Full + CSV)", pro: "35 runs (+ Queue)", agency: "125 runs (+ Bulk)" },
  { label: "Social & Video Studio (10 Channels)", free: "Pick 2 (4 posts)", starter: "Pick 3 (30 posts)", pro: "All 10 (300 posts)", agency: "All 10 (900 posts)" },
  { label: "Email Newsletter Studio", free: false, starter: false, pro: "25 / mo", agency: "75 / mo" },
  { label: "Editorial Planner Calendar", free: false, starter: false, pro: "3 sites", agency: "15 sites" },
  { label: "On-Page, Technical & Off-Page SEO", free: "1/bench (Top 3 issues)", starter: "5/bench (Full issues)", pro: "15/bench + AI Fixes", agency: "50/bench + AI Fixes" },
  { label: "650+ Prompt Vault", free: "10 prompts visible", starter: "50 prompts visible", pro: "All 650+ unlocked", agency: "All 650+ + Custom" },
  { label: "DoIt AI Copilot", free: "15 msgs / mo", starter: "125 msgs / mo", pro: "300 msgs / mo", agency: "1,000 msgs / mo" },
];

const PRICING_FAQS = [
  {
    q: "Does the Free plan really include WordPress publishing and Search Console?",
    a: "Yes. Free accounts get 2 complete articles (up to 1,200 words & 4 focused sections each), 1-click WordPress Gutenberg publishing with auto-uploaded visuals, and Google Search Console connection (top 5 live queries/pages) on 1 website — renewing every month with no credit card.",
  },
  {
    q: "How do article length and section budgets work across plans?",
    a: "Every plan writes complete, publication-grade articles with a proper conclusion — never cut off mid-sentence. Free plans scope outlines to 1,000–1,200 words (up to 4 H2 sections), Starter unlocks 1,500–2,000 words (6 sections), Pro unlocks 2,200–3,500 words (9 sections), and Agency unlocks 3,000–4,500+ word pillar guides (10 sections).",
  },
  {
    q: "How are payments and global cards processed?",
    a: "All paid subscriptions are processed securely by Creem, our Merchant of Record, supporting global Visa/Mastercard debit & credit cards, Apple Pay, Google Pay, and automatic tax/VAT invoicing.",
  },
  {
    q: "Can I cancel or request a refund?",
    a: "You can cancel anytime in one click from your billing portal, and all paid subscriptions are covered by our transparent 14-day refund policy.",
  },
];

export function PricingPageClient() {
  const router = useRouter();
  const { authenticated, planTier, snapshot } = useStudioQuota();
  const [annual, setAnnual] = useState(false);
  const [busyTier, setBusyTier] = useState<StudioPlanTier | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const hasActiveCreemSub =
    authenticated &&
    snapshot?.source === "creem" &&
    planTier !== "free" &&
    ["active", "trialing", "scheduled_cancel"].includes(snapshot?.status ?? "active");

  const handleCheckout = async (tier: StudioPlanTier) => {
    if (tier === "free") {
      window.location.href = "/studio";
      return;
    }
    if (authenticated && tier === planTier && (!hasActiveCreemSub || (annual ? "yearly" : "monthly") === snapshot?.billingCycle)) {
      router.push("/studio/usage");
      return;
    }

    setBusyTier(tier);
    setNotice(null);
    try {
      if (hasActiveCreemSub) {
        router.push("/studio/usage");
        return;
      }

      const res = await authorizedWebsiteFetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          planTier: tier,
          billingCycle: annual ? "yearly" : "monthly",
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        mode?: string;
        code?: string;
        checkoutUrl?: string;
        error?: string;
      };
      if (res.status === 401) {
        window.location.href = `/studio?next=/pricing&plan=${tier}`;
        return;
      }
      if (data.code === "ACTIVE_SUBSCRIPTION_EXISTS" || data.code === "ALREADY_ON_PLAN") {
        invalidateStudioQuotaCache();
        router.push("/studio/usage");
        return;
      }
      if (data.ok && data.mode === "external-checkout" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setNotice(data.error || "Could not open Creem checkout right now. Please try again shortly.");
    } catch {
      setNotice("Could not open checkout right now. Please try again shortly.");
    } finally {
      setBusyTier(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-1 text-xs font-bold text-[#5271FF] dark:text-[#9aabff]">
          <Sparkles size={13} />
          Transparent Action-Based Pricing · WordPress &amp; GSC Included Free
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          Simple Plans Built for Real{" "}
          <span className="text-[#5271FF]">Content Velocity</span>
        </h1>
        <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
          Start free with 2 complete articles renewing every month, 1-click WordPress Gutenberg publishing,
          and live Google Search Console sync. Upgrade when you need deeper 2,000–4,500+ word guides,
          full GSC insights, Editorial Planner automation, and multi-site scale.
        </p>

        {/* Billing Toggle */}
        <div className="mt-8 inline-flex items-center rounded-2xl border border-slate-200 bg-slate-100/90 p-1.5 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              !annual
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              annual
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
            }`}
          >
            Annual
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
              Save ~20%
            </span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-center text-xs font-medium text-amber-800 dark:text-amber-200">
          {notice}
        </div>
      )}

      {/* 4-Column Pricing Cards */}
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {PUBLIC_STUDIO_PLANS.map((plan) => {
          const price = annual ? plan.annualMonthlyPriceUsd : plan.monthlyPriceUsd;
          const isPro = Boolean(plan.isPopular);
          const isCurrent = authenticated && plan.tier === planTier;
          return (
            <div
              key={plan.tier}
              className={`relative flex flex-col justify-between rounded-3xl border p-6 transition ${
                isCurrent
                  ? "border-[#5271FF] bg-[#5271FF]/[0.04] shadow-md dark:border-[#5271FF]/70"
                  : isPro
                    ? "border-amber-500/60 bg-gradient-to-b from-amber-500/[0.08] via-white to-white shadow-xl dark:border-amber-400/50 dark:from-amber-500/[0.12] dark:via-slate-950 dark:to-slate-950"
                    : "border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {plan.label}
                  </h2>
                  {isCurrent ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                      Current Plan
                    </span>
                  ) : (
                    isPro && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-slate-950">
                        <Crown size={11} />
                        Most Popular
                      </span>
                    )
                  )}
                </div>
                <p className="mt-2 min-h-[40px] text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {plan.tagline}
                </p>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    ${price}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    /month
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {plan.tier === "free"
                    ? "Free forever · No credit card"
                    : annual
                      ? `Billed $${plan.annualTotalUsd}/year via Creem`
                      : "Billed monthly · Cancel anytime"}
                </p>

                <ul className="mt-6 space-y-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <li className="flex items-center gap-2">
                    <Check size={14} className="shrink-0 text-emerald-500" />
                    <span>
                      <strong>{plan.limits.maxSites}</strong> website
                      {plan.limits.maxSites === 1 ? "" : "s"} / Brand Profile
                      {plan.limits.maxSites === 1 ? "" : "s"}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="shrink-0 text-emerald-500" />
                    <span>
                      <strong>{plan.limits.articles}</strong> articles/mo · up to{" "}
                      <strong>{plan.limits.articleWordsMax.toLocaleString()}w</strong> (
                      {plan.limits.maxArticleSections} sections)
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="shrink-0 text-emerald-500" />
                    <span>
                      <strong>WordPress 1-Click</strong> Gutenberg + Media Upload
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="shrink-0 text-emerald-500" />
                    <span>
                      <strong>Search Console</strong>{" "}
                      {plan.features.gscFullInsightsUnlocked ? "(Full Insights)" : "(Top 5 Live Queries)"}
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="shrink-0 text-emerald-500" />
                    <span>
                      <strong>{plan.limits.visuals}</strong> AI images &amp; Infographics
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check size={14} className="shrink-0 text-emerald-500" />
                    <span>
                      <strong>{plan.limits.socialChannelsMax}</strong> Social channels (
                      {plan.limits.socialPosts} posts)
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    {plan.features.editorialPlannerUnlocked ? (
                      <Check size={14} className="shrink-0 text-amber-500" />
                    ) : (
                      <Lock size={13} className="shrink-0 text-slate-400" />
                    )}
                    <span className={!plan.features.editorialPlannerUnlocked ? "text-slate-400" : ""}>
                      Editorial Planner &amp; Email Studio
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    {plan.features.seoAiFixesUnlocked ? (
                      <Check size={14} className="shrink-0 text-amber-500" />
                    ) : (
                      <Lock size={13} className="shrink-0 text-slate-400" />
                    )}
                    <span className={!plan.features.seoAiFixesUnlocked ? "text-slate-400" : ""}>
                      AI 1-Click SEO Fix Patches
                    </span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                disabled={busyTier !== null}
                onClick={() => handleCheckout(plan.tier)}
                className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold transition disabled:opacity-60 ${
                  isCurrent
                    ? "border border-[#5271FF]/40 bg-[#5271FF]/10 text-[#5271FF] hover:bg-[#5271FF]/15"
                    : isPro
                      ? "bg-amber-500 text-slate-950 shadow-md hover:bg-amber-400"
                      : plan.tier === "free"
                        ? "border border-slate-300 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                        : "bg-[#5271FF] text-white shadow-sm hover:bg-[#415ce0]"
                }`}
              >
                {busyTier === plan.tier
                  ? "Opening Checkout..."
                  : isCurrent
                    ? "Manage in Studio"
                    : hasActiveCreemSub && plan.tier !== "free"
                      ? `Switch to ${plan.label}`
                      : plan.tier === "free"
                        ? "Start Free in Studio"
                        : `Get ${plan.label}`}
                <ArrowRight size={14} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Creem Trust Bar */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <ShieldCheck size={15} className="text-emerald-500" />
          Secured by Creem (Merchant of Record)
        </span>
        <span>Global Debit/Credit Cards · Apple Pay · Google Pay</span>
        <Link href="/refund-policy" className="underline hover:text-slate-900 dark:hover:text-white">
          14-Day Refund Policy
        </Link>
        <Link href="/features" className="underline hover:text-slate-900 dark:hover:text-white">
          Explore All Studio Features
        </Link>
      </div>

      {/* Full Feature Comparison Table */}
      <section className="mt-20">
        <h2 className="text-center text-2xl font-extrabold text-slate-900 dark:text-white">
          Complete Feature &amp; Monthly Quota Comparison
        </h2>
        <div className="mt-8 overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                <th className="px-5 py-4">Studio Module</th>
                <th className="px-4 py-4">Free ($0)</th>
                <th className="px-4 py-4">Starter ($9)</th>
                <th className="px-4 py-4 text-amber-600 dark:text-amber-400">Pro ($19) ★</th>
                <th className="px-4 py-4">Agency ($49)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {COMPARISON_ROWS.map((row) => {
                const renderVal = (val: string | boolean) => {
                  if (val === false) {
                    return (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <X size={13} />
                        Locked
                      </span>
                    );
                  }
                  if (val === true) return <Check size={14} className="text-emerald-500" />;
                  return <span className="font-semibold text-slate-800 dark:text-slate-200">{val}</span>;
                };
                return (
                  <tr key={row.label} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                      {row.label}
                    </td>
                    <td className="px-4 py-3.5">{renderVal(row.free)}</td>
                    <td className="px-4 py-3.5">{renderVal(row.starter)}</td>
                    <td className="bg-amber-500/[0.03] px-4 py-3.5">{renderVal(row.pro)}</td>
                    <td className="px-4 py-3.5">{renderVal(row.agency)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto mt-20 max-w-4xl">
        <h2 className="text-center text-2xl font-extrabold text-slate-900 dark:text-white">
          Billing &amp; Plan FAQs
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {PRICING_FAQS.map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.q}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
