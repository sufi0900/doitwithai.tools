import type { Metadata } from "next";
import { WebsiteBuilderDashboardHubV6 } from "@/features/website-builder/dashboard/WebsiteBuilderDashboardHubV6";

export const metadata: Metadata = {
  title: "Website Builder Workspace | DoItWithAI Studio",
  robots: { index: false, follow: false },
};

export default async function StudioWebsiteBuilderDashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ prompt?: string }> | { prompt?: string };
}) {
  const resolved = searchParams ? await Promise.resolve(searchParams) : {};
  const prompt = typeof resolved?.prompt === "string" ? resolved.prompt : "";

  return <WebsiteBuilderDashboardHubV6 initialPrompt={prompt} />;
}
