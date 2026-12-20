import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import SearchIntentClient from "@/features/search-intent/Client";

const pageUrl = "https://doitwithai.tools/tools/search-intent-checker";
const description =
  "Free no-login search intent checker for up to 10 keywords at once. Identify informational, commercial, transactional, or local intent and export CSV.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Search Intent Checker",
  category: "AI SEO · Content Planning",
  ctaText: "Understand. Verify. Plan.",
  features: "Reader Tasks,Intent Cues,Content Angles",
})}`;

export const metadata: Metadata = {
  title: "Free Search Intent Checker & AI Keyword Intent Analyzer",
  description,
  keywords: [
    "search intent checker",
    "keyword intent checker",
    "free keyword intent tool",
    "search intent analyzer",
    "identify search intent",
    "how to find search intent",
    "chatgpt search intent",
    "informational search intent chatgpt",
    "informational vs commercial intent",
    "AI search intent checker",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Keyword Intent Checker | Search Intent Analysis",
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Keyword Intent Checker | Search Intent Analysis",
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
};

const faqs = [
  {
    question: "Is keyword intent different from search intent?",
    answer:
      "Both describe the underlying reader goal behind a query. This keyword intent checker and search intent analyzer use the same workspace, wording cues, and intent categories.",
  },
  {
    question: "Does this tool check live Google results?",
    answer:
      "No. Quick check analyzes query wording and modifiers locally, while AI review interprets your supplied keywords, audience context, and optional pasted SERP notes. Always verify top results in your target market before writing.",
  },
  {
    question: "Can I check several keywords at once?",
    answer:
      "Yes. Enter up to ten distinct queries in a batch. Use a single query when pasting search-result notes so SERP evidence stays accurately paired with that keyword.",
  },
  {
    question: "Is the intent label a ranking signal or confidence score?",
    answer:
      "No. It is a planning interpretation to help you select the right page type and format—not a ranking guarantee, search volume estimate, or keyword difficulty score.",
  },
  {
    question: "Why does a keyword return mixed or unclear intent?",
    answer:
      "Short 1–2 word queries or phrases with competing modifiers can serve multiple tasks at once (for example, both tutorials and software landing pages). Inspect live search results in your market to pick one clear primary format.",
  },
  {
    question: "What does Quick check include vs. AI review?",
    answer:
      "Quick check gives an instant wording-based estimate from modifier patterns. Detailed AI review incorporates your audience, market, and optional pasted SERP notes to recommend content type, format, and editorial angle.",
  },
  {
    question: "Does a brand name always mean navigational intent?",
    answer:
      "No. Searchers typing a brand name may be comparing alternatives, checking pricing, reading reviews (commercial), or trying to sign in (navigational). Modifiers and live SERPs clarify which task dominates.",
  },
  {
    question: "What should I do after checking search intent?",
    answer:
      "Confirm the live SERP format mix, choose one primary reader task, cluster closely related queries in the Keyword Clustering Tool, and build a focused brief or H1–H3 outline.",
  },
  {
    question: "How do I find and identify search intent for a keyword?",
    answer:
      "Start by inspecting query modifiers (such as 'how to' for informational, 'best' or 'vs' for commercial, and 'pricing' or 'buy' for transactional), then check the top 5 live Google results in your target market to see which page format dominates—guides, comparison tables, product pages, or interactive tools.",
  },
  {
    question:
      "How does ChatGPT search intent analysis compare to a dedicated search intent checker?",
    answer:
      "You can prompt ChatGPT to classify informational, commercial, or transactional search intent, but raw prompts often over-label ambiguous queries without checking modifiers or SERP structure. Using this dedicated checker combines instant modifier detection with structured AI review and CSV export—and you can pair it with our ChatGPT Search Intent Prompt Pack when building full briefs.",
  },
];

export default function SearchIntentCheckerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Search Intent Checker",
        alternateName: "Keyword Intent Checker",
        featureList: [
          "Check up to 10 keyword queries at once with Instant + AI modes",
          "Classify Informational, Commercial, Transactional, Navigational, Local, and Mixed intent",
          "Inspect wording cues, reader tasks, and recommended page formats",
          "Copy structured results or export clean CSV",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Classify Search Intent and Choose the Right Page Format in 3 Steps",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter real search queries and optional context",
            text: "Paste up to 10 exact phrases your audience searches, plus optional audience, market, or single-query SERP notes.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review primary intent, wording cues, and uncertainty",
            text: "Inspect whether the query is Informational, Commercial, Transactional, Navigational, Local, or Mixed along with the underlying reader task.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Verify on live SERPs and select content type, format, and angle",
            text: "Check current results in your target market, pick one clear page type and format, and export your intent table to CSV.",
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
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Search Intent Checker", item: pageUrl },
        ].map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          ...item,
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
        slug="search-intent-checker"
        title="Free Keyword & Search Intent Checker"
        description="Classify up to 10 keywords at once across Informational, Commercial, Transactional, and Navigational intent. Inspect wording cues, reader tasks, and recommended page formats."
        categoryLabel="AI SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <SearchIntentClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="search-intent-checker"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Search Intent SEO",
          heading: "Why does matching search intent matter more than ever in 2026?",
          body: "Search intent is the specific task behind a query—learning (Informational), comparing options (Commercial), acting or buying (Transactional), finding a destination (Navigational), visiting nearby (Local), or completing a direct task (Generative/Tool). In 2026, matching the exact page type and format Google rewards is essential to rank alongside AI Overviews and earn qualified clicks.",
        }}
        workflow={{
          eyebrow: "3-Step Intent Verification Workflow",
          heading: "How does the Free Keyword & Search Intent Checker work?",
          intro:
            "Classify up to 10 keywords in seconds, separate primary from secondary intent, and translate labels into winning page formats.",
          steps: [
            {
              num: "1",
              title: "Enter real user queries",
              body: "Paste up to 10 exact search phrases—not broad category nouns—and optionally add target audience, market, or pasted SERP notes.",
            },
            {
              num: "2",
              title: "Inspect intent & wording cues",
              body: "Review primary and secondary intent labels, modifier patterns, and explicit uncertainty flags when a query can serve multiple tasks.",
            },
            {
              num: "3",
              title: "Match type, format & angle",
              body: "Verify live Google results in your target market, decide between an article, comparison, landing page, or interactive tool, and export CSV.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Beyond Generic Labels",
          heading: "Turn intent classification into concrete page decisions",
          intro:
            "An intent tag alone doesn't write your brief. This workspace connects query wording to Content Type, Content Format, and Audience Angle.",
          items: [
            {
              accent: "blue",
              title: "Instant Quick Check + AI Review",
              body: "Get immediate modifier-based estimates for up to 10 keywords at once, or run deeper AI review with audience and SERP-note context.",
            },
            {
              accent: "orange",
              title: "Honest mixed-intent detection",
              body: "Flags ambiguous queries honestly instead of inventing fake confidence percentages—reminding you when to inspect live SERPs before picking a format.",
            },
            {
              accent: "emerald",
              title: "2026 AI Overview & task-intent aware",
              body: "Helps distinguish pure definitions (often answered directly by AI Overviews) from comparisons, workflows, and interactive tool queries that still drive high CTR.",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Search Intent Classification Matrix",
          heading: "All 6 search intent types, examples & winning page formats",
          intro:
            "Use this matrix to map every keyword in your research list to the page experience searchers expect.",
          headers: [
            "Search Intent",
            "Example Query",
            "Primary Reader Task",
            "Winning Page Format",
          ],
          rows: [
            [
              "Informational",
              "how to write a meta title",
              "Learn a concept, process, or answer",
              "Step-by-step guide, checklist, or worked example",
            ],
            [
              "Commercial Investigation",
              "best AI writing tools vs alternatives",
              "Compare options, criteria, and trade-offs",
              "Comparison table, honest review, or buyer's guide",
            ],
            [
              "Transactional",
              "buy keyword research course / pricing",
              "Purchase, book, sign up, or download",
              "Product, pricing, or conversion landing page",
            ],
            [
              "Navigational",
              "Google Search Console login",
              "Reach a specific brand, portal, or page",
              "Official homepage, docs, or sign-in destination",
            ],
            [
              "Local",
              "SEO agency near me / plumber Islamabad",
              "Find a nearby provider or physical venue",
              "Location service page + verified Google Business Profile",
            ],
            [
              "Task / Generative Tool",
              "meta title generator / JSON-LD validator",
              "Create, calculate, or check something immediately",
              "Interactive browser tool with instant output",
            ],
          ],
        }}
        guidance={{
          eyebrow: "Intent-to-Brief Playbook",
          heading: "Search intent best practices vs. common mistakes",
          practicesTitle: "How to align every page with real user intent",
          practices: [
            {
              title: "Choose Type, Format, and Angle separately",
              body: "First pick Content Type (article vs. tool vs. product), then Format (tutorial vs. comparison vs. checklist), then the specific Audience Angle.",
            },
            {
              title: "Prepare for AI Overviews on commercial queries",
              body: "AI Overviews now appear frequently on commercial comparisons—include clear comparison tables, real criteria, and People Also Ask answers to earn citations and clicks.",
            },
            {
              title: "Validate mixed intent on live SERPs",
              body: "Search the exact query in your target country; if 8 of 10 results are free interactive tools, a 2,000-word blog post rarely breaks into the top 3.",
            },
            {
              title: "Cover the full funnel across connected pages",
              body: "Pair transactional landing pages with supporting informational guides and commercial comparisons linked naturally together.",
            },
          ],
          mistakesTitle: "Common search intent mistakes to avoid",
          mistakes: [
            "Publishing a hard-sell product pitch for an informational 'how-to' query where readers want unbiased steps first.",
            "Forcing two competing intents (e.g., an encyclopedia definition and a checkout page) onto one unfocused URL.",
            "Assuming every branded query is purely navigational—users often search '[Brand] pricing' or '[Brand] vs [Competitor]'.",
            "Relying on automated intent labels without ever glancing at the actual Page 1 results in your target market.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: People-First Content",
          internalGuideHref: "/prompts/chatgpt-prompts-for-search-intent",
          internalGuideLabel: "Open our Search Intent Prompt Guide",
        }}
        useCases={{
          eyebrow: "Built for Smarter Content Decisions",
          heading: "Who uses the Free Keyword & Search Intent Checker?",
          items: [
            {
              title: "SEO Content Strategists",
              body: "Audit raw keyword lists before assigning briefs so writers never build the wrong page format for a target query.",
            },
            {
              title: "Content Writers & Editors",
              body: "Clarify whether an article should open with a tutorial, comparison matrix, or decision checklist before drafting the outline.",
            },
            {
              title: "SaaS & Product Marketers",
              body: "Separate commercial comparison queries from interactive tool queries and transactional pricing searches.",
            },
            {
              title: "Affiliate & Review Publishers",
              body: "Spot high-intent commercial investigation keywords where structured criteria and real testing earn clicks and conversions.",
            },
            {
              title: "Agencies & SEO Consultants",
              body: "Export clean CSV intent tables to explain content-format recommendations clearly during client onboarding.",
            },
            {
              title: "Ecommerce & Local Marketers",
              body: "Distinguish category-shopping queries from informational care guides and local service-area intent.",
            },
          ],
        }}
        studioPromo={{
          badge: "My DIY Studio · Keyword & Intent Workbench",
          headline:
            "Classify intent, cluster keywords & map winning page formats in one studio",
          description:
            "Move from one-off intent checks to repeatable content planning inside My DIY Studio's Keyword Studio. Save classified keyword sets, build pillar-and-spoke maps grounded in your Brand DNA, and launch aligned drafts in one click.",
          primaryHref: "/studio/keywords",
          primaryLabel: "Launch Keyword Studio",
          secondaryHref: "/do-it-ai?tool=search-intent-checker",
          secondaryLabel: "Open in Do It AI Workspace",
          highlights: [
            "SERP Intent Mapping",
            "Saved Keyword Briefs",
            "Direct Writer Handoff",
          ],
          quickLinks: [
            {
              href: "/tools/keyword-clustering-tool",
              label: "Keyword Clustering Tool",
            },
            {
              href: "/tools/seo-content-brief-generator",
              label: "SEO Content Brief Generator",
            },
          ],
        }}
        relatedTools={{
          heading: "Related free AI tools for intent, clustering & outlines",
          items: [
            {
              slug: "keyword-clustering-tool",
              label: "AI Keyword Clustering Tool",
              why: "Group queries that share the same intent onto a single canonical URL",
            },
            {
              slug: "keyword-research-tool",
              label: "Free Keyword Research Tool",
              why: "Discover new long-tail phrases and natural questions to classify",
            },
            {
              slug: "target-audience-research-tool",
              label: "Target Audience Research Tool",
              why: "Sharpen your content angle around real reader roles and pain points",
            },
            {
              slug: "seo-content-brief-generator",
              label: "SEO Content Brief Generator",
              why: "Turn your verified intent and format choice into a complete brief",
            },
            {
              slug: "article-outline-generator",
              label: "AI Article Outline Generator",
              why: "Build an intent-matched H1–H3 outline ready for drafting",
            },
            {
              slug: "meta-title-generator",
              label: "Free AI Meta Title Generator",
              why: "Write a pixel-safe title tag that faithfully matches the searcher's task",
            },
          ],
        }}
        promptCards={{
          heading:
            "Copy-paste AI prompt packs for search intent, keywords & AEO",
          items: [
            {
              badge: "SEARCH INTENT PROMPT GUIDE",
              title: "ChatGPT Prompts for Search Intent & Page Format Mapping",
              desc: "Analyze wording cues, interpret pasted SERP notes, and turn mixed-intent queries into focused briefs.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Classify these 10 queries by primary and secondary search intent, explain the exact reader task, and specify Content Type, Format, and Angle...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Search Intent Prompts",
            },
            {
              badge: "100 KEYWORD RESEARCH PROMPTS",
              title: "100 Keyword Research Prompts for SEO & YouTube",
              desc: "Generate intent-segmented keyword ideas across informational, commercial, and transactional funnel stages.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "Generate 15 commercial-investigation and 15 informational long-tail queries for [Product Category] with zero overlap...",
              href: "/prompts/keyword-research-prompts",
              cta: "Open Keyword Prompt Pack",
            },
            {
              badge: "94 TOPIC CLUSTER PROMPTS",
              title:
                "Topic Clustering, Pillar Pages & Topical Authority Prompts",
              desc: "Organize intent-verified keywords into non-cannibalizing topic clusters and internal linking blueprints.",
              image:
                "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Map these intent-classified keywords into 1 Pillar Page and 6 Spoke Articles, ensuring no two URLs compete for the same reader task...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Topic Cluster Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial playbooks on search intent & AI SEO strategy",
          items: [
            {
              category: "Intent & AI SEO · 8 Min Read",
              title:
                "What to Do After Keyword Research: Matching Intent to Page Formats",
              summary:
                "Learn how aligning content type, format, and angle with live SERPs lifts rankings and organic CTR.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
            },
            {
              category: "Ranking Diagnostics · 7 Min Read",
              title:
                "How to Check Google Keyword Rankings & Fix Intent Mismatches",
              summary:
                "Spot pages stuck on Page 2 because Google shifted SERP intent—and see how to reformat them to recover.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo/check-google-keyword-rankings",
              cta: "Read Ranking Check Guide",
            },
            {
              category: "AI Tool Reviews · 6 Min Read",
              title:
                "Best Free AI SEO Tools for Search Intent, Clustering & Briefs",
              summary:
                "Compare fast browser tools that combine instant modifier checks with AI-assisted content planning.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools/ai-keyword-research-tools",
              cta: "Compare AI Keyword Tools",
            },
          ],
        }}
        faqTitle="Keyword & Search Intent Checker FAQs"
        faqs={faqs}
      />
    </>
  );
}
