import type { Metadata } from "next";
import { VisualBuilderOnboardingV6 } from "@/features/website-builder/dashboard/VisualBuilderOnboardingV6";

export const metadata: Metadata = {
  title: "New Visual Website | Website Builder Studio",
  robots: { index: false, follow: false },
};

export default async function StudioNewVisualWebsitePage({
  searchParams,
}: {
  searchParams?: Promise<{ prompt?: string }> | { prompt?: string };
}) {
  const resolved = searchParams ? await Promise.resolve(searchParams) : {};
  const prompt = typeof resolved?.prompt === "string" ? resolved.prompt : "";

  return <VisualBuilderOnboardingV6 initialPrompt={prompt} />;
}
