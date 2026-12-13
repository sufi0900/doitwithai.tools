import type { Metadata } from "next";
import StudioWorkspaceHubClient from "@/features/studio/StudioWorkspaceHubClient";

export const metadata: Metadata = {
  title: "Workspace Hub",
  description: "Switch between connected websites, review Brand DNA status, and launch your AI Content & SEO workbenches.",
};

export default function StudioHubPage() {
  return <StudioWorkspaceHubClient />;
}
