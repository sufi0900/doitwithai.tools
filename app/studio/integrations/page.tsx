import type { Metadata } from "next";
import { Suspense } from "react";
import StudioIntegrationsClient from "@/features/studio/StudioIntegrationsClient";

export const metadata: Metadata = {
  title: "Website Integrations",
  description:
    "Connect WordPress for 1-click article publishing and Google Search Console for live SEO performance.",
};

export default function StudioIntegrationsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-900/70" />
      }
    >
      <StudioIntegrationsClient />
    </Suspense>
  );
}
