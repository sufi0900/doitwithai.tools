"use client";

import React from "react";
import { SearchSurfacesMarqueeSection } from "@/features/writer-landing/v2/EditorialFloatingShowcase";
import HomeContentStudioOverview from "./HomeContentStudioOverview";
import HomeSeoWorkbenchSimulator from "./HomeSeoWorkbenchSimulator";
import HomeSocialDistributionHub from "./HomeSocialDistributionHub";

export default function HomeVisualShowcaseBand() {
  return (
    <div className="relative border-b border-slate-200/90 bg-[#ebf0f8] py-14 sm:py-20 lg:py-24 dark:border-slate-800/80 dark:bg-[#0B1221]">
      <div className="mx-auto max-w-7xl space-y-20 px-4 sm:space-y-24 sm:px-6 lg:px-8">
        {/* 1. Multi-Engine Discovery Trust Strip */}
        <SearchSurfacesMarqueeSection />

        {/* 2. Unified AI Content Writing Studio Showcase */}
        <HomeContentStudioOverview />

        {/* 3. Authentic 4-Workbench SEO & Keyword Studio Simulator */}
        <HomeSeoWorkbenchSimulator />

        {/* 4. Standalone 10-Channel Radial Social Distribution Hub */}
        <HomeSocialDistributionHub />
      </div>
    </div>
  );
}
