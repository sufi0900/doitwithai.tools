import type { Metadata } from "next";
import Link from "next/link";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import CitationReadinessClient from "@/features/citation-readiness/CitationReadinessClient";

const pageUrl = "https://doitwithai.tools/tools/ai-citation-readiness-checker";

export const metadata: Metadata = {
  title: "Free AI Citation & GEO Content Checker (URL or Draft)",
  description:
    "Free pre-publish GEO content checker & AI citation audit tool. Test draft text or live URLs for AI Overviews, crawler access, answer passages & sourcing.",
  keywords: [
    "AI citation checker",
    "GEO content checker",
    "pre-publish AI Overviews content testing tool",
    "test draft text for GEO",
    "answer engine optimization",
    "generative engine optimization",
    "GEO checker",
    "AEO audit tool",
    "AI Overview readiness",
    "AI search visibility",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free AI Citation & GEO Content Checker (URL or Draft)",
    description:
      "Free pre-publish GEO content checker & AI citation audit tool. Test draft text or live URLs for AI Overviews, crawler access, answer passages & sourcing.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Citation Readiness Checker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AI Citation & GEO Content Checker (URL or Draft)",
    description:
      "Review page structure, crawler rules, answer clarity, and supporting evidence with an editable checklist.",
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
    question: "Does this tool detect or predict actual AI citations?",
    answer:
      "No. It audits verifiable technical access, snippet permissions, opening-passage clarity, authorship, and sourcing evidence on your URL or draft. It never invents a fictional citation probability or guarantees inclusion in Google AI Overviews, ChatGPT, or Perplexity.",
  },
  {
    question: "Do I need special AI-only schema or an llms.txt file to be cited by Google AI Overviews?",
    answer:
      "No. Google's official AI Search documentation confirms that special AI files, special AI-only markup, or fixed answer lengths are not required for AI Overviews or AI Mode. Standard SEO fundamentals—crawlability, indexability, helpful answer-first copy, valid Schema.org markup matching visible content, and verifiable sourcing—remain the foundation.",
  },
  {
    question: "What can I review before publishing vs. on a live URL?",
    answer:
      "Use the article review editor to inspect opening paragraphs, passage highlights, and editorial evidence cues before launch, or paste HTML for metadata checks. Live crawler rules (robots.txt, response headers, snippet directives) require auditing a public URL.",
  },
  {
    question: "Why are some checks marked 'not established' instead of passing?",
    answer:
      "Unpublished drafts lack live HTTP headers and robots.txt policies, and partial HTML can omit technical tags. Keeping unverified items explicitly labeled 'not established' ensures missing evidence is never misrepresented as a pass.",
  },
  {
    question: "Which AI crawlers should I check in robots.txt in 2026?",
    answer:
      "Make sure you don't accidentally block search-retrieval bots you want citing your site—such as Googlebot (Google Search & AI Overviews), OAI-SearchBot (ChatGPT Search), and PerplexityBot—while keeping your training-bot policy aligned with your business goals.",
  },
  {
    question: "What does audit coverage measure, and can I export the report?",
    answer:
      "Coverage shows what share of non-optional checks had verifiable evidence (it is not a citation probability). You can export your full action plan, scope, manual evidence decisions, and retained opening passages as JSON or CSV.",
  },
  {
    question: "Can I use this GEO content checker to test draft text or an existing URL before publishing?",
    answer:
      "Yes. Paste unpublished draft text or HTML into Article Review mode to audit opening answer capsules, authorship signals, and verifiable source cues before launch—then run the live URL after publishing to verify robots.txt rules, HTTP headers, and snippet controls.",
  },
  {
    question: "What makes a page structurally citation-resistant in AEO and GEO?",
    answer:
      "Pages commonly fail to earn AI citations due to blocked retrieval bots (Googlebot, OAI-SearchBot, PerplexityBot), restrictive nosnippet tags, client-only JavaScript rendering, pronoun-led opening sentences that lose context during chunking, or unsupported claims without primary sources. This checker flags those exact technical and passage blockers transparently.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools AI Citation Readiness Checker",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Results-first GEO/AEO audit dashboard with transparent coverage and evidence states",
        "Live public URL inspection for crawler rules, snippet controls, and HTML markup",
        "Article review mode with opening-passage highlights and manual evidence tracking",
        "Authorship, sourcing, and structured data alignment checks without fake predictions",
        "One-click JSON and CSV action-plan export for editorial and technical teams",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to audit a webpage for AI search and citation readiness (GEO / AEO)",
      description:
        "Inspect crawler access, opening answer passages, and sourcing evidence on a URL or draft and export a prioritized action plan in three steps.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Enter a public URL or load a draft for review",
          text: "Audit a live URL to inspect robots rules, snippet controls, and HTML metadata, or paste an article draft to evaluate opening passages before publishing.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Review verified access blockers and passage highlights",
          text: "Clear any technical crawl or snippet restrictions first, then open Article Review to inspect highlighted opening passages, sourcing cues, and authorship clarity.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Log manual evidence checks and export your action plan",
          text: "Record editorial verification notes for key claims, export your JSON or CSV checklist, publish updates, and re-check the live URL.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "AI Citation Readiness Checker", item: pageUrl },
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

export default function CitationReadinessPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="ai-citation-readiness-checker"
        title="AI Citation Readiness Checker for Clarity, Access & Evidence"
        description="Inspect any public URL or article draft across crawler access, answer-first passage structure, authorship, and verifiable source cues so AI answer engines can cite your page."
        categoryLabel="GEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <CitationReadinessClient />
        </div>
      </ToolLandingHero>

      <section
        aria-label="Original AI Search Readiness Benchmark study"
        className="mx-auto max-w-6xl px-4 pt-2 pb-6 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 sm:flex-row sm:items-center sm:p-6 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="min-w-0 space-y-1">
            <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
              Original Research · 1,129-Site Benchmark
            </span>
            <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              98.1% of live homepages allow AI bots—yet 8.7% hide content behind empty CSR shells
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              See how server-rendered HTML, robots.txt policies, and JSON-LD performed across 53 industries in our live ChatGPT and Claude fetch study.
            </p>
          </div>
          <Link
            href="/case-studies/ai-search-readiness-benchmark"
            className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#4361EE] hover:border-[#4361EE] dark:border-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-[#5271FF] dark:hover:border-[#5271FF] dark:hover:text-white"
          >
            Read the Benchmark Study →
          </Link>
        </div>
      </section>

      <ToolSupportSections
        slug="ai-citation-readiness-checker"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 GEO & AEO Fundamentals",
          heading: "What Makes a Webpage Ready for AI Search Citations?",
          body: "AI citation readiness (GEO) builds directly on solid SEO fundamentals: ensuring search and AI retrieval crawlers can access and snippet your HTML, opening key sections with clear, self-contained answer capsules, backing claims with verifiable primary data and authorship schema, and keeping dates and facts current—without relying on gimmicks or unverified AI-only tricks.",
        }}
        workflow={{
          eyebrow: "3-Step GEO Readiness Workflow",
          heading: "Audit Access, Answer Clarity & Sourcing in One Pass",
          intro:
            "Separate verifiable technical blockers from editorial improvements—and keep missing evidence transparently marked instead of guessed.",
          steps: [
            {
              num: "1",
              title: "Audit Live URL or Draft",
              body: "Enter a public webpage URL to check robots rules, snippet controls, and markup—or paste a pre-publish draft to inspect opening paragraphs and editorial cues.",
            },
            {
              num: "2",
              title: "Inspect Dashboard & Passages",
              body: "Review audit coverage and clear any crawl or snippet restrictions first, then open Article Review to locate highlighted passages and check sourcing clarity.",
            },
            {
              num: "3",
              title: "Record Decisions & Export",
              body: "Log manual verification notes on key claims, export a structured JSON or CSV action plan for your team, and re-audit after publishing updates.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Evidence-First GEO Diagnostics",
          heading: "Why Teams Trust This Citation Readiness Checker",
          intro:
            "Most 'GEO scores' invent opaque citation percentages. This workspace audits concrete technical and editorial facts you can verify yourself.",
          items: [
            {
              title: "Transparent Evidence & Coverage States",
              body: "Distinguishes verified passes, confirmed blockers, and 'not established' checks so unpublished drafts or partial HTML never produce false confidence.",
              accent: "blue",
            },
            {
              title: "Live Crawl & Snippet Control Inspection",
              body: "Checks robots directives, snippet tags, and HTML metadata on public URLs so accidental nosnippet or bot blocks never silently hide your best content.",
              accent: "emerald",
            },
            {
              title: "Article Review + Portable JSON/CSV Exports",
              body: "Highlights opening answer passages for local editing, tracks manual claim-verification progress, and exports a clean action plan.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Cross-Engine Reference",
          heading: "How Major AI Search Platforms Retrieve & Cite Sources (2026)",
          intro:
            "While each platform uses its own retrieval pipeline, clean technical access, structured passages, and verifiable authority help across all of them.",
          headers: [
            "AI Search Platform",
            "Primary Discovery & Crawl Signal",
            "Preferred Content Shape",
            "Key Readiness Check",
          ],
          rows: [
            [
              "Google AI Overviews & AI Mode",
              "Googlebot indexing + query fan-out across core Search ranking systems",
              "Clear H2s, 45–60 word direct answers, structured lists/tables, E-E-A-T",
              "Verify clean indexability, no nosnippet blocks, and valid visible-matched Schema.org",
            ],
            [
              "ChatGPT Search",
              "OAI-SearchBot real-time browsing + strong Bing index overlap",
              "Answer capsules (2–3 sentence section leads), semantic clarity, sourced stats",
              "Ensure OAI-SearchBot and Bingbot are allowed and SSR HTML renders key text",
            ],
            [
              "Perplexity",
              "PerplexityBot real-time web retrieval with strong freshness weighting",
              "Concise numbered lists, clear inline citations, visible updated timestamps",
              "Keep time-sensitive data fresh with honest dateModified dates and clean tables",
            ],
            [
              "Claude & Assistant Agents",
              "Grounded web/MCP retrieval of clean, well-structured documentation",
              "Self-contained 60–180 word passages with explicit definitions and edge cases",
              "Avoid hiding core facts inside heavy JS modals, unlabelled images, or fluff",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 GEO & AEO Playbook",
          heading: "Practical Citation Readiness vs. GEO Hype Myths",
          practicesTitle: "What Actually Improves Citation Readiness",
          practices: [
            {
              title: "Fix Crawl, Index & Snippet Access Before Tweaking Copy",
              body: "If a page is blocked in robots.txt, returns client-only JS without SSR, or carries restrictive snippet tags, no copy polish can earn a citation.",
            },
            {
              title: "Lead Key Sections With Direct Answer Capsules",
              body: "Open each major H2 with a crisp 2–3 sentence factual summary that stands on its own—then expand with examples, metrics, and nuance underneath.",
            },
            {
              title: "Back Claims With Named Authors & Primary Data",
              body: "Anonymous consensus rarely gets cited. Pair visible author credentials and Person/Organization JSON-LD with sourced statistics and first-hand tables.",
            },
            {
              title: "Maintain Freshness on Time-Sensitive Topics",
              body: "AI retrieval systems heavily favor accurate, up-to-date pricing, specs, and guidance—audit and refresh high-value pages quarterly.",
            },
          ],
          mistakesTitle: "GEO Myths & Blockers to Avoid",
          mistakes: [
            "Believing an llms.txt file or 'AI-only schema' will magically force Google AI Overviews to cite thin or unindexed pages.",
            "Accidentally blocking search-retrieval bots (Googlebot, Bingbot, OAI-SearchBot) while trying to block bulk model-training scrapers.",
            "Publishing walls of throat-clearing prose that bury the actual answer 400 words down the page.",
            "Treating an on-page readiness score as a guarantee of brand mentions without building real off-page authority and third-party corroboration.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/appearance/ai-features",
          sourceLabel: "Google Search Central: AI Features and Your Website",
          internalGuideHref: "/ai-seo/what-is-ai-seo",
          internalGuideLabel: "Read What Is AI SEO (GEO & AEO Guide)",
        }}
        useCases={{
          eyebrow: "Who Uses This Checker",
          heading: "Six Practical GEO & AI Search Audit Workflows",
          items: [
            {
              title: "Auditing Top Commercial & Comparison Pages",
              body: "Check your highest-value SaaS, product, and service URLs for crawler access, answer capsules, and schema alignment.",
            },
            {
              title: "Pre-Publish Editorial GEO QA",
              body: "Paste article drafts into Article Review to tighten opening paragraphs and verify every statistical claim has a source.",
            },
            {
              title: "Robots.txt & Snippet Control Verification",
              body: "Confirm recent CMS or CDN security updates didn't accidentally block Googlebot, OAI-SearchBot, or snippet extraction.",
            },
            {
              title: "Refreshing Legacy Guides for AI Mode",
              body: "Convert older narrative blog posts into clean, passage-extractable hubs with clear H2s, definitions, and tables.",
            },
            {
              title: "Agency GEO Readiness Benchmarks",
              body: "Export transparent JSON/CSV action plans that show clients verified evidence without overpromising citation guarantees.",
            },
            {
              title: "Documentation & Knowledge Base Optimization",
              body: "Make product docs and FAQs effortless for both human users and AI coding/research assistants to retrieve accurately.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Turn GEO Audit Findings Into Citation-Ready Pages in Studio",
          description:
            "Open On-Page Studio for complete technical and schema diagnostics, or launch the AI Content Writer to build crisp answer capsules and structured tables.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit crawl, schema, headings & answer clarity together",
            "Draft structured answer capsules and sourced tables fast",
            "Keep your entire SEO + AEO + GEO workflow in one place",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Strengthen AI Search Visibility With 6 Related Free Tools",
          intro:
            "Pair citation readiness checks with passage formatting, E-E-A-T trust signals, entity schema, and originality audits.",
          tools: [
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Calibrate 45–58 word definitions, ordered step lists, and comparison tables directly beneath question H2s.",
            },
            {
              slug: "eeat-content-auditor",
              label: "E-E-A-T Content Auditor",
              why: "Audit 20 observable authorship, methodology, schema, and trust policy signals across your page.",
            },
            {
              slug: "information-gain-auditor",
              label: "Information Gain Auditor",
              why: "Ensure your page adds unique stats, entities, and exhibits so AI answers cite you instead of dropping consensus.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Run a complete 8-pillar HTML audit with side-by-side Improve mode and exportable draft edits.",
            },
            {
              slug: "entity-sameas-finder",
              label: "Entity & sameAs Finder",
              why: "Build verified Person and Organization sameAs JSON-LD arrays to disambiguate your brand in Knowledge Graphs.",
            },
            {
              slug: "llms-txt-generator",
              label: "llms.txt Generator",
              why: "Generate an optional, clean Markdown site directory for AI assistants alongside your core robots.txt and sitemap.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for GEO, AEO & AI Citation Optimization",
          intro:
            "Copy ready-to-use prompts to craft answer capsules, structure semantic triples, and upgrade source attribution.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Build direct opening answer capsules, comparison matrices, and entity-rich definitions tailored for AI Overviews and LLMs.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Rewrite the opening 3 sentences of each H2 into a self-contained answer capsule using clear Subject-Predicate-Object phrasing...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Audit drafts for uncited claims, vague headings, and missing proof blocks before publishing.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Review this article for citation readiness: flag unsupported statistics, tighten H2 questions, and format a concise summary table...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Query Fan-Out Prompts",
              desc: "Map the exact follow-up sub-questions AI Mode fans out to so your hub and spokes cover every angle.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Predict the 8 query fan-out sub-questions an AI search engine runs for [Core Query] and map each to an H2 or spoke page...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master GEO, AEO & Traditional SEO Together",
          intro:
            "Explore practical, no-hype guides for earning visibility in Google AI Overviews, ChatGPT, and Perplexity.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "Complete 2026 AI Search (GEO / AEO) Optimization Playbook",
              summary:
                "Connect technical crawlability, answer-first structure, schema markup, and entity proof into one sustainable strategy.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo/what-is-ai-seo",
              cta: "Read AI SEO Guide",
            },
            {
              category: "SEO Guides",
              title: "How to Track Rankings & Impressions in an AI Overview World",
              summary:
                "Use Search Console impressions, CTR shifts, and top-10 stability to measure real impact beyond vanity scores.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo/check-google-keyword-rankings",
              cta: "Read Keyword Ranking Guide",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Tools for Technical SEO & GEO Readiness",
              summary:
                "Combine citation readiness, snippet optimization, E-E-A-T, and Information Gain checks in one free stack.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="AI Citation Readiness Checker FAQ"
        faqs={faqs}
      />
    </>
  );
}
