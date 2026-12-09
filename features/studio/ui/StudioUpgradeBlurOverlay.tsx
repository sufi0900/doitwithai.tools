"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Crown, Lock } from "lucide-react";

export interface StudioUpgradeBlurOverlayProps {
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
  badgeText?: string;
  lockedCount?: number;
  /** Placeholder preview content rendered behind the soft blur (never real secret data) */
  children?: React.ReactNode;
  onUpgradeClick?: () => void;
  className?: string;
}

/**
 * High-craft Soft-Blur + Warm Amber/Gold (#F59E0B) Upgrade Card matching
 * matte-charcoal (#14171D / #181C24) and crisp editorial light (#FFFFFF) Studio tokens.
 * Pair exclusively with server-redacted placeholder rows so locked data is never leaked in DevTools.
 */
export function StudioUpgradeBlurOverlay({
  title,
  description,
  ctaLabel = "Upgrade to Pro Creator",
  ctaHref = "/pricing",
  badgeText = "Pro Feature",
  lockedCount,
  children,
  onUpgradeClick,
  className = "",
}: StudioUpgradeBlurOverlayProps) {
  return (
    <div
      data-testid="studio-upgrade-blur-overlay"
      className={`relative overflow-hidden rounded-xl border border-amber-500/35 bg-white dark:border-amber-400/25 dark:bg-[#181C24] ${className}`}
    >
      {/* Blurred non-interactive placeholder backdrop */}
      {children ? (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none opacity-45 blur-[5px]"
        >
          {children}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none space-y-2.5 p-5 opacity-40 blur-[4px]"
        >
          <div className="h-4 w-3/5 rounded bg-slate-200 dark:bg-white/10" />
          <div className="h-3 w-4/5 rounded bg-slate-200/80 dark:bg-white/[0.07]" />
          <div className="h-3 w-2/3 rounded bg-slate-200/80 dark:bg-white/[0.07]" />
          <div className="h-14 w-full rounded-lg bg-slate-100 dark:bg-white/[0.05]" />
        </div>
      )}

      {/* Centered warm Amber/Gold upgrade card */}
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-white/55 via-white/80 to-white/95 p-4 dark:from-[#14171D]/55 dark:via-[#14171D]/80 dark:to-[#14171D]/95">
        <div className="w-full max-w-md rounded-xl border border-amber-500/45 bg-white p-5 text-center shadow-lg shadow-amber-500/10 dark:border-amber-400/35 dark:bg-[#181C24]">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
            <Crown size={12} aria-hidden="true" />
            <span>{badgeText}</span>
            {typeof lockedCount === "number" && lockedCount > 0 && (
              <span className="tabular-nums">· +{lockedCount} locked</span>
            )}
          </div>

          <h3 className="mt-3 text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {description}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {onUpgradeClick ? (
              <button
                type="button"
                onClick={onUpgradeClick}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                <Lock size={12} aria-hidden="true" />
                <span>{ctaLabel}</span>
                <ArrowRight size={13} aria-hidden="true" />
              </button>
            ) : (
              <Link
                href={ctaHref}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                <Lock size={12} aria-hidden="true" />
                <span>{ctaLabel}</span>
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
