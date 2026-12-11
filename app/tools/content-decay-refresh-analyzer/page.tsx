import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ContentDecayRefreshAnalyzerClient from "@/features/content-decay-refresh-analyzer/ContentDecayRefreshAnalyzerClient";

const pageUrl = "https://doitwithai.tools/tools/content-decay-refresh-analyzer";
const title =
  "Free Content Decay & GSC Refresh Priority Analyzer | Fix Traffic Drops";
const description =
  "Analyze Google Search Console page comparisons to separate true ranking content decay from AI Overview CTR compression and seasonality. Export CSV & DOCX refresh briefs.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "AI SEO · Content Decay & GSC Refresh",
  ctaText: "Diagnose Traffic Drops Free.",
  features: "True Decay vs. AI CTR,0–100 Priority Score,CSV & DOCX Briefs",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "content decay analyzer",
    "gsc content refresh priority tool",
    "fix organic traffic drops seo",
    "ai overview ctr compression vs content decay",
    "seo content refresh playbook 2026",
    "google search console decay audit",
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
    question: "How does this tool separate true content decay from AI Overview CTR loss?",
    answer:
      "When both your average position worsens (for example, #2.3 to #6.8) and clicks fall, your page is experiencing True Ranking Decay. When your average position and impressions hold steady (for example, #1.9 to #2.1) while clicks decline, a new SERP feature or AI Overview is compressing click-through rate.",
  },
  {
    question: "Why shouldn't I rewrite an entire article if it only has SERP CTR compression?",
    answer:
      "If your URL still holds Position #1 or #2, tearing apart the body structure risks disrupting stable rankings. Instead, sharpen your Title Tag hook, refresh outdated year tokens, and add a 50-word answer-first summary box to win the AI Overview citation.",
  },
  {
    question: "What date range should I export from Google Search Console to spot decay?",
    answer:
      "Compare the last 3 months against the same 3-month period a year earlier (year-over-year) to filter out normal seasonal dips, or compare the last 90 days against the previous 90 days for rapid post-core-update triage.",
  },
  {
    question: "How is the 0–100 Refresh Priority Score calculated?",
    answer:
      "It weights total lost click volume, percentage click drop, magnitude of average position decline, and stale year tokens (2021–2025) so your editorial team refreshes the highest-ROI pages first.",
  },
  {
    question: "Should I change the URL slug when updating an outdated year like '-2024'?",
    answer:
      "Avoid changing an established URL slug unless you set up a permanent 301 redirect and update every internal link. Updating the <title>, H1, body proof, and dateModified schema while preserving the evergreen URL is usually safest.",
  },
  {
    question: "Should I change the 'Last Updated' date on every refreshed post?",
    answer:
      "Update the visible 'Last Updated' date and dateModified schema only after making substantive improvements (fresh stats, new sections, updated screenshots, or fixed intent gaps). Cosmetic date bumps without real edits are ignored by search engines.",
  },
  {
    question: "How long does organic traffic take to recover after a content refresh?",
    answer:
      "Initial impression and secondary-query lifts often appear within 2 to 4 weeks after recrawling and adding contextual internal links, while full click and ranking recovery typically materializes over 45 to 60 days.",
  },
  {
    question: "What files can I export for my writers or SEO clients?",
    answer:
      "You can export a prioritized CSV refresh queue for Airtable, Asana, or Google Sheets, or download a formatted Word (.docx) Content Refresh Action Plan with editable per-URL playbook steps.",
  },
];

export default function ContentDecayRefreshAnalyzerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Content Decay & GSC Refresh Priority Analyzer",
        alternateName: [
          "Content Decay Analyzer",
          "GSC Refresh Priority Calculator",
          "Organic Traffic Drop Diagnostic Tool",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Diagnose Google Search Console CSV exports into True Ranking Decay, AI Overview CTR Compression, or Seasonality",
          "Score every declining URL from 0–100 by recoverable clicks, position loss, and stale year tokens",
          "Edit per-URL refresh playbook steps inline inside the browser with zero data uploaded",
          "Export prioritized refresh queues to CSV or formatted Word (.docx) Content Refresh Action Plans",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to diagnose content decay and prioritize SEO content refreshes in GSC",
        description:
          "Import a Google Search Console page comparison CSV, separate ranking drops from AI CTR compression, and export an editorial refresh plan in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Export a GSC Pages comparison CSV (90d YoY or previous period)",
            text: "Open Google Search Console Performance, compare two date ranges on the Pages tab, and paste or upload the CSV into the workspace.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Triage root causes: True Decay vs. CTR Compression vs. Seasonality",
            text: "Filter declining URLs by diagnosis and inspect each URL's 0–100 Refresh Priority Score and stale-year flags.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Customize refresh steps and export CSV or DOCX briefs",
            text: "Tailor per-URL action items and download your prioritized CSV queue or Word (.docx) Content Refresh Action Plan.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Content Decay & Refresh Analyzer", item: pageUrl },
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
        slug="content-decay-refresh-analyzer"
        title="Content Decay & GSC Refresh Priority Analyzer"
        description="Diagnose why pages lost organic traffic. Separate true ranking decay from AI Overview CTR compression and seasonality, then export a prioritized content refresh queue."
        categoryLabel="On-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <ContentDecayRefreshAnalyzerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="content-decay-refresh-analyzer"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 GSC Content Decay Triage",
          heading: "How Do You Tell True Content Decay Apart From AI Overview CTR Drops?",
          body: "Compare 90-day Google Search Console page data year-over-year: if both clicks and average position dropped, you have True Ranking Decay that needs a substantive content refresh, intent realignment, and fresh internal links. If position and impressions stayed flat while clicks fell, AI Overviews or SERP features compressed CTR—fix the Title hook and add a 50-word citation box without breaking the body.",
        }}
        workflow={{
          eyebrow: "3-Step GSC Refresh Triage",
          heading: "Turn Declining Search Console Pages Into a Prioritized Recovery Queue",
          intro:
            "Reclaiming a page that slipped from #2 to #7 is faster and higher-ROI than publishing from scratch—provided you fix the actual root cause.",
          steps: [
            {
              num: "1",
              title: "Paste or Upload GSC Comparison CSV",
              body: "Import your Google Search Console Pages comparison (Previous vs. Current Clicks, Impressions, and Position) locally in your browser.",
            },
            {
              num: "2",
              title: "Separate Decay From CTR Compression",
              body: "Review automated root-cause tags, stale 2021–2025 year alerts, and 0–100 Refresh Priority Scores ranked by recoverable clicks.",
            },
            {
              num: "3",
              title: "Export Editable CSV & DOCX Briefs",
              body: "Customize per-URL playbook tasks inline and download a ready-to-assign CSV tracker or Word (.docx) refresh plan.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Root-Cause SEO Recovery",
          heading: "Why SEO Leads Triage Declining URLs Here Before Assigning Rewrites",
          intro:
            "Blindly rewriting every traffic-losing URL wastes budget and can actually tank pages that only had a seasonal or CTR dip.",
          items: [
            {
              title: "True Decay vs. AI CTR Separation",
              body: "Cross-references clicks, impressions, and average position deltas so you apply full rewrites only where rankings genuinely fell.",
              accent: "blue",
            },
            {
              title: "Stale Year & Recoverable-Click Scoring",
              body: "Flags outdated year tokens and scores each URL from 0–100 so commercial pages losing high-value clicks jump to the front.",
              accent: "emerald",
            },
            {
              title: "Client-Ready CSV & DOCX Action Plans",
              body: "Lets you edit refresh checklists inline and export clean spreadsheets or Word briefs with zero login or cloud upload.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Traffic Drop Diagnosis Matrix",
          heading: "Matching the Exact SEO Fix to Each Google Search Console Pattern",
          intro:
            "Read clicks, impressions, and average position together—impressions alone can mislead you when rankings stay steady.",
          headers: [
            "GSC Metric Pattern",
            "Root-Cause Diagnosis",
            "Correct SEO Action",
            "What NOT to Do",
          ],
          rows: [
            [
              "Position worsened + Clicks down",
              "True Ranking Decay",
              "Full content refresh: fill SERP gaps, update stats, add internal links",
              "Don't just bump the publish date without real edits",
            ],
            [
              "Position steady + Impressions steady + Clicks down",
              "AI Overview / SERP CTR Compression",
              "Test stronger Title hook + add 50-word AEO answer box below H1",
              "Don't overhaul body structure on a #1–#2 ranking page",
            ],
            [
              "Position steady + Impressions down + Clicks down",
              "Seasonality or Demand Shift",
              "Verify YoY trend; hold steady or expand into adjacent evergreen queries",
              "Don't panic-delete or redirect a healthy seasonal earner",
            ],
            [
              "Multiple URLs swapping positions for same query",
              "Internal Keyword Cannibalization",
              "Consolidate overlapping posts and 301 redirect the weaker URL",
              "Don't refresh both competing pages independently",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Content Refresh Playbook",
          heading: "High-ROI Refresh Habits vs. Traffic-Destroying Mistakes",
          practicesTitle: "How to Recover Lost Rankings in 45–60 Days",
          practices: [
            {
              title: "Prioritize Commercial Value Over Raw Vanity Clicks",
              body: "A comparison or service page losing 60 bottom-of-funnel clicks is usually worth refreshing before a broad glossary post losing 600 clicks.",
            },
            {
              title: "Weave Page-2 Queries (Positions 11–20) Into New H2s",
              body: "Inspect the declining URL's GSC queries to spot rising secondary subtopics, then add concise, data-backed sections answering them.",
            },
            {
              title: "Inject Fresh Contextual Internal Links After Publishing",
              body: "Point 2–3 new contextual links from your strongest topical hub pages to the refreshed URL to accelerate Googlebot recrawling and equity flow.",
            },
            {
              title: "Compare Against Today's Top-3 Live Competitors",
              body: "Search intent evolves every year—audit what current top-3 pages include (tables, tools, updated benchmarks) that your older draft lacks.",
            },
          ],
          mistakesTitle: "Content Refresh Mistakes to Avoid",
          mistakes: [
            "Changing an established URL slug to strip '-2024' without a clean 301 redirect and internal link cleanup.",
            "Faking a 'Last Updated' date bump with zero substantive additions, which Google routinely ignores.",
            "Pruning or deleting decaying pages without checking for high-authority backlinks or assisted conversions first.",
            "Rewriting a Position #1 article from scratch when the only issue was an AI Overview compressing CTR.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel:
            "Google Search Central: Creating Helpful, Reliable, People-First Content",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Content Refresh & AI SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Content Decay Analyzer",
          heading: "Six Practical Organic Traffic Recovery Workflows",
          items: [
            {
              title: "In-House SEO Managers Running Quarterly Audits",
              body: "Upload 90-day YoY GSC exports every quarter to catch slow ranking slides before they hit quarterly pipeline numbers.",
            },
            {
              title: "B2B SaaS Editorial Leads Defending BOFU Pages",
              body: "Spot declining 'best tools' and comparison pages early so updated pricing and features ship before competitors take #1.",
            },
            {
              title: "Content Agencies Building Client Refresh Sprints",
              body: "Export clean DOCX Content Refresh Action Plans that justify monthly refresh retainers with clear click-recovery math.",
            },
            {
              title: "Niche Publishers Diagnosing AI Overview Impact",
              body: "Prove to stakeholders which drops came from ranking loss versus AI Overview CTR compression on #1–#2 terms.",
            },
            {
              title: "E-Commerce & Buying-Guide Editors",
              body: "Flag seasonal buying guides carrying stale year tokens in titles or slugs ahead of peak shopping quarters.",
            },
            {
              title: "Solo Bloggers & Founders Maximizing Limited Time",
              body: "Focus 2 hours a week on the top 3 highest-scoring decaying URLs instead of guessing what to update next.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & AI Content Writer",
          headline: "Execute Your Top Content Refreshes End-to-End in One Workspace",
          description:
            "Once you've identified your highest-priority decaying URLs, audit their current headings and semantic gaps in On-Page Studio, then draft refreshed sections inside AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit declining URLs for thin sections, heading gaps, and outdated intent alignment",
            "Draft fresh 2026 sections, tables, and answer-first intros in AI Content Writer",
            "Discover rising secondary keywords to weave into refreshed H2s in Keyword Studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your GSC Recovery Workflow With 6 Related Free Tools",
          intro:
            "Pair content decay diagnostics with CTR optimization, striking-distance wins, cannibalization checks, and fresh evidence audits.",
          tools: [
            {
              slug: "gsc-ctr-optimizer",
              label: "GSC CTR Optimizer",
              why: "Benchmark CTR-compressed URLs against expected curves and rewrite Title/Meta hooks to recover lost clicks.",
            },
            {
              slug: "gsc-striking-distance-finder",
              label: "GSC Striking Distance Finder",
              why: "Find near-page-one queries (Positions 8–20) to fold into your content refreshes for fast traffic gains.",
            },
            {
              slug: "keyword-cannibalization-finder",
              label: "Keyword Cannibalization Finder",
              why: "Check whether two pages on your own domain are competing for the same query before rewriting either one.",
            },
            {
              slug: "ai-article-summarizer",
              label: "AI Article Summarizer",
              why: "Add a crisp 50-word Google AI Overview summary box beneath the H1 on CTR-compressed #1–#2 articles.",
            },
            {
              slug: "content-evidence-review",
              label: "Content Evidence Review",
              why: "Audit outdated statistics, broken citations, and unsupported claims inside decaying posts during your refresh.",
            },
            {
              slug: "internal-link-opportunity-finder",
              label: "Internal Link Opportunity Finder",
              why: "Find high-authority hub pages to link straight into your freshly updated URLs for faster recrawling.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Content Refreshes & Traffic Recovery",
          intro:
            "Use structured prompts to diagnose intent drift, fill competitor gaps, and upgrade legacy articles for AI Overviews.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Content Refresh Prompts",
              desc: "Compare a decaying draft against current top-3 SERP intent and generate targeted section upgrades.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Compare our existing article outline against today's 2026 search intent for [Keyword] and identify 3 missing H2 sections and outdated claims to replace...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) CTR Recovery Prompts",
              desc: "Add answer-first summary boxes and structured tables to win citations on CTR-compressed queries.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Rewrite the lead introduction of this #2-ranking article into a 50-word citation-ready answer box without altering the core H2 structure...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Internal Link Recovery Prompts",
              desc: "Strengthen refreshed pillar articles with fresh contextual internal links from supporting cluster posts.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Suggest 5 natural contextual internal link placements from our existing cluster articles pointing to our freshly updated [Topic] guide...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Content Refreshes, GSC Diagnostics & Ranking Recovery",
          intro:
            "Read practical guides on turning Search Console data into repeatable organic traffic gains.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Track Google Keyword Rankings & Post-Refresh Recovery",
              summary:
                "Monitor 2-to-8 week impression and click rebounds cleanly after shipping your content refresh sprint.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Defending Existing Rankings",
              summary:
                "Balance net-new publishing with systematic refreshes of high-value pages slipping down the SERP.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser GSC & Content Refresh Toolkit",
              summary:
                "Diagnose content decay, optimize CTR, uncover striking-distance queries, and audit evidence free.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Content Decay & GSC Refresh Analyzer FAQs"
        faqs={faqs}
      />
    </>
  );
}
