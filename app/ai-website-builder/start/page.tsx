import type { Metadata } from "next";
import { UnifiedWebsiteOnboardingV5 } from "@/features/website-builder/composable/onboarding/UnifiedWebsiteOnboardingV5";

export const metadata: Metadata = {
  title: "Start Building | Unified AI Website Builder",
  description:
    "Prompt-first AI Website Builder with instant multi-page composition, responsive container previews, and eCommerce storefront blocks.",
};

export default async function AiWebsiteBuilderStartPage({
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
