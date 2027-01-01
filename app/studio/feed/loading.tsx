import React from "react";

/**
 * Route-matched skeleton for /studio/feed (Concept B 540px social feed + right team sidebar).
 */
export default function StudioFeedLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading AI Team News Feed"
      className="min-h-full bg-[#F2F5FA] px-4 py-6 sm:px-6 dark:bg-[#12161F]"
    >
      <div className="mx-auto w-full max-w-[1360px] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/90 pb-5 dark:border-white/[0.08]">
          <div className="space-y-2">
            <div className="h-6 w-52 rounded-lg studio-shimmer" />
            <div className="h-3.5 w-80 max-w-full rounded-md studio-shimmer" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-9 w-28 rounded-xl studio-shimmer" />
            <div className="h-9 w-32 rounded-xl studio-shimmer" />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="mx-auto max-w-[540px] overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-[0_2px_4px_rgba(15,23,42,0.05),0_12px_28px_-8px_rgba(15,23,42,0.1)] dark:border-white/[0.09] dark:bg-[#181C26]"
              >
                <div className="flex items-center gap-3 px-4 py-3.5">
                  <div className="h-10 w-10 rounded-full studio-shimmer" />
                  <div className="space-y-2">
                    <div className="h-3.5 w-32 rounded studio-shimmer" />
                    <div className="h-3 w-24 rounded studio-shimmer" />
                  </div>
                </div>
                <div className="mx-3.5 h-60 rounded-2xl studio-shimmer" />
                <div className="space-y-2 px-4 py-4">
                  <div className="h-3.5 w-full rounded studio-shimmer" />
                  <div className="h-3.5 w-4/5 rounded studio-shimmer" />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_-8px_rgba(15,23,42,0.07)] dark:border-white/[0.08] dark:bg-[#181C26]">
              <div className="h-4 w-36 rounded studio-shimmer" />
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="h-16 rounded-xl studio-shimmer" />
                <div className="h-16 rounded-xl studio-shimmer" />
                <div className="h-16 rounded-xl studio-shimmer" />
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/85 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_-8px_rgba(15,23,42,0.07)] dark:border-white/[0.08] dark:bg-[#181C26]">
              <div className="h-4 w-32 rounded studio-shimmer" />
              <div className="mt-4 space-y-3">
                {[0, 1, 2, 3, 4].map((j) => (
                  <div key={j} className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full studio-shimmer" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 w-28 rounded studio-shimmer" />
                      <div className="h-3 w-20 rounded studio-shimmer" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
