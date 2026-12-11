import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ComparisonPageGeneratorClient from "@/features/comparison-page-generator/ComparisonPageGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/comparison-page-generator";
const title =
  "Free 'X vs. Y' Comparison Page & Feature Matrix Builder | SEO Tool";
const description =
  "Build high-converting 'X vs. Y' comparison articles with a 50-word Featured Snippet verdict, side-by-side HTML/Markdown feature matrix, buyer bullets, and ItemList JSON-LD.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "AI SEO · Bottom-of-Funnel Comparison Pages",
  ctaText: "Build X vs. Y Matrix Free.",
  features: "50-Word Verdict Box,HTML & Markdown Tables,ItemList JSON-LD",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "comparison page generator",
    "x vs y comparison table builder",
    "saas comparison page seo",
    "competitor comparison matrix generator",
    "html markdown comparison table tool",
    "itemlist json-ld comparison schema",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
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
    question: "Why do 'X vs. Y' comparison pages convert so much better than top-of-funnel blogs?",
    answer:
      "Searchers typing '[Brand A] vs [Brand B]' or '[Competitor] alternatives' have already completed awareness research and are actively shortlisting which product to trial, purchase, or install—making comparison pages some of the highest-intent commercial assets in SEO.",
  },
  {
    question: "How do I get my comparison page cited in Google AI Overviews and ChatGPT?",
    answer:
      "AI Overviews now appear on the vast majority of 'X vs. Y' commercial searches. To earn citations, open with a balanced, contextual 50-word verdict ('Choose X if… / Choose Y if…'), place a concise structured HTML comparison table near the top with dated pricing, and honestly acknowledge where the alternative fits better.",
  },
  {
    question: "Should I publish separate pages for 'X vs. Y' and 'Y vs. X'?",
    answer:
      "No. Google treats 'X vs. Y' and 'Y vs. X' as the same query intent. Publish one authoritative comparison page targeting the higher-volume order as your primary slug and mention the reverse phrasing naturally in the intro or H2 to avoid self-cannibalization.",
  },
  {
    question: "Why does this builder export both semantic HTML tables and Markdown?",
    answer:
      "Search engines and AI parsers extract semantic HTML <table> rows cleanly for table snippets and AI Overviews, while full Markdown articles drop straight into Next.js MDX, Notion, Webflow, or GitHub documentation workflows.",
  },
  {
    question: "Should a SaaS brand declare itself the winner on every row?",
    answer:
      "No. One-sided sales sheets that give your own brand 10/10 on every criterion lose trust with both human buyers and LLM citation engines. Name the exact buyer slot where each tool wins—such as enterprise governance vs. solo speed or budget.",
  },
  {
    question: "How often should I update pricing and feature rows on comparison pages?",
    answer:
      "Audit and date-stamp your pricing and feature rows at least quarterly—and immediately whenever a competitor changes pricing tiers or launches a major feature. Stale prices erode conversion trust and trigger content decay.",
  },
  {
    question: "What structured data is included in the Schema tab?",
    answer:
      "The Schema tab outputs a combined ItemList and FAQPage JSON-LD graph declaring both compared entities alongside your buyer-decision FAQs, ready to validate in our Structured Data Validator.",
  },
  {
    question: "Can I edit individual matrix rows and the 50-word verdict before exporting?",
    answer:
      "Yes. You can customize the verdict copy, refine criteria rows inline, switch between live preview, full Markdown, and JSON-LD Schema tabs, and download a ready-to-publish .md file with zero login.",
  },
];

export default function ComparisonPageGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools 'X vs. Y' Comparison Page & Feature Matrix Builder",
        alternateName: [
          "Comparison Page Generator",
          "X vs Y Feature Matrix Builder",
          "SaaS Competitor Comparison SEO Tool",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Generate a balanced 50-word contextual verdict box above the fold for Google AI Overviews",
          "Build customizable side-by-side HTML and Markdown feature comparison matrices with criteria winners",
          "Produce 'Choose X if' and 'Choose Y if' buyer qualification bullets for high-intent prospects",
          "Export full Markdown articles (.md) and ItemList + FAQPage JSON-LD schema with zero signup",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to build a high-converting 'X vs. Y' SEO comparison page",
        description:
          "Create a balanced verdict, side-by-side feature table, buyer guide, and ItemList JSON-LD in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter Option A, Option B, pricing, and core strengths",
            text: "Supply your primary product and competitor names, target audience, pricing context, and key differentiators.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Generate and refine the 50-word verdict and criteria matrix",
            text: "Review each comparison row, verify dated pricing and honest trade-offs, and tailor the 'Choose A / Choose B' buyer bullets.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Export Markdown, HTML table, and ItemList JSON-LD",
            text: "Copy or download the full .md comparison article and embed the ItemList + FAQPage schema on your single canonical comparison URL.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Comparison Page Generator", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="comparison-page-generator"
        title="&ldquo;X vs. Y&rdquo; Comparison Page & Feature Matrix Builder"
        description="Build high-converting, citation-ready comparison pages with a 50-word Featured Snippet verdict box, side-by-side HTML and Markdown feature tables, &ldquo;Choose X if&rdquo; buyer guides, and ItemList JSON-LD schema."
        categoryLabel="Bottom-of-Funnel SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <ComparisonPageGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="comparison-page-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Bottom-of-Funnel Comparison SEO",
          heading: "How Do You Build an 'X vs. Y' Comparison Page That Ranks & Gets Cited?",
          body: "Open with a balanced 50-word contextual verdict ('Choose X for… / Choose Y for…'), place a concise semantic HTML comparison table with dated pricing directly below the fold, evaluate each criterion honestly rather than declaring a one-sided sweep, publish one canonical URL for 'X vs. Y' and 'Y vs. X', and pair buyer FAQs with ItemList JSON-LD.",
        }}
        workflow={{
          eyebrow: "3-Step Comparison Page Workflow",
          heading: "Go From Competitor Notes to a Publish-Ready 'X vs. Y' Page in Minutes",
          intro:
            "Structure commercial comparison pages for both human shortlisters and AI Overviews—without starting from a blank spreadsheet.",
          steps: [
            {
              num: "1",
              title: "Define Option A vs. Option B",
              body: "Enter both product names, target buyer personas, pricing context, and the real-world criteria buyers actually weigh.",
            },
            {
              num: "2",
              title: "Edit Verdict & Criteria Rows",
              body: "Generate a 50-word verdict and feature matrix, then refine each row inline so every price, limit, and trade-off is verified.",
            },
            {
              num: "3",
              title: "Export Markdown & JSON-LD",
              body: "Download the complete .md comparison draft and copy the ItemList + FAQPage schema ready for your CMS.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Engineered for Commercial AI Overviews",
          heading: "Why SaaS & Affiliate Teams Build Comparison Matrices Here",
          intro:
            "AI Overviews appear on the vast majority of 'X vs. Y' queries—pages structured with clear slots, dated prices, and honest trade-offs win the citation.",
          items: [
            {
              title: "Above-the-Fold 50-Word Verdict",
              body: "Answers 'Which should I choose?' immediately with a contextual recommendation that both skimmers and LLMs quote cleanly.",
              accent: "blue",
            },
            {
              title: "Criteria-Level Honesty & Buyer Slots",
              body: "Evaluates each capability row individually alongside 'Choose X if / Choose Y if' bullets so your page reads like a real benchmark.",
              accent: "emerald",
            },
            {
              title: "Dual Markdown, HTML & Schema Export",
              body: "Produces semantic tables, full Markdown articles, and ItemList + FAQPage JSON-LD in one consistent pass.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Commercial Comparison Formats Compared",
          heading: "'X vs. Y' vs. 'X Alternatives' vs. 'Best Category Tools' Pages",
          intro:
            "Match your comparison page architecture to the exact commercial query pattern your buyers are typing.",
          headers: [
            "Page Archetype",
            "Target Query Pattern",
            "Ideal Above-the-Fold Asset",
            "Primary Conversion Lever",
          ],
          rows: [
            [
              "1-on-1 Comparison ('X vs. Y')",
              "\"Tool A vs Tool B\" / \"Tool A or Tool B\"",
              "50-word contextual verdict + 5–8 row feature/price table",
              "Clear 'Choose A if / Choose B if' decision callout + trial CTA",
            ],
            [
              "Competitor Alternatives",
              "\"Best [Competitor] alternatives\"",
              "Shortlist table assigning a 'Best For' slot to each option",
              "Migration checklist & honest pricing/limit comparison",
            ],
            [
              "Category Roundup ('Best X')",
              "\"Best [category] software 2026\"",
              "Criteria-scored matrix with transparent testing methodology",
              "Segmented recommendations by team size & budget tier",
            ],
            [
              "Use-Case Switch Guide",
              "\"Switch from [Competitor] to [Brand]\"",
              "Side-by-side workflow & total-cost-of-ownership comparison",
              "Guided onboarding timeline & import proof",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Comparison SEO Playbook",
          heading: "High-Trust Comparison Habits vs. Credibility-Killing Mistakes",
          practicesTitle: "How to Make Your 'X vs. Y' Pages Win Shortlists",
          practices: [
            {
              title: "Assign a Clear 'Best For' Slot to Both Options",
              body: "AI answers and human buyers organize shortlists by slot ('best for startups', 'best for enterprise compliance'). Explicitly state where Competitor B wins too.",
            },
            {
              title: "Date-Stamp Every Price & Feature Claim",
              body: "Include 'Pricing verified [Month Year]' above your table and refresh quarterly so outdated tiers never embarrass your brand or trigger decay.",
            },
            {
              title: "Compare Outcomes, Not Just Checkmarks",
              body: "Replace vague 'Yes / No' cells with concrete facts—seat limits, export formats, setup time, or real workflow trade-offs.",
            },
            {
              title: "Use One Canonical URL Per Competitor Pair",
              body: "Target 'X vs. Y' and 'Y vs. X' on a single canonical page so you never split links or cannibalize your own rankings.",
            },
          ],
          mistakesTitle: "Comparison Page Mistakes to Avoid",
          mistakes: [
            "Publishing biased sales sheets that claim your product beats every competitor on every single row with zero caveats.",
            "Leaving outdated 2023/2024 competitor pricing live on your highest-converting commercial pages.",
            "Creating separate URLs for 'Brand A vs Brand B' and 'Brand B vs Brand A', causing immediate self-cannibalization.",
            "Hiding the feature table 1,200 words down under generic category definitions instead of surfacing the verdict and matrix immediately.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel:
            "Google Search Central: Creating Helpful, Reliable, People-First Content",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Commercial & AI SEO Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses This Comparison Page Builder",
          heading: "Six High-Converting Commercial SEO Workflows",
          items: [
            {
              title: "B2B SaaS Product Marketing Teams",
              body: "Ship transparent competitor battlecard pages that win high-intent trial signups and sales-assisted deals.",
            },
            {
              title: "Software Review & Affiliate Publishers",
              body: "Standardize clean verdict boxes, dated pricing tables, and buyer FAQs across dozens of head-to-head reviews.",
            },
            {
              title: "E-Commerce & Hardware Brands",
              body: "Compare flagship models, materials, warranties, and specs side-by-side to reduce pre-purchase hesitation.",
            },
            {
              title: "Agencies Building BOFU SEO Hubs",
              body: "Launch an entire '[Brand] vs. Top 10 Competitors' cluster with consistent structure and valid ItemList schema.",
            },
            {
              title: "Developer Tools & API Platforms",
              body: "Contrast latency, SDK ergonomics, pricing units, and self-hosting trade-offs with technical precision.",
            },
            {
              title: "Local & Service Agencies Explaining Tiers",
              body: "Help buyers compare retainer vs. project pricing or in-house vs. agency workflows with honest trade-offs.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & Keyword Studio",
          headline: "Scale Your Entire Bottom-of-Funnel Comparison Hub",
          description:
            "Discover every 'vs.' and 'alternatives' query in Keyword Studio, expand your matrix into a full long-form buyer guide in AI Content Writer, and verify on-page clarity in On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Uncover high-converting '[Competitor] vs.' and 'alternatives' keyword pairs",
            "Draft complete buyer guides with balanced verdicts and structured headings",
            "Audit on-page readability, internal links, and commercial intent alignment",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "Supercharge Your Comparison Pages With 6 Related Free Tools",
          intro:
            "Validate evidence claims, build source-backed FAQs, optimize snippets, and monitor commercial page freshness.",
          tools: [
            {
              slug: "content-evidence-review",
              label: "Content Evidence Review",
              why: "Verify every competitor pricing figure, benchmark, and superlative claim against primary sources before publish.",
            },
            {
              slug: "ai-faq-generator",
              label: "AI FAQ Generator",
              why: "Turn your comparison notes into source-backed buyer FAQs with matched quotes and FAQPage JSON-LD.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Tune your above-the-fold verdict and comparison table formatting for snippet and AI Overview extraction.",
            },
            {
              slug: "content-decay-refresh-analyzer",
              label: "Content Decay & Refresh Analyzer",
              why: "Spot commercial comparison pages losing clicks or slipping in GSC so you refresh prices and features fast.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Generate companion Product, SoftwareApplication, and BreadcrumbList JSON-LD blocks for your review hub.",
            },
            {
              slug: "search-intent-checker",
              label: "Search Intent Checker",
              why: "Confirm whether a query favors a 1-on-1 'vs.' matrix, an alternatives roundup, or a pricing breakdown.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for BOFU Comparisons & AI Citations",
          intro:
            "Use proven prompts to craft balanced verdicts, surface real buyer trade-offs, and keep comparison hubs fresh.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Commercial Citation Prompts",
              desc: "Structure 'best for' slots and concise comparison tables that ChatGPT and AI Overviews cite cleanly.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Write a balanced 50-word verdict comparing [Product A] vs [Product B] that assigns a clear 'best for' slot to each tool based on verified pricing...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & BOFU Conversion Copy Prompts",
              desc: "Turn raw feature differences into outcome-driven buyer sections and honest migration checklists.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Convert these 8 technical differences between [Tool A] and [Tool B] into plain-English buyer outcomes and 'Choose A if / Choose B if' bullets...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Alternatives Hub Prompts",
              desc: "Link your 'vs.' pages, alternatives roundups, and pricing guides without keyword cannibalization.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Design a non-cannibalizing internal linking architecture for our '[Brand] vs. Competitor' hub and category alternatives guide...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Bottom-of-Funnel SEO & Commercial Rankings",
          intro:
            "Explore actionable playbooks on commercial keyword execution, tracking SERP movement, and free SEO workflows.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: BOFU Comparison SEO",
              summary:
                "Turn high-intent comparison and alternatives keywords into pages that earn AI citations and real signups.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings on Commercial 'Vs.' Pages",
              summary:
                "Track position, CTR, and impression shifts across your highest-converting comparison URLs.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser BOFU & Content Optimization Toolkit",
              summary:
                "Build comparison matrices, audit evidence claims, generate FAQs, and track content decay free.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Comparison Page & Matrix Builder FAQs"
        faqs={faqs}
      />
    </>
  );
}
