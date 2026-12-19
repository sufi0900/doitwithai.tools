"use client";

import Link from "next/link";
import React from "react";
import { ArrowRight, Crown, Lock, Sparkles } from "lucide-react";
import {
  STUDIO_PLAN_POLICIES,
  type StudioGatedModule,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";

export interface StudioUpgradeCardProps {
  variant?: "full-lock" | "soft-gate" | "exhausted";
  title: string;
  description: string;
  requiredTier?: StudioPlanTier;
  highlights?: string[];
  resetLabel?: string;
  ctaLabel?: string;
  className?: string;
}

export function StudioUpgradeCard({
  variant = "soft-gate",
  title,
  description,
  requiredTier = "pro",
  highlights = [],
  resetLabel,
  ctaLabel,
  className = "",
}: StudioUpgradeCardProps) {
  const tierPolicy = STUDIO_PLAN_POLICIES[requiredTier] ?? STUDIO_PLAN_POLICIES.pro;
  const priceTag =
    tierPolicy.monthlyPriceUsd !== null ? `$${tierPolicy.monthlyPriceUsd}/mo` : "";
  const resolvedCta =
    ctaLabel || `Upgrade to ${tierPolicy.label}${priceTag ? ` (${priceTag})` : ""}`;

  if (variant === "exhausted") {
    return (
      <div
        className={`flex flex-col gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/[0.08] p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-400/30 dark:bg-amber-500/[0.11] ${className}`}
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300">
            <Lock size={17} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white">{title}</p>
              {resetLabel && (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                  {resetLabel}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/studio/usage"
            className="rounded-xl border border-slate-300/80 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            View Usage
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-400"
          >
            <Crown size={13} />
            {resolvedCta}
          </Link>
        </div>
      </div>
    );
  }

  if (variant === "full-lock") {
    return (
      <div
        className={`relative overflow-hidden rounded-3xl border border-amber-500/35 bg-white/95 p-6 shadow-xl sm:p-8 dark:border-amber-400/30 dark:bg-slate-950/95 ${className}`}
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="relative mx-auto max-w-xl text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-300">
            <Lock size={22} />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            <Crown size={12} />
            Unlocked on {tierPolicy.label} &amp; Agency
          </span>
          <h2 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {description}
          </p>

          {highlights.length > 0 && (
            <ul className="mt-5 grid gap-2 text-left sm:grid-cols-2">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
                >
                  <Sparkles size={13} className="mt-0.5 shrink-0 text-amber-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:bg-amber-400"
            >
              {resolvedCta}
              <ArrowRight size={15} />
            </Link>
            <Link
              href="/studio/usage"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Check My Plan &amp; Usage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // soft-gate
  return (
    <div
      className={`rounded-2xl border border-amber-500/35 bg-gradient-to-br from-amber-500/[0.1] via-amber-500/[0.04] to-transparent p-5 dark:border-amber-400/30 ${className}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-300">
            <Lock size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>
        </div>
        <Link
          href="/pricing"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-400"
        >
          <Crown size={13} />
          {resolvedCta}
        </Link>
      </div>
    </div>
  );
}

/**
 * Full-page module gate wrapper for Pro+ locked modules (Editorial Planner & Email Newsletter).
 */
export function StudioModuleGate({
  module,
  title,
  description,
  highlights,
  readOnlyWhenLocked = false,
  readOnlyBannerTitle,
  readOnlyBannerDescription,
  children,
}: {
  module: StudioGatedModule;
  title: string;
  description: string;
  highlights: string[];
  /** When true, keep previously created items visible, readable, and exportable under a soft upgrade banner. */
  readOnlyWhenLocked?: boolean;
  readOnlyBannerTitle?: string;
  readOnlyBannerDescription?: string;
  children: React.ReactNode;
}) {
  const { loading, isModuleLocked } = useStudioQuota();
  const requiredTier: StudioPlanTier =
    module === "prompt_custom_saved" ? "agency" : "pro";

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 py-6">
        <div className="h-24 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/70" />
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/70" />
      </div>
    );
  }

  if (isModuleLocked(module)) {
    if (readOnlyWhenLocked) {
      return (
        <div className="space-y-4">
          <StudioUpgradeCard
            variant="soft-gate"
            requiredTier={requiredTier}
            title={readOnlyBannerTitle || title}
            description={readOnlyBannerDescription || description}
          />
          {children}
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-4xl py-8">
        <StudioUpgradeCard
          variant="full-lock"
          requiredTier={requiredTier}
          title={title}
          description={description}
          highlights={highlights}
        />
      </div>
    );
  }

  return <>{children}</>;
}
