import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import KeywordClusteringClient from "@/features/keyword-clustering/KeywordClusteringClient";

const pageUrl = "https://doitwithai.tools/tools/keyword-clustering-tool";
const description =
  "Group your raw keyword list or CSV export into page-level topic clusters by shared search intent so you can plan stronger SEO pages without cannibalization.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI Keyword Clustering & Grouping Tool",
  category: "AI SEO · Content Planning",
  ctaText: "Group. Cluster. Plan.",
  features:
    "Search-Intent Clustering,Instant Word Grouping,CSV Import & Export",
})}`;

export const metadata: Metadata = {
  title: "Free AI Keyword Clustering Tool: Group Keywords by Intent",
  description,
  keywords: [
    "keyword clustering tool",
    "free keyword grouping tool",
    "ai keyword clustering",
    "group keywords by search intent",
    "prevent keyword cannibalization",
    "topic cluster planner",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Free AI Keyword Clustering Tool: Group Keywords by Intent",
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AI Keyword Clustering Tool: Group Keywords by Intent",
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
    question:
      "What is the difference between keyword grouping and keyword clustering?",
    answer:
      "Basic keyword grouping sorts phrases by shared root words or modifiers (such as grouping every phrase containing 'meta title'), whereas search-intent clustering groups phrases by whether they belong on the exact same webpage—separating 'how to write meta titles' (guide) from 'meta title generator' (interactive tool).",
  },
  {
    question: "Is this keyword grouping and clustering tool completely free?",
    answer:
      "Yes. Paste up to 80 keywords per batch or upload a CSV/TSV export, group them using either AI Search-Intent Clustering or the 0.1-second Instant Word Grouper, split or merge clusters, and export your content plan with no signup required.",
  },
  {
    question:
      "How do I decide whether a group of keywords belongs on one page or separate pages?",
    answer:
      "Apply the Single-Page Intent Test and check live SERP overlap: if two queries share the same reader task, expected page format, and 4–5+ overlapping URLs on Google Page 1, keep them in one cluster on a single canonical URL.",
  },
  {
    question:
      "Can I import a CSV export from Google Search Console, Ahrefs, or Semrush?",
    answer:
      "Yes. Upload any CSV or TSV file under 100 KB, pick the column containing your queries, and the workspace automatically deduplicates exact repeats while keeping every unique keyword accounted for.",
  },
  {
    question: "Can I split, merge, or move keywords after the tool groups them?",
    answer:
      "Yes. Select keyword checkboxes in the workspace to move terms into another cluster, split a broad group into two specialized page briefs, merge overlapping synonym groups, or undo recent edits in one click.",
  },
  {
    question:
      "How does grouping keywords into clusters stop keyword cannibalization?",
    answer:
      "Keyword cannibalization occurs when two or more pages target slight phrasing variations of the same reader need, splitting impressions, links, and authority. Consolidating those variations into one cluster with one assigned URL concentrates all ranking signals on a single authoritative page.",
  },
  {
    question: "What should I do after organizing my keyword clusters?",
    answer:
      "Map clusters to existing URLs first to avoid duplicates, verify borderline queries in the Search Intent Checker, and export your reviewed cluster brief into the SEO Content Brief Generator or Article Outline Generator.",
  },
];

export default function KeywordClusteringToolPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "AI Keyword Clustering & Grouping Tool",
        alternateName: [
          "Keyword Grouping Tool",
          "Keyword Grouper",
          "Free AI Keyword Clustering Tool",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "AI Search-Intent Clustering for page-level content planning",
          "0.1-second Instant Word & Stem Grouper for fast first-pass sorting",
          "CSV/TSV import with automatic deduplication",
          "Interactive split, merge, move, undo, and CSV/Markdown/JSON export",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Cluster Keywords by Search Intent in 3 Steps",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste a keyword list or import a CSV/TSV",
            text: "Paste 2–80 unique keywords or upload a CSV/TSV export from Search Console, Keyword Planner, Ahrefs, or Semrush.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Choose AI Search-Intent Clustering or Instant Word Grouping",
            text: "Run AI Search-Intent Clustering to group terms by single-page reader goal, or use Instant Word & Stem Grouping for rapid first-pass taxonomy.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Split, merge, map to URLs, and export",
            text: "Refine borderline groups, map clusters against existing pages to prevent cannibalization, and export clean CSV, Markdown, or JSON briefs.",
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
          { name: "Keyword Clustering Tool", item: pageUrl },
        ].map((s, i) => ({ "@type": "ListItem", position: i + 1, ...s })),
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
        slug="keyword-clustering-tool"
        title="Keyword Clustering Tool: Group Your Keywords by Search Intent"
        description="Paste a raw keyword list or upload a CSV to group related searches into single-page topic clusters—so you know when to write one comprehensive guide versus separate pages."
        categoryLabel="AI SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <KeywordClusteringClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="keyword-clustering-tool"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Keyword Clustering",
          heading: "What is keyword clustering and why does it matter in 2026?",
          body: "Keyword clustering groups related search queries that share the same search intent onto one canonical URL instead of publishing separate thin pages for every variation. In 2026, intent-based clustering prevents keyword cannibalization, strengthens pillar-and-spoke internal linking, and signals deep topical authority to both Google and AI answer engines.",
        }}
        workflow={{
          eyebrow: "3-Step Topic Clustering Workflow",
          heading: "How does the AI Keyword Clustering Tool work?",
          intro:
            "Turn an unsorted spreadsheet of keywords into a clean, cannibalization-free page roadmap in minutes.",
          steps: [
            {
              num: "1",
              title: "Paste keywords or upload CSV",
              body: "Paste up to 80 keywords or import a CSV/TSV column from Search Console, Keyword Planner, Ahrefs, or Semrush—exact duplicates are cleaned automatically.",
            },
            {
              num: "2",
              title: "Group by intent or word stems",
              body: "Run AI Search-Intent Clustering to group terms by single-page reader task, or use the 0.1-second Instant Word Grouper for rapid first-pass sorting.",
            },
            {
              num: "3",
              title: "Refine clusters & export briefs",
              body: "Split mixed groups, merge close synonyms, check against existing URLs, and export your finalized page map to CSV, Markdown, or JSON.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Single-Page Intent Precision",
          heading: "Organize by reader task—not just matching words",
          intro:
            "Two keywords can share every word except one modifier and still require completely different pages. This workspace lets you cluster fast and edit cleanly.",
          items: [
            {
              accent: "blue",
              title: "Dual-engine clustering modes",
              body: "Switch effortlessly between instant browser-based word/stem grouping and context-aware AI Search-Intent Clustering inside one workspace.",
            },
            {
              accent: "orange",
              title: "Interactive split, merge & undo",
              body: "Keep human SEO judgment in charge: move individual keywords across buckets, split broad themes into dedicated spokes, or merge synonym groups in one click.",
            },
            {
              accent: "emerald",
              title: "Pillar-and-spoke & AEO readiness",
              body: "Produces primary-keyword + secondary-subtopic groups that map directly to H2/H3 outlines, FAQ sections, and logical hub-and-spoke internal links.",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Clustering Method Comparison",
          heading: "Word grouping vs. AI intent clustering vs. live SERP overlap",
          intro:
            "Combine fast workspace clustering with quick SERP-overlap verification on high-priority money pages.",
          headers: [
            "Clustering Method",
            "How It Groups Terms",
            "Best Use Case",
            "Granularity Tip",
          ],
          rows: [
            [
              "Word & Stem Grouping",
              "Shared root words and lexical modifiers (0.1s)",
              "Fast first-pass cleanup on raw exports",
              "Watch for shared words with different intents (guide vs. tool).",
            ],
            [
              "AI Search-Intent Clustering",
              "Shared reader goal, funnel stage, and expected page format",
              "Building page-level briefs and preventing cannibalization",
              "Review borderline clusters and assign 1 primary keyword per URL.",
            ],
            [
              "Tight SERP-Overlap Check (4–5+ shared URLs)",
              "Verifies live Google Page 1 URL overlap manually",
              "Confirming whether 2 competitive terms belong on 1 page",
              "If fewer than 3 URLs overlap, publish separate focused pages.",
            ],
            [
              "Loose Topic Grouping (2–3 shared URLs)",
              "Maps closely related subtopics across sibling pages",
              "Designing pillar-and-spoke internal linking hubs",
              "Connect sibling clusters with descriptive, natural anchor text.",
            ],
          ],
        }}
        guidance={{
          eyebrow: "Topical Authority Playbook",
          heading: "Keyword clustering best practices vs. common mistakes",
          practicesTitle: "How top SEO teams turn clusters into rankings",
          practices: [
            {
              title: "Map clusters to existing URLs first",
              body: "Before creating a brand-new post, check Search Console to see if an existing page already earns impressions for that cluster.",
            },
            {
              title: "Use secondary keywords as H2s and FAQs",
              body: "Weave supporting cluster terms naturally into subheadings, comparison tables, and direct-answer blocks instead of stuffing the intro.",
            },
            {
              title: "Separate geography, device, or funnel shifts",
              body: "Cluster local service terms separately from national informational guides so page formats stay sharp.",
            },
            {
              title: "Link spokes back to your pillar hub",
              body: "Once sibling clusters are published, connect them bidirectionally so crawlers and LLMs see complete topical coverage.",
            },
          ],
          mistakesTitle: "Common clustering mistakes to avoid",
          mistakes: [
            "Grouping purely by word similarity—putting 'meta title examples' (guide) and 'meta title generator' (tool) on the same URL hurts both.",
            "Over-splitting tight synonyms into 5 thin 400-word posts that cannibalize each other's impressions.",
            "Exporting clusters without assigning one clear primary target keyword and canonical URL per group.",
            "Ignoring live SERP format shifts on ambiguous 2-word queries before writing.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: Creating Helpful Content",
          internalGuideHref: "/ai-seo/what-to-do-after-keyword-research",
          internalGuideLabel: "Read What to Do After Keyword Research",
        }}
        useCases={{
          eyebrow: "Built for Content Architecture",
          heading: "Who uses the Free AI Keyword Clustering Tool?",
          items: [
            {
              title: "SEO Strategists & Architects",
              body: "Convert messy 80-keyword exports into clean site architectures with zero cannibalization overlap.",
            },
            {
              title: "Content Managers & Editors",
              body: "Assign one clear primary keyword and supporting subtopic list to every writer brief.",
            },
            {
              title: "Niche & Media Publishers",
              body: "Group Search Console striking-distance queries to decide which belong inside existing guides vs. new articles.",
            },
            {
              title: "SaaS & B2B Growth Teams",
              body: "Separate educational top-of-funnel clusters from mid-funnel comparison and bottom-of-funnel product pages.",
            },
            {
              title: "Ecommerce SEO Teams",
              body: "Organize category, subcategory, and buying-guide modifiers into logical collection hierarchies.",
            },
            {
              title: "SEO Agencies & Freelancers",
              body: "Export structured CSV, Markdown, and JSON cluster plans ready for client content roadmaps.",
            },
          ],
        }}
        studioPromo={{
          badge: "My DIY Studio · Keyword & Topical Authority Workbench",
          headline:
            "Save topic clusters, map pillar pages & launch drafts in one studio",
          description:
            "Connect your domain inside My DIY Studio's Keyword Studio to store recurring keyword sets, organize pillar-and-spoke roadmaps grounded in your Brand DNA, and send any cluster directly into AI Content Writer Studio.",
          primaryHref: "/studio/keywords",
          primaryLabel: "Launch Keyword Studio",
          secondaryHref: "/do-it-ai?tool=keyword-clustering-tool",
          secondaryLabel: "Open in Do It AI Workspace",
          highlights: [
            "Pillar & Spoke Maps",
            "Saved Cluster Sets",
            "1-Click Content Briefs",
          ],
          quickLinks: [
            {
              href: "/tools/keyword-research-tool",
              label: "Free Keyword Research Tool",
            },
            {
              href: "/tools/search-intent-checker",
              label: "Search Intent Checker",
            },
          ],
        }}
        relatedTools={{
          heading: "Related free AI tools for clustering, intent & outlines",
          items: [
            {
              slug: "keyword-research-tool",
              label: "Free Keyword Research Tool",
              why: "Generate seed ideas, long-tail questions, and import CSV metrics first",
            },
            {
              slug: "search-intent-checker",
              label: "Keyword & Search Intent Checker",
              why: "Verify borderline queries before merging or splitting a cluster",
            },
            {
              slug: "keyword-cannibalization-finder",
              label: "Keyword Cannibalization Finder",
              why: "Detect existing URLs on your site competing for the same cluster",
            },
            {
              slug: "topical-map-generator",
              label: "AI Topical Map Generator",
              why: "Expand clusters into a full hub-and-spoke authority blueprint",
            },
            {
              slug: "seo-content-brief-generator",
              label: "SEO Content Brief Generator",
              why: "Turn a finalized keyword cluster into a structured editorial brief",
            },
            {
              slug: "article-outline-generator",
              label: "AI Article Outline Generator",
              why: "Convert primary and secondary cluster terms into an H1–H3 outline",
            },
          ],
        }}
        promptCards={{
          heading:
            "Copy-paste AI prompt packs for topic clusters, research & internal links",
          items: [
            {
              badge: "94 TOPIC CLUSTER PROMPTS",
              title:
                "Topic Clustering, Pillar Pages & Topical Authority Prompts",
              desc: "Build hub-and-spoke architectures, group GSC queries, and map internal anchor text across entire niches.",
              image:
                "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Group this raw keyword list into page-level clusters by search intent, returning Primary Keyword, Secondary Terms, Page Format, and URL Slug...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Topic Cluster Prompts",
            },
            {
              badge: "100 KEYWORD RESEARCH PROMPTS",
              title: "100 Keyword Research Prompts for SEO & YouTube",
              desc: "Expand seed topics into rich long-tail and question sets ready to paste directly into the clustering workspace.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "Generate 40 semantically related long-tail queries for [Core Pillar Topic] covering beginner setup, comparisons, and troubleshooting...",
              href: "/prompts/keyword-research-prompts",
              cta: "Open Keyword Prompt Pack",
            },
            {
              badge: "SEARCH INTENT PROMPT GUIDE",
              title: "ChatGPT Prompts for Search Intent & Page Format Mapping",
              desc: "Separate informational, commercial, and transactional queries cleanly before building your page briefs.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Separate these queries into (A) same-intent variations for one page and (B) distinct reader tasks that require separate URLs...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Search Intent Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial guides on topic clusters & site architecture",
          items: [
            {
              category: "Content Architecture · 9 Min Read",
              title:
                "What to Do After Keyword Research: From Raw Lists to Topic Clusters",
              summary:
                "See how intent-based clustering and pillar-and-spoke linking eliminate cannibalization and accelerate rankings.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
            },
            {
              category: "Search Console QA · 7 Min Read",
              title:
                "How to Check Google Keyword Rankings & Consolidate Competing Pages",
              summary:
                "Diagnose split impressions in Search Console and merge overlapping articles into one authoritative cluster hub.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Read Ranking & SEO Guides",
            },
            {
              category: "AI Tool Reviews · 6 Min Read",
              title:
                "Best Free AI Keyword Clustering & Content Planning Tools",
              summary:
                "Compare browser-native clustering and brief-building utilities that cut planning time without paid subscriptions.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
            },
          ],
        }}
        faqTitle="Keyword Clustering & Grouping FAQs"
        faqs={faqs}
      />
    </>
  );
}
