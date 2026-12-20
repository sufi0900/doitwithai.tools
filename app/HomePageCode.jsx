import "../components/Hero/critical-hero.css";
import "@/features/homepage/homepage.css";
import dynamic from "next/dynamic";
import Hero from "@/components/Hero";
import { getPromptShowcaseSummary } from "@/features/prompts/prompt-showcase-data";

const SearchSurfacesMarqueeSection = dynamic(
  () =>
    import("@/features/writer-landing/v2/EditorialFloatingShowcase").then(
      (mod) => mod.SearchSurfacesMarqueeSection,
    ),
  { ssr: true },
);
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
const HomeNewsletter = dynamic(
  () =>
    import("@/features/homepage/HomeSections").then(
      (mod) => mod.HomeNewsletter,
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
  "Connect your website once so Do It With AI Studio unifies keyword research, brand-personalized content, custom visuals, SEO audits, WordPress publishing, and 10-channel distribution—replacing disconnected chat tabs and separate SaaS tools.";

export default function HomePage() {
  const promptSummary = getPromptShowcaseSummary("homepage");

  return (
    <div className="w-full max-w-full overflow-x-clip">
      <Hero />

      {/* Animated Multi-Engine Search Surfaces Marquee + Studio Photo-Canvas Comparison */}
      <div
        style={belowFoldStyle(960)}
        className="border-b border-slate-200/90 bg-white py-6 dark:border-slate-800/80 dark:bg-[#0B1221]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SearchSurfacesMarqueeSection />
          <WhyNotAiChatSection
            variant="studio"
            summary={STUDIO_COMPARISON_SUMMARY}
          />
        </div>
      </div>

      {/* Animated 5-to-1 Tool Consolidation */}
      <div
        style={belowFoldStyle(640)}
        className="border-b border-slate-200/90 bg-[#F6F8FD] py-4 dark:border-slate-800/80 dark:bg-[#090F1E]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <WorkflowConsolidationSection />
        </div>
      </div>

      {/* Interactive Studio Product Showcases (Writer, 4-Workbench SEO Simulator, 10-Channel Social Hub) */}
      <div style={belowFoldStyle(920)}>
        <HomeVisualShowcaseBand />
      </div>

      {/* Dual-Channel Google SERP & AI Overviews */}
      <div
        style={belowFoldStyle(680)}
        className="border-b border-slate-200/90 bg-[#F6F8FD] py-6 dark:border-slate-800/80 dark:bg-[#090F1E]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SerpAndAiOverviewShowcase />
        </div>
      </div>

      {/* Interactive Keyword Research & Editorial Calendar */}
      <div
        style={belowFoldStyle(620)}
        className="border-b border-slate-200/90 bg-white py-4 dark:border-slate-800/80 dark:bg-[#0B1221]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <KeywordCalendarSection />
        </div>
      </div>

      {/* Built-in Studio Copilot */}
      <div style={belowFoldStyle(600)}>
        <HomeDoItAiSection />
      </div>

      {/* 950+ Engineered Prompt Vault */}
      <div
        style={belowFoldStyle(680)}
        className="border-b border-slate-200/90 bg-white py-6 dark:border-slate-800/80 dark:bg-[#0B1221]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PromptVaultShowcaseSection summary={promptSummary} />
        </div>
      </div>

      {/* Built for Teams, Founders & Agencies */}
      <div
        style={belowFoldStyle(560)}
        className="border-b border-slate-200/90 bg-[#F6F8FD] py-4 dark:border-slate-800/80 dark:bg-[#090F1E]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AudiencePersonaCardsSection />
        </div>
      </div>

      {/* Interactive Studio-Wide Sandbox Capstone (Right Before Pricing) */}
      <div style={belowFoldStyle(760)}>
        <HomeStudioInteractiveSimulator />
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
      <div style={belowFoldStyle(520)}>
        <HomeNewsletter />
      </div>
      <div style={belowFoldStyle(420)}>
        <HomeClosing />
      </div>
    </div>
  );
}
