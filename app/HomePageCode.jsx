import "../components/Hero/critical-hero.css";
import "@/features/homepage/homepage.css";
import dynamic from "next/dynamic";
import Hero from "@/components/Hero";
import HomeVisualShowcaseBand from "@/features/homepage/HomeVisualShowcaseBand";
import { getPromptShowcaseSummary } from "@/features/prompts/prompt-showcase-data";

const HomeDoItAiSection = dynamic(
  () => import("@/features/homepage/HomeDoItAiSection"),
  { ssr: true },
);
const HomeTools = dynamic(() => import("@/features/tool-catalog/HomeTools"), {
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
      <HomeTools />
      <HomeLearning articles={articles} />
      <HomePromptsSection summary={promptSummary} />
      <HomeResources resources={resources} />
      <HomeFounder />
      <HomeClosing />
      <Contact homepage />
    </div>
  );
}
