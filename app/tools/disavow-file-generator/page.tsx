import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import DisavowFileGeneratorClient from "@/features/disavow-file-generator/DisavowFileGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/disavow-file-generator";
const title =
  "Free Google Disavow File Generator & Validator | Build disavow.txt";
const description =
  "Convert toxic backlink URLs or audit CSVs into a Google Search Console compliant disavow.txt file. Normalize domain: rules, merge existing files, and prevent self-disavows.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "google disavow file generator",
    "disavow.txt generator",
    "disavow file validator",
    "google search console disavow format",
    "domain disavow syntax checker",
    "merge disavow.txt files",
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
        alt: "Do It With AI Tools Google Disavow File Generator and Validator",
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
    question: "What format does Google Search Console require for a disavow.txt file?",
    answer:
      "Google Search Console requires a UTF-8 or 7-bit ASCII .txt file with one URL or domain rule per line, up to 100,000 lines (including blank and comment lines), 2 MB maximum file size, and 2,048 characters max per URL. Domain rules must use 'domain:example.com' with no protocol, www, or path; comments start with '#'.",
  },
  {
    question: "When should I—and should I NOT—use Google's Disavow Tool in 2026?",
    answer:
      "Google advises using the disavow tool only if you have a considerable number of spammy, artificial, or paid links pointing to your site AND those links have caused (or are likely to cause) a manual action. Most sites with ordinary scraper or low-DA spam links do not need to disavow because Google ignores routine web spam automatically.",
  },
  {
    question: "Why can't I upload a disavow file to a Search Console Domain property?",
    answer:
      "Google's Disavow Links tool only supports URL-prefix properties (such as https://example.com/), not Domain properties. If you use a Domain property, verify a matching URL-prefix property first before uploading disavow.txt.",
  },
  {
    question: "Does uploading a new disavow.txt overwrite my previous list in Search Console?",
    answer:
      "Yes. Every upload completely replaces your previous disavow list for that property. Use this tool's 'Validate & Merge Existing disavow.txt' mode to combine your current Search Console list with new entries before downloading.",
  },
  {
    question: "Should I disavow at the domain: level or single URL level?",
    answer:
      "Use 'domain:example.com' for link farms, PBNs, and scraper sites so future pages on that domain are covered automatically. Use exact single-URL rules only when an abusive link sits on a reputable multi-user platform like Medium, GitHub, LinkedIn, or Wikipedia.",
  },
  {
    question: "How do the Self-Disavow Guard and multi-tenant subdomain rules work?",
    answer:
      "Enter your own domain in the Protected Domain field to block accidental self-disavowal from messy exports. When collapsing subdomains, the parser preserves specific tenant subdomains on shared hosts (such as spamblog.blogspot.com) so you never disavow the entire platform.",
  },
  {
    question: "How long does Google take to process a disavow.txt upload?",
    answer:
      "Google notes it can take a few weeks for Search Console to incorporate a new disavow list as crawlers revisit and reprocess the affected pages. Disavowed links also continue appearing in the Search Console Links report.",
  },
  {
    question: "Are my pasted backlink URLs uploaded to a server?",
    answer:
      "No. All parsing, syntax normalization, deduplication, merging, and UTF-8 .txt/CSV/DOCX generation run 100% locally in your browser.",
  },
];

export default function DisavowFileGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Google Disavow File Generator & Validator",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Normalize messy URLs and CSV exports into strict Google Search Console disavow.txt syntax",
          "Validate and merge an existing disavow.txt file with new entries safely",
          "Enforce Self-Disavow Guard and protect major authority platforms from domain-wide disavows",
          "Preserve multi-tenant subdomains (blogspot.com, wordpress.com) during domain collapsing",
          "Export UTF-8 disavow.txt alongside auditable CSV and Microsoft Word (.docx) logs",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to generate, merge, and validate a Google disavow.txt file in three steps",
        description:
          "Import confirmed toxic URLs, merge any existing Search Console disavow file, verify syntax with Self-Disavow Guard, and download UTF-8 disavow.txt.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Set your protected domain and paste toxic URLs or existing disavow.txt",
            text: "Enter your own domain to prevent self-disavowal, paste confirmed spam URLs or CSV rows, and optionally load your existing disavow.txt to merge.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review normalized domain: vs. single-URL rules and guard warnings",
            text: "Inspect every rule to confirm protocols/paths are stripped from domain: entries and reputable platforms stay scoped to single URLs.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download UTF-8 disavow.txt and upload to a URL-prefix property",
            text: "Export the compliant disavow.txt (plus CSV/DOCX audit trail) and upload it to your matching URL-prefix property in Google Search Console.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Disavow File Generator", item: pageUrl },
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
        slug="disavow-file-generator"
        title="Google Disavow File Generator & Syntax Validator"
        description="Turn messy toxic URLs or backlink audit CSVs into a strict, Google Search Console compliant disavow.txt file. Normalize domain: prefixes, merge existing files, and guard against accidental self-disavows."
        categoryLabel="Off-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <DisavowFileGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="disavow-file-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Google Disavow Guidelines",
          heading: "How Should You Format & When Should You Submit a disavow.txt File?",
          body: "Submit a UTF-8 .txt file (max 100,000 lines, 2 MB) using clean domain:example.com or exact URL lines—uploaded to a URL-prefix property in Search Console, always merging your previous list because uploads overwrite. Use Google's disavow tool cautiously: only for substantial artificial, paid, or manual-action link schemes, never routine web scraper noise.",
        }}
        workflow={{
          eyebrow: "3-Step Safe Disavow Workflow",
          heading: "Normalize, Merge & Validate a Search-Console-Ready disavow.txt",
          intro:
            "Prevent syntax rejections, accidental self-disavows, and overwritten history—100% locally in your browser.",
          steps: [
            {
              num: "1",
              title: "Load Existing List & New Audit URLs",
              body: "Enter your protected domain, paste your current Search Console disavow.txt (to avoid overwriting it), and add newly confirmed toxic URLs.",
            },
            {
              num: "2",
              title: "Normalize Syntax & Review Guards",
              body: "Automatically strip https://, www., and paths from domain: rules while keeping shared platforms (Medium, GitHub) scoped to single URLs.",
            },
            {
              num: "3",
              title: "Download disavow.txt & Audit Trail",
              body: "Export a clean UTF-8 disavow.txt for Search Console alongside an auditable CSV or Word (.docx) log for client or reconsideration records.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Deterministic Syntax & Safety Guards",
          heading: "Why SEO Auditors & Agencies Build disavow.txt Files Here",
          intro:
            "A single malformed line can reject an entire Search Console upload—and a careless domain rule can nuke legitimate authority links.",
          items: [
            {
              title: "Strict Google Syntax Normalization",
              body: "Strips protocols, ports, query strings, and www prefixes from domain: rules and validates UTF-8, 2,048-char URL, and 100k-line limits.",
              accent: "blue",
            },
            {
              title: "Safe Existing disavow.txt Merging",
              body: "Because Search Console overwrites your previous file on every upload, merge old and new entries cleanly with automatic deduplication.",
              accent: "emerald",
            },
            {
              title: "Self-Disavow & Platform Protection",
              body: "Blocks rules matching your own domain and warns before domain-disavowing reputable platforms or multi-tenant blog hosts.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Google Search Console Disavow Spec (2026)",
          heading: "Valid vs. Invalid disavow.txt Syntax & Official Limits",
          intro:
            "Verify every rule against Google Search Console's exact parser requirements before uploading.",
          headers: [
            "Rule / Requirement",
            "Valid Example",
            "Invalid (Rejected / Risky)",
            "Official Google Rule",
          ],
          rows: [
            [
              "Whole-Domain Rule",
              "domain:spam-farm.xyz",
              "domain:https://www.spam-farm.xyz/",
              "No protocol, no www., no path—use bare domain after domain:",
            ],
            [
              "Single-Page URL Rule",
              "https://medium.com/@spam/post-1",
              "example.com/en/ (subpath wildcard)",
              "Exact full URL only (max 2,048 chars); subpaths are unsupported",
            ],
            [
              "Multi-Tenant Subdomain",
              "domain:spamblog.blogspot.com",
              "domain:blogspot.com",
              "Scope to the abusive tenant subdomain, never the shared host",
            ],
            [
              "Audit Comments",
              "# Q4 manual action cleanup",
              "// inline comment on URL line",
              "Comments must start on their own line with '#'",
            ],
            [
              "File Format & Property",
              "UTF-8 .txt (≤100k lines, ≤2 MB) on URL-prefix",
              "Uploading to a Domain property or .csv file",
              "Must be .txt (UTF-8/ASCII) on a URL-prefix Search Console property",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Disavow Safety Playbook",
          heading: "Responsible Disavow Practices vs. Costly Mistakes",
          practicesTitle: "When & How to Disavow Safely",
          practices: [
            {
              title: "Confirm Real Manual-Action or Paid-Link Risk First",
              body: "Only disavow when you have clear evidence of paid link schemes, PBN footprints, or an active Search Console manual action—never because a third-party tool shows a 'toxicity score'.",
            },
            {
              title: "Always Download & Merge Your Existing Search Console File",
              body: "Uploading a fresh file wipes out your prior disavowals. Pull your current list from Search Console and merge new entries before re-uploading.",
            },
            {
              title: "Attempt Direct Link Removal First for Manual Actions",
              body: "If recovering from an unnatural-links manual action, document outreach removal requests alongside your disavow.txt before submitting reconsideration.",
            },
            {
              title: "Keep Dated # Comments & CSV/DOCX Audit Logs",
              body: "Document why each batch of domains was disavowed so future team members or agencies never accidentally undo or repeat work.",
            },
          ],
          mistakesTitle: "Disavow Mistakes That Hurt Rankings",
          mistakes: [
            "Blindly exporting 'toxic links' from automated SEO tools and disavowing real editorial or niche links that were helping rankings.",
            "Uploading a brand-new 10-line file without merging your existing Search Console disavow list—accidentally re-enabling old spam.",
            "Using domain: on reputable multi-user platforms (medium.com, github.com, reddit.com) instead of single-page URL rules.",
            "Leaving https:// or trailing slashes after domain: or trying to disavow a directory subpath like example.com/spam/.",
          ],
          sourceUrl: "https://support.google.com/webmasters/answer/2648487",
          sourceLabel: "Google Search Console Help: Disavow Links to Your Site",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Link Hygiene & Recovery Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Disavow Generator",
          heading: "Six Practical Disavow & Manual-Action Recovery Workflows",
          items: [
            {
              title: "Google Manual Action Recovery & Reconsideration",
              body: "Compile verified unnatural-link domains into a clean, commented disavow.txt alongside a DOCX audit trail for reconsideration.",
            },
            {
              title: "Cleaning Up Legacy Agency or Paid-Link Campaigns",
              body: "Consolidate historical PBNs and paid guest-post networks into domain-level rules without touching legitimate press links.",
            },
            {
              title: "Merging & Fixing Broken Existing disavow.txt Files",
              body: "Paste an old Search Console disavow file to strip invalid syntax, deduplicate entries, and append new verified domains.",
            },
            {
              title: "Post-Acquisition Domain Cleanup",
              body: "Audit and sanitize toxic backlink footprints inherited from a newly acquired or rebranded domain.",
            },
            {
              title: "Multi-Tenant Spam Blog Filtering",
              body: "Disavow abusive blogspot.com or wordpress.com subdomains precisely without blocking the entire hosting platform.",
            },
            {
              title: "Agency Client Governance & Audit Documentation",
              body: "Export both the exact Search Console disavow.txt and an editable Microsoft Word (.docx) executive summary for client sign-off.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Rebuild Sustainable Authority After Cleaning Up Legacy Links",
          description:
            "Disavowing bad links removes risk, but lasting recovery comes from strong content and clean technical fundamentals. Audit core pages in On-Page Studio or publish fresh authority guides in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Confirm core landing pages have spotless technical & on-page health",
            "Publish original, high-trust guides that earn natural editorial links",
            "Pair link hygiene with ongoing topic-cluster growth in one studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Verify Before You Disavow With 6 Related Free Audit Tools",
          intro:
            "Inspect anchor ratios, confirm whether suspect links are even live, vet publisher quality, and check site crawl rules.",
          tools: [
            {
              slug: "anchor-text-analyzer",
              label: "Anchor Text Analyzer",
              why: "Identify unnatural exact-match commercial anchor spikes before deciding which domains actually warrant disavowal.",
            },
            {
              slug: "backlink-verification-tool",
              label: "Backlink Verification Tool",
              why: "Confirm whether suspected toxic backlinks are still live and unqualified (not already 404 or nofollow) before disavowing.",
            },
            {
              slug: "link-placement-quality-checker",
              label: "Link Placement Quality Checker",
              why: "Vet future publisher prospects carefully so you never inherit spammy placements that require cleanup later.",
            },
            {
              slug: "competitor-backlink-gap-analyzer",
              label: "Competitor Backlink Gap Analyzer",
              why: "Replace risky legacy link footprints with clean, vetted referring domains earned by top niche peers.",
            },
            {
              slug: "outbound-link-checker",
              label: "Outbound Link Checker",
              why: "Ensure your own site's outgoing affiliate and partner links carry rel='sponsored' to stay compliant with link spam rules.",
            },
            {
              slug: "robots-txt-generator",
              label: "Robots.txt Generator",
              why: "Pair Search Console link hygiene with clean crawl governance on your own domain.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Link Audit Triage & Reconsideration",
          intro:
            "Use structured prompts to document manual-action removal outreach and write clear Google reconsideration notes.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Link Audit Documentation Prompts",
              desc: "Draft polite link-removal requests and structured reconsideration summaries documenting your cleanup steps.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Draft a concise, factual Google Search Console reconsideration request summarizing our paid-link removal outreach and disavow.txt upload...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Brand Trust Prompts",
              desc: "Rebuild verifiable brand authority and E-E-A-T trust signals across your core pages after a link cleanup.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit our About, Author, and primary service pages to strengthen verifiable E-E-A-T credentials and trustworthy citations...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Natural Link Growth Prompts",
              desc: "Shift from risky link schemes to evergreen content clusters that attract organic, penalty-proof backlinks.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Design a 90-day white-hat content and digital PR roadmap to rebuild healthy branded and editorial backlinks for [Domain]...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Recover Safely & Build Penalty-Proof Organic Authority",
          intro:
            "Read practical guides on off-page hygiene, rank recovery tracking, and sustainable SEO workflows.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Clean Authority Growth",
              summary:
                "Build durable rankings through topical authority and genuine citations instead of risky link schemes.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Monitor Recovery After Cleanup",
              summary:
                "Track Search Console impressions and positions over the weeks following a manual-action cleanup.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Off-Page Hygiene & Disavow Toolkit",
              summary:
                "Combine anchor ratio checks, live backlink verification, and strict disavow.txt formatting locally in your browser.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Google Disavow File Generator FAQ"
        faqs={faqs}
      />
    </>
  );
}
