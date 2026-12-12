import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import AiBrandVisibilityPromptGeneratorClient from "@/features/ai-brand-visibility-prompt-generator/AiBrandVisibilityPromptGeneratorClient";

const pageUrl =
  "https://doitwithai.tools/tools/ai-brand-visibility-prompt-generator";
const title =
  "Free Brand AI Search Visibility & GEO Prompt Matrix | ChatGPT, Perplexity & Gemini Audit";
const description =
  "Generate a 12-prompt Generative Engine Optimization (GEO) test matrix across 4 buyer stages to score your brand's Share of Voice in ChatGPT, Perplexity, Gemini, and Google AI Overviews—with CSV export and fix links.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI Brand Visibility & GEO Matrix",
  category: "AI Search & GEO · Share of Voice",
  ctaText: "Audit 12 Buyer Prompts Across LLMs.",
  features: "4 Buyer Funnel Stages,0–100% AI Share of Voice,CSV Export + Fix Studios",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ai brand visibility prompt generator free",
    "geo share of voice audit matrix 2026",
    "track brand mentions in chatgpt perplexity gemini",
    "generative engine optimization prompt test list",
    "google ai overviews brand citation checker",
    "free otterly peec ai visibility alternative",
    "llm brand recommendation audit csv",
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
    question: "What is Generative Engine Optimization (GEO) Share of Voice?",
    answer:
      "GEO Share of Voice measures how often AI answer engines—ChatGPT, Perplexity, Google AI Overviews/AI Mode, and Gemini—recommend and cite your brand when buyers ask category discovery, best-for use-case, competitor comparison, or pricing/trust questions.",
  },
  {
    question: "Why do AI search engines recommend some brands while omitting others?",
    answer:
      "LLMs synthesize answers from three core layers: (1) concise ontological definitions and structured HTML comparison tables on your own domain, (2) machine-readable JSON-LD schema (Organization + sameAs) and /llms.txt files, and (3) third-party corroboration across reviews, directories, and industry discussions.",
  },
  {
    question: "How is the 0–100% AI Share of Voice score calculated in this matrix?",
    answer:
      "Run each of the 12 generated buyer prompts across your target AI engines and mark the result as Cited #1, Mentioned, or Missing. The matrix weights top citations highest to produce a repeatable 0–100% Share of Voice baseline you can export to CSV.",
  },
  {
    question: "How often should our team run this 12-prompt GEO visibility audit?",
    answer:
      "Run your core 12-prompt matrix monthly—or two weeks after publishing new comparison pages, updating /llms.txt, adding sameAs entity schema, or landing digital PR mentions—so you can track citation velocity over time.",
  },
  {
    question: "What should I do if my brand is Missing on Competitor Comparison prompts?",
    answer:
      "Publish a transparent, criteria-based 'X vs. Y' comparison page with structured HTML tables on your domain using our Comparison Page Generator so RAG crawlers have verifiable, side-by-side facts to quote.",
  },
  {
    question: "How is this free matrix different from paid $29–$189/month AI visibility trackers?",
    answer:
      "Paid SaaS trackers automate daily scheduled polling across hundreds of prompts for enterprise teams. Our free GEO Prompt Matrix gives founders, SEOs, and agencies the exact 4-stage buyer prompt set, manual Share of Voice scoring, CSV reporting, and direct fix studios at zero cost.",
  },
  {
    question: "Should we test prompts in incognito or logged-out AI sessions?",
    answer:
      "Yes. Always test in fresh, logged-out or memory-disabled chats so past conversation history and personal preferences do not artificially inflate your brand's visibility score.",
  },
  {
    question: "Can I export the 12-prompt GEO audit for client reporting?",
    answer:
      "Yes. Click Export CSV after scoring your prompts to save a clean stakeholder spreadsheet showing every buyer stage, prompt text, engine status, and Share of Voice score.",
  },
];

export default function AiBrandVisibilityPromptGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Brand AI Search Visibility & GEO Prompt Matrix",
        alternateName: [
          "GEO Share of Voice Audit Matrix",
          "AI Brand Visibility Prompt Generator",
          "ChatGPT, Perplexity & Gemini Citation Tracker",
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
          {
            name: "AI Search & GEO",
            item: "https://doitwithai.tools/tools",
          },
          { name: "AI Brand Visibility Prompt Matrix", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Audit Your Brand's AI Search Share of Voice Across LLMs",
        description:
          "Generate 12 buyer-stage GEO test prompts, score your visibility in ChatGPT, Perplexity, Gemini, and AI Overviews, and close citation gaps in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your brand, category, audience, and top competitors",
            text: "Input your brand name, product category, target ICP, and rival brands to generate a tailored 12-prompt GEO matrix across 4 buyer stages.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Test prompts in fresh AI chats and score Share of Voice",
            text: "Run each prompt in ChatGPT, Perplexity, Gemini, and Google AI Overviews and log whether your brand is Cited #1, Mentioned, or Missing.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Export CSV baseline and launch connected fix studios",
            text: "Download your monthly CSV report and close Missing gaps with /llms.txt, criteria comparison pages, and entity sameAs schema.",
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
        slug="ai-brand-visibility-prompt-generator"
        title="Brand AI Search Visibility & GEO Prompt Matrix"
        description="Generate a 4-stage buyer prompt test matrix for ChatGPT, Perplexity, Google AI Overviews, and Gemini, score your AI Share of Voice, and follow a step-by-step action plan to close citation gaps."
        categoryLabel="AI Search & GEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <AiBrandVisibilityPromptGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="ai-brand-visibility-prompt-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you measure and improve AI brand visibility across LLMs?",
          body: "An AI Brand Visibility Prompt Matrix audits how ChatGPT, Perplexity, Gemini, and Google AI Overviews recommend your brand across 12 buyer-stage prompts—covering category discovery, use cases, competitor comparisons, and trust checks. Scoring each prompt as Cited #1, Mentioned, or Missing reveals exact gaps to fix with structured tables, schema, and /llms.txt.",
        }}
        workflow={{
          eyebrow: "3-Step GEO Visibility Workflow",
          heading: "Benchmark your AI Share of Voice and close citation gaps fast",
          intro:
            "Move beyond 10-blue-link rank trackers—audit the exact multi-sentence prompts buyers ask AI assistants before shortlisting vendors.",
          steps: [
            {
              num: "01",
              title: "Generate 12 Buyer-Stage Prompts",
              body: "Enter your brand, niche, target buyer, and top competitors to build a balanced 4-stage GEO test matrix instantly.",
            },
            {
              num: "02",
              title: "Score Cited #1, Mentioned or Missing",
              body: "Test each prompt in fresh, memory-off AI sessions across ChatGPT, Perplexity, Gemini, and Google AI Overviews to calculate your 0–100% Share of Voice.",
            },
            {
              num: "03",
              title: "Export CSV & Execute Fix Plan",
              body: "Save your monthly benchmark CSV and jump straight into our llms.txt, Comparison Page, and Entity sameAs studios to win missing citations.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Zero-Subscription GEO Auditing",
          heading: "Structured 4-stage prompt testing tied directly to remediation tools",
          intro:
            "Instead of leaving you with an abstract visibility score, every Missing prompt maps straight to the technical or editorial asset that fixes it.",
          items: [
            {
              title: "4-Stage Buyer Funnel Coverage",
              body: "Tests Category Discovery, Best-For Use Cases, Competitor 'X vs. Y' Comparisons, and Pricing/Trust verification in one matrix.",
              accent: "blue",
            },
            {
              title: "Repeatable 0–100% Share of Voice",
              body: "Standardizes Cited #1, Mentioned, and Missing scoring with 1-click CSV export for monthly client or leadership reporting.",
              accent: "emerald",
            },
            {
              title: "Connected GEO Fix Studios",
              body: "Links every visibility gap directly to our llms.txt Generator, Comparison Page Builder, and Entity sameAs Finder.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Buyer Funnel GEO Matrix",
          heading: "What Each AI Prompt Stage Reveals & How to Win the Citation",
          intro:
            "Different buyer-stage prompts pull from different retrieval sources—use this matrix to prioritize the highest-leverage fixes.",
          headers: [
            "Buyer Stage",
            "Sample Prompt Pattern",
            "What LLMs Look For",
            "Primary Fix if Missing",
          ],
          rows: [
            [
              "1. Category Discovery",
              "\"Best [category] tools for [ICP] in 2026\"",
              "Clear entity definition + third-party listicles",
              "Entity sameAs schema + Digital PR mentions",
            ],
            [
              "2. Use-Case Fit",
              "\"Which [tool] handles [specific workflow]?\"",
              "Dedicated use-case pages + 50-word answer boxes",
              "Targeted solution landing pages + /llms.txt",
            ],
            [
              "3. Competitor Comparison",
              "\"[Brand] vs. [Competitor]: which is better?\"",
              "Structured HTML feature & pricing tables",
              "Publish transparent 'X vs. Y' comparison page",
            ],
            [
              "4. Trust & Proof",
              "\"Is [Brand] reliable? Pros, cons & pricing\"",
              "Verified reviews, benchmarks & clear pricing",
              "Publish transparent pricing, FAQs & case metrics",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 GEO & LLM Citation Playbook",
          heading: "Best Practices vs. Common AI Visibility Audit Mistakes",
          practicesTitle: "How to Run an Unbiased Monthly GEO Benchmark",
          practices: [
            {
              title: "Always test in fresh, logged-out or memory-disabled chats",
              body: "Personalized chat history remembers your own brand and skews Share of Voice—use clean sessions so results mirror real prospects.",
            },
            {
              title: "Record which exact URLs the AI cites—not just brand mentions",
              body: "Seeing whether Perplexity or AI Overviews cites your homepage, a comparison page, or a third-party review tells you where to invest next.",
            },
            {
              title: "Pair on-site structure with off-site brand corroboration",
              body: "Clean HTML tables and /llms.txt clarify your facts, while unlinked brand mentions and authentic community discussions build trust.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Only testing vanity brand-name queries ('What is [My Brand]?') instead of unbranded category and comparison prompts.",
            "Expecting overnight citation jumps—re-run your 12-prompt matrix monthly after crawlers re-index new comparison and schema updates.",
            "Hiding pricing, specifications, or competitor comparisons inside unindexable PDFs or JavaScript-only modals.",
            "Ignoring negative or outdated sentiment—if an LLM cites old pricing, publish a clean dated summary table and update third-party listings.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore AI Search, AEO & GEO Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses AI Brand Visibility Prompt Matrix",
          heading: "6 High-Impact GEO Workflows for Brands & SEO Agencies",
          items: [
            {
              title: "SaaS & B2B Monthly GEO Reporting",
              body: "Track 0–100% AI Share of Voice across ChatGPT, Perplexity, and Gemini in a clean CSV without $189/month seat fees.",
            },
            {
              title: "Agency New-Business Pitch Audits",
              body: "Show prospective clients exactly where competitors are winning Cited #1 placements in AI Overviews while they are Missing.",
            },
            {
              title: "Comparison Page Roadmapping",
              body: "Identify every 'X vs. Y' prompt where AI answers omit your product so content teams know which comparison pages to ship first.",
            },
            {
              title: "Entity & Knowledge Graph Troubleshooting",
              body: "Catch brand disambiguation errors where LLMs confuse your company with a similarly named tool or outdated product.",
            },
            {
              title: "Digital PR & Review Prioritization",
              body: "Inspect which third-party directories, G2/Capterra threads, and industry roundups LLMs cite most in your niche.",
            },
            {
              title: "Post-Launch Feature Visibility Checks",
              body: "Verify whether AI search engines accurately describe your newly shipped capabilities after updating docs and /llms.txt.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Turn every Missing AI citation into a ranked, cited authority page",
          description:
            "Combine Keyword Studio, On-Page Studio, and AI Content Writer Studio to ship structured comparison pages, entity-rich guides, and technical /llms.txt files that win AI citations.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page SEO Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer Studio",
          highlights: [
            "Write AEO/GEO-structured comparison pages synced to your Brand DNA",
            "Audit entity coverage, schema markup, and citation readiness in On-Page Studio",
            "Build off-site authority and track brand mentions in Off-Page Studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/off-page", label: "Off-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free GEO, Entity & AI Citation Tools",
          items: [
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Audit whether your target landing page has the answer boxes, tables, and proof LLMs cite.",
            },
            {
              slug: "llms-txt-generator",
              label: "llms.txt Generator",
              why: "Publish a clean /llms.txt directory so AI crawlers immediately find your best canonical pages.",
            },
            {
              slug: "comparison-page-generator",
              label: "Comparison Page Generator",
              why: "Build transparent 'X vs. Y' feature matrices to fix Missing Competitor Comparison prompts.",
            },
            {
              slug: "entity-sameas-finder",
              label: "Entity sameAs Finder",
              why: "Link your Organization JSON-LD to Wikidata, LinkedIn, and Crunchbase to disambiguate your brand.",
            },
            {
              slug: "buyer-search-prompt-generator",
              label: "Buyer Search Prompt Generator",
              why: "Expand your 12-prompt baseline with deeper commercial and objection-handling buyer queries.",
            },
            {
              slug: "ai-mode-llm-seo-tracker",
              label: "AI Mode & LLM SEO Tracker",
              why: "Log and monitor multi-engine visibility shifts across Google AI Mode, ChatGPT, and Perplexity.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "GEO Citation, Entity & AI Overview Prompt Vault",
              desc: "Audit brand sentiment, craft 50-word ontological definitions, and upgrade pages for LLM retrieval.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Rewrite our homepage positioning paragraph into a crisp 50-word ontological definition naming our exact category, ICP, and primary differentiator...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO & GEO Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Comparison Page & Commercial Copy Prompt Library",
              desc: "Build objective, table-driven 'Brand vs. Competitor' pages that both buyers and RAG engines trust.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Create a fair, criteria-based comparison table of [Brand] vs. [Competitor] across pricing, setup time, core strengths, and ideal buyer fit...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Digital PR & Off-Site Corroboration Prompts",
              desc: "Turn proprietary benchmarks into third-party pitches, LinkedIn posts, and community proof that reinforces brand mentions.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Distill our Q1 product benchmark into a 150-word journalist pitch and a LinkedIn breakdown designed to earn authoritative third-party citations...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "GEO & AI Search · 7 Min Read",
              title:
                "What to Do After Keyword Research: Mapping Queries to AI Search Prompts",
              summary:
                "How to turn traditional commercial keywords into buyer-stage prompts that win citations in ChatGPT and AI Overviews.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Visibility Tracking · 8 Min Read",
              title:
                "How to Track Google Rankings & AI Search Share of Voice Together",
              summary:
                "Combine Search Console impression trends with monthly 12-prompt GEO audits to spot rising citation gaps early.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "GEO Stack · 6 Min Read",
              title:
                "Best Free Browser GEO, Entity Schema & AI Citation Tools in 2026",
              summary:
                "Compare zero-signup browser studios for Share of Voice matrices, llms.txt creation, and E-E-A-T audits.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Brand AI Search Visibility & GEO Prompt Matrix FAQs"
        faqs={faqs}
      />
    </main>
  );
}
