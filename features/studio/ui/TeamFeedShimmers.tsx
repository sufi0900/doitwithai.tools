"use client";

import React from "react";
import { Loader2 } from "lucide-react";

const BAR = "animate-pulse rounded-lg bg-slate-200/80 dark:bg-white/[0.06]";

export function TeamFeedShimmer({
  siteName,
  message,
}: {
  siteName?: string;
  message?: string;
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300">
        <Loader2 size={15} className="shrink-0 animate-spin text-[#3B5BDB] dark:text-[#4F6BFF]" />
        <span>
          {message ||
            `Loading isolated AI Team Feed${siteName ? ` for ${siteName}` : ""}...`}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-xl ${BAR}`} />
                  <div className="space-y-1.5">
                    <div className={`h-3.5 w-36 ${BAR}`} />
                    <div className={`h-3 w-24 ${BAR}`} />
                  </div>
                </div>
                <div className={`h-5 w-24 rounded-full ${BAR}`} />
              </div>
              <div className="space-y-2">
                <div className={`h-3.5 w-full ${BAR}`} />
                <div className={`h-3.5 w-11/12 ${BAR}`} />
              </div>
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-[#14171D]">
                <div className={`h-4 w-3/4 ${BAR}`} />
                <div className={`mt-2.5 h-3 w-1/2 ${BAR}`} />
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="flex gap-2">
                  <div className={`h-7 w-16 rounded-lg ${BAR}`} />
                  <div className={`h-7 w-16 rounded-lg ${BAR}`} />
                </div>
                <div className={`h-8 w-36 rounded-lg ${BAR}`} />
              </div>
            </div>
          ))}
        </div>

        <div className="hidden space-y-4 xl:col-span-4 xl:block">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
            <div className={`h-4 w-32 ${BAR}`} />
            <div className="grid grid-cols-3 gap-2">
              <div className={`h-14 rounded-xl ${BAR}`} />
              <div className={`h-14 rounded-xl ${BAR}`} />
              <div className={`h-14 rounded-xl ${BAR}`} />
            </div>
          </div>
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
            <div className={`h-4 w-36 ${BAR}`} />
            {[1, 2, 3, 4, 5].map((r) => (
              <div key={r} className="flex items-center gap-3">
                <div className={`h-8 w-8 rounded-lg ${BAR}`} />
                <div className="flex-1 space-y-1">
                  <div className={`h-3 w-28 ${BAR}`} />
                  <div className={`h-2.5 w-20 ${BAR}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
