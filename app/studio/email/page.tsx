import type { Metadata } from "next";
import React, { Suspense } from "react";
import StudioEmailClient from "@/features/studio/StudioEmailClient";
import { StudioModuleGate } from "@/features/studio/ui/StudioUpgradeCard";

export const metadata: Metadata = {
  title: "Email Newsletter Studio",
  description: "Transform published articles into high-open-rate email newsletters with A/B subject lines and preview text.",
};

export default function StudioEmailPage() {
  return (
    <StudioModuleGate
      module="email_newsletter"
      readOnlyWhenLocked
      readOnlyBannerTitle="Read-Only Archive Mode · Email Newsletter Studio"
      readOnlyBannerDescription="All previously created newsletters remain 100% visible, editable, copyable, and exportable. Upgrade to Pro or Agency to generate new AI newsletter editions."
      title="Unlock Email Newsletter Studio"
      description="Turn every published article into ready-to-send newsletter editions with high-CTR subject lines, preview text, and brand-matched copy."
      highlights={[
        "25 newsletters/month on Pro (75/mo on Agency)",
        "1-click Article-to-Newsletter transformation",
        "Subject line, preheader & CTA variations",
        "All 10 Social & Video channels unlocked too",
      ]}
    >
      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1526]" />
        }
      >
        <StudioEmailClient />
      </Suspense>
    </StudioModuleGate>
  );
}
