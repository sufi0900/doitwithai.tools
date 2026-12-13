import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import GoogleReviewLinkGeneratorClient from "@/features/google-review-link-generator/GoogleReviewLinkGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/google-review-link-generator";
const title =
  "Free Google Review Link & QR Code Poster Generator | Local SEO Tool";
const description =
  "Generate a direct 1-click Google Review link from your Place ID, download a vector QR code and printable counter poster, and copy SMS, WhatsApp, and email review templates.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "AI SEO · Google Reviews & Local Reputation",
  ctaText: "Build Review Link & QR Free.",
  features: "1-Click Place ID Link,Vector QR & Poster,SMS & WhatsApp Kits",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "google review link generator",
    "google review qr code generator",
    "google place id review link",
    "printable google review poster",
    "google review request sms templates",
    "get more google reviews local seo",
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
    question: "How does a direct Google Review link improve Local SEO rankings?",
    answer:
      "Google's Local Map Pack and Google Maps algorithm heavily weigh review count, review recency, and steady monthly review velocity. Sending customers straight into the 5-star review modal removes search friction and dramatically lifts completion rates.",
  },
  {
    question: "What is a Google Place ID and why is the writereview URL permanent?",
    answer:
      "A Google Place ID (typically starting with 'ChIJ...') is Google Maps' unique identifier for your physical storefront or service-area profile. Appending it to https://search.google.com/local/writereview?placeid= opens the review pop-up directly and keeps working even if your business updates its display name.",
  },
  {
    question: "Can I print the QR code poster for my reception desk or restaurant tables?",
    answer:
      "Yes. Click 'Print Counter Poster / Save PDF' to print a clean table-tent or reception sign, or click 'Download QR Code (.SVG)' to place a crisp, infinitely scalable vector QR code onto invoices, business cards, packaging inserts, or Canva designs.",
  },
  {
    question: "Is it against Google's policies to ask customers for reviews?",
    answer:
      "No. Google Business Profile Help explicitly encourages businesses to share direct review links and in-store QR codes via email, chat, receipts, and signage. However, offering discounts, freebies, or incentives in exchange for reviews—or selectively filtering out unhappy customers (review gating)—violates Google's fake engagement policy and can trigger listing restrictions.",
  },
  {
    question: "When is the best time to send an SMS, WhatsApp, or email review request?",
    answer:
      "Send your review link within 24 hours of service completion—ideally right after a positive checkout, appointment wrap-up, or job sign-off while the experience is fresh. Keep SMS and WhatsApp messages short (around two sentences) and avoid repeated nagging.",
  },
  {
    question: "Does encouraging customers to mention the specific service help Local SEO?",
    answer:
      "Yes. Politely inviting customers to mention what service they booked and their neighborhood helps prospective buyers—and AI-generated review summaries—understand what your business excels at without scripting fake reviews.",
  },
  {
    question: "How do I find my Google Place ID if I only have a Google Maps URL?",
    answer:
      "You can paste a Google Maps URL containing place_id= directly into the workspace, look up your business in Google's official Place ID Finder, or copy your short 'Ask for reviews' link from your Google Business Profile dashboard.",
  },
  {
    question: "How often should I test my Google review link and printed QR codes?",
    answer:
      "Scan your printed counter QR code and tap your SMS/email review link on both iOS and Android once a month to confirm it still opens the live write-a-review modal cleanly with zero broken redirects.",
  },
];

export default function GoogleReviewLinkGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Google Review Link & QR Code Poster Generator",
        alternateName: [
          "Google Review Link Generator",
          "Google Review QR Code Maker",
          "Google Place ID WriteReview URL Builder",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Generate permanent 1-click Google writereview links directly from a Place ID or Maps URL",
          "Download scalable vector QR codes (.SVG) for invoices, cards, packaging, and Canva",
          "Print ready-to-display reception and table-tent Google review posters with custom brand colors",
          "Copy personalized SMS, WhatsApp, email, and receipt review request templates instantly",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to create a 1-click Google Review link and printable QR code poster",
        description:
          "Build a direct Place ID review link, vector QR code, counter poster, and outreach messages in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your business name, city, and Google Place ID",
            text: "Load an industry preset or enter your business name, branch city, and Google Place ID (ChIJ...) or Google Maps URL.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Customize your poster headline, accent color, and service details",
            text: "Tailor the counter poster copy, brand accent color, and service context used across SMS, WhatsApp, email, and receipt templates.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy your 1-click link, download the SVG QR, or print your poster",
            text: "Share the direct writereview URL within 24 hours of service, download the vector QR code (.SVG), or print a counter table tent.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Google Review Link Generator", item: pageUrl },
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
        slug="google-review-link-generator"
        title="Google Review Link & QR Code Poster Generator"
        description="Create a direct 1-click Google Review pop-up link from your Place ID, download a scalable vector QR code and printable table-tent poster, and copy ready-to-send SMS, WhatsApp, and email follow-ups."
        categoryLabel="Local SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <GoogleReviewLinkGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="google-review-link-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Google Review Velocity",
          heading: "How Do You Create a Direct 1-Click Google Review Link & QR Code?",
          body: "Append your Google Place ID (starting with ChIJ...) to https://search.google.com/local/writereview?placeid= to open Google's 5-star review modal in a single tap on mobile or desktop. Turn that permanent URL into a vector QR code for reception counters and receipts, send a polite 2-sentence SMS or WhatsApp follow-up within 24 hours, and never offer discounts or incentives for reviews.",
        }}
        workflow={{
          eyebrow: "3-Step Review Acquisition Kit",
          heading: "Build Your Direct Review Link, QR Poster & Follow-Ups in 60 Seconds",
          intro:
            "Eliminate the 5-step Google Maps search friction that causes happy local customers to abandon leaving a review.",
          steps: [
            {
              num: "1",
              title: "Paste Your Google Place ID",
              body: "Enter your business name, branch city, and Google Place ID (or Maps URL) to generate a permanent 1-click writereview link.",
            },
            {
              num: "2",
              title: "Brand Your Poster & Messages",
              body: "Customize the reception poster headline, brand accent color, and service details to personalize your outreach templates.",
            },
            {
              num: "3",
              title: "Download SVG QR, Print & Share",
              body: "Download a scalable .SVG QR code, print a ready-made counter poster PDF, and copy SMS, WhatsApp, email, or receipt messages.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Zero-Friction Local Review Conversion",
          heading: "Why Local Businesses Build Review Kits Here Instead of Sharing Raw Maps URLs",
          intro:
            "Asking customers to 'find us on Google' loses most willing reviewers—one tap or one phone-camera scan turns goodwill into steady Map Pack momentum.",
          items: [
            {
              title: "Permanent 1-Click Place ID Review Modal",
              body: "Links straight to the star-rating pop-up using your Place ID, so the URL never breaks even if you update your business name.",
              accent: "blue",
            },
            {
              title: "Print-Ready Counter Poster & Vector SVG QR",
              body: "Exports crisp vector .SVG QR codes for invoices and signage plus an instant print-to-PDF reception or table-tent layout.",
              accent: "emerald",
            },
            {
              title: "4-Channel Personalized Outreach Templates",
              body: "Pre-writes concise, policy-safe SMS, WhatsApp, email, and receipt requests tailored to the exact service your customer received.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Review Collection Channels Compared",
          heading: "SMS vs. WhatsApp vs. Printed QR Code vs. Email Follow-Up",
          intro:
            "Combine one high-response digital channel with one in-person QR touchpoint to maintain steady, natural monthly review velocity.",
          headers: [
            "Collection Channel",
            "Best Timing",
            "Typical Strength",
            "2026 Compliance & UX Tip",
          ],
          rows: [
            [
              "SMS Text Follow-Up",
              "Within 2–24 hours of job completion",
              "90%+ open rates; fastest mobile completion",
              "Keep to 2 friendly sentences; never send repeated automated nags",
            ],
            [
              "WhatsApp Message",
              "Immediately after handoff or booking wrap-up",
              "Personal, conversational trust for local services",
              "Include customer first name and the specific service completed",
            ],
            [
              "Printed Counter / Table QR Poster",
              "At checkout, reception desk, or dining table",
              "Zero phone-number friction for walk-in foot traffic",
              "Place at eye level with clear contrast and test scan monthly",
            ],
            [
              "Email & Digital Receipt Footer",
              "Same-day invoice or post-visit summary",
              "Scalable automated reminder for B2B & clinics",
              "Use a clear CTA button linking straight to your writereview URL",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Google Review Policy Playbook",
          heading: "High-Converting Review Habits vs. Policy Suspension Risks",
          practicesTitle: "How to Grow Reviews Safely and Steadily",
          practices: [
            {
              title: "Ask Within 24 Hours While Delight Is Fresh",
              body: "Send your 1-click link right after a successful appointment, repair, or delivery—completion rates drop sharply after 48 hours.",
            },
            {
              title: "Invite Natural Service & Neighborhood Mentions",
              body: "Ask customers what stood out about their visit so reviews naturally include helpful service context for human shoppers and AI summaries.",
            },
            {
              title: "Keep Velocity Consistent Every Month",
              body: "Five genuine reviews every month outperform a suspicious 40-review spike followed by six months of silence.",
            },
            {
              title: "Test Your Direct Link & QR Codes Monthly",
              body: "Scan printed counter signs and tap your saved message templates periodically to confirm Google opens the review modal without errors.",
            },
          ],
          mistakesTitle: "Google Review Mistakes That Trigger Penalties",
          mistakes: [
            "Offering discounts, gift cards, freebies, or raffle entries in exchange for reviews (strictly prohibited as fake engagement).",
            "Review gating—only sending the Google review link to customers who first click 'happy' while hiding it from unhappy customers.",
            "Asking multiple customers to leave reviews on your in-store Wi-Fi or shared tablet, which can trigger spam filters.",
            "Neglecting to reply to new reviews once they arrive, wasting the trust and engagement signal you just earned.",
          ],
          sourceUrl:
            "https://support.google.com/business/answer/16816815?hl=en",
          sourceLabel:
            "Google Business Profile Help: Get More Reviews & Review Policies",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Local SEO & Reputation Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Review Link & QR Generator",
          heading: "Six Practical Review Acquisition Workflows",
          items: [
            {
              title: "Dental, Medical & Wellness Clinics",
              body: "Place a branded QR stand at checkout and send a polite post-appointment SMS link within two hours.",
            },
            {
              title: "HVAC, Plumbing & Home Service Technicians",
              body: "Equip field crews with a personalized WhatsApp or text template sent right after the homeowner signs off.",
            },
            {
              title: "Restaurants, Cafes & Bakeries",
              body: "Print clean table tents and add the vector SVG QR code directly onto printed bill folders and takeout bags.",
            },
            {
              title: "Salons, Barbershops & Med-Spas",
              body: "Display a mirror-side or reception QR card so delighted clients can tap out a 30-second review before leaving.",
            },
            {
              title: "Auto Repair & Detailing Shops",
              body: "Include the direct writereview link on digital pickup notifications and printed vehicle inspection receipts.",
            },
            {
              title: "Local SEO Agencies Onboarding SMB Clients",
              body: "Deliver a branded, print-ready QR poster and outreach template kit on day one of every local SEO retainer.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & Content Writer",
          headline: "Turn Five-Star Customer Proof Into High-Converting Local Pages",
          description:
            "Once your review engine is running, weave authentic local proof into your service and city landing pages using On-Page Studio and AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Find high-intent local Service + City keywords to pair with your Map Pack growth",
            "Optimize landing page conversion copy, headings, and trust signals",
            "Build consistent local authority across both Google Maps and organic results",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Pair Review Growth With 6 Related Free Local SEO Tools",
          intro:
            "Reply to every new review, audit your Google Business Profile, verify NAP consistency, and embed LocalBusiness schema.",
          tools: [
            {
              slug: "google-review-response-generator",
              label: "Google Review Response Generator",
              why: "Draft warm 5-star SEO owner replies and calm 1-star de-escalation responses for every review you collect.",
            },
            {
              slug: "google-business-profile-auditor",
              label: "Google Business Profile Auditor",
              why: "Audit all 10 GBP ranking signals including categories, velocity benchmarks, Q&As, and weekly posts.",
            },
            {
              slug: "local-seo-audit-tool",
              label: "Local SEO Audit Tool",
              why: "Score Map Pack 3-Pack readiness, near me keyword coverage, and NAP citation consistency in one view.",
            },
            {
              slug: "local-business-schema-generator",
              label: "Local Business Schema Generator",
              why: "Generate validated LocalBusiness JSON-LD with GeoCoordinates, hours, and sameAs directory links.",
            },
            {
              slug: "nap-consistency-checker",
              label: "NAP Consistency Checker",
              why: "Keep your Name, Address, and Phone identical across your website, GBP, Apple Maps, and Yelp.",
            },
            {
              slug: "local-seo-service-page-planner",
              label: "Local SEO Service Page Planner",
              why: "Build anti-doorway City × Service pages that convert local searchers after they see your 5-star rating.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Local Trust & Conversion",
          intro:
            "Use proven prompts to refine customer follow-up sequences, showcase local trust on landing pages, and boost AI search recommendations.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Local Reputation Prompts",
              desc: "Align your reviews, GBP profile, and on-page FAQs so AI local summaries recommend your business.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Analyze the top themes in our customer reviews for [Business Name] in [City] and turn them into 5 concise FAQ answers for AI search...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Local Service Page Prompts",
              desc: "Weave real customer outcomes and neighborhood trust proof into high-converting local service pages.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Outline a local service landing page for [Service] in [City] featuring customer proof blocks, clear pricing expectations, and a local CTA...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Local Hub Prompts",
              desc: "Plan supporting local guides and FAQs that reinforce your top-reviewed core services.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Build a local content cluster around our highest-rated services in [City] to capture both informational and ready-to-book searches...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Turn Consistent Reviews Into Higher Local Rankings",
          intro:
            "Explore actionable guides on local keyword execution, Map Pack tracking, and free browser SEO workflows.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Local Trust & SEO",
              summary:
                "Combine steady Google review velocity with targeted city pages to capture both Map Pack and organic leads.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Local Google Rankings & Map Pack Gains",
              summary:
                "Measure how consistent monthly review growth impacts your local impressions, calls, and city rankings.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Local SEO & Reputation Toolkit",
              summary:
                "Generate review QR kits, craft owner replies, audit GBP listings, and build LocalBusiness schema free.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Google Review Link & QR Code Generator FAQs"
        faqs={faqs}
      />
    </>
  );
}
