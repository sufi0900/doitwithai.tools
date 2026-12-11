import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import NapConsistencyCheckerClient from "@/features/nap-consistency-checker/NapConsistencyCheckerClient";

const pageUrl = "https://doitwithai.tools/tools/nap-consistency-checker";
const title =
  "Free NAP Consistency Checker & Local Citation Formatter | Local SEO";
const description =
  "Audit Name, Address, and Phone (NAP) consistency across local directories, normalize USPS street and suite abbreviations, and export a Master Citation Sheet (.CSV).";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "AI SEO · Local Citations & NAP Consistency",
  ctaText: "Audit NAP Citations Free.",
  features: "USPS Normalization,Mismatch Severity Audit,Master Citation CSV",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "nap consistency checker",
    "local citation formatter",
    "nap audit tool local seo",
    "usps address formatter seo",
    "local seo citation master sheet csv",
    "google maps nap consistency",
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
    question: "Why does NAP consistency matter for Local SEO and Google Maps?",
    answer:
      "Search engines and AI assistants cross-check your business Name, Address, and Phone number (NAP) across your website, Google Business Profile, Apple Business Connect, Bing Places, Yelp, BBB, and data aggregators. Conflicting phone numbers, old street addresses, or duplicate listings erode entity confidence and cost you Map Pack visibility.",
  },
  {
    question: "Do minor street abbreviations like 'St.' vs 'Street' hurt local rankings?",
    answer:
      "Modern search engines normalize standard USPS abbreviations (such as 'St' vs 'Street' or 'Ste' vs '#'), which this tool classifies as a 'Normalized Match'. Material conflicts—like a wrong phone digit, missing suite number, old address, or inconsistent trading name—are what hurt rankings and customer calls.",
  },
  {
    question: "What are Local SEO Data Aggregators and why should I fix them?",
    answer:
      "Data aggregators such as Data Axle, Localeze, and Foursquare syndicate your business NAP record to hundreds of downstream GPS apps, local directories, and voice assistants. If an old address keeps reappearing on directories, updating the upstream aggregator stops the bad data at the source.",
  },
  {
    question: "In what order should I fix NAP inconsistencies?",
    answer:
      "Start with your own website (footer, contact page, location pages, and LocalBusiness JSON-LD), then update your Google Business Profile, followed by Tier 1 platforms (Apple Business Connect, Bing Places, Yelp, Facebook, BBB), and finally industry-specific directories.",
  },
  {
    question: "Should I delete outdated directory listings or update them?",
    answer:
      "Always claim and update outdated listings rather than deleting them, unless the listing is a true duplicate on the same platform. Updating preserves existing citation authority while eliminating conflicting contact data.",
  },
  {
    question: "How do call-tracking phone numbers affect NAP consistency?",
    answer:
      "Keep your canonical local phone number as the visible secondary/consistent record across citations, and if you use dynamic call tracking on your website, use JavaScript number insertion (DNI) while keeping your canonical phone number in LocalBusiness JSON-LD and directory profiles.",
  },
  {
    question: "How often should a local business run a NAP consistency audit?",
    answer:
      "Run a quick quarterly audit on your core Tier 1 profiles (Google, Apple, Bing, Yelp, Facebook) and trigger a full citation audit immediately after any move, suite change, rebrand, phone number update, or new branch opening.",
  },
  {
    question: "How do I use the downloadable Citation Master Sheet (.CSV)?",
    answer:
      "Click 'Download Citation Master Sheet (.CSV)' to export your USPS-standardized canonical NAP alongside a structured audit sheet your team or VA can use to update Tier 1, Tier 2, and industry directories cleanly.",
  },
];

export default function NapConsistencyCheckerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools NAP Consistency Checker & Local Citation Formatter",
        alternateName: [
          "NAP Consistency Checker",
          "Local Citation Formatter",
          "USPS NAP Audit Tool",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Standardize your canonical business Name, Address, Suite, and Phone into USPS and E.164 formats",
          "Compare pasted directory citations against your source-of-truth NAP and score consistency out of 100",
          "Separate harmless USPS abbreviations from critical phone, suite, or address mismatches",
          "One-click auto-normalize citations and export a ready-to-use Master Citation Sheet (.CSV)",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to audit NAP consistency and format local SEO citations",
        description:
          "Standardize your source-of-truth NAP, detect directory mismatches, and export a clean citation tracker in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your canonical Master Business NAP",
            text: "Supply your exact Google Business Profile trading name, street address, suite number, city, state, postal code, and primary local phone number.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Paste directory citations to score matches and mismatches",
            text: "Audit your listings from GBP, Apple Maps, Bing Places, Yelp, BBB, and niche directories to isolate material phone, suite, or name errors.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Auto-normalize and download your Master Citation CSV",
            text: "Generate USPS-normalized citation strings and export the CSV master sheet to update your website, GBP, and top directories in priority order.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "NAP Consistency Checker", item: pageUrl },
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
        slug="nap-consistency-checker"
        title="NAP Consistency Checker & Local Citation Formatter"
        description="Compare your canonical Business Name, Address, and Phone (NAP) against directory listings, distinguish harmless USPS abbreviation differences from ranking-killing phone/address conflicts, and export a Master Citation CSV."
        categoryLabel="Local SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <NapConsistencyCheckerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="nap-consistency-checker"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Local Citation Hygiene",
          heading: "How Do You Audit and Fix NAP Consistency for Local SEO?",
          body: "Lock in one approved canonical Name, USPS-standardized Address, and local Phone number as your source of truth, then update your website footer, contact page, and LocalBusiness JSON-LD first. Next, fix material mismatches (wrong phone digits, missing suites, old addresses, or duplicates) on Google Business Profile, Apple Business Connect, Bing Places, Yelp, and top industry directories.",
        }}
        workflow={{
          eyebrow: "3-Step Citation Hygiene Workflow",
          heading: "Standardize Your Canonical NAP & Audit Directories in Minutes",
          intro:
            "Stop wasting hours on harmless punctuation tweaks while a wrong phone number or old suite silently drains local Map Pack trust.",
          steps: [
            {
              num: "1",
              title: "Set Your Source-of-Truth NAP",
              body: "Enter your exact GBP trading name, street, suite, city, state, ZIP, and local phone to generate your USPS & E.164 canonical record.",
            },
            {
              num: "2",
              title: "Audit Pasted Directory Listings",
              body: "Compare live citations across GBP, Apple Maps, Bing, Yelp, and niche directories to separate benign abbreviations from critical errors.",
            },
            {
              num: "3",
              title: "Normalize & Export Master CSV",
              body: "One-click normalize your citation list and download the Master Citation Sheet (.CSV) to hand off to your team or VA.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Signal Over Noise in Local Citations",
          heading: "Why Local SEOs & SMBs Standardize Citations Here First",
          intro:
            "Not every formatting difference is an emergency—this checker separates real entity conflicts from harmless postal abbreviations.",
          items: [
            {
              title: "USPS & E.164 Canonical Formatting",
              body: "Produces one clean street, suite, postal, and phone format you can reuse identically across your footer, schema, and directories.",
              accent: "blue",
            },
            {
              title: "Severity-Aware Mismatch Triage",
              body: "Distinguishes 'Normalized Match' ('St.' vs 'Street') from ranking-killing wrong digits, old addresses, or rebranded business names.",
              accent: "emerald",
            },
            {
              title: "Exportable Master Citation CSV",
              body: "Downloads a ready-to-execute spreadsheet so your team can fix Tier 1 platforms, aggregators, and niche directories systematically.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 NAP Discrepancy Triage Matrix",
          heading: "Which Citation Differences Actually Hurt Local Rankings?",
          intro:
            "Prioritize fixes that break customer calls, split Google Knowledge Graph entities, or feed bad data downstream.",
          headers: [
            "Discrepancy Type",
            "Local SEO Impact",
            "Fix Priority",
            "Recommended Action",
          ],
          rows: [
            [
              "Wrong Phone Number or Old Address",
              "Critical (splits entity & loses calls)",
              "Immediate (Day 1)",
              "Update website, GBP, Apple, Bing, Yelp & upstream aggregators",
            ],
            [
              "Duplicate Listings on GBP / Yelp",
              "High (dilutes reviews & prominence)",
              "Immediate (Week 1)",
              "Merge or suppress duplicates and consolidate onto one profile",
            ],
            [
              "Old Brand Name or Missing Suite #",
              "Moderate–High (confuses customers)",
              "High (Week 1–2)",
              "Align legal/DBA trading name and exact unit number across Tier 1",
            ],
            [
              "USPS Abbreviations ('St.' vs 'Street')",
              "Minimal (auto-normalized by engines)",
              "Low (standardize opportunistically)",
              "Use one clean USPS format going forward without panicking",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Citation Cleanup Playbook",
          heading: "High-Leverage NAP Habits vs. Common Directory Mistakes",
          practicesTitle: "How to Build Bulletproof Local Entity Consensus",
          practices: [
            {
              title: "Fix Your Website & LocalBusiness Schema First",
              body: "Update your footer, contact page, location pages, and JSON-LD before touching external sites—your domain is the primary entity anchor.",
            },
            {
              title: "Prioritize High-Authority Maps & Industry Directories",
              body: "Focus on Google Business Profile, Apple Business Connect, Bing Places, Yelp, Facebook, BBB, plus 10–15 niche directories (Avvo, Healthgrades, TripAdvisor, Houzz) before chasing obscure sites.",
            },
            {
              title: "Fix Upstream Data Aggregators When Bad Data Returns",
              body: "If an old address keeps reappearing on directories, trace and update the upstream aggregator (Data Axle, Localeze, Foursquare) feeding those sites.",
            },
            {
              title: "Log Every Fix & Re-Audit Quarterly",
              body: "Keep your exported Master Citation CSV updated with login credentials and verification dates so moves or phone changes take hours instead of months.",
            },
          ],
          mistakesTitle: "NAP Consistency Mistakes to Avoid",
          mistakes: [
            "Deleting incorrect directory listings instead of claiming and updating them, which needlessly throws away citation equity.",
            "Using different tracking phone numbers across Yelp, Bing, and Facebook without keeping your canonical number consistent.",
            "Keyword-stuffing your business name on directories (e.g., adding city/service words not on your storefront signage).",
            "Forgetting to update LocalBusiness JSON-LD and footer NAP after relocating or adding a suite number.",
          ],
          sourceUrl: "https://support.google.com/business/answer/3038177",
          sourceLabel:
            "Google Business Profile Help: Guidelines for Representing Your Business",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Local SEO & Entity Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This NAP Consistency Checker",
          heading: "Six Practical Local Citation & Rebrand Workflows",
          items: [
            {
              title: "Businesses Moving Offices or Adding Suites",
              body: "Lock in the new USPS-formatted address and systematically update every Tier 1 and niche listing without leaving ghosts behind.",
            },
            {
              title: "Rebranded SMBs Cleaning Up Legacy Names",
              body: "Audit old DBA names against your current GBP title so Google reconciles historical mentions into one entity.",
            },
            {
              title: "Multi-Location Brands & Franchises",
              body: "Generate a clean Master Citation CSV for each branch with unique local phone numbers and branch-specific URLs.",
            },
            {
              title: "Home Services & Service-Area Businesses",
              body: "Ensure phone numbers, service-area policies, and business names stay aligned across GBP, Angi, HomeAdvisor, Yelp, and BBB.",
            },
            {
              title: "Law, Medical & Dental Practices",
              body: "Standardize practitioner and clinic NAP across Avvo, FindLaw, Healthgrades, Zocdoc, and Apple Business Connect.",
            },
            {
              title: "Local SEO Agencies Onboarding New Clients",
              body: "Run a 5-minute citation audit and export a ready-to-assign CSV cleanup sheet for your fulfillment team.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & Keyword Studio",
          headline: "Pair Clean NAP Citations With High-Converting Location Pages",
          description:
            "Consistent citations build local trust; strong city landing pages capture the organic clicks. Research local keywords in Keyword Studio and optimize every branch page in On-Page Studio.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Align visible footer NAP, headings, and local keywords on every location page",
            "Find high-intent Service + City and suburb search opportunities",
            "Combine Map Pack citation trust with strong organic local pages",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Local SEO Stack With 6 Related Free Tools",
          intro:
            "Embed matching LocalBusiness schema, audit your Google Business Profile, plan city pages, and build Google review momentum.",
          tools: [
            {
              slug: "local-business-schema-generator",
              label: "Local Business Schema Generator",
              why: "Embed your exact USPS-standardized NAP, GeoCoordinates, hours, and sameAs directory links in JSON-LD.",
            },
            {
              slug: "local-seo-audit-tool",
              label: "Local SEO Audit Tool",
              why: "Score Map Pack 3-Pack readiness, near me keyword coverage, NAP citations, and local schema together.",
            },
            {
              slug: "google-business-profile-auditor",
              label: "Google Business Profile Auditor",
              why: "Audit all 10 GBP ranking signals including categories, velocity benchmarks, Q&As, and weekly posts.",
            },
            {
              slug: "local-seo-service-page-planner",
              label: "Local SEO Service Page Planner",
              why: "Build cannibalization-free City × Service pages with unique local proof and matching branch NAP.",
            },
            {
              slug: "google-review-link-generator",
              label: "Google Review Link Generator",
              why: "Generate a 1-click Place ID review link and printable counter QR poster to boost review velocity.",
            },
            {
              slug: "google-review-response-generator",
              label: "Google Review Response Generator",
              why: "Draft natural 5-star owner replies and calm 1-star de-escalation responses for every review.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Local Entity & Citation Authority",
          intro:
            "Use structured prompts to audit entity consistency, find niche directories, and optimize local landing pages.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Local Entity Prompts",
              desc: "Strengthen cross-directory entity consensus so Google AI Overviews and voice assistants recommend your business.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "List the top 15 high-authority niche directories and local associations for a [Industry] business in [City] to strengthen entity consensus...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Location Landing Page Prompts",
              desc: "Write city and contact pages with crystal-clear NAP blocks, directions, and neighborhood proof.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Create a location page template for [Business Name] in [City] with matching canonical NAP, parking directions, and local FAQs...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Local Hub Prompts",
              desc: "Link your branch pages, core services, and local guides into a clean regional authority structure.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Map an internal linking hub connecting our [Number] branch location pages to our core services across [Region]...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Local Citations, Entity Trust & Map Pack Growth",
          intro:
            "Explore practical playbooks on turning consistent local citations and city pages into measurable calls and leads.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Local & Entity SEO",
              summary:
                "Pair clean NAP consensus with targeted local service hubs to dominate Map Pack and organic results.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Local Google Rankings After Citation Cleanup",
              summary:
                "Track city-level impressions, calls, and Map Pack visibility after resolving NAP mismatches.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Local SEO & Citation Toolkit",
              summary:
                "Audit NAP consistency, build LocalBusiness JSON-LD, optimize GBP, and generate review QR posters free.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="NAP Consistency & Citation Formatter FAQs"
        faqs={faqs}
      />
    </>
  );
}
