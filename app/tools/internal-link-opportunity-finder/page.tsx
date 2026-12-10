import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import InternalLinkingClient from "@/features/internal-linking/Client";

const pageUrl =
  "https://doitwithai.tools/tools/internal-link-opportunity-finder";
const description =
  "Find relevant contextual internal links for any article. Discover sitemap pages, review exact in-sentence anchor placements, inspect page coverage, and export suggestions as CSV.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Internal Link Opportunity Finder",
  category: "AI SEO · Content Writing",
  ctaText: "Discover. Match. Review.",
  features: "Sitemap Discovery,Exact Anchors,CSV Export",
})}`;

export const metadata: Metadata = {
  title: "Internal Link Opportunity Finder: Review Exact Placements",
  description,
  keywords: [
    "internal link opportunity finder",
    "internal linking tool",
    "contextual internal links generator",
    "sitemap internal link finder",
    "hub and spoke internal linking",
    "on-page internal link suggestions",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Internal Link Opportunity Finder",
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Internal Link Opportunity Finder",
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
    question: "How does the Internal Link Opportunity Finder discover candidate pages?",
    answer:
      "By default, it reads available sitemaps on your source URL's hostname (up to 4 sitemap files and 100 candidate URLs, analyzing up to 20 promising destinations). You can also supply your own custom destination URL list to target specific pillar pages or new posts.",
  },
  {
    question: "Can I use this tool without a sitemap or outside WordPress?",
    answer:
      "Yes. It works on any website with readable HTML (Next.js, Shopify, Webflow, Ghost, WordPress, or static sites), and you can paste your own destination URLs or draft article text directly without needing a CMS plugin or sitemap.",
  },
  {
    question: "Does the tool automatically inject links into my live website?",
    answer:
      "No. It shows the exact surrounding sentence and highlighted anchor text so an editor can verify reader usefulness first, edit inline if needed, copy clean HTML, or export the full suggestion table as CSV.",
  },
  {
    question: "Why are contextual in-body internal links stronger than sidebar or footer links?",
    answer:
      "Contextual links embedded inside relevant editorial paragraphs carry surrounding semantic context and higher reader click-through intent, sending much stronger topical relevance and authority signals than repetitive site-wide footer or sidebar menus.",
  },
  {
    question: "Why might a destination URL be skipped during analysis?",
    answer:
      "Pages blocked by robots.txt, marked noindex, returning non-200 status codes, exceeding fetch limits, or lacking readable main-body paragraphs are excluded automatically—and every analyzed vs. skipped URL is disclosed transparently in the coverage panel.",
  },
  {
    question: "Does this tool detect site-wide orphan pages automatically?",
    answer:
      "No. Auditing one source article against a bounded destination sample cannot prove site-wide orphan status. Use your sitemap or Search Console inventory to list under-linked new pages, paste them as target destinations here, and find natural places to link to them.",
  },
];

export default function InternalLinkOpportunityFinderPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Internal Link Opportunity Finder",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Discover candidate internal destinations automatically via sitemap or custom URL list",
          "Extract exact in-sentence anchor text placements with surrounding passage preview",
          "Combine AI semantic review with transparent text-match labeling",
          "Full coverage panel disclosing analyzed vs. skipped URLs",
          "Inline anchor/URL editing, copyable HTML links, and CSV export",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to find and apply contextual internal link opportunities in three steps",
        description:
          "Scan your source article against sitemap or target URLs, inspect exact in-sentence anchor placements, and export clean HTML or CSV.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your source article URL (or paste draft text)",
            text: "Provide the live URL of the article you want to enrich—or paste draft text—and optionally supply a custom sitemap or priority destination list.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review exact passages, proposed anchors, and coverage",
            text: "Inspect each suggested anchor in its original sentence to confirm the destination genuinely answers the reader's next question.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy HTML links or export CSV and publish in your CMS",
            text: "Refine any anchor inline, copy ready-to-paste <a href> HTML or download the CSV sheet, and apply approved placements in your editor.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Internal Link Opportunity Finder", item: pageUrl },
        ].map((s, i) => ({ "@type": "ListItem", position: i + 1, ...s })),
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
        slug="internal-link-opportunity-finder"
        title="Internal Link Opportunity & Contextual Anchor Finder"
        description="Scan your article URL or draft alongside your sitemap to discover natural in-sentence anchor text opportunities that connect related pages for readers and crawlers."
        categoryLabel="On-Page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <InternalLinkingClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="internal-link-opportunity-finder"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Contextual Internal Linking",
          heading: "How Do Contextual Internal Links Boost Crawlability & Rankings?",
          body: "Contextual in-body links connect related pages right where a reader needs the next explanation, passing PageRank from high-authority hubs to newer or underperforming spokes and keeping key URLs within three clicks of the homepage. Always prioritize reader usefulness, crawlable <a href> HTML, and descriptive 2–5 word anchors over arbitrary link quotas.",
        }}
        workflow={{
          eyebrow: "3-Step Contextual Link Discovery",
          heading: "Find Natural In-Sentence Internal Links Without Guessing",
          intro:
            "Every suggestion shows the exact source passage, highlighted anchor text, and transparent coverage counts so editors stay 100% in control.",
          steps: [
            {
              num: "1",
              title: "Load Source Article & Candidate URLs",
              body: "Enter a public article URL (or paste draft text) and let the tool discover sitemap pages—or paste a targeted list of priority destination URLs.",
            },
            {
              num: "2",
              title: "Inspect Exact Passages & Anchors",
              body: "Read each proposed anchor inside its real sentence to confirm the destination genuinely delivers what the anchor promises.",
            },
            {
              num: "3",
              title: "Edit Inline, Copy HTML & Export CSV",
              body: "Tweak phrasing if needed, copy ready-to-paste <a href> markup, or export your approved placement table as CSV before leaving.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Passage-Level Transparency",
          heading: "Why Content Teams & SEOs Use This Internal Link Finder",
          intro:
            "No blind auto-injecting plugins and no black-box scores—just verifiable in-sentence placements paired with clear scan coverage.",
          items: [
            {
              title: "Exact In-Sentence Passage Previews",
              body: "Highlights the exact words to link inside your real paragraph so you never shoehorn awkward keywords into existing copy.",
              accent: "blue",
            },
            {
              title: "Sitemap Discovery + Custom Target Lists",
              body: "Auto-discovers up to 100 candidate URLs from sitemaps or lets you force-check specific new posts and pillar hubs.",
              accent: "emerald",
            },
            {
              title: "Transparent Coverage & CSV Export",
              body: "Shows every analyzed vs. skipped URL (noindex, robots-blocked, unreachable) and exports clean CSV sheets for editorial sprints.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Internal Link Placement Hierarchy",
          heading: "Comparing Internal Link Types by SEO & Reader Impact (2026)",
          intro:
            "Focus your editorial time on contextual body links and hub-and-spoke clusters rather than bloated menus.",
          headers: [
            "Internal Link Type",
            "SEO & Topical Weight",
            "Primary Role",
            "2026 Best Practice",
          ],
          rows: [
            [
              "Contextual In-Body Links",
              "Highest (surrounding semantic context)",
              "Connects related concepts and passes equity to target pages",
              "Use natural 2–5 word descriptive anchors where readers want deeper detail",
            ],
            [
              "Hub & Spoke Cluster Links",
              "Very High (reinforces topical authority)",
              "Links pillar guides to all supporting spokes and back up",
              "Update 3–5 older related posts every time a new spoke publishes",
            ],
            [
              "Breadcrumb Navigation",
              "Moderate (structural hierarchy)",
              "Clarifies site taxonomy and keeps click depth shallow (≤ 3 clicks)",
              "Pair visible breadcrumbs with valid BreadcrumbList JSON-LD",
            ],
            [
              "Related Posts / Tool Grids",
              "Moderate (discovery & engagement)",
              "Prevents dead-end pages and rescues potential orphans",
              "Curate tightly by topic rather than showing random recent posts",
            ],
            [
              "Footer / Sidebar Link Lists",
              "Lowest (boilerplate repetition)",
              "Core utility navigation (About, Pricing, Docs, Legal)",
              "Keep minimal (10–15 links)—avoid keyword-stuffed footer link spam",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Internal Linking Playbook",
          heading: "High-Impact Linking Strategies vs. Common Mistakes",
          practicesTitle: "Internal Linking Habits That Compound Traffic",
          practices: [
            {
              title: "Link From High-Authority Pages to New or Striking-Distance URLs",
              body: "Pull your top-traffic posts from Search Console and add 2–3 natural contextual links pointing to newer or position #5–#15 guides.",
            },
            {
              title: "Update 3–5 Older Posts Every Time You Publish Something New",
              body: "Never let a new article launch as an orphan—immediately paste its URL into this finder's target list against older related guides.",
            },
            {
              title: "Keep Every Important Page Within 3 Clicks of the Homepage",
              body: "Shallow click depth improves crawl frequency for both Googlebot and AI search retrieval systems.",
            },
            {
              title: "Verify Reader Utility Before Accepting Any Suggestion",
              body: "A shared keyword doesn't always justify a link—only add links where the destination answers a real follow-up question.",
            },
          ],
          mistakesTitle: "Internal Linking Mistakes to Avoid",
          mistakes: [
            "Stuffing 50+ redundant links into a short post or linking the same repeated keyword on every occurrence.",
            "Pointing internal links at 301-redirected or 404 URLs instead of final canonical HTTP 200 destinations.",
            "Relying exclusively on site-wide header/footer menus while leaving editorial body copy link-free.",
            "Publishing new cluster articles without linking back up to the main pillar hub or out to sibling spokes.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/crawling-indexing/links-crawlable",
          sourceLabel: "Google Search Central: Make Your Links Crawlable",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Topic Cluster & Internal Linking Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Opportunity Finder",
          heading: "Six Practical Internal Linking Workflows",
          items: [
            {
              title: "Rescuing Newly Published Posts From Orphan Status",
              body: "Run existing high-authority guides against your new URLs to build 3–5 contextual inbound links on launch day.",
            },
            {
              title: "Boosting Striking-Distance Pages (Positions #4–#15)",
              body: "Pass fresh contextual equity from top-performing pillars directly to pages sitting just outside the top 3.",
            },
            {
              title: "Hub-and-Spoke Topic Cluster Wiring",
              body: "Ensure every spoke links cleanly back to its pillar guide and across to complementary sibling articles.",
            },
            {
              title: "Pre-Publish Draft Link Enrichment",
              body: "Paste a finished draft before publishing to weave in natural internal links while editing.",
            },
            {
              title: "E-Commerce Buying Guide to Product Links",
              body: "Connect informational comparison guides directly to commercial category and product pages with clean anchors.",
            },
            {
              title: "Agency Content Refresh Sprints",
              body: "Export CSV placement sheets so editors can execute 20+ contextual link updates cleanly across client blogs.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Draft Connected Clusters & Audit Full Link Health in Studio",
          description:
            "Open the AI Content Writer to weave contextual internal links directly into new drafts—or inspect existing links, canonicals, and headings together in On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Plan and draft pillar-and-spoke clusters with built-in links",
            "Audit rendered internal links, headings, and canonicals together",
            "Keep editorial production and technical link equity unified",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Internal Linking Stack With 6 Related Free Tools",
          intro:
            "Audit existing anchors for cannibalization, map topic clusters, validate sitemaps, and verify outbound links.",
          tools: [
            {
              slug: "internal-link-anchor-auditor",
              label: "Internal Link Anchor Auditor",
              why: "Audit existing internal links for anchor cannibalization, generic CTAs, and accidental nofollow leaks.",
            },
            {
              slug: "topical-map-generator",
              label: "Topical Map Generator",
              why: "Design clear hub-and-spoke content clusters so every internal link strengthens topical authority.",
            },
            {
              slug: "keyword-clustering-tool",
              label: "Keyword Clustering Tool",
              why: "Group search queries by shared intent so each internal destination targets a distinct page topic.",
            },
            {
              slug: "sitemap-xml-generator",
              label: "Sitemap.xml Generator & Validator",
              why: "Keep your XML sitemap clean and canonical so discovery tools only suggest indexable HTTP 200 targets.",
            },
            {
              slug: "outbound-link-checker",
              label: "Outbound Link Checker",
              why: "Check external links on your pillar articles to remove dead 404s alongside adding fresh internal links.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Run a complete 8-pillar HTML audit verifying internal link counts, headings, and structured data.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Hub-and-Spoke Internal Linking",
          intro:
            "Copy structured prompts to plan bidirectional cluster links and write natural transition sentences around target URLs.",
          cards: [
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Hub-and-Spoke Prompts",
              desc: "Design a bidirectional linking matrix connecting pillar hubs, supporting guides, and free tool pages.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Map a hub-and-spoke internal linking plan connecting this pillar guide to 8 supporting articles with unique descriptive anchors...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Refresh Prompts",
              desc: "Weave new contextual internal links into older high-traffic articles without disrupting reading flow.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Add 2 natural bridge sentences into this existing section so we can link contextually to [New Guide URL] with a 3–5 word anchor...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "SEARCH INTENT",
              title: "ChatGPT Prompts for Next-Step Reader Intent",
              desc: "Predict the exact follow-up question readers have in each section so every internal link earns real clicks.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "For each H2 section in this guide on [Topic], identify the reader's logical next question and which internal page should answer it...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Intent Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build Compounding Site Authority Through Internal Links",
          intro:
            "Learn how contextual linking, striking-distance refreshes, and rank tracking accelerate organic growth.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Connecting Content Clusters",
              summary:
                "Turn isolated blog posts into a cohesive topic network with high-intent contextual internal links.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings After Internal Link Updates",
              summary:
                "Measure impression and position gains on newly linked spoke pages over 2–6 weeks in Search Console.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser On-Page & Internal Linking Workflow",
              summary:
                "Combine opportunity discovery, anchor auditing, and topical mapping in one free browser stack.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Internal Link Opportunity Finder FAQ"
        faqs={faqs}
      />
    </>
  );
}
