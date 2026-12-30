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
  "Explore every tool inside Do It With AI Studio: Brand DNA & Knowledge Vault (Selective RAG), 60-Second Expert Interview, Claim Verification Audit, keyword research, AI writing, 1-click WordPress & 8-channel direct social publishing, and SEO audits.";
const featuresOgImage = `https://doitwithai.tools/api/og?${new URLSearchParams({
  v: "2027-01",
  category: "Studio Features",
  title: "11 Connected AI SEO, Content & Social Publishing Modules",
  subtitle:
    "Connect your website once for Brand DNA, Knowledge Vault RAG, WordPress 1-Click, 8-Channel Direct Social Publishing & SEO workbenches.",
  features:
    "Brand DNA & Vault,Live SERP & GSC,WordPress + 8 Socials,3 SEO Workbenches",
  ctaText: "Explore Studio Free",
}).toString()}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Do It With AI Studio Features",
    "AI SEO Platform",
    "Brand Knowledge Vault Selective RAG",
    "60-Second Expert Interview AI Writer",
    "Claim Verification AI Content Writer",
    "Vision AI Proof Images",
    "AI SEO Content Writer",
    "WordPress 1-Click Gutenberg Publishing",
    "Direct 1-Click Social Publishing",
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
          "Overview, Brand DNA, Per-Site Brand Knowledge Vault (PDF, DOCX, URLs, YouTube, Brand Rules & Vision Proof Images) & Live XML Sitemap Sync",
          "Selective Hybrid RAG (pgvector + Postgres FTS) for Zero-Bloat Section Grounding & Cross-Studio Vault Sync",
          "60-Second Voice-to-Text Expert Interview, Per-Article Proof Attachments & Information Gain Gap Matrix",
          "Deterministic Exact-Number Claim Verification Audit & Single-Placement Vision AI Proof Image Auto-Embed",
          "Google Search Console OAuth Sync & 1-Click WordPress Gutenberg Publishing with Automatic Media Library Uploads",
          "Direct 1-Click Social Publishing to 8 Connected Platforms (Facebook Page, Instagram Business, Threads, LinkedIn, Pinterest, Bluesky, YouTube Shorts & TikTok with Pro/Agency MP4 Uploads)",
          "Cannibalization-Free Keyword Research & Semantic Topic Clusters",
          "AI SEO Content Writer with 0-100 Content Score & Built-In Readability Controls",
          "Automatic Sitemap Internal Linking & Live Google SERP Competitor Research",
          "Inline Article AI Diff Editor & 50+ Language Directives",
          "Editable Vector Infographic Studio & AI Editorial Photos",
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
