import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import LocalSeoServicePagePlannerClient from "@/features/local-seo-service-page-planner/LocalSeoServicePagePlannerClient";

const pageUrl =
  "https://doitwithai.tools/tools/local-seo-service-page-planner";
const title =
  "Free Local SEO Service-Area & City Landing Page Matrix Planner";
const description =
  "Plan a non-spammy City × Service landing page matrix, generate unique local H1s, meta titles, and H2 outlines, and prevent Google doorway-page penalties.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "local seo service page planner",
    "service area page template",
    "city landing page seo matrix",
    "avoid doorway pages local seo",
    "local seo url structure planner",
    "service area business seo tool",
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
        alt: "Do It With AI Tools Local SEO Service-Area and City Page Matrix Planner",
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
      "How do I rank in neighboring cities where I don't have a physical office?",
    answer:
      "While your Google Business Profile ranks strongest near your verified address, your website can rank organically in surrounding suburbs by publishing dedicated, genuinely helpful Service-Area (City) landing pages backed by real local job photos, city-specific testimonials, and neighborhood proof.",
  },
  {
    question:
      "What makes a city landing page get flagged as a 'Doorway Page' by Google?",
    answer:
      "Google's spam policies target mass-produced city pages that simply find-and-replace the city name on identical boilerplate text—especially for towns you don't actively serve. Make every page substantively unique with real local projects, neighborhood/ZIP details, regional code or climate context, and customer reviews from that city.",
  },
  {
    question:
      "Should I create a separate page for every single service in every single city?",
    answer:
      "No. Launching 10 services × 20 cities (200 thin pages) causes keyword cannibalization and triggers doorway filters. Instead, build dedicated '/services/[service]' hub pages anchored to your primary hub city, and create comprehensive city pages only for Tier 1 and Tier 2 suburbs where you have real demand and local proof.",
  },
  {
    question:
      "What is the difference between a Service Area Page and a Location Page?",
    answer:
      "A Location Page represents a physical storefront or office customers visit in that city. A Service Area Page represents a city or suburb your team travels to serve—never claim a fake 'our [City] office' address on a service-area page.",
  },
  {
    question: "How should internal links connect service pages and city pages?",
    answer:
      "Use a clean hub-and-spoke structure: link from your core '/services/*' pages down to your priority city pages ('Also serving Aurora, Lakewood, and Littleton'), link from a main Service Areas hub to every city page, and link each city page back up to your core services—never leave city pages reachable only via XML sitemap.",
  },
  {
    question: "Which cities should I build landing pages for first?",
    answer:
      "Pull the last 12 months of CRM or invoice data by city and cross-reference with local search volume. Launch Tier 1 markets (active jobs + 100+ monthly searches) first, followed by Tier 2 suburbs, and group tiny low-demand towns into a single regional coverage page.",
  },
  {
    question: "What four questions should every local landing page answer above the fold?",
    answer:
      "High-converting service-area pages answer four buyer questions immediately: (1) Do you serve my city/neighborhood? (2) Can you solve my exact problem? (3) Have you completed real work nearby? (4) What happens next (call, quote, or booking)?",
  },
  {
    question: "What file formats can I export from this matrix planner?",
    answer:
      "Download your complete City × Service URL silo as a spreadsheet-ready CSV matrix, or export any selected page's H1, meta tags, H2 outline, localized intro, and city-specific FAQs as Markdown (.md).",
  },
];

export default function LocalSeoServicePagePlannerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Local SEO Service-Area & City Page Matrix Planner",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Generate a cannibalization-free City × Service URL silo separating core services from suburb pages",
          "Build localized H1s, under-60-character meta titles, meta descriptions, and H2 outlines",
          "Generate localized intro paragraphs, city-specific FAQs, and anti-doorway local proof checklists",
          "Export full page matrices to CSV and individual localized briefs to Markdown (.md)",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to plan cannibalization-free local service and city landing pages in three steps",
        description:
          "Define your core services and priority cities, build a clean hub-and-spoke URL silo with anti-doorway proof checklists, and export CSV or Markdown briefs.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your business details, core services, hub city, and priority suburbs",
            text: "Focus on Tier 1 and Tier 2 cities where you actually complete jobs and have verifiable local proof.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect your hub-and-spoke URL silo and refine titles and H1s",
            text: "Review how core '/services/*' pages connect to '/locations/*' suburb pages without competing for the same keywords.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Generate localized city briefs and export CSV or Markdown",
            text: "Create localized intros, city FAQs, and proof checklists for each page, then download your matrix or individual writer briefs.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Local SEO Service Page Planner", item: pageUrl },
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
        slug="local-seo-service-page-planner"
        title="Service-Area & City Landing Page Matrix Planner"
        description="Turn your services and target cities into a clean, cannibalization-free URL silo with localized meta tags, H2 outlines, internal linking paths, and anti-doorway page proof checklists."
        categoryLabel="Local SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <LocalSeoServicePagePlannerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="local-seo-service-page-planner"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Service-Area & City Pages",
          heading: "How Do You Build City Landing Pages That Rank Without Doorway Penalties?",
          body: "Build dedicated city pages only for markets you genuinely serve with measurable demand, organize them in a clean hub-and-spoke URL silo (separating core service hubs from suburb pages), and make every page substantively unique with real local job photos, city-specific customer reviews, neighborhood/ZIP coverage, and tailored FAQs—never find-and-replace templates.",
        }}
        workflow={{
          eyebrow: "3-Step Local Architecture Workflow",
          heading: "Map Services, Suburbs & Localized Briefs Without Cannibalization",
          intro:
            "Turn your service list and priority coverage area into an organized rollout matrix ready for writers and developers.",
          steps: [
            {
              num: "1",
              title: "Define Services & Priority Cities",
              body: "Enter your business name, hub city, core services, priority suburbs, and real local differentiators.",
            },
            {
              num: "2",
              title: "Customize Silo, Titles & H1s",
              body: "Review the cannibalization-free URL structure and edit any page's H1, meta title, or meta description inline.",
            },
            {
              num: "3",
              title: "Generate City Briefs & Export",
              body: "Build localized intros, city FAQs, and anti-doorway proof checklists, then export CSV matrices or Markdown briefs.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for 2026 Anti-Doorway Standards",
          heading: "Why Service-Area Businesses & Agencies Plan City Rollouts Here",
          intro:
            "Prevents thin 200-page clone explosions by pairing disciplined URL architecture with per-city local proof prompts.",
          items: [
            {
              title: "Hub-and-Spoke URL Silos",
              body: "Separates core '/services/*' pages anchored to your hub city from '/locations/*' suburb pages so URLs never cannibalize each other.",
              accent: "blue",
            },
            {
              title: "Anti-Doorway Local Proof Guardrails",
              body: "Reminds writers to add real project photos, city-specific testimonials, neighborhood landmarks, and local code or permit details.",
              accent: "emerald",
            },
            {
              title: "CSV Rollout Matrix & Markdown Briefs",
              body: "Exports your entire multi-city plan to CSV for tracking and generates localized per-page Markdown briefs in one click.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "City Prioritization & Anti-Doorway Matrix (2026)",
          heading: "Which Cities Deserve Standalone Pages vs. Regional Grouping?",
          intro:
            "Start with real CRM job history and local search volume—launching your highest-proof Tier 1 markets first outperforms mass-publishing 50 thin towns.",
          headers: [
            "Market Tier",
            "Demand & Service History",
            "Recommended Page Strategy",
            "Required Local Proof",
          ],
          rows: [
            [
              "Tier 1 (Hub & Top Suburbs)",
              "Active jobs + 100+ monthly local searches",
              "Dedicated full-depth City + Service page",
              "Local job photos, city reviews, ZIPs & permit/code notes",
            ],
            [
              "Tier 2 (Secondary Suburbs)",
              "Active jobs + 30–99 monthly searches",
              "Focused /locations/[city] page covering core services",
              "Neighborhood landmarks, driving radius & 2+ city FAQs",
            ],
            [
              "Tier 3 (Small Nearby Towns)",
              "Occasional jobs + <30 monthly searches",
              "Group into 1 regional county/metro Service Area page",
              "Clear coverage map + honest list of towns served",
            ],
            [
              "Unserved / Zero-Demand Cities",
              "No service history + negligible demand",
              "Skip — do NOT publish (high doorway-page risk)",
              "Wait until you complete real local jobs there",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Service-Area Page Playbook",
          heading: "High-Ranking City Page Habits vs. Doorway Page Traps",
          practicesTitle: "How to Make Every Service-Area Page Convert & Rank",
          practices: [
            {
              title: "Prioritize Real Service Data Before Picking Target Cities",
              body: "Export your last 12 months of invoices or leads by city and pair them with local keyword demand so every published URL targets a real revenue market.",
            },
            {
              title: "Answer the 4 Buyer Conversion Questions Above the Fold",
              body: "Confirm immediately: Do you serve my area? Can you solve my exact problem? Have you done this nearby? How fast can I book or get an estimate?",
            },
            {
              title: "Weave City Pages Into Real Site Navigation & Internal Links",
              body: "Link city pages from your Service Areas hub, core service pages, and local case studies—never bury them as orphan pages only in your XML sitemap.",
            },
            {
              title: "Add Genuine Local Context, Photos & ServiceAreaBusiness Schema",
              body: "Swap stock images for real before-and-after job photos, mention regional climate or permit realities, and embed clean LocalBusiness/areaServed JSON-LD.",
            },
          ],
          mistakesTitle: "City Landing Page Mistakes to Avoid",
          mistakes: [
            "Find-and-replacing city names across 50 identical boilerplate pages—the textbook Google doorway-page spam signal.",
            "Claiming fake 'our [Suburb] office' addresses when you operate as a mobile service-area business from a central hub.",
            "Building a bloated 10 services × 20 cities matrix (200 thin pages) that dilutes crawl budget and triggers cannibalization.",
            "Using spammy folder names like '/city-pages/' or keyword-stuffed slugs like '/austin-tx-best-plumber-near-me/'.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/essentials/spam-policies#doorway-abuse",
          sourceLabel: "Google Search Central: Doorway Abuse Spam Policy",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Local SEO & Content Architecture Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Service-Area Page Planner",
          heading: "Six Practical Multi-City & Suburb SEO Workflows",
          items: [
            {
              title: "Home Services & Trades (HVAC, Plumbing, Roofing)",
              body: "Expand organic rankings from your headquarters ZIP code into high-income surrounding suburbs safely.",
            },
            {
              title: "Regional Law Firms & Multi-County Practices",
              body: "Map practice-area hub pages cleanly to target counties and municipalities with unique local court/statute context.",
            },
            {
              title: "Mobile & On-Site Services (Cleaning, Detailing, Care)",
              body: "Build honest Service Area Pages without needing physical storefronts in every neighborhood you cover.",
            },
            {
              title: "Hybrid Storefront + Delivery Businesses",
              body: "Pair physical Location Pages for brick-and-mortar stores with Service Area Pages for surrounding delivery zones.",
            },
            {
              title: "Local SEO Agencies Scoping 90-Day Rollouts",
              body: "Export a clean CSV page matrix and sample Markdown city briefs for fast client architecture approval.",
            },
            {
              title: "Multi-Suburb Healthcare & Specialty Clinics",
              body: "Capture nearby commuter suburbs with clear driving directions, parking notes, and neighborhood patient reviews.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & Keyword Studio",
          headline: "Turn Your City Matrix Into Unique, Publish-Ready Landing Pages",
          description:
            "Validate city-level search volume in Keyword Studio, then draft genuinely localized service pages—complete with neighborhood proof and FAQs—inside the AI Content Writer.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Verify monthly search demand for each Service + City target before writing",
            "Draft unique, human-first local copy tailored to each suburb's real proof",
            "Keep titles, H1s, and internal links consistent across every rollout wave",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "Launch Your Local Pages With 6 Related Free SEO Tools",
          intro:
            "Audit local signals, optimize GBP, generate LocalBusiness schema, lock in NAP consistency, and prevent cannibalization.",
          tools: [
            {
              slug: "local-seo-audit-tool",
              label: "Local SEO Audit Tool",
              why: "Benchmark your overall Map Pack readiness, near me coverage, and local schema before launching new pages.",
            },
            {
              slug: "google-business-profile-auditor",
              label: "Google Business Profile Auditor",
              why: "Align your GBP service areas and categories with the exact hub and suburb pages you plan here.",
            },
            {
              slug: "local-business-schema-generator",
              label: "Local Business Schema Generator",
              why: "Generate valid LocalBusiness JSON-LD with exact areaServed cities for every published location page.",
            },
            {
              slug: "nap-consistency-checker",
              label: "NAP Consistency Checker",
              why: "Ensure your crawlable footer NAP matches your GBP and core directories across every city page.",
            },
            {
              slug: "keyword-cannibalization-finder",
              label: "Keyword Cannibalization Finder",
              why: "Audit existing service and city URLs to catch overlapping pages competing for the same local queries.",
            },
            {
              slug: "internal-link-opportunity-finder",
              label: "Internal Link Opportunity Finder",
              why: "Find natural internal link placements from your blog and service hubs down to new city landing pages.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Unique Local Copy & City FAQs",
          intro:
            "Use structured prompts to write genuinely localized city introductions, neighborhood proof sections, and buyer FAQs.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Anti-Doorway City Copy Prompts",
              desc: "Turn local project notes, neighborhoods, and climate/code quirks into unique city landing page copy.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write a unique 250-word service-area section for [Service] in [Suburb] incorporating these 2 local project details and neighborhoods without boilerplate...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Local Silo Architecture Prompts",
              desc: "Design clean internal linking paths connecting core service hubs, suburb pages, and local case studies.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Build a 2-level hub-and-spoke internal linking map for [Business] covering 4 core services and 6 Tier-1 suburbs around [Metro]...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Local FAQ & Entity Prompts",
              desc: "Craft concise city-specific FAQs covering arrival times, travel fees, and local permits for AI Overviews.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Generate 5 city-specific FAQs for [Service] in [City] answering response time, local permits, pricing estimates, and neighborhoods served...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Scale Multi-City Local SEO Safely Without Spam Risks",
          intro:
            "Read practical guides on local site architecture, city page conversions, and tracking regional rankings.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Local City Silos",
              summary:
                "Turn city-modified keyword research into high-converting service hubs and suburb landing pages.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings Across Multiple Cities",
              summary:
                "Monitor Search Console impressions, clicks, and indexation after launching new service-area pages.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Local SEO & City Page Planning Stack",
              summary:
                "Plan URL silos, audit GBP, generate schema, and verify internal links with zero subscriptions.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Local SEO Service-Area Page Planner FAQ"
        faqs={faqs}
      />
    </>
  );
}
