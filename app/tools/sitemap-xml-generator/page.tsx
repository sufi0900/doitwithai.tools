import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import SitemapXmlClient from "@/features/sitemap-xml/SitemapXmlClient";

const pageUrl = "https://doitwithai.tools/tools/sitemap-xml-generator";

export const metadata: Metadata = {
  title: "Free Sitemap.xml Generator & Validator",
  description:
    "Create a valid sitemap.xml from a list of URLs, or paste an existing sitemap to check it for errors. Handles escaping, duplicates, 50,000-URL splitting, and sitemap index files.",
  keywords: [
    "sitemap xml generator",
    "sitemap validator",
    "xml sitemap generator free",
    "sitemap index generator",
    "validate sitemap xml",
    "create sitemap from url list",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free Sitemap.xml Generator & Validator",
    description:
      "Generate a clean sitemap.xml or validate your existing one right in your browser.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Sitemap.xml Generator and Validator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Sitemap.xml Generator & Validator",
    description: "Build and check XML sitemaps in seconds.",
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
    question: "Do I need to include <changefreq> and <priority> in my sitemap?",
    answer:
      "No. Google and Bing explicitly ignore both <changefreq> and <priority>, so they are turned off by default here to keep your XML lightweight. Accurate <lastmod> dates are the only optional field worth including.",
  },
  {
    question: "What date format does <lastmod> require in 2026?",
    answer:
      "Use W3C Datetime format: either date-only (YYYY-MM-DD, such as 2026-12-10) or a full ISO-8601 timestamp with an explicit timezone offset (2026-12-10T14:30:00Z). Only update <lastmod> when meaningful visible content changes—never on automated rebuilds.",
  },
  {
    question: "How many URLs can a single XML sitemap contain?",
    answer:
      "The Sitemaps protocol enforces a hard limit of 50,000 URLs and 50 MB uncompressed per file (even if gzipped as .xml.gz). When your list exceeds 50,000 URLs, this generator splits it automatically and outputs a <sitemapindex> file.",
  },
  {
    question: "Does submitting a sitemap guarantee my pages will be indexed?",
    answer:
      "No. A sitemap accelerates URL discovery and canonical signaling, but search engines still evaluate content quality, internal links, and HTTP status. Include only HTTP 200, canonical, indexable URLs—never 301 redirects, 404s, or noindex pages.",
  },
  {
    question: "Where should I host and submit my sitemap.xml file?",
    answer:
      "Upload it to your domain root at https://yourdomain.com/sitemap.xml, declare it with a Sitemap: line inside robots.txt, and submit it in Google Search Console and Bing Webmaster Tools.",
  },
  {
    question: "Are my URLs uploaded to a server when I generate or validate a sitemap?",
    answer:
      "No. Both generation and XML protocol validation run 100% client-side in your browser, so staging or private URL lists never leave your device.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools Sitemap.xml Generator & Validator",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Generate standards-compliant sitemap.xml from a list of URLs",
        "Automatic XML entity escaping, deduplication, and #fragment removal",
        "Accurate W3C Datetime lastmod support with ignored tags disabled by default",
        "Automatic 50,000-URL splitting and <sitemapindex> generation",
        "Client-side XML sitemap and sitemap index validator",
        "Ready-to-copy robots.txt Sitemap: directive",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to generate, validate, and submit an XML sitemap in three steps",
      description:
        "Paste canonical HTTP 200 URLs, configure accurate lastmod dates, and validate your sitemap.xml before submitting.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Paste canonical, indexable URLs or an existing XML sitemap",
          text: "Enter one absolute HTTPS URL per line to generate a new sitemap, or switch to the Validate tab to inspect an existing sitemap.xml.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Review deduplication checks and optional lastmod dates",
          text: "Confirm duplicates, #fragments, and malformed URLs are cleaned up, and include <lastmod> only where dates reflect real content updates.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Download sitemap.xml, reference in robots.txt, and submit",
          text: "Upload sitemap.xml (and sitemap index files if over 50,000 URLs) to your root directory, add the Sitemap: line to robots.txt, and submit in Search Console and Bing Webmaster Tools.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "Sitemap.xml Generator & Validator", item: pageUrl },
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

export default function SitemapXmlGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="sitemap-xml-generator"
        title="Sitemap.xml Generator & Live XML Validator"
        description="Turn a list of canonical URLs into a standards-compliant XML sitemap (with automatic 50,000-URL index splitting) or paste an existing sitemap.xml to audit protocol errors."
        categoryLabel="Technical SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <SitemapXmlClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="sitemap-xml-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 XML Sitemap Standards",
          heading: "What Makes a Clean, Google-Ready XML Sitemap in 2026?",
          body: "A clean 2026 sitemap.xml lists only HTTP 200, canonical, indexable URLs—staying under 50,000 URLs and 50 MB uncompressed per file. Google and Bing ignore <priority> and <changefreq>, so include only <loc> and verifiably accurate W3C <lastmod> dates, declare the sitemap in robots.txt, and submit it in Search Console.",
        }}
        workflow={{
          eyebrow: "3-Step Sitemap Build & Audit Workflow",
          heading: "Generate, Validate & Submit Protocol-Compliant XML Sitemaps",
          intro:
            "Everything runs locally in your browser—handling XML character escaping, duplicate removal, and 50,000-URL index splitting automatically.",
          steps: [
            {
              num: "1",
              title: "Paste Canonical URLs or Existing XML",
              body: "Enter one absolute HTTPS URL per line to build fresh sitemaps, or switch to Validate to check an existing sitemap.xml or sitemap index.",
            },
            {
              num: "2",
              title: "Check Hygiene & W3C lastmod Dates",
              body: "Review automatic duplicate and #fragment cleanup, verify XML escaping (&, ', <, >), and keep <priority>/<changefreq> omitted.",
            },
            {
              num: "3",
              title: "Download, Link in Robots.txt & Submit",
              body: "Export sitemap.xml (plus index chunks if over 50,000 URLs), copy the Sitemap: line into robots.txt, and submit to Google & Bing.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "100% Browser-Side Protocol Engine",
          heading: "Why Technical SEOs & Developers Use This Sitemap Workspace",
          intro:
            "Built around Google Search Central's current Sitemaps protocol rules—no bloated ignored tags, no server uploads, and automatic index splitting.",
          items: [
            {
              title: "Automatic 50,000-URL & 50 MB Splitting",
              body: "Large URL lists are partitioned cleanly into compliant child sitemaps paired with a ready-to-deploy <sitemapindex> file.",
              accent: "blue",
            },
            {
              title: "Built-In Dual Generator & XML Validator",
              body: "Generate clean XML from raw URLs and immediately inspect namespace headers, W3C dates, duplicates, and size limits in one place.",
              accent: "emerald",
            },
            {
              title: "Modern 2026 Defaults & Privacy",
              body: "Omits ignored <priority> and <changefreq> tags by default and runs completely client-side so unpublished URLs stay private.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Search Engine Tag Support",
          heading: "Which XML Sitemap Tags Search Engines Actually Use (Late 2026)",
          intro:
            "Keep your sitemap lean by focusing strictly on tags crawlers actually read.",
          headers: [
            "XML Sitemap Tag",
            "Googlebot Support",
            "Bingbot Support",
            "2026 Best Practice",
          ],
          rows: [
            [
              "<loc> (Required)",
              "Fully Supported",
              "Fully Supported",
              "Include only absolute HTTPS, HTTP 200, self-canonical indexable URLs",
            ],
            [
              "<lastmod> (Optional)",
              "Supported (when verifiable)",
              "Supported (paired with IndexNow)",
              "Use YYYY-MM-DD or ISO-8601 + timezone; update only on real content edits",
            ],
            [
              "<changefreq> (Optional)",
              "Completely Ignored",
              "Completely Ignored",
              "Omit to reduce XML file weight and parsing overhead",
            ],
            [
              "<priority> (Optional)",
              "Completely Ignored",
              "Completely Ignored",
              "Omit—setting 1.0 never boosts rankings or crawl priority",
            ],
            [
              "<sitemapindex>",
              "Fully Supported",
              "Fully Supported",
              "Required whenever total URLs exceed 50,000 or 50 MB uncompressed",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Sitemap Hygiene Playbook",
          heading: "XML Sitemap Best Practices vs. Indexing Mistakes",
          practicesTitle: "How to Keep Sitemaps Trusted by Googlebot & Bingbot",
          practices: [
            {
              title: "Include Only Clean, Canonical HTTP 200 URLs",
              body: "Every 301 redirect, 404 error, or noindex page inside a sitemap wastes crawl budget and sends conflicting signals in Search Console.",
            },
            {
              title: "Protect Your Domain's <lastmod> Trust Signal",
              body: "Google only trusts <lastmod> if it matches actual page edits. Never bump every URL's timestamp during routine CI/CD deploys or footer tweaks.",
            },
            {
              title: "Split Large Sites by Section (Blog, Products, Tools)",
              body: "Using a <sitemapindex> pointing to section-specific sitemaps makes Search Console indexing coverage debugging far faster.",
            },
            {
              title: "Declare Your Sitemap in Robots.txt & Pair With IndexNow",
              body: "Add Sitemap: https://yourdomain.com/sitemap.xml to robots.txt so Google, Bing, and AI crawlers find it automatically, and use IndexNow for instant Bing pings.",
            },
          ],
          mistakesTitle: "Common Sitemap Mistakes to Avoid",
          mistakes: [
            "Using localized dates like 10/21/2026 or omitting timezone offsets on full timestamps (e.g., 2026-10-21T14:45:00 without Z or +00:00).",
            "Leaving unescaped ampersands (&) in query-string URLs instead of &amp;, which triggers immediate XML parser failures.",
            "Exceeding 50,000 URLs or 50 MB uncompressed in a single sitemap file without splitting into a sitemap index.",
            "Including HTTP vs. HTTPS or www vs. non-www duplicates that disagree with your <link rel='canonical'> tags.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap",
          sourceLabel: "Google Search Central: Build and Submit a Sitemap",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Technical SEO & Indexing Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Sitemap Tool",
          heading: "Six Practical XML Sitemap Workflows",
          items: [
            {
              title: "Static & Jamstack Site Deployments",
              body: "Convert a list of exported HTML routes into a clean, validated sitemap.xml ready for Cloudflare Pages, Netlify, or Vercel.",
            },
            {
              title: "Large E-Commerce & Directory Splitting",
              body: "Automatically partition 50,000+ SKU or listing URLs into compliant child sitemaps and a master sitemap index.",
            },
            {
              title: "Debugging Search Console 'Couldn't Fetch' Errors",
              body: "Paste failing sitemap XML into the Validate tab to pinpoint unescaped characters, bad namespaces, or broken <lastmod> dates.",
            },
            {
              title: "Post-Migration Sitemap Cleanup",
              body: "Strip old redirected URLs, duplicates, and #anchor fragments so crawlers focus strictly on final 200 destinations.",
            },
            {
              title: "Programmatic SEO Hub Launches",
              body: "Verify a newly generated batch of tool or template URLs before submitting a dedicated section sitemap.",
            },
            {
              title: "Agency Technical Audit Spot-Checks",
              body: "Inspect client sitemaps locally without uploading private staging URLs to external third-party servers.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Verify Canonical & Indexability Signals Before Submitting URLs",
          description:
            "Open On-Page Studio to confirm your target URLs return clean canonicals, meta robots tags, and structured data—or draft new index-worthy hubs in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit canonicals and meta robots on key sitemap URLs",
            "Prevent noindex or duplicate pages from polluting sitemaps",
            "Keep technical indexing and content publishing synced",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Indexing Workflow With 6 Related Free Tools",
          intro:
            "Link your sitemap in robots.txt, ping Bing with IndexNow, flatten redirects, and validate international hreflang tags.",
          tools: [
            {
              slug: "robots-txt-generator",
              label: "Robots.txt Generator",
              why: "Declare your Sitemap: URL in robots.txt and manage Googlebot alongside 2026 AI crawlers.",
            },
            {
              slug: "indexnow-key-generator",
              label: "IndexNow Key Generator",
              why: "Generate your IndexNow verification key to push instant URL updates to Bing and Yandex.",
            },
            {
              slug: "redirect-rule-generator",
              label: "301 Redirect Rule Generator",
              why: "Clean up moved URLs with flat 301/308 rules before removing old paths from your sitemap.",
            },
            {
              slug: "hreflang-generator",
              label: "Hreflang Tag Generator",
              why: "Build reciprocal language and region hreflang annotations for multilingual sites and sitemaps.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Pair clean URL discovery with valid BreadcrumbList, Article, and Product JSON-LD markup.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Verify that URLs listed in your sitemap are indexable, self-canonical, and content-complete.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Site Architecture & Indexing QA",
          intro:
            "Use structured prompts to organize section sitemaps, audit index bloat, and design clean URL hierarchies.",
          cards: [
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Site Architecture Prompts",
              desc: "Group pillar hubs, guides, and tool pages into clean URL directories that map cleanly to section sitemaps.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Group these 40 website URLs into logical section sitemaps (sitemap-guides.xml, sitemap-tools.xml) and flag any thin tag pages to exclude...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Indexing QA Prompts",
              desc: "Audit which pages deserve to be in your XML sitemap versus de-indexed or canonicalized.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Review this URL inventory and classify each page as Index (include in sitemap), Canonicalize, or Noindex based on search value...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Make sure your highest-authority guides and tools are cleanly discoverable by both search and AI crawlers.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Identify our top 20 citation-worthy reference pages that must stay HTTP 200, canonical, and accurately timestamped in sitemap.xml...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Accelerate Crawling & Monitor Search Console Coverage",
          intro:
            "Learn how clean sitemaps, accurate lastmod signals, and rank monitoring keep new pages indexing fast.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Publishing & Indexing Cleanly",
              summary:
                "Ship new content clusters with clean canonicals, updated sitemaps, and zero crawl waste.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Sitemap Indexing Coverage",
              summary:
                "Interpret Google Search Console sitemap reports and diagnose 'Crawled — currently not indexed' pages.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Technical SEO Tools for Fast Indexing",
              summary:
                "Pair XML sitemaps, robots.txt validation, and IndexNow keys in one zero-login workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Sitemap.xml Generator & Validator FAQ"
        faqs={faqs}
      />
    </>
  );
}
