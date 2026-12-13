import type { Metadata } from "next";
import Script from "next/script";
import { PricingPageClient } from "@/features/pricing/PricingPageClient";

const pageUrl = "https://doitwithai.tools/pricing";
const title = "Pricing | Do It With AI Studio — Free, Starter, Pro & Agency Plans";
const description =
  "Compare Do It With AI Studio plans: Free ($0/mo with 2 monthly E-E-A-T articles), Starter ($9/mo), Pro ($19/mo with full 10-channel Studio unlocked), and Agency ($49/mo for 15 sites).";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Do It With AI Pricing",
    "AI SEO Writer Pricing",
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
    images: ["https://doitwithai.tools/ogimage.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://doitwithai.tools/ogimage.png"],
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
        dateModified: "2026-12-13",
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
            description: "2 E-E-A-T articles/month, 1 connected website, core SEO audits, and 100+ free tools.",
          },
          {
            "@type": "Offer",
            name: "Starter Plan",
            price: "9",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: pageUrl,
            description: "10 E-E-A-T articles/month, AI visuals, keyword clustering, and live SEO workbenches.",
          },
          {
            "@type": "Offer",
            name: "Pro Plan",
            price: "19",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: pageUrl,
            description: "25 E-E-A-T articles/month, 3 websites, 10-channel Social Studio, Email Newsletter, and Editorial Planner.",
          },
          {
            "@type": "Offer",
            name: "Agency Plan",
            price: "49",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: pageUrl,
            description: "75 E-E-A-T articles/month, 15 client websites, full distribution suite, and priority quotas.",
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Can I use Do It With AI Studio for free?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. The Free plan ($0/month) includes 2 complete E-E-A-T articles renewing every month, Brand DNA sync for 1 website, and access to 100+ free browser-based SEO and AI tools with no credit card required.",
            },
          },
          {
            "@type": "Question",
            name: "Are there confusing AI token limits or hidden fees?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Every plan uses clear, transparent action-based monthly quotas for articles, visuals, social packs, and SEO audits, with no token math required.",
            },
          },
          {
            "@type": "Question",
            name: "Can I cancel or switch plans anytime?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Subscriptions are processed securely via Paddle (Merchant of Record) and can be upgraded, downgraded, or canceled anytime from your Studio Usage & Billing portal.",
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
      <Script src="https://cdn.paddle.com/paddle/v2/paddle.js" strategy="lazyOnload" />
      <PricingPageClient />
    </>
  );
}
