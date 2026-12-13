import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import SeoRoiCalculatorClient from "@/features/seo-roi-calculator/SeoRoiCalculatorClient";

const pageUrl = "https://doitwithai.tools/tools/seo-roi-calculator";
const title = "Free SEO ROI & Cost Calculator: Forecast Traffic & Revenue";
const description =
  "Calculate your projected 12-month SEO return on investment, monthly organic budget, CAC, and break-even timeline using real traffic, conversion, and customer LTV metrics.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "SEO ROI, Cost & Budget Calculator",
  category: "AI SEO · Financial Modeling",
  ctaText: "Forecast. Budget. Scale.",
  features: "12-Month ROI Curve,Break-Even Timeline,CFO Budget Split",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "seo roi calculator",
    "seo cost and budget calculator",
    "organic traffic revenue forecast tool",
    "seo payback period calculator",
    "b2b saas seo roi formula 2026",
    "organic cac vs ltv calculator",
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
    question: "How do you calculate SEO ROI?",
    answer:
      "The standard SEO ROI formula is: ((Organic Revenue from SEO − Total SEO Cost) ÷ Total SEO Cost) × 100. For example, if you invest $42,000 over 12 months and generate $147,000 in attributed organic customer revenue, your net profit is $105,000 and your 12-month SEO ROI is +250% (a 3.5x return multiple).",
  },
  {
    question:
      "Why does this SEO ROI calculator use a 12-month ramp curve instead of flat monthly numbers?",
    answer:
      "Unlike paid ads that turn on and off immediately, new SEO pages require crawling, indexing, internal link authority, and SERP testing before reaching peak positions. Modeling a gradual 12-month maturity curve produces realistic break-even expectations instead of inflated Month-1 promises.",
  },
  {
    question:
      "What costs should I include in my monthly SEO investment denominator?",
    answer:
      "Include your fully loaded SEO spend for a defensible CFO model: agency retainers or in-house salaries, content writing and editing, technical development hours, digital PR/link building, and SEO software subscriptions.",
  },
  {
    question:
      "How much should a small business, SaaS startup, or enterprise budget for SEO?",
    answer:
      "Local and small businesses typically invest $1,000 to $2,500/month focused on Google Business Profile and local service pages; growth-stage SaaS and e-commerce brands usually invest $3,000 to $7,500/month on topic clusters and interactive tools; enterprise SEO programs often invest $10,000 to $25,000+/month across technical architecture, digital PR, and programmatic scale.",
  },
  {
    question:
      "What is a realistic organic click-through rate (CTR) to enter in 2026?",
    answer:
      "Organic CTR depends on both target ranking position and whether Google displays an AI Overview or Local Map Pack. Standard desktop benchmarks average ~27.6% at Position #1, ~15.8% at Position #2, ~11.0% at Position #3, ~6.5%–8.0% at Positions #4–5, and ~2.5%–3.5% at Positions #6–10—adjust downward by 15%–30% on heavily AI-Overview-dominated queries.",
  },
  {
    question:
      "How should I split my monthly SEO cost across different activities?",
    answer:
      "For most content- and tool-driven websites, a balanced allocation dedicates 45% to high-intent content and interactive tools, 25% to technical SEO, schema markup, and AEO/GEO optimization, 20% to digital PR and authority building, and 10% to analytics, Search Console audits, and conversion testing.",
  },
  {
    question:
      "What is a healthy Organic Customer Acquisition Cost (CAC) to LTV ratio?",
    answer:
      "In B2B, SaaS, and recurring service businesses, a Customer Lifetime Value to CAC ratio (LTV:CAC) of 3:1 or higher is healthy, while 5:1+ signals strong compounding organic efficiency once initial content production costs are amortized.",
  },
  {
    question:
      "Why does Year-2 SEO ROI almost always exceed Year-1 ROI?",
    answer:
      "In Year 1 you absorb upfront technical fixes, topic cluster production, and a 4–8 month ranking ramp. In Year 2 those established pages continue generating non-branded organic clicks with much lower maintenance spend, compounding net margin.",
  },
];

export default function SeoRoiCalculatorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools SEO ROI, Cost & Budget Calculator",
        alternateName: [
          "Enterprise SEO ROI Calculator",
          "SEO Cost Calculator",
          "SEO Budget & Payback Calculator",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "12-month compounding organic traffic and revenue ramp model",
          "Break-even payback month, organic CAC, and LTV:CAC ratio calculator",
          "4 industry benchmark presets (Local SMB, Growth SaaS, E-Commerce, Enterprise)",
          "Recommended monthly SEO budget allocation split + CSV & CFO memo export",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Forecast SEO ROI, Monthly Cost, and Payback Timeline",
        description:
          "Calculate 12-month organic search revenue, break-even month, and budget allocation in 3 steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Set your fully loaded monthly SEO budget & target volume",
            text: "Pick one of 4 industry presets or enter your monthly SEO spend, target non-brand keyword search volume, and realistic 2026 organic CTR.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Enter your real conversion rate, close rate, and customer LTV",
            text: "Pull organic visitor-to-lead conversion rate from GA4, lead-to-customer close rate from your CRM, and average deal value or LTV from Finance.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Inspect the 12-month break-even curve & export your model",
            text: "Review cumulative net profit, payback month, organic CAC, and budget split, then export the 12-month CSV or CFO executive memo.",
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
            name: "SEO ROI, Cost & Budget Calculator",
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
        slug="seo-roi-calculator"
        title="SEO ROI, Cost & Budget Calculator"
        description="Forecast your 12-month organic traffic, customer acquisition cost (CAC), break-even month, and net return on investment—built for solo founders, agencies, and enterprise SEO teams."
        categoryLabel="AI SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <SeoRoiCalculatorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="seo-roi-calculator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading:
            "How to Calculate SEO ROI, Monthly Cost & Payback Period",
          body: "Calculate SEO ROI with ((Organic Revenue − Fully Loaded SEO Cost) ÷ Fully Loaded SEO Cost) × 100. Because organic rankings compound over 4–9 months rather than delivering flat Month-1 traffic, modeling a 12-month ramp curve with real GA4 conversion rates and customer LTV produces defensible break-even timelines for founders and CFOs.",
        }}
        workflow={{
          eyebrow: "3-Step Financial Modeling Workflow",
          heading: "Build a Defensible 12-Month SEO Business Case in 2 Minutes",
          intro:
            "Replace hand-waving traffic promises with transparent, spreadsheet-ready unit economics.",
          steps: [
            {
              num: "01",
              title: "Set Budget, Volume & CTR",
              body: "Load an industry preset or enter your fully loaded monthly SEO spend, non-branded keyword demand, and conservative 2026 CTR.",
            },
            {
              num: "02",
              title: "Add GA4 & CRM Funnel Rates",
              body: "Input organic visitor-to-lead rate, sales close rate, and average order value or first-year LTV to calculate true organic CAC.",
            },
            {
              num: "03",
              title: "Review Payback & Export CSV",
              body: "Stress-test break-even month, inspect the recommended 45/25/20/10 budget split, and download the 12-month CSV or CFO memo.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why Finance & Growth Teams Trust This Model",
          heading: "Conservative Compounding Math Built for Real Boardrooms",
          intro:
            "Most online ROI calculators assume instant Month-1 clicks and ignore conversion friction—this model reflects how organic growth actually works.",
          items: [
            {
              title: "Phased 12-Month Indexing Ramp",
              body: "Models gradual ranking maturity from Month 1 through Month 12 instead of unrealistic flat traffic from day one.",
              accent: "blue",
            },
            {
              title: "Full-Funnel CAC & LTV:CAC Math",
              body: "Connects search impressions all the way to closed customers so you can compare organic CAC directly against paid search.",
              accent: "orange",
            },
            {
              title: "Actionable Budget Allocation Split",
              body: "Breaks your monthly spend into Content & Tools, Technical/AEO, Digital PR, and Analytics with 1-click CSV & CFO memo export.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 SEO Cost & Payback Benchmarks",
          heading:
            "Monthly SEO Budget, Primary Growth Lever & Break-Even by Business Model",
          intro:
            "Use these realistic 2026 ranges to stress-test your budget and payback assumptions before pitching leadership.",
          headers: [
            "Business Tier",
            "Typical Monthly SEO Budget",
            "Primary Traffic & Conversion Driver",
            "Typical Break-Even Window",
          ],
          rows: [
            [
              "Local Business & Service SMB",
              "$1,000 – $2,500 / mo",
              "Google Business Profile (Map Pack) + City Service Pages",
              "Months 3 – 5",
            ],
            [
              "Growth B2B SaaS & Startups",
              "$3,000 – $7,500 / mo",
              "Free Interactive Tools + Comparison & Problem Guides",
              "Months 5 – 8",
            ],
            [
              "E-Commerce & DTC Brands",
              "$2,500 – $6,000 / mo",
              "Category Pages + Product Schema + Buying Guides",
              "Months 4 – 7",
            ],
            [
              "Enterprise SEO Programs",
              "$10,000 – $25,000+ / mo",
              "Programmatic Architecture + Digital PR + AEO Citations",
              "Months 4 – 6",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 CFO-Ready Forecasting Playbook",
          heading: "Credible Forecast Habits vs. Broken ROI Assumptions",
          practicesTitle: "How to Make Your SEO Forecast Bulletproof",
          practices: [
            {
              title: "Use Non-Branded High-Intent Volume Only",
              body: "Strip branded queries from your Search Console baseline so your forecast measures genuine incremental demand rather than existing brand awareness.",
            },
            {
              title: "Model Conversion Lift Alongside Ranking Gains",
              body: "Doubling visitor-to-lead rate from 1% to 2% with a stronger offer or interactive tool can cut SEO payback time in half—often faster than climbing two ranking slots.",
            },
            {
              title: "Discount CTR on AI-Overview-Heavy Queries",
              body: "Check your top 20 target keywords in a private window and lower expected CTR by 15%–30% wherever Google displays an AI Overview above organic results.",
            },
            {
              title: "Use First-Year Contract Value or Gross-Margin LTV",
              body: "Finance teams trust forecasts grounded in gross-margin-adjusted first-year value far more than inflated 5-year lifetime projections.",
            },
          ],
          mistakesTitle: "SEO ROI Modeling Mistakes to Avoid",
          mistakes: [
            "Forgetting to include internal staff hours, content production, and SEO tools in the monthly cost denominator.",
            "Applying a 3% bottom-of-funnel conversion rate to top-of-funnel glossary traffic that converts at 0.2%.",
            "Promising Month-1 break-even on a brand-new domain competing against entrenched enterprise incumbents.",
            "Ignoring Year-2 compounding value when comparing SEO against paid search ads that stop the day spend pauses.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/fundamentals/seo-starter-guide",
          sourceLabel:
            "Google Search Central: SEO Starter Guide & Long-Term Organic Growth",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore AI SEO Strategy & Growth Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This SEO ROI Calculator",
          heading: "Six Practical Budgeting & Pitching Workflows",
          items: [
            {
              title: "SEO Agencies Building Proposal Business Cases",
              body: "Show prospects conservative 12-month break-even math and LTV:CAC ratios instead of vague traffic promises.",
            },
            {
              title: "VPs of Marketing Defending Annual SEO Headcount",
              body: "Compare compounding organic CAC against rising Google Ads CPCs in quarterly CFO budget reviews.",
            },
            {
              title: "B2B SaaS Founders Choosing Between Paid Ads & SEO",
              body: "Stress-test whether $4,000/month in comparison pages and free tools reaches payback within two quarters.",
            },
            {
              title: "E-Commerce Directors Sizing Category Expansion",
              body: "Model AOV, organic cart conversion rate, and seasonal ramp across new product collection clusters.",
            },
            {
              title: "Local Service Businesses Planning Multi-City Pages",
              body: "Forecast call volume and payback months when expanding service-area SEO into neighboring metro regions.",
            },
            {
              title: "Content Leads Prioritizing BOFU vs. TOFU Roadmaps",
              body: "Prove mathematically why 5,000 monthly commercial searches at 3% conversion outperform 50,000 broad searches at 0.2%.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Keyword Studio & AI Content Writer",
          headline: "Cut Your Content Production Cost & Accelerate SEO Payback",
          description:
            "Lowering per-article cost while raising E-E-A-T depth directly improves your SEO ROI denominator. Map high-intent BOFU clusters in Keyword Studio and draft them in AI Content Writer.",
          primaryHref: "/studio/keywords",
          primaryLabel: "Open Keyword Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Prioritize high-converting commercial keywords with realistic ranking difficulty",
            "Produce structured, brand-voiced comparison and service pages at a fraction of agency cost",
            "Audit on-page conversion and AEO readiness before publishing in On-Page Studio",
          ],
          quickLinks: [
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair SEO ROI Modeling With 6 Related Free SEO Tools",
          intro:
            "Refine your cost inputs, verify Search Console baselines, and turn financial models into executable sprints.",
          tools: [
            {
              slug: "seo-content-pricing-calculator",
              label: "SEO Content Pricing Calculator",
              why: "Calculate exact per-article costs across agencies, freelancers, and AI + SME workflows to sharpen your budget input.",
            },
            {
              slug: "ai-automation-roi-calculator",
              label: "AI Automation ROI Calculator",
              why: "Model time and labor savings from automating repetitive SEO research, drafting, and reporting workflows.",
            },
            {
              slug: "excel-seo-report-generator",
              label: "Excel SEO Report Generator",
              why: "Attach executive 30-60-90 day audit PDFs and spreadsheet formulas right beside your 12-month ROI forecast.",
            },
            {
              slug: "gsc-ctr-optimizer",
              label: "GSC CTR Optimizer",
              why: "Stress-test your CTR assumptions against real Search Console curves and spot immediate click-recovery upside.",
            },
            {
              slug: "gsc-striking-distance-finder",
              label: "GSC Striking Distance Finder",
              why: "Uncover Page-2 queries that can reach Page 1 in weeks—shortening your overall SEO payback window.",
            },
            {
              slug: "keyword-golden-ratio-calculator",
              label: "Keyword Golden Ratio Calculator",
              why: "Find low-competition commercial terms that rank faster in Months 1–3 while authority builds.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for SEO Budgeting & Revenue Prioritization",
          intro:
            "Use structured strategy prompts to turn your ROI forecast into a 90-day high-intent execution roadmap.",
          cards: [
            {
              badge: "KEYWORD RESEARCH",
              title: "High-Intent Commercial Keyword Prompts",
              desc: "Surface bottom-of-funnel buyer queries that drive the fastest conversion payback in Months 1–6.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "Compare the 6-month revenue potential of targeting 5,000 monthly commercial searches (3% conversion) vs. 50,000 informational searches (0.2% conversion) for [Product]...",
              href: "/prompts/keyword-research-seo-prompts",
              cta: "Open Keyword Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "90-Day Budget & Topic Cluster Prompts",
              desc: "Allocate a fixed monthly SEO budget across technical fixes, BOFU pages, interactive tools, and links.",
              image:
                "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Act as a VP of Organic Growth with a $[Budget]/month SEO budget and $[LTV] customer LTV. Build a 90-day roadmap prioritizing fastest payback clusters first...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) ROI Protection Prompts",
              desc: "Focus content spend on queries and page formats that still convert clicks despite AI Overviews.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit these 20 target keywords for zero-click AI Overview risk and recommend interactive tools or comparison tables that preserve high organic conversion rates...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Connect SEO Investment Directly to Pipeline & Profit",
          intro:
            "Learn how to benchmark organic growth, prioritize high-ROI pages, and report revenue impact cleanly.",
          cards: [
            {
              category: "AI SEO Hub",
              title:
                "What to Do After Keyword Research: Prioritizing Highest-ROI Pages",
              summary:
                "Sequence bottom-of-funnel pages, comparison hubs, and interactive tools for faster break-even payback.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Track Google Keyword Rankings & Revenue Attribution",
              summary:
                "Verify whether your 12-month traffic ramp is tracking ahead of forecast in Search Console and GA4.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Financial Modeling & Audit Toolkit",
              summary:
                "Forecast SEO ROI, compare content writing costs, and generate executive reports completely free.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="SEO ROI, Cost & Budget Calculator FAQs"
        faqs={faqs}
      />
    </div>
  );
}
