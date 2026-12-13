import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import GscStrikingDistanceClient from "@/features/gsc-striking-distance/GscStrikingDistanceClient";

const pageUrl =
  "https://doitwithai.tools/tools/gsc-striking-distance-finder";
const title = "Free Striking Distance Keyword Finder for Search Console";
const description =
  "Upload a Google Search Console CSV or ZIP export to find queries ranking at positions 8–20 with high impressions and low CTR. Runs 100% in your browser with editable CSV action plans.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "Search Console SEO · Striking Distance Finder",
  ctaText: "Find Page-2 Quick Wins Free.",
  features: "Positions 8–20 Filter,100% Browser Private,Editable CSV Plans",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "striking distance keywords",
    "google search console keyword finder",
    "page 2 keywords seo",
    "low ctr queries positions 8 to 20",
    "search console csv analyzer",
    "seo quick win opportunity finder",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title,
    description:
      "Find page-two and bottom-of-page-one queries worth improving, straight from your Search Console CSV or ZIP export.",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description:
      "Turn a Google Search Console CSV into a prioritized list of striking-distance queries to push onto Page 1.",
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
    question: "Does this connect to my Google Search Console account?",
    answer:
      "No. You export a CSV or ZIP directly from Google Search Console yourself and load it into the tool. No OAuth permissions or API keys are required.",
  },
  {
    question: "Is my Search Console data uploaded anywhere?",
    answer:
      "No. The file is parsed and analyzed 100% inside your browser tab. Nothing is transmitted to an external server, and closing the tab discards it.",
  },
  {
    question: 'What does "estimated extra clicks" mean?',
    answer:
      "It is impressions multiplied by the gap between the target CTR you set and the query's current CTR (floored at zero). Treat it as a directional what-if metric for prioritizing work, not a guaranteed traffic forecast.",
  },
  {
    question: "Which Search Console export should I use?",
    answer:
      "Open Performance → Search results, pick a 28-day or 90-day range, and click Export → Download CSV. You can drop the full ZIP archive or an individual Queries.csv or Pages.csv file directly into the uploader.",
  },
  {
    question:
      "Why does a query's position here differ from my third-party rank tracker?",
    answer:
      "Search Console reports an impression-weighted average position across every device, country, and personalization state where your URL appeared. Rank trackers usually check one fixed city and device, so the two numbers rarely match identically.",
  },
  {
    question:
      "Should I target Positions 4–10 or Positions 11–20 first?",
    answer:
      "Start with Page 1 Bottom (Positions 8–10) for the fastest payoff—those URLs already cleared Google's Page 1 threshold and often jump into the Top 5 after tightening the title tag, adding a concise answer section, and pointing 2–3 contextual internal links.",
  },
  {
    question:
      "Why should I exclude branded queries when hunting striking-distance keywords?",
    answer:
      "Branded terms distort non-branded prioritization and usually need sitelinks or homepage fixes rather than editorial expansion. Use the exclude-terms filter to strip your brand name and focus strictly on net-new discovery queries.",
  },
  {
    question:
      "How many striking-distance queries should I optimize per sprint?",
    answer:
      "Pick 3 to 5 high-impression queries (or 2 to 3 pages grouping multiple striking-distance queries) per sprint, ship targeted updates, and re-export Search Console 3 to 6 weeks later to verify real click lift.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools Striking Distance Keyword Opportunity Finder",
      alternateName: [
        "GSC Striking Distance Finder",
        "Page 2 SEO Quick Wins Finder",
        "Search Console CSV Opportunity Analyzer",
      ],
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description,
      featureList: [
        "Find queries ranking at positions 8–20 (or custom 4–20 range) from a Search Console CSV or ZIP",
        "Filter by position zone, minimum impressions, and excluded brand terms",
        "Editable target CTR and directional estimated extra clicks",
        "Inline editable action plans that sync directly to your CSV export",
        "Automatic page-level grouping when exports include URLs",
        "100% local in-browser processing with zero server upload",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to Find and Win Striking Distance Keywords Using Google Search Console",
      description:
        "Export your Search Console CSV, isolate high-impression queries sitting at positions 8–20, and execute targeted page updates.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Export your Search Console CSV or ZIP",
          text: "In Google Search Console → Performance → Search results, pick a 28- or 90-day range, export CSV, and drop the ZIP or Queries.csv into the browser workspace.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Filter to striking-distance zones & exclude brand terms",
          text: "Set your position range (default 8–20, or 4–20), raise minimum impressions to cut noise, exclude branded queries, and set a realistic target CTR.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Customize action plans & export your sprint CSV",
          text: "Sort by estimated extra clicks, refine the inline next-step action for your top 3–5 queries or URLs, and export the shortlist as CSV.",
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
          name: "Striking Distance Keyword Finder",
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

export default function GscStrikingDistanceFinderPage() {
  return (
    <div className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="gsc-striking-distance-finder"
        title="GSC Striking Distance Keyword Opportunity Finder"
        description="Upload your Google Search Console CSV or ZIP export to surface high-impression queries already ranking in positions 8–20 that can reach top results with targeted updates."
        categoryLabel="Search Console SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <GscStrikingDistanceClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="gsc-striking-distance-finder"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading:
            "What Are Striking Distance Keywords in Google Search Console?",
          body: "Striking distance keywords are queries where your site already ranks in Positions 4–20 (especially Positions 8–20) with strong impressions but low click-through rates. Because Google already trusts those URLs enough to surface them near Page 1, targeted H2 expansion, sharper title alignment, and contextual internal links deliver faster traffic gains than net-new articles.",
        }}
        workflow={{
          eyebrow: "3-Step Quick-Win Workflow",
          heading: "Surface Your Fastest Page-1 SEO Wins in 90 Seconds",
          intro:
            "Turn raw first-party Search Console exports into a clean, prioritized optimization sprint—100% locally in your browser.",
          steps: [
            {
              num: "01",
              title: "Drop Your GSC CSV or ZIP",
              body: "Upload your Performance → Search results export directly in the browser. Zero OAuth login, zero server upload, and instant sample data to test.",
            },
            {
              num: "02",
              title: "Isolate High-Potential Zones",
              body: "Toggle between Page 1 Bottom (Pos 8–10) and Page 2 Top (Pos 11–20), exclude brand terms, and adjust minimum impressions and target CTR.",
            },
            {
              num: "03",
              title: "Edit Actions & Export Sprint CSV",
              body: "Customize inline next-step recommendations per query, spot URLs grouping multiple opportunities, and download a ready-to-assign CSV.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why First-Party GSC Data Beats Estimates",
          heading: "Built for Privacy, Speed & Actionable Prioritization",
          intro:
            "Third-party rank tools guess search demand; Search Console gives you real impressions your domain already earned.",
          items: [
            {
              title: "100% In-Browser Privacy",
              body: "Parses multi-thousand-row Search Console CSVs and ZIPs locally in your browser tab—ideal for agencies handling confidential client data.",
              accent: "blue",
            },
            {
              title: "Zone Splitting & Page Grouping",
              body: "Separates bottom-of-Page-1 (Pos 8–10) from Page-2 (Pos 11–20) queries and automatically highlights pages holding multiple quick wins.",
              accent: "orange",
            },
            {
              title: "Editable Action Plans Synced to CSV",
              body: "Tailor each query's concrete next step directly in the table, copy single-row writer briefs, or export the full sprint queue to CSV.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Striking-Distance Action Matrix",
          heading:
            "Matching the Right SEO Update to Each Striking-Distance Position Zone",
          intro:
            "A Position #8 query needs a different playbook than a Position #17 query—pick the lightest effective edit for each tier.",
          headers: [
            "Position Zone",
            "What It Signals",
            "Highest-ROI Action",
            "Typical Payoff Window",
          ],
          rows: [
            [
              "Positions 4–7 (Near Top-3)",
              "Strong relevance; losing clicks to top-3 hooks or AI Overviews",
              "Sharpen Title/Meta CTR hook + add 50-word answer box & table",
              "2 to 4 weeks",
            ],
            [
              "Positions 8–10 (Page 1 Bottom)",
              "Cleared Page 1 bar; needs minor depth + authority nudge",
              "Add 1 targeted H2 answering the query + 2–3 contextual internal links",
              "3 to 5 weeks",
            ],
            [
              "Positions 11–15 (Top of Page 2)",
              "Relevant URL missing subtopics or semantic entities",
              "Expand missing sections vs. top-3 SERP + tighten H1/title intent match",
              "4 to 6 weeks",
            ],
            [
              "Positions 16–20 (Mid Page 2)",
              "Partial match or wrong page type ranking by accident",
              "Check for cannibalization or spin out a dedicated page for the query",
              "6 to 8 weeks",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 GSC Striking-Distance Playbook",
          heading:
            "Smart Search Console Habits vs. Average-Position Traps",
          practicesTitle: "How to Push Page-2 Queries Into Top-3 Slots",
          practices: [
            {
              title: "Watch Out for GSC Average-Position Distortion",
              body: "Average position is impression-weighted across every device and country—check individual query rows rather than relying solely on a blended page average.",
            },
            {
              title: "Weight Opportunities by Commercial Funnel Value",
              body: "A Position #11 comparison or product-category query with 400 impressions often drives more pipeline than a broad Position #9 glossary query with 4,000 impressions.",
            },
            {
              title: "Add 2–3 Contextual Internal Links After Every Edit",
              body: "Point descriptive anchor links from your strongest related pillar pages straight to the updated URL so Googlebot recrawls and re-evaluates faster.",
            },
            {
              title: "Check Whether Two URLs Are Splitting the Query",
              body: "If a query bounces between Positions 9 and 16, verify in Search Console whether two competing pages on your own site are cannibalizing each other.",
            },
          ],
          mistakesTitle: "Striking-Distance Mistakes to Avoid",
          mistakes: [
            "Stuffing the exact striking-distance phrase unnaturally into every paragraph instead of answering the searcher's underlying sub-question.",
            "Optimizing 40 queries at once without logging baseline dates, making it impossible to measure what actually worked.",
            "Chasing low-impression queries (<100 impressions/90 days) when high-impression commercial pages are sitting at Positions 8–12.",
            "Forgetting to exclude branded queries before sorting by estimated extra clicks.",
          ],
          sourceUrl:
            "https://support.google.com/webmasters/answer/7576553",
          sourceLabel:
            "Google Search Console Help: Performance Report (Search Results)",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Search Console & AI SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Striking Distance Finder",
          heading: "Six High-ROI Search Console Quick-Win Workflows",
          items: [
            {
              title: "In-House SEO Teams Planning Biweekly Sprints",
              body: "Pull the top 5 Page-1-bottom and Page-2-top queries every two weeks to feed writers guaranteed quick-win updates.",
            },
            {
              title: "SEO Agencies Onboarding New Client Domains",
              body: "Run a 100% browser-private GSC export during week one to uncover fast 30-to-60 day traffic gains without waiting for link building.",
            },
            {
              title: "Content Editors Refreshing Pillar Guides",
              body: "Use the automatic page-level grouping view to see which existing articles sit on 5+ striking-distance sub-queries at once.",
            },
            {
              title: "B2B SaaS Growth Marketers Targeting BOFU Terms",
              body: "Filter by commercial keywords and exclude brand terms to push high-converting software queries from Page 2 into Top 5.",
            },
            {
              title: "E-Commerce Managers Optimizing Category Pages",
              body: "Identify product and collection terms hovering at Positions 8–15 that need sharper copy, FAQs, and internal cross-links.",
            },
            {
              title: "Solo Bloggers Scaling Traffic Without Publishing Daily",
              body: "Compound clicks by upgrading existing posts that already earn Google impressions instead of starting from zero every week.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Keyword Studio & On-Page Studio",
          headline: "Turn Your Striking-Distance Shortlist Into Published Page-1 Wins",
          description:
            "Once you've exported your top Positions 8–20 queries, cluster related subtopics in Keyword Studio, inspect missing on-page entities in On-Page Studio, and draft upgraded sections in AI Content Writer.",
          primaryHref: "/studio/keywords",
          primaryLabel: "Open Keyword Studio",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Group striking-distance queries into clean page-level update briefs in Keyword Studio",
            "Audit target URLs for missing headings, semantic gaps, and internal link opportunities",
            "Draft concise, citation-ready H2 sections directly inside AI Content Writer",
          ],
          quickLinks: [
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Pair Striking-Distance Wins With 6 Related Free SEO Tools",
          intro:
            "Move smoothly from Search Console discovery to CTR optimization, cannibalization checks, semantic gap fills, and internal linking.",
          tools: [
            {
              slug: "gsc-ctr-optimizer",
              label: "GSC CTR Optimizer",
              why: "Benchmark and rewrite Title/Meta hooks once your striking-distance queries reach Positions 1–6.",
            },
            {
              slug: "content-decay-refresh-analyzer",
              label: "Content Decay & Refresh Analyzer",
              why: "Check whether a Position 12 URL is climbing for the first time or decaying down from an earlier Top-3 rank.",
            },
            {
              slug: "keyword-cannibalization-finder",
              label: "Keyword Cannibalization Finder",
              why: "Verify that two overlapping pages aren't fighting for the same Page-2 query before expanding either URL.",
            },
            {
              slug: "internal-link-opportunity-finder",
              label: "Internal Link Opportunity Finder",
              why: "Discover contextual internal links from high-authority hubs to push striking-distance URLs onto Page 1.",
            },
            {
              slug: "semantic-entity-gap-analyzer",
              label: "Semantic Entity Gap Analyzer",
              why: "Identify the exact subtopics and entities top-3 competitors cover that your Page-2 article is missing.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Audit headings, intent alignment, and snippet readiness on your target URL before shipping updates.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Pushing Page-2 Queries Onto Page 1",
          intro:
            "Use structured prompts to expand thin H2s, bridge semantic gaps, and strengthen internal linking around striking-distance terms.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page Expansion & Refresh Prompts",
              desc: "Weave 3–5 striking-distance sub-queries naturally into an existing article without bloating or keyword-stuffing.",
              image:
                "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Integrate these 4 Google Search Console striking-distance queries (Positions 9–16) into our existing article by drafting 2 concise H2 sections and a comparison table...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Internal Linking Prompts",
              desc: "Decide when a Page-2 query belongs as an H2 upgrade versus its own dedicated cluster article.",
              image:
                "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Classify these 15 striking-distance GSC queries into (a) expand existing URL vs. (b) create a dedicated supporting cluster page, with anchor text suggestions...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "KEYWORD RESEARCH",
              title: "Keyword Research & Search Intent Prompts",
              desc: "Uncover the exact search intent behind stubborn Page-2 terms so your updated format matches what Google rewards.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "Analyze the search intent and expected content format (checklist, calculator, comparison table, or step-by-step guide) for these 10 Page-2 queries...",
              href: "/prompts/keyword-research-seo-prompts",
              cta: "Open Keyword Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Search Console Quick Wins & Ranking Growth",
          intro:
            "Learn how to prioritize Page-2 opportunities, track post-update lifts, and turn impressions into durable Page-1 traffic.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Track Google Keyword Rankings After Page-2 Updates",
              summary:
                "Verify 3-to-6 week position and click rebounds in Search Console after shipping your striking-distance sprint.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title:
                "What to Do After Keyword Research: Harvesting Existing Page-2 Equity",
              summary:
                "Combine net-new cluster publishing with systematic Page-2 harvesting for compounding organic growth.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Search Console & Quick-Win SEO Toolkit",
              summary:
                "Find striking-distance queries, benchmark CTR, audit decay, and map internal links completely free.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="GSC Striking Distance Keyword Finder FAQs"
        faqs={faqs}
      />
    </div>
  );
}
