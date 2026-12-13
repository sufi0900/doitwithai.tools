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
  "FAQ: AI SEO Studio, AEO/GEO, Brand DNA & 90+ Portable Tools | doitwithai.tools";
const pageDescription =
  "Clear answers to frequently asked questions about Do It With AI Tools: Brand DNA Studio, AI Content Writer, AEO & GEO citations, /llms.txt, @graph schema, and 90+ downloadable AI SEO tools.";

export const metadata = {
  title: pageTitle,
  description: pageDescription,
  author: "Sufian Mustafa",
  keywords:
    "Do It With AI FAQ, AI SEO Studio FAQ, AEO vs GEO, llms.txt FAQ, @graph JSON-LD schema, AI Content Writer Google penalty, portable AI SEO tools BYOK",
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    images: [
      {
        url: generateOGImageURL({
          title: "Frequently Asked Questions — AI SEO Studio, AEO & GEO",
          category: "FAQ",
          ctaText: "Explore Answers",
          features: "Studio,Brand DNA,AEO & GEO,90+ Tools",
        }),
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools FAQ — AI SEO Studio, AEO/GEO & Portable Tools",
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
    image: generateOGImageURL({
      title: "Frequently Asked Questions — AI SEO Studio, AEO & GEO",
      category: "FAQ",
      ctaText: "Explore Answers",
      features: "Studio,Brand DNA,AEO & GEO,90+ Tools",
    }),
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
