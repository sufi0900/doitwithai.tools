import "../components/Hero/critical-hero.css";
import "@/features/homepage/homepage.css";
import dynamic from "next/dynamic";
import Hero from "@/components/Hero";
import { getPromptShowcaseSummary } from "@/features/prompts/prompt-showcase-data";

const HomeVisualShowcaseBand = dynamic(
  () => import("@/features/homepage/HomeVisualShowcaseBand"),
  { ssr: true },
);
const HomeDoItAiSection = dynamic(
  () => import("@/features/homepage/HomeDoItAiSection"),
  { ssr: true },
);
const EcosystemMarquee = dynamic(
  () => import("@/components/EcosystemMarquee"),
  { ssr: true },
);
const HomeTools = dynamic(() => import("@/features/tool-catalog/HomeTools"), {
  ssr: true,
});
const HomeJourney = dynamic(() => import("@/features/homepage/HomeJourney"), {
  ssr: true,
});
const HomeLearning = dynamic(
  () =>
    import("@/features/homepage/HomeSections").then((mod) => mod.HomeLearning),
  { ssr: true },
);
const HomePromptsSection = dynamic(
  () => import("@/features/homepage/HomePromptsSection"),
  { ssr: true },
);
const HomeResources = dynamic(
  () => import("@/features/homepage/HomeResources"),
  { ssr: true },
);
const HomeFounder = dynamic(
  () =>
    import("@/features/homepage/HomeSections").then((mod) => mod.HomeFounder),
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

export default function HomePage({ initialServerData }) {
  const { articles = [], resources = [] } = initialServerData || {};
  const promptSummary = getPromptShowcaseSummary("homepage");
  return (
    <div className="w-full max-w-full overflow-x-clip">
      <Hero />
      <div style={belowFoldStyle(760)}>
        <HomeVisualShowcaseBand />
      </div>
      <div style={belowFoldStyle(640)}>
        <HomeDoItAiSection />
      </div>
      <div
        style={belowFoldStyle(220)}
        className="border-b border-slate-200/80 bg-[#f4f7fc] py-10 dark:border-slate-800/80 dark:bg-[#0B1221]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <EcosystemMarquee heading="One Unified Ecosystem — Click Any Pillar to Explore" />
        </div>
      </div>
      <div style={belowFoldStyle(780)}>
        <HomeTools />
      </div>
      <div style={belowFoldStyle(680)}>
        <HomeJourney articles={articles} resources={resources} />
      </div>
      <div style={belowFoldStyle(640)}>
        <HomeLearning articles={articles} />
      </div>
      <div style={belowFoldStyle(620)}>
        <HomePromptsSection summary={promptSummary} />
      </div>
      <div style={belowFoldStyle(620)}>
        <HomeResources resources={resources} />
      </div>
      <div style={belowFoldStyle(520)}>
        <HomeFounder />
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
