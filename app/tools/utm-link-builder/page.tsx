import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import UtmLinkBuilderClient from "@/features/utm-link-builder/UtmLinkBuilderClient";

const pageUrl = "https://doitwithai.tools/tools/utm-link-builder";
const title =
  "Free UTM Campaign Link Builder, GA4 Validator & QR Code Generator";
const description =
  "Build lowercase-normalized UTM tracking URLs, verify Google Analytics 4 (GA4) default channel grouping rules, export a 6-channel campaign CSV, and download a vector QR code.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "UTM Campaign Link Builder & GA4 Validator",
  category: "Analytics · GA4 Channels & QR Studio",
  ctaText: "Tag. Validate. Track.",
  features: "GA4 Channel Validator,6-Channel Bulk CSV,Vector SVG QR Code",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "utm link builder",
    "ga4 utm validator",
    "google analytics 4 default channel grouping utm",
    "bulk utm campaign generator csv",
    "utm qr code generator svg",
    "utm naming convention best practices 2026",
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
      "Why does campaign traffic show up as 'Unassigned' in Google Analytics 4 (GA4)?",
    answer:
      "GA4 assigns sessions to Default Channel Groupings using strict source and medium rules (such as utm_medium=email, cpc, social, or paid_social). Invented medium names like 'newsletter', 'partner', or 'qr' fail to match GA4's default rules and land in 'Unassigned' unless you configure a custom channel group.",
  },
  {
    question: "Why should every UTM parameter be forced to lowercase?",
    answer:
      "GA4 reporting rows are case-sensitive. Tagging one post with utm_source=LinkedIn and another with utm_source=linkedin splits your attribution into two separate rows—and GA4 cannot retroactively merge historical casing mismatches.",
  },
  {
    question: "Should I ever add UTM parameters to internal links on my own website?",
    answer:
      "Never. Clicking an internal link with UTM tags overwrites the visitor's original acquisition source in GA4 (turning an organic Google Search buyer into a fake 'homepage_banner' session) and corrupts channel ROI.",
  },
  {
    question: "What is the difference between utm_source and utm_medium?",
    answer:
      "utm_source identifies the specific platform or sender (e.g., linkedin, youtube, mailchimp, google), while utm_medium describes the marketing channel type (e.g., social, paid_social, email, cpc, referral). Keeping them distinct lets you roll up performance by channel or by platform.",
  },
  {
    question: "Should I use hyphens or underscores between words in UTM tags?",
    answer:
      "Pick one separator (hyphens or snake_case underscores) and enforce it consistently across your team—never use spaces, which encode as %20 or + and break filters. Keep GA4-recognized medium values exact (such as paid_social).",
  },
  {
    question: "Can I put personal data (PII) like an email address inside a UTM parameter?",
    answer:
      "No. Placing emails, phone numbers, or customer names in utm_content or utm_term violates Google Analytics Terms of Service and privacy laws because UTM strings appear in browser history, server logs, and analytics reports.",
  },
  {
    question: "How does the 6-Channel Bulk Launch Matrix save time?",
    answer:
      "Enter your destination URL and campaign name once, and the matrix generates GA4-validated URLs for LinkedIn, X/Twitter, YouTube, Instagram Bio, Email Newsletter, and Google Business Profile—ready to copy individually or export as one CSV sheet.",
  },
  {
    question: "How should I test my UTM links before launching a paid or email campaign?",
    answer:
      "Open the final URL in an incognito browser window to confirm redirects do not strip query parameters, verify the landing page loads cleanly, and check GA4's Realtime report (you can use utm_content=test to filter out your own verification clicks).",
  },
];

export default function UtmLinkBuilderPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools UTM Campaign Link Builder, GA4 Validator & QR Studio",
        alternateName: [
          "UTM Link Builder",
          "GA4 UTM Channel Validator",
          "Bulk UTM CSV & QR Code Generator",
        ],
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Lowercase and separator normalization to prevent split GA4 rows",
          "Real-time GA4 Default Channel Grouping validator (prevents 'Unassigned' traffic)",
          "Instant 6-Channel Campaign Launch Matrix with 1-click CSV export",
          "Print-ready vector SVG QR code generator for offline & slide-deck attribution",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Build GA4-Compliant UTM Tracking Links and QR Codes",
        description:
          "Create lowercase UTM campaign links, verify GA4 channel grouping, and export a 6-channel CSV or SVG QR code in 3 steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your destination URL or load a GA4 channel preset",
            text: "Paste your landing page URL and pick a 1-click preset (LinkedIn, Email, YouTube, GBP, or Paid Search) or enter custom utm_source, utm_medium, and utm_campaign values.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Verify the predicted GA4 Default Channel Grouping",
            text: "Check the live GA4 Channel Bucket badge and Attribution Hygiene Checks to ensure zero 'Unassigned' misrouting or casing conflicts.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy your URL, download the 6-channel CSV, or grab the SVG QR",
            text: "Copy the normalized tracking link, export all 6 channel variants to CSV for your launch sheet, or download the vector SVG QR code for slides and print.",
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
            name: "UTM Link Builder & GA4 Validator",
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
        slug="utm-link-builder"
        title="UTM Campaign Link Builder & GA4 Channel Validator"
        description="Create clean, lowercase-normalized UTM tracking links for social media, newsletters, Google Business Profiles, and paid ads—with live GA4 channel prediction, bulk 6-channel CSV export, and vector QR code generation."
        categoryLabel="Social Media & Analytics"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <UtmLinkBuilderClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="utm-link-builder"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading:
            "How to Tag UTM Parameters So GA4 Never Reports 'Unassigned'",
          body: "Keep GA4 attribution clean by forcing every UTM value to lowercase, replacing spaces with hyphens or underscores, matching utm_medium to Google's Default Channel Groupings (cpc, social, paid_social, email, referral), never tagging internal site links, and keeping personally identifiable information (PII) completely out of URL query strings.",
        }}
        workflow={{
          eyebrow: "3-Step Campaign Tagging Workflow",
          heading: "Ship Clean, GA4-Validated Tracking Links in 30 Seconds",
          intro:
            "Stop splitting analytics rows across inconsistent team spreadsheets—build, validate, and export your full launch matrix in one workspace.",
          steps: [
            {
              num: "01",
              title: "Load a Preset or Enter URL",
              body: "Paste your destination URL and pick a 1-click GA4 preset or customize utm_source, utm_medium, utm_campaign, and utm_content.",
            },
            {
              num: "02",
              title: "Verify GA4 Channel & Hygiene",
              body: "Confirm your exact GA4 Default Channel Grouping bucket and pass every casing, separator, and attribution hygiene check.",
            },
            {
              num: "03",
              title: "Export 6-Channel CSV or SVG QR",
              body: "Copy your single tracked link, download all 6 launch-channel URLs in one CSV sheet, or grab a crisp SVG QR code for slides and print.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why Growth & Marketing Teams Use This Builder",
          heading: "Built Around GA4's Actual Rules—Not Just Blind String Concatenation",
          intro:
            "Basic UTM generators let you type broken medium names that quietly dump campaign traffic into GA4 'Unassigned'. This studio validates every link live.",
          items: [
            {
              title: "Live GA4 Channel Grouping Predictor",
              body: "Shows the exact GA4 Default Channel Grouping your utm_source and utm_medium pair will trigger before you launch.",
              accent: "blue",
            },
            {
              title: "Instant 6-Channel Bulk CSV Matrix",
              body: "Generates matching links for LinkedIn, X, YouTube, Instagram, Email, and Google Business Profile in one click.",
              accent: "orange",
            },
            {
              title: "Print-Ready Vector SVG QR Code",
              body: "Automatically turns your UTM-tagged URL into a scalable SVG QR code so conference slides, flyers, and packaging track cleanly.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 GA4 Default Channel Grouping Cheat Sheet",
          heading:
            "Standard utm_source & utm_medium Pairs That Avoid 'Unassigned' in GA4",
          intro:
            "Use these exact GA4-recognized naming pairs across your team so every session lands in the right acquisition bucket.",
          headers: [
            "Marketing Channel",
            "Recommended utm_source",
            "GA4-Safe utm_medium",
            "Resulting GA4 Channel Bucket",
          ],
          rows: [
            [
              "Organic Social Posts",
              "linkedin / x / instagram",
              "social",
              "Organic Social",
            ],
            [
              "Paid Social Ads",
              "linkedin / meta / tiktok",
              "paid_social",
              "Paid Social",
            ],
            [
              "Email Newsletters & Drips",
              "newsletter / hubspot / kit",
              "email",
              "Email",
            ],
            [
              "Paid Search Ads",
              "google / bing",
              "cpc",
              "Paid Search",
            ],
            [
              "Google Business Profile",
              "google",
              "organic",
              "Organic Search (or GBP Campaign)",
            ],
            [
              "Partner / Product Hunt / PR",
              "producthunt / partner-name",
              "referral",
              "Referral",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 UTM Governance & Attribution Playbook",
          heading: "Clean Campaign Tagging Habits vs. Attribution-Breaking Mistakes",
          practicesTitle: "How High-Performing Teams Govern UTM Links",
          practices: [
            {
              title: "Use Dated, Human-Readable Campaign Names",
              body: "Follow a clear pattern like launch-type-topic-2026-q4 so teammates can read GA4 Acquisition reports six months later without decoding secret IDs.",
            },
            {
              title: "Enforce Strict Lowercase Everywhere",
              body: "GA4 cannot retroactively lowercase historical parameters—forcing lowercase at link creation prevents LinkedIn vs. linkedin row splitting.",
            },
            {
              title: "Differentiate Placements With utm_content",
              body: "Keep source, medium, and campaign identical across a launch while using utm_content (hero_cta, slide_8, bio_link) to test which placement converts best.",
            },
            {
              title: "Verify Redirects & Link Shorteners Before Launch",
              body: "Click your final tagged URL in an incognito tab to confirm server redirects preserve every query parameter and check GA4 Realtime.",
            },
          ],
          mistakesTitle: "UTM Tracking Mistakes to Avoid",
          mistakes: [
            "Tagging internal links (homepage banners, nav buttons, or blog CTAs), which overwrites the visitor's real acquisition channel.",
            "Using invented utm_medium values like 'newsletter', 'qr', or 'partner' that GA4 dumps straight into 'Unassigned'.",
            "Leaving spaces in campaign names (which turn into messy %20 or + strings and break regex filters).",
            "Putting subscriber email addresses or customer names in UTM parameters (a serious privacy and GA4 ToS violation).",
          ],
          sourceUrl:
            "https://support.google.com/analytics/answer/9756891",
          sourceLabel:
            "Google Analytics Help: GA4 Default Channel Groupings",
          internalGuideHref: "/guides",
          internalGuideLabel: "Browse SEO & Analytics Tracking Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This UTM Link Builder",
          heading: "Six Everyday Attribution & Launch Workflows",
          items: [
            {
              title: "B2B SaaS Launch & Demand-Gen Teams",
              body: "Generate a synchronized 6-channel UTM CSV matrix for every product release, webinar, or benchmark report.",
            },
            {
              title: "Newsletter Creators & Email Marketers",
              body: "Tag header links, inline CTAs, and sponsor slots with utm_medium=email and distinct utm_content labels.",
            },
            {
              title: "Local SEO Specialists Tracking Google Business Profiles",
              body: "Separate GBP website clicks and booking links from standard organic search in GA4 and Search Console.",
            },
            {
              title: "Social Media Managers Measuring Bio & Post ROI",
              body: "Track exact conversions from LinkedIn carousels, YouTube descriptions, X threads, and Instagram bio links.",
            },
            {
              title: "Event Marketers Printing QR Codes on Slides & Flyers",
              body: "Download crisp SVG QR codes baked with clean UTM tags so offline booth and keynote scans attribute accurately.",
            },
            {
              title: "SEO & Paid Media Agencies Auditing Client Hygiene",
              body: "Eliminate 'Unassigned' GA4 traffic across client accounts with standardized, lowercase-enforced presets.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Social Content & Publishing Workflows",
          headline: "Create High-Converting Content Worth Tracking Across Every Channel",
          description:
            "Clean UTM links show what converts—pair them with high-craft articles, social visuals, and on-page landing pages built inside My DIY Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Draft landing pages and launch articles tailored to each campaign's search intent",
            "Audit destination pages in On-Page Studio before sending paid or social traffic",
            "Keep campaign messaging aligned from social post to hero headline",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair UTM Campaign Tagging With 6 Related Free Tools",
          intro:
            "Preview how your tagged links unfurl on social feeds, optimize CTR, and connect campaign clicks to full SEO reporting.",
          tools: [
            {
              slug: "og-twitter-preview-generator",
              label: "OG & X Card Preview Generator",
              why: "Verify that your UTM-tagged landing page displays a crisp 1200×630 card on LinkedIn, X, Facebook, and Slack.",
            },
            {
              slug: "gsc-ctr-optimizer",
              label: "GSC CTR Optimizer",
              why: "Pair social and email UTM tracking with organic click-through rate diagnostics on your top landing pages.",
            },
            {
              slug: "excel-seo-report-generator",
              label: "Excel SEO Report Generator",
              why: "Combine UTM campaign attribution with Search Console formulas and executive monthly PDF reporting.",
            },
            {
              slug: "google-review-link-generator",
              label: "Google Review Link Generator",
              why: "Build direct Google review links and QR codes alongside your tracked Google Business Profile URLs.",
            },
            {
              slug: "blog-to-social-posts",
              label: "Blog to Social Posts Generator",
              why: "Turn your destination article into platform-native LinkedIn, X, and Instagram posts ready for your 6-channel UTM links.",
            },
            {
              slug: "blog-to-newsletter",
              label: "Blog to Newsletter Generator",
              why: "Convert published guides into crisp email issues wired with utm_medium=email tracking links.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Multi-Channel Launches & Attribution",
          intro:
            "Plan cohesive social, email, and B2B distribution sprints backed by clean UTM naming conventions.",
          cards: [
            {
              badge: "B2B DISTRIBUTION",
              title: "LinkedIn & B2B Personal Branding Prompts",
              desc: "Write high-CTR LinkedIn launch posts and carousels that drive tracked clicks to your landing pages.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              snippet:
                "Write a 3-post LinkedIn launch sequence for [Asset] with distinct hooks for utm_content=founder_story, benchmark_table, and checklist_cta...",
              href: "/prompts/linkedin-personal-branding-b2b-prompts",
              cta: "Open B2B Prompts",
            },
            {
              badge: "TECHNICAL SEO",
              title: "Analytics & Technical SEO Audit Prompts",
              desc: "Design clean GA4 custom channel rules, regex filters, and monthly attribution review checklists.",
              image: "/prompts/technical-seo-prompts-hero-v2.webp",
              snippet:
                "Create a GA4 UTM naming convention spec for a 5-person marketing team covering Organic Social, Paid Social, Email, GBP, and Partner QR codes...",
              href: "/prompts/technical-seo-audit-prompts",
              cta: "Open Technical Prompts",
            },
            {
              badge: "KEYWORD STRATEGY",
              title: "Landing Page & Search Intent Prompts",
              desc: "Align your campaign landing page headline and offer with the exact promise made in your social or ad link.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "Audit our campaign landing page for message-match against these 4 paid social ad angles and suggest hero copy upgrades to lift conversion rate...",
              href: "/prompts/keyword-research-seo-prompts",
              cta: "Open Strategy Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Measure Every Click Across Search, Social & Email",
          intro:
            "Build clean attribution habits that connect distribution effort directly to qualified pipeline.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Track Keyword Rankings & Multi-Channel Traffic",
              summary:
                "Combine Google Search Console visibility with clean GA4 UTM attribution for full-funnel clarity.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title: "What to Do After Publishing: Distribution & Traffic Growth",
              summary:
                "Amplify every new guide across social, email, and partner channels without losing attribution data.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Marketing Analytics & Social Preview Toolkit",
              summary:
                "Build UTM matrices, validate OG social cards, and generate executive reports completely free.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="UTM Campaign Link Builder & GA4 Channel Grouping FAQs"
        faqs={faqs}
      />
    </div>
  );
}
