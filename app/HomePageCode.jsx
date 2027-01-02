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
const HomeStudioInteractiveSimulator = dynamic(
  () => import("@/features/homepage/HomeStudioInteractiveSimulator"),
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
const HomeTeamFeedShowcase = dynamic(
  () => import("@/features/homepage/HomeTeamFeedShowcase"),
  { ssr: true },
);
const HomeDoItAiSection = dynamic(
  () => import("@/features/homepage/HomeDoItAiSection"),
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
const WorkflowConsolidationSection = dynamic(
  () =>
    import("@/features/writer-landing/v2/RealExportAndValueSection").then(
      (mod) => mod.WorkflowConsolidationSection,
    ),
  { ssr: true },
);
const HomePricingPreview = dynamic(
  () =>
    import("@/features/homepage/HomeStudioConversionSections").then(
      (mod) => mod.HomePricingPreview,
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

const STUDIO_COMPARISON_SUMMARY =
  "Connect your website once so Studio learns your real business—unifying SEO audits, brand-personalized authority articles, guided 14+ social workflows, your 22-agent AI team, and daily growth tracking instead of disconnected chat tabs.";

export default function HomePage() {
  const promptSummary = getPromptShowcaseSummary("homepage");

  return (
    <div className="w-full max-w-full overflow-x-clip">
      {/* 1. Hero */}
      <Hero />

      {/* 2. Contrast: Why Connected Studio Beats Blank AI Chat */}
      <div className="border-b border-slate-200/90 bg-white py-16 sm:py-24 dark:border-slate-800/80 dark:bg-[#0B1221]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <WhyNotAiChatSection
            variant="studio"
            summary={STUDIO_COMPARISON_SUMMARY}
          />
        </div>
      </div>

      {/* 3. Interactive Full Studio Sandbox (Elevated High for Immediate Hands-On Proof) */}
      <HomeStudioInteractiveSimulator />

      {/* 4. Core Creation Engine (4-Stage Studio Loop, 4-Workbench SEO, Guided 14+ Social Studio) */}
      <HomeVisualShowcaseBand />

      {/* 5. Dual-Channel Google SERP & AI Overviews */}
      <div className="border-b border-slate-200/90 bg-[#F6F8FD] py-16 sm:py-24 dark:border-slate-800/80 dark:bg-[#090F1E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SerpAndAiOverviewShowcase />
        </div>
      </div>

      {/* 6. Interactive Keyword Research & Editorial Calendar */}
      <div className="border-b border-slate-200/90 bg-white py-16 sm:py-24 dark:border-slate-800/80 dark:bg-[#0B1221]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <KeywordCalendarSection />
        </div>
      </div>

      {/* 7. Your Private 22-Agent AI Marketing Team + On-Demand Studio Copilot */}
      <HomeTeamFeedShowcase />
      <HomeDoItAiSection />

      {/* 8. Unified Growth & Daily Effort Tracker (Per-Platform + 28-Day Effort Heatmap + Public Proof) */}
      <HomeGrowthTrackerShowcase />

      {/* 9. 950+ Engineered Prompt Vault */}
      <div className="border-b border-slate-200/90 bg-[#F6F8FD] py-16 sm:py-24 dark:border-slate-800/80 dark:bg-[#090F1E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PromptVaultShowcaseSection summary={promptSummary} />
        </div>
      </div>

      {/* 10. Animated 5-to-1 Workflow & Cost Consolidation (Price Anchor Directly Above Pricing) */}
      <div className="border-b border-slate-200/90 bg-white py-16 sm:py-24 dark:border-slate-800/80 dark:bg-[#0B1221]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <WorkflowConsolidationSection />
        </div>
      </div>

      {/* 11. Transparent Pricing */}
      <HomePricingPreview />

      {/* 12. Built for Businesses, Teams & Creators (Positioned Near Bottom Before Founder & FAQ) */}
      <div className="border-b border-slate-200/90 bg-[#F6F8FD] py-16 sm:py-24 dark:border-slate-800/80 dark:bg-[#090F1E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AudiencePersonaCardsSection />
        </div>
      </div>

      {/* 13. Founder, FAQ & Closing */}
      <HomeFounder />
      <HomeStudioFaq />
      <HomeClosing />
    </div>
  );
}
