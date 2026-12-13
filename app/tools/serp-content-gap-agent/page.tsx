import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import SerpContentGapAgentClient from "@/features/serp-content-gap-agent/SerpContentGapAgentClient";

const pageUrl = "https://doitwithai.tools/tools/serp-content-gap-agent";
const title =
  "Free Competitor SERP Content Gap & Outranker Agent | Auto-Draft Missing H2s";
const description =
  "Compare your article outline against top SERP competitors, pinpoint missing subtopics and Information Gain gaps, and generate editable H2/H3 Markdown sections and People Also Ask (PAA) answers.";
const ogImageUrl =
  "https://doitwithai.tools/api/og?title=Competitor+SERP+Content+Gap+%26+Outranker+Agent&category=Competitive+SEO+Agent&eyebrow=Free+Browser+Tool";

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
        alt: "Competitor SERP Content Gap and Outranker Agent",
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
    question: "What does the Competitor SERP Content Gap & Outranker Agent do?",
    answer:
      "Instead of stopping at a spreadsheet of missing keywords, this agent compares your current H2 outline against top-ranking SERP themes and drafts complete, editable H2/H3 Markdown sections, Information Gain proof angles, and People Also Ask (PAA) answers so you can close topical blind spots immediately.",
  },
  {
    question: "How does Information Gain help outrank higher-authority domains in 2026?",
    answer:
      "Covering what every Page-1 article already says is only the cost of entry. Once you close baseline topical gaps, search engines and AI answer systems reward pages that add net-new Information Gain—such as original benchmarks, edge-case troubleshooting, decision matrices, or practitioner workflows no competitor covered.",
  },
  {
    question:
      "What is the difference between a keyword gap and an entity-level SERP content gap?",
    answer:
      "A basic keyword diff only lists strings competitors rank for (often saturated queries). Entity-level content gap analysis overlays audience demand, SERP coverage, and your own outline to surface missing subtopics, thin SERP questions, and cross-cluster bridges that earn both rankings and AI citations.",
  },
  {
    question: "Can I import my existing blog post URL automatically?",
    answer:
      "Yes. Paste any published article URL into the top URL extractor bar to pull its current H2/H3 headings and focus topic directly into the gap comparison workspace.",
  },
  {
    question: "Can I edit the generated H2/H3 gap sections before exporting?",
    answer:
      "Yes. Every drafted gap section opens inside an interactive Markdown editor so you can inject your own numbers, product examples, and internal links before copying or downloading the full Markdown bundle.",
  },
  {
    question: "Where should I place the generated People Also Ask (PAA) answers on my page?",
    answer:
      "Place concise 40-to-60-word PAA answers either directly under matching H2/H3 subheadings or inside a structured FAQ section near the bottom of your article, paired with matching FAQPage JSON-LD schema.",
  },
  {
    question: "How often should I run a SERP content gap audit on core traffic pages?",
    answer:
      "Run a gap check every 90 days on your top 20 commercial and pillar URLs, or immediately whenever a Page-1 article slips to positions 8–20 (striking distance) or loses its AI Overview citation.",
  },
  {
    question: "Is this Competitor SERP Content Gap Agent free to use without signing up?",
    answer:
      "Yes. You can import URLs, pinpoint missing subtopics, edit drafted H2/H3 Markdown sections, and export PAA blocks in your browser for free with no account required.",
  },
];

export default function SerpContentGapAgentPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        name: "Competitor SERP Content Gap & Outranker Agent",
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
          { name: "SERP Content Gap Agent", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Find and Close Competitor SERP Content Gaps With Editable H2 Sections",
        description:
          "Import your current article URL or outline, uncover missing SERP subtopics and Information Gain opportunities, and export drop-in Markdown sections.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Extract your published URL or paste your H2 outline",
            text: "Use the top URL extractor bar to pull your live headings and focus keyword, or paste your current draft outline directly.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review Missing H2 Gaps and People Also Ask (PAA) tabs",
            text: "Run the agent to surface foundational competitor blind spots, Information Gain angles, and 40-to-60-word PAA answers tailored to your keyword.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Customize in the Markdown editor and ship your refresh",
            text: "Add one first-hand metric or real example to each drafted section, copy or download the Markdown bundle, and update your article.",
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
        slug="serp-content-gap-agent"
        title="Competitor SERP Content Gap & Outranker Agent"
        description="Find what top-ranking pages cover that your draft missed—and automatically write the exact H2/H3 sections, Information Gain proof blocks, and People Also Ask (PAA) answers needed to complete your article."
        categoryLabel="Competitive SEO Agent"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <SerpContentGapAgentClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="serp-content-gap-agent"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "AEO Quick Answer",
          heading: "What is a SERP Content Gap & Outranker Agent?",
          body: "A SERP Content Gap & Outranker Agent compares your article's heading structure against top-ranking competitor coverage and audience demand to isolate missing entities, unanswered People Also Ask questions, and Information Gain voids—then drafts editable, drop-in H2/H3 Markdown sections so you can upgrade Page-2 URLs into first-page authorities.",
        }}
        workflow={{
          eyebrow: "How It Works",
          heading: "Turn Page-2 drafts into complete, citation-worthy guides in 3 steps",
          intro:
            "Articles stall in positions 8–20 when they miss sub-questions searchers expect. Close baseline SERP coverage first, then layer in original Information Gain.",
          steps: [
            {
              num: "01",
              title: "Import Your Live URL or Outline",
              body: "Paste your published article URL into the top extractor bar to load its current H2/H3 tree and primary keyword automatically.",
            },
            {
              num: "02",
              title: "Inspect Gap Sections & PAA Answers",
              body: "Review the Gaps and PAA tabs to see which competitor subtopics, comparison angles, and long-tail questions your current page leaves unanswered.",
            },
            {
              num: "03",
              title: "Edit Markdown & Ship the Upgrade",
              body: "Customize each drafted H2/H3 block directly in the interactive Markdown editor with your own data, then copy or download the complete refresh pack.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why SEO Teams Outrank Faster Here",
          heading: "Move from passive gap lists to ready-to-publish H2/H3 upgrades",
          intro:
            "You cannot add Information Gain until you know what the SERP already says—and you cannot rank faster if gap audits stay trapped in spreadsheets.",
          items: [
            {
              title: "Topical Completeness + Information Gain",
              body: "Separates table-stakes competitor coverage from high-leverage Information Gain gaps where a single original framework or benchmark wins citations.",
              accent: "blue",
            },
            {
              title: "Editable Drop-In Markdown Sections",
              body: "Every missing subtopic is drafted as a clean H2/H3 Markdown block inside an inline editor so writers can refine examples before pasting into their CMS.",
              accent: "emerald",
            },
            {
              title: "Extractable People Also Ask (PAA) Blocks",
              body: "Generates concise 40-to-60-word Q&A answers formatted to capture Google PAA accordions, voice queries, and AI Overview snippets.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Three-Graph Gap Framework",
          heading: "The 3 Types of SERP Content Gaps & How to Win Each One",
          intro:
            "Modern gap analysis overlays audience demand, SERP coverage, and your site's existing content. Prioritize the gap category with the highest ranking and citation leverage.",
          headers: [
            "Gap Category",
            "What It Means",
            "Best Publishing Pattern",
            "Primary 2026 Payoff",
          ],
          rows: [
            [
              "Site-Only Gap",
              "Top-10 SERPs cover the subtopic, but your page omits it",
              "Add a crisp, structured H2/H3 section matching SERP depth",
              "Removes ranking blockers on Page-2 URLs",
            ],
            [
              "SERP + Site Gap (Unclaimed)",
              "Real audience demand exists, but top pages cover it thinly",
              "Publish the first coherent answer with data, tables, and steps",
              "Disproportionate AI Overview & LLM citation share",
            ],
            [
              "Information Gain Void",
              "All 10 competitors repeat identical generic advice",
              "Insert original test data, edge-case fixes, or a decision matrix",
              "Outranks higher-DR domains via differentiated value",
            ],
            [
              "Cross-Cluster Bridge Gap",
              "Two adjacent topics connect, but no page explains the link",
              "Add a bridge section + bidirectional internal links to hubs",
              "Captures multi-hop AI queries and strengthens topical authority",
            ],
          ],
        }}
        guidance={{
          eyebrow: "Competitive SEO Playbook",
          heading: "Best Practices & Common Content Gap Analysis Mistakes",
          practicesTitle: "High-Leverage Gap Closing Best Practices",
          practices: [
            {
              title: "Add net-new proof to every drafted gap section",
              body: "Use the generated H2/H3 Markdown as your structural scaffold, then insert one screenshot, benchmark figure, or real workflow nuance from your own team before publishing.",
            },
            {
              title: "Prioritize striking-distance URLs (positions 8–20) first",
              body: "Pages already indexing on Page 2 have proven domain relevance—closing 2–3 missing H2s and PAA questions typically lifts them faster than launching brand-new URLs.",
            },
            {
              title: "Match search intent before expanding word count",
              body: "Never bolt on 1,500 words of tangential fluff. Only add subtopics that directly serve the same buyer or searcher intent on that canonical URL.",
            },
            {
              title: "Re-submit updated URLs and monitor 28-day query expansion",
              body: "After shipping your gap sections, request indexing in Google Search Console and track new long-tail impressions appearing in the Performance report.",
            },
          ],
          mistakesTitle: "Content Gap Mistakes to Avoid",
          mistakes: [
            "Copying a competitor's exact heading order word-for-word without contributing any original Information Gain.",
            "Chasing saturated head terms where top-10 results already provide comprehensive coverage instead of targeting thin or unclaimed sub-questions.",
            "Creating a brand-new competing blog post for a subtopic that belongs as an H2 inside your existing pillar guide (causing keyword cannibalization).",
            "Publishing unedited AI filler paragraphs without verifying facts, dates, or internal link targets.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore 2026 Topical Authority & Information Gain Playbooks",
        }}
        useCases={{
          eyebrow: "Where This Shines",
          heading: "6 practical ways teams use the SERP Content Gap & Outranker Agent",
          items: [
            {
              title: "Page-2 Striking-Distance Refreshes",
              body: "Identify the exact 3 missing H2s holding a high-impression article at position 11 and ship them in one afternoon.",
            },
            {
              title: "Pre-Publish Competitive Brief Checks",
              body: "Run draft outlines through the agent before writers finish so new guides launch with zero obvious topical blind spots.",
            },
            {
              title: "AI Overview Citation Recovery",
              body: "Close thin SERP sub-questions with crisp 50-word PAA blocks to reclaim lost visibility in generative search answers.",
            },
            {
              title: "Decaying Pillar Article Overhauls",
              body: "Modernize 2024–2025 guides by adding 2026 comparison angles, updated subtopics, and fresh entity coverage.",
            },
            {
              title: "SaaS Comparison & Alternatives Pages",
              body: "Spot missing pricing, security, or migration questions that buyers ask on Reddit and PAA before converting.",
            },
            {
              title: "Agency Quarterly Content Audits",
              body: "Turn client gap findings into concrete, client-ready Markdown refresh drafts instead of abstract keyword sheets.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · WRITER & KEYWORDS",
          headline: "Turn competitor gap blueprints into full authority articles",
          description:
            "Move straight from SERP gap diagnostics into full-length E-E-A-T drafting, topical clustering, and live on-page scoring inside DoItWithAI Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open Studio Writer",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Studio Keywords",
          highlights: [
            "SERP-aware outline & section drafting",
            "Topical map & cluster planning",
            "Live on-page & AEO scoring",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "Studio Writer" },
            { href: "/studio/keywords", label: "Studio Keywords" },
            { href: "/studio/on-page", label: "Studio On-Page" },
            { href: "/tools", label: "All Free Tools" },
          ],
        }}
        relatedTools={{
          heading: "Related Content Gap, Information Gain & SERP Tools",
          tools: [
            {
              slug: "information-gain-auditor",
              label: "Information Gain Auditor",
              why: "Score how much original data and non-obvious insight your draft adds beyond consensus SERP copy.",
            },
            {
              slug: "semantic-entity-gap-analyzer",
              label: "Semantic Entity Gap Analyzer",
              why: "Extract missing topical entities and co-occurring concepts to deepen semantic coverage.",
            },
            {
              slug: "content-decay-refresh-analyzer",
              label: "Content Decay & Refresh Analyzer",
              why: "Prioritize which declining URLs deserve a SERP gap refresh first.",
            },
            {
              slug: "gsc-striking-distance-finder",
              label: "GSC Striking-Distance Finder",
              why: "Pull your exact Page-2 URLs (positions 8–20) ready for an outranker sprint.",
            },
            {
              slug: "seo-optimizer-ai-agent",
              label: "SEO & AEO Page Optimizer AI Agent",
              why: "Pair your new H2 gap sections with <580px metadata, a 50-word Power Answer, and @graph schema.",
            },
            {
              slug: "topical-map-generator",
              label: "Topical Map Generator",
              why: "Map whether a large gap belongs as an H2 inside your pillar or a dedicated spoke article.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "84 ON-PAGE SEO PROMPTS",
              title: "Information Gain & Competitor Outranker Prompts",
              desc: "Turn missing SERP subtopics into crisp H2/H3 sections packed with benchmarks, tables, and real examples.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Compare our current H2 outline against top-ranking coverage for [Keyword] and draft 3 high-Information-Gain H2 sections competitors missed...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "People Also Ask (PAA) & AI Citation Prompts",
              desc: "Write 40-to-60-word direct answers and cross-cluster bridge blocks built for Google AI Overviews.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Draft 5 concise 45-word People Also Ask answers for [Topic] with unambiguous definitions and zero introductory fluff...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Content Refresh Re-Promotion Prompt Pack",
              desc: "Share your newly expanded guide across LinkedIn, X, and newsletters to trigger fresh engagement and links.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Highlight the 3 new 2026 sections we added to [Guide Title] in a crisp LinkedIn post and subscriber update...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Competitive SEO · 8 Min Read",
              title: "What to Do After Keyword Research: Closing SERP Content Gaps",
              summary:
                "Use entity-level gap analysis and Information Gain to move Page-2 guides into Top-3 positions.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "AI SEO Stack · 6 Min Read",
              title: "Best Free Content Gap, Entity & Information Gain Tools in 2026",
              summary:
                "Compare zero-signup browser tools for competitor outline diffs, PAA extraction, and topical mapping.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
            {
              category: "Rank Tracking · 7 Min Read",
              title: "How to Measure Ranking & Impression Lift After Content Refreshes",
              summary:
                "Verify whether your newly added H2 sections and PAA answers expand query coverage in Search Console.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="SERP Content Gap & Outranker Agent FAQs"
        faqs={faqs}
      />
    </main>
  );
}
