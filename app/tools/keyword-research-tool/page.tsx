import React from "react";
import type { Metadata } from "next";
import Client from "@/features/keyword-research/Client";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";

const pageUrl = "https://doitwithai.tools/tools/keyword-research-tool";
const description =
  "Explore keyword ideas, long-tail questions, likely intent, and proposed page groups. Import keyword metrics, build a shortlist, and export your research.";

export const metadata: Metadata = {
  title: "Free Keyword Research Tool with AI Ideas",
  description,
  keywords: [
    "free keyword research tool",
    "ai keyword research tool",
    "long tail keyword generator",
    "keyword planning tool",
    "seo keyword ideas",
    "keyword intent and grouping",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Free Keyword Research Tool with AI Ideas",
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Keyword Research Tool with AI Ideas",
    description,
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
    question: "Does this tool provide live search volume?",
    answer:
      "No. Generated ideas do not include measured volume. Upload supported keyword metrics (CSV/TSV from Google Keyword Planner or similar exports) to display supplied figures or ranges without altering their meaning.",
  },
  {
    question: "Can I research keywords from a website?",
    answer:
      "Yes. Enter a public URL and the tool reviews selected text from up to three relevant pages to surface topic-aligned keyword leads, rather than crawling the entire website.",
  },
  {
    question: "Are the questions taken from People Also Ask?",
    answer:
      "No. Questions in this release are AI-generated research leads or supplied keywords—not scraped Google People Also Ask boxes. Validate high-priority questions against live SERPs and customer feedback.",
  },
  {
    question: "Is advertising competition the same as SEO difficulty?",
    answer:
      "No. Advertising competition from Google Ads exports measures paid auction bidding, not organic ranking difficulty. This tool keeps paid competition separate instead of converting it into an artificial SEO score.",
  },
  {
    question: "Which files can I import?",
    answer:
      "Use CSV or TSV files with English headers, up to 500 unique keywords and 100 KB. Keyword Planner-style numeric values and volume ranges are preserved cleanly.",
  },
  {
    question: "Does a missing volume mean zero searches?",
    answer:
      "No. Unavailable means no matching supplied value exists in your import. A supplied zero remains distinct from an empty cell.",
  },
  {
    question: "Does every keyword need a separate page?",
    answer:
      "No. Related queries with the same reader goal belong on one canonical page to prevent keyword cannibalization. Group related terms in the Keyword Clustering Tool before drafting.",
  },
  {
    question: "Can I save my research?",
    answer:
      "Shortlist keywords within this session, copy visible terms, or export your shortlist and supplied metrics before leaving the page.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools Keyword Research Tool",
      url: pageUrl,
      description,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "Generate topic-specific keyword ideas, long-tail questions, and likely search intent",
        "Extract keyword seeds directly from a public URL",
        "Import CSV/TSV historical keyword metrics (up to 500 unique keywords)",
        "Build a curated shortlist and export clean research data",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to Do Keyword Research and Build a Content Shortlist in 3 Steps",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Choose a specific seed topic or public URL",
          text: "Enter a product, service, niche topic, or public webpage URL and choose your target market and language.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Filter ideas by long-tail questions and intent",
          text: "Inspect related terms, conversational question leads, and inferred search intent, or upload CSV metrics to attach historical volume ranges.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Shortlist, cluster, and validate on live SERPs",
          text: "Save business-relevant phrases to your shortlist, export them to the Keyword Clustering Tool, and verify live search results before writing.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://doitwithai.tools",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Tools",
          item: "https://doitwithai.tools/tools",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Keyword Research Tool",
          item: pageUrl,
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
  ],
};

export default function KeywordResearchToolPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <ToolLandingHero
        slug="keyword-research-tool"
        title="Free AI Keyword Research & Planning Tool"
        description={description}
        categoryLabel="AI SEO Tools"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <Client />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="keyword-research-tool"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Keyword Research",
          heading: "How has SEO keyword research changed in 2026?",
          body: "In 2026, AI Overviews capture a large share of broad, high-volume definitions—shifting winning keyword research from volume-first to business-value and intent-first. Prioritize specific long-tail queries and natural questions that match buyer problems and AI query fan-out, validate them against Search Console and live SERPs, and group related terms onto one strong page.",
        }}
        workflow={{
          eyebrow: "3-Step Keyword Planning Workflow",
          heading: "How does the Free AI Keyword Research Tool work?",
          intro:
            "Turn a seed topic, URL, or raw CSV export into an intent-tagged shortlist ready for clustering and content briefs.",
          steps: [
            {
              num: "1",
              title: "Start from a topic, URL, or CSV",
              body: "Enter a specific product, service, or public URL—or upload a Keyword Planner CSV/TSV (up to 500 unique rows)—with your target market and language.",
            },
            {
              num: "2",
              title: "Filter questions & likely intent",
              body: "Separate broad ideas from high-intent long-tail phrases and natural questions that mirror how users search Google and AI assistants.",
            },
            {
              num: "3",
              title: "Shortlist & move to clustering",
              body: "Save the highest-value phrases, keep supplied volume ranges transparent, and export your shortlist into topic clusters before drafting pages.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Transparent, Signal-First Research",
          heading: "Built for real search intent—not inflated vanity numbers",
          intro:
            "Instead of fabricating fake search volumes or conflating ad bids with organic difficulty, this workspace keeps your research honest and actionable.",
          items: [
            {
              accent: "blue",
              title: "Long-tail & AI query fan-out focus",
              body: "Surfaces specific multi-word questions and problem statements that convert better than head terms and align with conversational AI search prompts.",
            },
            {
              accent: "orange",
              title: "Honest metric preservation",
              body: "When you import CSV metrics, volume ranges stay ranges, missing cells stay unavailable (never faked as zero), and paid competition stays separate from SEO difficulty.",
            },
            {
              accent: "emerald",
              title: "URL seed extraction & page grouping",
              body: "Analyze up to three public pages from a site to uncover topical angles and preview proposed page groups before committing to new URLs.",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Keyword Prioritization Matrix",
          heading: "How to evaluate keyword opportunities before writing",
          intro:
            "Use these four criteria to separate high-ROI keyword leads from low-click vanity terms.",
          headers: [
            "Keyword Type",
            "Typical 2026 SERP Behavior",
            "Business & AI Visibility Value",
            "Recommended Action",
          ],
          rows: [
            [
              "Broad Head Terms (1–2 words)",
              "Heavy AI Overviews, Wikipedia, high-authority domains",
              "Low direct click potential for newer sites",
              "Use as Pillar Hub themes rather than standalone quick-win targets.",
            ],
            [
              "Specific Long-Tail Queries",
              "Lower competition, clearer commercial or task intent",
              "High conversion rate & strong AI query fan-out match",
              "Prioritize for dedicated guides, landing pages, or tools.",
            ],
            [
              "Conversational Questions",
              "People Also Ask, AI Overviews, Perplexity citations",
              "Strong brand discovery & citation authority",
              "Answer directly in 50-word blocks and H2/FAQ sections.",
            ],
            [
              "GSC Striking-Distance (Pos. 11–30)",
              "Proven impressions already tied to your domain",
              "Fastest ROI with minimal new content creation",
              "Import CSV, cluster with existing URLs, and refresh on-page depth.",
            ],
          ],
        }}
        guidance={{
          eyebrow: "Keyword Research Playbook",
          heading: "2026 keyword research best practices vs. common traps",
          practicesTitle: "What produces sustainable organic growth",
          practices: [
            {
              title: "Combine tool ideas with first-party customer language",
              body: "Pair generated leads with Search Console queries, sales-call objections, support tickets, and Reddit/community threads.",
            },
            {
              title: "Check live SERPs before assigning URLs",
              body: "Inspect the top 10 results in your target market to see whether Google rewards guides, comparisons, or interactive tools.",
            },
            {
              title: "Filter by business relevance first",
              body: "Ask whether a keyword can drive qualified leads, product awareness, or AI citations—not just empty pageviews.",
            },
            {
              title: "Cluster before writing",
              body: "Group synonyms and closely related sub-questions onto one comprehensive page instead of publishing thin, competing posts.",
            },
          ],
          mistakesTitle: "Common keyword research mistakes to avoid",
          mistakes: [
            "Chasing high-volume head terms that are 100% absorbed by zero-click AI Overviews and mega-domains.",
            "Treating Google Ads 'Competition' as organic SEO difficulty—high ad competition often signals high commercial value, not impossible rankings.",
            "Creating separate URLs for slight phrasing variations ('free keyword tool' vs. 'keyword tool free'), causing internal cannibalization.",
            "Treating blank cells in a CSV export as zero demand instead of unmeasured long-tail opportunity.",
          ],
          sourceUrl:
            "https://developers.google.com/google-ads/api/docs/keyword-planning/generate-historical-metrics",
          sourceLabel: "Google Docs: Historical Keyword Metrics Reference",
          internalGuideHref: "/ai-seo/chatgpt-keyword-research",
          internalGuideLabel: "Read our ChatGPT Keyword Research Guide",
        }}
        useCases={{
          eyebrow: "Built for Practical SEO Planning",
          heading: "Who uses the Free AI Keyword Research Tool?",
          items: [
            {
              title: "SEO Strategists & Agencies",
              body: "Build clean, intent-tagged seed lists for client discovery and merge them with Google Keyword Planner CSV exports.",
            },
            {
              title: "Content Marketers & Bloggers",
              body: "Uncover specific long-tail questions and subtopics that fill topical authority gaps around core pillar guides.",
            },
            {
              title: "SaaS & Startup Founders",
              body: "Find bottom-of-funnel comparison, alternative, and workflow queries that attract ready-to-evaluate buyers.",
            },
            {
              title: "Ecommerce & Niche Store Owners",
              body: "Discover product-attribute modifiers, use-case queries, and buying-guide questions shoppers ask before checkout.",
            },
            {
              title: "YouTube & Multi-Channel Creators",
              body: "Extract natural how-to questions to plan video tutorials, blog companions, and newsletter topics from one research pass.",
            },
            {
              title: "Local Business Owners",
              body: "Pair core services with customer-problem phrases and market context to plan high-converting local service pages.",
            },
          ],
        }}
        studioPromo={{
          badge: "My DIY Studio · Keyword & Intent Workbench",
          headline:
            "Turn raw keyword lists into clustered topic maps and saved content roadmaps",
          description:
            "Stop managing disconnected spreadsheets. Connect your website once inside My DIY Studio's Keyword Studio to classify search intent, cluster terms into pillar-and-spoke maps, prevent cannibalization, and launch drafts directly.",
          primaryHref: "/studio/keywords",
          primaryLabel: "Launch Keyword Studio",
          secondaryHref: "/do-it-ai?tool=keyword-research-tool",
          secondaryLabel: "Open in Do It AI Workspace",
          highlights: [
            "Saved Keyword Sets",
            "Intent & Topic Clustering",
            "1-Click Draft Handoff",
          ],
          quickLinks: [
            {
              href: "/tools/keyword-clustering-tool",
              label: "Keyword Clustering Tool",
            },
            {
              href: "/tools/search-intent-checker",
              label: "Search Intent Checker",
            },
          ],
        }}
        relatedTools={{
          heading: "Related free AI tools for keyword strategy & content planning",
          items: [
            {
              slug: "keyword-clustering-tool",
              label: "AI Keyword Clustering Tool",
              why: "Group your keyword shortlist into single-page topic clusters by shared intent",
            },
            {
              slug: "search-intent-checker",
              label: "Keyword & Search Intent Checker",
              why: "Classify queries across Informational, Commercial, Transactional, and Navigational intent",
            },
            {
              slug: "topical-map-generator",
              label: "AI Topical Map Generator",
              why: "Turn seed topics into a complete pillar-and-spoke authority architecture",
            },
            {
              slug: "keyword-cannibalization-finder",
              label: "Keyword Cannibalization Finder",
              why: "Spot overlapping URLs competing for the same Search Console queries",
            },
            {
              slug: "seo-content-brief-generator",
              label: "SEO Content Brief Generator",
              why: "Convert your prioritized keyword group into a writer-ready page brief",
            },
            {
              slug: "target-audience-research-tool",
              label: "Target Audience Research Tool",
              why: "Map real reader pain points and buying triggers before choosing keywords",
            },
          ],
        }}
        promptCards={{
          heading:
            "Copy-paste AI prompt packs for keyword research, clustering & intent",
          items: [
            {
              badge: "100 KEYWORD RESEARCH PROMPTS",
              title: "100 Keyword Research Prompts for SEO & YouTube",
              desc: "Uncover long-tail modifiers, buyer-stage queries, competitor gaps, and conversational AI search questions.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "Act as an SEO Researcher. Generate 25 long-tail, high-intent queries for [Niche] grouped by beginner questions, comparisons, and ready-to-act tasks...",
              href: "/prompts/keyword-research-prompts",
              cta: "Open Keyword Prompt Pack",
            },
            {
              badge: "94 TOPIC CLUSTER PROMPTS",
              title:
                "Topic Clustering, Pillar Pages & Topical Authority Prompts",
              desc: "Organize raw keyword exports into non-cannibalizing pillar-and-spoke maps with natural internal linking plans.",
              image:
                "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Group these 40 keywords into distinct page-level clusters, assign 1 pillar and 6 spokes, and specify internal anchor text...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Topic Cluster Prompts",
            },
            {
              badge: "SEARCH INTENT PROMPT GUIDE",
              title: "ChatGPT Prompts for Search Intent & Page Format Mapping",
              desc: "Classify ambiguous queries and match every keyword to the exact page type and format Google rewards.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Classify each keyword by primary and secondary search intent, list the exact wording cues, and recommend the winning page format...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Search Intent Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial playbooks for keyword strategy & topical authority",
          items: [
            {
              category: "Keyword Strategy · 9 Min Read",
              title:
                "What to Do After Keyword Research: Clustering, Briefs & Execution",
              summary:
                "A step-by-step system for turning a raw spreadsheet of keywords into prioritized pillar pages and high-CTR articles.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
            },
            {
              category: "Rank Tracking · 7 Min Read",
              title:
                "How to Check Google Keyword Rankings & Find Striking-Distance Wins",
              summary:
                "Use Search Console position and impression filters to identify quick-win keywords you can lift to Page 1.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Read Ranking & SEO Guides",
            },
            {
              category: "AI Tool Reviews · 6 Min Read",
              title:
                "Best Free AI Keyword Research & Topical Mapping Tools in 2026",
              summary:
                "Compare browser-based keyword, intent, and clustering workflows that keep your research fast and transparent at $0.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
            },
          ],
        }}
        faqTitle="Keyword Research Tool FAQs"
        faqs={faqs}
      />
    </>
  );
}
