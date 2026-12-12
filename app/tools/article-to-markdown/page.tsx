import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ArticlePdfClient from "@/features/article-conversion/ArticlePdfClient";

const pageUrl = "https://doitwithai.tools/tools/article-to-markdown";
const title =
  "Free Article to Markdown Converter | Clean .MD & YAML Frontmatter for LLMs, Obsidian & Notion";
const description =
  "Convert any public article URL or pasted HTML into clean, boilerplate-free Markdown (.MD) with YAML frontmatter, ATX headings, GFM tables, code blocks, and reference links—cutting LLM token bloat by up to 80%+.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Article to Markdown (.MD)",
  category: "Content Conversion · LLM & Obsidian Ready",
  ctaText: "Strip HTML Noise. Export Clean .MD.",
  features: "YAML Frontmatter,GFM Tables & Code,80%+ LLM Token Savings",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "article to markdown converter free",
    "webpage to markdown for llm rag",
    "html to markdown with yaml frontmatter",
    "convert blog post to obsidian markdown",
    "clean markdown web clipper browser tool",
    "reduce llm token cost html to markdown 2026",
    "download webpage as md file",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title,
    description,
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image],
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
    question: "What Markdown syntax and document structure are preserved?",
    answer:
      "The converter outputs clean ATX headings (# through ######), paragraphs, ordered and unordered lists, blockquotes, fenced code blocks, GitHub-Flavored Markdown (GFM) pipe tables, image references, and numbered reference links.",
  },
  {
    question:
      "Why is converting web articles to Markdown so effective for ChatGPT, Claude, Gemini, and RAG pipelines?",
    answer:
      "Raw webpage HTML is packed with navigation bars, CSS utility classes, tracking scripts, and nested divs that inflate page weight by 4x–10x. Stripping boilerplate into clean Markdown typically cuts input token count by 80%–97% while preserving headings, lists, and tables for more accurate AI reasoning.",
  },
  {
    question: "Can I include YAML frontmatter for Obsidian, Astro, Hugo, or Next.js?",
    answer:
      "Yes. Toggle YAML frontmatter to prepend the reviewed title, author byline, publication date, and canonical source URL at the top of your .md file so it drops straight into Obsidian vaults, Notion imports, or Git-based static site generators.",
  },
  {
    question: "Can I edit or remove unwanted sections before downloading the .md file?",
    answer:
      "Yes. Before exporting, you can review the extracted article blocks, edit headings or paragraphs, adjust table rows, and strip any leftover promotional callouts so your final Markdown file is spotless.",
  },
  {
    question: "What if a website blocks automated URL import or sits behind a login?",
    answer:
      "Switch to Paste HTML or Paste Text mode for content you have permission to archive. The converter does not bypass paywalls or login walls, and pasted HTML is parsed locally in your browser without running page scripts.",
  },
  {
    question: "Does the converter handle HTML tables cleanly in Markdown?",
    answer:
      "Yes. Supported HTML tables are converted into clean GitHub-Flavored Markdown pipe tables with header separators, and you can edit table cells directly in the preview before downloading.",
  },
  {
    question: "Where does the conversion run—is my pasted content sent to an AI model?",
    answer:
      "Pasted text and pasted HTML parsing, block editing, and .MD file generation run deterministically in your browser without sending your text to an AI provider. Only public URL imports and optional image fetches use our server.",
  },
  {
    question: "Is this Article to Markdown Converter free without creating an account?",
    answer:
      "Yes. Convert public URLs or pasted HTML into clean, portable .md files with YAML frontmatter completely free in your browser.",
  },
];

export default function ArticleToMarkdownPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Article to Markdown (.MD) Converter",
        alternateName: [
          "Webpage to Markdown Converter",
          "HTML to Markdown with YAML Frontmatter",
          "LLM & Obsidian Markdown Clipper",
        ],
        url: pageUrl,
        description,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          {
            name: "Content Conversion",
            item: "https://doitwithai.tools/tools/categories/content-conversion",
          },
          { name: "Article to Markdown", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Convert a Web Article into Clean Markdown (.MD)",
        description:
          "Strip HTML boilerplate from a public article URL or pasted markup and download clean Markdown with YAML frontmatter in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter a public URL or paste HTML/text",
            text: "Import a public webpage or paste copied HTML/text into the browser workspace.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review extracted blocks and toggle YAML frontmatter",
            text: "Verify the title, byline, headings, tables, and reference links, and delete any extraneous blocks.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy or download your portable .MD file",
            text: "Export clean GitHub-Flavored Markdown ready for Obsidian, Notion, Git repositories, or LLM/RAG context.",
          },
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
    <main className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <ToolLandingHero
        slug="article-to-markdown"
        title="Article to Markdown for notes and docs"
        description="Turn a public webpage or pasted HTML into clean, structured Markdown with YAML frontmatter, tables, and reference links. Download a ready-to-use .md file."
        categoryLabel="Content Conversion"
        categoryHref="/tools/categories/content-conversion"
        workspaceId="tool-studio-workspace"
      >
        <ArticlePdfClient format="markdown" />
      </ToolLandingHero>

      <ToolSupportSections
        slug="article-to-markdown"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "Why convert web articles to Markdown (.MD)?",
          body: "Converting web articles to Markdown strips navigation bars, CSS bloat, and scripts while preserving semantic headings, lists, code blocks, and GFM pipe tables. This reduces LLM and RAG token overhead by roughly 80%–97% and produces plain-text .MD files with YAML frontmatter ready for Obsidian, Notion, GitHub, and static sites.",
        }}
        workflow={{
          eyebrow: "3-Step Deterministic Workflow",
          heading: "From cluttered webpage HTML to clean .MD in seconds",
          intro:
            "Extract semantic structure deterministically—no hallucinations, no stray CSS classes, and full block-level control before you save.",
          steps: [
            {
              num: "01",
              title: "Import URL or Paste HTML",
              body: "Load any public article URL or paste copied HTML/text directly into the editor to isolate the main reading content.",
            },
            {
              num: "02",
              title: "Edit Blocks & Frontmatter",
              body: "Verify title, author, publication date, and source URL metadata, and remove any leftover sidebar or newsletter fragments.",
            },
            {
              num: "03",
              title: "Export Portable .MD",
              body: "Copy or download clean GitHub-Flavored Markdown with YAML frontmatter for Obsidian, Notion, Git repos, or AI prompt context.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Engineered for Knowledge & AI Workflows",
          heading: "Clean semantic Markdown without manual cleanup",
          intro:
            "Built for writers, developers, and researchers who need deterministic, version-control-friendly plain text.",
          items: [
            {
              title: "80%+ LLM & RAG Token Savings",
              body: "Eliminate nested layout divs, inline styles, and tracking markup so your ChatGPT, Claude, or Gemini context window focuses purely on real content.",
              accent: "blue",
            },
            {
              title: "YAML Frontmatter Built In",
              body: "Automatically format title, author, date, and source URL headers so clipped notes index cleanly in Obsidian, Astro, Hugo, and MDX blogs.",
              accent: "emerald",
            },
            {
              title: "GFM Tables & Reference Links",
              body: "Preserve multi-column data tables as clean pipe tables and convert inline URLs into tidy, auditable reference links.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Format & Token Efficiency Matrix",
          heading: "Clean Markdown (.MD) vs. Raw HTML vs. Plain Text",
          intro:
            "See how Markdown balances machine efficiency for LLMs and RAG pipelines with full structural fidelity for human knowledge bases.",
          headers: [
            "Format",
            "Typical Token Weight (800-Word Article)",
            "Headings & Tables Preserved?",
            "Best Destinations",
            "Git / Diff Friendly?",
          ],
          rows: [
            [
              "Clean Markdown (.MD)",
              "~1,200–2,000 tokens (80%–97% smaller)",
              "Yes (ATX headings + GFM tables)",
              "Obsidian, Notion, GitHub, LLMs, RAG, MDX",
              "Yes (clean line diffs)",
            ],
            [
              "Raw Webpage HTML",
              "~18,000–60,000+ tokens (heavy DOM noise)",
              "Yes (buried in CSS/nav markup)",
              "Browser rendering only",
              "Poor (noisy markup)",
            ],
            [
              "Plain Text (.TXT)",
              "~1,100–1,600 tokens",
              "No (flattens hierarchy & tables)",
              "Basic notes & scratchpads",
              "Yes (loses structure)",
            ],
            [
              "Word / PDF Copy-Paste",
              "Varies (hidden styling artifacts)",
              "Partially (tables often break)",
              "Offline print & office docs",
              "No (binary formats)",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Markdown & Knowledge-Base Playbook",
          heading: "Best Practices vs. Common Conversion Mistakes",
          practicesTitle: "How to Get Production-Ready Markdown Every Time",
          practices: [
            {
              title: "Always keep YAML frontmatter enabled for research vaults",
              body: "Storing canonical source URLs and publication dates in frontmatter makes every Obsidian or Notion note verifiable months later.",
            },
            {
              title: "Review pipe tables before feeding Markdown into RAG",
              body: "Clean column headers and aligned cells dramatically improve how retrieval pipelines and LLMs extract comparative data.",
            },
            {
              title: "Use Paste HTML for gated docs you own or have rights to",
              body: "When migrating your own CMS posts or internal wikis, pasting the article HTML preserves nested lists and code fences accurately.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Feeding raw 100 KB webpage HTML into LLM prompts, wasting tokens on cookie banners, footers, and SVG icons.",
            "Dropping the source URL from clipped notes, making it impossible to cite or re-verify statistics later.",
            "Leaving broken relative links (/docs/guide) without supplying the base source URL during HTML paste.",
            "Archiving paywalled or copyrighted third-party articles without permission.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Read AI Search & Markdown Documentation Guides",
        }}
        useCases={{
          eyebrow: "Where Clean Markdown Shines",
          heading: "6 Everyday Workflows for Converted .MD Files",
          items: [
            {
              title: "LLM Context & RAG Knowledge Ingestion",
              body: "Feed clean, token-efficient articles into Claude, ChatGPT, Gemini, or vector databases without HTML boilerplate distorting chunking.",
            },
            {
              title: "Obsidian & Logseq Second-Brain Archiving",
              body: "Clip technical guides and industry research with YAML frontmatter so notes stay searchable, linkable, and future-proof.",
            },
            {
              title: "CMS & Static-Site Migrations",
              body: "Move legacy WordPress or HTML blog posts into Astro, Next.js MDX, Hugo, or Ghost without carrying over messy inline styles.",
            },
            {
              title: "GitHub Wikis & Developer Docs",
              body: "Convert web tutorials or release announcements into clean Markdown READMEs and version-controlled team documentation.",
            },
            {
              title: "Notion Workspace Imports",
              body: "Import structured .MD files directly into Notion pages with intact H2/H3 outlines, bullet lists, and data tables.",
            },
            {
              title: "Editorial Audits & Content Refreshes",
              body: "Pull an existing live article into clean Markdown so editors can diff rewrites and tighten E-E-A-T sections quickly.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Turn Markdown research into published, search-backed articles",
          description:
            "Once you have clean source notes, jump into AI Content Writer Studio to draft E-E-A-T guides with live SERP intelligence, internal sitemap links, and instant Markdown/HTML export.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer Studio",
          secondaryHref: "/studio/technical",
          secondaryLabel: "Open Technical SEO Studio",
          highlights: [
            "Export finished articles cleanly to Markdown, HTML, Word, or CMS",
            "Generate llms.txt & clean semantic structure for AI search crawlers",
            "Audit on-page headings, entities, and schema in one connected workspace",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/technical", label: "Technical Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Markdown & Content Conversion Tools",
          items: [
            {
              slug: "article-to-pdf",
              label: "Article to PDF Converter",
              why: "Generate a clean paginated PDF reading copy with embedded fonts and selectable images.",
            },
            {
              slug: "article-to-word",
              label: "Article to Word (.DOCX)",
              why: "Convert web articles into editable Microsoft Word files for client reviews.",
            },
            {
              slug: "article-to-html-cheatsheet",
              label: "Article to HTML Cheatsheet",
              why: "Distill long guides into a 1-page printable visual summary card.",
            },
            {
              slug: "llms-txt-generator",
              label: "llms.txt Generator",
              why: "Publish a Markdown-formatted /llms.txt index so AI crawlers discover your best pages.",
            },
            {
              slug: "table-of-contents-generator",
              label: "Table of Contents Generator",
              why: "Create Markdown and HTML anchor-link TOCs from your article headings.",
            },
            {
              slug: "source-pdf-to-article-generator",
              label: "Source PDF to Article Generator",
              why: "Transform research PDFs and whitepapers into structured web articles.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "AI Search, RAG & Citation Optimization Prompt Library",
              desc: "Prompts for structuring clean Markdown guides, llms.txt files, and verifiable entity blocks for AI engines.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Convert this cleaned Markdown research note into a citation-ready guide with a 50-word answer block and structured comparison table...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AI Search Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Content Repurposing & Multi-Format Prompt Vault",
              desc: "Feed your clean .MD exports into structured prompts to create newsletters, threads, and documentation.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Using this Markdown source [MD_CONTENT], extract 5 key insights and rewrite them for a technical newsletter without losing stats...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "On-Page SEO & Semantic Heading Prompt Library",
              desc: "Refine H2/H3 hierarchies, tighten paragraphs, and add internal links when migrating Markdown articles.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Audit the H2 and H3 hierarchy in this Markdown draft for '[Keyword]', fix heading gaps, and tighten paragraphs to 2–3 sentences...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "AI Search & Structure · 7 Min Read",
              title:
                "What to Do After Keyword Research: Structuring Clean Content for Humans & LLMs",
              summary:
                "Why clean heading hierarchy, semantic tables, and Markdown-friendly formatting help both readers and AI crawlers.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Editorial Playbook · 8 Min Read",
              title:
                "How to Audit & Refresh Existing Articles Using Clean Markdown Diffs",
              summary:
                "Export underperforming posts to Markdown, fix information gaps, and republish stronger E-E-A-T drafts.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "Conversion Stack · 6 Min Read",
              title:
                "Best Free Browser Tools for Markdown, PDF & Content Conversion in 2026",
              summary:
                "Compare deterministic, privacy-first browser converters for Obsidian, Notion, and AI workflows.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Article to Markdown Converter FAQs"
        faqs={faqs}
      />
    </main>
  );
}
