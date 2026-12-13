import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import HeadingAnalyzerClient from "@/features/heading-analyzer/HeadingAnalyzerClient";

const pageUrl = "https://doitwithai.tools/tools/heading-structure-analyzer";

export const metadata: Metadata = {
  title: "Free Heading Structure Analyzer: Check H1–H6 Hierarchy",
  description:
    "Check any webpage URL, HTML, or Markdown for H1–H6 hierarchy, skipped levels, duplicate or empty headings, and target phrase placement. Export a clean outline or CSV.",
  keywords: [
    "check h1 h2 tags",
    "heading structure analyzer",
    "h1 tag checker",
    "h1 h2 h3 hierarchy checker",
    "heading hierarchy analyzer",
    "h1 length checker",
    "seo heading checker",
    "html outline checker",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free Heading Structure Analyzer: Check H1–H6 Hierarchy",
    description:
      "Inspect your page's H1–H6 heading outline, catch skipped levels and duplicates, and export a clean Markdown or CSV report.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Heading Structure Analyzer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Heading Structure Analyzer: Check H1–H6 Hierarchy",
    description: "Check heading hierarchy from a live URL, pasted HTML, or Markdown.",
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
    question: "Should a webpage have only one H1 tag in 2026?",
    answer:
      "Google can parse multiple H1 tags without issuing a penalty, so it is not a hard ranking error. However, using one clear, unique H1 rendered in the initial HTML remains the strongest best practice for screen-reader accessibility, clean document outlines, and unambiguous AI Overview topic extraction—which is why this tool flags multiple H1s as a warning.",
  },
  {
    question: "What is a skipped heading level and why does it matter?",
    answer:
      "A skipped level occurs when nesting jumps down by more than one step—such as going directly from an H2 to an H4 without an H3 in between. It disrupts screen-reader navigation and muddies semantic parent-child relationships. Moving back up the tree (for example, from an H4 to the next H2 section) is completely normal and valid.",
  },
  {
    question: "Can I analyze headings from a live URL as well as HTML or Markdown?",
    answer:
      "Yes. Enter any public URL to inspect its returned HTML, or switch to Paste content for raw HTML or Markdown drafts. If a JavaScript single-page app renders headings only after hydration, copy the rendered outer HTML of the <main> element from DevTools and paste it in.",
  },
  {
    question: "Is my pasted HTML or Markdown sent to a server?",
    answer:
      "No. Pasted HTML and Markdown are parsed locally inside your browser tab and embedded scripts are never executed. Only live URL checks send the public address to fetch its returned HTML.",
  },
  {
    question: "Why does the analyzer ignore some headings in my header or footer?",
    answer:
      "When \"main content only\" is enabled, navigation, footer, and sidebar headings are excluded so your outline focuses on the actual article or landing-page body. Hidden headings (using hidden, aria-hidden, or inline display:none) are flagged separately and kept out of core structure checks.",
  },
  {
    question: "Does the structure score predict Google rankings?",
    answer:
      "No. The transparent structure score reflects six measurable HTML outline checks (such as H1 presence, nesting order, empty/duplicate headings, and length). It helps you ship accessible, scannable pages—not guarantee specific SERP positions.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools Heading Structure Analyzer",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Extract H1–H6 outlines from any public URL, pasted HTML, or Markdown draft",
        "Detect missing, multiple, empty, hidden, duplicate, and generic headings",
        "Flag skipped nesting levels (such as H2 to H4) for SEO and WCAG accessibility",
        "Check target keyword placement by heading level without distorting structure score",
        "Filter main content vs. full-page DOM headings",
        "Copy the visual outline as Markdown or export a CSV audit report",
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
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "Heading Structure Analyzer", item: pageUrl },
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
      name: "How to audit and fix H1–H6 heading hierarchy for SEO and accessibility",
      description:
        "Extract a webpage's heading outline, fix skipped levels and duplicate headings, and export a clean report in three steps.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Enter a public URL or paste HTML / Markdown",
          text: "Load your live webpage URL or paste HTML/Markdown content, and choose whether to audit main content only or the full DOM.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Inspect the visual outline and target phrase placement",
          text: "Review every H1–H6 tag in order, optionally add a target phrase to see which heading levels include it, and review errors before warnings.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Fix hierarchy issues, export, and re-check",
          text: "Resolve missing or empty headings, eliminate skipped nesting levels, copy the Markdown outline or download the CSV, and re-check after updating your page.",
        },
      ],
    },
  ],
};

export default function HeadingStructureAnalyzerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="heading-structure-analyzer"
        title="Heading Structure Analyzer: Check Your H1–H6 Hierarchy"
        description="Enter a website or article URL to explore its heading hierarchy. Find missing H1s, skipped levels, and repeated headings. See practical fixes and target phrase placement in one visual dashboard."
        categoryLabel="AI SEO Tools"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <HeadingAnalyzerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="heading-structure-analyzer"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 SEO, Accessibility & AI Search",
          heading: "Why Does Clean H1–H6 Heading Structure Matter?",
          body: "HTML heading tags (H1 through H6) build the semantic outline of a webpage for readers, screen readers, search crawlers, and AI answer engines. Using one clear H1 for the primary topic, descriptive H2s for main sections, and logically nested H3s without skipped levels makes pages easier to skim, improves WCAG accessibility, and helps Google and LLMs extract accurate section-level answers.",
        }}
        workflow={{
          eyebrow: "3-Step Outline Audit Workflow",
          heading: "Inspect, Fix & Export Any Webpage's Heading Tree",
          intro:
            "Audit live URLs, raw HTML templates, or Markdown drafts before publishing to catch structural mistakes hidden behind visual CSS styling.",
          steps: [
            {
              num: "1",
              title: "Load URL, HTML, or Markdown",
              body: "Enter a public webpage URL or paste HTML/Markdown directly, then toggle \"main content only\" to separate body structure from navbars and footers.",
            },
            {
              num: "2",
              title: "Spot Errors & Skipped Levels",
              body: "Scan the indented H1–H6 tree for missing or empty headings, skipped nesting steps (like H2 → H4), duplicate text, and optional target phrase placement.",
            },
            {
              num: "3",
              title: "Export Outline & Re-Verify",
              body: "Copy the cleaned outline as Markdown or download a CSV audit sheet for your editor or developer, then re-run the check once published.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for SEOs, Writers & Accessibility QA",
          heading: "What Sets This Heading Hierarchy Analyzer Apart",
          intro:
            "Visual font size frequently hides broken semantic HTML. This tool reveals the true DOM outline that assistive devices and search bots actually read.",
          items: [
            {
              title: "Main-Content vs. Full-DOM Toggle",
              body: "Isolate article headings inside <main> or inspect the entire page to catch theme widgets, logo wrappers, or footer columns accidentally using H1 or H2 tags.",
              accent: "blue",
            },
            {
              title: "6-Check Transparent Structure Score",
              body: "Separates hard structural errors (missing/empty headings) from warnings (multiple H1s, skipped levels, generic labels) without hiding behind black-box scoring.",
              accent: "emerald",
            },
            {
              title: "Multi-Format Input + Instant Exports",
              body: "Works on live public URLs, pasted HTML (including SSR/DevTools captures), and Markdown drafts—with one-click Markdown and CSV exports.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "H1–H6 Semantic Reference",
          heading: "HTML Heading Roles, Length Targets & 2026 Best Practices",
          intro:
            "Treat headings like a book's table of contents: semantic structure first, CSS classes for visual styling.",
          headers: [
            "Heading Tag",
            "Semantic Role",
            "2026 SEO & Accessibility Target",
            "Common Misuse to Fix",
          ],
          rows: [
            [
              "H1",
              "Primary page title (book title)",
              "1 unique SSR-rendered H1 aligned with Title tag & core search intent (~20–70 chars)",
              "Using H1 on a navbar logo, leaving it empty, or hiding it until JS loads",
            ],
            [
              "H2",
              "Major chapters / core subtopics",
              "Descriptive, scannable (~30–65 chars); question-format H2s work well for AEO snippets",
              "Using vague labels like \"Overview\" or stuffing the exact head keyword into every H2",
            ],
            [
              "H3",
              "Supporting subsections under an H2",
              "Clarifies steps, comparisons, or sub-criteria inside its parent H2 chapter",
              "Jumping straight from H1 to H3 because H3 looks better visually in the theme",
            ],
            [
              "H4 – H6",
              "Deeply nested sub-points (rarely needed)",
              "Use strictly inside long technical docs or legal specs when H3 needs further breakdown",
              "Using H4/H5 for sidebar widgets, card badges, or footer link headers",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Heading Structure Playbook",
          heading: "Clean Semantic Outlines vs. Common Styling Shortcuts",
          practicesTitle: "What Makes Headings Work for Humans & AI Search",
          practices: [
            {
              title: "Separate Visual Styling From Semantic Level",
              body: "Never pick an H4 over an H2 just because you want smaller text. Choose the right semantic tag for the outline and control font size with CSS classes.",
            },
            {
              title: "Write Self-Contained, Descriptive H2 Subheadings",
              body: "A reader skimming only your H1 and H2s should understand your entire argument. Specific headings also help AI Overviews match passages to sub-queries.",
            },
            {
              title: "Keep Headings Concise & Under ~60–70 Characters",
              body: "Turn long paragraph-style headings into crisp headers followed by a clean opening sentence so mobile readers don't face four-line walls of bold text.",
            },
            {
              title: "Ensure Your H1 Exists in Initial Server-Rendered HTML",
              body: "Verify that your H1 is present in initial HTML rather than injected late by client-side JavaScript so crawlers and previews read it reliably.",
            },
          ],
          mistakesTitle: "Frequent Heading Mistakes Caught in Audits",
          mistakes: [
            "Wrapping site logos, cookie banners, or promo popups in <h1> or <h2> tags across every page template.",
            "Skipping levels going deeper (H1 → H3 or H2 → H4), which breaks keyboard and screen-reader outline navigation.",
            "Using empty heading tags (<h2></h2>) for spacing or wrapping decorative icons in heading elements without accessible text.",
            "Repeating identical generic headings (like \"Read More\" or \"Features\") across multiple sections on the same page.",
          ],
          sourceUrl: "https://www.w3.org/WAI/tutorials/page-structure/headings/",
          sourceLabel: "W3C WAI Tutorial: Accessible Heading Structure",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Read Our On-Page & Structure SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Analyzer",
          heading: "Six Everyday Heading & Outline QA Workflows",
          items: [
            {
              title: "Blog & Editorial Pre-Publish Checks",
              body: "Paste Markdown or HTML drafts to verify logical H1 → H2 → H3 flow and balanced keyword placement before publishing.",
            },
            {
              title: "Theme & CMS Template Audits",
              body: "Switch to full-DOM mode to spot WordPress, Shopify, or Webflow themes that accidentally use H2s in footers or sidebars.",
            },
            {
              title: "WCAG & Accessibility Compliance",
              body: "Identify skipped heading depths, empty tags, and aria-hidden headings that disrupt screen-reader navigation.",
            },
            {
              title: "Competitor Outline Teardowns",
              body: "Enter top-ranking competitor URLs to inspect how they organize H2/H3 subtopics and spot coverage gaps you can beat.",
            },
            {
              title: "AI Overview & Featured Snippet Tuning",
              body: "Spot vague section titles and rewrite them into clear, question-aligned H2s that answer engines can cite cleanly.",
            },
            {
              title: "Content Refresh & Consolidation",
              body: "Export the current page's Markdown outline to plan cleaner section restructuring before updating an older guide.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & Writer Workbenches",
          headline: "Fix Your Headings Alongside Full On-Page SEO & Copy Edits",
          description:
            "Open On-Page Studio to audit headings together with metadata, schema, and links—or jump into the AI Content Writer to rebuild weak sections fast.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Inspect headings alongside titles, canonicals & structured data",
            "Edit heading levels and section copy inside one workspace",
            "Keep your entire on-page QA workflow connected",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Strengthen Your Page Structure With 6 Related Free Tools",
          intro:
            "Combine heading hierarchy checks with sharper H1s, clean outlines, readability QA, and full-page SEO audits.",
          tools: [
            {
              slug: "h1-heading-generator",
              label: "H1 Heading Generator",
              why: "Generate clear, intent-aligned H1 headlines when your audit flags a missing, weak, or duplicate primary heading.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Audit your headings alongside metadata, canonicals, schema markup, links, and AI search readiness.",
            },
            {
              slug: "table-of-contents-generator",
              label: "Table of Contents Generator",
              why: "Turn a clean H2–H3 hierarchy into jump-link navigation that improves user experience and sitelink eligibility.",
            },
            {
              slug: "article-outline-generator",
              label: "Article Outline Generator",
              why: "Build a logical H1–H3 outline from scratch before drafting so you never have to untangle skipped levels later.",
            },
            {
              slug: "readability-checker",
              label: "Readability Checker",
              why: "Pair crisp headings with scannable paragraph lengths and clear sentence structure.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Format concise 40–60 word answers directly beneath question-based H2 headings for snippets and AI Overviews.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Cleaner Outlines & Scannable Headings",
          intro:
            "Use ready-made prompts to turn messy drafts into accessible H1–H3 outlines built for readers, Google, and AI Overviews.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Rewrite vague headings into specific, intent-matched H1s and H2s without crossing into keyword stuffing.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Audit this H1–H4 outline: eliminate skipped levels, replace vague labels with descriptive H2s, and keep every heading under 65 characters...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Pair question-driven H2 subheadings with crisp, citation-ready opening answers that LLMs and AI Overviews extract accurately.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Convert these generic H2 headings into natural reader questions and write a direct 45-word answer immediately under each one...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Outline Architecture Prompts",
              desc: "Ensure each article's H2/H3 structure covers every subtopic cleanly without overlapping neighboring cluster pages.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Build a clean H1–H3 hierarchy for [Topic] that covers all core sub-entities while linking out to dedicated spoke guides...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Learn How Structure Powers SEO & Accessibility",
          intro:
            "Explore practical guides on content outlining, on-page QA, and measuring organic impact after structural updates.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Outlines & Heading Flow",
              summary:
                "Translate keyword clusters into clean H1–H3 hierarchies that satisfy search intent from the very first scroll.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings After Restructuring a Page",
              summary:
                "Measure whether clearer headings, jump links, and improved scannability lift impressions and snippet ownership.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Tools for Pre-Publish Editorial QA",
              summary:
                "Run heading, density, readability, and SERP preview checks in under five minutes before hitting publish.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Heading Structure Analyzer FAQ"
        faqs={faqs}
      />
    </>
  );
}
