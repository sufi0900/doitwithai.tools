import type { Metadata } from "next";
import StudioOnboardingClient from "@/features/studio/StudioOnboardingClient";

export const metadata: Metadata = {
  title: "Connect Your Website",
  description: "Sync your domain, Brand DNA, and XML sitemap to initialize your Studio workspace.",
};

export default function StudioOnboardingPage() {
  return <StudioOnboardingClient />;
}
