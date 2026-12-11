import "../components/Hero/critical-hero.css";
import "@/features/homepage/homepage.css";
import dynamic from "next/dynamic";
import Hero from "@/components/Hero";
import HomeVisualShowcaseBand from "@/features/homepage/HomeVisualShowcaseBand";
import EcosystemMarquee from "@/components/EcosystemMarquee";
import { getPromptShowcaseSummary } from "@/features/prompts/prompt-showcase-data";

const HomeDoItAiSection = dynamic(
  () => import("@/features/homepage/HomeDoItAiSection"),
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
const HomeClosing = dynamic(
  () =>
    import("@/features/homepage/HomeSections").then((mod) => mod.HomeClosing),
  { ssr: true },
);
const Contact = dynamic(() => import("@/components/Contact"), { ssr: true });

export default function HomePage({ initialServerData }) {
  const { articles = [], resources = [] } = initialServerData || {};
  const promptSummary = getPromptShowcaseSummary("homepage");
  return (
    <div className="w-full max-w-full overflow-x-clip">
      <Hero />
      <HomeVisualShowcaseBand />
      <HomeDoItAiSection />
      <div className="border-b border-slate-200/80 bg-[#f4f7fc] py-10 dark:border-slate-800/80 dark:bg-[#0B1221]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <EcosystemMarquee heading="One Unified Ecosystem — Click Any Pillar to Explore" />
        </div>
      </div>
      <HomeTools />
      <HomeJourney articles={articles} resources={resources} />
      <HomeLearning articles={articles} />
      <HomePromptsSection summary={promptSummary} />
      <HomeResources resources={resources} />
      <HomeFounder />
      <HomeClosing />
      <Contact homepage />
    </div>
  );
}
