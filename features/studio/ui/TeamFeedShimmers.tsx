"use client";

import React from "react";
import { Loader2 } from "lucide-react";

const BAR = "studio-shimmer rounded-lg";
const CARD =
  "rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_10px_24px_-14px_rgba(15,23,42,0.14)] dark:border-white/[0.08] dark:bg-[#181C26]";

export function TeamFeedShimmer({
  siteName,
  message,
}: {
  siteName?: string;
  message?: string;
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-xs font-medium text-slate-600 shadow-xs dark:border-white/[0.08] dark:bg-[#181C26] dark:text-slate-300">
        <Loader2 size={15} className="shrink-0 animate-spin text-[#3B5BDB] dark:text-[#4F6BFF]" />
        <span>
          {message ||
            `Loading isolated AI Team Feed${siteName ? ` for ${siteName}` : ""}...`}
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* Centered vertical 540px social card skeletons matching Concept B */}
        <div className="xl:col-span-8">
          <div className="mx-auto w-full max-w-[540px] space-y-5">
            {[1, 2].map((idx) => (
              <div key={idx} className={`overflow-hidden ${CARD}`}>
                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-full ${BAR}`} />
                    <div className="space-y-1.5">
                      <div className={`h-3.5 w-32 ${BAR}`} />
                      <div className={`h-3 w-24 ${BAR}`} />
                    </div>
                  </div>
                  <div className={`h-7 w-28 rounded-full ${BAR}`} />
                </div>

                {/* Tall visual poster skeleton */}
                <div className="border-y border-slate-200/80 bg-slate-100/80 px-6 py-8 dark:border-white/[0.06] dark:bg-[#131720]">
                  <div className="flex items-center justify-between">
                    <div className={`h-3 w-28 ${BAR}`} />
                    <div className={`h-5 w-20 rounded-full ${BAR}`} />
                  </div>
                  <div className="my-12 flex flex-col items-center space-y-3">
                    <div className={`h-12 w-32 rounded-xl ${BAR}`} />
                    <div className={`h-3.5 w-36 ${BAR}`} />
                    <div className={`h-5 w-64 ${BAR}`} />
                    <div className={`h-3.5 w-52 ${BAR}`} />
                  </div>
                  <div className={`h-10 w-full rounded-xl ${BAR}`} />
                </div>

                <div className="space-y-2.5 px-4 py-3.5">
                  <div className={`h-3.5 w-full ${BAR}`} />
                  <div className={`h-3.5 w-5/6 ${BAR}`} />
                </div>
                <div className="flex items-center justify-between border-t border-slate-200/80 px-4 py-2.5 dark:border-white/[0.06]">
                  <div className="flex gap-2">
                    <div className={`h-7 w-16 rounded-full ${BAR}`} />
                    <div className={`h-7 w-16 rounded-full ${BAR}`} />
                  </div>
                  <div className={`h-6 w-6 rounded-full ${BAR}`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden space-y-4 xl:col-span-4 xl:block">
          <div className={`space-y-3 p-5 ${CARD}`}>
            <div className={`h-4 w-32 ${BAR}`} />
            <div className="grid grid-cols-3 gap-2">
              <div className={`h-16 rounded-xl ${BAR}`} />
              <div className={`h-16 rounded-xl ${BAR}`} />
              <div className={`h-16 rounded-xl ${BAR}`} />
            </div>
          </div>
          <div className={`space-y-3 p-5 ${CARD}`}>
            <div className={`h-4 w-36 ${BAR}`} />
            {[1, 2, 3, 4, 5].map((r) => (
              <div key={r} className="flex items-center gap-3">
                <div className={`h-8 w-8 rounded-full ${BAR}`} />
                <div className="flex-1 space-y-1.5">
                  <div className={`h-3.5 w-28 ${BAR}`} />
                  <div className={`h-3 w-20 ${BAR}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
