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
import { TeamFeedAndGrowthFeatureSection } from "@/features/studio-features/TeamFeedAndGrowthFeatureSection";
import { StudioFeaturesFaq } from "@/features/studio-features/StudioFeaturesFaq";
import {
  SOCIAL_PLATFORM_FEATURES,
  STUDIO_EXPLORER_TABS,
  STUDIO_FEATURES_FAQS,
} from "@/features/studio-features/studio-features-data";
import s from "@/features/studio-features/studio-features.module.css";

export const revalidate = 3600;

const pageUrl = "https://doitwithai.tools/features";
const title = "Do It With AI Studio Features — 2027 Authority SEO & Social OS";
const description =
  "Explore all 14 connected modules inside Do It With AI Studio: Brand Knowledge Vault (Selective RAG), 60-Second Expert Interview, Claim Verification, AI Content Writer, WordPress 1-Click, Guided 14+ Social Studio, 22-Agent AI Team Feed, Unified GSC + Social Growth Tracker, and 3 Live SEO Workbenches.";
const featuresOgImage = `https://doitwithai.tools/api/og?${new URLSearchParams({
  v: "2027-02",
  category: "Studio Features · 2027",
  title: "14 Connected Authority SEO, Social & Growth Modules",
  subtitle:
    "Brand Knowledge Vault RAG, Authority Writer, Guided 14+ Social Studio, 22-Agent AI Team Feed & Daily GSC Growth Tracker.",
  features:
    "Brand Vault RAG,Guided 14+ Socials,22-Agent Team Feed,GSC + SHA-256 Growth",
  ctaText: "Explore Studio Free",
}).toString()}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Do It With AI Studio Features",
    "Authority-First AI SEO Platform",
    "Brand Knowledge Vault Selective RAG",
    "60-Second Expert Interview AI Writer",
    "Claim Verification AI Content Writer",
    "Vision AI Proof Images",
    "AI SEO Content Writer",
    "WordPress 1-Click Gutenberg Publishing",
    "Guided 14-Platform Social & Video Studio",
    "Private 22-Agent AI Marketing Team News Feed",
    "Unified GSC & Social Growth Tracker",
    "SHA-256 Verifiable Growth Embeds",
    "Cannibalization-Free Keyword Research",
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
    images: [
      {
        url: featuresOgImage,
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [featuresOgImage],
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
          highPrice: "49",
          offerCount: "4",
          url: "https://doitwithai.tools/pricing",
          offers: [
            { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
            { "@type": "Offer", name: "Starter", price: "9", priceCurrency: "USD", availability: "https://schema.org/InStock" },
            { "@type": "Offer", name: "Pro", price: "19", priceCurrency: "USD", availability: "https://schema.org/InStock" },
            { "@type": "Offer", name: "Agency", price: "49", priceCurrency: "USD", availability: "https://schema.org/InStock" },
          ],
        },
        featureList: [
          "Brand DNA, Per-Site Brand Knowledge Vault (PDF, DOCX, URLs, YouTube, Brand Rules & Vision Proof Images) & Live XML Sitemap Sync",
          "Selective Hybrid RAG (pgvector + Postgres FTS) for Zero-Bloat Section Grounding & Cross-Studio Vault Sync",
          "60-Second Voice-to-Text Expert Interview, Per-Article Proof Attachments & Information Gain Gap Matrix",
          "Deterministic Exact-Number Claim Verification Audit & Single-Placement Vision AI Proof Image Auto-Embed",
          "Google Search Console OAuth Sync & 1-Click WordPress Gutenberg Publishing with Automatic Media Library Uploads & Yoast/Rank Math/AIOSEO Sync",
          "Guided 14+ Social & Video Strategist Studio (3-Stage Platform DNA, Idea Cards, Authority Composer, 8 Direct OAuth + 6 Copy-Native Playbooks)",
          "Private Per-Website 22-Specialist AI Marketing Team News Feed OS with Concept B 3D Cards & Unified Plan Channel Gating",
          "Unified Growth & Daily Effort Tracker (GSC + 14 Socials Daily +Gain/-Drop Ledger, 28-Day Heatmap & 4-Channel SHA-256 Verifiable Embeds)",
          "Cannibalization-Free Keyword Research & Semantic Topic Clusters",
          "AI SEO Content Writer with 0-100 Content Score, Built-In Readability Controls & Automatic Section Vector Infographics",
          "Inline Article AI Diff Editor, AI Editorial Photography & 50+ Languages (Full RTL)",
          ...SOCIAL_PLATFORM_FEATURES.map(
            (p) => `${p.name} Strategist (${p.aspectLabel} — ${p.formatTag})`
          ),
          "Auto-Drafted Brand-Matched Email Newsletter Studio with Clean HTML Export",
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
        <TeamFeedAndGrowthFeatureSection />
        <SeoWorkbenchesFeatureSection />
        <WorkspaceOpsFeatureSection />
        <StudioFeaturesFaq faqs={STUDIO_FEATURES_FAQS} />
        <StudioFeaturesClosingCta />
      </main>
    </div>
  );
}
