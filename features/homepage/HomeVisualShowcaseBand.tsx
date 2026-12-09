"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { SearchSurfacesMarqueeSection } from "@/features/writer-landing/v2/EditorialFloatingShowcase";
import { WorkflowConsolidationSection } from "@/features/writer-landing/v2/RealExportAndValueSection";
import { DistributionAndDoItAiSection } from "@/features/writer-landing/v2/DistributionAndDoItAiSection";

const FlagshipStudioSimulatorV2 = dynamic(
  () => import("@/features/writer-landing/v2/FlagshipStudioSimulatorV2"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[620px] w-full animate-pulse rounded-3xl border border-slate-300/90 bg-white/80 dark:border-slate-800 dark:bg-[#0E1525]" />
    ),
  },
);

export default function HomeVisualShowcaseBand() {
  return (
    <div className="relative border-b border-slate-200/90 bg-[#ebf0f8] py-14 sm:py-20 lg:py-24 dark:border-slate-800/80 dark:bg-[#0B1221]">
      <div className="mx-auto max-w-7xl space-y-20 px-4 sm:space-y-24 sm:px-6 lg:px-8">
        {/* 1. Multi-Engine Discovery Marquee */}
        <SearchSurfacesMarqueeSection />

        {/* 2. Animated 5-to-1 Converging Node Studio Architecture */}
        <WorkflowConsolidationSection />

        {/* 3. Live Interactive 6-Tab Studio Simulator */}
        <section
          id="live-studio-simulator"
          aria-labelledby="home-simulator-heading"
          className="space-y-8"
        >
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.1em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive Studio Preview</span>
            </p>
            <h2
              id="home-simulator-heading"
              className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[38px] lg:leading-[1.15] dark:text-white"
            >
              Experience the authority-first AI Studio live before you sign in
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">
              Click through the real Editor, 90-point Core SEO + 10-point E-E-A-T
              Score, Desktop &amp; Mobile SERP previews, Readability highlights,
              Keyword Planner, and Social Studio below.
            </p>
            <div className="mt-5 flex justify-center">
              <Link
                href="/ai-content-writer"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#4361EE] transition hover:text-[#2E5CE0] dark:text-[#9aabff] dark:hover:text-white"
              >
                <span>Explore the full AI Content Writer page</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <FlagshipStudioSimulatorV2 />
        </section>

        {/* 4. Animated 10-Channel Radial Social Hub + Live Site-Aware DoIt AI */}
        <DistributionAndDoItAiSection />
      </div>
    </div>
  );
}
