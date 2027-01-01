import React from "react";

/**
 * Route-matched skeleton for /studio/planner (Buffer-style 7-column calendar skeleton).
 */
export default function StudioPlannerLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Editorial Planner"
      className="min-h-full bg-[#F2F5FA] px-4 py-6 sm:px-6 dark:bg-[#12161F]"
    >
      <div className="mx-auto w-full max-w-[1360px] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/90 pb-5 dark:border-white/[0.08]">
          <div className="space-y-2">
            <div className="h-6 w-52 rounded-lg studio-shimmer" />
            <div className="h-3.5 w-80 max-w-full rounded-md studio-shimmer" />
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-28 rounded-xl studio-shimmer" />
            <div className="h-9 w-36 rounded-xl studio-shimmer" />
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_-8px_rgba(15,23,42,0.07)] dark:border-white/[0.08] dark:bg-[#181C26]">
          <div className="mb-4 flex items-center justify-between">
            <div className="h-6 w-40 rounded-lg studio-shimmer" />
            <div className="flex gap-2">
              <div className="h-8 w-20 rounded-lg studio-shimmer" />
              <div className="h-8 w-20 rounded-lg studio-shimmer" />
            </div>
          </div>
          <div className="grid grid-cols-7 gap-2.5">
            {Array.from({ length: 28 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl studio-shimmer" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
