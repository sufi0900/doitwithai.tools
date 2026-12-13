import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import AiModeLlmTrackerClient from "@/features/ai-mode-llm-seo-tracker/AiModeLlmTrackerClient";

const pageUrl = "https://doitwithai.tools/tools/ai-mode-llm-seo-tracker";
const title =
  "Free AI Mode & LLM SEO Rank Tracker | Audit Citations in Google AI, Perplexity & ChatGPT";
const description =
  "Audit your brand and webpage citation readiness across Google AI Mode, Perplexity, ChatGPT Search, Claude, Microsoft Copilot, and Gemini—plus launch 1-click live verification prompts and rewrite 50-word Power Answers.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI Mode & LLM SEO Rank Tracker",
  category: "AI SEO · AEO & GEO Visibility",
  ctaText: "Track. Audit. Cite.",
  features: "6 AI Answer Engines,1-Click Prompt Tests,Power Answer Rewriter",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ai mode llm seo rank tracker free",
    "google ai mode citation checker 2026",
    "perplexity chatgpt brand visibility tracker",
    "llm seo share of voice audit tool",
    "aeo geo power answer rewriter",
    "claude copilot gemini citation readiness",
    "track brand mentions in ai search free",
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
    question: "How does an AI Mode and LLM SEO rank tracker differ from a traditional keyword rank tracker?",
    answer:
      "Traditional rank trackers measure static blue-link positions (1–100) on classic Google SERPs. An AI Mode and LLM SEO tracker evaluates two different signals: your page's structural citation readiness for RAG retrieval and your brand's live share-of-voice across conversational answers in Google AI Mode, Perplexity, ChatGPT Search, Claude, and Copilot.",
  },
  {
    question: "What is the #1 on-page factor that helps a page get cited in Google AI Mode and Perplexity?",
    answer:
      "Placing a concise 45-to-60 word Power Answer immediately under your H1 or primary H2—written in clear subject-verb-object entity definitions with 1 to 2 verifiable numbers—makes it straightforward for retrieval-augmented generation (RAG) pipelines to extract and cite your URL.",
  },
  {
    question: "Why do Google AI Mode, Perplexity, ChatGPT Search, and Copilot cite different URLs for the same prompt?",
    answer:
      "Each engine relies on a different retrieval pipeline: Google AI Mode draws from Google's core index and Knowledge Graph; ChatGPT Search and Microsoft Copilot lean heavily on Bing's index and IndexNow; Perplexity prioritizes real-time web citations with benchmark tables; and Claude blends Brave Search with direct URL fetches and /llms.txt.",
  },
  {
    question: "How can I check my live brand visibility in Perplexity and Google AI Mode for free?",
    answer:
      "Enter your brand, target URL, competitors, and queries in the workspace above to generate unbiased discovery and comparison prompts, then click the 1-click verification buttons to inspect live answers and cited footnote links without paying $29–$199/month for a SaaS tracker.",
  },
  {
    question: "Why shouldn't I only run branded prompts when tracking AI visibility?",
    answer:
      "Branded prompts ('What is [Your Brand]?') only check basic entity recognition. Revenue comes from unbranded category, problem-solving, and 'X vs. Y' prompts where buyers have not decided on a vendor yet.",
  },
  {
    question: "Does publishing an /llms.txt file help with Claude and developer AI visibility?",
    answer:
      "Yes. A clean /llms.txt file at your domain root gives AI assistants and coding agents a structured Markdown map of your highest-authority guides, documentation, and interactive tools without wading through navigation noise.",
  },
  {
    question: "How often should I re-audit my top pages for AI Mode and LLM SEO?",
    answer:
      "Re-audit core commercial pages, comparison hubs, and interactive tools every 30 days—or immediately whenever Google Search Console shows rising impressions alongside falling CTR from AI Overviews.",
  },
  {
    question: "Which tool should I pair with this tracker to fix low citation scores?",
    answer:
      "Run the AI Citation Readiness Checker to audit a live URL's factual density, use the Featured Snippet Optimizer to tighten answer blocks, and generate an /llms.txt directory with our llms.txt Generator.",
  },
];

export default function AiModeLlmTrackerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools AI Mode & LLM SEO Rank Tracker",
        alternateName: [
          "Perplexity SEO Rank Tracking Tool",
          "Google AI Mode SEO Analysis Tool",
          "Claude & Copilot SEO Tracker",
          "ChatGPT SEO Tracking Tool",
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
          { name: "AI SEO", item: "https://doitwithai.tools/tools" },
          { name: "AI Mode & LLM SEO Rank Tracker", item: pageUrl },
        ].map((s, i) => ({ "@type": "ListItem", position: i + 1, ...s })),
      },
      {
        "@type": "HowTo",
        name: "How to Audit and Track Your Brand in Google AI Mode, Perplexity, and ChatGPT",
        description:
          "Score your page snippet across 6 AI answer engines, run 1-click live verification prompts, and upgrade your 50-word Power Answer in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your brand, target URL, competitors, and queries",
            text: "Add your brand name, target webpage URL, 2–3 category competitors, target search prompts, and your opening 50–100 word snippet.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect your 6-engine citation readiness scorecard",
            text: "Review individual readiness signals for Google AI Mode, Perplexity, ChatGPT Search, Claude, Microsoft Copilot, and Gemini.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Launch 1-click verification prompts and deploy your Power Answer",
            text: "Test live answers on Perplexity and Google AI Mode, then publish the tightened 50-word Power Answer block and comparison table.",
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
        slug="ai-mode-llm-seo-tracker"
        title="AI Mode & LLM SEO Rank & Citation Tracker"
        description="Audit how your brand and pages score across Google AI Mode, Perplexity, ChatGPT Search, Claude, and Microsoft Copilot—and launch 1-click live verification prompts to check your AI citations."
        categoryLabel="AI SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <AiModeLlmTrackerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="ai-mode-llm-seo-tracker"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you track SEO rankings in Google AI Mode, Perplexity, and LLMs?",
          body: "Unlike classic blue-link rank tracking, AI Mode and LLM SEO tracking measures two things: structural citation readiness (whether RAG pipelines can extract your 50-word Power Answer, entity definitions, and HTML tables) and live prompt share-of-voice across unbiased category, comparison, and problem-solving queries in Google AI Mode, Perplexity, ChatGPT, Claude, and Copilot.",
        }}
        workflow={{
          eyebrow: "3-Step Multi-Engine Citation Audit",
          heading: "Score readiness, verify live citations, and fix extraction gaps fast",
          intro:
            "Benchmark your visibility across 6 AI answer engines in minutes—without needing a $49–$199/month enterprise monitoring subscription.",
          steps: [
            {
              num: "01",
              title: "Input Brand, Queries & Intro",
              body: "Enter your brand, target URL, top rivals, target queries, and opening snippet so the analyzer evaluates real extraction readiness.",
            },
            {
              num: "02",
              title: "Review 6-Engine Readiness",
              body: "Spot engine-specific gaps across Google AI Mode, Perplexity, ChatGPT Search, Claude, Microsoft Copilot, and Gemini.",
            },
            {
              num: "03",
              title: "Verify Live & Upgrade Copy",
              body: "Launch 1-click verification prompts in live answer engines and publish the rewritten 50-word Power Answer block.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for 2026 Multi-Engine GEO",
          heading: "Engine-specific retrieval diagnostics instead of generic SEO scores",
          intro:
            "Because Google AI Mode, Perplexity, Copilot, and Claude pull from different web indexes, one-size-fits-all checklists miss easy wins.",
          items: [
            {
              title: "6-Engine Citation Readiness Matrix",
              body: "Evaluates your snippet against Google AI Mode, Perplexity, ChatGPT Search, Claude, Microsoft Copilot, and Gemini individually.",
              accent: "blue",
            },
            {
              title: "1-Click Live Verification Prompts",
              body: "Generates unbiased buyer and discovery prompts you can test directly in live AI browsers rather than relying on stale API approximations.",
              accent: "emerald",
            },
            {
              title: "50-Word Power Answer Rewriter",
              body: "Transforms buried introductions into tight, entity-first opening definitions ready for RAG extraction and footnote citations.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 AI Answer Engine Retrieval Matrix",
          heading: "What Each AI Engine Checks Before Citing Your Webpage",
          intro:
            "Align your technical indexing and on-page formatting with the exact retrieval pipeline behind each major assistant.",
          headers: [
            "AI Engine",
            "Primary Retrieval Source",
            "Top On-Page Citation Trigger",
            "Key Technical Lever",
          ],
          rows: [
            [
              "Google AI Mode & Overviews",
              "Google Search Index + Knowledge Graph",
              "50-word Power Answer under H1 + clear headings",
              "FAQPage, HowTo & Organization JSON-LD",
            ],
            [
              "Perplexity AI",
              "Real-Time Web Index + Footnote Graph",
              "Concrete numbers, benchmark tables & fresh dates",
              "Clean HTML tables & verifiable author bio",
            ],
            [
              "ChatGPT Search & Copilot",
              "Bing Web Index + OpenAI / Bing Crawlers",
              "'Best for [Use Case]' & 'X vs. Y' matrices",
              "Bing Webmaster Tools + IndexNow pings",
            ],
            [
              "Claude (Anthropic)",
              "Brave Search + Direct URL Fetch",
              "Objective, non-promotional technical depth",
              "Clean /llms.txt index & JS-free HTML",
            ],
            [
              "Google Gemini",
              "Google Search + Entity Knowledge Graph",
              "Direct definitions + corroborated entity proof",
              "Consistent sameAs schema & topical clusters",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 LLM Visibility & Citation Playbook",
          heading: "Best Practices vs. Common AI Rank Tracking Mistakes",
          practicesTitle: "How to Consistently Win & Keep AI Citations",
          practices: [
            {
              title: "Lead key pages with a self-contained 45–60 word Power Answer",
              body: "Define the entity, state what it does, and include 1–2 concrete metrics in plain prose right below your H1 or H2.",
            },
            {
              title: "Submit new and refreshed URLs to both Google and Bing via IndexNow",
              body: "Because ChatGPT Search and Microsoft Copilot lean heavily on Bing, fast Bing indexing unlocks two major AI surfaces at once.",
            },
            {
              title: "Track unbranded comparison and problem prompts monthly",
              body: "Log whether your brand is cited, mentioned without a link, or omitted across 10–15 buyer prompts so you spot competitor displacement early.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Assuming a #1 classic Google ranking automatically guarantees citations in Perplexity, ChatGPT Search, or Microsoft Copilot.",
            "Hiding key specs, pricing, or comparison tables inside images, PDFs, or client-only JavaScript tabs that AI crawlers skip.",
            "Writing promotional fluff ('industry-leading revolutionary solution') instead of neutral, verifiable facts that LLMs feel safe quoting.",
            "Ignoring Bing Webmaster Tools and /llms.txt while focusing 100% of technical SEO work solely on Google.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore AI Mode, AEO & GEO Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses AI Mode & LLM SEO Rank Tracker",
          heading: "6 Practical Workflows for AI Search Monitoring & Optimization",
          items: [
            {
              title: "Monthly Brand Share-of-Voice Audits",
              body: "Benchmark how often your brand appears against 2–3 top rivals across unbranded category and 'vs.' prompts.",
            },
            {
              title: "AI Overview CTR Drop Diagnostics",
              body: "When Search Console impressions rise but clicks drop, audit whether your opening snippet is structured to earn the citation link.",
            },
            {
              title: "Pre-Publish AEO Readiness Checks",
              body: "Score new pillar guides and comparison pages before publishing to catch vague intros or missing structural triggers.",
            },
            {
              title: "Competitor Displacement Analysis",
              body: "Test live Perplexity and Google AI Mode answers to see which tables, stats, or schema signals helped a competitor win the slot.",
            },
            {
              title: "Agency Client GEO Reporting",
              body: "Show clients concrete 6-engine readiness scores and live verification links without expensive per-seat tracking tools.",
            },
            {
              title: "Power Answer Refresh Sprints",
              body: "Upgrade your top 10 decaying blog posts with tight 50-word Power Answers and clean comparison matrices in one afternoon.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Turn low citation scores into published AEO upgrades automatically",
          description:
            "Take the gaps flagged by this tracker straight into On-Page Studio for live URL auditing and AI Content Writer Studio to rewrite Power Answers, comparison tables, and FAQ blocks.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer Studio",
          highlights: [
            "Audit live URLs for headings, schema, and AEO readiness in On-Page Studio",
            "Generate citation-ready Power Answers & comparison tables in Content Writer",
            "Check Bing/Google crawlability and IndexNow setup in Technical Studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/technical", label: "Technical Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free AEO, GEO & Citation Tools",
          items: [
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Audit a live webpage URL for factual density, direct answers, and citation blockers.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet & AI Overview Optimizer",
              why: "Tighten paragraph, list, and table answer blocks for Google AI Overviews and Position 0.",
            },
            {
              slug: "ai-brand-visibility-prompt-generator",
              label: "AI Brand Visibility Prompt Matrix",
              why: "Generate 12 structured Share-of-Voice audit prompts across 4 funnel stages.",
            },
            {
              slug: "claude-copilot-seo-analyzer",
              label: "Claude, Copilot & Gemini SEO Analyzer",
              why: "Generate model-specific XML and Markdown optimization workflows for each assistant.",
            },
            {
              slug: "llms-txt-generator",
              label: "llms.txt Generator",
              why: "Publish a clean /llms.txt directory at your root domain for Claude and AI agents.",
            },
            {
              slug: "entity-sameas-finder",
              label: "Entity & sameAs Finder",
              why: "Anchor your brand to Wikidata and official profiles so LLMs never confuse your entity.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "AI Mode & Perplexity Power Answer Prompt Vault",
              desc: "Prompts to rewrite opening definitions into 50-word RAG-ready blocks and benchmark tables.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Rewrite the opening paragraph of my page on '[Target Keyword]' into a 50-word citation-ready Power Answer mentioning [Brand Name] with 2 concrete metrics...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO & GEO Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Comparison Matrix & Citation Proof Copy Prompts",
              desc: "Build balanced 4-column comparison tables and factual FAQ blocks that Perplexity and ChatGPT love citing.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Create a 4-column Markdown comparison table comparing [Brand] against [Rival 1] and [Rival 2] across Core Workflow, Speed, Pricing, and Best Use Case...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "94 TOPIC CLUSTER PROMPTS",
              title: "Topical Authority & Citation Cluster Prompts",
              desc: "Expand single-page rankings into deep supporting clusters that reinforce your domain's authority across LLMs.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Identify 8 missing sub-questions buyers ask in Google AI Mode around '[Topic]' and map each to a dedicated H2 or supporting spoke URL...",
              href: "/prompts/topic-clusters-pillar-pages-prompts",
              cta: "Open Cluster Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "AI Search Tracking · 8 Min Read",
              title:
                "How to Check Google Keyword Rankings & AI Search Visibility Together",
              summary:
                "Combine Search Console impression trends with live AI Mode and Perplexity citation checks.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "GEO Strategy · 7 Min Read",
              title:
                "What to Do After Keyword Research: Optimizing Pages for AI Citations",
              summary:
                "Turn keyword lists into entity-anchored pages structured for both Google SERPs and LLM retrieval.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "GEO Stack · 6 Min Read",
              title:
                "Best Free Browser AI Visibility, AEO & Citation Tools in 2026",
              summary:
                "Compare zero-signup studios for LLM rank checks, Power Answer rewrites, and /llms.txt setup.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="AI Mode & LLM SEO Rank Tracker FAQs"
        faqs={faqs}
      />
    </main>
  );
}
