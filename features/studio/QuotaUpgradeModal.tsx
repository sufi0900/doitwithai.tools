"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Crown, Loader2, Sparkles, X } from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";

type PaidPlanId = "starter" | "pro" | "agency";

export default function QuotaUpgradeModal({
  open,
  reason,
  onClose,
}: {
  open: boolean;
  reason: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [upgradingTier, setUpgradingTier] = useState<PaidPlanId | null>(null);

  if (!open) return null;

  const handleCheckout = async (tier: PaidPlanId) => {
    setUpgradingTier(tier);
    try {
      const res = await authorizedWebsiteFetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planTier: tier,
          billingCycle: "monthly",
          returnPath: "/studio/usage",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        mode?: string;
        checkoutUrl?: string;
      };
      if (data.mode === "external-checkout" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      invalidateStudioQuotaCache();
      onClose();
      router.push("/studio/usage");
    } finally {
      setUpgradingTier(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quota-upgrade-title"
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-3xl rounded-3xl border border-slate-700 bg-[#0F172A] p-6 text-slate-100 shadow-2xl sm:p-8">
        <button
          type="button"
          aria-label="Close upgrade modal"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X size={18} />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
          <Crown size={13} />
          Plan Quota Guardrail Reached
        </span>

        <h2
          id="quota-upgrade-title"
          className="mt-3 text-2xl font-extrabold text-white"
        >
          Upgrade Your Studio Plan
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
          {reason}
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {/* Starter $9 */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-700 bg-slate-900/90 p-5">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                Starter
              </span>
              <p className="mt-2 text-2xl font-black text-white">
                $9<span className="text-xs font-medium text-slate-400">/mo</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-200">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                  1 website · 10 articles/mo
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                  30 AI visuals · 3 social channels
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                  30 social posts · 100 Copilot msgs
                </li>
              </ul>
            </div>
            <button
              type="button"
              disabled={upgradingTier !== null}
              onClick={() => void handleCheckout("starter")}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-700"
            >
              {upgradingTier === "starter" ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span>Upgrade to Starter</span>
            </button>
          </div>

          {/* Pro $19 */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#5271FF] bg-[#5271FF]/12 p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#9aabff]">
                  Pro
                </span>
                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  Most Popular
                </span>
              </div>
              <p className="mt-2 text-2xl font-black text-white">
                $19<span className="text-xs font-medium text-slate-400">/mo</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-200">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                  3 websites · 25 articles/mo
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                  75 AI visuals · All 10 social channels
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                  Email Newsletters, Planner &amp; 650+ Prompts
                </li>
              </ul>
            </div>
            <button
              type="button"
              disabled={upgradingTier !== null}
              onClick={() => void handleCheckout("pro")}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-3 py-2.5 text-xs font-extrabold text-white shadow transition hover:bg-[#4361EE]"
            >
              {upgradingTier === "pro" ? <Loader2 size={14} className="animate-spin" /> : <Crown size={14} />}
              <span>Upgrade to Pro</span>
            </button>
          </div>

          {/* Agency $49 */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-700 bg-slate-900/90 p-5">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-purple-300">
                Agency
              </span>
              <p className="mt-2 text-2xl font-black text-white">
                $49<span className="text-xs font-medium text-slate-400">/mo</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-200">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                  15 websites · 75 articles/mo
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                  225 AI visuals · 900 social posts
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                  Priority paid AI lane &amp; full Studio suite
                </li>
              </ul>
            </div>
            <button
              type="button"
              disabled={upgradingTier !== null}
              onClick={() => void handleCheckout("agency")}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-3 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300"
            >
              {upgradingTier === "agency" ? <Loader2 size={14} className="animate-spin" /> : <Crown size={14} />}
              <span>Upgrade to Agency</span>
            </button>
          </div>
        </div>

        <div className="mt-5 text-center text-xs text-slate-400">
          <Link href="/studio/usage" onClick={onClose} className="underline hover:text-white">
            View live monthly usage &amp; compare all plans →
          </Link>
        </div>
      </div>
    </div>
  );
}
