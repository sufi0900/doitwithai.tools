import "../components/Hero/critical-hero.css";
import "@/features/homepage/homepage.css";
import dynamic from "next/dynamic";
import Hero from "@/components/Hero";

const HomeHowStudioWorks = dynamic(
  () =>
    import("@/features/homepage/HomeStudioConversionSections").then(
      (mod) => mod.HomeHowStudioWorks,
    ),
  { ssr: true },
);
const HomeVisualShowcaseBand = dynamic(
  () => import("@/features/homepage/HomeVisualShowcaseBand"),
  { ssr: true },
);
const HomeDoItAiSection = dynamic(
  () => import("@/features/homepage/HomeDoItAiSection"),
  { ssr: true },
);
const HomeStudioComparison = dynamic(
  () =>
    import("@/features/homepage/HomeStudioConversionSections").then(
      (mod) => mod.HomeStudioComparison,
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

export default function HomePage() {
  return (
    <div className="w-full max-w-full overflow-x-clip">
      <Hero />
      <div style={belowFoldStyle(380)}>
        <HomeHowStudioWorks />
      </div>
      <div style={belowFoldStyle(760)}>
        <HomeVisualShowcaseBand />
      </div>
      <div style={belowFoldStyle(600)}>
        <HomeDoItAiSection />
      </div>
      <div style={belowFoldStyle(560)}>
        <HomeStudioComparison />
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
