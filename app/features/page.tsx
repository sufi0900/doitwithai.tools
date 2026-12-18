import type { Metadata } from "next";
import { StudioFeaturesHero, StudioFeaturesSectionNav } from "@/features/studio-features/StudioFeaturesHero";
import { StudioSuiteExplorer } from "@/features/studio-features/StudioSuiteExplorer";
import {
  KeywordResearchFeatureSection,
  SeoWorkbenchesFeatureSection,
  StudioFeaturesClosingCta,
  WorkspaceOpsFeatureSection,
  WriterDeepDiveFeatureSection,
} from "@/features/studio-features/StudioFeatureSections";
import { SocialChannelsShowcase } from "@/features/studio-features/SocialChannelsShowcase";
import { StudioFeaturesFaq } from "@/features/studio-features/StudioFeaturesFaq";
import {
  SOCIAL_PLATFORM_FEATURES,
  STUDIO_FEATURES_FAQS,
} from "@/features/studio-features/studio-features-data";
import s from "@/features/studio-features/studio-features.module.css";

export const revalidate = 3600;

const pageUrl = "https://doitwithai.tools/features";
const title =
  "Do It With AI Studio Features — AI SEO, WordPress 1-Click Publishing & Search Console Sync";
const description =
  "Explore every feature inside Do It With AI Studio: Brand DNA & Sitemap Sync, Live Google Search Console Sync, Cannibalization-Free Keyword Research, E-E-A-T Content Writer with 1-Click WordPress Gutenberg Publishing, Infographic Studio, 10 Social & Video Channels, Email Newsletter, SEO Workbenches, Editorial Planner, Prompt Vault, and DoIt AI.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "AI SEO Studio Features",
    "E-E-A-T Content Writer",
    "WordPress 1-Click Gutenberg Publishing",
    "Google Search Console AI SEO Sync",
    "Brand DNA Sitemap Sync",
    "Cannibalization-Free Keyword Research",
    "10-Channel Social Distribution Studio",
    "On-Page Technical Off-Page SEO Workbenches",
    "Do It With AI Studio",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    images: ["https://doitwithai.tools/ogimage.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://doitwithai.tools/ogimage.png"],
  },
};

function StudioFeaturesSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#studio`,
        name: "Do It With AI Studio",
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web browser",
        featureList: [
          "Overview, Brand DNA, Live XML Sitemap & Google Search Console OAuth Sync",
          "1-Click WordPress Gutenberg Publishing with Automatic Media Library Uploads & SEO Meta Sync",
          "Cannibalization-Free Keyword Research & Semantic Topic Clusters",
          "Flagship Google E-E-A-T Content Writer with 0-100 Content Score",
          "Automatic Sitemap Internal Linking & Verified External Citations",
          "Inline Article AI Diff Editor & 50+ Language Author Prompts",
          "Infographic Studio (25 Editable Vector Templates) & AI Editorial Photos",
          ...SOCIAL_PLATFORM_FEATURES.map(
            (p) => `${p.name} Studio (${p.aspectLabel} — ${p.formatTag})`,
          ),
          "Email Newsletter Studio with HTML Export & Header Infographics",
          "On-Page SEO & AI Citation (AEO/GEO) Workbench (36+ Signals)",
          "Technical SEO & Core Web Vitals Workbench (LCP, INP, CLS, AI Bots, Schema)",
          "Off-Page SEO, Backlink Radar & PR Outreach CRM Workbench",
          "Editorial Planner & Publishing Calendar",
          "950+ Curated Variable-Driven SEO Prompt Vault",
          "DoIt AI Brand Strategist Copilot",
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumbs`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://doitwithai.tools/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Studio Features",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: STUDIO_FEATURES_FAQS.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: {
            "@type": "Answer",
            text: answer,
          },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export default function StudioFeaturesPage() {
  return (
    <div className={s.page}>
      <StudioFeaturesSchema />
      <StudioFeaturesHero />
      <StudioFeaturesSectionNav />
      <main className={s.container}>
        <StudioSuiteExplorer />
        <KeywordResearchFeatureSection />
        <WriterDeepDiveFeatureSection />
        <SocialChannelsShowcase />
        <SeoWorkbenchesFeatureSection />
        <WorkspaceOpsFeatureSection />
        <StudioFeaturesFaq faqs={STUDIO_FEATURES_FAQS} />
        <StudioFeaturesClosingCta />
      </main>
    </div>
  );
}
