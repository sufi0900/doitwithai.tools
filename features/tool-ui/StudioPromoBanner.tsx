"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import {
  resolveStudioTargetForTool,
  type StudioWorkbenchTarget,
} from "@/lib/studio/toolToStudioMap";
import { useTransferredToolRuntime } from "@/lib/tools/TransferredToolRuntimeContext";

export type StudioPromoOverride = Partial<StudioWorkbenchTarget>;

export interface StudioPromoBannerProps {
  slug: string;
  override?: StudioPromoOverride;
}

export default function StudioPromoBanner({
  slug,
  override,
}: StudioPromoBannerProps) {
  const transferred = useTransferredToolRuntime();
  const [isEmbedded, setIsEmbedded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setIsEmbedded(params.get("embed") === "1" || params.get("app") === "1");
  }, []);

  if (isEmbedded || transferred?.isTransferredTool) {
    return null;
  }

  const baseTarget = resolveStudioTargetForTool(slug);
  const target: StudioWorkbenchTarget = override
    ? { ...baseTarget, ...override }
    : baseTarget;

  return (
    <aside
      aria-label={`Continue in ${target.workbenchName}`}
      data-studio-promo-banner="true"
      className="relative mt-8 overflow-hidden rounded-2xl border border-[#5271FF]/25 bg-gradient-to-br from-white via-[#F6F8FF] to-[#EEF2FF] p-5 shadow-sm sm:p-6 lg:p-7 dark:border-[#5271FF]/30 dark:from-[#0F172A] dark:via-[#121D3A] dark:to-[#0E172E]"
    >
      {/* Subtle Brand Blue Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#5271FF]/12 blur-3xl dark:bg-[#5271FF]/20"
      />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          <div className="inline-flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-0.5 text-[11px] font-bold tracking-wider text-[#4361EE] uppercase dark:border-[#5271FF]/40 dark:bg-[#5271FF]/20 dark:text-[#b5c2ff]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Do It With AI Studio
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {target.badge}
            </span>
          </div>

          <h2 className="mt-2.5 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl dark:text-white">
            {target.headline}
          </h2>

          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {target.description}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {target.highlights.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/85 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200"
              >
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#7c94ff]"
                  aria-hidden="true"
                />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center lg:w-[240px] lg:flex-col lg:items-stretch">
          <Link
            href={target.href}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:bg-[#4361EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5271FF] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F172A]"
          >
            <span>{target.ctaLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>

          {target.href !== "/studio" && (
            <Link
              href="/studio"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300/90 bg-white/90 px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition hover:border-[#5271FF]/60 hover:bg-white hover:text-[#4361EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5271FF] focus-visible:ring-offset-2 dark:border-slate-600/80 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:border-[#7c94ff]/70 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:ring-offset-[#0F172A]"
            >
              <span>Explore Full Studio</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
