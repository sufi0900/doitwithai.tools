import type { Metadata } from "next";
import { Suspense } from "react";
import StudioOnPageClient from "@/features/studio/StudioOnPageClient";

export const metadata: Metadata = {
  title: "On-Page SEO Workbench",
  description: "Audit heading hierarchy, E-E-A-T signals, NLP entity coverage, and apply 1-click on-page fixes.",
};

export default function StudioOnPageSeoPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-900/70" />
      }
    >
      <StudioOnPageClient />
    </Suspense>
  );
}
