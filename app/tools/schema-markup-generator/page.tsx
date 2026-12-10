import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import SchemaGeneratorClient from "@/features/schema-generator/components/SchemaGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/schema-markup-generator";

export const metadata: Metadata = {
  title: "AI Schema Markup Generator | Complete JSON-LD",
  description:
    "Build complete, type-specific JSON-LD with optional URL analysis, deterministic checks, connected entities, copy, download, and validation actions.",
  keywords: [
    "schema markup generator",
    "JSON-LD generator",
    "AI schema generator",
    "structured data generator",
    "rich results test",
    "Schema.org validator",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "AI Schema Markup Generator | Complete JSON-LD",
    description:
      "Create truthful, connected, type-specific JSON-LD with optional page analysis and deterministic readiness checks.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Schema Markup Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Schema Markup Generator | Complete JSON-LD",
    description:
      "Build, check, copy, download, and validate type-specific JSON-LD.",
    images: ["https://doitwithai.tools/ogimage.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  other: { "ai-content-declaration": "human-created, ai-assisted" },
};

const faqs = [
  {
    question: "Does this tool use AI to write the final JSON-LD?",
    answer:
      "No. AI is optional and limited to extracting field suggestions from a page brief or public URL. The final JSON-LD is compiled deterministically by type-specific TypeScript code after you review and verify every fact.",
  },
  {
    question: "Which Schema.org types are supported?",
    answer:
      "The generator includes 16 type-specific workflows: Article, FAQPage, BreadcrumbList, HowTo, Product, Recipe, Event, JobPosting, LocalBusiness, Organization, Person, VideoObject, WebSite, SoftwareApplication, Course, and Service.",
  },
  {
    question: "Which schema types still earn Google rich results in 2026?",
    answer:
      "Active Google rich results include Product (offers and ratings), Article, BreadcrumbList, Organization, LocalBusiness, Recipe, VideoObject, Event, and Review/AggregateRating. Google retired HowTo rich results in 2023 and retired classic FAQ rich results in May 2026—though both remain valid Schema.org vocabulary when matching visible content.",
  },
  {
    question: "Does valid schema markup guarantee a Google rich result or AI Overview citation?",
    answer:
      "No. Valid structured data creates eligibility for supported search features and clarifies entities, but Google does not guarantee rich-result display—and Google's AI Search docs confirm structured data is not required for AI Overviews.",
  },
  {
    question: "What is the difference between Schema.org Validator and Google Rich Results Test?",
    answer:
      "Schema.org Validator checks general Schema.org syntax and vocabulary conformance across all types, while Google Rich Results Test checks only whether your markup meets requirements for currently supported Google rich-result features.",
  },
  {
    question: "Should I download the .jsonld file or the HTML snippet, and fill every optional field?",
    answer:
      "Download HTML when pasting a ready-to-use <script type='application/ld+json'> tag, or .jsonld when your CMS or framework expects raw JSON. Only fill optional properties that are accurate and visible on the page—never fabricate hidden fields.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools Schema Markup Generator",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Sixteen type-specific Schema.org JSON-LD workflows",
        "Optional public URL and page-context field extraction",
        "Deterministic TypeScript JSON-LD graph compiler",
        "Required and recommended property readiness checks",
        "Direct Schema.org Validator and Google Rich Results Test links",
        "One-click HTML <script> and raw .jsonld file downloads",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to generate and validate JSON-LD schema markup in three steps",
      description:
        "Choose a Schema.org type, verify visible page fields, and export validated JSON-LD for your website.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Pick a schema type and optionally analyze a public URL",
          text: "Select from 16 Schema.org types (such as Article, Product, Organization, or LocalBusiness) and optionally import fields from a live URL or page brief.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Verify visible properties and connected entity fields",
          text: "Confirm every required and recommended field matches visible on-page text, using absolute HTTPS URLs and consistent @id references.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Export HTML or .jsonld and run official validation",
          text: "Copy or download the compiled JSON-LD block, embed it in your page, and test with Schema.org Validator and Google Rich Results Test.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "Schema Markup Generator", item: pageUrl },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

export default function SchemaMarkupGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="schema-markup-generator"
        title="Schema Markup Generator for Validated JSON-LD Graphs"
        description="Generate complete, spec-compliant JSON-LD structured data for Article, FAQPage, HowTo, Product, LocalBusiness, Organization, Person, SoftwareApplication, and BreadcrumbList."
        categoryLabel="Technical SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <SchemaGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="schema-markup-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Structured Data & JSON-LD",
          heading: "Why Does JSON-LD Schema Markup Still Matter in 2026?",
          body: "JSON-LD is Google's recommended structured data format because it lives cleanly outside your HTML presentation layer and explicitly tells search engines what your page represents (Article, Product, Organization, LocalBusiness, BreadcrumbList). In 2026, clean, visible-matched schema disambiguates your brand entities and keeps eligible pages qualifying for active rich results—without relying on hype.",
        }}
        workflow={{
          eyebrow: "3-Step Deterministic JSON-LD Workflow",
          heading: "Build Spec-Compliant Structured Data Without Syntax Bugs",
          intro:
            "AI helps extract draft fields if you want it, while deterministic TypeScript compiles the final JSON-LD so brackets, types, and URLs stay spotless.",
          steps: [
            {
              num: "1",
              title: "Choose Type & Optional URL Import",
              body: "Pick from 16 Schema.org workflows and optionally scan a public URL or paste a page summary to prefill candidate properties.",
            },
            {
              num: "2",
              title: "Verify Visible Facts & Checks",
              body: "Review required and recommended property warnings, ensure every claim matches visible HTML text, and use absolute HTTPS URLs.",
            },
            {
              num: "3",
              title: "Export & Validate Officially",
              body: "Copy or download as an HTML <script> tag or raw .jsonld file, then verify in Schema.org Validator and Google Rich Results Test.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Deterministic Graph Compiler",
          heading: "Why Technical SEOs Prefer Deterministic JSON-LD Over Raw LLM Output",
          intro:
            "Asking a chatbot to write raw JSON-LD often invents deprecated fields or breaks commas. Deterministic compilation eliminates formatting defects.",
          items: [
            {
              title: "16 Type-Specific Schema Workflows",
              body: "Covers Article, Product, Organization, LocalBusiness, Person, BreadcrumbList, Event, Recipe, SoftwareApplication, VideoObject, Service, and more.",
              accent: "blue",
            },
            {
              title: "Truthful Visible-Content Readiness Checks",
              body: "Flags missing required fields and distinguishes active 2026 Google rich-result features from general Schema.org vocabulary types.",
              accent: "emerald",
            },
            {
              title: "HTML Script, .jsonld & Validation Handoff",
              body: "Download ready-to-embed HTML or raw JSON-LD and jump straight into Schema.org Validator or Google Rich Results Test.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Rich Result Status Matrix",
          heading: "Priority Schema.org Types & Current Google Support (Late 2026)",
          intro:
            "Focus engineering effort on types that clarify core entities and still power active Google rich results.",
          headers: [
            "Schema.org Type",
            "2026 Google SERP Status",
            "High-Impact Properties",
            "Best Page Placement",
          ],
          rows: [
            [
              "Organization & Person",
              "Active (Knowledge Panel & Entity Identity)",
              "name, url, logo, sameAs (verified social/Wiki profiles), @id",
              "Global root layout or About / Author bio pages",
            ],
            [
              "Product & Offer",
              "Active (Price, Stock & Rating Rich Results)",
              "name, image, offers (price, priceCurrency, availability), aggregateRating",
              "E-commerce product & SaaS pricing/plan pages",
            ],
            [
              "Article / BlogPosting",
              "Active (Author, Headline & Freshness Cues)",
              "headline, author (Person URL), datePublished, dateModified, image",
              "Editorial guides, news posts, and research studies",
            ],
            [
              "BreadcrumbList",
              "Active (SERP Breadcrumb Trail)",
              "itemListElement with position, name, and absolute HTTPS item URLs",
              "Every nested category, guide, and tool page",
            ],
            [
              "LocalBusiness",
              "Active (Local Entity & NAP Consistency)",
              "name, address, telephone, openingHours, geo, areaServed",
              "Local business homepages and city location pages",
            ],
            [
              "FAQPage & HowTo",
              "SERP Rich Results Retired (HowTo 2023; FAQ May 2026)",
              "Valid Schema.org vocabulary when matching visible Q&As/steps",
              "Keep for semantic clarity—do not expect Google SERP accordions",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Structured Data Playbook",
          heading: "JSON-LD Best Practices vs. Manual-Action Mistakes",
          practicesTitle: "How to Keep Structured Data Clean at Scale",
          practices: [
            {
              title: "Generate JSON-LD From the Same Data That Renders HTML",
              body: "Typing schema manually alongside CMS copy causes drift. Drive both visible HTML and JSON-LD from the same page data so prices, dates, and authors never disagree.",
            },
            {
              title: "Connect Entities With Consistent @id References",
              body: "Define your Organization and Person nodes once with stable @id URIs and reference them across Article, Product, and WebSite graphs.",
            },
            {
              title: "Always Use Absolute HTTPS URLs",
              body: "Every url, image, and logo property must use full https://... URLs—relative paths like /og.png fail structured data parsers.",
            },
            {
              title: "Validate in Both Schema.org Validator & Rich Results Test",
              body: "Use Schema.org Validator for full vocabulary accuracy and Google Rich Results Test + Search Console Enhancements for active Google feature eligibility.",
            },
          ],
          mistakesTitle: "Structured Data Mistakes to Avoid",
          mistakes: [
            "Marking up hidden reviews, fake ratings, or invisible text not shown to human readers—a direct violation of Google's structured data spam policies.",
            "Chasing retired rich results (FAQ dropdowns retired May 2026, HowTo, Book Actions, Course Info, Claim Review) expecting visual SERP expansions.",
            "Using relative image paths or mismatched canonical URLs inside JSON-LD blocks.",
            "Treating schema markup as a shortcut to override thin content or assuming it guarantees AI Overview citations on its own.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data",
          sourceLabel: "Google Search Central: Intro to How Structured Data Works",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Technical SEO & Structured Data Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Generator",
          heading: "Six Practical JSON-LD Implementation Workflows",
          items: [
            {
              title: "Editorial Blogs & News Publishers",
              body: "Generate connected Article + Person + BreadcrumbList graphs with clean ISO-8601 publish and modified timestamps.",
            },
            {
              title: "E-Commerce & Shopify / WooCommerce Stores",
              body: "Build accurate Product, Offer, and AggregateRating JSON-LD matching visible prices and stock availability.",
            },
            {
              title: "SaaS & Free Web Tool Pages",
              body: "Describe software features, free pricing offers, and creators clearly with SoftwareApplication and WebApplication schema.",
            },
            {
              title: "Local Businesses & Multi-Location Brands",
              body: "Standardize LocalBusiness address, phone, hours, and service-area markup for consistent local entity signals.",
            },
            {
              title: "Next.js & Headless CMS Developers",
              body: "Export clean .jsonld templates to turn into reusable dynamic server-component schema helpers.",
            },
            {
              title: "Technical SEO Agency Audits",
              body: "Replace broken or deprecated legacy markup with clean, spec-compliant 2026 JSON-LD graphs.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Audit Live Structured Data Alongside Full Page SEO in Studio",
          description:
            "Open On-Page Studio to inspect your live JSON-LD, headings, metadata, and canonicals in one dashboard—or draft entity-rich content in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Verify JSON-LD alongside headings, canonicals, and links",
            "Keep visible copy and structured data 100% aligned",
            "Manage technical and editorial SEO in one workspace",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Validate & Extend Your Schema With 6 Related Free Tools",
          intro:
            "Inspect live JSON-LD blocks, verify FAQ/Product graphs, anchor brand sameAs links, and preview SERP appearance.",
          tools: [
            {
              slug: "structured-data-validator",
              label: "Structured Data Validator",
              why: "Inspect every JSON-LD script and nested @graph entity on a live URL or pasted draft to fix syntax bugs.",
            },
            {
              slug: "faq-schema-validator",
              label: "FAQ Schema Validator",
              why: "Validate and repair FAQPage + Product/WebApplication @graph JSON-LD with concise answer checks.",
            },
            {
              slug: "local-business-schema-generator",
              label: "Local Business Schema Generator",
              why: "Build specialized LocalBusiness JSON-LD with opening hours, geo coordinates, and NAP consistency.",
            },
            {
              slug: "entity-sameas-finder",
              label: "Entity & sameAs Finder",
              why: "Assemble verified Wikipedia, Wikidata, and social profile sameAs arrays for Organization and Person schema.",
            },
            {
              slug: "serp-rich-result-preview-generator",
              label: "SERP & Rich Result Preview",
              why: "Preview how titles, breadcrumbs, ratings, and metadata appear together on desktop and mobile Google SERPs.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Audit your entire HTML page to confirm visible copy matches your JSON-LD claims.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Schema Planning & Entity Clarity",
          intro:
            "Use structured prompts to map which Schema.org types belong on each page template and verify visible-content parity.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Align Organization, Person, and Article entity claims across your visible copy and JSON-LD markup.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit this page's visible facts and list the exact Organization, Person, and Article properties we can truthfully include in JSON-LD...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Ensure author bios, dates, prices, and specs appear clearly in visible HTML before marking them up.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Review this template and list any schema fields (author, dateModified, price) that are missing from the visible page copy...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Site Architecture Prompts",
              desc: "Standardize BreadcrumbList hierarchies and hub-and-spoke relationships across your entire site.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Map a consistent 3-level BreadcrumbList taxonomy (Home > Category > Page) for these 12 pillar and spoke URLs...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build Resilient Technical SEO & Entity Foundations",
          intro:
            "Learn how structured data, clean site architecture, and rank tracking work together in 2026.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Adding Clean Entity Schema",
              summary:
                "Connect Organization, Person, Article, and BreadcrumbList JSON-LD across every published hub.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Rich Result Enhancements",
              summary:
                "Monitor Search Console Enhancements and CTR changes after deploying validated structured data.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Tools for JSON-LD & Technical QA",
              summary:
                "Combine schema generation, validation, sameAs lookup, and on-page audits in one free workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Schema Markup Generator FAQ"
        faqs={faqs}
      />
    </>
  );
}
