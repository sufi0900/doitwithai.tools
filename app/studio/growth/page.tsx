import React, { Suspense } from "react";
import type { Metadata } from "next";
import StudioGrowthClient from "@/features/studio/StudioGrowthClient";

export const metadata: Metadata = {
  title: "Growth & Authority Tracker",
  description:
    "Unified Google Search Console and Multi-Platform Social Authority Tracker with cryptographic SHA-256 verification.",
};

export default function StudioGrowthPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1320px] space-y-4 px-4 py-6 sm:px-6">
          <div className="h-12 w-72 animate-pulse rounded-xl bg-slate-200 dark:bg-white/[0.06]" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-white/[0.04]" />
        </div>
      }
    >
      <StudioGrowthClient />
    </Suspense>
  );
}
