import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import WebpageImageExtractorClient from "@/features/webpage-image-extractor/WebpageImageExtractorClient";

const pageUrl = "https://doitwithai.tools/tools/webpage-image-extractor";
const title =
  "Free Webpage Image Extractor & Bulk .ZIP Downloader | Alt Text & Format SEO Audit";
const description =
  "Extract every image, Open Graph banner, srcset asset, and SVG logo from any public webpage URL. Inspect dimensions, WebP/AVIF formats, and missing alt text, and download selected files in one .ZIP bundle with a CSV manifest.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Webpage Image Extractor",
  category: "Content & Media Utilities · Bulk .ZIP",
  ctaText: "Extract, Audit Alt Text & Download .ZIP.",
  features: "OG + srcset + SVG Discovery,Missing Alt Text Audit,Server-Side .ZIP + CSV",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "webpage image extractor free",
    "bulk download images from url zip",
    "extract og image and srcset from webpage",
    "website image alt text audit tool 2026",
    "check webp avif image seo formats",
    "download all images from blog post csv manifest",
    "cors free webpage image downloader",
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
    question: "How does the Bulk .ZIP Image Downloader avoid browser CORS errors?",
    answer:
      "When you click Download Selected as .ZIP, our server-side extractor fetches the public image files directly from the source domain, packages up to 25 selected assets alongside a CSV manifest (00-images-manifest.csv) listing every URL and alt attribute, and streams the single .ZIP archive to your browser.",
  },
  {
    question: "What types of images does this tool extract from a URL?",
    answer:
      "It discovers Open Graph and social preview banners (og:image and twitter:image), standard <img> tags, responsive srcset and lazy-loaded data-src attributes, and brand graphics across PNG, JPG, WebP, SVG, GIF, and AVIF formats.",
  },
  {
    question: "Can I audit missing alt text and image formats at the same time?",
    answer:
      "Yes. Every extracted image card displays its live alt attribute (or a Missing alt text warning badge) and file format, and the downloaded .ZIP includes a structured CSV manifest for spreadsheet SEO audits.",
  },
  {
    question: "Why does missing alt text matter so much for SEO and accessibility in 2026?",
    answer:
      "The 2026 WebAIM Million study found missing alt text on 53.1% of top homepages (averaging 10.8 images per page). Concise, specific alt text (under ~125 characters) helps screen readers announce visuals accurately and gives Google Images and multimodal search direct context.",
  },
  {
    question: "Should my site serve WebP, AVIF, PNG, or SVG for extracted images?",
    answer:
      "Serve WebP (~97% browser support, 25–34% smaller than JPEG) or AVIF (~96% browser support, up to 50%+ savings inside a <picture> fallback) for photos and screenshots, and keep SVG for crisp, lightweight logos and UI icons.",
  },
  {
    question: "Can I use extracted article images inside social media repurposing tools?",
    answer:
      "Yes. Download your own article's verified charts, hero graphics, and screenshots in one .ZIP, then pair them with LinkedIn carousels, social threads, or newsletters without manually right-clicking each image.",
  },
  {
    question: "What if a webpage hides images behind a login wall or JavaScript canvas?",
    answer:
      "Only publicly accessible HTML and meta image URLs can be extracted. Login-gated portals, hotlink-blocked CDNs, and dynamically drawn <canvas> graphics cannot be fetched automatically.",
  },
  {
    question: "Is it legal to reuse images extracted from third-party websites?",
    answer:
      "No—copyright still applies. Use bulk downloads for your own domains, client migrations, licensed press kits, or permitted competitive accessibility audits rather than republishing someone else's copyrighted photography.",
  },
];

export default function WebpageImageExtractorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Webpage Image Extractor & Bulk .ZIP Downloader",
        alternateName: [
          "Website Image Downloader & Alt Text Auditor",
          "Bulk URL Image to ZIP Extractor",
          "OG Image & srcset Media Inspector",
        ],
        url: pageUrl,
        description,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          {
            name: "Content & Media Utilities",
            item: "https://doitwithai.tools/tools",
          },
          { name: "Webpage Image Extractor", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Extract Images and Audit Alt Text from Any Webpage URL",
        description:
          "Discover every image, OG banner, and srcset graphic on a public webpage, inspect alt text and formats, and download a bulk .ZIP bundle in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter any public webpage or article URL",
            text: "Paste the page URL to scan og:image, twitter:image, <img>, srcset, and lazy-loaded data-src tags automatically.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect formats, dimensions, and missing alt text",
            text: "Review extracted visuals, spot unoptimized PNG/JPEG photos or missing alt attributes, and select up to 25 assets.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download selected files as a single .ZIP with CSV manifest",
            text: "Export your selected images plus 00-images-manifest.csv in one CORS-free server-bundled .ZIP archive.",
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
    <main className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="webpage-image-extractor"
        title="Webpage Image Extractor & Bulk .ZIP Downloader"
        description="Paste any article or webpage URL to extract every image, Open Graph social banner, and SVG graphic—inspect formats, dimensions, and alt text, and download all assets in a single .ZIP bundle."
        categoryLabel="Content & Media Utilities"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <WebpageImageExtractorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="webpage-image-extractor"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "What does a Webpage Image Extractor & Bulk .ZIP Downloader do?",
          body: "A Webpage Image Extractor scans a public URL's HTML and meta tags to discover every <img>, srcset, lazy-loaded data-src, SVG logo, and og:image banner. It flags missing alt text and legacy formats in one view, then bundles up to 25 selected images plus a CSV manifest into a single CORS-free .ZIP download.",
        }}
        workflow={{
          eyebrow: "3-Step Media Extraction Workflow",
          heading: "Audit page visuals and download assets in one click",
          intro:
            "Stop inspecting DevTools Network tabs or right-clicking images one by one during CMS migrations, SEO audits, and social repurposing.",
          steps: [
            {
              num: "01",
              title: "Paste Any Public URL",
              body: "Scan standard <img> elements, responsive srcset sets, lazy-loaded data-src attributes, and social og:image / twitter:image banners.",
            },
            {
              num: "02",
              title: "Audit Formats & Alt Text",
              body: "Spot heavy unoptimized PNG/JPEG assets, check which visuals already use WebP or AVIF, and catch missing alt attributes immediately.",
            },
            {
              num: "03",
              title: "Download Bulk .ZIP + CSV",
              body: "Select up to 25 images and download one clean .ZIP package complete with 00-images-manifest.csv for client audits or migrations.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for SEO & Migration Speed",
          heading: "Deep DOM image discovery without browser CORS roadblocks",
          intro:
            "Combines technical image SEO inspection with server-side archiving so both marketers and developers save hours per site audit.",
          items: [
            {
              title: "Deep DOM, srcset & Meta Discovery",
              body: "Captures og:image, twitter:image, lazy-loaded data-src, responsive srcset candidates, and inline SVG/WebP/AVIF assets.",
              accent: "blue",
            },
            {
              title: "Instant Alt Text & Format Audit",
              body: "Flags missing alt text on the spot and pairs every .ZIP export with a structured CSV manifest for fast remediation.",
              accent: "emerald",
            },
            {
              title: "CORS-Free Server .ZIP Bundling",
              body: "Fetches public assets server-side so cross-origin CDN restrictions never break your bulk download.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Web Image Format & SEO Matrix",
          heading: "WebP vs. AVIF vs. PNG vs. JPEG vs. SVG for Core Web Vitals",
          intro:
            "Use this 2026 format matrix while inspecting extracted page assets to cut Largest Contentful Paint (LCP) and improve Google Images visibility.",
          headers: [
            "Format",
            "Typical Savings vs. JPEG",
            "2026 Browser Support",
            "Best Use Case",
            "SEO & CWV Note",
          ],
          rows: [
            [
              "WebP",
              "25%–34% smaller",
              "~97% global support",
              "Blog photos, screenshots, illustrations",
              "Default modern web standard",
            ],
            [
              "AVIF",
              "Up to 50%+ smaller",
              "~96% global support",
              "Hero banners & photo-heavy pages",
              "Serve inside <picture> with WebP/JPEG fallback",
            ],
            [
              "SVG",
              "Tiny vector XML",
              "Universal",
              "Logos, icons, crisp UI diagrams",
              "Infinite sharpness; pair with real HTML text",
            ],
            [
              "PNG / JPEG",
              "Baseline (often heavy)",
              "Universal",
              "Legacy fallbacks & print assets",
              "Convert large PNG infographics to WebP/AVIF",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Image SEO & Core Web Vitals Playbook",
          heading: "Best Practices vs. Common Webpage Image Mistakes",
          practicesTitle: "How to Fix What Your Extraction Audit Reveals",
          practices: [
            {
              title: "Write concise, specific alt text (under ~125 characters)",
              body: "Describe what the visual actually shows without starting with 'image of'—and use empty alt=\"\" only for purely decorative dividers.",
            },
            {
              title: "Keep hero images under 200 KB with fetchpriority='high'",
              body: "Lazy-load below-the-fold visuals, set explicit width and height attributes to prevent CLS, and never lazy-load your primary LCP hero image.",
            },
            {
              title: "Use descriptive, hyphenated filenames before re-uploading",
              body: "Rename generic exports like IMG_4821.png to descriptive lowercase slugs like core-web-vitals-lcp-chart.webp before publishing.",
            },
          ],
          mistakesTitle: "Common Mistakes to Avoid",
          mistakes: [
            "Serving a 2,400px PNG infographic scaled down into a 600px blog container instead of resizing and compressing to WebP.",
            "Leaving alt attributes blank on product or tutorial visuals—still present on 53.1% of top homepages in 2026.",
            "Stuffing identical keyword lists across every image on a page instead of writing unique, context-specific descriptions.",
            "Republishing copyrighted images extracted from third-party websites without explicit license or ownership.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Technical & Image SEO Playbooks",
        }}
        useCases={{
          eyebrow: "Who Uses Webpage Image Extractor",
          heading: "6 Practical Workflows for Bulk Image Extraction & Audits",
          items: [
            {
              title: "CMS & Blog Platform Migrations",
              body: "Pull all images and alt-text CSV manifests from legacy WordPress or Medium posts when migrating to Next.js or Webflow.",
            },
            {
              title: "Technical Image SEO & Accessibility Audits",
              body: "Spot missing alt attributes, oversized legacy PNGs, and broken Open Graph banners in seconds.",
            },
            {
              title: "Social Carousel & Newsletter Repurposing",
              body: "Grab your own article's charts, diagrams, and hero visuals in one .ZIP to attach to LinkedIn posts and email blasts.",
            },
            {
              title: "Open Graph & Social Card Verification",
              body: "Confirm which exact og:image and twitter:image assets social crawlers see before sharing a new launch URL.",
            },
            {
              title: "Agency Client Asset Recovery",
              body: "Recover lost brand logos, SVG icons, and press graphics from a client's live site when original design files are missing.",
            },
            {
              title: "Competitive Visual & Infographic Research",
              body: "Inspect how top-ranking SERP pages structure diagrams, screenshots, and visual proof alongside their copy.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO WORKFLOW",
          headline:
            "Audit page visuals, fix Core Web Vitals, and generate fresh infographics",
          description:
            "Run full technical and on-page audits inside Technical SEO Studio, then replace weak stock photos with branded charts and diagrams built in Infographic Studio.",
          primaryHref: "/studio/technical",
          primaryLabel: "Open Technical SEO Studio",
          secondaryHref: "/studio/infographics",
          secondaryLabel: "Open Infographic Studio",
          highlights: [
            "Audit LCP, CLS, missing alt tags, and technical crawl health in one place",
            "Generate crisp, branded WebP/PNG blog diagrams inside Infographic Studio",
            "Sync verified article visuals directly into Social & Writer workflows",
          ],
          quickLinks: [
            { href: "/studio/technical", label: "Technical Studio" },
            { href: "/studio/infographics", label: "Infographic Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "6 Related Free Image SEO & Visual Media Tools",
          items: [
            {
              slug: "image-alt-text-generator",
              label: "Image Alt Text Generator",
              why: "Write accessible, keyword-grounded alt text for every missing-alt image you just discovered.",
            },
            {
              slug: "og-twitter-preview-generator",
              label: "OG & Twitter Preview Generator",
              why: "Preview and debug how your extracted og:image banners render on X, LinkedIn, and Facebook.",
            },
            {
              slug: "core-web-vitals-checker",
              label: "Core Web Vitals Checker",
              why: "Check whether heavy hero images are slowing down Largest Contentful Paint (LCP) or causing CLS.",
            },
            {
              slug: "social-media-video-thumbnail-grabber",
              label: "Video Thumbnail Grabber",
              why: "Extract full-resolution HD thumbnails from YouTube and social video URLs.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Audit your page's full heading, schema, internal link, and media optimization score.",
            },
            {
              slug: "pinterest-pin-visual-generator",
              label: "Pinterest Pin Visual Generator",
              why: "Turn your extracted article graphics into vertical 2:3 Pinterest pins in seconds.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "77 INFOGRAPHIC & VISUAL PROMPTS",
              title: "Blog Visuals, Charts & Infographic Prompt Library",
              desc: "Replace generic stock photos with custom process diagrams, comparison graphics, and crisp data visuals.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Design a clean 16:9 editorial diagram comparing [Option A] vs. [Option B] with clear hierarchy, minimal text, and high-contrast Brand Blue accents...",
              href: "/prompts/infographic-data-visualization-prompts",
              cta: "Open Visual Prompts",
            },
            {
              badge: "84 ON-PAGE WRITING PROMPTS",
              title: "Image Alt Text, Captions & On-Page SEO Prompts",
              desc: "Batch-write descriptive, accessible alt attributes and reader-friendly captions from your extracted CSV manifest.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Write concise (<120 char) accessible alt text for each of these 5 blog screenshots, stating the concrete UI insight without keyword stuffing...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "Multimodal & AI Search Visibility Prompt Pack",
              desc: "Align surrounding text, image captions, and structured schema so visuals earn citations in multimodal search.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit the caption and surrounding paragraph for this chart so both human readers and multimodal AI search extract the core benchmark...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Image & On-Page SEO · 7 Min Read",
              title:
                "What to Do After Keyword Research: Optimizing Visuals for Speed & Rankings",
              summary:
                "How WebP/AVIF compression, descriptive filenames, and clean alt text boost both LCP and Google Images traffic.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Technical Audit · 8 Min Read",
              title:
                "How to Track Keyword Rankings & Spot Visual Gaps on Page 1",
              summary:
                "Compare your page's visual proof and media hygiene against top-ranking SERP competitors.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
            {
              category: "Media Toolkit · 6 Min Read",
              title:
                "Best Free Browser Image Extraction, Alt Text & Visual Tools in 2026",
              summary:
                "Compare zero-signup browser utilities for bulk image extraction, OG debugging, and infographic design.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="Webpage Image Extractor & Bulk .ZIP Downloader FAQs"
        faqs={faqs}
      />
    </main>
  );
}
