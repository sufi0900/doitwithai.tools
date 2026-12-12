import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import AiCitationGeoAgentClient from "@/features/ai-citation-geo-agent/AiCitationGeoAgentClient";

const pageUrl = "https://doitwithai.tools/tools/ai-citation-geo-agent";
const title =
  "Free AI Citation & GEO Agent | Optimize for AI Overviews, Perplexity & RAG";
const description =
  "Refactor unstructured paragraphs into 50-word RAG definition leads, Markdown comparison matrices, empirical practitioner proof passages, and disambiguated Person/Organization sameAs JSON-LD for AI Overviews, Perplexity, and ChatGPT Search.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI Citation & GEO Agent",
  category: "AI Search & GEO · RAG Refactoring",
  ctaText: "Structure. Ground. Get Cited.",
  features: "50-Word RAG Leads,Comparison Matrices,sameAs JSON-LD @graph",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ai citation geo agent free",
    "generative engine optimization tool 2026",
    "rag 50 word definition lead generator",
    "ai overviews perplexity citation optimizer",
    "person organization sameas json-ld graph",
    "geo audit checklist and refactoring studio",
    "markdown comparison matrix for llm citations",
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
    question: "What is Generative Engine Optimization (GEO) and how does this agent help?",
    answer:
      "Generative Engine Optimization (GEO) structures web content so retrieval-augmented generation (RAG) systems—such as Google AI Overviews, Perplexity, ChatGPT Search, Claude, and Copilot—can retrieve, verify, and cite your passages accurately. This agent converts unstructured paragraphs into 50-word definition leads, Markdown comparison matrices, and linked entity JSON-LD.",
  },
  {
    question: "Why do AI search engines prefer 45–58 word direct definition leads?",
    answer:
      "RAG pipelines split pages into semantic retrieval chunks. A self-contained 45–58 word paragraph opening with an explicit '[Topic] is...' definition and concrete metrics scores higher on vector similarity and can be lifted cleanly with source attribution.",
  },
  {
    question: "How does Person and Organization sameAs JSON-LD strengthen AI citations?",
    answer:
      "Connecting your author byline and brand to verified external profiles (Wikidata, LinkedIn, GitHub, Crunchbase) inside a unified Schema.org @graph disambiguates your entity in Knowledge Graphs and signals accountable human expertise.",
  },
  {
    question: "Does GEO replace technical SEO basics like indexing and crawlability?",
    answer:
      "No. GEO builds on top of technical SEO: every major AI assistant retrieves live pages through Google, Bing, Brave, or Perplexity's own index. If a page is blocked in robots.txt, unindexed, or trapped in client-only JavaScript, no amount of copy refactoring will get it cited.",
  },
  {
    question: "Can I extract an existing live blog URL to refactor it for GEO?",
    answer:
      "Yes. Paste any public article URL into the top extractor bar to pull its topic and opening prose directly into the GEO refactoring studio, then compare the upgraded 50-word lead and table against your original copy.",
  },
  {
    question: "Why do Markdown and HTML comparison tables get cited more often than bullet lists?",
    answer:
      "Structured tables align entities, criteria, and values in predictable rows and columns. That makes it far easier for LLMs to extract balanced trade-offs without misattributing a competitor's feature or price to your product.",
  },
  {
    question: "How should I separate access, indexing, and citation evidence during a GEO audit?",
    answer:
      "Verify three distinct checkpoints: (1) crawlers like Googlebot, Bingbot, OAI-SearchBot, and PerplexityBot can fetch the HTML; (2) the URL is actually indexed in Google Search Console and Bing Webmaster Tools; and (3) live prompts cite the page.",
  },
  {
    question: "Which tools should I run after refactoring a page with the GEO Agent?",
    answer:
      "Verify your live URL's factual density in the AI Citation Readiness Checker, test multi-engine visibility in the AI Mode & LLM SEO Rank Tracker, and confirm your brand profiles in the Entity & sameAs Finder.",
  },
];

export default function AiCitationGeoAgentPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Generative Engine Optimization (GEO) & AI Citation Agent",
        alternateName: [
          "AI Citation & GEO Refactoring Studio",
          "RAG 50-Word Definition Lead Generator",
          "AI Overviews & Perplexity Optimization Agent",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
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
          { name: "AI Search & GEO", item: "https://doitwithai.tools/tools" },
          { name: "AI Citation & GEO Agent", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Refactor a Webpage Into Citation-Ready GEO & RAG Assets",
        description:
          "Extract a live article or paste draft prose to generate a 50-word RAG definition lead, comparison matrix, and linked sameAs JSON-LD in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Extract a live URL or paste your draft paragraphs",
            text: "Load an existing article URL via the extractor bar or paste your topic, opening prose, author details, and key comparison points.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Run the GEO & RAG citation refactoring pipeline",
            text: "Generate a self-contained 45–58 word definition lead, structured Markdown comparison matrix, and empirical proof passage.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Deploy the upgraded passages and linked sameAs JSON-LD",
            text: "Replace buried introductions, embed the Person + Organization + TechArticle @graph schema, and verify citations across AI engines.",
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
        slug="ai-citation-geo-agent"
        title="Generative Engine Optimization (GEO) & Citation Agent"
        description="Transform unstructured prose into high-density RAG retrieval assets. Generate 50-word direct definition leads, Markdown comparison matrices, empirical practitioner proof passages, and linked sameAs Knowledge Graph schema."
        categoryLabel="AI Search & GEO Agent"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <AiCitationGeoAgentClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="ai-citation-geo-agent"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you make an article the primary source cited by AI search engines?",
          body: "AI search engines retrieve self-contained passages rather than whole pages. Place a 45–58 word direct definition lead under your H1, organize trade-offs into clean HTML/Markdown comparison tables, add verifiable practitioner metrics, and anchor authorship with Person and Organization sameAs JSON-LD on crawlable, indexed pages.",
        }}
        workflow={{
          eyebrow: "3-Step GEO Refactoring Pipeline",
          heading: "Turn sprawling blog copy into extractable RAG citation assets",
          intro:
            "Follow the highest-leverage GEO order: clarify your entity and extractable answers first, then reinforce with structured tables and schema.",
          steps: [
            {
              num: "01",
              title: "Import URL or Draft Prose",
              body: "Extract an existing article URL or paste your topic, opening text, and author profile details into the GEO agent.",
            },
            {
              num: "02",
              title: "Generate RAG Chunks & Tables",
              body: "Compile a tight 50-word definition lead, a structured comparison matrix, and a grounded proof passage free of fluff.",
            },
            {
              num: "03",
              title: "Publish & Embed @graph Schema",
              body: "Ship the upgraded opening block alongside your linked Person + Organization sameAs JSON-LD and verify crawlability.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for Retrieval-Augmented Generation (RAG)",
          heading: "Every high-impact citation asset generated in one pass",
          intro:
            "Most pages miss AI citations not because the information is wrong, but because key facts are buried in throat-clearing prose.",
          items: [
            {
              title: "45–58 Word RAG Definition Leads",
              body: "Replaces generic opening hooks with self-contained subject-verb-object definitions calibrated for vector retrieval.",
              accent: "blue",
            },
            {
              title: "Hallucination-Resistant Fact Matrices",
              body: "Converts scattered bullet lists into scannable Markdown/HTML tables that LLMs quote without mixing up attributes.",
              accent: "emerald",
            },
            {
              title: "Unified Entity @graph JSON-LD",
              body: "Connects Person, Organization, and TechArticle nodes with verified sameAs URLs to strengthen Knowledge Graph trust.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 5-Layer GEO Priority Matrix",
          heading: "Where to Focus First for Maximum AI Search Citation Gains",
          intro:
            "Work top-to-bottom: a clear entity and extractable answer block outweigh micro-optimizations on a vague page.",
          headers: [
            "GEO Layer",
            "What AI Systems Evaluate",
            "Asset Produced Here",
            "Impact Priority",
          ],
          rows: [
            [
              "1. Entity & Authorship",
              "Consistent brand/author identity across web",
              "Person + Organization sameAs @graph",
              "Critical (Prerequisite)",
            ],
            [
              "2. Extractable Answers",
              "45–58 word direct definitions under H1/H2",
              "RAG-calibrated 50-word definition lead",
              "Highest (Direct Quote)",
            ],
            [
              "3. Structured Evidence",
              "Tables, verifiable stats & practitioner proof",
              "Markdown comparison matrix + proof block",
              "High (Comparison Lift)",
            ],
            [
              "4. Index & Crawler Access",
              "Googlebot, Bingbot, OAI-SearchBot, PerplexityBot",
              "Clean HTML + IndexNow & /llms.txt check",
              "Critical (Eligibility)",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 GEO & RAG Optimization Playbook",
          heading: "Best Practices vs. Common AI Citation Mistakes",
          practicesTitle: "How to Win Durable Citations Across Answer Engines",
          practices: [
            {
              title: "Lead every core H2 with a direct, standalone answer sentence",
              body: "Write each opening paragraph so it still makes complete sense if lifted out of context as a single RAG chunk.",
            },
            {
              title: "Verify crawler access across Google, Bing, Brave, and Perplexity",
              body: "Check robots.txt and server logs so you aren't accidentally blocking Bingbot, OAI-SearchBot, Claude-SearchBot, or PerplexityBot.",
            },
            {
              title: "Anchor claims with specific dates, scopes, and first-hand benchmarks",
              body: "Answer engines prioritize concrete, verifiable figures over undated generalities or recycled summaries.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Opening an article with 150 words of storytelling before ever defining the topic or answering the user's question.",
            "Confusing an HTTP 200 status with confirmed indexing or actual live AI citation evidence.",
            "Publishing comparison charts as flat PNG screenshots instead of crawlable HTML/Markdown tables.",
            "Omitting author credentials and external sameAs links on YMYL, technical, or commercial recommendation pages.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore GEO & AI Citation Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses AI Citation & GEO Agent",
          heading: "6 High-Leverage GEO Refactoring Workflows",
          items: [
            {
              title: "Legacy Pillar Post GEO Upgrades",
              body: "Paste your top-ranking 2023–2025 guides to add 50-word RAG leads and structured comparison matrices without rewriting from scratch.",
            },
            {
              title: "AI Overview Citation Recovery",
              body: "Fix pages showing high Search Console impressions with dropping clicks by making opening definitions cleanly quotable.",
            },
            {
              title: "Technical & SaaS Documentation Grounding",
              body: "Pair TechArticle schema and concise definitions so developer assistants cite your docs accurately.",
            },
            {
              title: "Author E-E-A-T Graph Hardening",
              body: "Bind contributor bylines to LinkedIn, GitHub, and Wikidata inside one clean JSON-LD @graph.",
            },
            {
              title: "Product & Category Comparison Refreshes",
              body: "Turn dense narrative product reviews into crisp Markdown matrices ready for Perplexity and ChatGPT Search.",
            },
            {
              title: "Agency GEO Sprint Deliverables",
              body: "Produce concrete before-and-after definition leads, tables, and schema blocks clients can ship the same day.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Write GEO-ready articles from the ground up inside AI Content Writer",
          description:
            "Build new authority content with built-in 50-word answer leads, live site links, and Brand DNA in AI Content Writer Studio, then audit live URLs in On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer Studio",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Draft E-E-A-T guides structured for both Google SERPs and RAG retrieval",
            "Inspect live headings, schema, and citation signals in On-Page Studio",
            "Verify robots.txt, sitemaps, and IndexNow pings in Technical Studio",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/technical", label: "Technical Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free GEO, Entity & Citation Tools",
          items: [
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Score any live URL for factual density, direct answers, and RAG extraction blockers.",
            },
            {
              slug: "ai-mode-llm-seo-tracker",
              label: "AI Mode & LLM SEO Rank Tracker",
              why: "Test live citations across Google AI Mode, Perplexity, ChatGPT, Claude, and Copilot.",
            },
            {
              slug: "entity-sameas-finder",
              label: "Entity & sameAs Finder",
              why: "Look up verified Wikidata Q-IDs and official profiles to populate your @graph schema.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Format paragraph, list, and table blocks to win Position 0 and AI Overview slots.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Generate full Article, FAQPage, Product, and Organization JSON-LD templates.",
            },
            {
              slug: "llms-txt-generator",
              label: "llms.txt Generator",
              why: "Publish a clean /llms.txt index of your highest-authority guides for AI crawlers.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "GEO Refactoring & RAG Chunk Prompt Vault",
              desc: "Prompts to turn long introductions into 50-word definitions, fact tables, and entity-grounded passages.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Refactor this introduction on [Topic] into a 50-word RAG-ready definition lead starting with '[Topic] is...', plus a 4-column Markdown comparison table...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO & GEO Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Empirical Proof & E-E-A-T Upgrade Prompts",
              desc: "Inject first-hand practitioner notes, exact dates, and verifiable citations into thin blog sections.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Audit these 3 paragraphs for vague claims and rewrite them using concrete benchmarks, scope limits, and clean HTML scannability...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "94 TOPIC CLUSTER PROMPTS",
              title: "Entity-First Pillar & Citation Cluster Prompts",
              desc: "Plan supporting spoke articles that reinforce your domain's authority on every target entity.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Map 10 supporting spoke articles around [Core Entity] that answer follow-up questions buyers ask inside Perplexity and Google AI Mode...",
              href: "/prompts/topic-clusters-pillar-pages-prompts",
              cta: "Open Cluster Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "GEO Playbook · 7 Min Read",
              title:
                "What to Do After Keyword Research: Structuring Pages for RAG Citations",
              summary:
                "How 50-word leads, comparison matrices, and entity graphs multiply AI search visibility.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Citation Tracking · 8 Min Read",
              title:
                "How to Measure Keyword Rankings & Live AI Overview Citations",
              summary:
                "Connect Search Console trends with controlled prompt testing across Google, Bing, and Perplexity.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "GEO Toolkit · 6 Min Read",
              title:
                "Best Free Browser GEO, Schema & AI Citation Tools in 2026",
              summary:
                "Compare zero-signup studios for RAG refactoring, Wikidata sameAs lookup, and LLM tracking.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="AI Citation & GEO Agent FAQs"
        faqs={faqs}
      />
    </main>
  );
}
