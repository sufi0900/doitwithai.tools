"use client";

import React from "react";
import HomeContentStudioOverview from "./HomeContentStudioOverview";
import HomeSeoWorkbenchSimulator from "./HomeSeoWorkbenchSimulator";
import HomeGuidedSocialStudio from "./HomeGuidedSocialStudio";

export default function HomeVisualShowcaseBand() {
  return (
    <div className="relative border-b border-slate-200/90 bg-[#EDF1F8] py-20 sm:py-28 dark:border-slate-800/80 dark:bg-[#0B1221]">
      <div className="mx-auto max-w-7xl space-y-24 px-4 sm:space-y-32 sm:px-6 lg:px-8">
        {/* 1. Unified 4-Stage Studio Growth Loop Showcase */}
        <HomeContentStudioOverview />

        {/* 2. Authentic 4-Workbench SEO & Keyword Studio Simulator */}
        <HomeSeoWorkbenchSimulator />

        {/* 3. Guided 14+ Platform Social & Video Studio */}
        <HomeGuidedSocialStudio />
      </div>
    </div>
  );
}
