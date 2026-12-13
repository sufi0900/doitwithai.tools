import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import HreflangClient from "@/features/hreflang-generator/HreflangClient";

const pageUrl = "https://doitwithai.tools/tools/hreflang-generator";

export const metadata: Metadata = {
  title: "Free Hreflang Tag Generator & Validator",
  description:
    "Build reciprocal hreflang tags for your language and region page versions, or check a live page's existing tags. Quick-add ISO codes with HTML, XML sitemap, and HTTP header output.",
  keywords: [
    "hreflang generator",
    "hreflang tag generator",
    "hreflang validator",
    "international SEO",
    "multilingual SEO",
    "x-default hreflang",
    "xml sitemap hreflang",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free Hreflang Tag Generator & Validator",
    description:
      "Build reciprocal hreflang tags for your language and region page versions, or validate a live page.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Hreflang Tag Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Hreflang Tag Generator & Validator",
    description:
      "Build and validate reciprocal hreflang tags for multilingual and multi-region pages.",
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
    question: "Why must hreflang tags be reciprocal and self-referencing?",
    answer:
      "Hreflang works as a verified cluster: every localized URL must reference every other alternate URL AND itself. If your /en-us/ page points to /de-de/ without /de-de/ pointing back to /en-us/, Google may silently ignore the entire relationship. Pasting the identical generated block on every page in the cluster guarantees reciprocity.",
  },
  {
    question: "When should I use HTML <link> tags vs. XML Sitemap vs. HTTP Link headers?",
    answer:
      "Use HTML <link> tags for small-to-medium multilingual sites (easy to inspect in View Source), XML sitemap <xhtml:link> entries for large catalogs with 10+ locales so your <head> doesn't bloat, and HTTP Link headers for non-HTML files like PDFs or edge-worker deployments.",
  },
  {
    question: "What does x-default do, and should I include it?",
    answer:
      "x-default specifies the fallback URL for visitors whose browser language or region doesn't match any listed locale—typically a global English version or country/language selector page. Google recommends including it on multi-region sites.",
  },
  {
    question: "Do I need a region code (en-US) or is a bare language code (en) enough?",
    answer:
      "A bare ISO 639-1 language code like en, es, or ar is valid and preferable when content doesn't differ by country. Add an ISO 3166-1 Alpha-2 region suffix (en-GB, es-MX, pt-BR—never en-UK or en_GB) only when pricing, currency, spelling, or legal terms vary by country.",
  },
  {
    question: "How do canonical tags interact with hreflang annotations?",
    answer:
      "Each localized URL must carry a self-referencing canonical tag pointing to itself—never canonicalizing /en-gb/ or /fr/ back to /en-us/. Conflicting canonicals override hreflang and cause search engines to drop localized versions from regional SERPs.",
  },
  {
    question: "Can I use hreflang across separate country domains (ccTLDs)?",
    answer:
      "Yes. Hreflang works identically across subdirectories (/fr/), subdomains (fr.example.com), and separate domains (example.fr), as long as every URL uses full absolute HTTPS links and includes the complete reciprocal set.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools Hreflang Tag Generator & Validator",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Deterministic reciprocal hreflang tag builder with x-default fallback",
        "Fetch and validate an existing live page's hreflang annotations",
        "Quick-add valid IETF BCP 47 language and region codes",
        "Export as HTML <link> tags, XML Sitemap <xhtml:link>, or HTTP Link headers",
        "Real-time validation checklist for duplicates, relative URLs, and invalid codes",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to generate and validate reciprocal hreflang tags in three steps",
      description:
        "Add every language/region URL and x-default fallback, export HTML, XML, or HTTP headers, and validate live return tags.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Add each localized URL with valid ISO language/region codes",
          text: "Enter the BCP 47 code (such as en-US, en-GB, es) and full absolute HTTPS URL for each equivalent page, plus an x-default fallback.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Review validation checks and choose HTML, XML, or HTTP output",
          text: "Confirm zero duplicate codes, invalid region suffixes (like en-UK), or relative paths, then pick HTML <link>, XML sitemap, or HTTP Link header format.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Deploy the identical block on every page in the cluster and check live",
          text: "Place the same reciprocal block on every listed locale version (with self-referencing canonicals) and run the live URL check after publishing.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "Hreflang Tag Generator", item: pageUrl },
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

export default function HreflangGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="hreflang-generator"
        title="Hreflang Tag Generator & Live Return-Tag Validator"
        description="Generate reciprocal hreflang annotations for multi-language and multi-region pages, or fetch a live URL to audit language codes, x-default fallback, and HTML/sitemap output."
        categoryLabel="International SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <HreflangClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="hreflang-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 International SEO & Hreflang",
          heading: "How Do Hreflang Tags Prevent Wrong-Country Search Results?",
          body: "Hreflang annotations tell search engines which language or regional URL to serve each searcher—preventing your US, UK, or translated pages from cannibalizing each other. Every cluster requires three strict rules: self-referencing tags, bidirectional return links across all locales, and absolute HTTPS URLs with valid ISO codes plus x-default.",
        }}
        workflow={{
          eyebrow: "3-Step Reciprocal Hreflang Workflow",
          heading: "Build Error-Free International Clusters Without Silent Failures",
          intro:
            "Broken hreflang doesn't throw a runtime error—Google simply ignores it. Generate one identical reciprocal block for every version in your cluster.",
          steps: [
            {
              num: "1",
              title: "Add Locale Codes, URLs & x-default",
              body: "Use quick-add BCP 47 codes (en-US, en-GB, es, fr, de) with absolute HTTPS URLs and assign your x-default fallback page.",
            },
            {
              num: "2",
              title: "Pick HTML, XML Sitemap, or HTTP Header",
              body: "Switch output cleanly between HTML <head> link tags, XML sitemap <xhtml:link> blocks, or HTTP Link headers for PDFs.",
            },
            {
              num: "3",
              title: "Deploy Identically & Audit Live URLs",
              body: "Paste the exact same block on every locale version with self-referencing canonicals, then test live pages with Check Mode.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Reciprocal-By-Construction Builder",
          heading: "Why International SEO Teams Use This Hreflang Generator",
          intro:
            "Eliminates the #1 cause of broken international SEO—mismatched ISO codes, missing self-references, and broken return tags.",
          items: [
            {
              title: "3 Output Formats in One Click",
              body: "Switch seamlessly between HTML <link>, XML sitemap <xhtml:link>, and HTTP Link header syntax without re-entering URLs.",
              accent: "blue",
            },
            {
              title: "Live Page Hreflang Inspector",
              body: "Fetch any live URL to audit existing tags, catch invalid codes like en-UK or underscores (en_US), and spot missing x-default entries.",
              accent: "emerald",
            },
            {
              title: "Built-In Reciprocity Guarantee",
              body: "Generates one unified, self-referencing cluster block so deploying it across every listed page keeps return links 100% intact.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Implementation Method Comparison",
          heading: "HTML <link> vs. XML Sitemap vs. HTTP Link Headers (2026)",
          intro:
            "Pick one authoritative implementation method per site—avoid mixing conflicting channels.",
          headers: [
            "Implementation Channel",
            "Where It Lives",
            "Best Fit",
            "Key Watchout",
          ],
          rows: [
            [
              "HTML <link rel='alternate'>",
              "Inside each page's <head>",
              "Small-to-medium sites (2–8 locales) on Next.js, WordPress, or Shopify",
              "Can bloat HTML <head> if every SKU has 20+ country variants",
            ],
            [
              "XML Sitemap <xhtml:link>",
              "Inside sitemap.xml <url> entries",
              "Large e-commerce or SaaS sites with 10+ locales and thousands of URLs",
              "Must include the full reciprocal <xhtml:link> set under every locale <loc>",
            ],
            [
              "HTTP Link Header",
              "Server / CDN response headers",
              "Non-HTML assets (PDF brochures, whitepapers) or edge-worker routing",
              "Harder to spot in View Source—verify with curl -I after deploy",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 International SEO Playbook",
          heading: "Hreflang Best Practices vs. Silent Failure Mistakes",
          practicesTitle: "How to Keep International Signals Clean",
          practices: [
            {
              title: "Keep Every Locale URL Self-Canonicalized",
              body: "Canonical tags consolidate duplicates; hreflang connects regional alternates. Never point /en-gb/ or /en-au/ canonicals to /en-us/.",
            },
            {
              title: "Use Valid ISO 639-1 + ISO 3166-1 Alpha-2 Codes",
              body: "Always use hyphens and official codes: en-GB (not en-UK), uk (Ukrainian language, not United Kingdom), zh-Hans / zh-Hant for scripts.",
            },
            {
              title: "Point Hreflang Strictly to HTTP 200 Indexable URLs",
              body: "Never include 301 redirected, 404, or noindex URLs inside an hreflang cluster—crawlers discard broken targets.",
            },
            {
              title: "Use Bare Language Codes When Content Doesn't Vary by Country",
              body: "If you have one Spanish site for all Spanish speakers, use hreflang='es' rather than repeating identical URLs for es-ES, es-MX, and es-AR.",
            },
          ],
          mistakesTitle: "Hreflang Mistakes That Fail Silently",
          mistakes: [
            "Missing return tags—linking Page A to Page B without Page B linking back to Page A.",
            "Using relative paths (/fr/pricing) instead of full absolute HTTPS URLs (https://example.com/fr/pricing).",
            "Writing en-UK instead of en-GB, or using underscores (en_US) copied from CMS locale IDs.",
            "Linking unrelated pages (such as a translated blog post pointing to the English homepage) in the same hreflang cluster.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/specialty/international/localized-versions",
          sourceLabel: "Google Search Central: Tell Google About Localized Versions of Your Page",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Technical & International SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Generator",
          heading: "Six Practical Multilingual & Multi-Region Workflows",
          items: [
            {
              title: "US / UK / CA / AU English Stores",
              body: "Prevent USD, GBP, CAD, and AUD pricing pages from ranking in the wrong country's Google results.",
            },
            {
              title: "Multilingual SaaS Marketing Sites",
              body: "Connect English, German, French, Spanish, and Arabic product pages with a clean x-default global fallback.",
            },
            {
              title: "Next.js & Headless i18n Launches",
              body: "Generate verified HTML or XML hreflang templates to wire directly into dynamic generateMetadata() or sitemap routes.",
            },
            {
              title: "Cross-Domain ccTLD Consolidations",
              body: "Link example.com, example.co.uk, and example.de cleanly with full absolute HTTPS return tags.",
            },
            {
              title: "Multilingual PDF & Brochure SEO",
              body: "Export HTTP Link header annotations for localized PDF guides where HTML <head> tags aren't available.",
            },
            {
              title: "Live International Audit Spot-Checks",
              body: "Fetch published URLs to confirm CMS plugins aren't emitting duplicate, stale, or non-reciprocal tags.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Verify Canonicals & Localize Pages Cleanly in Studio",
          description:
            "Open On-Page Studio to confirm each regional page has a clean self-referencing canonical and matching metadata—or draft localized hubs in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Catch canonical-vs-hreflang conflicts on live URLs",
            "Verify localized titles, H1s, and lang attributes",
            "Keep international technical and editorial QA unified",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Hreflang With 6 Related Free Technical Tools",
          intro:
            "Keep your international architecture airtight with clean XML sitemaps, robots.txt rules, redirects, and localized slugs.",
          tools: [
            {
              slug: "sitemap-xml-generator",
              label: "Sitemap.xml Generator & Validator",
              why: "Build clean regional XML sitemaps and validate your multilingual URL structure.",
            },
            {
              slug: "robots-txt-generator",
              label: "Robots.txt Generator",
              why: "Ensure regional subdirectories (/en-gb/, /de/, /es/) remain fully crawlable by search bots.",
            },
            {
              slug: "redirect-rule-generator",
              label: "301 Redirect Rule Generator",
              why: "Move legacy country paths to new locale folders cleanly without breaking hreflang targets.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Pair localized pages with accurate currency Offer, LocalBusiness, and inLanguage JSON-LD.",
            },
            {
              slug: "slug-generator",
              label: "URL Slug Generator",
              why: "Generate clean, readable URL slugs for localized landing pages and regional subdirectories.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Audit live localized pages to confirm self-referencing canonicals and clean metadata.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for International SEO & Localization",
          intro:
            "Use structured prompts to map regional URL architectures, adapt local terminology, and audit multilingual parity.",
          cards: [
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Site Architecture Prompts",
              desc: "Plan consistent subdirectory (/en-gb/, /de/) vs. ccTLD structures across all global markets.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Map a scalable international URL taxonomy and hreflang cluster plan for US, UK, Canada, Germany, and Spain markets...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Localization Prompts",
              desc: "Adapt titles, currencies, units, and idioms per market so regional pages earn higher CTR.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Localize this US English SaaS landing page for UK and Australian searchers—updating spelling, currency, and local examples...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "SEARCH INTENT",
              title: "ChatGPT Prompts for Regional Search Intent",
              desc: "Uncover how buyer phrasing shifts across markets instead of relying on literal word-for-word translation.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Compare how searchers in the UK vs. US phrase commercial queries around [Product Category] so each locale targets native terms...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Intent Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Scale International SEO Without Cannibalization",
          intro:
            "Learn how clean regional signals, localized content, and rank monitoring work together across global markets.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Structuring Global Content Hubs",
              summary:
                "Plan multilingual content clusters with clean canonicals, hreflang clusters, and local intent.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings by Country & Language",
              summary:
                "Verify that the right regional URL ranks in each target country's SERPs without cross-market cannibalization.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Technical SEO Stack for Multilingual Sites",
              summary:
                "Combine hreflang validation, XML sitemaps, and redirect checks in one zero-login workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Hreflang Tag Generator & Validator FAQ"
        faqs={faqs}
      />
    </>
  );
}
