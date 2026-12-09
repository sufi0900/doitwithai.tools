import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import KeywordCannibalizationClient from "@/features/keyword-cannibalization/KeywordCannibalizationClient";

const pageUrl = "https://doitwithai.tools/tools/keyword-cannibalization-finder";
const ogImage = "https://doitwithai.tools/ogimage.png";

export const metadata: Metadata = {
  title: "Free Keyword Cannibalization Finder for Search Console Data",
  description:
    "Upload a Query + Page CSV from Google Search Console to spot queries where multiple URLs compete, inspect impression splits, and pick the right consolidation fix in your browser.",
  keywords: [
    "keyword cannibalization checker",
    "keyword cannibalization tool",
    "find cannibalized keywords",
    "search console cannibalization",
    "duplicate keyword targeting",
    "seo content audit tool",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free Keyword Cannibalization Finder for Search Console Data",
    description:
      "Find queries where your own pages compete, see the leading URL and impression split, and choose the safest consolidation fix.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Keyword Cannibalization Finder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Keyword Cannibalization Finder for Search Console Data",
    description:
      "Turn a Google Search Console Query + Page CSV into a prioritized list of competing URLs.",
    images: [ogImage],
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
    question: "Which file do I need to use this keyword cannibalization finder?",
    answer:
      "Upload a combined Query + Page CSV (for example from Looker Studio, the Search Console API, or Search Analytics for Sheets) containing Query, Page, Clicks, Impressions, and Position columns. You can also upload individual page-filtered Query CSVs from Google Search Console and assign each page URL. Standard separate Queries.csv and Pages.csv totals cannot prove overlap because they do not pair queries to URLs.",
  },
  {
    question: "Is my Google Search Console data uploaded to a server?",
    answer:
      "No. Your CSV or ZIP file is parsed and analyzed entirely inside your browser tab. No query, URL, or traffic data is transmitted to external servers, and closing the tab clears the session.",
  },
  {
    question: "Does having two URLs rank for the same query always mean harmful cannibalization?",
    answer:
      "No. True keyword cannibalization requires both overlapping URLs and competing search intent that actively hurts performance (such as split clicks, oscillating rankings, or a weaker page outranking your conversion page). Branded queries, sitelinks, or two pages answering genuinely distinct intents (such as a product page and a comparison guide) are often healthy and should be left alone.",
  },
  {
    question: "What does \"split impressions\" mean in the report?",
    answer:
      "Split impressions count the impressions going to non-leading competing URLs on your site for the same query, where the leader is the URL earning the most clicks. A high split-impression total indicates that visibility and internal relevance signals are divided across multiple URLs instead of reinforcing one primary page.",
  },
  {
    question: "When should I use a 301 redirect vs. rel=\"canonical\" vs. content differentiation?",
    answer:
      "Merge and 301-redirect when two pages cover the exact same intent and only one URL should exist. Use rel=\"canonical\" when duplicate or parameterized URLs must stay live for users (such as filtered views or syndication) while consolidating ranking signals. Differentiate and update internal anchor text when each page serves a distinct audience or funnel stage. Avoid using robots.txt or noindex to fix cannibalization, as neither transfers link equity.",
  },
  {
    question: "Why isn't a query I expected showing up in the competing-pages table?",
    answer:
      "A URL is flagged as competing only when it meets your minimum impressions and minimum share thresholds and does not match your brand-term exclusions. Lower those thresholds or clear brand exclusions to inspect smaller or long-tail overlaps.",
  },
  {
    question: "How long does it take to see results after fixing keyword cannibalization?",
    answer:
      "After merging content, adding 301 redirects, and updating internal links to point directly to the canonical winner, Google typically recrawls and consolidates signals within 2 to 6 weeks. Re-export your Search Console Query + Page data after a month to verify that one URL now captures the majority of impressions and clicks.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools Keyword Cannibalization Finder",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Detect queries where two or more URLs on your domain split impressions and clicks",
        "Identify the leading URL, average position, impression share, and split impressions",
        "Normalize URL parameters, fragments, and trailing slashes automatically",
        "Exclude branded queries and filter by custom impression and share thresholds",
        "Surface recurring competing URL pairs across your site architecture",
        "Generate rule-based remediation guidance and export prioritized CSV reports",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "Keyword Cannibalization Finder", item: pageUrl },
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
      "@type": "HowTo",
      name: "How to find and fix keyword cannibalization using Google Search Console data",
      description:
        "Audit competing URLs in your Search Console Query + Page export and consolidate ranking signals in three steps.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Import your Search Console Query + Page CSV",
          text: "Drop a combined Query + Page CSV (or page-filtered exports) into the workspace. All parsing runs locally in your browser with automatic URL normalization.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Filter out brand noise and inspect split impressions",
          text: "Exclude branded terms, set minimum impression and share thresholds, and sort by split impressions to pinpoint non-branded queries where competing URLs dilute clicks.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Apply the right remediation and re-audit in 30 days",
          text: "Merge and 301-redirect true duplicates, differentiate distinct intents, align internal links toward the winning URL, and export the CSV action plan for tracking.",
        },
      ],
    },
  ],
};

export default function KeywordCannibalizationFinderPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="keyword-cannibalization-finder"
        title="Keyword Cannibalization & Competing Page Finder"
        description="Import a Google Search Console query-and-page export to spot search terms where multiple URLs on your domain split impressions and clicks—plus see which page leads."
        categoryLabel="Search Console SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <KeywordCannibalizationClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="keyword-cannibalization-finder"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Technical & Content SEO",
          heading: "What Is Keyword Cannibalization and When Does It Actually Hurt Rankings?",
          body: "Keyword cannibalization happens when multiple pages on your domain target the same non-branded search intent and split clicks, impressions, backlinks, and internal anchor signals—forcing search engines to oscillate between weaker URLs instead of ranking one authoritative page. Simply having two URLs appear for a query is not automatically harmful; it becomes an SEO problem when intent overlaps and performance stagnates.",
        }}
        workflow={{
          eyebrow: "3-Step Audit Workflow",
          heading: "How to Audit & Resolve Competing Pages in Minutes",
          intro:
            "Move from a raw Google Search Console export to a clean, URL-level consolidation plan without uploading sensitive site analytics to third-party servers.",
          steps: [
            {
              num: "1",
              title: "Upload Query + Page Data",
              body: "Drop a combined Query + Page CSV (from Looker Studio, Search Analytics for Sheets, or the GSC API) or load page-filtered exports. Tracking parameters and trailing slashes are normalized automatically.",
            },
            {
              num: "2",
              title: "Isolate Real Intent Conflicts",
              body: "Exclude branded terms and raise the minimum impressions and share sliders so low-volume noise disappears, leaving high-impact queries where two or more URLs genuinely split visibility.",
            },
            {
              num: "3",
              title: "Pick One Fix & Export CSV",
              body: "Inspect the leading page vs. challengers, check recurring competing URL pairs, and choose whether to merge + 301 redirect, set a canonical, differentiate intent, or clean up internal links.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for Real Search Console Audits",
          heading: "Why SEO Teams Use This Browser-Side Cannibalization Finder",
          intro:
            "Most spreadsheet pivot tables break on UTM parameters, mix branded queries with commercial terms, or miss site-wide URL pairs that compete across dozens of queries.",
          items: [
            {
              title: "100% Private Browser Processing",
              body: "Your Search Console CSV never leaves your browser tab—ideal for client audits, NDA-protected domains, and enterprise sites where uploading raw traffic exports is restricted.",
              accent: "blue",
            },
            {
              title: "Smart URL & Brand Normalization",
              body: "Automatically merges duplicate paths caused by query parameters, fragments, or trailing slashes and lets you filter out branded queries that naturally trigger sitelinks.",
              accent: "emerald",
            },
            {
              title: "Recurring Competing-Pair Detection",
              body: "Instead of fixing one keyword at a time, spot the exact two URLs fighting across 10, 20, or 50 related queries so a single structural merge recovers an entire topic cluster.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Remediation Decision Matrix",
          heading: "How to Choose the Right Keyword Cannibalization Fix",
          intro:
            "Never delete URLs blindly. Match the fix to whether the overlapping pages share identical intent, carry backlinks, or still need to remain accessible to visitors.",
          headers: [
            "Cannibalization Scenario",
            "Recommended Fix",
            "What Happens to Signals",
            "When to Avoid",
          ],
          rows: [
            [
              "Two blog posts answer the exact same query and intent",
              "Merge best sections into the winning URL + 301 redirect the weaker URL",
              "Consolidates backlinks, historical authority, and internal relevance into one URL",
              "Avoid if each page converts a distinct audience or ranks for separate high-value clusters",
            ],
            [
              "Parameterized, print, or filtered URLs compete with the main page",
              "Set a self-referencing canonical on the winner and rel=\"canonical\" on duplicates",
              "Keeps utility URLs live for users while signaling Google which URL to index",
              "Do not rely on canonicals alone when two pages have substantially different body content",
            ],
            [
              "A guide and a product/tool page rank for the same head term",
              "De-optimize & differentiate titles, H1s, and internal anchor text",
              "Clarifies informational vs. commercial intent so each URL owns its own funnel stage",
              "Avoid if both pages are thin and neither satisfies the SERP format on its own",
            ],
            [
              "Older post outranks a newer flagship hub",
              "Re-point internal links with exact descriptive anchors to the flagship hub",
              "Shifts internal PageRank and topical prominence without breaking legacy URLs",
              "Insufficient alone if the older post is an exact duplicate—merge and 301 instead",
            ],
            [
              "Low-value tag archives, internal search, or thank-you pages appear",
              "Apply meta robots noindex (never robots.txt disallow for already-indexed pages)",
              "Removes thin pages cleanly from the index without wasting crawl equity",
              "Never use noindex on pages with valuable backlinks—use a 301 redirect instead",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Cannibalization Playbook",
          heading: "Best Practices vs. Costly Consolidation Mistakes",
          practicesTitle: "What Works in Modern Search Audits",
          practices: [
            {
              title: "Audit at the Cluster Level, Not Just Single Keywords",
              body: "Always inspect the Competing URL Pairs view. Two URLs colliding across 15 related queries almost always signal overlapping topic architecture that needs a single pillar page.",
            },
            {
              title: "Pick the Winner Using Clicks, Conversions & Backlinks",
              body: "Do not automatically keep the newest URL. Compare 90-day clicks, referring domains, URL structure, and conversion rate before deciding which page survives a merge.",
            },
            {
              title: "Update Every Internal Link After Redirecting",
              body: "After deploying a 301 redirect, update navigation menus, body links, and hub pages to link directly to the canonical winner so bots and users never hit redirect chains.",
            },
            {
              title: "Verify Search Intent Against the Live SERP",
              body: "Check whether Google rewards a guide, comparison table, or interactive tool for the query before rewriting or merging two competing templates.",
            },
          ],
          mistakesTitle: "Common Mistakes That Tank Organic Traffic",
          mistakes: [
            "Deleting a competing page and returning a 404 instead of 301-redirecting its backlinks and bookmarks to the surviving URL.",
            "Using robots.txt disallow to hide a cannibalizing URL—blocked pages can remain indexed without letting Google see canonical or noindex tags.",
            "Treating branded queries or healthy dual-rankings (where you own positions #1 and #2) as cannibalization errors.",
            "Merging a high-converting commercial landing page into an informational blog post without preserving product CTAs and intent cues.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls",
          sourceLabel: "Google Search Central: Consolidate Duplicate URLs",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore AI SEO & Content Architecture Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Tool",
          heading: "Six High-Impact Cannibalization Audit Workflows",
          items: [
            {
              title: "Content Refresh & Pruning Sprints",
              body: "Identify overlapping posts published over multiple years before launching a quarterly content consolidation or pruning sprint.",
            },
            {
              title: "Post-Migration & Redesign Checks",
              body: "Spot legacy URLs, trailing-slash variants, or staging remnants still competing against newly launched templates in Search Console.",
            },
            {
              title: "SaaS Blog vs. Product Page Alignment",
              body: "Catch informational blog articles stealing commercial impressions from pricing, feature, or free-tool landing pages.",
            },
            {
              title: "E-Commerce Category vs. Product Audits",
              body: "Detect individual SKU pages or faceted filter URLs competing against core collection pages for high-volume head terms.",
            },
            {
              title: "Agency Client Pitch & Technical Audits",
              body: "Analyze client Search Console exports privately in the browser and export a ready-to-share CSV action list in minutes.",
            },
            {
              title: "Topical Authority & Pillar Maintenance",
              body: "Ensure every supporting spoke article reinforces its parent pillar page rather than competing for the exact same primary head keyword.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Keyword & On-Page Workbenches",
          headline: "Turn Cannibalization Audits into Clean Topic Clusters & Stronger Pages",
          description:
            "Once you identify competing URLs, open DoItWithAI Studio to cluster your overlapping keywords into one clear content map and optimize the winning page's on-page structure.",
          primaryHref: "/studio/keywords",
          primaryLabel: "Open Keyword Studio",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Audit Winning Page in On-Page Studio",
          highlights: [
            "Group overlapping queries into 1-URL-per-intent clusters",
            "Re-check winning page headings, entities & metadata",
            "Keep your full SEO audit and writer workflow in one place",
          ],
          quickLinks: [
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Pair This Audit With 6 Related Free SEO Tools",
          intro:
            "Use these complementary browser tools before and after fixing cannibalization to lock in clear search intent, clean clusters, and stronger canonical pages.",
          tools: [
            {
              slug: "keyword-clustering-tool",
              label: "Keyword Clustering Tool",
              why: "Group overlapping Search Console queries into strict one-page-per-intent clusters so future posts never collide.",
            },
            {
              slug: "search-intent-checker",
              label: "Search Intent Checker",
              why: "Confirm whether two competing URLs serve the same intent (merge) or genuinely different funnel stages (differentiate).",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Audit the surviving canonical URL after a merge to ensure its headings, structure, and topical signals outrank competitors.",
            },
            {
              slug: "meta-title-generator",
              label: "Meta Title Generator",
              why: "Rewrite differentiated pixel-safe title tags when keeping two pages live for distinct intents.",
            },
            {
              slug: "keyword-density-checker",
              label: "Keyword Density Checker",
              why: "Verify that de-optimized pages remove accidental over-repetition of the primary page's target phrase.",
            },
            {
              slug: "topical-map-generator",
              label: "Topical Map Generator",
              why: "Rebuild a clean hub-and-spoke site architecture that assigns every keyword cluster to one unambiguous URL.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Consolidation & Cluster Architecture",
          intro:
            "Copy proven prompts to merge overlapping articles cleanly, map non-overlapping topic clusters, and align every URL to a single search intent.",
          cards: [
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Topical Authority Prompts",
              desc: "Design hub-and-spoke architectures where every URL owns a distinct keyword cluster without internal competition.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Audit these two overlapping outlines, assign one canonical primary intent, and merge unique sections without losing key entities...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "SEARCH INTENT",
              title: "ChatGPT Prompts for Search Intent Mapping",
              desc: "Separate informational, commercial, and transactional queries so blog posts stop cannibalizing product or tool pages.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Classify each competing URL's dominant search intent and recommend whether to merge + 301 or differentiate H1s and CTAs...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Intent Prompts",
            },
            {
              badge: "ON-PAGE REWRITES",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Consolidate two competing drafts into one comprehensive, high-converting canonical guide with clean heading hierarchy.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Combine the strongest statistics, FAQs, and examples from Page A and Page B into a single unified H2/H3 structure...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Learn How to Prevent Cannibalization Across Your Site",
          intro:
            "Go deeper on post-research architecture, ranking diagnostics, and practical AI SEO workflows.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Mapping 1 Cluster Per URL",
              summary:
                "Build a repeatable workflow that turns raw keyword lists into non-overlapping briefs, internal link hubs, and clean publishing calendars.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings & Diagnose Volatility",
              summary:
                "Spot URL swapping and impression splits early in Google Search Console before cannibalization erodes page-one clicks.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Building a Complete Free AI SEO Stack for Content Audits",
              summary:
                "Connect keyword clustering, Search Console audits, and on-page optimization into one lightweight browser workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Keyword Cannibalization Finder FAQ"
        faqs={faqs}
      />
    </>
  );
}
