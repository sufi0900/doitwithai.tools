import React from "react";
import FAQComponent from "./FAQClient";
import { faqsData } from "./faqs";

function getBaseUrl() {
  if (process.env.NODE_ENV === "production") {
    return "https://doitwithai.tools";
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

function generateOGImageURL(params) {
  const baseURL = `${getBaseUrl()}/api/og`;
  const searchParams = new URLSearchParams(params);
  return `${baseURL}?${searchParams.toString()}`;
}

const pageTitle =
  "FAQ: Authority AI SEO Studio, Brand Knowledge Vault, AEO/GEO & 100+ Tools | doitwithai.tools";
const pageDescription =
  "Clear answers about Do It With AI Studio: Brand Knowledge Vault (Selective Hybrid RAG), 60-Second Expert Interview, Claim Verification Audit, AEO & GEO citations, /llms.txt, @graph schema, and 100+ free AI SEO tools.";

export const metadata = {
  title: pageTitle,
  description: pageDescription,
  author: "Sufian Mustafa",
  keywords:
    "Do It With AI FAQ, AI SEO Studio FAQ, Brand Knowledge Vault RAG, 60-Second Expert Interview AI Writer, Claim Verification Audit, AEO vs GEO, llms.txt FAQ, @graph JSON-LD schema, portable AI SEO tools BYOK",
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    images: [
      {
        url: generateOGImageURL({
          v: "2027-01",
          title: "Frequently Asked Questions — Authority AI SEO Studio, AEO & GEO",
          subtitle:
            "Answers on Brand Knowledge Vault RAG, 60-Second Expert Interviews, 8-channel direct social publishing & 100+ free tools.",
          category: "FAQ & Answers",
          ctaText: "Explore Answers",
          features: "Knowledge Vault,Claim Audit,8 Direct Socials,100+ Tools",
        }),
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools FAQ — Authority AI SEO Studio, Brand Knowledge Vault & 100+ Tools",
      },
    ],
    url: `${getBaseUrl()}/faq`,
    type: "website",
    siteName: "doitwithai.tools",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: [
      generateOGImageURL({
        v: "2027-01",
        title: "Frequently Asked Questions — Authority AI SEO Studio, AEO & GEO",
        subtitle:
          "Answers on Brand Knowledge Vault RAG, 60-Second Expert Interviews, 8-channel direct social publishing & 100+ free tools.",
        category: "FAQ & Answers",
        ctaText: "Explore Answers",
        features: "Knowledge Vault,Claim Audit,8 Direct Socials,100+ Tools",
      }),
    ],
  },
  robots: "index, follow",
  alternates: {
    canonical: `${getBaseUrl()}/faq`,
  },
};

export default function FAQPage() {
  const baseUrl = getBaseUrl();
  const graphSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${baseUrl}/faq#faqpage`,
        url: `${baseUrl}/faq`,
        name: pageTitle,
        description: pageDescription,
        mainEntity: faqsData.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${baseUrl}/faq#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${baseUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "FAQ",
            item: `${baseUrl}/faq`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(graphSchema).replace(/</g, "\\u003c"),
        }}
      />
      <FAQComponent />
    </>
  );
}
