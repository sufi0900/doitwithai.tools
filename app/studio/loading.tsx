import React from "react";

/**
 * Clean route-transition skeleton for /studio/* navigation.
 * High-contrast directional .studio-shimmer across Light (#F2F5FA) & Dark (#12161F).
 */
export default function StudioLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Studio workspace"
      className="min-h-full bg-[#F2F5FA] px-4 py-6 sm:px-6 dark:bg-[#12161F]"
    >
      <div className="mx-auto w-full max-w-[1360px] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/90 pb-5 dark:border-white/[0.08]">
          <div className="space-y-2.5">
            <div className="h-6 w-56 rounded-lg studio-shimmer" />
            <div className="h-3.5 w-80 max-w-full rounded-md studio-shimmer" />
          </div>
          <div className="flex items-center gap-2.5">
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
              <div className="mt-4 h-7 w-20 rounded-md studio-shimmer" />
              <div className="mt-2.5 h-3 w-32 rounded studio-shimmer" />
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200/85 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_-8px_rgba(15,23,42,0.07)] dark:border-white/[0.08] dark:bg-[#181C26]">
          <div className="h-5 w-48 rounded-md studio-shimmer" />
          <div className="mt-4 space-y-3">
            <div className="h-12 w-full rounded-xl studio-shimmer" />
            <div className="h-12 w-full rounded-xl studio-shimmer" />
            <div className="h-12 w-5/6 rounded-xl studio-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}
