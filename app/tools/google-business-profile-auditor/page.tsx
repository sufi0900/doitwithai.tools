import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import GoogleBusinessProfileAuditorClient from "@/features/google-business-profile-auditor/GoogleBusinessProfileAuditorClient";

const pageUrl =
  "https://doitwithai.tools/tools/google-business-profile-auditor";
const title =
  "Free Google Business Profile (GBP) Auditor & AI Optimizer | Local SEO";
const description =
  "Audit your Google Business Profile across 10 Local Pack ranking factors, score Relevance and Prominence, and generate a compliant 750-character GBP description, Q&As, and weekly posts.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "google business profile auditor",
    "free gbp audit tool",
    "google business profile optimization checklist",
    "gbp description generator 750 characters",
    "google maps local pack optimizer",
    "gbp posts and qa generator",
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
        alt: "Do It With AI Tools Google Business Profile Auditor and Optimizer",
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
      "What are the most important Google Business Profile ranking factors in 2026?",
    answer:
      "Google ranks Local Pack listings across three pillars: Relevance (Primary Category, Secondary Categories, Services menu, and natural 750-character Description), Distance (verified address or service-area proximity), and Prominence (review volume, rating, <48-hour owner responses, real photos, and website SEO authority).",
  },
  {
    question:
      "Why is the Primary Category considered the #1 GBP ranking factor?",
    answer:
      "Google offers over 4,000 categories—selecting the most specific Primary Category (for example, 'Emergency Plumber' or 'Pizza Restaurant' instead of broad 'Contractor' or 'Restaurant') directly controls which high-intent local searches trigger your listing.",
  },
  {
    question: "Can keyword stuffing my GBP business name get my listing suspended?",
    answer:
      "Yes. Adding cities, pipe separators ('|'), or extra service keywords that are not part of your real-world legal or signage name violates Google's guidelines and is a top trigger for sudden GBP suspensions.",
  },
  {
    question:
      "Why should I add UTM parameters to my GBP website and appointment URLs?",
    answer:
      "Without UTM parameters (?utm_source=google&utm_medium=organic&utm_campaign=gbp), clicks from Google Maps and the Local 3-Pack often get bucketed under Direct or generic Organic traffic in GA4, hiding your true Maps ROI.",
  },
  {
    question: "Am I allowed to post my own questions and answers in GBP Q&A?",
    answer:
      "Yes. Google permits business owners to pre-seed common customer questions—such as pricing ranges, parking, service radius, or emergency hours—and publish clear official answers right on the profile.",
  },
  {
    question: "How often should I publish Google Business Profile posts and photos?",
    answer:
      "Publishing at least 1 GBP update per week (rotating Service Spotlights, Offers, and What's New) and uploading fresh real team, storefront, or completed-job photos monthly signals active management and lifts click-through rates.",
  },
  {
    question: "How does a Service-Area Business (SAB) configure its address safely?",
    answer:
      "If you travel to customers rather than hosting walk-ins at a storefront, hide your residential street address in GBP and define your realistic service areas (typically within a 1–2 hour drive) instead.",
  },
  {
    question: "Can I edit and export the generated GBP optimization pack?",
    answer:
      "Yes. Edit the 750-character description, pre-seeded Q&As, and weekly GBP posts directly in the workspace, copy any block in one click, or download the complete audit report as Markdown (.md).",
  },
];

export default function GoogleBusinessProfileAuditorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Google Business Profile (GBP) Auditor & Optimizer",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Audit Google Business Profile completeness across 10 Local Pack ranking checkpoints",
          "Detect suspension-risk title stuffing, category gaps, and missing UTM tracking tags",
          "Generate an editable 750-character GBP description, pre-seeded Q&As, and weekly GBP posts",
          "Export a complete Google Business Profile optimization report in Markdown (.md)",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to audit and optimize your Google Business Profile in three steps",
        description:
          "Score your GBP across 10 Local Pack signals, fix category and UTM gaps, and publish an optimized 750-character description, Q&As, and weekly posts.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your GBP business name, categories, location, and metrics",
            text: "Supply your exact profile title, Primary and Secondary categories, service areas, current description, and review stats.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Filter failing checkpoints and fix suspension or UTM gaps",
            text: "Inspect the 10-point Relevance and Prominence scorecard to catch title stuffing, blank services, or untagged website links.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Customize and copy your 750-char bio, Q&As, and weekly posts",
            text: "Generate or edit your ready-to-publish GBP copy pack and export the full optimization report as Markdown.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Google Business Profile Auditor", item: pageUrl },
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
        slug="google-business-profile-auditor"
        title="Google Business Profile Auditor & AI Optimizer"
        description="Score your Google Business Profile across 10 Local Pack ranking signals, uncover category and UTM gaps, and generate a compliant 750-character description, pre-seeded Q&As, and weekly GBP posts."
        categoryLabel="Local SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <GoogleBusinessProfileAuditorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="google-business-profile-auditor"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Google Business Profile Optimization",
          heading: "What Separates a Top-3 Map Pack Profile From an Invisible Listing?",
          body: "Google ranks Business Profiles on Relevance, Distance, and Prominence. The highest-leverage wins in 2026 are matching your exact legal business name (zero keyword stuffing), selecting the most specific Primary Category plus true Secondary Categories, filling all 750 description characters and Services items, tagging website URLs with UTMs, replying to every review within 48 hours, and posting fresh photos and weekly updates.",
        }}
        workflow={{
          eyebrow: "3-Step GBP Audit & Copy Pack",
          heading: "Score 10 Local Pack Signals & Generate Ready-to-Publish GBP Assets",
          intro:
            "Audit completeness, catch suspension risks early, and export a complete GBP description, Q&A seed pack, and weekly post calendar.",
          steps: [
            {
              num: "1",
              title: "Enter Your Profile Snapshot",
              body: "Input your business name, Primary/Secondary categories, city, service areas, current bio, and review count.",
            },
            {
              num: "2",
              title: "Inspect the 10-Point Scorecard",
              body: "Filter by Issues to fix missing categories, untagged UTM website links, thin descriptions, or risky title stuffing.",
            },
            {
              num: "3",
              title: "Edit & Export Your GBP Pack",
              body: "Customize the 750-character bio, pre-seeded Q&As, and weekly Offer/Spotlight posts, then copy or export Markdown.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Relevance + Compliance + Conversion",
          heading: "Why Local Businesses & Agencies Audit GBP Listings Here",
          intro:
            "Combines technical Local Pack diagnostics with ready-to-paste profile copy so you go from audit to published improvements in one session.",
          items: [
            {
              title: "10-Point Relevance & Prominence Audit",
              body: "Evaluates categories, title safety, description length, UTM tagging, service menus, review velocity, and posting cadence.",
              accent: "blue",
            },
            {
              title: "Suspension-Safe Title & UTM Guardrails",
              body: "Flags pipe-separated keyword stuffing before Google suspends your listing and checks for clean GA4 UTM attribution.",
              accent: "emerald",
            },
            {
              title: "Editable 750-Char Bio, Q&As & Weekly Posts",
              body: "Drafts compliant profile copy, owner-seeded Q&As, and a weekly posting calendar exportable as Markdown (.md).",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Google Business Profile Ranking Pillars (2026)",
          heading: "GBP Signals That Move Local 3-Pack Rankings vs. Common Leaks",
          intro:
            "Focus your monthly GBP maintenance on the fields that directly influence Relevance, Prominence, and customer conversion actions.",
          headers: [
            "GBP Profile Field",
            "Ranking Pillar",
            "2026 Best Practice",
            "Common Suspension / Leak Risk",
          ],
          rows: [
            [
              "Business Name",
              "Relevance + Compliance",
              "Exact real-world legal or storefront signage name",
              "Stuffing cities, pipes (|), or keywords triggers suspension",
            ],
            [
              "Primary & Secondary Categories",
              "Relevance (#1 Driver)",
              "Most specific Primary + 3–5 accurate Secondary categories",
              "Choosing broad parent category ('Contractor' vs 'Roofer')",
            ],
            [
              "Description, Services & Q&A",
              "Relevance + Conversion",
              "Full 750-char human bio + itemized services + owner Q&As",
              "Blank Services tab or promotional ALL-CAPS fluff",
            ],
            [
              "Reviews, Photos & Weekly Posts",
              "Prominence + Engagement",
              "Steady monthly reviews, <48h replies, real photos & 1 post/wk",
              "Unanswered negative reviews or 5-year-old stock photos",
            ],
            [
              "Website & Booking URLs",
              "Attribution + Authority",
              "Tag with ?utm_source=google&utm_medium=organic&utm_campaign=gbp",
              "Untagged clicks miscounted as Direct traffic in GA4",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 GBP Management Playbook",
          heading: "High-Converting Profile Habits vs. Suspension Triggers",
          practicesTitle: "How to Keep Your Google Business Profile Ranking Strong",
          practices: [
            {
              title: "Choose the Most Specific Primary Category Available",
              body: "Audit the exact Primary and Secondary categories used by the top 3 Map Pack competitors in your city and match your core revenue service precisely.",
            },
            {
              title: "Use All 750 Description Characters With Natural Entities",
              body: "Lead in the first 250 characters with what you do, who you serve, and your primary city/service areas—skip URLs, phone numbers, or promotional pricing inside the bio.",
            },
            {
              title: "Reply to Every Review Within 48 Hours",
              body: "Thank 5-star reviewers while naturally referencing the service provided, and address negative reviews calmly to reassure future prospects.",
            },
            {
              title: "Keep Regular & Holiday Hours Accurate Year-Round",
              body: "Wrong hours cause frustrated visits, negative reviews, and lost 'open now' filter visibility on mobile searches.",
            },
          ],
          mistakesTitle: "Google Business Profile Mistakes to Avoid",
          mistakes: [
            "Adding extra keywords or city names to your Business Name field that don't appear on your official signage or registration.",
            "Leaving duplicate listings live at the same address, splitting reviews and diluting local prominence.",
            "Uploading generic stock photos instead of real exterior, team, and completed-project imagery.",
            "Forgetting UTM parameters on your GBP website link, making it impossible to measure Maps-driven leads in GA4.",
          ],
          sourceUrl:
            "https://support.google.com/business/answer/3038177",
          sourceLabel: "Google Business Profile Guidelines for Representing Your Business",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Local SEO & Map Pack Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This GBP Auditor",
          heading: "Six Practical Google Business Profile Workflows",
          items: [
            {
              title: "Storefront Retail, Salons & Restaurants",
              body: "Optimize storefront categories, attributes, weekly specials, and fresh photo cadence to win local foot traffic.",
            },
            {
              title: "Service-Area Businesses (Plumbers, HVAC, Roofers)",
              body: "Audit hidden-address SAB setups, itemized Services menus, and surrounding city coverage safely.",
            },
            {
              title: "Multi-Location Franchise & Branch Standardization",
              body: "Check every branch profile against the same 10-point scorecard and export Markdown checklists for store managers.",
            },
            {
              title: "Post-Suspension Compliance Cleanup",
              body: "Catch keyword-stuffed titles, inconsistent categories, and policy violations before submitting a reinstatement appeal.",
            },
            {
              title: "Monthly Agency Local SEO Retainers",
              body: "Generate fresh weekly GBP posts and Q&A updates in minutes to keep client profiles active every month.",
            },
            {
              title: "New Business Launch & First-90-Day Setup",
              body: "Fill every high-impact GBP field cleanly right after video verification so your new profile gains traction faster.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & AI Content Writer",
          headline: "Strengthen the Website Page Linked From Your GBP",
          description:
            "Website SEO authority directly reinforces your Google Business Profile Prominence. Audit your GBP landing page in On-Page Studio or draft localized service content in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Match your GBP landing page H1 and Title to your exact Primary Category",
            "Build trust-rich local service copy that converts Maps clickers into calls",
            "Keep on-page SEO and Google Maps prominence working together",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Your GBP Audit With 6 Related Free Local SEO Tools",
          intro:
            "Run a full local audit, grow customer reviews, reply faster, lock in NAP consistency, generate schema, and build clean UTM links.",
          tools: [
            {
              slug: "local-seo-audit-tool",
              label: "Local SEO Audit Tool",
              why: "Combine your GBP signals with on-page 'near me' keyword placement and LocalBusiness schema checks.",
            },
            {
              slug: "google-review-link-generator",
              label: "Google Review Link Generator",
              why: "Generate a direct 1-click Google review URL and printable counter QR poster to accelerate review velocity.",
            },
            {
              slug: "google-review-response-generator",
              label: "Google Review Response Generator",
              why: "Write warm, professional owner replies to positive and critical GBP reviews within 48 hours.",
            },
            {
              slug: "nap-consistency-checker",
              label: "NAP Consistency Checker",
              why: "Ensure your website footer, GBP, Apple Maps, and Yelp use one identical Name-Address-Phone string.",
            },
            {
              slug: "local-business-schema-generator",
              label: "Local Business Schema Generator",
              why: "Mirror your GBP hours, address, phone, and service areas in validated LocalBusiness JSON-LD.",
            },
            {
              slug: "utm-link-builder",
              label: "UTM Link Builder",
              why: "Build clean GA4-ready UTM tracking URLs for your GBP Website, Booking, and Posts links.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for GBP Posts, Q&As & Local Trust",
          intro:
            "Use structured prompts to plan monthly GBP post calendars, write helpful owner Q&As, and stand out in local search.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Local Landing Page Alignment Prompts",
              desc: "Align your GBP landing page copy, services list, and FAQs with your Primary and Secondary GBP categories.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Rewrite our [City] homepage hero and Services section so it aligns naturally with our GBP Primary Category '[Category]' and 4 Secondary Categories...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Local Entity & Q&A Prompts",
              desc: "Turn common phone inquiries into crisp GBP Q&As that answer buyer questions in Maps and AI Overviews.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Draft 6 owner-seeded Google Business Profile Q&As for [Business] in [City] covering pricing estimates, turnaround time, parking, and warranties...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Local Service Menu Prompts",
              desc: "Expand your GBP Services tab into dedicated on-site service pages that rank across surrounding neighborhoods.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Map our 10 GBP Service items into a clean website navigation and internal linking plan for [Business] serving [Metro Area]...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Grow Google Maps Calls, Direction Requests & Local Leads",
          intro:
            "Explore practical guides on Google Business Profile optimization, local rankings, and conversion tracking.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Local Map Pack Strategy",
              summary:
                "Connect local keyword intent directly to your GBP categories, services, and website landing pages.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Track Local Google Rankings & GBP Conversions",
              summary:
                "Use UTM-tagged GBP links and Search Console to measure real calls and leads from Maps.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Google Business Profile & Review Stack",
              summary:
                "Audit your GBP, generate weekly posts, build review QR posters, and reply to customers in one suite.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Google Business Profile Auditor FAQ"
        faqs={faqs}
      />
    </>
  );
}
