"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Crown,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import {
  STUDIO_PLAN_POLICIES,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import {
  invalidateStudioQuotaCache,
  useStudioQuota,
} from "@/lib/billing/use-studio-quota";
import CreemInlineCheckoutFrame, {
  type CreemInlineCompletedDetail,
} from "./CreemInlineCheckoutFrame";

type PaidPlanTier = "starter" | "pro" | "agency";

const PAID_TIERS: PaidPlanTier[] = ["starter", "pro", "agency"];

const PLAN_HIGHLIGHTS: Record<PaidPlanTier, string[]> = {
  starter: [
    "1 connected website (1,000 sitemap URLs)",
    "10 full SEO articles / mo · Up to 20,000 words total",
    "Brand DNA & sitemap-grounded writing + 30 AI visuals",
    "Full Search Console insights & 1-click WordPress",
  ],
  pro: [
    "3 connected websites (2,500 sitemap URLs)",
    "25 full SEO articles / mo · Up to 87,500 words total",
    "Live Google SERP, real-time citations & competitor gap research",
    "75 AI visuals · All 10 social channels · Planner & Newsletter",
  ],
  agency: [
    "15 connected websites (Unlimited sitemap URLs)",
    "75 pillar articles / mo · Up to 337,500 words total",
    "Live Google SERP & real-time competitor gap research at scale",
    "225 AI visuals · 900 social posts · Bulk Queue & Custom Prompts",
  ],
};

const CHECKOUT_FAQS = [
  {
    q: "When will I be charged?",
    a: "Your first charge is processed today upon confirmation, and your Studio plan unlocks immediately. Renewals occur automatically at the start of each billing cycle.",
  },
  {
    q: "Can I switch plans or cancel anytime?",
    a: "Yes. You can upgrade or downgrade in-place from Studio Usage & Billing, or cancel in one click via the Creem billing portal with no lock-in.",
  },
  {
    q: "How do monthly article and visual credits reset?",
    a: "All monthly quotas reset automatically on your billing cycle anniversary date. Your existing sites, articles, and SEO audits always remain safely stored.",
  },
  {
    q: "What payment methods and invoices are supported?",
    a: "We accept Visa, Mastercard, Apple Pay, and Google Pay through Creem (our Merchant of Record). Automatic tax/VAT receipts and downloadable invoices are emailed after every payment.",
  },
];

function normalizePaidTier(raw: string | null | undefined): PaidPlanTier {
  const clean = (raw || "").trim().toLowerCase();
  if (clean === "starter" || clean === "pro" || clean === "agency") {
    return clean;
  }
  return "pro";
}

export default function StudioCheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resolvedTheme } = useTheme();
  const account = useWorkspace();
  const {
    authenticated,
    loading: quotaLoading,
    planTier: currentPlanTier,
    snapshot,
    refresh: refreshQuota,
  } = useStudioQuota();

  const initialTier = normalizePaidTier(searchParams?.get("plan"));
  const initialCycle: "monthly" | "yearly" =
    searchParams?.get("cycle") === "yearly" ? "yearly" : "monthly";

  const [selectedTier, setSelectedTier] = useState<PaidPlanTier>(initialTier);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(initialCycle);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [checkoutId, setCheckoutId] = useState<string | null>(null);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [sessionErrorCode, setSessionErrorCode] = useState<string | null>(null);
  const [switchingInPlace, setSwitchingInPlace] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  const sessionCacheRef = useRef<Map<string, { url: string; id: string | null }>>(new Map());
  const requestSeqRef = useRef(0);

  const embedTheme: "light" | "dark" = resolvedTheme === "dark" ? "dark" : "light";

  const hasActiveCreemSub =
    authenticated &&
    snapshot?.source === "creem" &&
    currentPlanTier !== "free" &&
    ["active", "trialing", "scheduled_cancel"].includes(snapshot?.status ?? "active");

  const isUnlimitedAdmin =
    authenticated &&
    snapshot?.source === "admin_override" &&
    currentPlanTier === "unlimited";

  const isAlreadyOnSelected =
    hasActiveCreemSub &&
    currentPlanTier === selectedTier &&
    (snapshot?.billingCycle ?? "monthly") === billingCycle;

  const selectedPolicy = STUDIO_PLAN_POLICIES[selectedTier];
  const displayPrice =
    billingCycle === "yearly"
      ? selectedPolicy.annualMonthlyPriceUsd ?? selectedPolicy.monthlyPriceUsd ?? 0
      : selectedPolicy.monthlyPriceUsd ?? 0;

  const loadCheckoutSession = useCallback(
    async (tier: PaidPlanTier, cycle: "monthly" | "yearly", force = false) => {
      if (quotaLoading || isUnlimitedAdmin || hasActiveCreemSub) return;

      const cacheKey = `${tier}:${cycle}`;
      if (!force) {
        const cached = sessionCacheRef.current.get(cacheKey);
        if (cached) {
          setCheckoutUrl(cached.url);
          setCheckoutId(cached.id);
          setSessionError(null);
          setSessionErrorCode(null);
          return;
        }
      }

      const seq = ++requestSeqRef.current;
      setSessionLoading(true);
      setSessionError(null);
      setSessionErrorCode(null);

      try {
        const res = await authorizedWebsiteFetch("/api/billing/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ planTier: tier, billingCycle: cycle }),
        });

        if (seq !== requestSeqRef.current) return;

        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          checkoutUrl?: string;
          checkoutId?: string | null;
          code?: string;
          error?: string;
        };

        if (res.ok && data.ok && data.checkoutUrl) {
          sessionCacheRef.current.set(cacheKey, {
            url: data.checkoutUrl,
            id: data.checkoutId ?? null,
          });
          setCheckoutUrl(data.checkoutUrl);
          setCheckoutId(data.checkoutId ?? null);
          setSessionError(null);
          setSessionErrorCode(null);
        } else {
          setCheckoutUrl(null);
          setCheckoutId(null);
          setSessionErrorCode(data.code || null);
          setSessionError(
            data.error || "Could not initialize secure checkout right now. Please try again.",
          );
        }
      } catch {
        if (seq !== requestSeqRef.current) return;
        setCheckoutUrl(null);
        setCheckoutId(null);
        setSessionError("Network error while preparing checkout. Please try again.");
      } finally {
        if (seq === requestSeqRef.current) {
          setSessionLoading(false);
        }
      }
    },
    [hasActiveCreemSub, isUnlimitedAdmin, quotaLoading],
  );

  useEffect(() => {
    void loadCheckoutSession(selectedTier, billingCycle);
  }, [selectedTier, billingCycle, loadCheckoutSession]);

  const handleSelectPlan = (tier: PaidPlanTier) => {
    setSelectedTier(tier);
    const params = new URLSearchParams(window.location.search);
    params.set("plan", tier);
    params.set("cycle", billingCycle);
    window.history.replaceState(null, "", `/studio/checkout?${params.toString()}`);
  };

  const handleCycleChange = (cycle: "monthly" | "yearly") => {
    setBillingCycle(cycle);
    const params = new URLSearchParams(window.location.search);
    params.set("plan", selectedTier);
    params.set("cycle", cycle);
    window.history.replaceState(null, "", `/studio/checkout?${params.toString()}`);
  };

  const handleInPlaceSwitch = async () => {
    setSwitchingInPlace(true);
    setSessionError(null);
    try {
      const res = await authorizedWebsiteFetch("/api/billing/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          planTier: selectedTier,
          billingCycle,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setSessionError(data.error || "Could not switch your subscription right now.");
        return;
      }
      invalidateStudioQuotaCache();
      await refreshQuota();
      router.push(`/studio/usage?upgraded=1&plan=${selectedTier}`);
    } catch {
      setSessionError("Network error while switching plans. Please try again.");
    } finally {
      setSwitchingInPlace(false);
    }
  };

  const handleCheckoutComplete = useCallback(
    async (detail: CreemInlineCompletedDetail) => {
      setUnlocking(true);
      const resolvedCheckoutId = detail.checkoutId || checkoutId;
      if (resolvedCheckoutId) {
        try {
          await authorizedWebsiteFetch("/api/billing/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ checkoutId: resolvedCheckoutId }),
          });
        } catch {
          // Webhook and /studio/usage retry will also finalize activation
        }
      }
      invalidateStudioQuotaCache();
      await refreshQuota();
      router.push(`/studio/usage?checkout=success&plan=${selectedTier}`);
    },
    [checkoutId, refreshQuota, router, selectedTier],
  );

  const userEmail = account?.user?.email || null;
  const currentPlanLabel =
    STUDIO_PLAN_POLICIES[currentPlanTier as StudioPlanTier]?.label || "Free";

  const yearlyUnavailable = useMemo(
    () =>
      billingCycle === "yearly" &&
      Boolean(sessionError && sessionError.toLowerCase().includes("annual billing")),
    [billingCycle, sessionError],
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      {/* Compact Checkout Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <Link
            href="/studio/usage"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF]/40 hover:text-[#5271FF] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-[#9aabff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Usage &amp; Billing
          </Link>
          {userEmail && (
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 sm:inline-flex dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {userEmail} · Current: <strong className="font-bold">{currentPlanLabel}</strong>
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Lock className="h-3.5 w-3.5 text-emerald-500" />
          Secure Checkout
        </span>
      </div>

      {/* Main Split Grid: Left Plan & Trust Column + Right Embedded Creem Form */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN (Frase-style plan selector, highlights, trust bar & FAQs) */}
        <div className="space-y-6 lg:col-span-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold text-[#5271FF] dark:text-[#9aabff]">
              <Sparkles className="h-3.5 w-3.5" />
              Do It With AI Studio
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Upgrade your Studio workspace
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              Your connected websites, saved articles, and SEO history stay right where you left them.
            </p>
          </div>

          {/* Monthly / Yearly Toggle */}
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => handleCycleChange("monthly")}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                billingCycle === "monthly"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => handleCycleChange("yearly")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                billingCycle === "yearly"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Yearly
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400">
                Save ~20%
              </span>
            </button>
          </div>

          {/* Plan Selector Cards */}
          <div className="grid gap-3.5 sm:grid-cols-3">
            {PAID_TIERS.map((tier) => {
              const policy = STUDIO_PLAN_POLICIES[tier];
              const isSelected = selectedTier === tier;
              const price =
                billingCycle === "yearly"
                  ? policy.annualMonthlyPriceUsd ?? policy.monthlyPriceUsd ?? 0
                  : policy.monthlyPriceUsd ?? 0;

              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => handleSelectPlan(tier)}
                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-[#5271FF] bg-[#5271FF]/[0.07] ring-2 ring-[#5271FF]/25 dark:bg-[#5271FF]/15"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0D1526] dark:hover:border-slate-700"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {policy.label}
                      </span>
                      {policy.isPopular && (
                        <span className="rounded-full bg-[#5271FF] px-2 py-0.5 text-[10px] font-bold text-white">
                          Popular
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">
                        ${price}
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        /mo
                      </span>
                    </div>
                    {billingCycle === "yearly" && policy.annualTotalUsd && (
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        ${policy.annualTotalUsd} billed yearly
                      </p>
                    )}

                    <ul className="mt-3 space-y-1.5 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                      {PLAN_HIGHLIGHTS[tier].slice(0, 3).map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`mt-4 w-full rounded-xl py-2 text-center text-xs font-bold transition ${
                      isSelected
                        ? "bg-[#5271FF] text-white"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {isSelected ? `Selected · ${policy.label}` : `Choose ${policy.label}`}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Plan Full Feature Summary */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1526]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Included in {selectedPolicy.label} Plan
              </h2>
              <span className="text-xs font-bold text-[#5271FF] dark:text-[#9aabff]">
                ${displayPrice}/mo {billingCycle === "yearly" ? "· billed annually" : ""}
              </span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {PLAN_HIGHLIGHTS[selectedTier].map((feature) => (
                <div
                  key={feature}
                  className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Trust Bar */}
          <div className="grid gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-3.5 text-xs text-slate-700 sm:grid-cols-3 dark:text-slate-200">
            <div className="flex items-center gap-2 font-semibold">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-500" />
              Instant Studio unlock
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
              Cancel anytime · 14-day refund
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <Lock className="h-4 w-4 shrink-0 text-emerald-500" />
              VAT &amp; invoices by Creem
            </div>
          </div>

          {/* Collapsible Billing FAQs */}
          <div className="space-y-2">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Frequently asked questions
            </h2>
            <div className="divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0D1526]">
              {CHECKOUT_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-xs font-bold text-slate-800 transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800/40"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? "rotate-180 text-[#5271FF]" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (Sticky Order Card + Embedded Creem Checkout) */}
        <div className="lg:sticky lg:top-6 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-lg shadow-slate-900/5 dark:border-slate-800 dark:bg-[#0D1526] dark:shadow-black/30">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3.5 dark:border-slate-800">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Order Summary
                </p>
                <p className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
                  {selectedPolicy.label} Plan{" "}
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    ({billingCycle === "yearly" ? "Annual" : "Monthly"})
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xl font-black text-slate-900 dark:text-white">
                  ${displayPrice}
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    /mo
                  </span>
                </p>
              </div>
            </div>

            {unlocking ? (
              <div className="flex min-h-[380px] flex-col items-center justify-center gap-3 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
                <p className="text-base font-extrabold text-slate-900 dark:text-white">
                  Payment confirmed!
                </p>
                <p className="max-w-xs text-xs text-slate-600 dark:text-slate-300">
                  Unlocking your {selectedPolicy.label} Plan limits and taking you to Studio…
                </p>
              </div>
            ) : isUnlimitedAdmin ? (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
                <Crown className="mx-auto h-7 w-7 text-emerald-500" />
                <p className="mt-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  Unlimited Admin Access Active
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Your account already has unrestricted access to every Studio module.
                </p>
                <Link
                  href="/studio/usage"
                  className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white hover:bg-[#4361EE]"
                >
                  Return to Studio Usage
                </Link>
              </div>
            ) : hasActiveCreemSub ? (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-900/70">
                <div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {isAlreadyOnSelected
                      ? `You're already on ${selectedPolicy.label} (${billingCycle})`
                      : `Switch directly to ${selectedPolicy.label} Plan`}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {isAlreadyOnSelected
                      ? "Your active Creem subscription already covers this plan. Open Manage Billing to view invoices or cancel."
                      : "You already have an active Creem subscription. Switching updates your existing subscription in-place with automatic proration — no duplicate charges."}
                  </p>
                </div>

                {sessionError && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
                    {sessionError}
                  </p>
                )}

                {isAlreadyOnSelected ? (
                  <Link
                    href="/studio/usage"
                    className="flex w-full items-center justify-center rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#4361EE]"
                  >
                    Manage Subscription &amp; Invoices
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={switchingInPlace}
                    onClick={() => void handleInPlaceSwitch()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#4361EE] disabled:opacity-60"
                  >
                    {switchingInPlace && <Loader2 className="h-4 w-4 animate-spin" />}
                    Confirm Switch to {selectedPolicy.label} (${displayPrice}/mo)
                  </button>
                )}
              </div>
            ) : sessionLoading && !checkoutUrl ? (
              <div className="flex min-h-[540px] flex-col items-center justify-center gap-3 text-center">
                <Loader2 className="h-6 w-6 animate-spin text-[#5271FF]" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Preparing your secure {selectedPolicy.label} checkout…
                </p>
              </div>
            ) : sessionError ? (
              <div className="space-y-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-5 text-center">
                <p className="text-xs font-semibold text-amber-800 dark:text-amber-200">
                  {sessionError}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {yearlyUnavailable ? (
                    <button
                      type="button"
                      onClick={() => handleCycleChange("monthly")}
                      className="rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white hover:bg-[#4361EE]"
                    >
                      Switch to Monthly (${selectedPolicy.monthlyPriceUsd}/mo)
                    </button>
                  ) : sessionErrorCode === "ACTIVE_SUBSCRIPTION_EXISTS" ||
                    sessionErrorCode === "ALREADY_ON_PLAN" ? (
                    <Link
                      href="/studio/usage"
                      className="rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white hover:bg-[#4361EE]"
                    >
                      Go to Studio Usage &amp; Billing
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void loadCheckoutSession(selectedTier, billingCycle, true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white hover:bg-[#4361EE]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Retry Checkout
                    </button>
                  )}
                </div>
              </div>
            ) : checkoutUrl ? (
              <CreemInlineCheckoutFrame
                checkoutUrl={checkoutUrl}
                theme={embedTheme}
                onComplete={handleCheckoutComplete}
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
