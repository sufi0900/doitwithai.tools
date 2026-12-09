import React from "react";

/**
 * Clean route-transition skeleton for /studio/* navigation.
 * Matches matte-charcoal #14171D dark / #F8FAFC light Studio tokens.
 */
export default function StudioLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Studio workspace"
      className="min-h-full bg-[#F8FAFC] px-4 py-6 sm:px-6 dark:bg-[#14171D]"
    >
      <div className="mx-auto w-full max-w-[1320px] space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-5 dark:border-white/[0.08]">
          <div className="space-y-2">
            <div className="h-6 w-56 animate-pulse rounded-md bg-slate-200 dark:bg-white/[0.08]" />
            <div className="h-3.5 w-80 max-w-full animate-pulse rounded-md bg-slate-200/70 dark:bg-white/[0.05]" />
          </div>
          <div className="h-9 w-32 animate-pulse rounded-lg bg-slate-200 dark:bg-white/[0.08]" />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]"
            />
          ))}
        </div>

        <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]" />
      </div>
    </div>
  );
}
