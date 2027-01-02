"use client";

import React from "react";
import HomeContentStudioOverview from "./HomeContentStudioOverview";
import HomeSeoWorkbenchSimulator from "./HomeSeoWorkbenchSimulator";
import HomeGuidedSocialStudio from "./HomeGuidedSocialStudio";

export default function HomeVisualShowcaseBand() {
  return (
    <div className="relative border-b border-slate-200/90 bg-[#EDF1F8] pt-12 pb-16 sm:pt-14 sm:pb-22 lg:pt-16 lg:pb-24 dark:border-slate-800/80 dark:bg-[#0B1221]">
      <div className="mx-auto max-w-7xl space-y-22 px-4 sm:space-y-26 sm:px-6 lg:px-8">
        {/* 1. Unified 4-Stage Studio Growth Loop Showcase */}
        <HomeContentStudioOverview />

        {/* 2. Authentic 4-Workbench SEO & Keyword Studio Simulator */}
        <HomeSeoWorkbenchSimulator />

        {/* 3. Guided 14+ Platform Social & Video Studio (Replaces Legacy 10-Channel Hub) */}
        <HomeGuidedSocialStudio />
      </div>
    </div>
  );
}
