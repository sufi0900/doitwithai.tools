import React from "react";

/**
 * Route-matched skeleton for /studio/social (3-step tabs + 5/7 strategist workbench).
 */
export default function StudioSocialLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Social & Video Studio"
      className="min-h-full bg-[#F2F5FA] px-4 py-6 sm:px-6 dark:bg-[#12161F]"
    >
      <div className="mx-auto w-full max-w-[1360px] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/90 pb-5 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl studio-shimmer" />
            <div className="space-y-2">
              <div className="h-6 w-52 rounded-lg studio-shimmer" />
              <div className="h-3.5 w-72 rounded-md studio-shimmer" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-9 w-36 rounded-xl studio-shimmer" />
            <div className="h-9 w-40 rounded-xl studio-shimmer" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 rounded-2xl border border-slate-200/85 bg-white p-1.5 shadow-xs dark:border-white/[0.08] dark:bg-[#181C26]">
            <div className="h-9 w-40 rounded-xl studio-shimmer" />
            <div className="h-9 w-36 rounded-xl studio-shimmer" />
            <div className="h-9 w-40 rounded-xl studio-shimmer" />
          </div>
          <div className="h-4 w-44 rounded studio-shimmer" />
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200/85 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_-8px_rgba(15,23,42,0.07)] lg:col-span-5 dark:border-white/[0.08] dark:bg-[#181C26]">
            <div className="h-5 w-44 rounded studio-shimmer" />
            <div className="h-14 w-full rounded-xl studio-shimmer" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-11 rounded-xl studio-shimmer" />
              <div className="h-11 rounded-xl studio-shimmer" />
            </div>
            <div className="h-24 w-full rounded-xl studio-shimmer" />
            <div className="h-11 w-full rounded-xl studio-shimmer" />
          </div>
          <div className="space-y-4 rounded-2xl border border-slate-200/85 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_22px_-8px_rgba(15,23,42,0.07)] lg:col-span-7 dark:border-white/[0.08] dark:bg-[#181C26]">
            <div className="flex items-center justify-between">
              <div className="h-6 w-36 rounded-full studio-shimmer" />
              <div className="h-9 w-40 rounded-xl studio-shimmer" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="h-32 rounded-xl studio-shimmer" />
              <div className="h-32 rounded-xl studio-shimmer" />
            </div>
            <div className="h-44 w-full rounded-xl studio-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}
