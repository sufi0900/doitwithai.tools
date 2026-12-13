import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import AnchorTextAnalyzerClient from "@/features/anchor-text-analyzer/AnchorTextAnalyzerClient";

const pageUrl = "https://doitwithai.tools/tools/anchor-text-analyzer";
const title =
  "Free Anchor Text Analyzer & Ratio Calculator | Over-Optimization Audit";
const description =
  "Audit backlink anchor text ratios across 8 semantic categories. Check exact-match over-optimization against page-type benchmarks and export CSV or DOCX reports.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "anchor text analyzer",
    "anchor text ratio calculator",
    "backlink anchor text distribution",
    "exact match anchor over optimization",
    "anchor text audit tool",
    "off-page seo anchor checker",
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
        alt: "Do It With AI Tools Anchor Text Analyzer and Ratio Calculator",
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
    question:
      "What does the Anchor Text Distribution & Over-Optimization Analyzer do?",
    answer:
      "It classifies backlinks or webpage links into 8 semantic categories (Branded, Naked URL, Brand + Keyword, Partial Match, Exact Match, Natural Topical, Generic CTA, and Image/Empty), compares your ratios against page-type benchmarks, flags repetitive over-optimization footprints, and generates a safe diversification plan.",
  },
  {
    question: "What is a safe exact-match anchor text ratio for SEO in 2026?",
    answer:
      "Safe ratios depend on page type and niche competitors. Homepages naturally stay under 5% exact-match (dominated by branded and naked URLs), commercial product/service pages typically stay around 3–8% (rarely above 10%), and deep editorial guides or free tools rely mostly on partial-match, topical, and branded phrasing.",
  },
  {
    question:
      "Can I import a Google Search Console, Ahrefs, Semrush, or Moz CSV export?",
    answer:
      "Yes. Upload any CSV or TSV file—or paste rows directly—from Google Search Console, Ahrefs, Semrush, Moz, or your own outreach tracker. The parser automatically maps Anchor Text, Source URL, Target URL, and Rel columns.",
  },
  {
    question: "Can this tool scan live webpages to extract anchors?",
    answer:
      "Yes. Switch to the 'Scan Live Webpage URLs' tab and enter up to 5 public URLs. The analyzer fetches each page's HTML, extracts visible anchor text and linked image alt attributes, detects placement zones (editorial body, nav, sidebar, footer, author bio), and classifies every anchor.",
  },
  {
    question:
      "How does the tool distinguish Brand + Keyword from Partial Match anchors?",
    answer:
      "When an anchor combines both your brand name (or root domain token) and a target keyword token—such as 'DoItWithAI anchor text checker'—it is classified as a lower-risk Brand + Keyword hybrid rather than a pure commercial partial match.",
  },
  {
    question:
      "Why are repeated anchors flagged even when overall exact-match share looks moderate?",
    answer:
      "Using the exact same commercial phrase word-for-word across many referring domains creates a predictable link-building footprint. Varying word order and mixing branded, naked URL, and natural topical phrasing keeps your link profile natural.",
  },
  {
    question: "How are linked images handled during anchor analysis?",
    answer:
      "When an <a href> tag wraps an image with no visible text, search engines read the image's alt attribute as the anchor text. The live and HTML parsers extract img[alt] automatically and flag empty image anchors.",
  },
  {
    question: "What report files can I download from the audit?",
    answer:
      "You can export a full link-by-link CSV audit, a category distribution summary CSV, and an editable Microsoft Word (.docx) executive audit with your benchmark comparison and anchor diversification plan.",
  },
];

export default function AnchorTextAnalyzerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Anchor Text Analyzer & Ratio Calculator",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Classify backlinks across 8 semantic anchor text categories",
          "Compare ratios against Homepage, Commercial, and Editorial page-type benchmarks",
          "Import CSV/TSV exports from Google Search Console, Ahrefs, Semrush, or Moz",
          "Scan up to 5 live URLs or pasted HTML with placement-zone detection",
          "Generate tailored anchor diversification plans and export CSV or DOCX reports",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to audit backlink anchor text ratios and spot over-optimization in three steps",
        description:
          "Upload backlink CSV data or scan live URLs, compare your 8-category anchor distribution against page-type benchmarks, and export a diversification plan.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Choose your page type and enter brand + target keywords",
            text: "Select Homepage, Commercial, or Editorial benchmark mode and list your brand variations and primary target keywords.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Import a backlink CSV/TSV, scan live URLs, or paste HTML",
            text: "Load your GSC, Ahrefs, Semrush, or outreach sheet—or scan up to 5 live webpages—to classify every link across 8 semantic categories.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Review over-optimization flags and export your diversification plan",
            text: "Inspect exact-match concentration and repeated phrases, then download CSV or DOCX reports to guide your next outreach anchors.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Anchor Text Analyzer", item: pageUrl },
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
        slug="anchor-text-analyzer"
        title="Anchor Text Analyzer & Over-Optimization Ratio Calculator"
        description="Audit your backlink anchor distribution across 8 semantic categories. Spot exact-match keyword footprints, compare against page-type benchmarks, and generate a safe anchor diversification plan."
        categoryLabel="Off-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <AnchorTextAnalyzerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="anchor-text-analyzer"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Backlink Anchor Ratios",
          heading: "What Does a Healthy, Penalty-Safe Anchor Text Profile Look Like?",
          body: "Natural backlink profiles are led by Branded (30–50%), Naked URL (10–25%), and Generic/Topical anchors, supported by Partial-Match phrases (10–25%), with Exact-Match commercial keywords kept deliberately low (typically 1–8% depending on page type and SERP norms). Surrounding sentence context now carries strong topical weight without exact-match risk.",
        }}
        workflow={{
          eyebrow: "3-Step Anchor Distribution Audit",
          heading: "Classify Anchors, Benchmark Risk & Plan Safe Outreach Ratios",
          intro:
            "Turn raw backlink exports or live page HTML into an 8-category risk breakdown and an executive-ready diversification plan.",
          steps: [
            {
              num: "1",
              title: "Configure Page Type & Brand Terms",
              body: "Pick Homepage, Commercial, or Editorial benchmark mode and enter your brand variations plus target keywords.",
            },
            {
              num: "2",
              title: "Import CSV/TSV, Scan URLs, or Paste HTML",
              body: "Drop in GSC, Ahrefs, Semrush, or outreach exports—or inspect up to 5 live pages—for instant 8-category semantic classification.",
            },
            {
              num: "3",
              title: "Dilute Risk & Export CSV / DOCX",
              body: "Spot exact-match spikes or repeated commercial footprints and export a clean CSV or editable Word (.docx) diversification plan.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "8-Category Semantic Classification",
          heading: "Why Link Builders & SEO Agencies Use This Anchor Ratio Calculator",
          intro:
            "Avoid blunt one-size-fits-all rules by separating safe brand hybrids from risky commercial exact-match footprints.",
          items: [
            {
              title: "8 Distinct Semantic Anchor Buckets",
              body: "Cleanly separates Exact Match and Partial Match from Brand + Keyword hybrids, Branded citations, Naked URLs, Natural Topical, Generic, and Image Alt links.",
              accent: "blue",
            },
            {
              title: "Page-Type Specific Risk Benchmarks",
              body: "Evaluates homepages differently from commercial landing pages and informational guides so natural ratios aren't misflagged.",
              accent: "emerald",
            },
            {
              title: "Built-In Diversification Plan & DOCX Export",
              body: "Generates ready-to-use natural anchor suggestions for upcoming digital PR or outreach campaigns and exports client-ready .docx and CSV reports.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Anchor Text Distribution Reference",
          heading: "Backlink Anchor Categories, Typical Natural Ranges & Risk Levels",
          intro:
            "Always calibrate against top-ranking SERP competitors—these ranges reflect healthy, natural profiles across most niches.",
          headers: [
            "Anchor Category",
            "Example",
            "Typical Natural Share",
            "Over-Optimization Risk",
          ],
          rows: [
            [
              "Branded",
              "DoItWithAI, DoItWithAI Tools",
              "30% – 50% (higher on homepages)",
              "Lowest — core foundation of natural profiles",
            ],
            [
              "Naked URL",
              "doitwithai.tools/tools/...",
              "10% – 25%",
              "Lowest — accumulates organically in forums & citations",
            ],
            [
              "Brand + Keyword Hybrid",
              "DoItWithAI anchor text checker",
              "5% – 15%",
              "Low — combines brand safety with topical clarity",
            ],
            [
              "Partial Match / Topical",
              "how to audit backlink anchor ratios",
              "10% – 25%",
              "Low to Moderate — primary safe keyword carrier",
            ],
            [
              "Exact Match",
              "anchor text analyzer",
              "1% – 8% (under 5% for homepages)",
              "High if >10% or repeated verbatim across domains",
            ],
            [
              "Generic & Image Alt",
              "this guide, read the study, [img alt]",
              "10% – 20%",
              "Lowest — natural editorial mix; avoid empty img alt",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Anchor Risk Playbook",
          heading: "Safe Anchor Diversification vs. Link-Spam Footprints",
          practicesTitle: "How to Keep Your Anchor Profile Natural",
          practices: [
            {
              title: "Let Surrounding Sentence Context Do the Topical Heavy Lifting",
              body: "A branded or hybrid link inside a tightly relevant paragraph passes clear topical relevance to search engines without triggering exact-match spam filters.",
            },
            {
              title: "Benchmark Against Top-3 SERP Competitors First",
              body: "If the top-ranking pages for your target query average 4% exact-match and 45% branded anchors, match that natural shape instead of guessing.",
            },
            {
              title: "Dilute Over-Optimized Pages With Branded & PR Links",
              body: "When an audit flags >10% exact-match concentration, earn new branded, naked URL, and natural topical links before adding any keyword anchors.",
            },
            {
              title: "Keep Anchor Phrasing Unique Across Referring Domains",
              body: "Even for partial-match anchors, vary wording and sentence structure so no single commercial phrase repeats verbatim across outreach placements.",
            },
          ],
          mistakesTitle: "Anchor Text Mistakes to Avoid",
          mistakes: [
            "Pushing >10–15% exact-match commercial anchors to a single URL—especially a homepage that should be 75–90% branded/URL.",
            "Building a sudden velocity spike of keyword-rich anchors from low-relevance guest-post farms.",
            "Applying strict external backlink ratios to internal links (internal links can safely be much more descriptive).",
            "Ignoring linked images with missing alt='' attributes when auditing partner badges or press logos.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/essentials/spam-policies#link-spam",
          sourceLabel: "Google Search Central: Link Spam Policies",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Off-Page & Link Quality Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Anchor Text Analyzer",
          heading: "Six Practical Off-Page Anchor Audit Workflows",
          items: [
            {
              title: "Pre-Campaign Outreach Anchor Planning",
              body: "Check current page ratios before launching digital PR or guest-post campaigns so every new placement balances your profile.",
            },
            {
              title: "Algorithmic Suppression & Recovery Audits",
              body: "Import Ahrefs, Semrush, or GSC exports to pinpoint exact-match spikes and repetitive commercial footprints.",
            },
            {
              title: "Competitor SERP Anchor Benchmarking",
              body: "Run top-ranking rival pages' backlink CSVs through the same 8-category lens to see what Google rewards in your niche.",
            },
            {
              title: "Agency Client Monthly Off-Page Reporting",
              body: "Generate a polished, editable Microsoft Word (.docx) executive audit with benchmark deltas and safe anchor recommendations.",
            },
            {
              title: "Vetting Acquired Domains & Expired Redirects",
              body: "Audit historical anchor profiles before 301-redirecting or acquiring a domain to catch hidden spammy exact-match anchors.",
            },
            {
              title: "Live Page Placement-Zone Inspection",
              body: "Scan up to 5 live publisher URLs to verify whether anchors sit in editorial body copy versus site-wide footers or sidebars.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & Keyword Studio",
          headline: "Pair Clean Backlink Anchors With Focused On-Page Keyword Alignment",
          description:
            "Open On-Page Studio to confirm your target pages align cleanly with their primary keyword—or map fresh supporting topics in Keyword Studio so backlinks flow into a cohesive cluster.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Align page titles, H1s, and internal anchors with your external link targets",
            "Identify under-linked commercial and pillar pages worth building equity to",
            "Keep on-page optimization and off-page anchor safety unified",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Continue Your Off-Page Workflow With 6 Related Free Tools",
          intro:
            "Verify live backlink placements, vet publisher quality, build disavow files, and audit internal anchors.",
          tools: [
            {
              slug: "backlink-verification-tool",
              label: "Backlink Verification Tool",
              why: "Confirm your known backlinks are still live, inspect observed rel attributes, and compare saved baselines.",
            },
            {
              slug: "disavow-file-generator",
              label: "Google Disavow File Generator",
              why: "Build a clean, RFC-valid disavow.txt file when manual-action recovery requires disavowing spammy exact-match domains.",
            },
            {
              slug: "link-placement-quality-checker",
              label: "Link Placement Quality Checker",
              why: "Vet publisher editorial quality and topical relevance before earning new backlinks.",
            },
            {
              slug: "internal-link-anchor-auditor",
              label: "Internal Link Anchor Auditor",
              why: "Audit your own site's internal anchor text separately for cannibalization and generic 'click here' leaks.",
            },
            {
              slug: "competitor-backlink-gap-analyzer",
              label: "Competitor Backlink Gap Analyzer",
              why: "Spot high-authority referring domains linking to rivals so you can earn safe branded and topical placements.",
            },
            {
              slug: "outbound-link-checker",
              label: "Outbound Link Checker",
              why: "Verify your own outgoing links follow rel='sponsored' / 'ugc' rules and never leak target keywords.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Natural Anchor Diversification & PR",
          intro:
            "Use proven prompts to craft natural, editorial-grade anchor variations and pitch linkable assets.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Anchor Naturalization Prompts",
              desc: "Generate 15 natural branded, hybrid, and topical anchor variations to dilute over-optimized commercial keywords.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Generate 15 natural backlink anchor variations for [Brand] targeting [Page Topic]: 6 branded, 4 brand+keyword hybrids, and 5 topical phrases...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Entity & Citation Prompts",
              desc: "Turn brand mentions and entity citations into strong off-page authority signals for both Google and AI search.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Draft 5 concise, quotable data insights for [Brand] designed to earn natural branded and study-title citations from journalists...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "SEARCH INTENT",
              title: "ChatGPT Prompts for Commercial & Editorial Intent",
              desc: "Match anchor tone to page intent so informational guides earn natural citations while product pages stay brand-led.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Classify these 10 target URLs by page type (Homepage, Commercial, Editorial) and recommend a safe anchor-text mix for each...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Intent Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Off-Page Authority Without Over-Optimization Risk",
          intro:
            "Explore practical guides on link building hygiene, brand authority, and organic rank monitoring.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Safe Link & Authority Growth",
              summary:
                "Balance topical clusters with natural branded and partial-match backlink profiles that compound safely.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Track Post-Audit Recovery",
              summary:
                "Monitor ranking stability in Search Console after diversifying an over-optimized anchor text profile.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Off-Page & Backlink Audit Stack",
              summary:
                "Pair anchor ratio analysis, live backlink verification, and placement quality checks with zero login.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Anchor Text Analyzer & Ratio Calculator FAQ"
        faqs={faqs}
      />
    </>
  );
}
