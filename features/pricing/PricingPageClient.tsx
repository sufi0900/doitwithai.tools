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
import {
  PUBLIC_STUDIO_PLANS,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";

interface ComparisonRow {
  label: string;
  free: string | boolean;
  starter: string | boolean;
  pro: string | boolean;
  agency: string | boolean;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    label: "Connected Websites & Brand Profiles",
    free: "1 site (200 URLs)",
    starter: "1 site (1,000 URLs)",
    pro: "3 sites (2,500 URLs)",
    agency: "15 sites (Unlimited URLs)",
  },
  {
    label: "AI SEO Articles per Month",
    free: "2 / mo (renews monthly)",
    starter: "10 / mo",
    pro: "25 / mo",
    agency: "75 / mo",
  },
  {
    label: "Total Monthly Word Capacity",
    free: "Up to 2,400 words",
    starter: "Up to 20,000 words",
    pro: "Up to 87,500 words",
    agency: "Up to 337,500 words",
  },
  {
    label: "Live Google SERP & Real-Time Web Research",
    free: "Standard (Site & Brief)",
    starter: "Standard (Site & Brief)",
    pro: "Live Google SERP + Competitor Gaps",
    agency: "Live Google SERP + Competitor Gaps",
  },
  {
    label: "Brand Knowledge Vault (Per-Site RAG)",
    free: "2 assets (2 MB · Keyword RAG)",
    starter: "10 assets (5 MB · Hybrid Vector RAG)",
    pro: "30 assets (10 MB · Hybrid Vector RAG)",
    agency: "100 assets (10 MB · Hybrid Vector RAG)",
  },
  {
    label: "60-Second Expert Interview & Per-Article Proof",
    free: "3 Qs · 1 attachment",
    starter: "4 Qs · 2 attachments",
    pro: "5 Qs (Voice-to-Text) · 5 attachments",
    agency: "5 Qs (Voice-to-Text) · 5 attachments",
  },
  {
    label: "Vision Proof Images (Auto-Embed 1x)",
    free: false,
    starter: false,
    pro: "Included (Vision AI + 1x auto-embed)",
    agency: "Included (Vision AI + 1x auto-embed)",
  },
  {
    label: "Cross-Studio Vault Sync & Claim Verification Audit",
    free: "Claim Audit included",
    starter: "Claim Audit included",
    pro: "Claim Audit + Cross-Studio Sync",
    agency: "Claim Audit + Cross-Studio Sync",
  },
  {
    label: "WordPress 1-Click Gutenberg + Media Upload",
    free: "1 site (Included)",
    starter: "1 site (Included)",
    pro: "3 sites (Included)",
    agency: "15 sites (Included)",
  },
  {
    label: "Google Search Console Live Sync",
    free: "1 site (Top 5 queries)",
    starter: "1 site (Full Insights)",
    pro: "3 sites (Full Insights)",
    agency: "15 sites (Full Insights)",
  },
  {
    label: "AI Images & Custom Infographics",
    free: "6 visuals / mo",
    starter: "30 visuals / mo",
    pro: "75 visuals / mo",
    agency: "225 visuals / mo",
  },
  {
    label: "Inline Article AI Edits",
    free: "10 / mo",
    starter: "50 / mo",
    pro: "125 / mo",
    agency: "375 / mo",
  },
  {
    label: "Keyword Research & Topic Clusters",
    free: "2 runs (Top 5 keywords)",
    starter: "15 runs (Full + CSV)",
    pro: "35 runs (+ Queue)",
    agency: "125 runs (+ Bulk Queue)",
  },
  {
    label: "Social & Video Strategist (14 Modes · 13 Channels)",
    free: "2 channels (4 drafts · 2 DNA audits)",
    starter: "3 channels (30 drafts · 10 DNA audits)",
    pro: "All 14 modes (300 drafts · 40 DNA audits)",
    agency: "All 14 modes (900 drafts · 150 DNA audits)",
  },
  {
    label: "Visual Prompts, Vector PDF Carousels & AI Video Blueprints",
    free: "Included (External prompts + .md briefs)",
    starter: "Included (+ Keyframe audits)",
    pro: "Full Blueprints (+ 15 keyframe audits/mo)",
    agency: "Full Blueprints (+ 60 keyframe audits/mo)",
  },
  {
    label: "Content Authority (CA / PCA) Receipts & Grit Miner",
    free: "6 CA checks/mo · 2 Grit Miner runs",
    starter: "35 CA checks/mo · 15 Grit Miner runs",
    pro: "150 CA checks/mo · 60 Grit Miner + Embed PCA",
    agency: "500 CA checks/mo · 200 Grit Miner + 15-Site PCA",
  },
  {
    label: "Direct 1-Click Social Publishing (8 Platforms)",
    free: "1 channel (4 live / mo)",
    starter: "3 channels (30 live / mo)",
    pro: "All 8 channels (150 live / mo)",
    agency: "All 8 channels (500 live / mo)",
  },
  {
    label: "Direct Video Publishing (YouTube Shorts & TikTok)",
    free: false,
    starter: false,
    pro: "15 MP4 uploads/mo (up to 25 MB)",
    agency: "50 MP4 uploads/mo (up to 35 MB)",
  },
  {
    label: "Email Newsletter Studio",
    free: false,
    starter: false,
    pro: "25 issues / mo",
    agency: "75 issues / mo",
  },
  {
    label: "Editorial Planner Calendar",
    free: false,
    starter: false,
    pro: "3 sites",
    agency: "15 sites",
  },
  {
    label: "On-Page, Technical & Off-Page SEO Audits",
    free: "1/mo per tool (Top 3 fixes)",
    starter: "5/mo per tool (Full report)",
    pro: "15/mo per tool + AI Fixes",
    agency: "50/mo per tool + AI Fixes",
  },
  {
    label: "950+ SEO Prompt Vault",
    free: "10 prompts",
    starter: "50 prompts",
    pro: "All 950+ unlocked",
    agency: "All 950+ + Custom Saved",
  },
  {
    label: "DoIt AI Brand Copilot",
    free: "15 messages / mo",
    starter: "125 messages / mo",
    pro: "300 messages / mo",
    agency: "1,000 messages / mo",
  },
];

const PRICING_FAQS = [
  {
    q: "Does the Free plan really include WordPress publishing and Search Console?",
    a: "Yes. Free accounts get 2 complete articles per month (up to 2,400 words total), 1-click WordPress Gutenberg publishing with automatic Media Library image uploads, and Google Search Console sync (top 5 live queries and pages) on 1 website — renewing every month with no credit card.",
  },
  {
    q: "Which plans include Live Google SERP & Real-Time Web Research?",
    a: "Free and Starter use Standard Studio Research — combining your connected website's Brand DNA, live XML sitemap internal linking, brief directives, and verified public references for clean, hallucination-free drafts. Pro and Agency unlock full Live Google SERP & Real-Time Web Research, including live competitor H2 & word-count gap analysis, People Also Ask questions, and real-time authoritative web citations.",
  },
  {
    q: "How do the Brand Knowledge Vault, Expert Interview, and Claim Verification Audit work across tiers?",
    a: "Every plan—including Free—includes the 60-Second Expert Interview, per-article proof attachments, and the deterministic exact-number Claim Verification Audit. Free includes 2 Brand Knowledge Vault assets/site (Keyword RAG), Starter expands to 10 assets/site with Hybrid Vector RAG, Pro unlocks 30 assets/site plus Vision AI Proof Images (auto-placed once) and Cross-Studio Vault Sync, and Agency scales to 100 assets/site across 15 client domains.",
  },
  {
    q: "How does monthly word capacity work across plans?",
    a: "Every plan writes complete, publication-ready articles with full introductions, structured headings, and proper conclusions — never cut off mid-sentence. Free covers up to 2,400 words/month (2 articles), Starter covers up to 20,000 words/month (10 articles), Pro covers up to 87,500 words/month (25 in-depth articles), and Agency covers up to 337,500 words/month (75 pillar guides).",
  },
  {
    q: "How does Direct 1-Click Social Publishing work across plans?",
    a: "Connect your social accounts once under Studio → Integrations to publish posts, infographics, and vertical videos directly from Studio without a separate scheduler. Free includes 1 connected channel (4 live publishes/mo), Starter includes 3 channels (30 live publishes/mo), Pro unlocks all 8 platforms (Facebook Page, Instagram Business, Threads, LinkedIn, Pinterest, Bluesky, YouTube Shorts, and TikTok) with 150 live publishes/mo and 15 MP4 video uploads/mo (up to 25 MB), and Agency scales to 500 live publishes/mo and 50 MP4 uploads/mo (up to 35 MB) across 15 sites.",
  },
  {
    q: "How are payments and global cards processed?",
    a: "All paid subscriptions are processed securely by Creem, our Merchant of Record, supporting global Visa and Mastercard debit and credit cards, Apple Pay, Google Pay, and automatic tax and VAT invoices.",
  },
  {
    q: "Can I upgrade, cancel, or request a refund?",
    a: "Yes. You can upgrade, switch billing cycles, or cancel anytime in one click from your billing portal, and all paid subscriptions are backed by our transparent 14-day refund policy.",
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
    if (
      authenticated &&
      tier === planTier &&
      (!hasActiveCreemSub ||
        (annual ? "yearly" : "monthly") === snapshot?.billingCycle)
    ) {
      router.push("/studio/usage");
      return;
    }

    setBusyTier(tier);
    setNotice(null);
    const cycle = annual ? "yearly" : "monthly";
    router.push(`/studio/checkout?plan=${tier}&cycle=${cycle}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50/70 dark:from-[#090D16] dark:via-[#0B101B] dark:to-[#090D16]">
      <style>{`
        @keyframes proBorderPulse {
          0%, 100% {
            box-shadow: 0 12px 34px -10px rgba(82, 113, 255, 0.24), 0 0 0 1px rgba(82, 113, 255, 0.55);
          }
          50% {
            box-shadow: 0 16px 42px -8px rgba(82, 113, 255, 0.42), 0 0 0 3px rgba(82, 113, 255, 0.28);
          }
        }
        .pricing-pro-card {
          animation: proBorderPulse 3.2s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .pricing-pro-card {
            animation: none;
          }
        }
      `}</style>

      <div className="mx-auto w-full max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-4 py-1.5 text-xs font-bold text-[#3B5BDB] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#A5B8FF]">
            <Sparkles size={14} />
            Simple, Transparent Pricing · WordPress &amp; Search Console Included Free
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Simple Plans Built for Real{" "}
            <span className="text-[#5271FF]">Content Velocity</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Start free with 2 complete articles every month, 1-click WordPress Gutenberg publishing,
            and live Google Search Console sync. Upgrade anytime for higher monthly word capacity,
            full Search Console insights, automated scheduling, and multi-site scale.
          </p>

          {/* Billing Toggle */}
          <div className="mt-8 inline-flex items-center rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setAnnual(false)}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                !annual
                  ? "bg-slate-900 text-white shadow-sm dark:bg-[#5271FF] dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnual(true)}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                annual
                  ? "bg-slate-900 text-white shadow-sm dark:bg-[#5271FF] dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Annual
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {notice && (
          <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-amber-500/35 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
            {notice}
          </div>
        )}

        {/* 4-Column Pricing Cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PUBLIC_STUDIO_PLANS.map((plan) => {
            const price = annual ? plan.annualMonthlyPriceUsd : plan.monthlyPriceUsd;
            const isPro = Boolean(plan.isPopular);
            const isCurrent = authenticated && plan.tier === planTier;
            const totalWords = plan.limits.articles * plan.limits.articleWordsMax;

            const cardClass = isCurrent
              ? "border-[#5271FF] bg-white shadow-lg ring-2 ring-[#5271FF]/25 dark:border-[#5271FF]/80 dark:bg-[#111827]"
              : isPro
                ? "pricing-pro-card border-[#5271FF] bg-gradient-to-b from-[#5271FF]/[0.06] via-white to-white dark:border-[#5271FF]/80 dark:from-[#5271FF]/[0.16] dark:via-[#111827] dark:to-[#0F1523]"
                : "border-slate-200/90 bg-white shadow-sm hover:border-[#5271FF]/45 hover:shadow-xl dark:border-slate-800 dark:bg-[#111827]/90 dark:hover:border-[#5271FF]/55";

            const ctaClass = isCurrent
              ? "border border-[#5271FF]/40 bg-[#5271FF]/10 text-[#3B5BDB] hover:bg-[#5271FF]/15 dark:text-[#A5B8FF]"
              : isPro
                ? "bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25 hover:bg-[#415ce0]"
                : plan.tier === "agency"
                  ? "bg-slate-900 text-white shadow-sm hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                  : plan.tier === "starter"
                    ? "border border-[#5271FF]/45 bg-[#5271FF]/10 text-[#3B5BDB] hover:bg-[#5271FF] hover:text-white dark:border-[#5271FF]/55 dark:bg-[#5271FF]/15 dark:text-[#A5B8FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
                    : "border border-slate-300 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/90 dark:text-white dark:hover:bg-slate-700";

            return (
              <div
                key={plan.tier}
                className={`group relative flex flex-col justify-between rounded-3xl border p-7 transition-all duration-200 hover:-translate-y-1 ${cardClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {plan.label}
                    </h2>
                    {isCurrent ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">
                        Current Plan
                      </span>
                    ) : (
                      isPro && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                          <Crown size={12} />
                          Most Popular
                        </span>
                      )
                    )}
                  </div>

                  <p className="mt-2.5 min-h-[44px] text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {plan.tagline}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      ${price}
                    </span>
                    <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                      /month
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {plan.tier === "free"
                      ? "Free forever · No credit card required"
                      : annual
                        ? `Billed $${plan.annualTotalUsd}/year · Save 20%`
                        : "Billed monthly · Cancel anytime"}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6 text-sm leading-snug text-slate-700 dark:border-slate-800/90 dark:text-slate-200">
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          {plan.limits.maxSites}
                        </strong>{" "}
                        connected website{plan.limits.maxSites === 1 ? "" : "s"} &amp; Brand Profile
                        {plan.limits.maxSites === 1 ? "" : "s"}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          {plan.limits.articles} articles/mo
                        </strong>{" "}
                        · up to{" "}
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          {totalWords.toLocaleString()} words
                        </strong>{" "}
                        total
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          {plan.features.liveWebSerpResearch
                            ? "Live Google SERP"
                            : "Site & Brief Research"}
                        </strong>{" "}
                        {plan.features.liveWebSerpResearch
                          ? "& Competitor Gap Research"
                          : "(Brand DNA + Sitemap)"}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          WordPress 1-Click
                        </strong>{" "}
                        Gutenberg &amp; Media Upload
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          Google Search Console
                        </strong>{" "}
                        {plan.features.gscFullInsightsUnlocked
                          ? "(Full Insights)"
                          : "(Top 5 Live Queries)"}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          {plan.limits.visuals}
                        </strong>{" "}
                        AI images &amp; custom infographics
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          1-Click Social Publish:
                        </strong>{" "}
                        {plan.limits.directSocialChannelsMax}{" "}
                        channel{plan.limits.directSocialChannelsMax === 1 ? "" : "s"} (
                        {plan.limits.directSocialPublishesPerMonth}/mo)
                        {plan.features.directSocialVideoPublishUnlocked
                          ? ` + ${plan.limits.directSocialVideoUploadsPerMonth} Shorts/TikTok MP4s`
                          : ""}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>
                        <strong className="font-semibold text-slate-900 dark:text-white">
                          {plan.limits.socialChannelsMax}
                        </strong>{" "}
                        Social Studio workspaces ({plan.limits.socialPosts} drafts/mo)
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      {plan.features.editorialPlannerUnlocked ? (
                        <Check size={16} className="mt-0.5 shrink-0 text-[#5271FF] dark:text-[#8BA3FF]" />
                      ) : (
                        <Lock size={15} className="mt-0.5 shrink-0 text-slate-400 dark:text-slate-500" />
                      )}
                      <span
                        className={
                          !plan.features.editorialPlannerUnlocked
                            ? "text-slate-500 line-through decoration-slate-300 dark:text-slate-500 dark:decoration-slate-700"
                            : ""
                        }
                      >
                        Editorial Planner &amp; Email Studio
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      {plan.features.seoAiFixesUnlocked ? (
                        <Check size={16} className="mt-0.5 shrink-0 text-[#5271FF] dark:text-[#8BA3FF]" />
                      ) : (
                        <Lock size={15} className="mt-0.5 shrink-0 text-slate-400 dark:text-slate-500" />
                      )}
                      <span
                        className={
                          !plan.features.seoAiFixesUnlocked
                            ? "text-slate-500 line-through decoration-slate-300 dark:text-slate-500 dark:decoration-slate-700"
                            : ""
                        }
                      >
                        AI 1-Click SEO Fix Patches
                      </span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={busyTier !== null}
                  onClick={() => handleCheckout(plan.tier)}
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold transition disabled:opacity-60 ${ctaClass}`}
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
                  <ArrowRight size={15} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Creem Trust Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
            <ShieldCheck size={16} className="text-emerald-600 dark:text-emerald-400" />
            Secured by Creem (Merchant of Record)
          </span>
          <span>Global Debit &amp; Credit Cards · Apple Pay · Google Pay</span>
          <Link
            href="/refund-policy"
            className="font-medium underline decoration-slate-300 underline-offset-4 hover:text-slate-900 dark:decoration-slate-700 dark:hover:text-white"
          >
            14-Day Refund Policy
          </Link>
          <Link
            href="/features"
            className="font-medium underline decoration-slate-300 underline-offset-4 hover:text-slate-900 dark:decoration-slate-700 dark:hover:text-white"
          >
            Explore All Studio Features
          </Link>
        </div>

        {/* Full Feature Comparison Table */}
        <section className="mt-24">
          <h2 className="text-center text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            Complete Feature &amp; Monthly Quota Comparison
          </h2>
          <div className="mt-8 overflow-x-auto rounded-3xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]/90">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
                  <th className="px-6 py-4">Studio Capability</th>
                  <th className="px-4 py-4">Free ($0)</th>
                  <th className="px-4 py-4">Starter ($9)</th>
                  <th className="px-4 py-4 text-[#3B5BDB] dark:text-[#93A8FF]">
                    Pro ($19) ★
                  </th>
                  <th className="px-4 py-4">Agency ($49)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {COMPARISON_ROWS.map((row) => {
                  const renderVal = (val: string | boolean) => {
                    if (val === false) {
                      return (
                        <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500">
                          <X size={14} />
                          Not included
                        </span>
                      );
                    }
                    if (val === true) {
                      return <Check size={16} className="text-emerald-600 dark:text-emerald-400" />;
                    }
                    return (
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {val}
                      </span>
                    );
                  };
                  return (
                    <tr
                      key={row.label}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/35"
                    >
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                        {row.label}
                      </td>
                      <td className="px-4 py-4">{renderVal(row.free)}</td>
                      <td className="px-4 py-4">{renderVal(row.starter)}</td>
                      <td className="bg-[#5271FF]/[0.04] px-4 py-4 dark:bg-[#5271FF]/[0.08]">
                        {renderVal(row.pro)}
                      </td>
                      <td className="px-4 py-4">{renderVal(row.agency)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto mt-24 max-w-4xl">
          <h2 className="text-center text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            Billing &amp; Plan FAQs
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {PRICING_FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition hover:border-[#5271FF]/35 dark:border-slate-800 dark:bg-[#111827]/90"
              >
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {item.q}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
