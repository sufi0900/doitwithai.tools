import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import LocalBusinessSchemaGeneratorClient from "@/features/local-business-schema-generator/LocalBusinessSchemaGeneratorClient";

const pageUrl =
  "https://doitwithai.tools/tools/local-business-schema-generator";
const title =
  "Free LocalBusiness Schema Markup Generator (JSON-LD) | 35+ Subtypes";
const description =
  "Build validated LocalBusiness JSON-LD structured data with 35+ industry subtypes, GeoCoordinates, OpeningHoursSpecification, areaServed cities, and sameAs links.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "AI SEO · Local Structured Data & Entity Graph",
  ctaText: "Build Valid JSON-LD Free.",
  features: "35+ Local Subtypes,GeoCoordinates & Hours,sameAs Entity Graph",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "localbusiness schema generator",
    "local business json-ld markup generator",
    "google local business structured data",
    "openinghoursspecification json-ld",
    "geocoordinates areaserved schema",
    "local seo schema markup tool",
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
      "Why should I use a specific LocalBusiness subtype instead of generic LocalBusiness?",
    answer:
      "Schema.org defines specific subtypes such as Dentist, HVACBusiness, LegalService, Plumber, Restaurant, AutoRepair, and HairSalon. Declaring the most specific subtype gives Google Search, Google Maps, and AI answer engines an unambiguous machine-readable signal of your exact business category.",
  },
  {
    question: "How do GeoCoordinates and areaServed strengthen Local SEO?",
    answer:
      "GeoCoordinates confirm your exact latitude and longitude pin, while areaServed explicitly declares the cities, suburbs, or postal codes your team serves—helping search engines and AI local assistants connect your listing to neighboring city and 'near me' queries.",
  },
  {
    question: "What URLs should I place inside the sameAs property?",
    answer:
      "Include your official Google Business Profile link, Apple Business Connect, Yelp, Better Business Bureau (BBB), Facebook, Instagram, and LinkedIn company pages so search engines and LLMs reconcile all external citations as one verified entity.",
  },
  {
    question: "How should overnight, 24-hour, or seasonal hours be formatted in OpeningHoursSpecification?",
    answer:
      "Per Google Search Central guidelines, define overnight hours in a single OpeningHoursSpecification block (for example opens '18:00' and closes '03:00'), set 24-hour operations to '00:00'–'23:59', mark closed days as '00:00'–'00:00', and use validFrom and validThrough for holiday or seasonal schedules.",
  },
  {
    question: "Where should I embed the generated LocalBusiness JSON-LD script?",
    answer:
      "Embed the <script type='application/ld+json'> block in the server-rendered HTML <head> or body of your homepage (for single-location SMBs) or each dedicated location landing page (for multi-location brands). Avoid injecting schema only via delayed client-side JavaScript, which some AI crawlers skip.",
  },
  {
    question: "Should multi-location businesses use one LocalBusiness block or separate ones?",
    answer:
      "Each physical branch should have its own dedicated location page with a unique LocalBusiness JSON-LD block containing a stable @id URI (such as https://example.com/austin/#localbusiness), exact branch NAP, local GeoCoordinates, and branch-specific opening hours.",
  },
  {
    question: "How do I validate my LocalBusiness schema after pasting it?",
    answer:
      "Test the live URL or pasted code in Google's Rich Results Test, our Structured Data Validator, and Google Search Console's URL Inspection tool to confirm zero syntax errors, valid PostalAddress fields, and crawlable high-resolution image URLs.",
  },
  {
    question: "Can service-area businesses (SABs) without a public storefront use LocalBusiness schema?",
    answer:
      "Yes. Service-area businesses such as plumbers, mobile detailers, or HVAC contractors can use their specific subtype (e.g., Plumber or HVACBusiness), populate areaServed with the cities or counties they serve, and match their public NAP details to their Google Business Profile.",
  },
];

export default function LocalBusinessSchemaGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools LocalBusiness JSON-LD Schema Markup Generator",
        alternateName: [
          "LocalBusiness Schema Generator",
          "Local SEO JSON-LD Generator",
          "Google Local Business Structured Data Builder",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Generate Google-preferred LocalBusiness JSON-LD across 35+ specific Schema.org industry subtypes",
          "Configure exact PostalAddress, GeoCoordinates latitude/longitude, and areaServed cities",
          "Output OpeningHoursSpecification schedules and sameAs citation graph links",
          "Copy ready-to-embed script tags or download clean .json files locally with zero login",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to generate valid LocalBusiness JSON-LD schema markup",
        description:
          "Build and validate LocalBusiness structured data with specific subtypes, GeoCoordinates, opening hours, and sameAs entity links in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Select your specific Schema.org LocalBusiness subtype and NAP",
            text: "Choose from 35+ subtypes such as Dentist, HVACBusiness, LegalService, or Restaurant and enter your exact GBP business name, URL, phone, and priceRange.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Add PostalAddress, GeoCoordinates, OpeningHours, and areaServed",
            text: "Fill in your street address, latitude and longitude coordinates, served cities or suburbs, business hours, and official sameAs directory URLs.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy the JSON-LD script tag, embed in HTML, and validate",
            text: "Copy the generated <script type='application/ld+json'> snippet or download the .json file, paste it into your server-rendered page HTML, and test it in Google Rich Results Test.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "LocalBusiness Schema Generator", item: pageUrl },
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
        slug="local-business-schema-generator"
        title="LocalBusiness JSON-LD Schema Markup Generator"
        description="Generate rich, machine-readable LocalBusiness JSON-LD across 35+ industry subtypes with verified PostalAddress, GeoCoordinates, OpeningHoursSpecification, areaServed cities, and sameAs citation links."
        categoryLabel="Local SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <LocalBusinessSchemaGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="local-business-schema-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Local Structured Data",
          heading: "What Makes LocalBusiness JSON-LD Effective for Google & AI Search?",
          body: "Google recommends JSON-LD as its preferred format for LocalBusiness structured data. Use the most specific Schema.org subtype (such as Dentist, HVACBusiness, or Restaurant), match your exact GBP Name-Address-Phone, declare GeoCoordinates, areaServed cities, and OpeningHoursSpecification, anchor external profiles via sameAs, and render the script in server HTML so both Googlebot and AI crawlers parse it cleanly.",
        }}
        workflow={{
          eyebrow: "3-Step Structured Data Workflow",
          heading: "Generate, Embed & Validate LocalBusiness JSON-LD in Minutes",
          intro:
            "Build clean, error-free local entity markup ready for WordPress, Shopify, Webflow, or Next.js without hand-coding nested JSON braces.",
          steps: [
            {
              num: "1",
              title: "Pick Your Exact Industry Subtype",
              body: "Select from 35+ Schema.org subtypes (Trades, Medical, Legal, Food, Auto, Retail) and enter your exact GBP business name, URL, and phone.",
            },
            {
              num: "2",
              title: "Configure Geo, Hours & sameAs",
              body: "Add PostalAddress, latitude/longitude GeoCoordinates, areaServed suburbs, OpeningHoursSpecification schedules, and official directory links.",
            },
            {
              num: "3",
              title: "Copy Script Tag & Validate Live",
              body: "Switch between HTML <script> or raw JSON output, copy or download .json, embed in your page head, and verify in Rich Results Test.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Entity-First Local Schema Engineering",
          heading: "Why Local SEOs & Developers Build LocalBusiness Markup Here",
          intro:
            "Generic schema snippets miss the geo-targeting and entity-reconciliation properties that drive Map Pack and AI local search confidence.",
          items: [
            {
              title: "35+ Specific Schema.org Subtypes",
              body: "Moves beyond generic LocalBusiness to exact types like Dentist, Plumber, HVACBusiness, LegalService, Restaurant, and AutoRepair.",
              accent: "blue",
            },
            {
              title: "GeoCoordinates, Hours & areaServed Built In",
              body: "Outputs properly formatted PostalAddress, coordinate pins, opening hour specifications, and multi-city service areas with zero syntax typos.",
              accent: "emerald",
            },
            {
              title: "sameAs Knowledge Graph Reconciliation",
              body: "Connects your website directly to your Google Business Profile, Apple Business Connect, Yelp, BBB, and social profiles in one unified entity.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 LocalBusiness Schema Property Guide",
          heading: "Required vs. High-Impact Recommended JSON-LD Properties",
          intro:
            "Google requires core identity properties to parse a local entity, while recommended geo and citation fields unlock stronger local and AI search disambiguation.",
          headers: [
            "Schema Property",
            "Priority",
            "What It Communicates",
            "2026 Implementation Best Practice",
          ],
          rows: [
            [
              "@type (Specific Subtype) & @id",
              "Required",
              "Exact industry classification & stable canonical entity URI",
              "Use Dentist, Plumber, LegalService, etc. + unique #localbusiness @id",
            ],
            [
              "name, url, telephone & PostalAddress",
              "Required",
              "Canonical NAP identity verified against local citations",
              "Match Google Business Profile character-for-character (suite, street, phone)",
            ],
            [
              "geo (GeoCoordinates) & areaServed",
              "High Impact",
              "Exact map pin plus surrounding cities/suburbs served",
              "Include decimal lat/lng and only real cities your team actively serves",
            ],
            [
              "openingHoursSpecification & priceRange",
              "High Impact",
              "Open-now status, overnight/holiday hours & pricing tier",
              "Keep priceRange concise (e.g., $$) and update seasonal hours accurately",
            ],
            [
              "sameAs & image (16:9, 4:3, 1:1)",
              "Entity Trust",
              "Cross-directory consensus & rich visual eligibility",
              "Link GBP, Yelp, BBB, Apple Maps & crawlable high-res photos (min 50K px)",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Local Schema Playbook",
          heading: "Structured Data Best Practices vs. Validation Traps",
          practicesTitle: "How to Make LocalBusiness Schema Work for Search & AI",
          practices: [
            {
              title: "Mirror Visible On-Page NAP & Hours Exactly",
              body: "Every street address, phone number, and opening hour inside your JSON-LD must match what visitors actually see on the page and in your Google Business Profile.",
            },
            {
              title: "Render JSON-LD in Initial Server HTML",
              body: "Place your <script type='application/ld+json'> directly in server-rendered HTML instead of delayed client-side tag managers so both Googlebot and AI crawlers read it reliably.",
            },
            {
              title: "Use One Dedicated Schema Block Per Location Page",
              body: "Multi-location businesses should place each branch's unique PostalAddress, GeoCoordinates, and local phone on its own dedicated city landing page.",
            },
            {
              title: "Pair LocalBusiness With Visible FAQPage Markup",
              body: "When a location page answers real local pricing, parking, or service-area questions visibly on the page, pairing LocalBusiness with clean FAQPage JSON-LD strengthens AEO clarity.",
            },
          ],
          mistakesTitle: "LocalBusiness Schema Mistakes to Avoid",
          mistakes: [
            "Using generic @type: 'LocalBusiness' when an exact Schema.org subtype like HVACBusiness, Dentist, or AutoRepair exists.",
            "Listing 50 unrelated cities inside areaServed that your business does not genuinely serve or mention on the page.",
            "Leaving trailing commas, unescaped quotes, or broken image URLs that fail Google Rich Results Test.",
            "Putting a different phone number or abbreviated suite format in JSON-LD than what appears in your GBP and website footer.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/appearance/structured-data/local-business",
          sourceLabel:
            "Google Search Central: Local Business Structured Data Documentation",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Technical & Local AI SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This LocalBusiness Schema Generator",
          heading: "Six Practical Structured Data Workflows for Local Brands",
          items: [
            {
              title: "Home Services & Contractors (HVAC, Plumbing, Electrical)",
              body: "Declare exact trade subtypes plus every neighboring suburb in areaServed to strengthen 'near me' visibility.",
            },
            {
              title: "Dental, Medical & Chiropractic Clinics",
              body: "Ship Dentist or MedicalClinic JSON-LD with exact clinic hours, appointment URLs, and verified healthcare directory sameAs links.",
            },
            {
              title: "Multi-Location Franchises & Regional Offices",
              body: "Generate clean, branch-specific JSON-LD scripts for every city location page without copy-paste syntax bugs.",
            },
            {
              title: "Restaurants, Cafes & Hospitality Venues",
              body: "Publish Restaurant or CafeOrCoffeeShop schema with accurate dinner/overnight OpeningHoursSpecification and priceRange.",
            },
            {
              title: "Law Firms, Accountants & Financial Advisors",
              body: "Deploy LegalService or AccountingService markup linked to state bar, BBB, and LinkedIn entity profiles.",
            },
            {
              title: "Technical SEO Agencies & Web Developers",
              body: "Produce validated JSON-LD scripts in seconds during WordPress, Webflow, Shopify, or Next.js site launches.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & Technical SEO",
          headline: "Pair Clean LocalBusiness Schema With Optimized City Pages",
          description:
            "Structured data confirms your entity, while strong on-page copy wins the click. Audit your location pages in On-Page Studio and build unique suburb content in AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Check Title, H1, internal linking, and local readability on every city page",
            "Draft non-duplicate, locally grounded service and suburb landing pages",
            "Keep schema, visible NAP copy, and local keywords 100% aligned",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Local Entity Stack With 6 Related Free Tools",
          intro:
            "Validate your generated JSON-LD, standardize NAP citations, audit your Google Business Profile, and plan location pages.",
          tools: [
            {
              slug: "structured-data-validator",
              label: "Structured Data Validator",
              why: "Test your generated LocalBusiness JSON-LD for syntax errors, missing required fields, and rich-result readiness.",
            },
            {
              slug: "nap-consistency-checker",
              label: "NAP Consistency Checker",
              why: "Verify that your JSON-LD Name, Address, and Phone match your website footer, GBP, and major directories.",
            },
            {
              slug: "local-seo-audit-tool",
              label: "Local SEO Audit Tool",
              why: "Audit GBP 3-Pack readiness, near me keyword coverage, NAP citations, and local schema signals together.",
            },
            {
              slug: "google-business-profile-auditor",
              label: "Google Business Profile Auditor",
              why: "Score 10 GBP ranking factors and align your primary/secondary categories with your schema subtype.",
            },
            {
              slug: "local-seo-service-page-planner",
              label: "Local SEO Service Page Planner",
              why: "Plan dedicated City × Service pages so each branch or service area has a clean home for its schema.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Build companion FAQPage, Organization, Article, and BreadcrumbList JSON-LD blocks for your site.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Local Entity & Technical SEO",
          intro:
            "Use structured prompts to strengthen local entity signals, write location-page FAQs, and align schema with AI search visibility.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Entity Visibility Prompts",
              desc: "Audit how AI answer engines interpret your business entity and align schema, sameAs links, and FAQs.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit our LocalBusiness entity signals for [Business Name] in [City] and list the top sameAs citations and FAQPage Q&As to strengthen AI recommendations...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Location Landing Page Prompts",
              desc: "Write locally grounded city pages whose visible NAP, hours, and service areas match your JSON-LD.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write a unique location landing page outline for [Business Name] serving [City] and [Suburbs] with local proof, pricing clarity, and matching NAP...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Service Hub Prompts",
              desc: "Map internal links between your homepage, core services, and branch location pages cleanly.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Structure a hub-and-spoke internal linking architecture connecting our LocalBusiness location pages to our core service guides...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Go Deeper on Structured Data & Local Search Authority",
          intro:
            "Learn how technical schema, local keyword architecture, and ranking tracking work together for SMB growth.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Local & Entity SEO",
              summary:
                "Turn city + service keyword research into entity-backed landing pages that rank in Maps and AI Overviews.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Track Local Google Rankings After Schema Updates",
              summary:
                "Monitor city-level impressions, clicks, and Map Pack gains after shipping validated LocalBusiness JSON-LD.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Local SEO & Schema Toolkit",
              summary:
                "Generate LocalBusiness JSON-LD, validate structured data, audit GBP, and build review QR kits in one place.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="LocalBusiness Schema Markup Generator FAQs"
        faqs={faqs}
      />
    </>
  );
}
