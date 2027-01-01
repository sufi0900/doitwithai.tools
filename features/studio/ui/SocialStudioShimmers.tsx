"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

function useRotatingStep(steps: string[], intervalMs = 2400): number {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    setIdx(0);
    if (steps.length <= 1) return;
    const t = setInterval(() => {
      setIdx((prev) => (prev + 1) % steps.length);
    }, intervalMs);
    return () => clearInterval(t);
  }, [steps, intervalMs]);
  return idx;
}

function ShimmerStageHeader({
  title,
  steps,
}: {
  title: string;
  steps: string[];
}) {
  const idx = useRotatingStep(steps, 2200);
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/[0.06] px-4 py-3 dark:border-[#5271FF]/30 dark:bg-[#5271FF]/10">
      <div className="flex items-center gap-2.5">
        <Loader2 size={16} className="shrink-0 animate-spin text-[#5271FF] dark:text-[#9aabff]" />
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {steps[idx] || steps[0]}
          </p>
        </div>
      </div>
      <span className="inline-flex items-center gap-1 rounded-full border border-[#5271FF]/25 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-[#5271FF] dark:bg-slate-950/60 dark:text-[#9aabff]">
        <Sparkles size={11} />
        Step {idx + 1} / {steps.length}
      </span>
    </div>
  );
}

const BAR =
  "animate-pulse rounded-lg bg-slate-200/80 dark:bg-slate-800/80";

/** Tab 1: Brand DNA Audit right-column shimmer skeleton */
export function SocialAuditShimmer({
  brandName,
  platformName,
  mode = "audit",
}: {
  brandName: string;
  platformName: string;
  mode?: "audit" | "load";
}) {
  const steps =
    mode === "audit"
      ? [
          `Reading ${brandName}'s website Brand DNA & niche context...`,
          `Applying 2027 ${platformName} algorithm & formatting rules...`,
          `Scoring profile readiness, pillars & reach blockers...`,
        ]
      : [`Loading saved ${platformName} strategy for ${brandName}...`];

  return (
    <div className="space-y-5">
      <ShimmerStageHeader
        title={
          mode === "audit"
            ? `Building ${platformName} Brand DNA for ${brandName}`
            : `Switching to ${brandName} (${platformName})`
        }
        steps={steps}
      />

      <div className="flex items-center justify-between">
        <div className={`h-8 w-44 rounded-full ${BAR}`} />
        <div className={`h-9 w-40 rounded-xl ${BAR}`} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-950/50">
          <div className={`h-3.5 w-32 ${BAR}`} />
          <div className={`mt-3 h-4 w-full ${BAR}`} />
          <div className={`mt-2 h-4 w-4/5 ${BAR}`} />
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-950/50">
          <div className={`h-3.5 w-28 ${BAR}`} />
          <div className={`mt-3 h-3.5 w-full ${BAR}`} />
          <div className={`mt-2 h-3.5 w-11/12 ${BAR}`} />
          <div className={`mt-2 h-3.5 w-2/3 ${BAR}`} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-950/50">
        <div className={`h-3.5 w-48 ${BAR}`} />
        <div className="mt-3 flex flex-wrap gap-2">
          <div className={`h-7 w-36 rounded-full ${BAR}`} />
          <div className={`h-7 w-44 rounded-full ${BAR}`} />
          <div className={`h-7 w-32 rounded-full ${BAR}`} />
        </div>
        <div className={`mt-3 h-3.5 w-3/4 ${BAR}`} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-950/50">
          <div className={`h-3.5 w-36 ${BAR}`} />
          <div className={`h-3.5 w-full ${BAR}`} />
          <div className={`h-3.5 w-5/6 ${BAR}`} />
          <div className={`h-3.5 w-4/5 ${BAR}`} />
        </div>
        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-950/50">
          <div className={`h-3.5 w-36 ${BAR}`} />
          <div className={`h-3.5 w-full ${BAR}`} />
          <div className={`h-3.5 w-5/6 ${BAR}`} />
          <div className={`h-3.5 w-3/4 ${BAR}`} />
        </div>
      </div>
    </div>
  );
}

/** Tab 2: Post Idea Cards 2-column shimmer skeleton grid */
export function SocialIdeasShimmer({
  brandName,
  platformName,
  count = 4,
}: {
  brandName: string;
  platformName: string;
  count?: number;
}) {
  const steps = [
    `Analyzing ${brandName}'s niche & verified content pillars...`,
    `Structuring high-signal ${platformName} angles & sub-formats...`,
    `Filtering generic clichés and checking factual alignment...`,
  ];

  return (
    <div className="space-y-4">
      <ShimmerStageHeader
        title={`Generating ${platformName} Post Ideas for ${brandName}`}
        steps={steps}
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/[0.08] dark:bg-[#0D1526]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className={`h-5 w-28 rounded-full ${BAR}`} />
                <div className={`h-4 w-20 ${BAR}`} />
              </div>
              <div className={`mt-3.5 h-5 w-11/12 ${BAR}`} />
              <div className={`mt-2 h-5 w-3/4 ${BAR}`} />
              <div className={`mt-4 h-3.5 w-full ${BAR}`} />
              <div className={`mt-2 h-3.5 w-10/12 ${BAR}`} />
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-white/[0.06]">
              <div className={`h-5 w-32 rounded-full ${BAR}`} />
              <div className={`h-9 w-28 rounded-xl ${BAR}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Tab 3: 7/5 Dual-Column Post + Visual/Video Blueprint shimmer skeleton */
export function SocialDraftShimmer({
  brandName,
  platformName,
  brandHex,
}: {
  brandName: string;
  platformName: string;
  brandHex?: string;
}) {
  const steps = [
    `Drafting ${platformName}-native copy grounded in ${brandName}'s Brand DNA...`,
    `Building companion visual / video blueprint${brandHex ? ` locked to ${brandHex}` : ""}...`,
    `Running platform formatting sanitizer & quality checklist...`,
  ];

  return (
    <div className="space-y-4">
      <ShimmerStageHeader
        title={`Drafting ${platformName} Post & Visual Blueprint`}
        steps={steps}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-7 dark:border-white/[0.08] dark:bg-[#0D1526]">
          <div className="flex items-center justify-between">
            <div className={`h-5 w-52 ${BAR}`} />
            <div className={`h-8 w-24 rounded-xl ${BAR}`} />
          </div>
          <div className={`h-11 w-full rounded-xl ${BAR}`} />
          <div className="space-y-2.5 rounded-xl border border-slate-200/70 p-4 dark:border-white/[0.06]">
            <div className={`h-4 w-full ${BAR}`} />
            <div className={`h-4 w-11/12 ${BAR}`} />
            <div className={`h-4 w-5/6 ${BAR}`} />
            <div className={`h-4 w-full ${BAR}`} />
            <div className={`h-4 w-4/5 ${BAR}`} />
            <div className={`h-4 w-9/12 ${BAR}`} />
            <div className={`h-4 w-2/3 ${BAR}`} />
          </div>
          <div className="flex gap-2">
            <div className={`h-6 w-24 rounded-full ${BAR}`} />
            <div className={`h-6 w-28 rounded-full ${BAR}`} />
            <div className={`h-6 w-20 rounded-full ${BAR}`} />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/[0.08] dark:bg-[#0D1526]">
            <div className="flex items-center justify-between">
              <div className={`h-5 w-44 ${BAR}`} />
              <div className={`h-8 w-28 rounded-lg ${BAR}`} />
            </div>
            <div className={`h-32 w-full rounded-xl ${BAR}`} />
            <div className={`h-24 w-full rounded-2xl ${BAR}`} />
          </div>
          <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/[0.08] dark:bg-[#0D1526]">
            <div className={`h-4 w-40 ${BAR}`} />
            <div className={`h-3.5 w-full ${BAR}`} />
            <div className={`h-3.5 w-11/12 ${BAR}`} />
            <div className={`h-3.5 w-5/6 ${BAR}`} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Content Authority verification shimmer */
export function CaVerifyShimmer() {
  const steps = [
    "Checking live outbound citations & content hash...",
    "Evaluating concrete proof, originality & effort signals...",
    "Issuing tamper-evident Content Authority receipt...",
  ];
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/[0.08] dark:bg-[#0D1526]">
      <ShimmerStageHeader title="Verifying Content Authority" steps={steps} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-slate-200/70 p-3 dark:border-white/[0.06]">
            <div className={`h-3 w-16 ${BAR}`} />
            <div className={`mt-2 h-6 w-12 ${BAR}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Growth Tracker site-switch shimmer */
export function GrowthWorkspaceShimmer({ siteName }: { siteName?: string }) {
  return (
    <div className="space-y-5">
      <ShimmerStageHeader
        title={`Loading Growth & Authority Tracker${siteName ? ` for ${siteName}` : ""}`}
        steps={[
          `Isolating ${siteName || "website"} growth profile & connected channels...`,
          "Fetching verified snapshots & Search Console history...",
        ]}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/[0.08] dark:bg-[#0D1526]"
          >
            <div className={`h-3.5 w-28 ${BAR}`} />
            <div className={`mt-3 h-8 w-20 ${BAR}`} />
            <div className={`mt-2 h-3 w-36 ${BAR}`} />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/[0.08] dark:bg-[#0D1526]">
        <div className={`h-5 w-48 ${BAR}`} />
        <div className={`mt-4 h-48 w-full rounded-xl ${BAR}`} />
      </div>
    </div>
  );
}
