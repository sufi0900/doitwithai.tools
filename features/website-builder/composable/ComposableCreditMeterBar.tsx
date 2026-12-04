"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, ShieldCheck, Sparkles, X } from "lucide-react";
import {
  COMPOSABLE_PLAN_POLICIES,
  type ComposablePlanTier,
} from "./ai/credit-policy";

export function ComposableCreditMeterBar({
  planTier,
  creditsUsedThisMonth,
  freeInitialDraftsUsed = 0,
  className = "",
}: {
  planTier: ComposablePlanTier;
  creditsUsedThisMonth: number;
  freeInitialDraftsUsed?: number;
  className?: string;
}) {
  const policy = COMPOSABLE_PLAN_POLICIES[planTier] ?? COMPOSABLE_PLAN_POLICIES.free;
  const remaining = Math.max(0, policy.monthlyCredits - Math.max(0, creditsUsedThisMonth));
  const pct =
    policy.monthlyCredits > 0
      ? Math.min(100, Math.round((remaining / policy.monthlyCredits) * 100))
      : 0;
  const isLow = policy.monthlyCredits > 0 && remaining <= Math.max(5, Math.ceil(policy.monthlyCredits * 0.15));

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-2 text-xs text-slate-800 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-200 ${className}`}
    >
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-md bg-[#3B5BDB]/10 px-2 py-0.5 text-[11px] font-semibold text-[#3B5BDB] dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
          <Sparkles className="h-3 w-3" aria-hidden />
          {policy.label}
        </span>

        {policy.tier === "free" ? (
          <span className="text-slate-600 dark:text-slate-300">
            {freeInitialDraftsUsed < policy.initialDraftFreeAllowance
              ? "1 free AI draft available · Manual edits unlimited"
              : "Manual visual edits & 0-token shortcuts unlimited"}
          </span>
        ) : (
          <div className="flex items-center gap-2">
            <span className="font-semibold tabular-nums">
              {remaining} / {policy.monthlyCredits} AI credits
            </span>
            <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10 sm:block">
              <div
                className={`h-full rounded-full transition-all ${
                  isLow ? "bg-amber-500" : "bg-[#3B5BDB]"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="hidden items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-300 md:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
          Manual edits: $0
        </span>
        {policy.tier !== "pro_plus" ? (
          <Link
            href="/pricing"
            className="rounded-md bg-[#3B5BDB] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#324EC2]"
          >
            Upgrade
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export function ComposableConfirmDebitModal({
  open,
  title = "Confirm AI Credit Usage",
  message,
  creditsRequired,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title?: string;
  message: string;
  creditsRequired: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#14171D] dark:text-slate-100"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" aria-hidden />
            <h3 className="text-base font-bold tracking-tight">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel confirmation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {message}
        </p>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-9 items-center rounded-lg bg-[#3B5BDB] px-4 text-xs font-semibold text-white hover:bg-[#324EC2]"
          >
            Proceed ({creditsRequired} credit{creditsRequired === 1 ? "" : "s"})
          </button>
        </div>
      </div>
    </div>
  );
}
