import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import InternalLinkAnchorAuditorClient from "@/features/internal-link-anchor-auditor/InternalLinkAnchorAuditorClient";

const pageUrl =
  "https://doitwithai.tools/tools/internal-link-anchor-auditor";
const title =
  "Free Internal Link Anchor & Cannibalization Auditor | On-Page SEO Tool";
const description =
  "Audit internal links across up to 5 pages for anchor text cannibalization, generic 'click here' CTAs, accidental nofollow leaks, empty image anchors, and duplicate links.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "internal link anchor auditor",
    "anchor text cannibalization checker",
    "internal anchor text audit",
    "internal nofollow checker",
    "first link priority checker",
    "on-page internal link audit",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Internal Link Anchor & Cannibalization Auditor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://doitwithai.tools/ogimage.png"],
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
    question: "What is internal anchor text cannibalization?",
    answer:
      "Internal anchor cannibalization happens when you use the exact same descriptive keyword anchor (such as 'keyword clustering') to link to two or more different internal URLs, sending conflicting topical signals to Google about which page should rank for that term.",
  },
  {
    question: "How does this tool differ from the Internal Link Opportunity Finder?",
    answer:
      "The Internal Link Opportunity Finder recommends where to add new contextual internal links, while this Auditor inspects your existing internal links to catch cannibalized anchors, generic 'click here' phrases, internal nofollow leaks, empty image anchors, and duplicate destination links.",
  },
  {
    question: "What is the 'First-Link Priority' duplicate destination warning?",
    answer:
      "When a single page links to the same target URL multiple times in body copy, search engines primarily weight the anchor text of the first link encountered in HTML. Making that first anchor descriptive—and trimming redundant repeats—keeps your topical signal crisp.",
  },
  {
    question: "Why are internal rel='nofollow' links flagged as leaks?",
    answer:
      "Placing rel='nofollow' on links pointing to your own indexable pages interrupts internal PageRank flow and sends contradictory crawl hints. Use clean, standard <a href> links for internal navigation.",
  },
  {
    question: "Why should I exclude global navigation and footer links during an audit?",
    answer:
      "Header and footer menus repeat identical short labels across every page. Isolating editorial body links lets you inspect the contextual anchors that carry the strongest semantic relevance weight.",
  },
  {
    question: "How do linked images affect internal anchor text?",
    answer:
      "When an <img> is wrapped inside an <a> link with no visible text, search engines treat the image's alt attribute as the anchor text. An empty alt='' leaves crawlers and screen readers with zero anchor context.",
  },
];

export default function InternalLinkAnchorAuditorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Internal Link Anchor & Cannibalization Auditor",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Audit internal editorial links across up to 5 live URLs or pasted HTML",
          "Detect internal anchor text cannibalization pointing to conflicting destinations",
          "Flag generic 'click here' / 'read more' anchors and empty image alt links",
          "Spot accidental internal rel='nofollow' leaks and duplicate first-link conflicts",
          "Export actionable audit reports as CSV or DOCX",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to audit internal link anchor text and fix cannibalization in three steps",
        description:
          "Scan up to 5 live URLs or pasted HTML, filter editorial link issues, and export clean anchor rewrites.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter up to 5 live URLs or paste rendered HTML",
            text: "Add related hub and spoke URLs from the same domain (or paste article HTML) with editorial-zone isolation enabled.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Filter cannibalized, generic, nofollow, and empty anchors",
            text: "Review flagged conflicts where identical anchors point to different URLs, plus generic CTAs, nofollow leaks, and empty linked images.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Standardize anchors and export CSV / DOCX for your team",
            text: "Assign distinct descriptive anchor themes per target URL, remove internal nofollow attributes, and export the audit sheet.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Internal Link Anchor Auditor", item: pageUrl },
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
        slug="internal-link-anchor-auditor"
        title="Internal Link Anchor & Cannibalization Auditor"
        description="Inspect internal links across up to 5 pages to catch conflicting keyword anchors pointing to different URLs, generic &ldquo;click here&rdquo; links, internal nofollow leaks, and empty image anchors."
        categoryLabel="On-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <InternalLinkAnchorAuditorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="internal-link-anchor-auditor"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Internal Anchor Text SEO",
          heading: "Why Does Internal Anchor Text Hygiene Matter So Much for SEO?",
          body: "Unlike external backlinks, you have 100% control over your internal anchor text. Descriptive, natural anchors tell Google and readers exactly what each destination page covers—whereas cannibalized anchors (same keyword linking to two URLs), generic 'click here' links, and accidental internal nofollow tags dilute relevance and crawl equity.",
        }}
        workflow={{
          eyebrow: "3-Step Internal Anchor Audit Workflow",
          heading: "Eliminate Conflicting Anchors & Equity Leaks Across Your Cluster",
          intro:
            "Inspect up to 5 hub-and-spoke URLs at once, isolate editorial body links from boilerplate menus, and fix every conflicting anchor cleanly.",
          steps: [
            {
              num: "1",
              title: "Load Up to 5 URLs or Paste HTML",
              body: "Fetch live hub and spoke articles from your domain—or paste draft HTML directly—while keeping global nav/footer filtered out.",
            },
            {
              num: "2",
              title: "Spot Cannibalization & Link Leaks",
              body: "Filter instantly by Anchor Cannibalization, Generic CTAs ('click here'), Internal Nofollow Leaks, Duplicate Destinations, and Empty Image Anchors.",
            },
            {
              num: "3",
              title: "Export CSV / DOCX & Update Copy",
              body: "Download a clean remediation sheet with exact anchor rewrites so writers or developers can fix links in minutes.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Editorial-Zone Precision",
          heading: "Why SEO Teams Audit Internal Anchors Before Building More Links",
          intro:
            "Adding more internal links on top of cannibalized anchors creates noise. Clean existing anchor signals first so every link reinforces the right URL.",
          items: [
            {
              title: "Multi-Page Anchor Cannibalization Detector",
              body: "Compares up to 5 pages simultaneously to flag any exact keyword anchor pointing to two or more competing internal URLs.",
              accent: "blue",
            },
            {
              title: "Editorial Body vs. Nav/Footer Isolation",
              body: "Separates contextual in-article links from site-wide menus so your audit stays focused on high-impact editorial anchors.",
              accent: "emerald",
            },
            {
              title: "Nofollow, Empty Alt & First-Link Checks",
              body: "Catches hidden CMS rel='nofollow' bugs, missing alt attributes on linked icons/images, and redundant links to the same destination.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Internal Anchor Diagnostic Matrix",
          heading: "Five Internal Anchor Issues & How to Fix Each One (2026)",
          intro:
            "Prioritize cannibalization and nofollow leaks first, then upgrade generic CTAs into natural descriptive phrases.",
          headers: [
            "Issue Flagged",
            "What It Looks Like",
            "SEO & UX Impact",
            "Clean 2026 Fix",
          ],
          rows: [
            [
              "Anchor Cannibalization",
              "Linking 'schema generator' to both /tools/schema and /guides/schema",
              "Splits topical relevance between two competing URLs",
              "Reserve each primary anchor phrase for one canonical target URL",
            ],
            [
              "Generic / Empty Anchor",
              "'click here', 'read more', 'this post', or <img alt=''>",
              "Wastes topical signal and hurts screen-reader accessibility",
              "Replace with a concise 2–5 word phrase describing the destination",
            ],
            [
              "Internal Nofollow Leak",
              "<a href='/guides/seo' rel='nofollow'>",
              "Blocks clean internal PageRank flow to your own indexable pages",
              "Strip rel='nofollow' from all indexable internal links",
            ],
            [
              "Duplicate Destination (First-Link)",
              "Linking to /pricing three times in one post with different anchors",
              "Search engines weight the first anchor most heavily",
              "Make the first contextual link descriptive and trim redundant repeats",
            ],
            [
              "Over-Exact Robotic Anchors",
              "Repeating the exact same rigid keyword 10+ times verbatim",
              "Reads unnaturally to humans and weakens semantic breadth",
              "Mix natural partial-match and descriptive variations across pages",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Internal Anchor Playbook",
          heading: "Descriptive Anchor Best Practices vs. Common Linking Habits",
          practicesTitle: "How to Write High-Signal Internal Anchors",
          practices: [
            {
              title: "Map One Primary Anchor Theme per Target URL",
              body: "Before publishing a cluster, assign each pillar and spoke URL a clear topical identity so writers never point identical anchors at sibling pages.",
            },
            {
              title: "Use Natural 2–5 Word Descriptive Variations",
              body: "Blend your target phrase with natural variations (e.g., 'core web vitals thresholds', 'LCP and INP benchmarks') to build rich semantic context.",
            },
            {
              title: "Put Descriptive Anchors on the First Link to a Destination",
              body: "If a page references a tool or guide twice, make sure the very first body link carries the clearest, most descriptive anchor text.",
            },
            {
              title: "Always Set Meaningful Alt Text on Linked Images",
              body: "For clickable product cards, banners, or badges, write concise descriptive alt text because Google uses alt as the link's anchor.",
            },
          ],
          mistakesTitle: "Internal Anchor Mistakes to Avoid",
          mistakes: [
            "Using 'click here', 'learn more', or bare naked URLs inside editorial body paragraphs.",
            "Letting CMS 'auto-link' plugins inject identical exact-match keyword links into every paragraph without checking cannibalization.",
            "Leaving accidental rel='nofollow' on internal links copied from affiliate or external link templates.",
            "Linking entire 20-word sentences instead of tightening the clickable span to the core 2–5 word concept.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/crawling-indexing/links-crawlable",
          sourceLabel: "Google Search Central: Link Best Practices & Anchor Text",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore On-Page & Internal Linking Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Auditor",
          heading: "Six Practical Internal Anchor QA Workflows",
          items: [
            {
              title: "Fixing Competing Blog Posts in a Topic Cluster",
              body: "Audit 5 articles in the same hub to confirm every anchor for your target keyword points to the designated pillar URL.",
            },
            {
              title: "Pre-Publish Editorial Link Review",
              body: "Paste a finished article's HTML to catch generic 'here' links, missing image alts, or accidental nofollow attributes before publishing.",
            },
            {
              title: "Cleaning Up Legacy WordPress Auto-Link Plugins",
              body: "Identify over-repeated exact-match anchors and duplicate destination links injected by older SEO plugins.",
            },
            {
              title: "Accessibility & Screen-Reader Link Audits",
              body: "Replace vague 'read more' anchors and empty linked icons with descriptive text that benefits both users and crawlers.",
            },
            {
              title: "Post-Consolidation Redirect Link Cleanup",
              body: "Verify internal anchors across key spokes point cleanly to the surviving pillar URL with consistent wording.",
            },
            {
              title: "Agency Client Remediation Tickets",
              body: "Export a structured CSV or DOCX report showing exact source URLs, flagged anchors, and conflict targets.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Audit Full Page Signals & Rewrite Weak Anchors in Studio",
          description:
            "Open On-Page Studio to inspect internal links alongside headings, schema, and canonicals—or tighten editorial anchor phrasing inside the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Review internal link health alongside 8 on-page SEO pillars",
            "Rewrite generic CTAs into crisp contextual anchors naturally",
            "Keep topic clusters aligned without cannibalization",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Anchor Audits With 6 Related Free Internal & Link Tools",
          intro:
            "Discover new contextual placements, resolve query cannibalization, audit backlink anchors, and check outbound links.",
          tools: [
            {
              slug: "internal-link-opportunity-finder",
              label: "Internal Link Opportunity Finder",
              why: "Discover new natural in-sentence internal link placements across your sitemap once existing anchors are clean.",
            },
            {
              slug: "keyword-cannibalization-finder",
              label: "Keyword Cannibalization Finder",
              why: "Pair internal anchor conflict checks with SERP/query-level cannibalization analysis across your site.",
            },
            {
              slug: "anchor-text-analyzer",
              label: "Anchor Text Analyzer",
              why: "Audit external backlink anchor-text distributions (branded, exact, partial, generic) for off-page risk.",
            },
            {
              slug: "outbound-link-checker",
              label: "Outbound Link Checker",
              why: "Verify external citations and outbound links on the same pages aren't broken 404s or redirect chains.",
            },
            {
              slug: "topical-map-generator",
              label: "Topical Map Generator",
              why: "Define clear pillar-and-spoke roles so every URL owns a distinct keyword and anchor theme.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Inspect the entire page's headings, metadata, links, and schema in one unified report.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Internal Linking & Anchor Governance",
          intro:
            "Copy proven prompts to assign clean anchor maps per URL and rewrite robotic or generic links naturally.",
          cards: [
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Internal Link Map Prompts",
              desc: "Assign unique primary and secondary anchor variations to each pillar and spoke URL to prevent cannibalization.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Create an internal anchor-text governance table for these 10 cluster URLs so no two pages share the same exact-match anchor...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Editorial Editing Prompts",
              desc: "Rewrite generic 'click here' and 'read more' links into crisp, natural 2–5 word descriptive anchors.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Rewrite these 8 sentences to replace vague 'click here' links with natural descriptive anchors matching each destination URL...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Reinforce entity clarity across your site by pairing consistent internal anchors with clean H1s and schema.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Check whether our internal anchor phrasing across these 5 guides consistently reinforces our canonical entity and tool names...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Strengthen Topical Signals With Clean Internal Linking",
          intro:
            "Learn how unambiguous anchor text, hub-and-spoke architecture, and rank tracking compound organic visibility.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Mapping Clean Cluster Anchors",
              summary:
                "Connect pillar and spoke articles with descriptive internal anchors that eliminate cannibalization.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Spot Cannibalization Swaps",
              summary:
                "Catch URL-swapping in Search Console and trace it back to conflicting internal anchor signals.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser On-Page & Internal Link QA Toolkit",
              summary:
                "Pair anchor auditing, link opportunity discovery, and cannibalization checks in one free workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Internal Link Anchor & Cannibalization FAQ"
        faqs={faqs}
      />
    </>
  );
}
