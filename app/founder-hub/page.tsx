import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import dynamicImport from "next/dynamic";
import FounderLoginGate from "@/features/founder-hub/FounderLoginGate";
import PlatformUpdatesDec2026Section from "@/features/founder-hub/PlatformUpdatesDec2026Section";
import ApexTechnicalSeoAgentHub from "@/features/founder-hub/ApexTechnicalSeoAgentHub";
import GrandBlogWriterBlueprintSection from "@/features/founder-hub/GrandBlogWriterBlueprintSection";
import WebsiteBuilderV6BlueprintSection from "@/features/founder-hub/WebsiteBuilderV6BlueprintSection";
import { COOKIE_NAME, getExpectedPasskeys } from "@/lib/founder-hub/auth";
import { FOUNDER_WORKBOOK_CORE } from "@/lib/founder-hub/data";

const FounderCommandCenterClient = dynamicImport(
  () => import("@/features/founder-hub/FounderCommandCenterClient"),
  { ssr: true }
);

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Founder Hub | DoItWithAI.tools",
  description: "Private Founder Command Center & Architecture Blueprints.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

function readToolOptimizationHandbook(): {
  handbookMarkdown: string;
  masterPromptText: string;
} {
  try {
    const filePath = path.join(process.cwd(), "docs", "TOOL_OPTIMIZATION_RULES.md");
    const handbookMarkdown = fs.readFileSync(filePath, "utf8");
    const marker = "## 8. Copy-Paste Master Prompt for Any AI Agent or Developer";
    const markerIndex = handbookMarkdown.indexOf(marker);
    let masterPromptText = "";
    if (markerIndex !== -1) {
      const afterMarker = handbookMarkdown.slice(markerIndex + marker.length);
      const codeFenceMatch = afterMarker.match(/```[a-zA-Z0-9_-]*\r?\n([\s\S]*?)```/);
      if (codeFenceMatch && codeFenceMatch[1]) {
        masterPromptText = codeFenceMatch[1].trim();
      }
    }
    return { handbookMarkdown, masterPromptText };
  } catch {
    return {
      handbookMarkdown: "Handbook file not found at docs/TOOL_OPTIMIZATION_RULES.md.",
      masterPromptText: "",
    };
  }
}

export default async function FounderHubPage() {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(COOKIE_NAME)?.value ?? "";
  const expectedPasskeys = getExpectedPasskeys();
  const initialAuthenticated =
    Boolean(cookieValue) && expectedPasskeys.includes(cookieValue);

  if (!initialAuthenticated) {
    return <FounderLoginGate />;
  }

  const { handbookMarkdown, masterPromptText } = readToolOptimizationHandbook();

  return (
    <>
      <PlatformUpdatesDec2026Section />
      <WebsiteBuilderV6BlueprintSection />
      <GrandBlogWriterBlueprintSection />
      <ApexTechnicalSeoAgentHub />
      <FounderCommandCenterClient
        workbookCore={FOUNDER_WORKBOOK_CORE}
        handbookMarkdown={handbookMarkdown}
        masterPromptText={masterPromptText}
      />
    </>
  );
}
