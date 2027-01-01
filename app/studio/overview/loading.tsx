import React from "react";

/**
 * Route-matched skeleton for /studio/overview (Site header + 4 KPIs + Brand DNA tabs).
 */
export default function StudioOverviewLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Overview & Brand DNA"
      className="min-h-full bg-[#F2F5FA] px-4 py-6 sm:px-6 dark:bg-[#12161F]"
    >
      <div className="mx-auto w-full max-w-[1360px] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/90 pb-5 dark:border-white/[0.08]">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl studio-shimmer" />
            <div className="space-y-2">
              <div className="h-6 w-56 rounded-lg studio-shimmer" />
              <div className="h-3.5 w-44 rounded-md studio-shimmer" />
            </div>
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-28 rounded-xl studio-shimmer" />
            <div className="h-9 w-36 rounded-xl studio-shimmer" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_16px_-6px_rgba(15,23,42,0.06)] dark:border-white/[0.08] dark:bg-[#181C26]"
            >
              <div className="h-3.5 w-24 rounded studio-shimmer" />
              <div className="mt-3 h-7 w-20 rounded studio-shimmer" />
              <div className="mt-2 h-3 w-28 rounded studio-shimmer" />
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200/85 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_-8px_rgba(15,23,42,0.07)] dark:border-white/[0.08] dark:bg-[#181C26]">
          <div className="flex flex-wrap gap-2 border-b border-slate-200/80 pb-4 dark:border-white/[0.08]">
            {[0, 1, 2, 3, 4].map((t) => (
              <div key={t} className="h-9 w-28 rounded-xl studio-shimmer" />
            ))}
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="h-44 rounded-xl studio-shimmer" />
            <div className="h-44 rounded-xl studio-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}
