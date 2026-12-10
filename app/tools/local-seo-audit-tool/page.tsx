import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import LocalSeoAuditClient from "@/features/local-seo-audit-tool/LocalSeoAuditClient";

const pageUrl = "https://doitwithai.tools/tools/local-seo-audit-tool";
const title = "Free Local SEO Audit Tool: Map Pack & Near Me Optimizer";
const description =
  "Run a free local SEO audit for your SMB to check Google Business Profile 3-Pack readiness, near me keyword coverage, NAP citations, and LocalBusiness JSON-LD schema.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "AI SEO · Local Search & SMB Geo-Targeting",
  ctaText: "Audit GBP. Win Map Pack.",
  features: "Free Local SEO Audit,Near Me Keyword Matrix,LocalBusiness Schema",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "free local seo audit tool",
    "google map pack audit",
    "near me seo optimizer",
    "local seo checklist for smbs",
    "nap citation consistency audit",
    "localbusiness schema generator",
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
      "What does a free local SEO audit check for small and medium businesses (SMBs)?",
    answer:
      "It evaluates four core local ranking pillars: Google Business Profile (GBP) category and review velocity signals, implicit 'near me' and explicit city + service on-page placement, Name-Address-Phone (NAP) citation completeness, and LocalBusiness JSON-LD structured data with areaServed coverage.",
  },
  {
    question:
      "How do I rank for 'near me' keywords without awkward keyword stuffing?",
    answer:
      "Google resolves 'near me' queries from the searcher's GPS location matched against your Google Business Profile proximity, exact Primary Category, LocalBusiness areaServed schema, real neighborhood references on your city pages, and customer reviews citing your service and area.",
  },
  {
    question: "Why is NAP consistency critical for Map Pack and AI voice search?",
    answer:
      "Google, Apple Maps, Bing Places, Yelp, and AI search assistants cross-check your exact business Name, Street Address, Suite number, and Phone number across your footer and major directories to confirm entity legitimacy.",
  },
  {
    question: "What are the highest-impact fixes to ship first after a local SEO audit?",
    answer:
      "Prioritize high-impact, low-effort wins first: verify your GBP listing and set the most specific Primary Category, align your exact NAP across top directories, add Service + City to your Title and H1 tags, and embed valid LocalBusiness JSON-LD.",
  },
  {
    question: "How often should a local business earn and reply to Google reviews?",
    answer:
      "A steady monthly review cadence outperforms one-off bursts. Request reviews right after service completion using a direct QR or link, and reply to both positive and negative reviews within 48 hours.",
  },
  {
    question: "How can local e-commerce showrooms use geo-targeted local SEO?",
    answer:
      "Retailers with showrooms, warehouses, or in-store pickup can publish city showroom pages pairing LocalBusiness + Product schema, local pickup hours, and regional delivery turnaround times to capture high-intent local buyers.",
  },
  {
    question: "Does this tool generate valid LocalBusiness JSON-LD schema?",
    answer:
      "Yes. It outputs ready-to-paste LocalBusiness JSON-LD pre-populated with your business name, phone, URL, address/city areas, and areaServed array, which you can validate in Google's Rich Results Test.",
  },
  {
    question: "What should I do next after finishing my local SEO audit?",
    answer:
      "Audit your GBP profile in depth with our Google Business Profile Auditor, plan non-duplicate suburb pages in the Local SEO Service-Area Page Planner, and generate a direct 1-click customer review QR poster.",
  },
];

export default function LocalSeoAuditToolPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Free Local SEO Audit Tool",
        alternateName: [
          "Free Local SEO Audit",
          "Local SEO Tools for SMBs",
          "Near Me Keywords SEO Optimizer",
          "AI-Powered Local SEO Geo-Targeting Tool",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Score Google Business Profile 3-Pack readiness, near me coverage, and NAP consistency",
          "Generate a 4-intent Local Keyword Matrix (Implicit Near Me, Explicit City+Service, Emergency, AI Voice)",
          "Build ready-to-embed LocalBusiness JSON-LD schema with verified areaServed cities",
          "Export prioritized local SEO action checklists to Markdown or CSV locally",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to run a free local SEO audit for Map Pack and near me rankings",
        description:
          "Audit your Google Business Profile, near me keyword placement, NAP citations, and LocalBusiness schema in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your business name, primary service, and target city areas",
            text: "Provide your SMB name, core service category, and the cities or neighborhoods you actively serve.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Add your NAP details, GBP review metrics, and current page signals",
            text: "Supply your phone, address, URL, review count, categories, and current Title/H1 signals.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Inspect 3-Pack readiness, copy LocalBusiness JSON-LD, and export",
            text: "Review the Near Me Keyword Matrix, embed the generated LocalBusiness schema, and export your prioritized fix list.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Free Local SEO Audit Tool", item: pageUrl },
        ].map((s, i) => ({ "@type": "ListItem", position: i + 1, ...s })),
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
        slug="local-seo-audit-tool"
        title="Free Local SEO Audit Tool: Map Pack & &ldquo;Near Me&rdquo; Optimizer"
        description="Run an instant free local SEO audit for your SMB or multi-location brand—checking Google Business Profile 3-Pack readiness, &ldquo;near me&rdquo; keyword placement, NAP citation consistency, and LocalBusiness JSON-LD schema."
        categoryLabel="LOCAL SEO SUITE"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <LocalSeoAuditClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="local-seo-audit-tool"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Local SEO & Map Pack Audit",
          heading: "How Do You Audit Local SEO and Rank in Google's 3-Pack?",
          body: "To win Google's Local Map Pack and 'near me' searches in 2026, verify your Google Business Profile with the most specific Primary Category, put Service + City in your Title and H1 tags, keep 100% identical NAP details across GBP, Apple Maps, Bing, and Yelp, earn steady monthly reviews, and embed valid LocalBusiness JSON-LD with verified areaServed cities.",
        }}
        workflow={{
          eyebrow: "3-Step Local SEO Diagnostic",
          heading: "Audit Map Pack Readiness, Near Me Coverage & Schema in Minutes",
          intro:
            "Score your core local signals, map high-intent city queries, and export a prioritized local SEO roadmap with zero logins.",
          steps: [
            {
              num: "1",
              title: "Enter Business, Service & Cities",
              body: "Load an industry preset or enter your business name, primary service, and target cities or neighborhoods.",
            },
            {
              num: "2",
              title: "Add NAP, GBP & Page Signals",
              body: "Include your phone, address, URL, review volume, GBP categories, and current Title/H1 tags for accurate diagnostics.",
            },
            {
              num: "3",
              title: "Copy Schema & Ship Top Fixes",
              body: "Review your 3-Pack Readiness scores and 4-intent Near Me Keyword Matrix, copy LocalBusiness JSON-LD, and export Markdown/CSV.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Impact-Ordered Local Diagnostics",
          heading: "Why SMBs & Local SEO Agencies Run Audits Here First",
          intro:
            "Instead of dumping 4,000 noisy crawler warnings, the audit focuses squarely on the signals that move Map Pack calls and local organic leads.",
          items: [
            {
              title: "3-Pack, Near Me & NAP Readiness Scoring",
              body: "Breaks down Google Business Profile strength, on-page geo-targeting, and citation completeness into clear, actionable cards.",
              accent: "blue",
            },
            {
              title: "4-Intent Local Keyword Placement Matrix",
              body: "Maps Implicit 'near me', Explicit City + Service, Emergency 'open now', and AI Voice pricing queries to exact page & GBP placements.",
              accent: "emerald",
            },
            {
              title: "Instant LocalBusiness JSON-LD & Exports",
              body: "Generates ready-to-validate LocalBusiness schema with areaServed coverage plus downloadable Markdown and CSV checklists.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Local Search Channels & Ranking Drivers",
          heading: "Map Pack vs. Organic City Pages vs. Near Me & AI Local Search",
          intro:
            "Winning local search means aligning four connected surfaces—each relies on slightly different primary signals and verification steps.",
          headers: [
            "Local Search Surface",
            "Primary Ranking Factors",
            "Key Optimization Action",
            "Core Conversion Metric",
          ],
          rows: [
            [
              "Google Map Pack (3-Pack)",
              "Proximity, Primary GBP Category, Review Velocity & Rating",
              "Set exact GBP categories + reply to reviews with city/service context",
              "GBP calls, direction requests & Maps views",
            ],
            [
              "Organic City & Service Pages",
              "Title/H1 City Match, Local Proof, Internal Links & Backlinks",
              "Add 50-word local cost answer + real neighborhood project proof",
              "Local organic clicks & estimate form leads",
            ],
            [
              "\"Near Me\" Mobile Searches",
              "GPS Distance, Open-Now Hours, Click-to-Call UX, NAP Trust",
              "Keep regular & holiday hours exact + embed LocalBusiness JSON-LD",
              "Mobile click-to-call & urgent bookings",
            ],
            [
              "AI Local Overviews & Voice",
              "Cross-Directory NAP Consensus (GBP, Apple, Bing, Yelp, BBB)",
              "Standardize exact NAP string + publish on-page FAQPage schema",
              "Branded & local AI answer recommendations",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Local SEO Audit Playbook",
          heading: "High-ROI Local Ranking Habits vs. Common SMB Mistakes",
          practicesTitle: "How to Build Compounding Local Search Visibility",
          practices: [
            {
              title: "Lock In GBP Verification, Exact Categories & Holiday Hours",
              body: "Unverified listings or stale hours suppress Map Pack visibility immediately—audit Primary/Secondary categories against top-3 local rivals quarterly.",
            },
            {
              title: "Maintain a Steady Monthly Review Cadence & <48h Replies",
              body: "Consistent new reviews beat one-time bursts. Reply thoughtfully to every positive and negative review to show active local trust.",
            },
            {
              title: "Standardize One Exact NAP Format Everywhere",
              body: "Match suite numbers, street abbreviations, and primary phone numbers identically across your website footer, GBP, Apple Maps, Bing Places, and Yelp.",
            },
            {
              title: "Publish Real Local Proof on Every Target City Page",
              body: "Include job photos, neighborhood landmarks, ZIP codes, and local FAQs so Google and AI Overviews recognize genuine local presence.",
            },
          ],
          mistakesTitle: "Local SEO Mistakes to Avoid",
          mistakes: [
            "Stuffing awkward 'near me' phrases into Title tags and H1 headings instead of natural Service + City phrasing.",
            "Leaving duplicate Google Business Profiles or old addresses live on citation directories.",
            "Using a bare generic H1 like 'Welcome to Our Company' instead of naming your core service and city.",
            "Ignoring Core Web Vitals and mobile click-to-call UX when over half of local searches happen on smartphones.",
          ],
          sourceUrl:
            "https://support.google.com/business/answer/7091",
          sourceLabel: "Google Business Profile Help: Improve Your Local Ranking",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Local & AI SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Local SEO Audit Tool",
          heading: "Six Practical SMB & Multi-Location Audit Workflows",
          items: [
            {
              title: "Home Services & Trades (HVAC, Plumbing, Roofing)",
              body: "Audit Map Pack readiness, emergency 'open now' signals, and suburb service-area coverage for high-ticket local calls.",
            },
            {
              title: "Dental, Medical & Legal Practices",
              body: "Verify specialty GBP categories, review trust signals, and Dentist/Attorney LocalBusiness schema markup.",
            },
            {
              title: "Multi-Location Franchises & Regional Chains",
              body: "Run repeatable quarterly diagnostics across every branch location to catch NAP drift and missing schema.",
            },
            {
              title: "Local E-Commerce Showrooms & Pickup Hubs",
              body: "Pair Product schema with LocalBusiness geo-targeting to capture nearby buyers searching for local availability.",
            },
            {
              title: "Restaurants, Salons & Retail Storefronts",
              body: "Confirm accurate hours, primary storefront categories, and mobile-ready 'near me' conversion signals.",
            },
            {
              title: "Local SEO Agencies Running Client Discovery",
              body: "Generate a clean Markdown or CSV local SEO audit snapshot during prospect calls in under two minutes.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & Keyword Studio",
          headline: "Turn Your Local Audit Findings Into High-Ranking City Pages",
          description:
            "Discover high-intent local search terms in Keyword Studio, then optimize your service and location landing pages end-to-end inside On-Page Studio.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Uncover high-converting Service + City and neighborhood keyword modifiers",
            "Audit Title, H1, internal linking, and readability on every location page",
            "Pair Map Pack fixes with strong organic local landing pages",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Execute Every Local SEO Fix With 6 Related Free Tools",
          intro:
            "Audit your Google Business Profile, plan anti-doorway city pages, verify NAP citations, generate LocalBusiness schema, and grow reviews.",
          tools: [
            {
              slug: "google-business-profile-auditor",
              label: "Google Business Profile Auditor",
              why: "Score 10 GBP ranking signals and generate an optimized 750-char description, Q&As, and weekly posts.",
            },
            {
              slug: "local-seo-service-page-planner",
              label: "Local SEO Service Page Planner",
              why: "Build a cannibalization-free City × Service URL matrix with anti-doorway proof checklists.",
            },
            {
              slug: "local-business-schema-generator",
              label: "Local Business Schema Generator",
              why: "Generate full LocalBusiness JSON-LD with openingHours, geo coordinates, and areaServed.",
            },
            {
              slug: "nap-consistency-checker",
              label: "NAP Consistency Checker",
              why: "Standardize one canonical Name-Address-Phone string across your website and major directories.",
            },
            {
              slug: "google-review-link-generator",
              label: "Google Review Link Generator",
              why: "Create a 1-click Google review link and printable counter QR poster to boost review velocity.",
            },
            {
              slug: "google-review-response-generator",
              label: "Google Review Response Generator",
              why: "Draft natural, keyword-aware owner replies to 5-star and critical customer reviews in seconds.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Local SEO & 'Near Me' Growth",
          intro:
            "Use proven prompts to research GBP categories, write hyper-local city briefs, and strengthen AI local visibility.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Hyper-Local City Page Prompts",
              desc: "Outline high-converting Service + City landing pages with 50-word local cost answers and landmark proof.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Create a local service page outline for '[Primary Service] in [City]' with an under-580px Title, 50-word pricing answer, and neighborhood proof...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Local Entity Prompts",
              desc: "Strengthen local entity consensus across GBP, schema, and FAQs so AI Overviews recommend your business.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit our local entity signals for [Business Name] in [City] and suggest 6 concise FAQPage Q&As matching local voice search queries...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Local Service Hub Prompts",
              desc: "Connect your core service pages, suburb pages, and local blog guides into one clean internal-linking hub.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Design a hub-and-spoke local content plan connecting our 5 core services to 8 priority suburbs around [Hub City] without doorway duplication...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Local Map Pack, Citations & Organic City Rankings",
          intro:
            "Read practical guides on local search strategy, technical schema, and tracking local keyword movement.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Local & Geo-Targeted SEO",
              summary:
                "Turn city-modified keywords into high-converting service hubs and Map Pack authority.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Local Google Rankings & Map Pack Visibility",
              summary:
                "Track city-specific impressions, clicks, and GBP actions after shipping local audit fixes.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Local SEO & GBP Optimization Toolkit",
              summary:
                "Audit local signals, optimize GBP, build city matrices, and generate review QR codes for free.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Free Local SEO Audit Tool FAQ"
        faqs={faqs}
      />
    </>
  );
}
