import { SITE_PROFILE_FACTS } from "@/features/site-assistant/config";
import { resolveR2AssetUrl } from "@/lib/asset-url";
import { homepage, HOMEPAGE_FAQS } from "./content";

const origin = "https://doitwithai.tools";

const HOMEPAGE_STUDIO_MODULES = [
  {
    name: "4-Stage Studio Growth Loop (Site Memory, Search Intelligence, Authority Layer & Daily Growth)",
    url: `${origin}/studio`,
  },
  {
    name: "Authority-First AI Content Writer with Live SERP Research & WordPress Publishing",
    url: `${origin}/ai-content-writer`,
  },
  {
    name: "Live SEO Telemetry Workbenches (On-Page, Technical Core Web Vitals & Off-Page Authority)",
    url: `${origin}/studio`,
  },
  {
    name: "Guided 14+ Platform Social & Video Studio with 2027 Playbooks, Media Gates & Direct OAuth Publishing",
    url: `${origin}/studio/social`,
  },
  {
    name: "Private 22-Specialist AI Marketing Team News Feed (Per-Website Proactive Briefs)",
    url: `${origin}/studio/feed`,
  },
  {
    name: "Unified Google Search Console & 14+ Social Growth Tracker with Verifiable Proof Embeds",
    url: `${origin}/studio/growth`,
  },
  {
    name: "30-Day Keyword Research & Multi-Status Editorial Calendar",
    url: `${origin}/studio`,
  },
  {
    name: "Brand-Matched Email Newsletter Studio",
    url: `${origin}/studio/email`,
  },
  {
    name: "950+ Engineered AI SEO & Marketing Prompt Vault",
    url: `${origin}/prompts`,
  },
  {
    name: "100+ Free Browser SEO & Content Utilities",
    url: `${origin}/tools`,
  },
];

export function homepageSchema() {
  const organization = `${origin}/#organization`;
  const person = `${origin}/author/sufian-mustafa#person`;
  const website = `${origin}/#website`;
  const webpage = `${origin}/#webpage`;
  const breadcrumb = `${origin}/#breadcrumb`;
  const heroImage = `${origin}/#hero-image`;
  const heroVideo = `${origin}/#hero-video`;
  const studioApp = `${origin}/studio#app`;
  const faqPage = `${origin}/#faq`;
  const studioModules = `${origin}/#studio-modules`;

  const heroPosterUrl = resolveR2AssetUrl("/images/hero/studio-showcase-poster.webp");
  const heroVideoMp4Url = resolveR2AssetUrl("/images/hero/studio-showcase.mp4");

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organization,
        name: homepage.brand,
        alternateName: [
          "Do It With AI Tools",
          "DoItWithAI",
          "Do It AI",
          "doitwithai.tools",
        ],
        slogan: homepage.brandSlogan,
        url: `${origin}/`,
        logo: {
          "@type": "ImageObject",
          url: `${origin}/icons/apple-touch-icon.png`,
          width: 180,
          height: 180,
        },
        description: homepage.description,
        email: SITE_PROFILE_FACTS.contact.email,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          email: SITE_PROFILE_FACTS.contact.email,
          url: SITE_PROFILE_FACTS.contact.form,
          availableLanguage: ["English"],
        },
        knowsAbout: [
          "Search Engine Optimization",
          "AI Search Optimization",
          "Answer Engine Optimization (AEO)",
          "Generative Engine Optimization (GEO)",
          "Brand Knowledge Vault & Selective Hybrid RAG",
          "E-E-A-T Claim Verification & Information Gain",
          "Brand-Personalized Authority Content",
          "Organic CTR & Conversion CTA Optimization",
          "Business SEO Growth",
          "Technical SEO & Core Web Vitals",
          "On-Page SEO Optimization",
          "Off-Page SEO & Referring Domains",
          "Platform-Native Social & Video Content Strategy",
          "Direct Social Media OAuth Publishing",
          "Verifiable Organic Growth & Effort Analytics",
        ],
        sameAs: SITE_PROFILE_FACTS.social.map(([, url]) => url),
        founder: { "@id": person },
      },
      {
        "@type": "Person",
        "@id": person,
        name: SITE_PROFILE_FACTS.author.name,
        url: SITE_PROFILE_FACTS.author.page,
        jobTitle: "Founder & AI SEO Strategist",
        description: SITE_PROFILE_FACTS.author.description,
        sameAs: [
          SITE_PROFILE_FACTS.author.portfolio,
          "https://github.com/sufi0900",
        ],
        worksFor: { "@id": organization },
        knowsAbout: [
          "AI SEO",
          "Content Strategy",
          "Technical SEO",
          "Generative Engine Optimization",
          "Next.js Web Development",
        ],
      },
      {
        "@type": "WebSite",
        "@id": website,
        name: homepage.brand,
        alternateName: [
          "Do It With AI Tools",
          "DoItWithAI",
          "doitwithai.tools",
        ],
        description: homepage.description,
        url: `${origin}/`,
        publisher: { "@id": organization },
        inLanguage: "en-US",
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${origin}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ImageObject",
        "@id": heroImage,
        url: heroPosterUrl,
        width: 1440,
        height: 960,
        caption: homepage.headline,
      },
      {
        "@type": "VideoObject",
        "@id": heroVideo,
        name: "Do It With AI Studio — Brand-Personalized SEO & Content Workflow Preview",
        description: homepage.heroDescription,
        thumbnailUrl: heroPosterUrl,
        contentUrl: heroVideoMp4Url,
        uploadDate: "2026-12-09T00:00:00Z",
        publisher: { "@id": organization },
      },
      {
        "@type": "SoftwareApplication",
        "@id": studioApp,
        name: "Do It With AI Studio",
        alternateName: [
          "DoItWithAI Studio",
          "Do It With AI SEO & Content Studio",
        ],
        url: `${origin}/studio`,
        description:
          "Brand-aware, authority-first AI SEO and Content Studio connected to your real business website, sitemap, and Google Search Console. Unifies a 4-stage Studio growth loop, live On-Page/Technical (Core Web Vitals & crawl efficiency)/Off-Page SEO workbenches, brand-personalized E-E-A-T content with automatic sitemap internal links and business CTAs, 1-click WordPress Gutenberg publishing, a Guided 14+ Platform Social & Video Studio with direct OAuth integrations, a private 22-specialist AI Marketing Team Feed, a daily GSC + Social Growth & Effort Tracker with verifiable website embeds, a 30-day editorial calendar, Studio Copilot, 950+ prompts, and 100+ free SEO tools.",
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "AI SEO & Content Marketing Studio",
        operatingSystem: "Web",
        browserRequirements: "Requires JavaScript. Modern web browser.",
        screenshot: heroPosterUrl,
        softwareHelp: {
          "@type": "WebPage",
          url: `${origin}/guides`,
        },
        audience: {
          "@type": "BusinessAudience",
          audienceType:
            "Founders, Content Marketers, SEO Specialists, Bloggers, and Digital Agencies",
        },
        featureList: [
          "Website, Sitemap, Brand DNA & Per-Site Brand Knowledge Vault (PDF, DOCX, URLs, YouTube & Vision Proof Images)",
          "Selective Hybrid RAG (pgvector + Postgres FTS) for Zero-Bloat Section Grounding",
          "60-Second Voice-to-Text Expert Interview, Information Gain Gap Matrix & Deterministic Claim Verification Audit",
          "Live Google Search Console Performance, Striking-Distance & CTR Diagnostics",
          "30-Day Keyword Research, Topical Clustering & Multi-Status Editorial Calendar",
          "Brand-Aware Authority Content Writer with Live SERP Research, Sitemap Internal Links & Built-In Business CTAs",
          "Single-Placement Vision AI Proof Images, AI Photography, 1200x630 Covers & Editable SVG Infographics",
          "1-Click WordPress Gutenberg Publishing with Automatic Media Library Uploads",
          "Live SEO Telemetry: On-Page Content, Technical Core Web Vitals & Off-Page Authority Workbenches",
          "Guided 14+ Platform Social & Video Studio with Platform DNA Audits, Grounded Post Ideas, Media Gates & 8-Channel Direct OAuth Publishing",
          "Private 22-Specialist AI Marketing Team News Feed (9 Core SEO/Content/Growth Specialists + 13 Platform Leads per Website)",
          "Unified Daily Growth & Effort Tracker (Google Search Console + 14+ Social Platforms, Daily Gain/Drop Alerts, SHA-256 Receipts & Live Proof Embeds)",
          "Brand-Matched Email Newsletter Studio, DoIt AI Studio Copilot, 950+ SEO Prompt Vault & 100+ Free Browser SEO Tools",
        ],
        isAccessibleForFree: true,
        offers: {
          "@type": "AggregateOffer",
          lowPrice: "0",
          highPrice: "49",
          offerCount: "4",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: `${origin}/pricing`,
          offers: [
            {
              "@type": "Offer",
              name: "Free Plan",
              price: "0",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Starter Plan",
              price: "9",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Pro Plan",
              price: "19",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
            {
              "@type": "Offer",
              name: "Agency Plan",
              price: "49",
              priceCurrency: "USD",
              availability: "https://schema.org/InStock",
              url: `${origin}/pricing`,
            },
          ],
        },
        creator: { "@id": organization },
        publisher: { "@id": organization },
      },
      {
        "@type": "FAQPage",
        "@id": faqPage,
        mainEntity: HOMEPAGE_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumb,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${origin}/`,
          },
        ],
      },
      {
        "@type": "WebPage",
        "@id": webpage,
        name: homepage.title,
        headline: homepage.headline,
        description: homepage.description,
        url: `${origin}/`,
        isPartOf: { "@id": website },
        about: { "@id": organization },
        publisher: { "@id": organization },
        primaryImageOfPage: { "@id": heroImage },
        video: { "@id": heroVideo },
        breadcrumb: { "@id": breadcrumb },
        inLanguage: "en-US",
        dateModified: "2026-12-30",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["#hero-heading", "#hero-description"],
        },
        mainEntity: { "@id": studioApp },
        hasPart: [
          { "@id": faqPage },
          { "@id": studioModules },
        ],
      },
      {
        "@type": "ItemList",
        "@id": studioModules,
        name: "Do It With AI Studio Homepage Modules",
        itemListElement: HOMEPAGE_STUDIO_MODULES.map((mod, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: mod.name,
          url: mod.url,
        })),
      },
    ],
  };
}
