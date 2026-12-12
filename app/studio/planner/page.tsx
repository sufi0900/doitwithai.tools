import StudioPlannerClient from "@/features/studio/StudioPlannerClient";
import { StudioModuleGate } from "@/features/studio/ui/StudioUpgradeCard";

export default function StudioPlannerPage() {
  return (
    <StudioModuleGate
      module="editorial_planner"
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
