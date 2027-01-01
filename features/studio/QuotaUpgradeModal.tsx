"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Crown, Loader2, Sparkles, X } from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import {
  invalidateStudioQuotaCache,
  useStudioQuota,
} from "@/lib/billing/use-studio-quota";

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
  const { planTier, snapshot } = useStudioQuota();
  const [upgradingTier, setUpgradingTier] = useState<PaidPlanId | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!open) return null;

  const hasActiveCreemSub =
    snapshot?.source === "creem" &&
    planTier !== "free" &&
    ["active", "trialing", "scheduled_cancel"].includes(snapshot?.status ?? "active");

  const handleCheckout = async (tier: PaidPlanId) => {
    if (tier === planTier) return;
    if (!hasActiveCreemSub) {
      const cycle = snapshot?.billingCycle === "yearly" ? "yearly" : "monthly";
      onClose();
      router.push(`/studio/checkout?plan=${tier}&cycle=${cycle}`);
      return;
    }
    setUpgradingTier(tier);
    setNotice(null);
    try {
      const endpoint = "/api/billing/upgrade";
      const res = await authorizedWebsiteFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          planTier: tier,
          billingCycle: snapshot?.billingCycle ?? "monthly",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: string;
        code?: string;
        checkoutUrl?: string;
        error?: string;
      };
      if (data.mode === "external-checkout" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      if (res.ok && data.ok) {
        invalidateStudioQuotaCache();
        onClose();
        router.push(`/studio/usage?upgraded=1&plan=${tier}`);
        return;
      }
      setNotice(data.error || "Unable to switch plans right now. Please try again.");
    } catch {
      setNotice("Network error while updating your plan. Please try again.");
    } finally {
      setUpgradingTier(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quota-upgrade-title"
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-studioBackdropIn motion-reduce:animate-none"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-3xl border border-slate-700 bg-[#0F172A] p-6 text-slate-100 shadow-2xl animate-studioModalIn motion-reduce:animate-none sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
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

        {notice && (
          <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
            {notice}
          </div>
        )}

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
                  30 social posts · 125 Copilot msgs
                </li>
              </ul>
            </div>
            <button
              type="button"
              disabled={upgradingTier !== null || planTier === "starter"}
              onClick={() => void handleCheckout("starter")}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {upgradingTier === "starter" ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span>{planTier === "starter" ? "Current Plan" : "Upgrade to Starter"}</span>
            </button>
          </div>

          {/* Pro $19 */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#5271FF] bg-[#5271FF]/12 p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#9aabff]">
                  Pro
                </span>
                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-xs font-bold text-amber-300">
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
              disabled={upgradingTier !== null || planTier === "pro"}
              onClick={() => void handleCheckout("pro")}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#415de6] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {upgradingTier === "pro" ? <Loader2 size={14} className="animate-spin" /> : <Crown size={14} />}
              <span>{planTier === "pro" ? "Current Plan" : "Upgrade to Pro"}</span>
            </button>
          </div>

          {/* Agency $49 */}
          <div className="flex flex-col justify-between rounded-2xl border border-amber-400/40 bg-amber-500/10 p-5">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Agency
              </span>
              <p className="mt-2 text-2xl font-black text-white">
                $49<span className="text-xs font-medium text-slate-400">/mo</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-200">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-amber-400" />
                  15 websites · 75 articles/mo
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-amber-400" />
                  225 AI visuals · 900 social posts
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="shrink-0 text-amber-400" />
                  Bulk Queue + Custom Saved Prompts
                </li>
              </ul>
            </div>
            <button
              type="button"
              disabled={upgradingTier !== null || planTier === "agency"}
              onClick={() => void handleCheckout("agency")}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-3 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {upgradingTier === "agency" ? <Loader2 size={14} className="animate-spin" /> : <Crown size={14} />}
              <span>{planTier === "agency" ? "Current Plan" : "Upgrade to Agency"}</span>
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4 text-xs text-slate-400">
          <span>Monthly quotas renew automatically every billing cycle.</span>
          <Link
            href="/studio/usage"
            onClick={onClose}
            className="font-bold text-[#9aabff] hover:underline"
          >
            View Full Usage &amp; Plan Details →
          </Link>
        </div>
      </div>
    </div>
  );
}
