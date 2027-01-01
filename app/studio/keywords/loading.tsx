import React from "react";

/**
 * Route-matched skeleton for /studio/keywords (Ahrefs/SEMrush-style table skeleton).
 */
export default function StudioKeywordsLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Keyword Research"
      className="min-h-full bg-[#F2F5FA] px-4 py-6 sm:px-6 dark:bg-[#12161F]"
    >
      <div className="mx-auto w-full max-w-[1360px] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/90 pb-5 dark:border-white/[0.08]">
          <div className="space-y-2">
            <div className="h-6 w-52 rounded-lg studio-shimmer" />
            <div className="h-3.5 w-96 max-w-full rounded-md studio-shimmer" />
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-36 rounded-xl studio-shimmer" />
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
              <div className="mt-3 h-7 w-16 rounded studio-shimmer" />
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_-8px_rgba(15,23,42,0.07)] dark:border-white/[0.08] dark:bg-[#181C26]">
          <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08]">
            <div className="h-9 w-72 rounded-xl studio-shimmer" />
            <div className="flex gap-2">
              <div className="h-9 w-24 rounded-xl studio-shimmer" />
              <div className="h-9 w-24 rounded-xl studio-shimmer" />
            </div>
          </div>
          <div className="divide-y divide-slate-100 p-4 dark:divide-white/[0.06]">
            {[0, 1, 2, 3, 4, 5, 6].map((r) => (
              <div key={r} className="flex items-center justify-between gap-4 py-3.5">
                <div className="h-4 w-72 rounded studio-shimmer" />
                <div className="hidden h-5 w-24 rounded-full sm:block studio-shimmer" />
                <div className="hidden h-5 w-16 rounded-full md:block studio-shimmer" />
                <div className="h-8 w-28 rounded-lg studio-shimmer" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
