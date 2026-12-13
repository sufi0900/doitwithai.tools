import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import AnalyzerClient from "@/features/on-page-analyzer/AnalyzerClient";

const pageUrl = "https://doitwithai.tools/tools/on-page-ai-seo-analyzer";
const title = "On-page AI SEO Analyzer | Audit & Improve Your Page";
const description =
  "Audit any public webpage URL or pasted HTML across metadata, headings, links, images, technical signals, structured data, and AI search readiness. Edit a working draft and export changes.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "on-page seo analyzer",
    "ai seo page checker",
    "on-page seo audit tool",
    "geo aeo page analyzer",
    "webpage html seo checker",
    "structured data and heading audit",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "On-page AI SEO Analyzer",
      },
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
    question: "What does the On-Page AI SEO Analyzer check?",
    answer:
      "It inspects the returned HTML across eight weighted categories: search appearance (title and meta description), full H1–H6 heading hierarchy, content readability and phrase coverage, internal and external links, image alt attributes, technical signals (canonical, robots directives, language, viewport), structured data (JSON-LD, Microdata, RDFa), and AI search readiness clues.",
  },
  {
    question: "What is the difference between Audit mode and Improve mode?",
    answer:
      "Audit mode presents verified evidence and check coverage directly from your imported page. Improve mode lets you edit titles, descriptions, selected copy, and heading levels inside a safe working draft with per-change undo and an exportable change list.",
  },
  {
    question: "Can this analyzer publish changes directly to my live website?",
    answer:
      "No. All edits stay inside your local working draft so nothing on your production site is altered unexpectedly. Export your approved change list, apply it in your CMS or codebase, and run a fresh URL audit afterward to confirm the updates.",
  },
  {
    question: "Does a high checklist score guarantee Google rankings or AI citations?",
    answer:
      "No. The score is a transparent prioritization aid summarizing measured on-page checks—not a ranking guarantee or citation prediction. Google rankings, rich results, and AI Overview mentions also depend on domain authority, search intent alignment, originality, and off-page signals.",
  },
  {
    question: "How does it handle JavaScript-rendered websites or very long articles?",
    answer:
      "The importer fetches up to 8 MB of returned HTML without executing client-side JavaScript and marks partial captures clearly. If your site renders critical content only after JavaScript runs, copy the rendered outer HTML from your browser's DevTools and paste it directly into the HTML input.",
  },
  {
    question: "Is an llms.txt file required for AI search or Google AI Overviews?",
    answer:
      "No. Checking llms.txt availability is purely informational and never affects your score. Google has explicitly stated that special AI files or special AI-only schema are not required to appear in AI Overviews or AI Mode.",
  },
  {
    question: "Can a single-page audit catch sitewide SEO issues like cannibalization or orphan pages?",
    answer:
      "No. Single-page HTML inspection verifies everything on that specific URL, while sitewide duplicates, orphan pages, incoming link graphs, and keyword cannibalization require multi-page crawls or Google Search Console exports.",
  },
];

export default function OnPageAnalyzerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools On-Page AI SEO Analyzer",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Single-page URL and pasted HTML audit across 8 weighted on-page categories",
          "Desktop and mobile SERP snippet preview with editable title and description drafts",
          "Full H1–H6 outline inspection with skipped-level and hierarchy fixes",
          "JSON-LD, Microdata, and Schema.org RDFa syntax and property checks",
          "Audit mode (verified evidence & coverage) + Improve mode (draft edits & change export)",
          "AI search (AEO/GEO) editorial clarity and authorship signal review",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to audit and improve a webpage for traditional SEO, AEO, and GEO",
        description:
          "Import a URL or rendered HTML, fix verified on-page blockers, and export an approved change list in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Import a public URL or paste rendered HTML",
            text: "Enter any live webpage URL (or paste rendered HTML for JavaScript apps) and optionally supply your target phrase and audience context.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review verified evidence and prioritize blockers",
            text: "Inspect metadata, heading structure, canonicals, robots directives, links, image alt text, structured data, and AI-search clarity—fixing verified errors before minor suggestions.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Switch to Improve mode, export changes, and re-audit",
            text: "Refine titles, headings, and copy in your working draft, export the structured change list, publish through your CMS, and re-run the audit to confirm.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
          { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
          { "@type": "ListItem", position: 3, name: "On-page AI SEO Analyzer", item: pageUrl },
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
        slug="on-page-ai-seo-analyzer"
        title="On-Page AI SEO Analyzer & Page Workspace"
        description="Audit any public webpage URL or pasted HTML across metadata, heading hierarchy, internal/external links, schema markup, image alt attributes, and AI citation readiness."
        categoryLabel="AI SEO Tools"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <AnalyzerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="on-page-ai-seo-analyzer"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Unified SEO + AEO + GEO",
          heading: "What Makes a Webpage Rank in Google and Get Cited by AI Search?",
          body: "In 2026, strong on-page optimization unifies traditional SEO (clean titles, canonicals, semantic H1–H6 headings, descriptive alt text, fast indexable HTML), AEO (front-loaded direct answers, scannable lists, and comparison tables), and GEO (valid Schema.org structured data, clear authorship, and verifiable claims). Auditing all three layers together turns raw HTML into a page both humans and answer engines trust.",
        }}
        workflow={{
          eyebrow: "3-Step Audit & Improve Workflow",
          heading: "From Raw Page Findings to a Verified, Exportable Change List",
          intro:
            "Most SEO checkers hand you a wall of red warnings and stop there. This workspace pairs evidence-first auditing with an interactive Improve mode.",
          steps: [
            {
              num: "1",
              title: "Import URL or Rendered HTML",
              body: "Fetch any public URL or paste rendered DOM HTML for JavaScript-heavy pages, adding your primary target phrase when you want keyword-alignment checks.",
            },
            {
              num: "2",
              title: "Inspect 8 Weighted Audit Pillars",
              body: "Review verified evidence and explicit coverage status across search appearance, headings, content, links, images, technical directives, structured data, and AI search signals.",
            },
            {
              num: "3",
              title: "Edit in Improve Mode & Export",
              body: "Test sharper titles, meta descriptions, and heading fixes right in your working draft with per-item undo, then export a clean change list to publish and re-check.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Evidence-First Page Workspace",
          heading: "Why Marketers & Developers Rely on This On-Page Analyzer",
          intro:
            "Built to eliminate vague checklist scores and show exactly what was inspected, what was skipped, and how to fix each finding.",
          items: [
            {
              title: "Transparent Coverage & Evidence",
              body: "Unchecked items are clearly labeled \"not checked\" instead of counted as failures, keeping every completed finding trustworthy and verifiable.",
              accent: "blue",
            },
            {
              title: "Built-In Improve Mode + Undo",
              body: "Move straight from diagnosis to editing—test new titles, meta descriptions, and heading levels in a side-by-side draft and export your exact diff.",
              accent: "emerald",
            },
            {
              title: "Unified SEO, Schema & AI Search Review",
              body: "Audits JSON-LD/Microdata/RDFa, accessibility fundamentals, canonicals, and authorship/evidence cues in one pass without invented citation promises.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 On-Page Benchmark Matrix",
          heading: "Core SEO, AEO & GEO Signals Inspected on Every Page",
          intro:
            "Use these practical 2026 benchmarks to prioritize high-impact fixes before spending time on minor polish.",
          headers: [
            "Audit Pillar",
            "What We Check",
            "2026 Practical Target",
            "Primary Impact",
          ],
          rows: [
            [
              "Search Appearance",
              "Title tag, meta description, desktop/mobile SERP preview",
              "50–60 char title (<580px); 120–155 char description aligned to intent",
              "Improves organic CTR and prevents awkward SERP truncation",
            ],
            [
              "Heading Hierarchy",
              "Full H1–H6 outline, missing/multiple H1s, skipped levels",
              "1 clear SSR H1 + logical H2 → H3 nesting without skipped depths",
              "Boosts scannability, WCAG accessibility, and LLM passage extraction",
            ],
            [
              "Technical Foundations",
              "Canonical URL, robots directives, language, mobile viewport",
              "Self-referencing canonical, clean indexable directives, valid lang/viewport",
              "Prevents accidental de-indexing and duplicate-URL signal dilution",
            ],
            [
              "Structured Data",
              "JSON-LD, Microdata, Schema.org RDFa syntax & key fields",
              "Valid WebPage + entity schema (Article, FAQPage, Product, SoftwareApplication)",
              "Clarifies entities for Google Rich Results and generative search systems",
            ],
            [
              "Content, Links & Images",
              "Readability, phrase coverage, anchor text, image alt attributes",
              "Front-loaded answers, descriptive internal anchors, alt text on meaningful images",
              "Strengthens topical depth, crawl paths, and AEO/GEO citation readiness",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 On-Page Playbook",
          heading: "High-Leverage Fixes vs. Low-Value Checklist Myths",
          practicesTitle: "What Moves the Needle Most",
          practices: [
            {
              title: "Fix Indexability & Canonical Blockers First",
              body: "A stray noindex tag, broken canonical pointing to another URL, or missing SSR content overrides every copy tweak—always clear technical blockers first.",
            },
            {
              title: "Front-Load Direct Answers Under Clear H2s",
              body: "Lead major sections with a crisp 1–2 sentence answer followed by structured lists, tables, or concrete data so readers and AI Overviews extract facts cleanly.",
            },
            {
              title: "Validate Schema Markup After Every Template Change",
              body: "Structured data is one of the strongest machine-readable entity signals in 2026. Keep JSON-LD synchronized with visible page content.",
            },
            {
              title: "Re-Audit After Publishing Your Draft Changes",
              body: "CMS themes and SEO plugins frequently override titles or inject hidden H2s. Always re-run a live URL audit after pushing updates.",
            },
          ],
          mistakesTitle: "Common On-Page Audit Mistakes to Avoid",
          mistakes: [
            "Chasing a 100/100 checklist score by stuffing keywords into headings or adding bloated boilerplate text.",
            "Ignoring JavaScript rendering—if your SPA hides H1s or copy behind client-side hydration, inspect the rendered DOM HTML.",
            "Obsessing over optional files like llms.txt while leaving broken canonicals, duplicate titles, or missing alt attributes unfixed.",
            "Treating a single-page audit as a substitute for Search Console cannibalization, backlink, and Core Web Vitals checks.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/appearance/ai-features",
          sourceLabel: "Google Search Central: AI Features and Your Website",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Full AI SEO & GEO Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses This Analyzer",
          heading: "Six High-Impact Page Audit Workflows",
          items: [
            {
              title: "Pre-Launch Page & Template QA",
              body: "Catch missing canonicals, skipped heading levels, and empty alt tags on staging or newly published pages before indexing.",
            },
            {
              title: "Refreshing Declining Blog Posts",
              body: "Audit older URLs losing clicks, test updated titles and headings in Improve mode, and export a clean refresh brief.",
            },
            {
              title: "Client Discovery & Technical Tear-Downs",
              body: "Run fast, evidence-backed single-page audits on prospect URLs to highlight concrete metadata, schema, and hierarchy wins.",
            },
            {
              title: "AI Overview & GEO Readiness Reviews",
              body: "Check structured data, authorship clues, and scannable section structure on your top commercial and informational pages.",
            },
            {
              title: "CMS Migration & Redesign Spot Checks",
              body: "Compare key templates after a redesign to confirm titles, H1s, internal links, and JSON-LD survived deployment intact.",
            },
            {
              title: "Developer & SEO Handoff Diffs",
              body: "Export structured Improve-mode change lists so engineers and content editors know the exact tags and copy to update.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page SEO Workbench",
          headline: "Save Your Audits, Track History & Optimize Faster in On-Page Studio",
          description:
            "Open the full On-Page Studio workbench to keep your page audits organized alongside Keyword Studio and the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Rewrite Copy in AI Writer",
          highlights: [
            "Audit & refine live pages inside a dedicated SEO workspace",
            "Pair on-page diagnostics with AI-assisted content refreshes",
            "Switch seamlessly between On-Page, Keyword, and Writer studios",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Deepen Your Page Audit With 6 Specialist Free Tools",
          intro:
            "When the single-page analyzer surfaces a specific opportunity, jump straight into the matching specialist tool.",
          tools: [
            {
              slug: "heading-structure-analyzer",
              label: "Heading Structure Analyzer",
              why: "Inspect your complete H1–H6 tree, catch skipped levels or generic headings, and export a clean Markdown outline.",
            },
            {
              slug: "keyword-density-checker",
              label: "Keyword Density Checker",
              why: "Audit 1-to-4 word phrase frequency and in-context paragraph repetition so your copy stays natural.",
            },
            {
              slug: "semantic-entity-gap-analyzer",
              label: "Semantic Entity Gap Analyzer",
              why: "Uncover missing subtopics and entities your page should cover to compete for topical authority.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Generate clean, valid JSON-LD for Article, FAQPage, Product, or SoftwareApplication schemas.",
            },
            {
              slug: "meta-title-generator",
              label: "Meta Title Generator",
              why: "Craft pixel-safe, high-CTR title tags under 580px to replace truncated or weak titles found in your audit.",
            },
            {
              slug: "serp-rich-result-preview-generator",
              label: "SERP Rich Result Preview",
              why: "Preview how your updated title, meta description, breadcrumb, and rich elements look on desktop and mobile.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for On-Page Fixes & AI Search Visibility",
          intro:
            "Turn audit findings into polished rewrites, stronger direct answers, and cleaner schema-ready page sections.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Rewrite weak introductions, tighten headings, and upgrade body copy based on your on-page audit findings.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Rewrite this page's H1, opening 100 words, and H2 subheadings to match searcher intent while keeping exact facts intact...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Add citation-ready definitions, structured comparison tables, and clear entity signals for AI Overviews and LLMs.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit this section for AI answer extractability: front-load a 50-word direct answer and convert dense prose into scannable points...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "SEARCH INTENT",
              title: "ChatGPT Prompts for Search Intent Alignment",
              desc: "Ensure your page layout, CTAs, and heading structure match what top-ranking SERP results actually deliver.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Compare this page's current sections against commercial-investigation intent and list the 3 missing proof blocks to add...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Intent Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Go Deeper on Modern On-Page SEO & AI Search",
          intro:
            "Explore practical frameworks for ranking in blue links, earning AI citations, and tracking post-audit lifts.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "Complete 2026 On-Page SEO, AEO & GEO Optimization Guide",
              summary:
                "Learn how metadata, semantic headings, structured data, and entity clarity work together on modern search results.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings After Page Updates",
              summary:
                "Track impressions, CTR, and average position in Search Console to measure the exact ROI of your on-page fixes.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Building a Free Browser-Based Technical & On-Page Audit Stack",
              summary:
                "Pair this analyzer with heading, schema, and Search Console tools for fast, agency-grade page reviews.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="On-Page AI SEO Analyzer FAQ"
        faqs={faqs}
      />
    </>
  );
}
