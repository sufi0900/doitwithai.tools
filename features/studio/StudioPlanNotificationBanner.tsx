"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Gift, ShieldAlert, Sparkles, X } from "lucide-react";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";

const PLAN_LABELS: Record<string, string> = {
  free: "Free",
  starter: "Starter",
  pro: "Pro",
  agency: "Agency",
  unlimited: "Unlimited",
};

export default function StudioPlanNotificationBanner() {
  const { unreadNotifications, dismissNotification } = useStudioQuota();
  const [dismissingId, setDismissingId] = useState<string | null>(null);

  if (!unreadNotifications || unreadNotifications.length === 0) return null;

  const latest = unreadNotifications[0];
  const isRevoked = latest.type === "plan_revoked";
  const isBonus = latest.type === "bonus_credits_granted" || latest.type === "quota_reset";

  const fromLabel = latest.fromPlan ? PLAN_LABELS[latest.fromPlan] || latest.fromPlan : null;
  const toLabel = latest.toPlan ? PLAN_LABELS[latest.toPlan] || latest.toPlan : null;

  const handleDismiss = async () => {
    setDismissingId(latest.id);
    await dismissNotification(latest.id);
    setDismissingId(null);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mb-5 rounded-2xl border p-4 shadow-sm transition-all ${
        isRevoked
          ? "border-amber-300/80 bg-amber-50/90 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/35 dark:text-amber-100"
          : isBonus
            ? "border-[#5271FF]/35 bg-indigo-50/90 text-slate-900 dark:border-[#5271FF]/40 dark:bg-indigo-950/35 dark:text-slate-100"
            : "border-emerald-300/80 bg-gradient-to-r from-emerald-50 via-teal-50/80 to-indigo-50/60 text-slate-900 dark:border-emerald-500/35 dark:from-emerald-950/45 dark:via-teal-950/35 dark:to-indigo-950/30 dark:text-slate-100"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isRevoked
                ? "bg-amber-200/80 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                : isBonus
                  ? "bg-[#5271FF]/15 text-[#5271FF] dark:bg-[#5271FF]/25 dark:text-indigo-300"
                  : "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
            }`}
          >
            {isRevoked ? (
              <ShieldAlert className="h-5 w-5" />
            ) : isBonus ? (
              <Gift className="h-5 w-5" />
            ) : (
              <Sparkles className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold leading-snug">{latest.title}</p>
              {fromLabel && toLabel && fromLabel !== toLabel && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200/80 dark:bg-slate-900/70 dark:text-slate-200 dark:ring-slate-700">
                  {fromLabel} <ArrowRight className="h-3 w-3 opacity-70" /> {toLabel}
                </span>
              )}
              {unreadNotifications.length > 1 && (
                <span className="rounded-full bg-slate-900/10 px-2 py-0.5 text-[10px] font-semibold dark:bg-white/10">
                  +{unreadNotifications.length - 1} more
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed opacity-85">{latest.message}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
          <Link
            href="/studio/usage"
            onClick={() => {
              void dismissNotification(latest.id);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              isRevoked
                ? "bg-amber-900 text-white hover:bg-amber-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                : "bg-[#5271FF] text-white hover:bg-[#4361EE]"
            }`}
          >
            View Plan &amp; Credits
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleDismiss}
            disabled={dismissingId === latest.id}
            aria-label="Dismiss plan notification"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 transition hover:bg-black/5 hover:text-slate-800 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
