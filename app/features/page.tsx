import type { Metadata } from "next";
import {
  StudioFeaturesHero,
  StudioFeaturesSectionNav,
} from "@/features/studio-features/StudioFeaturesHero";
import { StudioSuiteExplorer } from "@/features/studio-features/StudioSuiteExplorer";
import {
  IntegrationsSyncFeatureSection,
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
  STUDIO_EXPLORER_TABS,
  STUDIO_FEATURES_FAQS,
} from "@/features/studio-features/studio-features-data";
import s from "@/features/studio-features/studio-features.module.css";

export const revalidate = 3600;

const pageUrl = "https://doitwithai.tools/features";
const title = "Do It With AI Studio Features — Complete AI SEO Platform";
const description =
  "Explore every tool inside Do It With AI Studio: Brand DNA, keyword research, AI content writing, 10 social channels, WordPress publishing, and SEO audits.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Do It With AI Studio Features",
    "AI SEO Platform",
    "AI SEO Content Writer",
    "WordPress 1-Click Gutenberg Publishing",
    "Google Search Console AI SEO Sync",
    "Brand DNA Sitemap Sync",
    "Cannibalization-Free Keyword Research",
    "10-Channel Social Distribution Studio",
    "On-Page Technical Off-Page SEO Workbenches",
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
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: "0",
          highPrice: "79",
          offerCount: "4",
          offers: [
            { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
            { "@type": "Offer", name: "Starter", price: "19", priceCurrency: "USD" },
            { "@type": "Offer", name: "Pro", price: "39", priceCurrency: "USD" },
            { "@type": "Offer", name: "Agency", price: "79", priceCurrency: "USD" },
          ],
        },
        featureList: [
          "Overview, Brand DNA, Live XML Sitemap & Google Search Console OAuth Sync",
          "1-Click WordPress Gutenberg Publishing with Automatic Media Library Uploads & Yoast/Rank Math/AIOSEO Meta Sync",
          "Cannibalization-Free Keyword Research & Semantic Topic Clusters",
          "AI SEO Content Writer with 0-100 Content Score & 4-Color Readability Inspector",
          "Automatic Sitemap Internal Linking & Live Google SERP Competitor Research",
          "Inline Article AI Diff Editor & 50+ Language Directives",
          "Infographic Studio (25 Editable Vector Templates) & AI Editorial Photos",
          ...SOCIAL_PLATFORM_FEATURES.map(
            (p) => `${p.name} Studio (${p.aspectLabel} — ${p.formatTag})`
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
        "@type": "ItemList",
        "@id": `${pageUrl}#pillars`,
        name: "Do It With AI Studio Core Modules",
        itemListElement: STUDIO_EXPLORER_TABS.map((tab, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: tab.title,
          description: tab.tagline,
          url: `https://doitwithai.tools${tab.href}`,
        })),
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
        <IntegrationsSyncFeatureSection />
        <SocialChannelsShowcase />
        <SeoWorkbenchesFeatureSection />
        <WorkspaceOpsFeatureSection />
        <StudioFeaturesFaq faqs={STUDIO_FEATURES_FAQS} />
        <StudioFeaturesClosingCta />
      </main>
    </div>
  );
}
