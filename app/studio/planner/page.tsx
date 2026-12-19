import type { Metadata } from "next";
import StudioPlannerClient from "@/features/studio/StudioPlannerClient";
import { StudioModuleGate } from "@/features/studio/ui/StudioUpgradeCard";

export const metadata: Metadata = {
  title: "Editorial Planner & Schedule",
  description: "Plan multi-month publishing schedules, auto-space topic clusters, and track content velocity.",
};

export default function StudioPlannerPage() {
  return (
    <StudioModuleGate
      module="editorial_planner"
      readOnlyWhenLocked
      readOnlyBannerTitle="Read-Only Archive Mode · Editorial Planner Calendar"
      readOnlyBannerDescription="All previously scheduled and past calendar items remain visible so nothing you planned is ever lost. Upgrade to Pro or Agency to schedule new AI Writer runs."
      title="Unlock the Editorial Planner Calendar"
      description="Plan multi-month publishing schedules across up to 3 websites on Pro (or 15 on Agency), auto-schedule Writer jobs, and track content velocity from one calendar."
      highlights={[
        "Interactive monthly & weekly editorial calendar",
        "Auto-schedule Content Writer runs in advance",
        "Manage 3 websites & custom Brand Profiles on Pro",
        "Includes 25 articles/mo + 75 AI visuals/mo",
      ]}
    >
      <StudioPlannerClient />
    </StudioModuleGate>
  );
}
