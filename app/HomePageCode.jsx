import "../components/Hero/critical-hero.css";
import "@/features/homepage/homepage.css";
import dynamic from "next/dynamic";
import Hero from "@/components/Hero";
import { getPromptShowcaseSummary } from "@/features/prompts/prompt-showcase-data";

const WhyNotAiChatSection = dynamic(
  () =>
    import("@/features/writer-landing/v2/WhyNotAiChatSection").then(
      (mod) => mod.WhyNotAiChatSection,
    ),
  { ssr: true },
);
const WorkflowConsolidationSection = dynamic(
  () =>
    import("@/features/writer-landing/v2/RealExportAndValueSection").then(
      (mod) => mod.WorkflowConsolidationSection,
    ),
  { ssr: true },
);
const HomeVisualShowcaseBand = dynamic(
  () => import("@/features/homepage/HomeVisualShowcaseBand"),
  { ssr: true },
);
const SerpAndAiOverviewShowcase = dynamic(
  () =>
    import("@/features/writer-landing/v2/SerpAndAiOverviewShowcase").then(
      (mod) => mod.SerpAndAiOverviewShowcase,
    ),
  { ssr: true },
);
const KeywordCalendarSection = dynamic(
  () =>
    import("@/features/writer-landing/v2/KeywordCalendarSection").then(
      (mod) => mod.KeywordCalendarSection,
    ),
  { ssr: true },
);
const HomeDoItAiSection = dynamic(
  () => import("@/features/homepage/HomeDoItAiSection"),
  { ssr: true },
);
const HomeTeamFeedShowcase = dynamic(
  () => import("@/features/homepage/HomeTeamFeedShowcase"),
  { ssr: true },
);
const HomeGrowthTrackerShowcase = dynamic(
  () => import("@/features/homepage/HomeGrowthTrackerShowcase"),
  { ssr: true },
);
const PromptVaultShowcaseSection = dynamic(
  () =>
    import("@/features/writer-landing/v2/PromptVaultShowcaseSection").then(
      (mod) => mod.PromptVaultShowcaseSection,
    ),
  { ssr: true },
);
const AudiencePersonaCardsSection = dynamic(
  () =>
    import("@/features/writer-landing/v2/EditorialFloatingShowcase").then(
      (mod) => mod.AudiencePersonaCardsSection,
    ),
  { ssr: true },
);
const HomeStudioInteractiveSimulator = dynamic(
  () => import("@/features/homepage/HomeStudioInteractiveSimulator"),
  { ssr: true },
);
const HomePricingPreview = dynamic(
  () =>
    import("@/features/homepage/HomeStudioConversionSections").then(
      (mod) => mod.HomePricingPreview,
    ),
  { ssr: true },
);
const HomeFounder = dynamic(
  () =>
    import("@/features/homepage/HomeSections").then((mod) => mod.HomeFounder),
  { ssr: true },
);
const HomeStudioFaq = dynamic(
  () =>
    import("@/features/homepage/HomeStudioConversionSections").then(
      (mod) => mod.HomeStudioFaq,
    ),
  { ssr: true },
);
const HomeClosing = dynamic(
  () =>
    import("@/features/homepage/HomeSections").then((mod) => mod.HomeClosing),
  { ssr: true },
);

const belowFoldStyle = (heightPx) => ({
  contentVisibility: "auto",
  containIntrinsicSize: `auto ${heightPx}px`,
});

const STUDIO_COMPARISON_SUMMARY =
  "Connect your website once so Studio learns your real business—unifying SEO audits, brand-personalized authority articles, guided 14+ social workflows, your 22-agent AI team, and daily growth tracking instead of disconnected chat tabs.";

export default function HomePage() {
  const promptSummary = getPromptShowcaseSummary("homepage");

  return (
    <div className="w-full max-w-full overflow-x-clip">
      <Hero />

      {/* Studio Photo-Canvas Comparison (Why Studio Beats Generic AI Chat) */}
      <div
        style={belowFoldStyle(960)}
        className="border-b border-slate-200/90 bg-white py-6 dark:border-slate-800/80 dark:bg-[#0B1221]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <WhyNotAiChatSection
            variant="studio"
            summary={STUDIO_COMPARISON_SUMMARY}
          />
        </div>
      </div>

      {/* Zone 2: Core Creation Engine (4-Stage Studio Loop, 4-Workbench SEO, Guided 14+ Social Studio) */}
      <div style={belowFoldStyle(1120)}>
        <HomeVisualShowcaseBand />
      </div>

      {/* Zone 3: Search Visibility & Editorial Planning */}
      <div
        style={belowFoldStyle(680)}
        className="border-b border-slate-200/90 bg-[#F6F8FD] py-6 dark:border-slate-800/80 dark:bg-[#090F1E]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SerpAndAiOverviewShowcase />
        </div>
      </div>

      <div
        style={belowFoldStyle(620)}
        className="border-b border-slate-200/90 bg-white py-4 dark:border-slate-800/80 dark:bg-[#0B1221]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <KeywordCalendarSection />
        </div>
      </div>

      {/* Zone 4: Your Private 22-Agent AI Marketing Team + On-Demand Studio Copilot */}
      <div style={belowFoldStyle(780)}>
        <HomeTeamFeedShowcase />
      </div>

      <div style={belowFoldStyle(600)}>
        <HomeDoItAiSection />
      </div>

      {/* Zone 5: Proof & Accountability Payoff (Unified Growth & Authority Tracker) */}
      <div style={belowFoldStyle(820)}>
        <HomeGrowthTrackerShowcase />
      </div>

      {/* 950+ Engineered Prompt Vault */}
      <div
        style={belowFoldStyle(680)}
        className="border-b border-slate-200/90 bg-[#F6F8FD] py-6 dark:border-slate-800/80 dark:bg-[#090F1E]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PromptVaultShowcaseSection summary={promptSummary} />
        </div>
      </div>

      {/* Built for Teams, Founders & Agencies */}
      <div
        style={belowFoldStyle(560)}
        className="border-b border-slate-200/90 bg-white py-4 dark:border-slate-800/80 dark:bg-[#0B1221]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AudiencePersonaCardsSection />
        </div>
      </div>

      {/* Interactive Studio-Wide Sandbox Capstone */}
      <div style={belowFoldStyle(760)}>
        <HomeStudioInteractiveSimulator />
      </div>

      {/* Animated 5-to-1 Workflow & Cost Consolidation (Price Anchor Directly Above Pricing) */}
      <div
        style={belowFoldStyle(680)}
        className="border-b border-slate-200/90 bg-[#F6F8FD] py-4 dark:border-slate-800/80 dark:bg-[#090F1E]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <WorkflowConsolidationSection />
        </div>
      </div>

      <div style={belowFoldStyle(640)}>
        <HomePricingPreview />
      </div>
      <div style={belowFoldStyle(520)}>
        <HomeFounder />
      </div>
      <div style={belowFoldStyle(560)}>
        <HomeStudioFaq />
      </div>
      <div style={belowFoldStyle(460)}>
        <HomeClosing />
      </div>
    </div>
  );
}
