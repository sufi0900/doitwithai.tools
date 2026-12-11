import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import GscCtrOptimizerClient from "@/features/gsc-ctr-optimizer/GscCtrOptimizerClient";

const pageUrl = "https://doitwithai.tools/tools/gsc-ctr-optimizer";
const title =
  "Free GSC CTR Benchmark & Snippet Click-Loss Calculator | SEO CTR Tool";
const description =
  "Import your Google Search Console CSV to compare observed CTR against organic and AI Overview position curves, calculate lost monthly clicks, and generate high-CTR title rewrites.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "AI SEO · GSC CTR Optimization",
  ctaText: "Recover Lost GSC Clicks Free.",
  features: "3 CTR Curves,Click-Loss Math,Title & Meta A/B Pack",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "gsc ctr optimizer",
    "google search console ctr benchmark calculator",
    "high impressions low clicks seo fix",
    "ai overview ctr compression calculator",
    "seo title tag ab testing tool",
    "organic ctr curve positions 1 to 20",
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
    question:
      "How does the GSC CTR Benchmark & Click-Loss Calculator work?",
    answer:
      "It compares the observed click-through rate (CTR) of each query or page in your Google Search Console export against mathematical position benchmark curves (Positions 1–20) and calculates how many extra monthly clicks you would capture by bringing underperforming snippets up to benchmark.",
  },
  {
    question: "Why are there 3 different CTR benchmark curves?",
    answer:
      "Organic CTR varies heavily by SERP layout in 2026. Standard non-branded informational SERPs follow a classic curve (~27.6% at Position #1), SERPs with Google AI Overviews experience compressed click rates (~19.5% at Position #1), and interactive tool queries often earn higher top-3 click share.",
  },
  {
    question:
      "Why does my page have thousands of GSC impressions but almost zero clicks?",
    answer:
      "High impressions with near-zero clicks usually come from two distinct root causes: either the URL is averaging Positions 20–50 (Pages 3–5) where fewer than 0.3% of searchers scroll, or it ranks #1–#5 on a broad informational query absorbed by a Google AI Overview without a strong click incentive.",
  },
  {
    question: "Which pages should I prioritize for title tag testing?",
    answer:
      "Prioritize pages already ranking in Positions #1 through #6 with high impressions and a steep negative CTR gap. Because these URLs already hold Page 1 authority, sharpening their Title Tag and Meta Description hook produces immediate click lifts without waiting for new backlinks.",
  },
  {
    question:
      "Will changing my title tag hurt my existing #1–#3 rankings?",
    answer:
      "Keep your primary target keyword intact near the front of the title and test only the value hook (year token, concrete number, free/template angle, or outcome promise). Avoid stripping the core query phrase or rewriting the body H1/H2 structure on already top-ranking pages.",
  },
  {
    question: "How long should I run a Title & Meta CTR test in Search Console?",
    answer:
      "Give Googlebot a few days to recrawl and reflect the updated snippet, then compare 14 to 28 full days of post-change CTR against the prior 14 to 28 days—making sure average position stayed stable during the test window.",
  },
  {
    question: "Does this tool upload my Search Console CSV to an external server?",
    answer:
      "No. Your CSV rows are parsed and modeled locally in your browser tab so client or proprietary Search Console performance data stays private.",
  },
  {
    question: "What files can I download?",
    answer:
      "You can export a prioritized CSV sorted by recoverable monthly clicks or download an editable Word (.docx) Title & Snippet A/B Test Pack ready to hand off to editors or clients.",
  },
];

export default function GscCtrOptimizerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools GSC CTR Benchmark & Snippet Click-Loss Calculator",
        alternateName: [
          "GSC CTR Optimizer",
          "Organic CTR Click-Loss Calculator",
          "Google Search Console Snippet A/B Test Generator",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Compare GSC observed CTR against Standard, AI Overview Compressed, and High-Intent Tool curves",
          "Calculate exact recoverable monthly clicks per query or page",
          "Generate 3 editable high-CTR title hook variants and meta description drafts per row",
          "Export prioritized CSV and editable Word (.docx) Title & Snippet A/B Test Packs",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Find and Fix Low-CTR Pages Using Google Search Console Data",
        description:
          "Upload a GSC Queries or Pages CSV, benchmark CTR against expected position curves, and ship stronger title hooks.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Export your GSC Queries or Pages CSV",
            text: "Open Google Search Console Performance → Search results, select a clean 28- or 90-day window, export CSV, and upload or paste it into the workspace.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Select the matching SERP CTR benchmark curve",
            text: "Choose Standard Non-Branded, AI-Overview Compressed, or High-Intent Tool curves to quantify true click loss without inflated expectations.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Refine & export your Title and Meta A/B Test Pack",
            text: "Edit the 3 generated title hook variants per underperforming row, preview pixel width, and export CSV or DOCX for deployment.",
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
            name: "GSC CTR Optimizer",
            item: pageUrl,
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
    <div className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="gsc-ctr-optimizer"
        title="GSC CTR Benchmark & Snippet Click-Loss Calculator"
        description="Compare your Google Search Console CTR against organic position curves, quantify exact lost monthly clicks, and generate high-converting title & meta description test variants."
        categoryLabel="On-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <GscCtrOptimizerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="gsc-ctr-optimizer"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading:
            "How to Recover Lost Organic Clicks From High-Impression GSC Queries",
          body: "Ranking #1–#5 with below-benchmark CTR means thousands of searchers see your snippet and choose a competitor or stop at an AI Overview. Benchmarking your Google Search Console CSV against realistic 2026 position curves isolates the exact URLs leaking the most clicks so targeted Title Tag and Meta Description tests produce immediate traffic lifts.",
        }}
        workflow={{
          eyebrow: "3-Step CTR Recovery Workflow",
          heading: "Turn Existing Page-1 Impressions Into Measurable Clicks",
          intro:
            "Stop guessing which titles to rewrite—let click-loss math rank your highest-ROI snippet tests automatically.",
          steps: [
            {
              num: "01",
              title: "Import Your GSC CSV Export",
              body: "Upload or paste your Queries or Pages CSV from Google Search Console (Query/Page, Clicks, Impressions, CTR, Position) locally in your browser.",
            },
            {
              num: "02",
              title: "Choose Your 2026 SERP Curve",
              body: "Toggle between Standard Non-Branded, AI-Overview Compressed, and High-Intent Tool curves to calculate realistic recoverable monthly clicks.",
            },
            {
              num: "03",
              title: "Ship Editable Title & Meta Tests",
              body: "Customize 3 proven title hook formulas per underperforming row and export a ready-to-execute CSV or Word (.docx) A/B Test Pack.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why SEOs Prioritize CTR First",
          heading: "Fastest Organic Traffic Wins Without Waiting for New Backlinks",
          intro:
            "Improving a #2-ranking snippet from 2.1% to 5.5% CTR more than doubles traffic on a URL Google already trusts.",
          items: [
            {
              title: "3 Realistic 2026 Position Curves",
              body: "Accounts for Google AI Overview CTR compression so you never chase unattainable 2019-era benchmarks on informational queries.",
              accent: "blue",
            },
            {
              title: "Ranked by Recoverable Clicks",
              body: "Sorts opportunities by total lost monthly clicks—not raw CTR percentages—so high-impression Page 1 leaks surface immediately.",
              accent: "orange",
            },
            {
              title: "3 Editable Title Hook Formulas",
              body: "Drafts bracketed data hooks, outcome-driven hooks, and specificity variants alongside fresh meta descriptions you can export to DOCX.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 GSC High-Impression Diagnostic Matrix",
          heading:
            "Diagnosing Why High-Impression Queries Have Low Click-Through Rates",
          intro:
            "Not every low-CTR row needs a title rewrite—separate true Page-1 snippet leaks from AI Overview absorption and deep-page impressions first.",
          headers: [
            "GSC Position & CTR Pattern",
            "Root Cause",
            "Highest-ROI Fix",
            "What to Avoid",
          ],
          rows: [
            [
              "Pos #1–#5 · CTR well below Standard curve",
              "Weak, generic, or truncated Title & Meta hook",
              "Test concrete numbers, year/freshness, and outcome-first titles",
              "Don't rewrite the entire article body when rankings are already strong",
            ],
            [
              "Pos #1–#5 · Broad 'what/how' query · Steep CTR drop",
              "Google AI Overview zero-click absorption",
              "Add interactive tools, comparison tables, or templates worth clicking for",
              "Don't panic over generic definition queries that rarely convert",
            ],
            [
              "Pos #6–#10 · Moderate impressions · Low CTR",
              "Below-the-fold visibility + title mismatch",
              "Sharpen intent alignment in title + add internal links to push top-3",
              "Don't judge CTR against Position #1 benchmarks",
            ],
            [
              "Pos #20–#50 · High impressions · Near-0% CTR",
              "Page 3–5 visibility where <0.3% of users scroll",
              "Upgrade content depth, target fan-out sub-queries, and build links",
              "Don't waste time A/B testing titles before reaching Page 1",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Title & Snippet Testing Playbook",
          heading: "High-Converting Snippet Habits vs. CTR-Killing Mistakes",
          practicesTitle: "How to Win Clicks on Crowded 2026 SERPs",
          practices: [
            {
              title: "Front-Load the Exact Query + Differentiated Value",
              body: "Place the primary keyword within the first 35–40 characters so searchers confirm relevance instantly, then follow with a concrete differentiator (free tool, 2026 data, template).",
            },
            {
              title: "Offer Something an AI Overview Cannot Replace",
              body: "Signal calculators, downloadable checklists, live benchmarks, or verified comparison tables directly in the title to earn clicks even below AI answers.",
            },
            {
              title: "Check Pixel Width Before Deploying",
              body: "Keep titles under ~580–600px (roughly 52–60 characters) so Google doesn't truncate your value proposition or rewrite it with your H1.",
            },
            {
              title: "Log Every Change Date for Clean 28-Day Measurement",
              body: "Record exact deployment dates and compare 28 days before vs. 28 days after while checking that average position remained stable.",
            },
          ],
          mistakesTitle: "CTR Optimization Mistakes to Avoid",
          mistakes: [
            "Using clickbait titles that don't match the page content—causing instant pogo-sticking and engagement drops.",
            "Dropping the core ranking keyword from a Position #1–#3 title tag during a creative rewrite.",
            "Comparing branded and non-branded queries on the same CTR curve without filtering brand terms first.",
            "Changing 50 titles, H1s, and body sections simultaneously so you cannot isolate what drove the lift.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/appearance/title-link",
          sourceLabel:
            "Google Search Central: Influencing Your Title Links in Search Results",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore CTR & AI Search Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This GSC CTR Optimizer",
          heading: "Six High-Leverage Click-Recovery Workflows",
          items: [
            {
              title: "In-House SEO Leads Running Monthly CTR Sprints",
              body: "Export the top 100 GSC pages each month, isolate the top 10 click leaks, and ship clean title tests in one afternoon.",
            },
            {
              title: "SaaS Growth Teams Protecting Commercial Landing Pages",
              body: "Benchmark high-intent comparison and feature pages where even a +2% CTR gain drives direct demo signups.",
            },
            {
              title: "SEO Agencies Delivering Quick 30-Day Client Wins",
              body: "Hand clients a polished Word (.docx) Title & Snippet A/B Test Pack showing exact recoverable monthly clicks.",
            },
            {
              title: "Publishers Adapting to Google AI Overviews",
              body: "Switch to the AI-Overview Compressed curve to set honest leadership expectations and focus on clickable value hooks.",
            },
            {
              title: "Tool & Directory Builders Scaling Programmatic Pages",
              body: "Spot weak title templates across dozens of tool or template pages and roll out a winning formula site-wide.",
            },
            {
              title: "Solo Bloggers Maximizing Existing Rankings",
              body: "Double traffic on Page-1 posts you already wrote without spending weeks drafting net-new content.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & AI Content Writer",
          headline: "Audit Underperforming Pages & Upgrade Snippets in One Workspace",
          description:
            "After identifying your biggest GSC click leaks, inspect live title-to-H1 alignment and semantic gaps in On-Page Studio, or add click-worthy comparison tables in AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit title tags, meta descriptions, and heading alignment on your top click-leaking URLs",
            "Add interactive-style comparison tables and answer boxes that earn clicks below AI Overviews",
            "Track adjacent high-intent queries in Keyword Studio to sharpen snippet positioning",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Snippet Optimization Stack With 6 Free Tools",
          intro:
            "Preview pixel widths, craft extra headline variants, diagnose decay, and capture striking-distance wins.",
          tools: [
            {
              slug: "serp-rich-result-preview-generator",
              label: "SERP & Rich Result Preview",
              why: "Check desktop and mobile pixel widths before publishing your new title and meta description variants.",
            },
            {
              slug: "meta-title-generator",
              label: "Meta Title Generator",
              why: "Generate additional high-CTR title angles tailored to commercial, informational, or comparison intent.",
            },
            {
              slug: "meta-description-generator",
              label: "Meta Description Generator",
              why: "Pair winning titles with benefit-led meta descriptions that reinforce why searchers should click.",
            },
            {
              slug: "content-decay-refresh-analyzer",
              label: "Content Decay & Refresh Analyzer",
              why: "Confirm whether a traffic drop is pure CTR compression or true ranking decay before choosing your fix.",
            },
            {
              slug: "gsc-striking-distance-finder",
              label: "GSC Striking Distance Finder",
              why: "Surface Page-2 and bottom-of-Page-1 queries (Positions 8–20) ready to climb into higher-CTR slots.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Structure concise answer blocks to capture Position 0 and AI Overview citations alongside strong blue-link CTR.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for High-CTR Titles & AI-Era Snippets",
          intro:
            "Use proven copywriting and AEO prompts to test stronger SERP hooks without losing keyword relevance.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & High-CTR Title Prompts",
              desc: "Generate 5 differentiated title tag and meta description test variants anchored to real search intent.",
              image:
                "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write 5 click-worthy SEO title tags under 58 characters for [Keyword] that keep the exact query front-loaded and test 5 distinct value hooks...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) CTR Defense Prompts",
              desc: "Add click-incentive tables, calculators, and answer-first boxes so searchers still click through from AI SERPs.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Suggest 3 concrete click incentives (tables, downloadable templates, or calculators) to add to this #2-ranking guide facing AI Overview CTR compression...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "KEYWORD RESEARCH",
              title: "Search Intent & Commercial Modifier Prompts",
              desc: "Spot bottom-of-funnel fan-out modifiers that earn higher click share than broad informational queries.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "Extract 10 high-intent commercial and comparison modifiers around [Topic] that are less likely to be fully answered by zero-click AI summaries...",
              href: "/prompts/keyword-research-seo-prompts",
              cta: "Open Keyword Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Turn Google Search Console Data Into Compounding Clicks",
          intro:
            "Learn how to run clean snippet experiments, interpret AI-era CTR shifts, and measure ranking gains accurately.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Track Google Keyword Rankings & CTR Experiments",
              summary:
                "Measure 14-to-28 day CTR lifts cleanly in Search Console without confusing position swings for title wins.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title:
                "What to Do After Keyword Research: Optimizing Existing Page-1 Winners",
              summary:
                "Prioritize CTR recovery on your highest-impression pages before investing months into cold new topics.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Search Console & On-Page Optimization Suite",
              summary:
                "Benchmark CTR, find striking-distance queries, preview SERP snippets, and audit decay completely free.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="GSC CTR Benchmark & Click-Recovery FAQs"
        faqs={faqs}
      />
    </div>
  );
}
