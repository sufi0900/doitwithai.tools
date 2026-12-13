import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ValidatorClient from "@/features/schema-inspector/ValidatorClient";

const pageUrl = "https://doitwithai.tools/tools/structured-data-validator";
const title = "Structured Data Validator | Inspect & Correct JSON-LD";
const description =
  "Inspect a page's JSON-LD entities, review syntax and supported field checks, correct source drafts, and export reviewed structured data.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "structured data validator",
    "json-ld validator",
    "schema markup checker",
    "json-ld syntax checker",
    "schema graph inspector",
    "rich results structured data debugger",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [
      { url: "https://doitwithai.tools/ogimage.png", width: 1200, height: 630 },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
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
    question: "Does valid JSON syntax mean my schema is eligible for Google rich results?",
    answer:
      "No. JSON syntax, Schema.org vocabulary conformance, visible-content accuracy, and active 2026 Google rich-result policies are four separate layers. This validator catches syntax, date, and field-profile issues locally and links straight to Schema.org Validator and Google Rich Results Test.",
  },
  {
    question: "Why does the inspector show more entities than JSON-LD script blocks?",
    answer:
      "One <script type='application/ld+json'> block often holds a @graph array with multiple connected entities—or nested objects like Person, Organization, and ImageObject inside an Article. Each typed entity is broken out separately so you can inspect every property path.",
  },
  {
    question: "Can I edit and fix JSON-LD errors right inside the validator?",
    answer:
      "Yes. Edit the source block, inspect live syntax feedback, apply your fix to the draft, and export the reviewed JSON-LD to publish through your CMS or codebase. It never edits your live website automatically.",
  },
  {
    question: "Why is my client-side JavaScript schema missing when I import a URL?",
    answer:
      "URL import reads the raw HTML returned by the server without executing client-side JavaScript. Paste rendered HTML from DevTools or paste the JSON-LD directly to inspect dynamically injected markup.",
  },
  {
    question: "Are Article properties strictly required, or are they recommendations?",
    answer:
      "Google's Article documentation lists recommended properties (headline, image, datePublished, dateModified, author) rather than universal required properties. Missing recommendations are flagged as review items—not hard eligibility failures.",
  },
  {
    question: "Which structured data formats are supported?",
    answer:
      "This inspector supports JSON-LD inside imported or pasted HTML as well as directly pasted JSON-LD. Microdata, RDFa, and remote context expansion are not covered here—use the official Schema.org Validator for those formats.",
  },
];

export default function StructuredDataValidatorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Structured Data & JSON-LD Validator",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Extract and inspect all JSON-LD <script> blocks from a public URL or pasted HTML/JSON-LD",
          "Separate script counts from individual @graph and nested typed entities",
          "Catch syntax errors, missing @context/@type fields, invalid ISO-8601 dates, and broken local @id links",
          "Edit and repair JSON-LD source blocks locally with live syntax feedback before exporting",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to inspect, debug, and repair JSON-LD structured data in three steps",
        description:
          "Import a live URL or paste JSON-LD, review entity-level field checks, and export repaired structured data.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Import a public URL or paste HTML / JSON-LD",
            text: "Fetch raw server HTML from a live URL or paste rendered HTML/JSON-LD directly to extract every structured data block.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect entity cards, syntax errors, and property paths",
            text: "Expand each parsed entity to check @context, @type, ISO-8601 dates, absolute URLs, local @id references, and recommended profile fields.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Repair source blocks, export, and cross-check officially",
            text: "Fix syntax or field warnings directly in the source editor, export the cleaned JSON-LD, and confirm with Schema.org Validator and Google Rich Results Test.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
          { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
          { "@type": "ListItem", position: 3, name: "Structured Data Validator", item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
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

      <ToolLandingHero
        slug="structured-data-validator"
        title="Structured Data & JSON-LD Schema Validator"
        description="Inspect all JSON-LD structured data blocks on a live URL or pasted code. Catch syntax errors, missing @context/@type fields, invalid dates, and rich-result gaps."
        categoryLabel="Technical SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <ValidatorClient />
          </div>
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="structured-data-validator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 JSON-LD Debugging & QA",
          heading: "How Do You Properly Validate Structured Data Before Deploying?",
          body: "Complete structured data QA requires checking four separate layers: valid JSON syntax (no trailing commas or broken quotes), accurate Schema.org vocabulary and ISO dates, 100% parity with visible page content, and eligibility for active 2026 Google rich results. Inspecting individual @graph entities locally before running Google Rich Results Test catches bugs early.",
        }}
        workflow={{
          eyebrow: "3-Step Schema Debugging Workflow",
          heading: "Extract, Inspect & Repair JSON-LD Blocks in One Workspace",
          intro:
            "Stop hunting for a missing comma inside a minified 300-line script tag. Unpack every entity and fix errors cleanly before publishing.",
          steps: [
            {
              num: "1",
              title: "Import URL or Paste JSON-LD",
              body: "Load a public webpage's raw HTML or paste rendered HTML / JSON-LD directly to pull out every structured data script block.",
            },
            {
              num: "2",
              title: "Audit Entities & Field Paths",
              body: "Inspect each @graph and nested entity card separately—spotting missing @context/@type tags, invalid date strings, and broken @id links.",
            },
            {
              num: "3",
              title: "Edit, Export & Cross-Verify",
              body: "Correct syntax or missing fields directly in the editor, export your cleaned markup, and run a final check in Google Rich Results Test.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Transparent Entity-Level Inspection",
          heading: "Why Developers & SEOs Use This JSON-LD Inspector",
          intro:
            "Generic linters only check JSON brackets. This workspace unpacks nested Schema.org entities and shows exact property paths with zero black-box guesses.",
          items: [
            {
              title: "Separates Script Blocks From Entities",
              body: "Breaks multi-entity @graph blocks and nested Person/Organization/ImageObject nodes into clear cards so nothing gets overlooked.",
              accent: "blue",
            },
            {
              title: "Precise Field & Date Diagnostics",
              body: "Surfaces exact property paths, malformed ISO-8601 timestamps, local @id references, and explicit coverage limits on custom types.",
              accent: "emerald",
            },
            {
              title: "In-Place Repair + Official Test Handoff",
              body: "Fix syntax errors right inside the source panel, re-validate instantly, export clean code, and verify with Schema.org Validator.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "4-Layer Validation Stack",
          heading: "Syntax vs. Vocabulary vs. Google Rich Results vs. Visible Parity (2026)",
          intro:
            "Passing one validator doesn't guarantee every layer is clean. Know what each check catches.",
          headers: [
            "Validation Layer",
            "What It Checks",
            "Common Failure Caught",
            "Best Tool for This Layer",
          ],
          rows: [
            [
              "1. JSON-LD Syntax & Structure",
              "Valid JSON parsing, @context, @type, ISO dates, and @id wiring",
              "Trailing commas, unescaped quotes, relative URLs, or malformed timestamps",
              "This Structured Data Validator (instant local edit + fix)",
            ],
            [
              "2. Schema.org Vocabulary",
              "All official Schema.org types and property definitions (including non-Google types)",
              "Misspelled property names or wrong expected value types",
              "Official Schema.org Validator (validator.schema.org)",
            ],
            [
              "3. Active Google Rich Results",
              "Eligibility for active 2026 Google features (Product, Article, Breadcrumb, LocalBusiness)",
              "Missing Offer priceCurrency or retired types (FAQ/HowTo no longer trigger SERP features)",
              "Google Rich Results Test + Search Console Enhancements",
            ],
            [
              "4. Visible-Content Parity",
              "Whether every marked-up claim actually appears on the rendered webpage",
              "Stale prices, hidden ratings, or wrong author names risking manual actions",
              "Human editorial review + On-Page AI SEO Analyzer",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Debugging Playbook",
          heading: "Structured Data QA Best Practices vs. Common Validation Traps",
          practicesTitle: "How to Keep Production Schema Error-Free",
          practices: [
            {
              title: "Check Server-Rendered HTML First, Not Just Client JS",
              body: "Rendering JSON-LD in initial server HTML (SSR/SSG) guarantees fast, reliable parsing by Googlebot, Bingbot, and AI crawlers without waiting for client hydration.",
            },
            {
              title: "Audit After Google's 2025–2026 Rich Result Deprecations",
              body: "Google retired 7 schema features in June 2025 (including Course Info and Claim Review) and retired FAQ rich results in May 2026. Clean up orphaned or stale markup that no longer matches visible copy.",
            },
            {
              title: "Escape '<' Characters Inside Inline <script> JSON-LD",
              body: "Serializing JSON-LD with .replace(/</g, '\\\\u003c') prevents accidental </script> tag injection when user or product strings contain angle brackets.",
            },
            {
              title: "Check Search Console Enhancements After Deployment",
              body: "Local validators test single URLs; Search Console catches template-wide regressions across thousands of crawled pages.",
            },
          ],
          mistakesTitle: "Validation Traps to Avoid",
          mistakes: [
            "Assuming a green '0 syntax errors' badge means your page is guaranteed a rich result or complies with visible-content policies.",
            "Leaving duplicate conflicting Organization or Product JSON-LD blocks emitted by two different WordPress SEO plugins simultaneously.",
            "Ignoring timezone offsets in datePublished / dateModified ISO-8601 strings or letting dates go stale after major updates.",
            "Testing only a staging draft and forgetting to re-validate after CMS caching or tag-manager scripts modify the live HTML.",
          ],
          sourceUrl: "https://validator.schema.org/",
          sourceLabel: "Official Schema.org Markup Validator",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Technical SEO & Schema Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Validator",
          heading: "Six Practical Structured Data QA Workflows",
          items: [
            {
              title: "Pre-Release Developer PR Checks",
              body: "Paste newly rendered Next.js, Astro, or Shopify JSON-LD blocks to catch syntax errors before merging to production.",
            },
            {
              title: "Diagnosing Duplicate Plugin Schema",
              body: "Inspect live WordPress URLs to spot conflicting Article or Organization graphs injected by overlapping SEO and theme plugins.",
            },
            {
              title: "Cleaning Up Deprecated 2025–2026 Markup",
              body: "Audit existing pages for outdated or mismatched schema types and export streamlined, accurate JSON-LD.",
            },
            {
              title: "E-Commerce Price & Availability Verification",
              body: "Verify Product Offer price, currency, and stock fields match rendered page values to prevent Merchant Center and SERP warnings.",
            },
            {
              title: "Agency Technical SEO Audits",
              body: "Quickly unpack a client homepage or template URL to list every detected entity type and property gap.",
            },
            {
              title: "Entity & Knowledge Graph @id Wiring",
              body: "Confirm Publisher, Author, and MainEntityOfPage @id links resolve cleanly inside your unified @graph.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Inspect Structured Data Alongside Full On-Page Health in Studio",
          description:
            "Open On-Page Studio to audit JSON-LD together with headings, canonicals, meta tags, and content signals—or jump into the AI Content Writer to keep visible copy synced.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Inspect JSON-LD alongside canonicals, headings, and links",
            "Spot visible-copy mismatches before Googlebot does",
            "Keep technical and editorial QA unified in one studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Schema Validation With 6 Related Free Technical Tools",
          intro:
            "Generate fresh JSON-LD graphs, validate FAQ/Product blocks, check AI citation readiness, and audit full HTML health.",
          tools: [
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Compile clean, deterministic JSON-LD across 16 Schema.org types from scratch when legacy markup needs replacement.",
            },
            {
              slug: "faq-schema-validator",
              label: "FAQ Schema Validator",
              why: "Repair FAQPage and combined Product/WebApplication @graph blocks with concise answer-length checks.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Audit the full rendered page—headings, meta tags, links, and schema—in a single 8-pillar report.",
            },
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Verify crawler access, snippet controls, authorship clarity, and schema alignment for AI search.",
            },
            {
              slug: "entity-sameas-finder",
              label: "Entity & sameAs Finder",
              why: "Build verified sameAs arrays to disambiguate your Person and Organization schema nodes.",
            },
            {
              slug: "serp-rich-result-preview-generator",
              label: "SERP & Rich Result Preview",
              why: "Visualize how your breadcrumbs, ratings, title, and description display in Google search snippets.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Technical SEO & Structured Data QA",
          intro:
            "Copy proven prompts to audit schema-to-HTML parity, design unified @graph IDs, and document technical fixes.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Cross-check your JSON-LD entities against visible page claims so crawlers and AI systems see zero contradictions.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Compare this JSON-LD block against the visible HTML text below and flag any property (author, date, price, rating) that isn't visible...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Align visible page titles, H1s, publish dates, and author bios with your structured data graph.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "List the exact visible HTML updates needed so this page's author bio, updated date, and specs match its Article/Product JSON-LD...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Entity Graph Prompts",
              desc: "Plan consistent @id URIs and BreadcrumbList structures across hub and spoke templates.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Design a reusable @graph @id convention (#organization, #website, #webpage, #article) for a Next.js content hub...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Keep Your Structured Data Clean & Future-Proof",
          intro:
            "Explore practical guides covering technical audits, schema hygiene, and Search Console monitoring.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Technical & Schema QA",
              summary:
                "Bake clean JSON-LD validation and visible-content checks into every pre-publish workflow.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Search Console Enhancements",
              summary:
                "Track rich-result impressions and catch template-wide structured data errors early.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Tools for Schema Debugging & On-Page Audits",
              summary:
                "Combine JSON-LD validation, schema generation, and citation readiness in one free browser stack.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Structured Data & JSON-LD Validator FAQ"
        faqs={faqs}
      />
    </>
  );
}
