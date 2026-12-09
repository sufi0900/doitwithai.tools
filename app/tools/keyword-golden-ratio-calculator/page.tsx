import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import KgrCalculatorClient from "@/features/keyword-golden-ratio-calculator/KgrCalculatorClient";

const pageUrl = "https://doitwithai.tools/tools/keyword-golden-ratio-calculator";
const description =
  "Calculate the Keyword Golden Ratio (KGR) and profile keyword affinity score for up to 50 queries at once to spot low-competition terms that rank fast.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Keyword Golden Ratio (KGR) & Affinity Calculator",
  category: "AI SEO · Low-Competition Keywords",
  ctaText: "Calculate. Filter. Rank.",
  features: "Bulk KGR Scoring,1-Click Allintitle Check,Keyword Affinity Score",
})}`;

export const metadata: Metadata = {
  title: "Free Keyword Golden Ratio (KGR) & Affinity Calculator",
  description,
  keywords: [
    "keyword golden ratio calculator",
    "kgr calculator",
    "allintitle keyword checker",
    "low competition keyword finder",
    "linkedin keyword affinity score",
    "long tail seo calculator",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Free Keyword Golden Ratio (KGR) & Affinity Calculator",
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Keyword Golden Ratio (KGR) & Affinity Calculator",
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
    question: "What is the Keyword Golden Ratio (KGR) formula?",
    answer:
      "The Keyword Golden Ratio (KGR), popularized by Doug Cunnington, divides the number of Google results that contain the exact keyword phrase in their HTML <title> tag (using the allintitle: operator) by the monthly search volume, strictly for terms with 250 or fewer monthly searches: KGR = Allintitle Results ÷ Monthly Search Volume.",
  },
  {
    question: "What is a good KGR score?",
    answer:
      "A KGR score under 0.25 is the 'Bargain' (Great) sweet spot because fewer than 1 in 4 monthly searches has a competing page targeting that exact title (at 250 volume, that means 62 or fewer allintitle results). Scores from 0.25 to 1.00 are moderate ('Might Work'), and anything above 1.00 is competitive.",
  },
  {
    question: "Does the Keyword Golden Ratio still work for SEO in 2026?",
    answer:
      "Yes—when used as a fast shortlist filter rather than a standalone guarantee. Because Google's allintitle: counts are approximations and KGR ignores domain authority, backlinks, search intent, and AI Overviews, always inspect the live top-10 SERP after finding a KGR < 0.25 candidate before writing.",
  },
  {
    question: "Why is the classic KGR threshold capped at 250 monthly searches?",
    answer:
      "Terms with 250 or fewer monthly searches are frequently overlooked by high-authority media sites, giving newer or smaller domains a realistic shot at fast top-50 and page-one visibility. If a higher-volume keyword (such as 500–1,000 searches) also scores under 0.25, our calculator flags it as a 'High-Vol Gem' worth checking.",
  },
  {
    question: "How do I check the exact allintitle count on Google?",
    answer:
      "Search allintitle:\"your exact keyword\" in Google (with quotes around the phrase to check exact word order) or click the one-click Google allintitle verification button inside any row of our calculator above.",
  },
  {
    question: "How is the LinkedIn or Profile Keyword Affinity Score calculated?",
    answer:
      "Keyword Affinity measures how consistently your specialty terms appear across weighted profile or landing-page zones: Headline / H1 (35% weight), About / Opening Summary (25% weight), Experience / Case Studies (25% weight), and Skills / Tags (15% weight).",
  },
  {
    question: "Should I publish a separate page for every KGR < 0.25 keyword?",
    answer:
      "No. Creating separate posts for synonymous long-tail KGR variants causes keyword cannibalization. Always check search intent and cluster closely related KGR keywords onto one stronger page so each URL owns a distinct topic.",
  },
];

export default function KgrCalculatorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Keyword Golden Ratio (KGR) & Affinity Calculator",
        alternateName: [
          "Keyword Golden Ratio Calculator",
          "KGR Calculator",
          "LinkedIn Keyword Affinity Score Calculator",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Bulk Keyword Golden Ratio (KGR) calculation for up to 50 keywords at once",
          "One-click Google allintitle: live search verification per keyword row",
          "Automatic Bargain (<0.25), Might Work (0.25–1.00), Competitive (>1.00), and High-Vol Gem tiers",
          "Weighted LinkedIn & Landing-Page Keyword Affinity Score (35/25/25/15)",
          "Instant CSV export for content calendars and editorial briefs",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Calculate the Keyword Golden Ratio (KGR) and Validate Low-Competition Terms",
        description:
          "Shortlist underserved long-tail keywords with the KGR formula and validate them against live SERPs in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter long-tail keywords with ≤ 250 monthly searches",
            text: "Paste up to 50 specific 3-to-6 word phrases and their monthly search volumes into the bulk calculator.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Verify live Google allintitle counts and score tiers",
            text: "Use the one-click Google allintitle: link on each row, enter the exact-title result count, and filter for green KGR < 0.25 bargains.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Validate SERP intent, cluster synonyms, and publish",
            text: "Inspect the live top-10 results to ensure weak or mismatched competitors, group synonymous KGR variants onto one page, and place the primary phrase cleanly in your title and H1.",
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
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          {
            name: "Keyword Golden Ratio (KGR) Calculator",
            item: pageUrl,
          },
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
        slug="keyword-golden-ratio-calculator"
        title="Keyword Golden Ratio (KGR) & Affinity Calculator"
        description="Calculate the Keyword Golden Ratio ( Allintitle ÷ Search Volume ) for up to 50 keywords at once, verify live Google allintitle: counts in one click, and score your LinkedIn or landing-page keyword affinity."
        categoryLabel="AI SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <KgrCalculatorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="keyword-golden-ratio-calculator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Low-Competition Keyword Filter",
          heading: "How Does the Keyword Golden Ratio (KGR) Formula Work?",
          body: "The Keyword Golden Ratio (KGR) identifies underserved long-tail topics by dividing Google allintitle: results by monthly search volume for keywords with 250 or fewer monthly searches (KGR = allintitle ÷ volume). A score below 0.25 (at most 62 allintitle results at 250 volume) signals low exact-title supply—making it a fast shortlist filter when paired with live SERP inspection and intent clustering.",
        }}
        workflow={{
          eyebrow: "3-Step KGR & Affinity Workflow",
          heading: "Shortlist Fast-Ranking Keywords or Score Profile Affinity",
          intro:
            "Run bulk KGR math across up to 50 long-tail candidates in seconds, or switch to the Keyword Affinity tab to audit LinkedIn and landing-page positioning.",
          steps: [
            {
              num: "1",
              title: "Load Long-Tail Candidates",
              body: "Paste up to 50 specific 3-to-6 word keywords alongside their monthly search volumes (ideally ≤ 250 searches) from your keyword research export.",
            },
            {
              num: "2",
              title: "Check Live Allintitle Counts",
              body: "Click the built-in Google allintitle: shortcut on each row to check exact title-tag supply, enter the count, and let the calculator sort Bargain (<0.25) winners to the top.",
            },
            {
              num: "3",
              title: "Inspect the SERP & Cluster",
              body: "Verify that top results are thin, outdated, or forum threads rather than authoritative hubs, merge synonymous KGR terms into one brief, and export your prioritized list.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Two Specialized Calculators in One",
          heading: "Built for Realistic 2026 Long-Tail SEO & Profile Optimization",
          intro:
            "Spreadsheets slow down when you have to manually build search operator URLs, categorize tiers, or audit weighted profile zones.",
          items: [
            {
              title: "Bulk 50-Keyword KGR + 1-Click Allintitle",
              body: "Score up to 50 phrases simultaneously with automatic color-coded tiers (Bargain, Might Work, Competitive, and High-Vol Gem) plus direct Google allintitle: verification links.",
              accent: "blue",
            },
            {
              title: "Weighted Keyword Affinity Scorer",
              body: "Audit LinkedIn profiles or landing pages across Headline/H1 (35%), About/Summary (25%), Experience/Proof (25%), and Skills/Tags (15%) to hit clear positioning without stuffing.",
              accent: "emerald",
            },
            {
              title: "Zero-Signup Browser Execution",
              body: "Every calculation runs instantly in your browser with zero paywalls, no credit limits, and clean CSV export for your editorial calendar.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "KGR Score Tier Matrix",
          heading: "KGR Thresholds, Max Allintitle Supply & 2026 Action Plan",
          intro:
            "Use KGR tiers to prioritize which long-tail topics deserve immediate publishing versus broader pillar support.",
          headers: [
            "KGR Score Range",
            "Max Allintitle (at 250 Vol)",
            "Title Supply Signal",
            "Recommended 2026 SEO Action",
          ],
          rows: [
            [
              "Under 0.25 (Bargain / Great)",
              "≤ 62 allintitle results",
              "Very Low Exact-Title Supply",
              "Inspect live SERP for weak answers; if intent is underserved, publish with exact phrase in Meta Title (<580px) and H1",
            ],
            [
              "0.25 to 1.00 (Might Work)",
              "63 – 250 allintitle results",
              "Moderate Title Competition",
              "Publish when you can differentiate with original data, a comparison table, or an interactive tool plus strong internal links",
            ],
            [
              "Over 1.00 (Competitive)",
              "251+ allintitle results",
              "High Title Saturation",
              "Treat as a longer-term pillar topic and build topical authority using KGR < 0.25 supporting spokes first",
            ],
            [
              "High-Vol Gem (< 0.25 & Vol > 250)",
              "Ratio < 0.25 above 250 vol",
              "Rare Demand-to-Supply Gap",
              "Verify whether the term is brand-new, seasonal, or dominated by AI Overviews before committing resources",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 KGR Reality Check",
          heading: "How to Use KGR Smartly Without Falling for Outdated Myths",
          practicesTitle: "What Makes KGR Work Today",
          practices: [
            {
              title: "Always Pair KGR With Live SERP Inspection",
              body: "Google's allintitle: count is an estimate and ignores backlinks, brand authority, and AI Overviews. Check the actual top-10 results for forum posts, outdated guides, or off-intent pages before writing.",
            },
            {
              title: "Group Synonymous KGR Keywords Onto One Page",
              body: "If three KGR < 0.25 phrases ask the exact same question with slightly different wording, combine them into one comprehensive article so you build authority instead of cannibalizing yourself.",
            },
            {
              title: "Use KGR to Seed Supporting Spoke Articles",
              body: "Low-competition KGR posts work best as supporting spokes that link up to a high-value commercial pillar page, accelerating crawl frequency and early Search Console clicks.",
            },
            {
              title: "Balance LinkedIn Affinity Across All Four Zones",
              body: "For B2B personal branding, placing core specialty terms consistently across Headline (35%), About (25%), Experience (25%), and Skills (15%) improves recruiter and buyer search visibility.",
            },
          ],
          mistakesTitle: "Common KGR Mistakes That Waste Publishing Budget",
          mistakes: [
            "Treating KGR < 0.25 as a guaranteed page-one ranking without checking whether high-authority sites already answer the query under a slightly different title.",
            "Publishing dozens of thin, near-duplicate posts for every minor phrasing variation—triggering keyword cannibalization and helpful-content dilution.",
            "Chasing zero-value informational queries that trigger instant AI Overview answers and generate almost no organic clicks.",
            "Forgetting to wrap multi-word phrases in quotes when checking exact-order allintitle:\"your keyword\" counts on Google.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: Creating Helpful, People-First Content",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Low-Competition AI SEO Strategies",
        }}
        useCases={{
          eyebrow: "Who Uses This Calculator",
          heading: "Six Practical Ways to Use KGR & Keyword Affinity",
          items: [
            {
              title: "New Domains & Early Traction Sprints",
              body: "Find realistic long-tail wins that can earn early impressions and clicks before your site builds heavy domain authority.",
            },
            {
              title: "Niche Content & Affiliate Site Planning",
              body: "Filter hundreds of exported long-tail modifiers ('for beginners', 'calculator', 'template', 'vs') down to the top 10–15 lowest-supply topics.",
            },
            {
              title: "SaaS Bottom-of-Funnel Long-Tails",
              body: "Spot ultra-specific integration, workflow, and use-case queries where competitors haven't built dedicated landing pages yet.",
            },
            {
              title: "LinkedIn Profile & B2B Bio Optimization",
              body: "Use the Keyword Affinity mode to verify your Headline, About, Experience, and Skills align with what clients and recruiters actually search.",
            },
            {
              title: "Editorial Calendar Prioritization",
              body: "Rank queued blog ideas by KGR tier so writers tackle quick-win supporting spokes before slower high-competition pillars.",
            },
            {
              title: "Client Discovery & Quick-Win Pitches",
              body: "Bring a CSV of verified KGR < 0.25 gaps to client kickoff calls to demonstrate immediate 30-to-60-day organic opportunities.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Keyword Research Workbench",
          headline: "Turn KGR Winners Into Clustered Content Roadmaps & Drafts",
          description:
            "Once you shortlist low-competition KGR terms, move them into Keyword Studio to map search intent, cluster related variants, and launch publication-ready briefs.",
          primaryHref: "/studio/keywords",
          primaryLabel: "Open Keyword Studio",
          secondaryHref: "/do-it-ai?tool=keyword-golden-ratio-calculator",
          secondaryLabel: "Open Full AI Workspace",
          highlights: [
            "Expand KGR seeds into structured topic clusters",
            "Verify search intent before publishing new URLs",
            "Connect keyword research directly to the AI Content Writer",
          ],
          quickLinks: [
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Validate & Execute Your KGR Winners With 6 Free Tools",
          intro:
            "KGR finds the shortlist—these companion tools verify intent, prevent cannibalization, and sharpen every title tag before you publish.",
          tools: [
            {
              slug: "keyword-research-tool",
              label: "Keyword Research Tool",
              why: "Generate fresh long-tail seed phrases and question modifiers to feed directly into your bulk KGR calculator.",
            },
            {
              slug: "keyword-clustering-tool",
              label: "Keyword Clustering Tool",
              why: "Merge synonymous KGR < 0.25 keywords into one unified page brief so you never cannibalize your own rankings.",
            },
            {
              slug: "search-intent-checker",
              label: "Search Intent Checker",
              why: "Verify whether a KGR winner calls for a how-to guide, comparison table, calculator, or landing page.",
            },
            {
              slug: "meta-title-generator",
              label: "Meta Title Generator",
              why: "Front-load your winning KGR phrase inside a clean, pixel-safe (<580px) title tag built for high CTR.",
            },
            {
              slug: "keyword-cannibalization-finder",
              label: "Keyword Cannibalization Finder",
              why: "Audit existing Search Console data before publishing new KGR spokes to make sure you don't overlap live URLs.",
            },
            {
              slug: "seo-content-brief-generator",
              label: "SEO Content Brief Generator",
              why: "Turn your verified KGR shortlist into structured H2/H3 outlines with target entities and FAQs.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Long-Tail KGR & LinkedIn Affinity",
          intro:
            "Copy ready-to-use prompts to uncover underserved 4-to-6 word search queries and sharpen your LinkedIn profile's keyword positioning.",
          cards: [
            {
              badge: "LONG-TAIL SEEDS",
              title: "Keyword Research & Long-Tail Discovery Prompts",
              desc: "Uncover ultra-specific problem-solving, template, and calculator modifiers that large publishers overlook.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "Generate 25 specific 4-to-6 word long-tail keyword candidates in [Niche] with low title competition and clear commercial or practical intent...",
              href: "/prompts/keyword-research-prompts",
              cta: "Open Keyword Prompts",
            },
            {
              badge: "LINKEDIN AFFINITY",
              title: "LinkedIn Personal Branding & B2B Prompts",
              desc: "Rewrite your Headline, About summary, and Experience bullets to raise weighted keyword affinity without sounding robotic.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              snippet:
                "Optimize my LinkedIn Headline and 150-word About section to naturally reflect these 4 specialty keywords with strong buyer clarity...",
              href: "/prompts/linkedin-personal-branding-b2b-prompts",
              cta: "Open LinkedIn Prompts",
            },
            {
              badge: "TOPIC CLUSTERS",
              title: "Topic Clustering & Topical Authority Prompts",
              desc: "Organize KGR < 0.25 winners into cohesive hub-and-spoke clusters that build authority toward higher-volume pillars.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Group these 30 KGR candidates into non-overlapping spoke articles and assign internal link anchors back to my core pillar...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Turn Low-Competition Keywords Into Measurable Traffic",
          intro:
            "Learn how to validate long-tail ideas, track early Search Console momentum, and scale your content stack.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: From Shortlist to Rankings",
              summary:
                "Follow a step-by-step system for validating SERP intent, clustering overlapping KGR terms, and publishing high-converting guides.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings for New Long-Tail Posts",
              summary:
                "Track early impressions, indexing speed, and position climbs after publishing KGR < 0.25 articles.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free AI SEO Stack for Solo Founders & Lean Content Teams",
              summary:
                "Combine KGR filtering, intent checks, and Studio workflows to punch above your domain authority.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Keyword Golden Ratio (KGR) & Affinity FAQ"
        faqs={faqs}
      />
    </>
  );
}
