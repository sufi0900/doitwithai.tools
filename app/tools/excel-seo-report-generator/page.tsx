import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ExcelSeoReportClient from "@/features/excel-seo-report-generator/ExcelSeoReportClient";

const pageUrl = "https://doitwithai.tools/tools/excel-seo-report-generator";
const title = "Free Excel SEO Tool & Website Analysis Report Generator";
const description =
  "Generate tested Excel & Google Sheets SEO formulas, Looker Studio calculated fields, and a print-ready executive website analysis report from your Search Console metrics in seconds.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "AI SEO · Excel Formulas, Looker Studio & Audit PDF",
  ctaText: "Formula. Analyze. Export.",
  features:
    "Excel & Sheets SEO Formulas,Looker Studio Fields,Print-Ready Audit Report",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "excel seo report generator",
    "google sheets seo formulas",
    "looker studio seo calculated fields",
    "website analysis report pdf generator",
    "agency monthly seo report template 2026",
    "search console excel audit formulas",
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
      "What does this free Excel SEO tool generate for Search Console exports?",
    answer:
      "It generates tested Excel and Google Sheets formulas for automatic Search Intent classification, Striking-Distance (Position 4–15) CTR underperformance flags, Keyword Golden Ratio (KGR) scoring, and Position Tier buckets—plus a print-ready executive SEO website analysis report.",
  },
  {
    question:
      "How do I build a Google Data Studio (Looker Studio) keyword ranking dashboard?",
    answer:
      "Connect your Google Search Console property to Looker Studio, click 'Add a Field', and paste the CASE WHEN calculated fields from the generator to group queries into Position Buckets (Top 3, Pos 4–10, Striking Distance 11–20) and Intent Tiers automatically.",
  },
  {
    question:
      "How can I export a clean SEO website analysis report PDF for a client or founder?",
    answer:
      "Enter your domain's Search Console summary, indexing snapshot, and top striking-distance keywords above, then click 'Print / Save PDF' or 'Export Report .MD' to generate an executive 30-60-90 day SEO roadmap.",
  },
  {
    question:
      "Why should SEO reports separate intentional exclusions from 'Crawled - currently not indexed' URLs?",
    answer:
      "In Google Search Console, 301 redirects and intentional noindex tags are normal housekeeping—not broken pages. Your report should focus engineering and editorial effort on 'Crawled - currently not indexed' URLs that need stronger Information Gain and internal links.",
  },
  {
    question:
      "Which Excel formula isolates the highest-ROI pages to update first?",
    answer:
      "Use the Striking-Distance CTR formula: filter for queries ranking in Positions 4 through 15 with at least 100 impressions and a CTR below 3%—upgrading the SEO title and H1 on those pages delivers the fastest click gains.",
  },
  {
    question:
      "What makes an executive SEO report actually get read by founders and CMOs in 2026?",
    answer:
      "Keep the executive summary to four concrete parts: the non-brand traffic and revenue result, the exact pages driving it, one honest risk (such as AI Overview CTR compression or slipping URLs), and the next 30-day priority action with an owner.",
  },
  {
    question:
      "Should monthly SEO reports separate branded and non-branded organic traffic?",
    answer:
      "Yes. Blending branded and non-branded clicks hides whether SEO work is expanding net-new demand or merely riding existing brand awareness. Always include a dedicated non-brand visibility line item.",
  },
  {
    question:
      "How do I attach revenue projections to my monthly agency SEO report?",
    answer:
      "Take your striking-distance keyword volume from this report and plug it into our SEO ROI, Cost & Budget Calculator to project monthly organic revenue, customer LTV, and break-even timelines.",
  },
];

export default function ExcelSeoReportGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Excel SEO Tool & Website Analysis Report Generator",
        alternateName: [
          "Excel SEO Tool",
          "SEO Website Analysis Report PDF Generator",
          "Looker Studio Keyword Ranking Formula Builder",
          "Agency SEO Reporting Tool",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Tested Excel & Google Sheets SEO formulas (IFS, COUNTIF, REGEXMATCH, KGR)",
          "Looker Studio (Google Data Studio) CASE WHEN position & intent calculated fields",
          "Executive 30-60-90 day SEO website analysis report with Print/PDF & Markdown export",
          "Indexing hygiene breakdown separating intentional exclusions from unindexed drafts",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Generate Excel SEO Formulas and a Website Analysis Report",
        description:
          "Build Excel/Sheets SEO formulas, Looker Studio fields, and a client-ready audit report in 3 steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your domain, GSC metrics, and indexing snapshot",
            text: "Specify your domain, reporting window, Search Console impressions/clicks/position, indexed page counts, and top striking-distance queries.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Copy ready-to-paste Excel, Sheets, and Looker Studio formulas",
            text: "Grab tested IFS/COUNTIF spreadsheet formulas and Looker Studio CASE WHEN fields for automatic position tiers, intent tagging, and CTR alerts.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Export a decision-ready executive PDF or Markdown roadmap",
            text: "Click 'Print / Save PDF' or export Markdown and CSV packs to share a crisp 30-60-90 day action plan with founders or clients.",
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
            name: "Excel SEO Tool & Website Analysis Report Generator",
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
        slug="excel-seo-report-generator"
        title="Free Excel SEO Tool & Website Analysis Report Generator"
        description="Turn raw Search Console exports into tested Excel & Google Sheets SEO formulas, Looker Studio (Google Data Studio) ranking fields, and a print-ready executive SEO website analysis report."
        categoryLabel="EXCEL SEO WORKFLOWS"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <ExcelSeoReportClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="excel-seo-report-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading:
            "How to Automate Executive SEO Reporting in Excel & Looker Studio",
          body: "To turn a raw Google Search Console export into a decision-ready SEO website analysis report, classify queries into Intent Tiers with COUNTIF or REGEXP_MATCH, bucket rankings (Top 3, 4–10, 11–20), flag Position 4–15 low-CTR leaks, and pair non-brand click growth with a clear 30-60-90 day action roadmap.",
        }}
        workflow={{
          eyebrow: "3-Step Reporting Workflow",
          heading: "From Raw Search Console Data to Board-Ready Report in Minutes",
          intro:
            "Skip broken spreadsheet syntax and bloated 40-slide vanity decks—ship clean formulas and executive summaries leadership actually reads.",
          steps: [
            {
              num: "01",
              title: "Input Domain & GSC Snapshot",
              body: "Enter your reporting window, Search Console clicks, impressions, average position, indexing counts, and top striking-distance queries.",
            },
            {
              num: "02",
              title: "Copy Excel & Looker Formulas",
              body: "Grab tested Google Sheets, Excel, and Looker Studio CASE WHEN calculated fields for automatic intent tagging, KGR, and CTR alerts.",
            },
            {
              num: "03",
              title: "Export PDF, Markdown & CSV",
              body: "Print a clean executive PDF audit, copy the Markdown summary for Slack/Notion, or download your formula pack as CSV.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why Agencies & In-House SEOs Use This",
          heading: "Built for Fast Decisions—Not 40-Page Vanity Slide Decks",
          intro:
            "Great SEO reporting answers three executive questions in under ten minutes: is non-brand traffic growing, which pages drive revenue, and what ships next?",
          items: [
            {
              title: "Zero-Error Spreadsheet Formulas",
              body: "Generates copy-ready Excel and Google Sheets formulas for intent buckets, position tiers, KGR math, and striking-distance CTR flags.",
              accent: "blue",
            },
            {
              title: "Looker Studio Calculated Fields",
              body: "Includes valid CASE WHEN and REGEXP_MATCH syntax ready to paste into Google Data Studio / Looker Studio dashboards.",
              accent: "orange",
            },
            {
              title: "Executive 30-60-90 Day Briefs",
              body: "Formats indexing hygiene, non-brand highlights, honest CTR risks, and next-month owners into a print-ready PDF or Markdown brief.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 SEO Reporting Format Comparison",
          heading:
            "Excel / Google Sheets vs. Looker Studio vs. Executive PDF Audit Reports",
          intro:
            "Different stakeholders consume SEO data differently—match the deliverable format to the decision being made.",
          headers: [
            "Reporting Format",
            "Best Use Case",
            "Core Formula / Deliverable",
            "Primary Audience",
          ],
          rows: [
            [
              "Excel & Google Sheets (.xlsx / .csv)",
              "Deep keyword audits, KGR math & striking-distance filters",
              "IFS, COUNTIF, REGEXMATCH & XLOOKUP across GSC exports",
              "SEO Specialists & Content Leads",
            ],
            [
              "Looker Studio (Google Data Studio)",
              "Live 28-day ranking velocity & AI search visibility charts",
              "CASE WHEN REGEXP_MATCH(...) calculated fields",
              "Marketing Directors & Retainer Clients",
            ],
            [
              "Executive Website Audit PDF / Markdown",
              "Monthly sign-off on 30-60-90 day sprints & budget",
              "4-sentence summary + non-brand KPIs + priority fixes",
              "Founders, CMOs & CFOs",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Client & Executive Reporting Playbook",
          heading: "Decision-Driven Reporting Habits vs. Vanity Metric Traps",
          practicesTitle: "How to Build Monthly SEO Reports Leadership Reads",
          practices: [
            {
              title: "Write a 4-Sentence Executive Summary Last",
              body: "Lead page one with (1) the headline non-brand result, (2) the exact pages that drove it, (3) one honest risk (e.g. AI Overview CTR dip), and (4) next month's #1 priority.",
            },
            {
              title: "Always Split Branded vs. Non-Branded Clicks",
              body: "Separating branded demand proves your SEO roadmap is winning net-new customers rather than taking credit for direct brand awareness.",
            },
            {
              title: "Track AI Overview Citations Alongside Classic Clicks",
              body: "Include a dedicated AI search visibility row noting which commercial pages earn citations or face SERP CTR compression.",
            },
            {
              title: "Attach Owner, Effort & Due Date to Every Recommendation",
              body: "Never end a report with a raw table of errors—convert findings into 3–5 concrete next actions with clear owners.",
            },
          ],
          mistakesTitle: "SEO Reporting Mistakes to Avoid",
          mistakes: [
            "Padding reports with raw impressions on Position 40+ keywords that generated zero clicks or revenue.",
            "Flagging intentional 301 redirects or canonicalized parameter URLs as 'broken indexing errors'.",
            "Reporting MoM changes without a year-over-year (YoY) check on seasonal niches.",
            "Sending a 25-tab raw spreadsheet to a founder without a 1-page executive summary.",
          ],
          sourceUrl:
            "https://support.google.com/looker-studio/answer/6299685",
          sourceLabel:
            "Google Looker Studio Help: Calculated Fields & CASE Syntax",
          internalGuideHref: "/guides",
          internalGuideLabel: "Browse SEO Reporting & Tracking Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Excel SEO Report Generator",
          heading: "Six Practical SEO Reporting & Audit Workflows",
          items: [
            {
              title: "SEO Agencies Scaling Monthly Retainer Reports",
              body: "Standardize 1-page executive PDF summaries and live Looker Studio buckets across every client account.",
            },
            {
              title: "In-House SEO Managers Briefing Founders & CMOs",
              body: "Translate Search Console exports into crisp non-brand revenue progress and 30-60-90 day sprint priorities.",
            },
            {
              title: "Freelance SEO Consultants Delivering Prospect Audits",
              body: "Ship a high-craft website analysis PDF in 10 minutes that highlights exact striking-distance quick wins.",
            },
            {
              title: "Growth Analysts Automating Google Sheets Dashboards",
              body: "Paste tested IFS, COUNTIF, and REGEXMATCH formulas straight into monthly Search Console CSV tabs.",
            },
            {
              title: "Content Leads Prioritizing Quarterly Refresh Queues",
              body: "Combine indexing snapshots with Position 4–15 CTR alerts to assign writers the highest-impact URLs.",
            },
            {
              title: "SaaS Founders Auditing Their Own Domain Health",
              body: "Check indexed vs. unindexed ratios and build a repeatable monthly tracking sheet without paid BI tools.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & Keyword Studio",
          headline: "Turn Your Monthly Audit Findings Into Published Fixes Faster",
          description:
            "Once your Excel report flags underperforming pages and keyword gaps, inspect live on-page structure in On-Page Studio and build your next 90-day sprint in Keyword Studio.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Audit flagged low-CTR and decaying URLs for heading, schema, and intent gaps",
            "Organize striking-distance and KGR opportunities into clean monthly topic clusters",
            "Draft refreshed sections and net-new pillar pages inside AI Content Writer",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Reporting & Analytics Stack With 6 Free Tools",
          intro:
            "Pair spreadsheet formulas and executive PDFs with Search Console opportunity finders and ROI financial models.",
          tools: [
            {
              slug: "gsc-striking-distance-finder",
              label: "GSC Striking Distance Finder",
              why: "Automatically extract Positions 8–20 quick-win queries from your GSC CSV to feed directly into your monthly report.",
            },
            {
              slug: "gsc-ctr-optimizer",
              label: "GSC CTR Optimizer",
              why: "Quantify exact lost monthly clicks on Page-1 queries and attach ready-to-test title rewrites to your audit.",
            },
            {
              slug: "content-decay-refresh-analyzer",
              label: "Content Decay & Refresh Analyzer",
              why: "Separate true ranking drops from AI Overview CTR compression before presenting monthly traffic changes.",
            },
            {
              slug: "seo-roi-calculator",
              label: "SEO ROI & Cost Calculator",
              why: "Attach 12-month revenue projections, customer LTV, and break-even timelines to your executive PDF report.",
            },
            {
              slug: "keyword-golden-ratio-calculator",
              label: "Keyword Golden Ratio Calculator",
              why: "Score low-competition long-tail keywords with KGR math to populate your 90-day publishing roadmap.",
            },
            {
              slug: "keyword-cannibalization-finder",
              label: "Keyword Cannibalization Finder",
              why: "Spot overlapping URLs competing for the same query before recommending consolidations in your audit.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for SEO Reporting & Spreadsheet Automation",
          intro:
            "Turn raw CSV exports into sharp executive narratives, custom Looker fields, and prioritized sprint roadmaps.",
          cards: [
            {
              badge: "TECHNICAL SEO",
              title: "Technical SEO & Audit Reporting Prompts",
              desc: "Summarize crawl, indexing, and Search Console health into clear 30-60-90 day engineering priorities.",
              image: "/prompts/technical-seo-prompts-hero-v2.webp",
              snippet:
                "Act as an SEO Director presenting a 90-day Search Console audit for [Domain]. Write a 4-sentence executive summary covering result, driver, risk, and next priority...",
              href: "/prompts/technical-seo-audit-prompts",
              cta: "Open Technical Prompts",
            },
            {
              badge: "KEYWORD RESEARCH",
              title: "Keyword Clustering & Intent Formula Prompts",
              desc: "Generate regex patterns and intent-tier buckets for Google Sheets and Looker Studio dashboards.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "Write Google Sheets REGEXMATCH and Looker Studio CASE WHEN formulas to classify 5,000 GSC queries into Branded, Commercial, Comparison, and Informational tiers...",
              href: "/prompts/keyword-research-seo-prompts",
              cta: "Open Keyword Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search Visibility Reporting Prompts",
              desc: "Add AI Overview citation tracking and CTR-compression commentary to your monthly client reports.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Explain why Position #2 clicks fell 18% while impressions rose 24% on our top informational guides, and propose 3 AI-era click incentives for next month's sprint...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Search Console Reporting & Ranking Analytics",
          intro:
            "Read practical guides on measuring non-brand SEO growth, tracking keyword rankings, and proving channel ROI.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Track Google Keyword Rankings & Monthly Progress",
              summary:
                "Build clean reporting habits that connect Search Console metrics directly to editorial and revenue outcomes.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title:
                "What to Do After Keyword Research: Turning Audits Into Roadmaps",
              summary:
                "Translate spreadsheet keyword buckets and indexing checks into prioritized 90-day publishing sprints.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Reporting & ROI Toolkit",
              summary:
                "Generate Excel formulas, model 12-month SEO ROI, and audit Search Console exports completely free.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Excel SEO Formulas & Website Analysis Report FAQs"
        faqs={faqs}
      />
    </div>
  );
}
