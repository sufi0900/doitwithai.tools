import type { Metadata } from "next";
import { StudioUsageClient } from "@/features/studio/StudioUsageClient";

export const metadata: Metadata = {
  title: "Plan & Monthly Usage",
  description: "Monitor your monthly Studio article, visual, social, keyword, SEO audit, and AI Copilot quotas in real time.",
};

export default function StudioUsagePage() {
  return <StudioUsageClient />;
}
