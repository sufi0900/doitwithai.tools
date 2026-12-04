import type { Metadata } from "next";
import { WebsiteBuilderFlagshipLanding } from "@/features/website-builder/start/WebsiteBuilderFlagshipLanding";
import { WEBSITE_BUILDER_FAQS } from "@/features/website-builder/start/website-builder-faqs";

export const revalidate = 3600;

const pageUrl = "https://doitwithai.tools/ai-website-builder";
const title =
  "AI Website Builder for Tool Hubs, Blogs & Portfolios | DoItWithAI";
const description =
  "Describe your website and start from one of 16 templates. Build a tool directory, blog, portfolio, or SaaS site, then edit it in Website Studio.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ai website builder",
    "free ai website builder",
    "ai blog website builder",
    "personal brand website builder",
    "3d portfolio website builder",
    "do it with ai website studio",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    siteName: "DoItWithAI.tools",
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


export default function AiWebsiteBuilderPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        name: "DoItWithAI Flagship AI Website Builder & Publishing Studio",
        alternateName: [
          "AI Website Builder",
          "AI Blog Website Builder",
          "DoItWithAI Website Studio",
        ],
        url: pageUrl,
        description,
        applicationCategory: "WebApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://doitwithai.tools",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "AI Website Builder",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: WEBSITE_BUILDER_FAQS.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <WebsiteBuilderFlagshipLanding />
    </>
  );
}
