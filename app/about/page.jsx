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
  v: "2027-01",
  title:
    "About Do It With AI — Authority-First AI Content, SEO Studio & 100+ Free Tools",
  subtitle:
    "Built by Sufian Mustafa to replace generic AI filler with Brand DNA, Knowledge Vault RAG, verified claims, and 1-click publishing.",
  category: "Our Mission",
  ctaText: "Explore Our Story",
  features:
    "Brand Knowledge Vault,WordPress 1-Click,8-Channel Social,Search Console Sync",
});

export const metadata = {
  title: "About Do It With AI — Our Story, Mission & All-in-One SEO Studio",
  description:
    "Discover the mission behind Do It With AI: an all-in-one Authority Content & SEO Studio with 1-click WordPress publishing, live Google Search Console sync, connected-site SEO audits, and 100+ free browser tools.",
  authors: [{ name: "Sufian Mustafa", url: `${BASE_URL}/author/sufian-mustafa` }],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "About Do It With AI — Our Story, Mission & All-in-One SEO Studio",
    description:
      "Meet the creator and mission behind Do It With AI: high-authority E-E-A-T content writing, 1-click WordPress publishing, live Google Search Console sync, connected-site SEO audits, and 100+ free tools.",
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
      "Authority-first AI content writing, 1-click WordPress Gutenberg publishing, live Google Search Console sync, connected-site SEO audits, and 100+ free browser tools.",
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
          "The story, mission, and editorial standards behind Do It With AI — an all-in-one Authority Content Studio combining Brand DNA, a per-site Brand Knowledge Vault (Selective Hybrid RAG), 60-Second Expert Interviews, deterministic Claim Verification, 1-click WordPress publishing, live Google Search Console sync, SEO workbenches, and 100+ free browser tools.",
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
          "Authority-first AI Content & SEO Studio uniting Brand DNA, per-site Brand Knowledge Vault (Selective Hybrid RAG), 60-Second Expert Interviews, Vision AI proof images, deterministic Claim Verification, 1-click WordPress Gutenberg publishing, direct 1-click publishing to 8 social channels, live Google Search Console sync, On-Page/Technical/Off-Page SEO workbenches, Do It AI, and 100+ free browser SEO tools.",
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
              text: "Do It With AI is an all-in-one Authority Content & SEO Studio built for Google and AI search. It combines Brand-DNA-grounded E-E-A-T content writing, 1-click WordPress Gutenberg publishing with auto-uploaded visuals, live Google Search Console sync, connected-site On-Page/Technical/Off-Page and Keyword SEO workbenches, 10+ channel social distribution, the Do It AI strategist agent, and 100+ free browser SEO tools.",
            },
          },
          {
            "@type": "Question",
            name: "How is Do It With AI different from generic AI writing tools?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Instead of generating thin, generic drafts from blank prompts, Do It With AI grounds every article in your connected Brand DNA, per-site Brand Knowledge Vault (PDFs, DOCX, URLs, YouTube transcripts & proof screenshots via Selective Hybrid RAG), a 60-Second Expert Interview, and a deterministic exact-number Claim Verification Audit—then publishes directly to WordPress and 8 connected social channels (Facebook, Instagram, Threads, LinkedIn, Pinterest, Bluesky, YouTube Shorts, and TikTok) in 1 click.",
            },
          },
          {
            "@type": "Question",
            name: "Can I use Do It With AI tools for free or run them locally?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Start free in Do It With AI Studio with 2 monthly articles, 1-click WordPress publishing, and live Google Search Console sync—plus access 100+ free browser SEO tools, many downloadable as portable offline .ZIP packages.",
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
