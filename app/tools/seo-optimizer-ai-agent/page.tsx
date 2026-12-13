import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import SeoOptimizerAgentClient from "@/features/seo-optimizer-ai-agent/SeoOptimizerAgentClient";

const pageUrl = "https://doitwithai.tools/tools/seo-optimizer-ai-agent";
const title =
  "SEO & AEO Page Optimizer AI Agent | 5-Step Intent, Meta, AI Overview & Schema Chain";
const description =
  "Run an autonomous 5-step SEO & Answer Engine Optimization (AEO) AI Agent from 1 topic or URL: classify search intent, craft <580px meta tags, write a 50-word AI Overview Power Answer, audit E-E-A-T entity gaps, and export @graph JSON-LD schema.";
const ogImageUrl =
  "https://doitwithai.tools/api/og?title=SEO+%26+AEO+Page+Optimizer+AI+Agent&category=AI+SEO+%26+AEO+Agent&eyebrow=Free+Browser+Tool";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: "SEO and AEO Page Optimizer AI Agent",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImageUrl],
  },
};

const faqs = [
  {
    question: "What does the SEO & AEO Page Optimizer AI Agent produce in one 5-step run?",
    answer:
      "From a single keyword or live URL, the agent executes a sequenced 5-step chain: (1) classifies Search & AEO intent, (2) engineers a <580px meta title and crisp meta description, (3) writes a ~50-word AI Overview Power Answer, (4) audits E-E-A-T and entity gaps with copy-paste proof upgrades, and (5) compiles connected @graph JSON-LD structured data.",
  },
  {
    question:
      "How do SEO, AEO, and GEO work together in 2026?",
    answer:
      "They are three stacked layers of the same discovery system: SEO ensures crawlers can index and rank your URL cleanly; AEO structures scannable definitions, question headings, and comparison tables so Google AI Overviews and ChatGPT Search extract accurate snippets; and GEO strengthens verifiable citations, primary data, and entity authority so LLMs recommend your brand.",
  },
  {
    question: "Why does Step 2 strictly enforce a <580px Meta Title limit?",
    answer:
      "Google truncates desktop title tags based on rendered pixel width (~580px–600px), not raw character count. Front-loading your primary entity and keeping the title below 580px prevents mid-word ellipses and lowers the odds of automated SERP title rewrites.",
  },
  {
    question: "What makes the Step 3 50-Word AI Overview Power Answer extractable?",
    answer:
      "Retrieval-Augmented Generation (RAG) answer engines favor self-contained 40-to-60-word passages placed right under a clear question heading, free of vague filler or throat-clearing intros. Step 3 formats your opening block with direct subject-verb-object clarity so answer engines can cite your URL cleanly.",
  },
  {
    question: "How does Step 4 strengthen E-E-A-T and Information Gain?",
    answer:
      "Generic AI summaries rarely earn citations because they repeat consensus text. Step 4 flags missing first-hand experience signals, dated benchmarks, named entities, and decision criteria—then suggests specific copy-paste proof blocks you can verify and drop straight into your page.",
  },
  {
    question: "Can I import an existing live URL instead of starting from a blank topic?",
    answer:
      "Yes. Paste any live blog post, SaaS product page, or comparison guide into the top URL extractor bar to pull its current title and copy directly into the 5-step optimization chain.",
  },
  {
    question: "Does Step 5 generate gimmicky 'AI-only' schema or standard Schema.org JSON-LD?",
    answer:
      "Strictly standard Schema.org vocabulary. In line with Google Search Central's guidance, Step 5 outputs clean, valid WebPage, Article, and FAQPage nodes linked via @id inside a single @graph so both traditional crawlers and entity parsers interpret your page without bloat.",
  },
  {
    question: "Is this 5-step SEO & AEO Page Optimizer free to run without signing up?",
    answer:
      "Yes. You can run unlimited 5-step optimization chains, inspect each tab, copy individual blocks, and download the full structured output in your browser with no account required.",
  },
];

export default function SeoOptimizerAiAgentPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        name: "SEO & AEO Page Optimizer AI Agent",
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        creator: {
          "@type": "Organization",
          name: "DoItWithAI Tools",
          url: "https://doitwithai.tools",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "AI Tools", item: "https://doitwithai.tools/tools" },
          { name: "SEO & AEO Page Optimizer Agent", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Optimize Any Page for Google Search & AI Overviews in 5 Steps",
        description:
          "Run a sequenced 5-step SEO and AEO optimization chain covering intent, pixel-safe metadata, 50-word Power Answers, E-E-A-T entity gaps, and @graph JSON-LD.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your target topic or extract a live URL",
            text: "Paste a live URL into the top extractor bar or enter your primary keyword, audience, and page type to anchor the 5-step chain.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Walk through Steps 1 to 4 (Intent, Meta, Power Answer, E-E-A-T)",
            text: "Verify the classified search intent, copy the <580px meta title and description, place the 50-word AI Overview Power Answer near the top of your page, and close flagged E-E-A-T entity gaps.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Deploy Step 5 connected @graph JSON-LD schema",
            text: "Copy the linked WebPage, Article, and FAQPage JSON-LD block into your page head, validate it in Google's Rich Results Test, and monitor Search Console.",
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
        slug="seo-optimizer-ai-agent"
        title="SEO & AEO Page Optimizer AI Agent"
        description="Execute a 5-step optimization chain from a single topic or live URL: classify search intent, engineer <580px meta tags, draft a 50-word AI Overview Power Answer, audit E-E-A-T entity gaps, and export connected @graph JSON-LD schema."
        categoryLabel="AI SEO Tools"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <SeoOptimizerAgentClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="seo-optimizer-ai-agent"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "AEO Quick Answer",
          heading: "Why use a 5-step SEO & AEO Page Optimizer Agent instead of a single prompt?",
          body: "In 2026, ranking in blue links and earning citations in Google AI Overviews, ChatGPT Search, and Perplexity requires five aligned layers: exact intent classification, <580px CTR metadata, a 50-word extractable Power Answer, verifiable E-E-A-T entity proof, and valid @graph JSON-LD. A sequenced 5-step chain locks all five together without drift.",
        }}
        workflow={{
          eyebrow: "How It Works",
          heading: "Optimize any URL for Google Search and AI answer engines in 3 steps",
          intro:
            "Keyword-density stuffing is obsolete. Follow this structured chain to align technical eligibility, RAG snippet extraction, and human E-E-A-T credibility in one workspace.",
          steps: [
            {
              num: "01",
              title: "Import a Live URL or Core Topic",
              body: "Use the top URL extractor to pull an existing page, or enter your target keyword, page format, and commercial offer to initialize the chain.",
            },
            {
              num: "02",
              title: "Audit Steps 1–4 for Intent, Meta & Proof",
              body: "Step through Intent Classification, <580px Meta Tags, the 50-word AI Overview Power Answer, and E-E-A-T Entity Gaps to replace fluff with citable substance.",
            },
            {
              num: "03",
              title: "Export Step 5 @graph JSON-LD & Ship",
              body: "Copy the linked Schema.org @graph alongside your updated copy, verify live rendering in Google's Rich Results Test, and track CTR and citations.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why 5-Step Chaining Wins",
          heading: "Built for both classic SERP clicks and generative AI citations",
          intro:
            "Brands cited inside AI Overviews earn meaningfully higher organic click-through rates than uncited pages. This agent engineers every layer required to win both.",
          items: [
            {
              title: "Intent & Asset-Format Alignment",
              body: "Step 1 verifies whether your query demands a comparison matrix, interactive calculator, or tactical playbook before you rewrite a single paragraph.",
              accent: "blue",
            },
            {
              title: "50-Word AI Overview Power Answer",
              body: "Step 3 crafts a crisp, self-contained opening definition engineered for clean RAG extraction in Google AI Overviews, Gemini, Perplexity, and ChatGPT Search.",
              accent: "emerald",
            },
            {
              title: "E-E-A-T Entity Proof + @graph Schema",
              body: "Steps 4 and 5 close first-hand experience gaps and compile clean, linked WebPage, Article, and FAQPage JSON-LD without invalid markup bloat.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Stacked Discovery Model",
          heading: "How the 5-Step Chain Maps to SEO, AEO & GEO Layers",
          intro:
            "Each step in the agent targets a specific retrieval and conversion layer so your page wins both traditional rankings and AI-generated citations.",
          headers: [
            "Agent Step",
            "Discovery Layer",
            "Concrete Deliverable",
            "Key 2026 Quality Threshold",
          ],
          rows: [
            [
              "Step 1: Intent & Cluster",
              "SEO Foundation",
              "Primary/secondary intent + ideal page format",
              "1 canonical URL per core search intent",
            ],
            [
              "Step 2: Meta Engineering",
              "SERP CTR Layer",
              "Front-loaded title + single-sentence description",
              "<580px desktop title width; zero truncation",
            ],
            [
              "Step 3: Power Answer",
              "AEO Extraction",
              "Self-contained ~50-word opening answer block",
              "40–60 words, direct answer, zero filler",
            ],
            [
              "Step 4: E-E-A-T & Entities",
              "GEO Citation Layer",
              "Missing entities + verifiable proof upgrades",
              "Primary benchmarks, named entities, real experience",
            ],
            [
              "Step 5: @graph JSON-LD",
              "Machine Semantics",
              "Linked WebPage + Article + FAQPage schema",
              "100% parity with visible page; zero schema errors",
            ],
          ],
        }}
        guidance={{
          eyebrow: "SEO & AEO Playbook",
          heading: "Best Practices & Common AI Page Optimization Mistakes",
          practicesTitle: "2026 Page Optimization Best Practices",
          practices: [
            {
              title: "Lead with verifiable numbers and primary citations",
              body: "Replace vague claims ('industry-leading performance') with dated benchmarks, official documentation references, or real customer outcomes that answer engines can quote reliably.",
            },
            {
              title: "Build 'un-summarizable' assets below your Power Answer",
              body: "Prevent zero-click leakage by pairing your 50-word opening answer with interactive calculators, comparison matrices, or downloadable templates that reward the click.",
            },
            {
              title: "Consolidate overlapping URLs into single canonical hubs",
              body: "Avoid splitting entity authority across three thin posts targeting the same topic—merge overlapping pages and reinforce one canonical hub with internal links.",
            },
            {
              title: "Audit crawler access for both Google and AI search bots",
              body: "Confirm Googlebot, Bingbot, OAI-SearchBot, and PerplexityBot can crawl your key pages cleanly without accidental WAF blocks or client-side rendering traps.",
            },
          ],
          mistakesTitle: "SEO & AEO Optimization Mistakes to Avoid",
          mistakes: [
            "Chasing arbitrary keyword-density percentages instead of covering the entities and decision questions buyers actually ask.",
            "Burying the direct answer 400 words down the page beneath generic introductory storytelling.",
            "Copying Step 4 proof templates without replacing placeholder examples with your own verified data or hands-on experience.",
            "Adding bloated or mismatched structured data that does not correspond to visible text on the live page.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Read Our Complete 2026 AI SEO, AEO & GEO Playbook",
        }}
        useCases={{
          eyebrow: "Where This Shines",
          heading: "6 high-impact ways teams run the SEO & AEO Page Optimizer Agent",
          items: [
            {
              title: "New Pillar Article Pre-Flight",
              body: "Lock in intent, <580px metadata, opening Power Answer, and JSON-LD before hitting publish on every flagship guide.",
            },
            {
              title: "Commercial SaaS & Product Pages",
              body: "Sharpen category positioning, entity clarity, and comparison-ready answers so AI assistants recommend your product accurately.",
            },
            {
              title: "AI Overview Citation Capture",
              body: "Retro-fit existing Top-5 organic articles with crisp 50-word definitions and entity proof to earn featured AI Overview links.",
            },
            {
              title: "High-Impression, Low-CTR Rescues",
              body: "Re-engineer truncated titles and passive meta descriptions on pages getting impressions in Search Console without clicks.",
            },
            {
              title: "Agency SEO Brief Standardization",
              body: "Give writers and developers a unified 5-step spec covering copy, metadata, E-E-A-T proof, and schema in one handoff.",
            },
            {
              title: "Quarterly Content Refresh Audits",
              body: "Re-run your top 20 traffic pages every quarter to close new entity gaps and keep structured data aligned with 2026 standards.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · WRITER & ON-PAGE",
          headline: "Execute full-length SEO & AEO articles inside one workspace",
          description:
            "Move straight from your 5-step optimization blueprint to drafting, live SERP scoring, and visual infographic creation inside DoItWithAI Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open Studio Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open Studio On-Page",
          highlights: [
            "SERP-grounded E-E-A-T drafting",
            "Live on-page + AEO scoring",
            "Built-in internal linking & visuals",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "Studio Writer" },
            { href: "/studio/on-page", label: "Studio On-Page" },
            { href: "/studio/keywords", label: "Studio Keywords" },
            { href: "/tools", label: "All Free Tools" },
          ],
        }}
        relatedTools={{
          heading: "Related AI SEO, AEO & Entity Optimization Tools",
          tools: [
            {
              slug: "on-page-ai-seo-repair-agent",
              label: "On-Page AI SEO Repair Agent",
              why: "Compile a ready-to-paste HTML <head> patch and heading refactor from any live URL.",
            },
            {
              slug: "ai-citation-geo-agent",
              label: "AI Citation & GEO Agent",
              why: "Audit how well your brand earns generative citations across ChatGPT, Perplexity, and Gemini.",
            },
            {
              slug: "ai-mode-llm-seo-tracker",
              label: "AI Mode & LLM SEO Tracker",
              why: "Monitor brand visibility and citation share across live AI search answers.",
            },
            {
              slug: "eeat-content-auditor",
              label: "E-E-A-T Content Auditor",
              why: "Score first-hand experience, author proof, and source trust signals across full drafts.",
            },
            {
              slug: "semantic-entity-gap-analyzer",
              label: "Semantic Entity Gap Analyzer",
              why: "Uncover missing topical entities that top-ranking competitors cover in depth.",
            },
            {
              slug: "serp-rich-result-preview-generator",
              label: "SERP Rich Result Preview Generator",
              why: "Visually inspect your <580px title tag, meta description, and FAQ snippets on desktop and mobile.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "AI Overview, AEO & GEO Citation Prompt Pack",
              desc: "Craft 50-word Power Answers, entity-rich tables, and citation-ready summaries built for 2026 answer engines.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Rewrite this intro into a 50-word AI Overview Power Answer for [Target Query], followed by a 3-column decision table...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO Prompts",
            },
            {
              badge: "84 ON-PAGE SEO PROMPTS",
              title: "On-Page SEO & E-E-A-T Upgrade Prompt Pack",
              desc: "Inject first-hand experience, verifiable benchmarks, and crisp heading hierarchies into every draft.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Audit this draft for missing E-E-A-T signals on [Topic] and suggest 3 concrete proof blocks we can verify from our own data...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Multi-Channel SEO Content Distribution Pack",
              desc: "Turn newly optimized pillar pages into LinkedIn carousels, X threads, and newsletter highlights.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Turn our newly optimized [Guide Title] into a 5-post X thread highlighting the 2026 benchmark table and key takeaway...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "AI Search · 8 Min Read",
              title: "What to Do After Keyword Research: 5-Step SEO & AEO Execution",
              summary:
                "Connect search intent, extractable definitions, E-E-A-T proof, and structured data into one repeatable workflow.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "AI SEO Stack · 6 Min Read",
              title: "Best Free AI SEO, AEO & GEO Optimization Agents in 2026",
              summary:
                "Compare browser-native tools for intent modeling, SERP pixel testing, entity gap audits, and JSON-LD generation.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
            {
              category: "Performance Tracking · 7 Min Read",
              title: "How to Measure Organic CTR & AI Overview Citation Lift",
              summary:
                "Track ranking movement, click-through rebounds, and brand visibility after shipping 5-step page optimizations.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="SEO & AEO Page Optimizer AI Agent FAQs"
        faqs={faqs}
      />
    </main>
  );
}
