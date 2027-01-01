"use client";

import React, { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

/**
 * Strictly monotonic forward-only step progression (`0 -> 1 -> 2`).
 * NEVER wraps back to Step 1! Once the final step is reached, it holds calmly
 * on the final stage with an active spinner until the server response arrives.
 */
function useMonotonicStep(steps: string[], intervalMs = 2600): number {
  const [idx, setIdx] = useState(0);
  const stepCount = steps.length;

  useEffect(() => {
    setIdx(0);
    if (stepCount <= 1) return;
    const t = setInterval(() => {
      setIdx((prev) => {
        if (prev >= stepCount - 1) {
          clearInterval(t);
          return stepCount - 1;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => clearInterval(t);
  }, [stepCount, intervalMs]);

  return idx;
}

function ShimmerStageHeader({
  title,
  steps,
}: {
  title: string;
  steps: string[];
}) {
  const idx = useMonotonicStep(steps, 2600);
  const progressPct =
    steps.length <= 1
      ? 68
      : Math.min(92, Math.round(((idx + 0.65) / steps.length) * 100));

  return (
    <div className="mb-5 space-y-3 rounded-2xl border border-[#3B5BDB]/20 bg-white p-4 shadow-[0_2px_8px_rgba(15,23,42,0.05),0_10px_24px_-14px_rgba(59,91,219,0.2)] dark:border-[#4F6BFF]/30 dark:bg-[#181C26] dark:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.6)]">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#4F6BFF]/20 dark:text-[#9CB0FF]">
            <Loader2 size={16} className="animate-spin" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {steps[idx] || steps[0]}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.08] px-3 py-1 text-xs font-semibold tabular-nums text-[#3B5BDB] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#9CB0FF]">
          Stage {idx + 1} of {steps.length}
        </span>
      </div>

      {/* Smooth monotonic progress track */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-white/[0.08]">
        <div
          className="h-full rounded-full bg-[#3B5BDB] transition-all duration-700 ease-out dark:bg-[#4F6BFF]"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Clean forward-only step checklist */}
      {steps.length > 1 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs">
          {steps.map((stepText, i) => {
            const done = i < idx;
            const active = i === idx;
            return (
              <span
                key={i}
                className={`inline-flex items-center gap-1.5 ${
                  done
                    ? "font-medium text-emerald-700 dark:text-emerald-400"
                    : active
                      ? "font-semibold text-slate-900 dark:text-white"
                      : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {done ? (
                  <Check size={12} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : active ? (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B5BDB] dark:bg-[#4F6BFF]" />
                ) : (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300 dark:bg-slate-600" />
                )}
                <span className="max-w-[260px] truncate">{stepText.replace(/\.\.\.$/, "")}</span>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

const BAR = "studio-shimmer rounded-lg";
const CARD_SHELL =
  "rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-14px_rgba(15,23,42,0.14)] dark:border-white/[0.08] dark:bg-[#181C26]";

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
          `Reading ${brandName}'s Brand DNA & niche context...`,
          `Applying 2027 ${platformName} algorithm rules...`,
          `Finalizing readiness score, pillars & reach blockers...`,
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
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-white/[0.08] dark:bg-slate-950/50">
          <div className={`h-3.5 w-32 ${BAR}`} />
          <div className={`mt-3 h-4 w-full ${BAR}`} />
          <div className={`mt-2 h-4 w-4/5 ${BAR}`} />
        </div>
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-white/[0.08] dark:bg-slate-950/50">
          <div className={`h-3.5 w-28 ${BAR}`} />
          <div className={`mt-3 h-3.5 w-full ${BAR}`} />
          <div className={`mt-2 h-3.5 w-11/12 ${BAR}`} />
          <div className={`mt-2 h-3.5 w-2/3 ${BAR}`} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-white/[0.08] dark:bg-slate-950/50">
        <div className={`h-3.5 w-48 ${BAR}`} />
        <div className="mt-3 flex flex-wrap gap-2">
          <div className={`h-7 w-36 rounded-full ${BAR}`} />
          <div className={`h-7 w-44 rounded-full ${BAR}`} />
          <div className={`h-7 w-32 rounded-full ${BAR}`} />
        </div>
        <div className={`mt-3 h-3.5 w-3/4 ${BAR}`} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2.5 rounded-xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-white/[0.08] dark:bg-slate-950/50">
          <div className={`h-3.5 w-36 ${BAR}`} />
          <div className={`h-3.5 w-full ${BAR}`} />
          <div className={`h-3.5 w-5/6 ${BAR}`} />
          <div className={`h-3.5 w-4/5 ${BAR}`} />
        </div>
        <div className="space-y-2.5 rounded-xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-white/[0.08] dark:bg-slate-950/50">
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
    `Analyzing ${brandName}'s niche & verified pillars...`,
    `Structuring high-signal ${platformName} angles...`,
    `Grounding titles & filtering generic clichés...`,
  ];

  return (
    <div className="space-y-4">
      <ShimmerStageHeader
        title={`Generating ${platformName} Post Ideas for ${brandName}`}
        steps={steps}
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={`flex flex-col justify-between p-5 ${CARD_SHELL}`}>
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
    `Drafting ${platformName}-native copy for ${brandName}...`,
    `Compiling companion blueprint${brandHex ? ` (${brandHex})` : ""}...`,
    `Running platform formatting & quality checks...`,
  ];

  return (
    <div className="space-y-4">
      <ShimmerStageHeader
        title={`Drafting ${platformName} Post & Blueprint`}
        steps={steps}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={`space-y-4 p-6 lg:col-span-7 ${CARD_SHELL}`}>
          <div className="flex items-center justify-between">
            <div className={`h-5 w-52 ${BAR}`} />
            <div className={`h-8 w-24 rounded-xl ${BAR}`} />
          </div>
          <div className={`h-14 w-full rounded-xl ${BAR}`} />
          <div className="space-y-2.5 rounded-xl border border-slate-200/80 p-4 dark:border-white/[0.06]">
            <div className={`h-4 w-full ${BAR}`} />
            <div className={`h-4 w-11/12 ${BAR}`} />
            <div className={`h-4 w-5/6 ${BAR}`} />
            <div className={`h-4 w-full ${BAR}`} />
            <div className={`h-4 w-4/5 ${BAR}`} />
            <div className={`h-4 w-9/12 ${BAR}`} />
            <div className={`h-4 w-2/3 ${BAR}`} />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className={`space-y-3 p-6 ${CARD_SHELL}`}>
            <div className="flex items-center justify-between">
              <div className={`h-5 w-44 ${BAR}`} />
              <div className={`h-8 w-28 rounded-lg ${BAR}`} />
            </div>
            <div className={`h-32 w-full rounded-xl ${BAR}`} />
            <div className={`h-24 w-full rounded-2xl ${BAR}`} />
          </div>
          <div className={`space-y-2.5 p-5 ${CARD_SHELL}`}>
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
    "Evaluating concrete proof, originality & effort...",
    "Issuing tamper-evident Content Authority receipt...",
  ];
  return (
    <div className={`p-5 ${CARD_SHELL}`}>
      <ShimmerStageHeader title="Verifying Content Authority" steps={steps} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-slate-200/80 p-3 dark:border-white/[0.06]">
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
          `Isolating ${siteName || "website"} profile & connected channels...`,
          "Loading verified snapshots & Search Console history...",
        ]}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={`p-5 ${CARD_SHELL}`}>
            <div className={`h-3.5 w-28 ${BAR}`} />
            <div className={`mt-3 h-8 w-20 ${BAR}`} />
            <div className={`mt-2 h-3 w-36 ${BAR}`} />
          </div>
        ))}
      </div>
      <div className={`p-6 ${CARD_SHELL}`}>
        <div className={`h-5 w-48 ${BAR}`} />
        <div className={`mt-4 h-48 w-full rounded-xl ${BAR}`} />
      </div>
    </div>
  );
}
