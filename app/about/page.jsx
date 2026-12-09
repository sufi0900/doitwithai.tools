import React from "react";
import AboutPageContent from "@/features/about/AboutPageContent";

export const revalidate = 3600;

const BASE_URL = "https://doitwithai.tools";
const PAGE_URL = `${BASE_URL}/about`;

function generateOGImageURL(params) {
  const searchParams = new URLSearchParams(params);
  return `${BASE_URL}/api/og?${searchParams.toString()}`;
}

const ogImageUrl = generateOGImageURL({
  title:
    "About Do It With AI — Authority-First AI Content, SEO Studio & 90+ Free Tools",
  category: "Our Mission",
  ctaText: "Explore Our Story",
  features: "Brand DNA Studio,Full SEO Suite,10+ Social Channels",
});

export const metadata = {
  title: "About Do It With AI — Our Story, Mission & All-in-One SEO Studio",
  description:
    "Discover the mission behind Do It With AI: replacing generic AI content with an all-in-one Authority Content Studio, connected-site On-Page/Technical/Off-Page SEO, and 90+ free local tools.",
  authors: [{ name: "Sufian Mustafa", url: `${BASE_URL}/author/sufian-mustafa` }],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "About Do It With AI — Our Story, Mission & All-in-One SEO Studio",
    description:
      "Meet the creator and mission behind Do It With AI: high-authority E-E-A-T content writing, connected-site Technical & Off-Page SEO, 10+ channel distribution, and 90+ portable tools.",
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: "About Do It With AI — Authority-First AI Content & SEO Studio",
      },
    ],
    url: PAGE_URL,
    type: "website",
    siteName: "Do It With AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Do It With AI — Our Story, Mission & All-in-One SEO Studio",
    description:
      "Replacing generic AI content with Brand-DNA authority writing, connected-site SEO workbenches, and 90+ local-first tools.",
    images: [ogImageUrl],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function AboutPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${PAGE_URL}#aboutpage`,
        name: "About Do It With AI",
        url: PAGE_URL,
        description:
          "The story, mission, and editorial standards behind Do It With AI — an all-in-one Authority Content Studio, On-Page/Technical/Off-Page SEO platform, Do It AI agent, and 90+ free portable tools.",
        mainEntity: { "@id": `${BASE_URL}/#organization` },
        breadcrumb: { "@id": `${PAGE_URL}#breadcrumb` },
      },
      {
        "@type": "Organization",
        "@id": `${BASE_URL}/#organization`,
        name: "Do It With AI",
        alternateName: "doitwithai.tools",
        url: BASE_URL,
        logo: `${BASE_URL}/logoForHeader.png`,
        description:
          "Authority-first AI Content & SEO Studio uniting Brand DNA authoring, On-Page, Technical, Off-Page, and Keyword SEO workbenches, 10+ channel social distribution, Do It AI, and 90+ local-first SEO tools.",
        founder: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: `${BASE_URL}/author/sufian-mustafa`,
          jobTitle: "Founder, Full-Stack Developer & AI SEO Strategist",
        },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: "sufianmustafa0900@gmail.com",
          url: `${BASE_URL}/contact`,
          areaServed: "Worldwide",
          availableLanguage: ["en"],
        },
        sameAs: [
          "https://x.com/doitwithaitools",
          "https://www.facebook.com/profile.php?id=61579751720695&mibextid=ZbWKwL",
          "https://www.linkedin.com/company/do-it-with-ai-tools",
          "https://www.pinterest.com/doitwithai/",
          "https://www.tiktok.com/@doitwithai.tools",
          "https://www.youtube.com/@doitwithaitools",
          "https://www.instagram.com/doitwithaitools/",
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${BASE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "About",
            item: PAGE_URL,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "What is Do It With AI?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Do It With AI is an all-in-one Authority Content & SEO Studio built for Google and AI search. It combines Brand-DNA-grounded E-E-A-T content writing, connected-site On-Page, Technical, Off-Page, and Keyword SEO workbenches, 10+ channel social distribution, the Do It AI strategist agent, and 90+ free downloadable local SEO tools.",
            },
          },
          {
            "@type": "Question",
            name: "How is Do It With AI different from generic AI writing tools?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Instead of generating thin, generic drafts from blank prompts, Do It With AI syncs your Brand DNA, product facts, and live sitemap to score articles on 90-point Core SEO + 10-point E-E-A-T signals, pairs writing with deterministic Technical and Off-Page SEO workbenches, and repurposes published pieces natively across 10+ social and email channels.",
            },
          },
          {
            "@type": "Question",
            name: "Can I use Do It With AI tools for free or run them locally?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. You can start free in the AI Studio and access our library of 90+ portable SEO tools, templates, and prompts—many downloadable as standalone .ZIP packages that run privately and offline directly inside your browser.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <AboutPageContent />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
