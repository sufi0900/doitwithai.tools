import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import LlmsTxtClient from "@/features/llms-txt-generator/LlmsTxtClient";

const pageUrl = "https://doitwithai.tools/tools/llms-txt-generator";

export const metadata: Metadata = {
  title: "Free llms.txt Generator | AI Docs & Agent Index Tool",
  description:
    "Build a spec-compliant /llms.txt Markdown index for your documentation, product, or site: add curated sections by hand or import from sitemap.xml, then validate and download.",
  keywords: [
    "llms.txt generator",
    "llms.txt",
    "llms.txt validator",
    "AI documentation index",
    "generative engine optimization",
    "GEO tool",
    "agentic browsing llms.txt",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free llms.txt Generator | AI Docs & Agent Index Tool",
    description:
      "Build a curated, spec-compliant /llms.txt file by hand or imported from sitemap.xml—with honest 2026 guidance.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools llms.txt Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free llms.txt Generator | AI Docs & Agent Index Tool",
    description:
      "Build, review, copy, and download a spec-compliant /llms.txt file.",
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
    question: "Does llms.txt improve Google Search rankings or AI Overviews in 2026?",
    answer:
      "No. Google's May 2026 generative AI search documentation and John Mueller explicitly confirmed that Google Search ignores llms.txt for rankings, AI Overviews, and AI Mode. Independent 2026 log studies also show mainstream search bots rarely request it.",
  },
  {
    question: "Then who actually benefits from publishing /llms.txt in 2026?",
    answer:
      "Developer documentation, API references, SaaS help centers, and open-source tools benefit most—because AI coding agents (Cursor, Claude Code, Codex) and agentic workflows read curated /llms.txt Markdown maps (and optional /llms-full.txt) to ingest docs cleanly without HTML noise.",
  },
  {
    question: "Does llms.txt block or control AI crawlers like robots.txt?",
    answer:
      "No. llms.txt is a curated Markdown directory, not an access-control standard. To allow or block GPTBot, ClaudeBot, OAI-SearchBot, or PerplexityBot, you must use robots.txt or server/edge firewall rules.",
  },
  {
    question: "Where should I host the downloaded file and what should it be named?",
    answer:
      "Name it strictly lowercase llms.txt (not llm.txt or LLMs.txt) and place it at your domain root—https://yourdomain.com/llms.txt—right alongside robots.txt and sitemap.xml.",
  },
  {
    question: "Should I list every URL from my sitemap inside llms.txt?",
    answer:
      "No. Dumping 500 unfiltered URLs defeats the entire purpose of llms.txt. Keep it tight—10 to 40 curated, highest-value docs, product specs, pricing, and pillar guides with concise one-line factual descriptions.",
  },
  {
    question: "Why does sitemap import accept a single urlset sitemap instead of a sitemap index?",
    answer:
      "Reading a single urlset sitemap keeps imports fast, safe, and focused so you curate only your priority section (such as sitemap-docs.xml or sitemap-tools.xml) rather than dumping an entire multi-file index.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools llms.txt Generator",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Spec-compliant llmstxt.org Markdown structure (H1, blockquote summary, H2 sections, Optional section)",
        "One-click sitemap.xml URL import for fast curation",
        "Real-time format and link validation checklist",
        "Raw Markdown editor, copy, and root /llms.txt download",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to create and deploy a clean /llms.txt file in three steps",
      description:
        "Add your project summary, curate priority docs or product URLs, validate the Markdown spec, and upload to your site root.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Write a factual H1 site name and blockquote summary",
          text: "State plainly what your product, docs, or website does in 1–2 concrete sentences without marketing fluff.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Curate priority H2 sections or import from a section sitemap",
          text: "Add 10–40 high-value canonical URLs (docs, API reference, pricing, key guides) with brief one-line descriptions, placing secondary links under Optional.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Validate Markdown syntax and deploy at /llms.txt",
          text: "Check for broken URLs or missing headings, download llms.txt, upload it to https://yourdomain.com/llms.txt, and keep it updated when key URLs change.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "llms.txt Generator", item: pageUrl },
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

export default function LlmsTxtGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="llms-txt-generator"
        title="llms.txt Generator for AI Crawler-Ready Websites"
        description="Curate your highest-value documentation, guides, and product URLs—or import them straight from your sitemap.xml—to build a clean, spec-compliant /llms.txt file."
        categoryLabel="GEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <LlmsTxtClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="llms-txt-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · Honest Late-2026 llms.txt Reality",
          heading: "What Is llms.txt & Should Your Site Publish One in 2026?",
          body: "llms.txt is a lightweight root Markdown file giving AI coding tools and agents a clean index of your key docs and pages without HTML clutter. Google confirmed in May 2026 that Search and AI Overviews ignore it—so treat it as a practical 15-minute convenience for developer docs, SaaS references, and agent workflows, never as an SEO ranking hack.",
        }}
        workflow={{
          eyebrow: "3-Step Curated llms.txt Workflow",
          heading: "Build a Spec-Compliant /llms.txt Index Without Bloating Context",
          intro:
            "Follow the official llmstxt.org Markdown hierarchy—H1 title, blockquote summary, curated H2 link groups, and an Optional section.",
          steps: [
            {
              num: "1",
              title: "Define Your Site Summary",
              body: "Enter your exact brand or project name (H1) and a factual 1–2 sentence blockquote summary explaining what you offer.",
            },
            {
              num: "2",
              title: "Curate Key URLs or Import Sitemap",
              body: "Import a focused urlset sitemap or manually group your top 10–40 docs, API specs, tools, and pricing pages under clear H2 headings.",
            },
            {
              num: "3",
              title: "Validate & Deploy to Root /llms.txt",
              body: "Verify Markdown formatting and absolute HTTPS links, download llms.txt, and publish it at https://yourdomain.com/llms.txt.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Spec-Compliant & Zero Hype",
          heading: "Why Docs Teams & Technical SEOs Use This llms.txt Builder",
          intro:
            "Enforces the clean llmstxt.org Markdown specification while keeping expectations grounded in real 2026 crawler behavior.",
          items: [
            {
              title: "Strict llmstxt.org Markdown Structure",
              body: "Formats H1 title, blockquote summary, H2 sections, bulleted [Title](URL): description lines, and the special ## Optional section automatically.",
              accent: "blue",
            },
            {
              title: "Fast Sitemap.xml Section Importer",
              body: "Pull candidate URLs directly from a section sitemap, trim out low-value noise, and organize your highest-signal pages in minutes.",
              accent: "emerald",
            },
            {
              title: "Live Validation & Raw Markdown Editor",
              body: "Catches missing HTTPS protocols, empty descriptions, or broken headings before you copy or download the final file.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Root Discovery Files Compared",
          heading: "llms.txt vs. robots.txt vs. sitemap.xml in Late 2026",
          intro:
            "Each root file serves a completely different job—none replaces the other two.",
          headers: [
            "Root File",
            "Primary Purpose",
            "Official Search / AI Adoption (2026)",
            "When You Need It",
          ],
          rows: [
            [
              "/robots.txt",
              "Crawl access governance (Allow / Disallow per user-agent)",
              "Universal standard (Googlebot, Bingbot, GPTBot, ClaudeBot, PerplexityBot)",
              "Every public website (mandatory foundation)",
            ],
            [
              "/sitemap.xml",
              "Complete index of canonical HTTP 200 URLs + lastmod dates",
              "Universal standard across Google Search Console & Bing Webmaster Tools",
              "Every site with 10+ pages or frequent updates",
            ],
            [
              "/llms.txt",
              "Curated Markdown map of top docs/pages for LLMs & coding agents",
              "Ignored by Google Search/AIO; used by AI coding tools & agentic docs workflows",
              "Developer docs, API references, SaaS help centers, and agent-facing products",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Honest Implementation Playbook",
          heading: "Smart llms.txt Practices vs. Common Misconceptions",
          practicesTitle: "How to Make /llms.txt Actually Useful",
          practices: [
            {
              title: "Curate Your Top 10–40 Reference Pages—Not Every Blog Post",
              body: "AI coding tools and agents value density. Link to getting-started docs, API references, pricing, architecture overviews, and core tools.",
            },
            {
              title: "Write Factual, Zero-Fluff One-Line Descriptions",
              body: "Skip marketing adjectives ('revolutionary', 'world-class'). Describe exact endpoints, specs, or workflows so an agent knows which URL to fetch.",
            },
            {
              title: "Use the ## Optional Section for Secondary Context",
              body: "Per the llmstxt.org spec, links under ## Optional can be skipped by agents running tight context budgets.",
            },
            {
              title: "Maintain It Automatically—or Skip It",
              body: "A stale llms.txt pointing to 404s or old pricing is worse than having none. Regenerate it alongside major doc releases.",
            },
          ],
          mistakesTitle: "Misconceptions & Mistakes to Avoid",
          mistakes: [
            "Treating llms.txt as a ranking boost for Google Search or AI Overviews (Google explicitly confirmed it is ignored for Search).",
            "Assuming llms.txt blocks AI training bots—use robots.txt (GPTBot, ClaudeBot, Google-Extended) for crawl control.",
            "Dumping thousands of raw sitemap URLs into llms.txt without curation or concise descriptions.",
            "Naming the file llm.txt or LLMs.txt (case-sensitive Linux servers will return 404 for /llms.txt).",
          ],
          sourceUrl: "https://llmstxt.org/",
          sourceLabel: "Official /llms.txt Proposal Specification (llmstxt.org)",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore 2026 AI Search & GEO Guides",
        }}
        useCases={{
          eyebrow: "Who Benefits Most From /llms.txt",
          heading: "Six Practical llms.txt Implementation Workflows",
          items: [
            {
              title: "Developer Documentation & API Portals",
              body: "Give Cursor, Claude Code, and developer agents a crisp Markdown map of SDK guides, endpoints, and changelogs.",
            },
            {
              title: "SaaS Product & Help Center Docs",
              body: "Surface pricing tiers, integration guides, security specs, and troubleshooting docs in one flat, scannable index.",
            },
            {
              title: "Open-Source Libraries & Frameworks",
              body: "Help AI coding assistants find your current v2/v3 docs instead of hallucinating deprecated v1 syntax.",
            },
            {
              title: "Free Web Tool Suites & Directories",
              body: "List canonical tool URLs with exact one-line capability descriptions for clean agent retrieval.",
            },
            {
              title: "Lighthouse Agentic Browsing Audits",
              body: "Publish a clean, spec-compliant /llms.txt file to satisfy modern agentic-browsing readiness checks.",
            },
            {
              title: "Internal Knowledge & Runbook Portals",
              body: "Maintain a lightweight Markdown directory pointing internal AI copilots to approved engineering runbooks.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Build Citation-Worthy HTML Pages That Actually Drive AI Visibility",
          description:
            "Because AI search engines still read your real HTML pages first, open On-Page Studio to audit crawlability and schema—or draft clear, direct answers in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Strengthen real HTML clarity, headings, and JSON-LD schema",
            "Audit crawlability and direct-answer structure across live pages",
            "Pair /llms.txt with high-E-E-A-T source pages that earn citations",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair llms.txt With 6 High-Impact AI Search & Technical Tools",
          intro:
            "Focus first on the signals AI systems actually read: robots.txt access, citation-ready HTML, XML sitemaps, schema, and E-E-A-T.",
          tools: [
            {
              slug: "robots-txt-generator",
              label: "Robots.txt Generator",
              why: "Actually control AI training vs. live AI search crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot).",
            },
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Audit the real signals that earn AI citations: crawler access, direct answer capsules, authorship, and schema.",
            },
            {
              slug: "sitemap-xml-generator",
              label: "Sitemap.xml Generator & Validator",
              why: "Maintain a clean canonical XML sitemap for Googlebot and Bingbot alongside your curated /llms.txt.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Disambiguate your Organization, SoftwareApplication, Article, and Product entities with valid JSON-LD.",
            },
            {
              slug: "eeat-content-auditor",
              label: "E-E-A-T Content Auditor",
              why: "Strengthen first-hand experience, author credentials, and verifiable sourcing that generative models trust.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Audit your core HTML pages across 8 technical and editorial pillars that drive real organic and AI visibility.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for AI Search & Agent-Ready Docs",
          intro:
            "Use structured prompts to curate concise llms.txt summaries and sharpen your HTML pages for real AI citations.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Focus your effort on direct answer blocks, entity clarity, and credible sourcing that actually win citations.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Select the 15 highest-signal documentation and product URLs from this list and write crisp, factual 12-word descriptions for /llms.txt...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Structure real HTML documentation and guides so both humans and AI parsers extract specs cleanly.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Rewrite this product overview so the first 60 words clearly state what the tool does, who it's for, and exact pricing...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Docs Architecture Prompts",
              desc: "Organize sprawling docs into clean H2 sections that work for both navigation menus and /llms.txt.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Group these 30 documentation pages into 4 logical H2 categories (Getting Started, Core API, Guides, Optional) for an /llms.txt map...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Separate Real 2026 AI Visibility Signals From Hype",
          intro:
            "Learn what actually earns visibility in Google AI Overviews, ChatGPT Search, Claude, and Perplexity.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Real GEO & Citation Signals",
              summary:
                "Prioritize clean HTML, original evidence, and entity schema over speculative shortcuts.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & AI Referral Traffic",
              summary:
                "Measure real organic and AI referral clicks instead of guessing which technical tweaks move the needle.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Technical SEO & AI Crawler Governance Stack",
              summary:
                "Pair robots.txt, sitemap.xml, llms.txt, and citation readiness checks in one free workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="llms.txt Generator FAQ"
        faqs={faqs}
      />
    </>
  );
}
