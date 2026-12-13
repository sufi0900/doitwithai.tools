import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import GoogleReviewResponseGeneratorClient from "@/features/google-review-response-generator/GoogleReviewResponseGeneratorClient";

const pageUrl =
  "https://doitwithai.tools/tools/google-review-response-generator";
const title =
  "Free Google Review Response Generator (5-Star SEO & 1-Star Crisis Replies)";
const description =
  "Generate local-keyword-optimized owner responses for 5-star Google reviews and calm, reputation-saving de-escalation replies for 1-star reviews.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "AI SEO · Google Review Replies & Reputation",
  ctaText: "Draft Review Replies Free.",
  features: "5-Star Local SEO Replies,1-Star De-Escalation,3 Unique Variations",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "google review response generator",
    "ai google review reply generator",
    "how to respond to 1 star google review",
    "5 star google review response templates",
    "local seo review reply best practices",
    "negative review de-escalation response",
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
    question: "Does replying to Google reviews help Local SEO?",
    answer:
      "Yes. Google's official Google Business Profile documentation confirms that replying to customer reviews builds trust and signals active business management. Naturally referencing your service and city in positive replies also reinforces semantic local relevance.",
  },
  {
    question: "Should I include service keywords in my 1-star review responses?",
    answer:
      "No. For 1-star or negative reviews, omit your primary service and city keywords so the complaint is less likely to surface alongside high-value search terms. Focus entirely on empathy, professionalism, and moving the resolution offline.",
  },
  {
    question: "How fast should a business owner reply to a new Google review?",
    answer:
      "Aim to reply to 5-star and 4-star reviews within 24 to 48 hours, and respond to 1-star or 2-star reviews within 12 hours so prospective customers see responsive, accountable leadership.",
  },
  {
    question: "What is the best formula for writing a professional Google review reply?",
    answer:
      "Use the three-part Acknowledge, Address, Invite framework: thank or acknowledge the reviewer by first name, reference one real detail from their feedback (or validate their frustration on a negative review), and invite them back or provide a direct offline contact.",
  },
  {
    question: "How long should a Google review response be?",
    answer:
      "Keep positive review replies concise at 2 to 4 sentences so they feel warm and genuine. For negative or mixed reviews, aim for 3 to 5 calm sentences—long enough to show accountability without turning the review thread into a public debate.",
  },
  {
    question: "How should medical, dental, or legal practices reply without violating privacy?",
    answer:
      "Never confirm someone is a patient or client, and never mention clinical, billing, or confidential case details publicly. Use a privacy-safe response that affirms your general care standards and invites the reviewer to call your office manager directly.",
  },
  {
    question: "Why does this generator create 3 distinct variations per review?",
    answer:
      "Prospective customers scroll through multiple reviews before calling. Copy-pasting the exact same canned reply across every listing looks robotic and erodes trust—three distinct tones let you keep every public reply fresh and human.",
  },
  {
    question: "Can I offer a discount in my public reply if the customer edits a 1-star review?",
    answer:
      "No. Offering refunds, discounts, or incentives conditional on changing or removing a negative review violates Google's review policies. Resolve the issue privately offline with genuine care; many customers choose to update their review voluntarily afterward.",
  },
];

export default function GoogleReviewResponseGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Google Review Response & Crisis Reply Generator",
        alternateName: [
          "Google Review Response Generator",
          "AI Google Review Reply Tool",
          "1-Star Review Crisis Reply Generator",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Generate 3 unique owner response variations for 5-star, 3-star mixed, and 1-star Google reviews",
          "Weave natural city and service context into positive replies while omitting keywords from 1-star complaints",
          "Draft calm, privacy-safe de-escalation responses suitable for clinics, trades, hospitality, and legal firms",
          "Edit inline and export all 3 response options to Markdown (.md) with zero login required",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to draft SEO-smart 5-star and calm 1-star Google review replies",
        description:
          "Generate personalized, non-repetitive Google Business Profile owner responses in three quick steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Choose the review sentiment (5-star, 3-star mixed, or 1-star)",
            text: "Select the star-rating tier so the generator applies either natural local SEO phrasing for positive reviews or keyword-free de-escalation for complaints.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Paste the customer review and add business, city, and service context",
            text: "Enter the reviewer's first name, your business name, city, service mentioned, and the customer's exact review text.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Pick from 3 unique variations, personalize, and publish in GBP",
            text: "Generate AI or instant template replies, refine any detail inline, copy your favorite response, and post it on Google Business Profile.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Google Review Response Generator", item: pageUrl },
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
        slug="google-review-response-generator"
        title="Google Review Response & Crisis Reply Generator"
        description="Draft warm, local-entity-rich owner replies for 5-star reviews and calm, privacy-safe de-escalation responses for 1-star or mixed feedback in seconds."
        categoryLabel="Local SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <GoogleReviewResponseGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="google-review-response-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Review Reply Framework",
          heading: "How Should You Reply to 5-Star vs. 1-Star Google Reviews?",
          body: "Use the Acknowledge → Address → Invite formula for every Google review. For 5-star reviews, reply within 24–48 hours in 2–4 sentences using the reviewer's first name plus natural city and service context. For 1-star reviews, reply within 12 hours in 3–5 calm sentences, omit primary service keywords, protect customer privacy, never argue publicly, and invite an offline resolution.",
        }}
        workflow={{
          eyebrow: "3-Step Reputation Response Workflow",
          heading: "Write Human, High-Trust Google Review Replies in Seconds",
          intro:
            "Turn every 5-star shoutout into local search proof and turn difficult 1-star complaints into public demonstrations of professionalism.",
          steps: [
            {
              num: "1",
              title: "Select Rating Sentiment Tier",
              body: "Switch between 5-Star Positive (SEO Boost), 3-Star Mixed / Neutral, or 1-Star Crisis Reply so tone and keyword rules adapt automatically.",
            },
            {
              num: "2",
              title: "Paste Review & Local Context",
              body: "Add the reviewer's first name, your business name, city, service mentioned, and customer review text for genuine personalization.",
            },
            {
              num: "3",
              title: "Choose From 3 Variations & Post",
              body: "Review three non-repetitive options, tweak any line inline, copy your favorite reply, or export all drafts to Markdown.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Smart Reputation & Local SEO Guardrails",
          heading: "Why Business Owners & Agencies Draft Review Replies Here",
          intro:
            "Every public owner response is really written for the next 500 local prospects reading your Google Business Profile.",
          items: [
            {
              title: "Natural 5-Star Local Entity Reinforcement",
              body: "Weaves your city and core service organically into positive replies without sounding spammy or keyword-stuffed.",
              accent: "blue",
            },
            {
              title: "Keyword-Free 1-Star De-Escalation",
              body: "Strips primary service keywords from negative replies while acknowledging concerns calmly and moving resolution offline.",
              accent: "emerald",
            },
            {
              title: "3 Distinct Phrasings, Zero Bot Fatigue",
              body: "Creates three varied tones for every review so your Google profile reads like an attentive owner rather than copy-paste templates.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Review Response Strategy Matrix",
          heading: "How to Tailor Speed, Length & Keywords by Star Rating",
          intro:
            "Different star ratings require different response speeds, keyword choices, and human-approval guardrails.",
          headers: [
            "Review Type",
            "Target Response Window",
            "Ideal Length & Tone",
            "Local SEO & Compliance Rule",
          ],
          rows: [
            [
              "5-Star Detailed Praise",
              "Within 24–48 hours",
              "2–4 warm, grateful sentences",
              "Mention reviewer name + 1 real detail + natural service & city",
            ],
            [
              "4-Star / 3-Star Mixed Feedback",
              "Within 24 hours",
              "3–4 balanced, appreciative sentences",
              "Thank them for the positive, note the fix, invite them back",
            ],
            [
              "1-Star / 2-Star Complaint",
              "Under 12 hours",
              "3–5 calm, empathetic sentences",
              "Omit service keywords; never argue; share direct phone/email",
            ],
            [
              "Healthcare, Dental & Legal Reviews",
              "Under 12–24 hours (human approved)",
              "2–4 neutral, privacy-first sentences",
              "Never confirm patient/client status or private case details",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Reputation Management Playbook",
          heading: "Trust-Building Reply Habits vs. Reputation Mistakes",
          practicesTitle: "How to Win Over Future Customers Reading Your Replies",
          practices: [
            {
              title: "Personalize With First Name & One Specific Detail",
              body: "Echoing one real detail from the review—a technician's name, a specific dish, or a quick turnaround—proves a real person read it.",
            },
            {
              title: "Require Human Approval on All 1–2 Star Replies",
              body: "Use AI drafts as a calm starting point, then have an owner or manager verify facts and tone before publishing any complaint response.",
            },
            {
              title: "Reply Consistently to Positive Reviews Too",
              body: "Answering only negative reviews draws extra attention to complaints—replied 5-star reviews show active hospitality and pride.",
            },
            {
              title: "Move Complex Disputes Offline Immediately",
              body: "Provide a direct manager email or phone number after one empathetic public response; never engage in back-and-forth public arguments.",
            },
          ],
          mistakesTitle: "Google Review Reply Mistakes to Avoid",
          mistakes: [
            "Getting defensive, blaming the customer, or disputing personal timelines in a public Google Maps thread.",
            "Copy-pasting the exact same generic 'Thanks for your feedback!' line across dozens of consecutive reviews.",
            "Stuffing awkward primary keywords into 1-star complaints or revealing private medical, billing, or order information.",
            "Offering discounts or refunds publicly in exchange for deleting or changing a negative star rating.",
          ],
          sourceUrl:
            "https://support.google.com/business/answer/3474050?hl=en",
          sourceLabel:
            "Google Business Profile Help: Read and Reply to Reviews",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Local SEO & Reputation Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Review Response Generator",
          heading: "Six Practical Local Reputation Workflows",
          items: [
            {
              title: "Home Service Owners & Office Managers",
              body: "Reply quickly to daily plumbing, HVAC, or roofing reviews while naturally highlighting completed services and neighborhoods.",
            },
            {
              title: "Medical, Dental & Legal Practices",
              body: "Draft HIPAA- and confidentiality-conscious responses that show warmth without disclosing private client details.",
            },
            {
              title: "Restaurants, Hotels & Hospitality Teams",
              body: "Keep high-volume weekend review responses fresh, gracious, and free of repetitive copy-paste wording.",
            },
            {
              title: "Multi-Location Franchise Managers",
              body: "Standardize calm, brand-safe 1-star de-escalation across dozens of branch managers without sounding scripted.",
            },
            {
              title: "Local Retail & Salon Owners",
              body: "Thank loyal repeat buyers in 20 seconds and turn constructive 3-star feedback into return visits.",
            },
            {
              title: "Local SEO & Reputation Agencies",
              body: "Batch-draft weekly client review replies and export clean Markdown files for rapid client sign-off.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & AI Content Writer",
          headline: "Turn Customer Review Themes Into High-Ranking Local Content",
          description:
            "Your Google reviews reveal the exact questions and outcomes local buyers care about. Turn those real-world insights into optimized city pages and FAQs inside My DIY Studio.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Convert recurring review praise into authentic local service page proof",
            "Audit on-page headings, intent alignment, and local conversion clarity",
            "Publish helpful local FAQs that reinforce Map Pack and AI Overview trust",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Strengthen Your Full Local Reputation Stack With 6 Free Tools",
          intro:
            "Generate more 5-star reviews, audit your Google Business Profile, verify NAP citations, and build validated LocalBusiness schema.",
          tools: [
            {
              slug: "google-review-link-generator",
              label: "Google Review Link Generator",
              why: "Create a 1-click Place ID review link, vector QR code, and printable counter poster to grow review velocity.",
            },
            {
              slug: "google-business-profile-auditor",
              label: "Google Business Profile Auditor",
              why: "Score 10 GBP ranking signals and generate an optimized business description, Q&As, and weekly updates.",
            },
            {
              slug: "local-seo-audit-tool",
              label: "Local SEO Audit Tool",
              why: "Audit Google Map Pack 3-Pack readiness, near me keyword placement, NAP consistency, and schema together.",
            },
            {
              slug: "local-business-schema-generator",
              label: "Local Business Schema Generator",
              why: "Generate LocalBusiness JSON-LD with 35+ subtypes, GeoCoordinates, opening hours, and sameAs links.",
            },
            {
              slug: "nap-consistency-checker",
              label: "NAP Consistency Checker",
              why: "Standardize one exact Name, Address, and Phone string across your website and top local directories.",
            },
            {
              slug: "local-seo-service-page-planner",
              label: "Local SEO Service Page Planner",
              why: "Plan non-duplicate City × Service landing pages that convert visitors checking your Google reputation.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Local Reputation & AI Visibility",
          intro:
            "Use structured prompts to turn customer reviews into persuasive FAQs, city page proof, and stronger AI search trust.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Local Trust Prompts",
              desc: "Surface recurring review proof in FAQs and entity descriptions so AI Overviews recommend your brand.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Extract the top 5 trust signals from our recent 5-star Google reviews in [City] and turn them into concise Q&As for our location page...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Local Conversion Prompts",
              desc: "Address common 3-star customer objections proactively on your service pages before buyers even call.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Rewrite our [Service] in [City] page section to proactively clarify pricing, turnaround time, and warranty expectations...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Local Service Hub Prompts",
              desc: "Connect your core service pages and customer FAQ guides into a clean local authority hub.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Create a local FAQ and service-guide cluster based on the top questions customers mention in our [City] reviews...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Local Reputation, GBP Engagement & Map Pack SEO",
          intro:
            "Read practical playbooks on turning local trust signals into compounding Map Pack and organic leads.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Local Authority & Trust",
              summary:
                "Combine active GBP review management with city-targeted landing pages to dominate local search.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Track Local Google Rankings & Map Pack Visibility",
              summary:
                "Measure how consistent review replies and GBP activity improve local impressions, calls, and clicks.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Local SEO & Review Management Toolkit",
              summary:
                "Draft review replies, generate review QR posters, audit GBP, and validate LocalBusiness schema free.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Google Review Response Generator FAQs"
        faqs={faqs}
      />
    </>
  );
}
