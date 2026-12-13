import type { Metadata } from "next";
import React, { Suspense } from "react";
import StudioSocialClient from "@/features/studio/StudioSocialClient";

export const metadata: Metadata = {
  title: "Social & Video Studio",
  description: "Repurpose articles into native posts, carousels, and short-form video scripts across 10 social channels.",
};

export default function StudioSocialPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1526]" />
      }
    >
      <StudioSocialClient />
    </Suspense>
  );
}
