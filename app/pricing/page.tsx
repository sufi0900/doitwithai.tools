import type { Metadata } from "next";
import { PricingPageClient } from "@/features/pricing/PricingPageClient";

const pageUrl = "https://doitwithai.tools/pricing";
const title = "Pricing | Do It With AI Studio — Free, Starter, Pro & Agency Plans";
const description =
  "Compare Do It With AI Studio plans: Free ($0/mo with 2 articles, WordPress 1-click publishing, 1 direct social channel & GSC sync), Starter ($9/mo, 20,000 words, 3 direct social channels), Pro ($19/mo, 87,500 words, all 8 direct social channels + Shorts/TikTok MP4), and Agency ($49/mo, 337,500 words across 15 sites).";
const pricingOgImage = `https://doitwithai.tools/api/og?${new URLSearchParams({
  v: "2027-01",
  category: "Transparent Studio Pricing",
  title: "Start Free. Scale With Starter $9, Pro $19 & Agency $49",
  subtitle:
    "WordPress 1-click publishing, Google Search Console sync, Brand Knowledge Vault, and 8-channel direct social publishing included.",
  features:
    "Free Plan Forever,WordPress Included,8 Direct Social Channels,No Credit Card",
  ctaText: "Compare Plans",
}).toString()}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Do It With AI Pricing",
    "AI SEO Writer Pricing",
    "WordPress AI Auto Publisher Plans",
    "Direct 1-Click Social Publishing AI Studio",
    "Google Search Console AI SEO Tool",
    "AI Content Studio Plans",
    "Free AI SEO Content Writer",
    "Agency AI Content Suite",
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
    siteName: "Do It With AI",
    images: [
      {
        url: pricingOgImage,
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
    images: [pricingOgImage],
  },
};

function PricingSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: title,
        description,
        isPartOf: { "@id": "https://doitwithai.tools/#website" },
        breadcrumb: { "@id": `${pageUrl}#breadcrumbs` },
        inLanguage: "en-US",
        dateModified: "2026-12-30",
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumbs`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools/" },
          { "@type": "ListItem", position: 2, name: "Pricing", item: pageUrl },
        ],
      },
      {
        "@type": ["SoftwareApplication", "WebApplication"],
        "@id": `${pageUrl}#software`,
        name: "Do It With AI Studio",
        url: "https://doitwithai.tools/studio",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: [
          {
            "@type": "Offer",
            name: "Free Plan",
            price: "0",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: pageUrl,
            description:
              "2 articles/month (up to 2,400 words total), 2 Brand Knowledge Vault assets/site, 60-Second Expert Interview, Deterministic Claim Verification Audit, 1-click WordPress Gutenberg publishing, 1 direct social channel (4 live publishes/mo), Google Search Console live sync (top 5 queries), 1 connected website, and 100+ free SEO tools.",
          },
          {
            "@type": "Offer",
            name: "Starter Plan",
            price: "9",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: pageUrl,
            description:
              "10 articles/month (up to 20,000 words total), 10 Brand Knowledge Vault assets/site with Hybrid Vector RAG, 60-Second Expert Interview, Deterministic Claim Verification Audit, 1-click WordPress publishing, 3 direct social channels (30 live publishes/mo), full Google Search Console insights, 30 AI visuals, keyword clustering, and live SEO audits.",
          },
          {
            "@type": "Offer",
            name: "Pro Plan",
            price: "19",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: pageUrl,
            description:
              "25 articles/month (up to 87,500 words total), 30 Brand Knowledge Vault assets/site with Hybrid Vector RAG, Vision AI Proof Images (1x auto-embed), Cross-Studio Vault Sync, Voice-to-Text Expert Interview, Live Google SERP competitor gap research, 3 connected websites, 1-click WordPress publishing, all 8 direct social publishing channels (150 live publishes/mo + 15 YouTube Shorts & TikTok MP4 uploads up to 25 MB), 14-mode Social & Video Strategist with Visual/Video Blueprints & Vector PDF Carousels, 150 Neutral Content Authority (CA/PCA) Receipts & Grit Miner verifications/mo, Email Newsletter, and Editorial Planner.",
          },
          {
            "@type": "Offer",
            name: "Agency Plan",
            price: "49",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: pageUrl,
            description:
              "75 articles/month (up to 337,500 words total), 100 Brand Knowledge Vault assets/site with Hybrid Vector RAG, Vision AI Proof Images, Cross-Studio Vault Sync, Live Google SERP research, 15 client websites, 1-click WordPress publishing, all 8 direct social publishing channels per site (500 live publishes/mo + 50 YouTube Shorts & TikTok MP4 uploads up to 35 MB), full Google Search Console insights, 14-mode Social & Video Strategist with 500 Content Authority (CA/PCA) Receipts & Grit Miner verifications/mo, and priority quotas.",
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Does the Free plan really include WordPress publishing and Search Console?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Free accounts get 2 complete articles per month (up to 2,400 words total), 1-click WordPress Gutenberg publishing with automatic Media Library image uploads, and Google Search Console sync (top 5 live queries and pages) on 1 website — renewing every month with no credit card.",
            },
          },
          {
            "@type": "Question",
            name: "Which plans include Live Google SERP & Real-Time Web Research?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Free and Starter plans use Standard Studio Research powered by your connected website's Brand DNA, live XML sitemap internal linking, brief directives, and verified public references. Pro and Agency plans unlock Live Google SERP & Real-Time Web Research with live competitor H2 & word-count gap analysis, People Also Ask questions, and real-time authoritative web citations.",
            },
          },
          {
            "@type": "Question",
            name: "How do the Brand Knowledge Vault, Expert Interview, and Claim Verification Audit work across tiers?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Every plan—including Free—includes the 60-Second Expert Interview, per-article proof attachments, and the deterministic exact-number Claim Verification Audit. Free includes 2 Brand Knowledge Vault assets/site (Keyword RAG), Starter expands to 10 assets/site with Hybrid Vector RAG, Pro unlocks 30 assets/site plus Vision AI Proof Images (auto-placed once) and Cross-Studio Vault Sync, and Agency scales to 100 assets/site across 15 client domains.",
            },
          },
          {
            "@type": "Question",
            name: "How does monthly word capacity work across plans?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Free covers up to 2,400 words/month (2 articles), Starter covers up to 20,000 words/month (10 articles), Pro covers up to 87,500 words/month (25 in-depth articles), and Agency covers up to 337,500 words/month (75 pillar guides).",
            },
          },
          {
            "@type": "Question",
            name: "How does Direct 1-Click Social Publishing work across plans?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Connect your social accounts once under Studio → Integrations to publish posts, infographics, and vertical videos directly from Studio without a separate scheduler. Free includes 1 connected channel (4 live publishes/mo), Starter includes 3 channels (30 live publishes/mo), Pro unlocks all 8 platforms (Facebook Page, Instagram Business, Threads, LinkedIn, Pinterest, Bluesky, YouTube Shorts, and TikTok) with 150 live publishes/mo and 15 MP4 video uploads/mo (up to 25 MB), and Agency scales to 500 live publishes/mo and 50 MP4 uploads/mo (up to 35 MB) across 15 sites.",
            },
          },
          {
            "@type": "Question",
            name: "Can I cancel or switch plans anytime?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Subscriptions are processed securely via Creem (Merchant of Record) and can be upgraded, downgraded, or canceled anytime from your Studio Usage & Billing portal, backed by our 14-day refund policy.",
            },
          },
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  );
}

export default function PricingPage() {
  return (
    <>
      <PricingSchema />
      <PricingPageClient />
    </>
  );
}
