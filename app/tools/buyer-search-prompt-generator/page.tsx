import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import BuyerSearchPromptClient from "@/features/buyer-search-prompt-generator/BuyerSearchPromptClient";

const pageUrl = "https://doitwithai.tools/tools/buyer-search-prompt-generator";
const title =
  "Free AI Buyer Search & Commercial Prompt Generator | 4-Stage Product & SaaS GEO";
const description =
  "Generate 4 funnel-mapped buyer search prompts across Problem Discovery, Category Shortlists, Competitor Versus Comparisons, and Product Schema Verification to win citations in ChatGPT Search, Perplexity, and Google AI Mode.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI Buyer Search Prompt Generator",
  category: "Commercial & Product SEO · 4 Funnel Stages",
  ctaText: "Map Buyers. Win Commercial Citations.",
  features: "4 Buyer Funnel Prompts,Product Page AI Visibility,Markdown & CSV Export",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ai buyer search prompt generator free",
    "commercial buyer persona prompt builder",
    "bottom of funnel geo prompts chatgpt perplexity 2026",
    "product page ai visibility schema audit",
    "ecommerce and saas buyer journey prompts",
    "competitor versus comparison prompt generator",
    "ai shopping citation optimization tool",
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
    question: "How do I generate 4 buyer search prompts that cover the entire purchase journey?",
    answer:
      "Enter your product or service, ideal buyer persona, pricing tier, primary pain point, top competitors, and verified proof into the workspace above to generate 4 structured prompts covering Problem-Aware Discovery, Category Shortlisting, Competitor Versus Evaluation, and Transactional Review Verification.",
  },
  {
    question: "How do I optimize product pages for AI visibility in ChatGPT Search, Perplexity, and Google AI Mode?",
    answer:
      "Keep your exact product name as the H1, state pricing and technical specs in plain HTML tables, open with a 50-word Quick Answer defining who the product is best for, and embed valid Product or SoftwareApplication JSON-LD with Offer and review data.",
  },
  {
    question: "Why do bottom-of-funnel (BOFU) prompts matter so much for AI search in 2026?",
    answer:
      "Most B2B and commercial buyers use LLMs to narrow shortlists, compare trade-offs, and validate claims before contacting sales. Pages that answer multi-constraint BOFU queries—combining persona, budget, integration needs, and proof—earn high-converting citations even on competitive terms.",
  },
  {
    question: "How do customer reviews affect AI shopping and SaaS recommendations?",
    answer:
      "Answer engines synthesize specific pros, cons, and verified use-case outcomes from customer reviews to check whether a product fits a buyer's exact constraints (such as team size, durability, or setup speed), making structured review summaries essential.",
  },
  {
    question: "How is AI prompt SEO research different from traditional 2-word keyword research?",
    answer:
      "Traditional research targets short head terms like 'CRM software.' AI prompt SEO maps full conversational constraints—like 'Best lightweight CRM under $50/mo for a 5-person agency migrating from spreadsheets'—and ensures your page directly answers every constraint.",
  },
  {
    question: "Can I use these 4 prompts for both SaaS and e-commerce stores?",
    answer:
      "Yes. Stage 1 builds problem-aware educational guides, Stage 2 structures 'Best For' category hubs, Stage 3 creates transparent 'X vs. Y' comparisons, and Stage 4 hardens product or pricing pages with SoftwareApplication or Product JSON-LD.",
  },
  {
    question: "Can I export the generated buyer prompts for my content or SEO team?",
    answer:
      "Yes. Copy individual stage prompts or export the complete 4-stage buyer prompt pack to Markdown or CSV for sprint briefs, writer handoffs, and monthly GEO audits.",
  },
  {
    question: "Which tool should I run next after generating my 4 buyer search prompts?",
    answer:
      "Validate live SERP intent in our Search Intent Checker, score your current LLM Share of Voice in the AI Brand Visibility Prompt Matrix, or generate a ready-to-publish 'X vs. Y' matrix in our Comparison Page Generator.",
  },
];

export default function BuyerSearchPromptGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Buyer Search & Commercial Prompt Generator",
        alternateName: [
          "Generate 4 Buyer Search Prompts",
          "Product Page AI Visibility Prompt Generator",
          "E-Commerce & SaaS Commercial Prompt Studio",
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
            name: "Commercial & Product SEO",
            item: "https://doitwithai.tools/tools",
          },
          {
            name: "AI Buyer Search & Commercial Prompt Generator",
            item: pageUrl,
          },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Generate 4 Buyer Search Prompts for SEO and AI Shopping Visibility",
        description:
          "Map your product, buyer persona, pricing tier, and competitors into 4 funnel-stage commercial prompts in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Define product, buyer persona, pricing tier, and pain point",
            text: "Enter your offer, target customer role, price point, and the core problem triggering a purchase search.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Add top competitors and your verified proof point",
            text: "Include the rival tools or products buyers compare alongside concrete metrics, warranties, or lab specs.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy or export all 4 buyer prompts to Markdown or CSV",
            text: "Use the 4 funnel prompts to brief problem guides, category hubs, 'X vs. Y' comparisons, and product JSON-LD pages.",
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
        slug="buyer-search-prompt-generator"
        title="Free AI Buyer Search & Commercial Prompt Generator"
        description="Instantly generate 4 buyer search prompts mapped across Problem Discovery, Category Shortlists, Competitor Versus Comparisons, and Transactional Product Schema so your e-commerce and SaaS pages earn high-intent citations in Google AI Mode, ChatGPT Search, and Perplexity."
        categoryLabel="Commercial & Product SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <BuyerSearchPromptClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="buyer-search-prompt-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How do you map buyer search prompts for e-commerce and SaaS AI visibility?",
          body: "Map every offer to 4 conversational buyer search prompts: (1) Pain-Point Diagnosis for problem-aware guides, (2) Persona & Budget Shortlist for category tables, (3) Competitor Versus Switch for head-to-head trade-offs, and (4) Transactional Review & Schema Verification pairing clear pricing, proof, and Product or SoftwareApplication JSON-LD.",
        }}
        workflow={{
          eyebrow: "3-Step Commercial Prompt Workflow",
          heading: "Turn product positioning into 4 high-intent AI search assets",
          intro:
            "Move past generic top-of-funnel blog posts—capture prospects while they shortlist vendors and compare specs inside AI answers.",
          steps: [
            {
              num: "01",
              title: "Input Offer, Persona & Price",
              body: "Enter your product, ideal buyer role, pricing tier, primary pain point, and the exact rivals prospects evaluate.",
            },
            {
              num: "02",
              title: "Anchor With Verified Proof",
              body: "Supply concrete differentiators—such as setup speed, warranty terms, or measurable ROI—so LLMs have citable facts.",
            },
            {
              num: "03",
              title: "Export 4-Stage Prompt Pack",
              body: "Copy or download your 4 funnel prompts in Markdown or CSV to guide landing pages, comparisons, and JSON-LD schema.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for Rep-Free AI Buying Journeys",
          heading: "Constraint-driven buyer prompts that mirror real LLM shortlisting",
          intro:
            "Modern buyers combine role, budget, and switching risk into one multi-sentence query—this studio structures your pages to answer all four stages.",
          items: [
            {
              title: "Full 4-Stage Funnel Coverage",
              body: "Connects Problem Discovery, Category Shortlists, Competitor Versus pages, and Transactional Product pages into one cohesive cluster.",
              accent: "blue",
            },
            {
              title: "Concrete Proof & Constraint Injection",
              body: "Replaces vague marketing claims ('best-in-class') with measurable outcomes, pricing bands, and explicit buyer-fit criteria.",
              accent: "emerald",
            },
            {
              title: "Schema & HTML Table Alignment",
              body: "Pairs every prompt stage with the exact on-page asset—FAQPage, ItemList, comparison tables, or Product/SoftwareApplication JSON-LD.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Commercial Buyer Funnel Matrix",
          heading: "The 4 Buyer Search Stages: Prompt Pattern, Target Page & Schema Asset",
          intro:
            "Use this matrix to map every generated prompt to the right landing page and structured data markup.",
          headers: [
            "Buyer Stage",
            "Conversational Query Pattern",
            "Target Page Asset",
            "Key Schema / Proof Signal",
          ],
          rows: [
            [
              "1. Problem Discovery",
              "\"How do [Persona] fix [Pain] without [Risk]?\"",
              "Problem-Solution Guide",
              "50-word Answer Box + FAQPage JSON-LD",
            ],
            [
              "2. Category Shortlist",
              "\"Best [Category] for [Persona] under [Price]\"",
              "Category / Best-For Hub",
              "HTML Specs Table + ItemList markup",
            ],
            [
              "3. Competitor Versus",
              "\"[Your Brand] vs. [Rival] for [Use Case]\"",
              "Dedicated Comparison Page",
              "Criteria Matrix + Switching Checklist",
            ],
            [
              "4. Purchase & Reviews",
              "\"Is [Product] worth [Price]? Pros, cons & warranty\"",
              "Product / Pricing H1 Page",
              "Product / SoftwareApplication + Offer JSON-LD",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Bottom-of-Funnel GEO Playbook",
          heading: "Best Practices vs. Common Commercial Page Mistakes",
          practicesTitle: "How to Win High-Intent Citations in AI Answers",
          practices: [
            {
              title: "State concrete measurable outcomes instead of vague adjectives",
              body: "Replace 'faster workflow' with 'cuts onboarding from 3 days to 20 minutes' so LLMs have exact benchmarks to quote.",
            },
            {
              title: "Anticipate the buyer's very next follow-up question on the page",
              body: "Include plain-language FAQs covering pricing tiers, contract terms, integrations, and migration effort right below your specs table.",
            },
            {
              title: "Keep pricing, specs, and dates fresh in plain HTML",
              body: "LLMs strongly favor up-to-date, crawlable HTML tables over outdated PDFs or 'Contact Sales' black boxes.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Writing only top-of-funnel educational posts while ignoring high-intent 'Best for [Persona]' and 'X vs. Y' commercial pages.",
            "Hiding pricing, technical compatibility, or refund/warranty terms behind images or JavaScript-only tabs.",
            "Publishing biased comparison pages that claim you beat every competitor on every metric—honest trade-offs earn more trust and citations.",
            "Forgetting to update Product/Offer JSON-LD whenever pricing or package names change.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Commercial SEO & GEO Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses Buyer Search Prompt Generator",
          heading: "6 High-ROI Workflows for Commercial SEO & Product Marketing",
          items: [
            {
              title: "SaaS Bottom-of-Funnel Sprint Planning",
              body: "Generate the exact 4 commercial page briefs needed to capture rep-free B2B buyers researching inside ChatGPT and Perplexity.",
            },
            {
              title: "E-Commerce Product Page AI Audits",
              body: "Upgrade thin SKU descriptions with persona-fit answer boxes, scannable spec tables, and Product + Offer schema.",
            },
            {
              title: "Competitor 'Alternatives' & 'Vs.' Campaigns",
              body: "Map switching objections and side-by-side criteria before building head-to-head comparison pages.",
            },
            {
              title: "Agency Commercial SEO Proposals",
              body: "Export a clean 4-stage buyer prompt CSV to show clients exactly how to convert AI search traffic into pipeline.",
            },
            {
              title: "New Product Launch Content Kits",
              body: "Ship all four funnel assets—problem guide, category fit, competitor comparison, and pricing FAQ—on launch week.",
            },
            {
              title: "Sales Enablement & Objection FAQs",
              body: "Turn Stage 4 review and warranty prompts into crisp objection-handling blocks shared by both SEO and sales teams.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Turn your 4 buyer prompts into published commercial pages fast",
          description:
            "Send your generated commercial prompts straight into AI Content Writer Studio to draft E-E-A-T comparison and solution pages, then verify schema and intent in On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer Studio",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Draft bottom-of-funnel comparison & solution pages synced to Brand DNA",
            "Validate Product/FAQ schema and commercial intent in On-Page Studio",
            "Track keyword opportunities and commercial clusters in Keyword Studio",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Commercial SEO, Intent & GEO Tools",
          items: [
            {
              slug: "ai-brand-visibility-prompt-generator",
              label: "AI Brand Visibility Prompt Matrix",
              why: "Test your brand's live Share of Voice across ChatGPT, Perplexity, Gemini, and AI Overviews.",
            },
            {
              slug: "search-intent-checker",
              label: "Search Intent Checker",
              why: "Confirm Informational, Commercial, and Transactional SERP signals before writing.",
            },
            {
              slug: "comparison-page-generator",
              label: "Comparison Page Generator",
              why: "Turn Stage 3 Competitor Versus prompts into structured 'X vs. Y' HTML tables.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Generate valid Product, SoftwareApplication, Offer, and FAQPage JSON-LD for Stage 4.",
            },
            {
              slug: "keyword-clustering-tool",
              label: "Keyword Clustering Tool",
              why: "Group related commercial modifiers cleanly so comparison and product pages never cannibalize.",
            },
            {
              slug: "seo-roi-calculator",
              label: "SEO ROI & Pipeline Calculator",
              why: "Forecast revenue impact from ranking and earning citations on bottom-of-funnel buyer queries.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "Commercial GEO & Product Visibility Prompt Vault",
              desc: "Prompts for auditing product H1s, crafting 50-word 'Best For' answer boxes, and winning AI shopping citations.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit this product page for [Product Name]: write a 50-word 'Best For' answer box, a 4-column comparison table vs [Competitors], and Product JSON-LD...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO & GEO Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Bottom-of-Funnel Comparison & Pricing Copy Prompts",
              desc: "Write objective 'X vs. Y' breakdowns, switching checklists, and high-trust buyer FAQs.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write 6 plain-language BOFU FAQ answers addressing pricing tiers, setup time, integrations, and migration risk for [Product]...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Case Study & Proof-Point Repurposing Prompts",
              desc: "Turn verified customer reviews and ROI benchmarks into commercial landing page proof and social carousels.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Synthesize these 5 verified customer reviews into a balanced 'Where [Product] Shines vs. When to Choose an Alternative' table...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Commercial SEO · 7 Min Read",
              title:
                "What to Do After Keyword Research: Prioritizing Bottom-of-Funnel Pages",
              summary:
                "How to sequence comparison pages, category hubs, and product schema for faster pipeline impact.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Conversion Strategy · 8 Min Read",
              title:
                "How to Track Commercial Rankings & Capture High-Intent AI Citations",
              summary:
                "Spot slipping commercial URLs and refresh their comparison tables, pricing clarity, and FAQs.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "GEO Toolkit · 6 Min Read",
              title:
                "Best Free Browser Commercial SEO, Schema & GEO Tools in 2026",
              summary:
                "Compare zero-signup studios for buyer prompt mapping, Share of Voice audits, and comparison matrices.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="AI Buyer Search & Commercial Prompt Generator FAQs"
        faqs={faqs}
      />
    </main>
  );
}
