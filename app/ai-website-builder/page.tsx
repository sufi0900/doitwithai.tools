import type { Metadata } from "next";
import { UnifiedWebsiteOnboardingV5 } from "@/features/website-builder/composable/onboarding/UnifiedWebsiteOnboardingV5";

export const metadata: Metadata = {
  title: "AI Website Builder | DoItWithAI Tools",
  description:
    "Describe any website or start from a curated blueprint — eCommerce, SaaS, Agency, or Directory — inside one calm responsive studio.",
};

export default async function AiWebsiteBuilderPage({
  searchParams,
}: {
  searchParams?: Promise<{ prompt?: string }> | { prompt?: string };
}) {
  const resolved = searchParams ? await Promise.resolve(searchParams) : {};
  const prompt = typeof resolved?.prompt === "string" ? resolved.prompt : "";

  return (
    <div className="min-h-screen bg-[#0B0E14]">
      <UnifiedWebsiteOnboardingV5
        initialPrompt={prompt}
        autoStart={Boolean(prompt.trim())}
      />
    </div>
  );
}
