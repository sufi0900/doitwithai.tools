import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import type { Metadata } from "next";
import SerpPreviewClient from "@/features/serp-preview/SerpPreviewClient";

const pageUrl =
  "https://doitwithai.tools/tools/serp-rich-result-preview-generator";

export const metadata: Metadata = {
  title: "Free SERP Snippet & Rich Result Preview Generator",
  description:
    "Preview titles and descriptions with pixel measurements, mobile and desktop layouts, favicon imports, image exports, and a structured data inspector.",
  keywords: [
    "serp preview tool",
    "google search snippet preview",
    "rich result preview",
    "rich snippet checker",
    "structured data preview",
    "FAQ rich result",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free SERP Snippet & Rich Result Preview Generator",
    description:
      "Preview a Google search snippet and visualize rich results from your JSON-LD structured data.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools SERP & Rich Result Preview Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free SERP Snippet & Rich Result Preview Generator",
    description:
      "Preview a search snippet and visualize FAQ, Review, Product, and other rich results from JSON-LD.",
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
    question: "Does Google use a fixed 600 pixel title limit?",
    answer:
      "No. Google truncates title links to fit the device. This simulator uses a 600 pixel desktop title preset as a practical estimate. Mobile uses a narrower layout with more lines. Font, query, and search features can change the result.",
  },
  {
    question: "Why can the same number of characters have different widths?",
    answer:
      "Letters have different shapes and widths. A capital W uses more space than a lowercase i. The simulator measures text using browser fonts and checks line wrapping. Character counts remain available as a reference.",
  },
  {
    question: "Can I import a long article?",
    answer:
      "Yes. The importer keeps page metadata and selected structured data without downloading images or videos. Quick import stops after the page head. The full scan checks up to 8 MB and reports when later markup may be missing.",
  },
  {
    question: "Are the heatmap and AI Overview real search data?",
    answer:
      "No. These optional layouts illustrate visual emphasis and space above organic results. They do not retrieve an AI answer, predict clicks, or measure eye movement. Country selection provides preview context rather than local ranking data.",
  },
  {
    question: "Can I save or share my preview?",
    answer:
      "Save a PNG image, copy escaped metadata HTML, or copy a share link. Share links contain the preview content, so send them only when that content can be shared. Image exports use a site initial instead of external favicons.",
  },
  {
    question: "What can I preview?",
    answer:
      "Preview your title, URL, and description, or inspect the structured data you provide. Import a public page to start with its existing metadata. Previews are illustrative, and actual search appearances can differ.",
  },
  {
    question:
      "Why doesn't my rich result show here even though my JSON-LD is valid?",
    answer:
      "This tool recognizes FAQPage, HowTo, Review, AggregateRating, BreadcrumbList, Article, Product, Recipe, and Event. If your markup uses a different type, or the recognized fields are empty, nothing renders. That doesn't necessarily mean the markup itself is invalid.",
  },
  {
    question:
      "If it shows a preview here, will Google definitely display the rich result?",
    answer:
      "No. This is an illustrative preview of what your markup describes, not a guarantee. Google applies its own content-quality and policy checks per rich result type, and the final authority is Google's own Rich Results Test and Search Console.",
  },
  {
    question: "Can I use the output from the Schema Markup Generator here?",
    answer:
      "Yes. Paste the JSON-LD it generates directly into the Structured data editor to see how it would render before you publish it.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools SERP & Rich Result Preview Generator",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Google SERP snippet preview across desktop and mobile presets",
        "Rich result preview for Article, Breadcrumb, Product, Review, Event, Recipe, FAQ, and HowTo JSON-LD",
        "Import title, description, favicon, and JSON-LD directly from a live URL",
        "PNG image export, shareable preview URLs, and escaped metadata HTML",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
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
          name: "Tools",
          item: "https://doitwithai.tools/tools",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "SERP & Rich Result Preview Generator",
          item: pageUrl,
        },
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
    {
      "@type": "HowTo",
      name: "How to use the SERP & Rich Result Preview Generator",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Import from a live URL, or start from scratch",
          text: "Paste a page's URL to import its title, description, and JSON-LD, or fill the fields in manually.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Compare desktop and mobile pixel truncation",
          text: "Switch between desktop (~600px title / ~960px description) and mobile presets to inspect line wrapping and date offsets.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Inspect JSON-LD rich results and validate with Google",
          text: "Paste JSON-LD to preview rich result fields, verify everything matches visible page content, and confirm eligibility in Google's Rich Results Test.",
        },
      ],
    },
  ],
};

export default function SerpPreviewGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="serp-rich-result-preview-generator"
        title="SERP Snippet & Rich Result Preview Simulator"
        description="Simulate how your page appears in desktop and mobile Google search results—and paste or build JSON-LD to preview FAQ, Review, Price, HowTo, and Breadcrumb rich results."
        categoryLabel="On-Page & Technical SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <SerpPreviewClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="serp-rich-result-preview-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 SERP & Rich Results",
          heading:
            "How do you preview Google SERP snippets and rich results before publishing?",
          body: "Import a live URL or enter your title, description, and JSON-LD structured data to inspect rendered pixel widths (~600px desktop title, ~960px desktop / ~680px mobile description) and visualize eligible rich result fields like Breadcrumb, Product, Review, Article, and Event. Always confirm final eligibility in Google's Rich Results Test.",
        }}
        workflow={{
          eyebrow: "3-Step SERP & Schema QA Workflow",
          heading: "How does the SERP & Rich Result Preview Simulator work?",
          intro:
            "Inspect live metadata, check desktop and mobile pixel wrapping, and visualize JSON-LD enhancements before shipping.",
          steps: [
            {
              num: "1",
              title: "Import a live URL or enter fields",
              body: "Paste any public URL to pull its current title tag, meta description, favicon, and JSON-LD blocks—or draft new metadata from scratch.",
            },
            {
              num: "2",
              title: "Compare desktop & mobile pixels",
              body: "Toggle device presets and optional date/AI Overview context to spot mid-word truncation that character counters alone miss.",
            },
            {
              num: "3",
              title: "Inspect JSON-LD & export",
              body: "Paste or refine your JSON-LD block to inspect rich result fields, export a PNG mockup or HTML snippet, then validate live in Google Search Console.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Standing Out in 2026 SERPs",
          heading: "Built for modern search results—not 2015 blue links",
          intro:
            "With AI Overviews, People Also Ask, and Local Packs competing above the fold, pixel-clean snippets and accurate structured data protect your organic CTR.",
          items: [
            {
              accent: "blue",
              title: "True browser pixel measurement",
              body: "Measures actual rendered font widths rather than rough character counts so wide capitals, numbers, and date prefixes never silently clip your hook.",
            },
            {
              accent: "orange",
              title: "Multi-type JSON-LD visual inspector",
              body: "Parses Article, BreadcrumbList, Product, Review/AggregateRating, Event, Recipe, and legacy FAQ/HowTo blocks from a single page so you can audit every field.",
            },
            {
              accent: "emerald",
              title: "Client-ready PNG & shareable links",
              body: "Export clean snippet mockups for editorial sign-off, copy escaped HTML metadata, or share a live preview URL with clients and developers.",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Rich Result & Snippet Reference",
          heading: "Supported SERP elements & Google eligibility rules",
          intro:
            "Previews show what your metadata and JSON-LD describe; Google grants live rich results only when markup complies with Search Central policies.",
          headers: [
            "SERP / Schema Element",
            "Preview Preset / Fields",
            "2026 Google Status",
            "Policy Requirement",
          ],
          rows: [
            [
              "Title Link & Description",
              "Desktop ~600px / ~960px; Mobile ~340px lines",
              "Active (query-dependent rewrites apply)",
              "Match visible H1 and page content; avoid boilerplate or keyword stuffing.",
            ],
            [
              "Product, Price & Review",
              "Rating stars, review count, price, availability",
              "Active for merchant & product pages",
              "Ratings and prices must be visibly displayed on the live page.",
            ],
            [
              "BreadcrumbList & Article",
              "Clean URL trail, author, publish date",
              "Active across desktop & mobile SERPs",
              "Hierarchy must reflect actual site navigation and visible bylines.",
            ],
            [
              "Event & Recipe",
              "Dates, venue, prep time, calories, ratings",
              "Active for qualifying pages",
              "Keep dates, ticket status, and instructions accurate and up to date.",
            ],
            [
              "FAQPage & HowTo",
              "Expandable Q&A / step previews (legacy audit)",
              "Restricted / retired for most sites",
              "Still useful for AEO/LLM clarity; all Q&As must appear visibly on page.",
            ],
          ],
        }}
        guidance={{
          eyebrow: "Before You Trust Any Preview",
          heading: "SERP & structured data best practices vs. mistakes",
          practicesTitle: "How to ship clean, compliant rich results",
          practices: [
            {
              title: "Only mark up visible page content",
              body: "Every review, price, Q&A, or step in your JSON-LD must be readable by a normal visitor on the rendered page.",
            },
            {
              title: "Preview with publication dates enabled",
              body: "Dates consume ~15 characters at the start of blog snippets—test with dates turned on so your CTA stays visible.",
            },
            {
              title: "Re-test after every template or schema edit",
              body: "One missing comma or mismatched @type can silently drop rich result eligibility across thousands of URLs.",
            },
            {
              title: "Confirm with Google's Rich Results Test",
              body: "Treat this simulator as your fast pre-publish QA step, then run the live URL in Google's official Rich Results Test and Search Console.",
            },
          ],
          mistakesTitle: "Common SERP & schema mistakes to avoid",
          mistakes: [
            "Assuming valid JSON-LD syntax guarantees Google will display a rich result—content quality and site policy checks still apply.",
            "Adding self-serving review stars to homepage or generic service pages where Google disallows AggregateRating rich results.",
            "Relying on character counts alone while ignoring wide uppercase letters, dates, and mobile line wrapping.",
            "Leaving broken or outdated JSON-LD from old CMS plugins that conflicts with your primary schema @graph.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/appearance/structured-data/search-gallery",
          sourceLabel: "Google Search Central: Structured Data Gallery",
          internalGuideHref: "/ai-seo/meta-title",
          internalGuideLabel: "Read our Meta Title & SERP Optimization Guide",
        }}
        useCases={{
          eyebrow: "Built for Pre-Publish QA",
          heading: "Who uses the SERP & Rich Result Preview Simulator?",
          items: [
            {
              title: "Technical SEO Specialists",
              body: "Inspect imported JSON-LD graphs, verify BreadcrumbList and Product fields, and catch metadata regressions before release.",
            },
            {
              title: "Content & Editorial Leads",
              body: "Approve final title and description pairs visually across desktop and mobile before scheduling articles.",
            },
            {
              title: "Ecommerce & Product Teams",
              body: "Verify price, availability, and rating snippet presentation on high-converting product pages.",
            },
            {
              title: "SEO Agencies & Freelancers",
              body: "Export clean PNG SERP mockups and shareable preview links for fast client sign-off.",
            },
            {
              title: "Frontend & Next.js Developers",
              body: "Test dynamically generated metadata and JSON-LD scripts locally before deploying to production.",
            },
            {
              title: "SaaS & Growth Marketers",
              body: "Evaluate how landing pages look alongside AI Overviews and competing SERP features to sharpen CTR hooks.",
            },
          ],
        }}
        studioPromo={{
          badge: "My DIY Studio · Technical & On-Page Workbenches",
          headline:
            "Audit Core Web Vitals, JSON-LD schema, and 36+ on-page signals in one dashboard",
          description:
            "Pair visual SERP previews with full-site technical and on-page diagnostics inside My DIY Studio. Save URL audit history, track schema health, and fix crawl or metadata issues from one command center.",
          primaryHref: "/studio/technical",
          primaryLabel: "Launch Technical SEO Studio",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Launch On-Page SEO Studio",
          highlights: [
            "Core Web Vitals & Schema QA",
            "36+ Live On-Page Signals",
            "Saved URL Audit History",
          ],
          quickLinks: [
            {
              href: "/do-it-ai?tool=serp-rich-result-preview-generator",
              label: "Open in Do It AI Workspace",
            },
            {
              href: "/tools/schema-markup-generator",
              label: "JSON-LD Schema Generator",
            },
          ],
        }}
        relatedTools={{
          heading: "Related free AI tools for SERP, schema & on-page QA",
          items: [
            {
              slug: "schema-markup-generator",
              label: "JSON-LD Schema Markup Generator",
              why: "Build valid Article, Product, FAQ, and Organization JSON-LD to test here",
            },
            {
              slug: "meta-title-generator",
              label: "Free AI Meta Title Generator",
              why: "Generate 25 pixel-checked title candidates across 5 SEO lenses",
            },
            {
              slug: "meta-description-generator",
              label: "AI Meta Description Generator",
              why: "Draft mobile-safe 120–155 character descriptions across 3 angles",
            },
            {
              slug: "faq-schema-validator",
              label: "FAQ Schema Validator",
              why: "Validate FAQPage JSON-LD syntax and visible-content compliance",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page SEO Analyzer",
              why: "Inspect titles, headings, links, and schema on any live URL",
            },
            {
              slug: "og-twitter-preview-generator",
              label: "Open Graph & Social Card Preview",
              why: "Check how your URL renders when shared on LinkedIn, X, and Facebook",
            },
          ],
        }}
        promptCards={{
          heading:
            "Copy-paste AI prompt packs for schema, technical SEO & metadata",
          items: [
            {
              badge: "76 TECHNICAL & SCHEMA PROMPTS",
              title: "Technical SEO Audits, JSON-LD Schema & Core Web Vitals",
              desc: "Generate clean @graph JSON-LD templates, debug crawlability issues, and audit structured data compliance faster.",
              image:
                "/prompts/technical-seo-audit-schema-prompts-hero-v2.webp",
              snippet:
                "Generate a valid Schema.org @graph JSON-LD block combining Article, BreadcrumbList, and Organization for [URL] using only visible page facts...",
              href: "/prompts/technical-seo-audit-schema-prompts",
              cta: "Open Technical SEO Prompts",
            },
            {
              badge: "META TITLE & DESCRIPTION PACK",
              title: "ChatGPT Prompts for Meta Titles & Meta Descriptions",
              desc: "Sharpen pixel-safe titles and descriptions that earn higher clicks beneath modern SERP features and AI Overviews.",
              image: "/prompts/metadata-prompts-hero-v2.webp",
              snippet:
                "Rewrite this title (<580px) and meta description (<148 chars) to differentiate our page from top-3 generic SERP competitors...",
              href: "/prompts/chatgpt-prompts-for-meta-title-and-meta-description",
              cta: "Open Metadata Prompt Pack",
            },
            {
              badge: "91 AI SEARCH & AEO PROMPTS",
              title: "AI Search (AEO), GEO & LLM Citation Optimization Prompts",
              desc: "Pair clean structured data with answer-first formatting so Google AI Overviews and AI assistants cite your pages.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit this page's entities and structured data to identify missing Schema.org properties that clarify authorship and primary topic...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO & GEO Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Deep-dive technical SEO & SERP visibility guides",
          items: [
            {
              category: "Technical & AI SEO · 8 Min Read",
              title:
                "What to Do After Keyword Research: Structuring Pages for Rich Results",
              summary:
                "Connect keyword intent to clean URL breadcrumbs, pixel-safe metadata, and compliant JSON-LD structured data.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
            },
            {
              category: "SERP & Ranking Guide · 7 Min Read",
              title:
                "How to Check Google Keyword Rankings & Diagnose CTR Drops",
              summary:
                "Identify when AI Overviews or snippet truncation reduce clicks—and how to tighten titles and schema to recover traffic.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Read Ranking & SERP Guides",
            },
            {
              category: "AI Tool Reviews · 6 Min Read",
              title:
                "Best Free Technical SEO, Schema & SERP Preview Tools",
              summary:
                "Review free browser-based simulators and validators that streamline pre-publish metadata and JSON-LD QA.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
            },
          ],
        }}
        faqTitle="SERP & Rich Result Preview FAQs"
        faqs={faqs}
      />
    </>
  );
}
