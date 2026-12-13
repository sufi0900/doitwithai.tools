import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import OgPreviewClient from "@/features/og-preview/OgPreviewClient";

const pageUrl = "https://doitwithai.tools/tools/og-twitter-preview-generator";
const title = "Free OG & Twitter (X) Card Preview & Meta Tag Generator";
const description =
  "Build and preview Open Graph and X (Twitter) Card meta tags before you publish. Import existing tags from any URL, check real image dimensions, and copy clean HTML tags.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "OG & X (Twitter) Card Preview Generator",
  category: "Technical SEO · Social Cards & Meta Tags",
  ctaText: "Import. Preview. Ship.",
  features: "Facebook & LinkedIn Card,X summary_large_image,Live Dimension Check",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "open graph generator",
    "og tags generator",
    "twitter card generator",
    "x social preview checker",
    "og image size 1200x630 checker",
    "social media link preview tester 2026",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title,
    description,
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
    question: "What is the best universal Open Graph (og:image) size in 2026?",
    answer:
      "1200 × 630 pixels (1.91:1 aspect ratio) in JPG or PNG format under 1 MB is the universal standard across Facebook, LinkedIn (1200×627), X/Twitter large cards, Slack, Discord, WhatsApp, and iMessage. Keep key text and faces inside a 1080 × 600 center safe zone so edge crops never clip headlines.",
  },
  {
    question: "Why do I need both og:* and twitter:* meta tags?",
    answer:
      "X (Twitter) reads twitter:card, twitter:title, twitter:description, and twitter:image first before falling back to Open Graph tags. Explicitly setting twitter:card='summary_large_image' alongside og:* guarantees a full-width visual card on X as well as LinkedIn, Facebook, Slack, and Discord.",
  },
  {
    question:
      "I updated my Open Graph tags, so why does the old social card still appear?",
    answer:
      "Social networks aggressively cache link previews for days or weeks. After deploying updated tags, force a fresh re-scrape using Meta's Sharing Debugger (Facebook), LinkedIn's Post Inspector, or X's Card Validator.",
  },
  {
    question: "What character lengths prevent truncation on Facebook, LinkedIn, and X?",
    answer:
      "Keep og:title between 45 and 60 characters (hard ceiling ~70 characters) and og:description between 110 and 160 characters so headlines and summaries stay punchy without mid-word ellipsis cuts on mobile feeds.",
  },
  {
    question: "Why must og:image use an absolute HTTPS URL instead of a relative path?",
    answer:
      "Social crawlers cannot resolve relative paths like /images/cover.png reliably across redirects or CDNs. Always use a full, publicly crawlable HTTPS URL (https://yourdomain.com/cover.png) that is not blocked by robots.txt or auth walls.",
  },
  {
    question: "How does the 'Check dimensions' button inspect my OG image?",
    answer:
      "It probes the live public image URL's header bytes to verify actual pixel width, height, file format, and file size—catching undersized thumbnails (<600×315px), broken 404 assets, or bloated multi-megabyte files before you publish.",
  },
  {
    question: "Should I include og:image:width, og:image:height, and og:image:alt?",
    answer:
      "Yes. Declaring og:image:width (1200) and og:image:height (630) lets crawlers render the image on the very first share instead of waiting for a second scrape, and og:image:alt improves accessibility for screen readers.",
  },
  {
    question: "Do Open Graph tags directly boost Google organic search rankings?",
    answer:
      "Open Graph tags are not a direct Google ranking factor, but polished, high-contrast social cards significantly increase click-through rates, shares, and brand mentions across LinkedIn, X, Slack, and newsletters—amplifying referral traffic and discovery.",
  },
];

export default function OgPreviewGeneratorPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools OG & Twitter (X) Card Preview Generator",
        alternateName: [
          "Open Graph Preview Generator",
          "Twitter Card Meta Tag Generator",
          "Social Media Link Preview Checker",
        ],
        url: pageUrl,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description,
        featureList: [
          "Live Facebook/LinkedIn, X/Twitter, and Slack/Discord/WhatsApp card previews",
          "1-click import of existing Open Graph and Twitter meta tags from any live URL",
          "Real image dimension and file-size check from live image header bytes",
          "Local image upload preview + Fill/Fit crop toggle + ready-to-paste HTML export",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Preview and Generate Open Graph & X Card Meta Tags",
        description:
          "Import existing social tags, check real 1200×630 image dimensions, and copy clean Open Graph HTML in 3 steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Import a live URL or enter your social title, description, and image",
            text: "Paste any live page URL to import its current OG/Twitter tags, or type a 45–60 char title, 110–160 char description, and 1200×630 image URL.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Check real image dimensions and inspect 3 live platform previews",
            text: "Click 'Check dimensions' to verify width, height, and file weight, then compare Facebook/LinkedIn, X/Twitter, and Slack/Discord/WhatsApp unfurls side by side.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy HTML tags and re-scrape with platform debuggers",
            text: "Copy or download the clean HTML meta tags into your <head>, then clear old platform caches with Meta Sharing Debugger and LinkedIn Post Inspector.",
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
            name: "OG & Twitter Card Preview Generator",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <div className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="og-twitter-preview-generator"
        title="Open Graph & X Card Preview & Meta Tag Generator"
        description="Import any live URL or edit fields directly to preview how your link renders on Facebook, LinkedIn, X (Twitter), and Discord—complete with live image dimension checks."
        categoryLabel="Technical SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <OgPreviewClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="og-twitter-preview-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "Optimal Open Graph & X (Twitter) Card Specs for 2026",
          body: "Use a single 1200 × 630 px (1.91:1) JPG or PNG under 1 MB with headlines kept inside a 1080 × 600 px safe zone. Pair og:title (45–60 chars), og:description (110–160 chars), absolute HTTPS og:image URLs, and twitter:card='summary_large_image' so every link renders cleanly across LinkedIn, X, Facebook, Slack, and WhatsApp.",
        }}
        workflow={{
          eyebrow: "3-Step Social Card QA Workflow",
          heading: "Catch Broken Previews & Cropped Headlines Before You Share",
          intro:
            "Never publish a launch post only to watch a blank grey box or sliced headline appear in feeds—validate every tag in seconds.",
          steps: [
            {
              num: "01",
              title: "Import Live URL or Edit Fields",
              body: "Pull existing og:* and twitter:* tags from any live page in one click, or draft fresh copy and upload a local mockup image.",
            },
            {
              num: "02",
              title: "Probe Dimensions & Compare Cards",
              body: "Check real pixel width, height, and MB weight from the image header bytes and compare LinkedIn/Facebook, X, and Slack/WhatsApp previews.",
            },
            {
              num: "03",
              title: "Copy Clean HTML & Clear Caches",
              body: "Copy or download the validated HTML meta tags into your <head>, then trigger a fresh scrape in LinkedIn Post Inspector or Meta Debugger.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why Developers & Growth Teams Use This Checker",
          heading: "Real Header-Byte Image Probing + 3 Live Unfurl Previews",
          intro:
            "Guessing whether an image is 1200×630 or readable by crawlers wastes launch momentum. Inspect live tags and real dimensions in one place.",
          items: [
            {
              title: "1-Click Live URL Tag Importer",
              body: "Fetches your current Open Graph and Twitter tags from production or staging so you can spot missing properties immediately.",
              accent: "blue",
            },
            {
              title: "Real Image Dimension & Size Probe",
              body: "Reads actual width, height, format, and file size from the hosted image header—plus lets you test local images before uploading.",
              accent: "orange",
            },
            {
              title: "Multi-Platform Safe-Zone Previews",
              body: "Inspects Facebook/LinkedIn, X (summary_large_image or summary), and Slack/Discord/WhatsApp unfurls with 100%/120% zoom.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Platform OG Image Size & Card Reference",
          heading:
            "Recommended Dimensions, Aspect Ratios & Safe Zones by Network",
          intro:
            "Design once at 1200 × 630 px (with text inside the center 1080 × 600 px safe zone) to satisfy every major social and messaging crawler.",
          headers: [
            "Platform / App",
            "Recommended Size",
            "Aspect Ratio",
            "Key Spec & Crawler Note",
          ],
          rows: [
            [
              "Universal Default (All Platforms)",
              "1200 × 630 px",
              "1.91 : 1",
              "JPG/PNG under 1 MB; 1080 × 600 center safe zone",
            ],
            [
              "Facebook & Meta",
              "1200 × 630 px",
              "1.91 : 1",
              "Min 600 × 315 px; max 8 MB; declare og:image:width/height",
            ],
            [
              "X (Twitter) Large Card",
              "1200 × 675 px (or 1200 × 630)",
              "16 : 9 / 1.91 : 1",
              "Requires twitter:card='summary_large_image'; max 5 MB",
            ],
            [
              "LinkedIn Feed & Messages",
              "1200 × 627 px",
              "1.91 : 1",
              "Strict on HTTPS & clean redirects; refresh via Post Inspector",
            ],
            [
              "Slack, Discord, WhatsApp & iMessage",
              "1200 × 630 px",
              "1.91 : 1",
              "Reads standard og:title, og:description & og:image tags",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Social Card & Technical SEO Playbook",
          heading: "High-CTR Social Preview Habits vs. Broken Unfurl Traps",
          practicesTitle: "How to Make Every Shared Link Look Intentional",
          practices: [
            {
              title: "Keep Headlines & Faces Inside 1080 × 600 px",
              body: "Because X (16:9), LinkedIn (1.91:1), and mobile chat apps trim edges differently, generous outer margins protect your typography.",
            },
            {
              title: "Declare og:image:width and og:image:height Explicitly",
              body: "Providing exact pixel dimensions lets Facebook and messaging crawlers render your full card on the very first share.",
            },
            {
              title: "Keep File Sizes Under 1 MB (Ideally 150–400 KB)",
              body: "WhatsApp and mobile crawlers frequently time out or drop link previews on uncompressed 4 MB PNG exports.",
            },
            {
              title: "Version Image Filenames When Updating a Card",
              body: "Appending ?v=2 or renaming og-card-v2.png bypasses stubborn CDN and social-crawler image caches immediately.",
            },
          ],
          mistakesTitle: "Open Graph & X Card Mistakes to Avoid",
          mistakes: [
            "Using relative image paths (/og.png) instead of full absolute HTTPS URLs (https://domain.com/og.png).",
            "Forgetting twitter:card='summary_large_image', causing X to collapse your visual into a tiny square thumbnail.",
            "Blocking social bots (FacebookExternalHit, Twitterbot, LinkedInBot) via overly aggressive firewall or robots.txt rules.",
            "Using WebP or SVG files without testing—several legacy chat and email unfurlers still expect standard JPG or PNG.",
          ],
          sourceUrl: "https://ogp.me/",
          sourceLabel: "The Open Graph Protocol Official Specification",
          internalGuideHref: "/guides",
          internalGuideLabel: "Browse Technical SEO & Metadata Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This OG & X Card Preview Generator",
          heading: "Six Practical Launch & Metadata QA Workflows",
          items: [
            {
              title: "Next.js, Astro & WordPress Developers",
              body: "Verify dynamic /api/og endpoints and page-level <head> tags before merging landing page PRs.",
            },
            {
              title: "SaaS Product Marketers Preparing Launch Day",
              body: "Preview how Product Hunt, LinkedIn, X, and Slack community shares will look before going live.",
            },
            {
              title: "SEO Editors Publishing High-Value Guides",
              body: "Ensure custom social titles stay within 45–60 characters and never clip key proof points.",
            },
            {
              title: "Designers Testing Safe-Zone Crops Locally",
              body: "Upload local PNG/JPG mockups straight into the previewer to check Fill vs. Fit framing before uploading to CMS.",
            },
            {
              title: "Newsletter & Community Growth Leads",
              body: "Confirm clean Slack, Discord, and WhatsApp link unfurls so forwarded articles earn higher organic clicks.",
            },
            {
              title: "Agencies Auditing Client Technical Metadata",
              body: "Import client URLs in one click to uncover missing twitter:card tags, 404 OG images, or oversized files.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & Visual Content",
          headline: "Audit Full Page Metadata, Headings & Social Readiness Together",
          description:
            "Open Graph tags win the click on social feeds—make sure the destination page wins Google Search and AI Overviews too inside On-Page Studio.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Inspect Title Tag, Meta Description, H1–H3 structure, and schema alongside OG readiness",
            "Spot thin sections or missing AEO quick answers before promoting a page socially",
            "Draft high-CTR landing pages and blog posts faster in AI Content Writer",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Metadata & Social Preview Stack With 6 Free Tools",
          intro:
            "Check Google SERP pixel truncation, tag your shared URLs with UTMs, and validate structured data in the same workflow.",
          tools: [
            {
              slug: "serp-rich-result-preview-generator",
              label: "SERP Rich Result Preview Generator",
              why: "Preview how your page renders in Google desktop and mobile search results right alongside your social cards.",
            },
            {
              slug: "meta-title-generator",
              label: "Meta Title Generator",
              why: "Craft punchy 45–60 character headlines that boost click-through rates on both Google SERPs and LinkedIn/X feeds.",
            },
            {
              slug: "meta-description-generator",
              label: "Meta Description Generator",
              why: "Write tight 110–160 character summaries that double cleanly as high-converting og:description copy.",
            },
            {
              slug: "utm-link-builder",
              label: "UTM Campaign Link Builder",
              why: "Attach GA4-validated UTM tracking parameters to your URL before sharing its polished social card.",
            },
            {
              slug: "image-alt-text-generator",
              label: "Image Alt Text Generator",
              why: "Write clear, accessible og:image:alt and article image descriptions that improve discoverability.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Pair clean Open Graph social tags with valid JSON-LD Article, Product, or SoftwareApplication schema.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for High-CTR Metadata & Social Launches",
          intro:
            "Write sharper social headlines, coordinate launch-day unfurls, and run complete technical metadata audits.",
          cards: [
            {
              badge: "TECHNICAL SEO",
              title: "Technical SEO & Metadata Audit Prompts",
              desc: "Audit Open Graph, Twitter Cards, canonicals, and robots rules across key templates before launch.",
              image: "/prompts/technical-seo-prompts-hero-v2.webp",
              snippet:
                "Review these HTML <head> tags for Open Graph, twitter:card, canonical, and og:image:width/height completeness and flag any social crawler blockers...",
              href: "/prompts/technical-seo-audit-prompts",
              cta: "Open Technical Prompts",
            },
            {
              badge: "B2B SOCIAL",
              title: "LinkedIn & X Launch Copy Prompts",
              desc: "Pair your 1200×630 social card with scroll-stopping LinkedIn and X post hooks that earn clicks.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              snippet:
                "Write 5 high-CTR og:title (under 58 chars) and og:description (under 150 chars) variations for [Article] tailored to LinkedIn and X readers...",
              href: "/prompts/linkedin-personal-branding-b2b-prompts",
              cta: "Open B2B Prompts",
            },
            {
              badge: "ON-PAGE CTR",
              title: "On-Page SEO & Click-Through Optimization Prompts",
              desc: "Align your SEO title tag, H1, and social og:title so every click lands on an intent-matched page.",
              image:
                "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Rewrite our page's SEO title, meta description, and og:title to highlight concrete 2026 benchmarks without exceeding 60 characters...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Technical Metadata & High-CTR Social Distribution",
          intro:
            "Learn how clean metadata, visual hierarchy, and structured snippets multiply clicks across search and social.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Track Rankings, CTR & Technical Metadata Health",
              summary:
                "Pair clean Open Graph previews with Search Console CTR checks to maximize clicks from every channel.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title: "What to Do After Publishing: Technical & Social QA",
              summary:
                "Run a repeatable pre-publish checklist covering OG cards, schema markup, internal links, and UTM tags.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Technical SEO & Social Preview Toolkit",
              summary:
                "Test Open Graph cards, Google SERP snippets, and UTM links in seconds without paywalls.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Open Graph & X (Twitter) Card Preview Generator FAQs"
        faqs={faqs}
      />
    </div>
  );
}
