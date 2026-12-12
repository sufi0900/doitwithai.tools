import type { Metadata } from "next";
import { StudioUsageClient } from "@/features/studio/StudioUsageClient";

export const metadata: Metadata = {
  title: "Plan & Monthly Usage | Do It With AI Studio",
  description:
    "Monitor your monthly Studio article, visual, social, keyword, SEO audit, and AI Copilot quotas in real time.",
  robots: { index: false, follow: false },
};

export default function StudioUsagePage() {
  return <StudioUsageClient />;
}
