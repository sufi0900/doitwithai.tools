import type { Metadata } from "next";
import { Suspense } from "react";
import { StudioDoItAiPageClient } from "@/features/studio/StudioGlobalDrawer";

export const metadata: Metadata = {
  title: "DoIt AI Strategist",
  description: "Chat with your context-aware AI SEO strategist grounded in your live site audits and Brand DNA.",
};

export default function StudioDoItAiPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[60vh] items-center justify-center text-sm font-medium text-slate-400">
          Opening DoIt AI workspace…
        </div>
      }
    >
      <StudioDoItAiPageClient />
    </Suspense>
  );
}
