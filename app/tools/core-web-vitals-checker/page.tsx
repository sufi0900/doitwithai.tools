import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import CoreWebVitalsClient from "@/features/core-web-vitals/CoreWebVitalsClient";

const pageUrl = "https://doitwithai.tools/tools/core-web-vitals-checker";

export const metadata: Metadata = {
  title: "Free Core Web Vitals Checker | Field & Lab Data",
  description:
    "Check a page's real Core Web Vitals (LCP, INP, CLS) and Lighthouse scores for Performance, Accessibility, Best Practices, and SEO, pulled live from Google's PageSpeed Insights.",
  keywords: [
    "core web vitals checker",
    "pagespeed insights checker",
    "LCP checker",
    "INP checker",
    "CLS checker",
    "lighthouse score test",
    "mobile page speed test",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free Core Web Vitals Checker | Field & Lab Data",
    description:
      "Live Core Web Vitals (CrUX field data) and Lighthouse lab diagnostics pulled directly from Google's PageSpeed Insights.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Core Web Vitals Checker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Core Web Vitals Checker | Field & Lab Data",
    description:
      "Live Core Web Vitals and Lighthouse scores from Google's PageSpeed Insights.",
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
    question: "What are Google's official Core Web Vitals passing thresholds in 2026?",
    answer:
      "At the 75th percentile of real Chrome visits (CrUX), a page passes only when all three metrics are Good: Largest Contentful Paint (LCP) at 2.5 seconds or less, Interaction to Next Paint (INP) at 200 milliseconds or less, and Cumulative Layout Shift (CLS) at 0.1 or less.",
  },
  {
    question: "What is the difference between CrUX field data and Lighthouse lab data?",
    answer:
      "CrUX field data reflects real visitors over a rolling 28-day window and is what Google Search evaluates. Lighthouse lab data is a single simulated run—ideal for debugging fixes immediately before waiting 28 days for field data to update.",
  },
  {
    question: "Why does my page say no field data is available?",
    answer:
      "The Chrome User Experience Report (CrUX) only publishes URL-level field data once an indexable page reaches sufficient real Chrome traffic. New or low-traffic URLs show lab data only (or origin-level fallback), which is completely normal.",
  },
  {
    question: "Why are mobile and desktop Core Web Vitals scores so different?",
    answer:
      "Mobile Lighthouse runs simulate a mid-tier device with CPU and network throttling, while real mobile visitors also experience slower connections than desktop users. Google evaluates mobile and desktop CrUX passes separately—always prioritize mobile first.",
  },
  {
    question: "Do Core Web Vitals guarantee higher Google rankings?",
    answer:
      "No. Core Web Vitals are a confirmed page-experience signal, not a shortcut over content relevance. Passing all three metrics removes friction, lowers bounce rates, and protects conversion rates—especially on competitive mobile SERPs.",
  },
  {
    question: "Should I optimize one URL at a time or fix shared page templates?",
    answer:
      "Fix shared templates first. Google Search Console groups similar URLs together, so optimizing your shared blog post, product, or landing-page layout improves hundreds of URLs in one deployment.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools Core Web Vitals Checker",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Live check via Google PageSpeed Insights API",
        "Real-user CrUX field metrics (LCP, INP, CLS) when available",
        "Mobile and desktop Lighthouse reports in one run",
        "Performance, Accessibility, Best Practices, and SEO category scores",
        "Prioritized diagnostic opportunities and downloadable summary",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to audit and fix Core Web Vitals (LCP, INP, CLS) in three steps",
      description:
        "Run a live mobile and desktop PageSpeed Insights check, separate CrUX field data from Lighthouse lab data, and fix the lowest-rated metric first.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Enter a live public URL and run the PageSpeed check",
          text: "Paste the exact canonical URL you want to diagnose and run one check to pull both mobile and desktop reports.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Read CrUX field data first, then inspect Lighthouse lab diagnostics",
          text: "Check whether real-user LCP (<= 2.5s), INP (<= 200ms), and CLS (<= 0.1) pass at p75, then use lab diagnostics to pinpoint the root bottleneck.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Fix the worst failing template metric and re-verify",
          text: "Deploy template-level fixes for the failing metric, confirm immediate gains in lab mode, and monitor 28-day CrUX validation in Search Console.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "Core Web Vitals Checker", item: pageUrl },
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

export default function CoreWebVitalsCheckerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="core-web-vitals-checker"
        title="Core Web Vitals Checker for Field & Lab Performance"
        description="Run a live Google PageSpeed Insights check on any webpage to inspect real-user CrUX metrics (LCP, INP, CLS) alongside mobile and desktop Lighthouse diagnostics."
        categoryLabel="Technical SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <CoreWebVitalsClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="core-web-vitals-checker"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Core Web Vitals Thresholds",
          heading: "How Do Core Web Vitals Work & What Scores Pass in 2026?",
          body: "Google evaluates Core Web Vitals at the 75th percentile of real Chrome users (CrUX) over 28 days. A page passes only when all three metrics are Good: LCP ≤ 2.5s (loading), INP ≤ 200ms (responsiveness), and CLS ≤ 0.1 (visual stability). Use field data to know if you pass, and Lighthouse lab data to debug why.",
        }}
        workflow={{
          eyebrow: "3-Step Performance Audit Workflow",
          heading: "Diagnose Real-User Bottlenecks Without Chasing Vanity Scores",
          intro:
            "A 100 Lighthouse desktop score won't save a slow mobile template. Compare real-user CrUX field metrics alongside actionable lab diagnostics.",
          steps: [
            {
              num: "1",
              title: "Test Mobile & Desktop Together",
              body: "Enter any public URL to fetch live Google PageSpeed Insights data across both mobile and desktop viewports in one run.",
            },
            {
              num: "2",
              title: "Check Field Pass Status First",
              body: "Verify real-user CrUX ratings for LCP, INP, and CLS at the 75th percentile—remembering that 'Needs Improvement' still counts as a fail.",
            },
            {
              num: "3",
              title: "Fix the Worst Metric at Template Level",
              body: "Target the single failing metric across your shared layout template, confirm immediate lab improvements, and track 28-day CrUX recovery.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Field + Lab Clarity",
          heading: "Why Developers & SEOs Use This Core Web Vitals Checker",
          intro:
            "Separates real-user CrUX field reality from simulated Lighthouse diagnostics so engineering teams fix what actually moves metrics.",
          items: [
            {
              title: "Live CrUX Field + Lighthouse Lab Split",
              body: "Displays 28-day real Chrome user metrics (LCP, INP, CLS) above simulated lab runs so you never mistake a lab spike for a field failure.",
              accent: "blue",
            },
            {
              title: "One-Click Mobile vs. Desktop Toggle",
              body: "Prepares both mobile and desktop audits together so you can immediately spot mobile-only JavaScript or hero-image regressions.",
              accent: "emerald",
            },
            {
              title: "Prioritized Fix List & Report Export",
              body: "Surfaces Performance, Accessibility, Best Practices, and SEO category scores alongside exportable summaries for client or dev tickets.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Official 2026 Thresholds (p75)",
          heading: "Core Web Vitals Scoring Bands & Highest-Impact Fixes (2026)",
          intro:
            "All three metrics must land in the Good band at the 75th percentile of real visits to pass.",
          headers: [
            "Core Web Vital",
            "Good (Pass)",
            "Needs Improvement / Poor",
            "Highest-Impact Engineering Fix",
          ],
          rows: [
            [
              "LCP (Largest Contentful Paint)",
              "≤ 2.5 seconds",
              "2.5–4.0s / > 4.0s",
              "Preload hero image (fetchpriority='high'), serve AVIF/WebP, avoid lazy-loading above-the-fold hero, reduce TTFB",
            ],
            [
              "INP (Interaction to Next Paint)",
              "≤ 200 ms",
              "200–500ms / > 500ms",
              "Break up long JS tasks (scheduler.yield()), defer third-party trackers/chat widgets, trim DOM size",
            ],
            [
              "CLS (Cumulative Layout Shift)",
              "≤ 0.1",
              "0.1–0.25 / > 0.25",
              "Set explicit width/height or aspect-ratio on images/embeds, reserve ad slots, match fallback font size-adjust",
            ],
            [
              "TBT (Lab Proxy for INP)",
              "≤ 200 ms (Lab)",
              "200–600ms / > 600ms",
              "Debug main-thread JavaScript blocking locally when CrUX INP field data isn't yet available",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Page Experience Playbook",
          heading: "Core Web Vitals Best Practices vs. Performance Traps",
          practicesTitle: "Engineering Levers That Actually Pass CrUX",
          practices: [
            {
              title: "Never Lazy-Load Your Above-the-Fold LCP Hero Image",
              body: "LCP is an image on roughly three-quarters of mobile pages. Load the hero image eagerly with fetchpriority='high' and explicit dimensions.",
            },
            {
              title: "Audit Third-Party Scripts First When INP Fails",
              body: "Chat bubbles, heatmaps, A/B testing scripts, and tag managers are the #1 cause of long main-thread tasks blocking clicks and taps.",
            },
            {
              title: "Reserve Space for Every Late-Loading Element",
              body: "Give images, iframes, banners, and ad containers fixed aspect-ratios or min-heights, and overlay cookie banners instead of pushing content down.",
            },
            {
              title: "Optimize Shared Templates, Not One-Off URLs",
              body: "Search Console evaluates URL groups—fixing your article, product, or tool layout template lifts the whole group simultaneously.",
            },
          ],
          mistakesTitle: "Performance Mistakes to Avoid",
          mistakes: [
            "Obsessing over moving a Lighthouse lab score from 94 to 100 while ignoring a failing mobile CrUX INP or LCP metric.",
            "Applying loading='lazy' globally to every <img> tag, accidentally delaying the hero LCP image.",
            "Expecting CrUX field data to turn green the day after deploying a fix—CrUX rolls over 28 days of real traffic.",
            "Ignoring mobile throttling and only checking fast desktop fiber connections during QA.",
          ],
          sourceUrl: "https://support.google.com/webmasters/answer/9205520?hl=en",
          sourceLabel: "Google Search Console Help: Core Web Vitals Report",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Technical SEO & Performance Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Checker",
          heading: "Six Practical Core Web Vitals Audit Workflows",
          items: [
            {
              title: "Pre-Launch Template Speed QA",
              body: "Check staging or newly published landing-page templates on mobile and desktop before rolling out site-wide.",
            },
            {
              title: "Debugging Search Console CWV Warnings",
              body: "Paste a flagged example URL from Search Console to pinpoint which asset or script is breaking LCP, INP, or CLS.",
            },
            {
              title: "E-Commerce Product Page Conversion Audits",
              body: "Catch layout-shifting review widgets, oversized gallery images, and heavy checkout scripts hurting mobile buyers.",
            },
            {
              title: "WordPress & Page-Builder Bloat Checks",
              body: "Identify heavy third-party plugins and render-blocking CSS driving high Total Blocking Time and poor INP.",
            },
            {
              title: "Next.js & Headless Hydration Profiling",
              body: "Verify server-rendered hero HTML paints quickly while keeping client JavaScript hydration under 200ms INP.",
            },
            {
              title: "Agency Client Performance Snapshots",
              body: "Export clean mobile and desktop summaries to benchmark before-and-after optimization sprints.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Pair Speed Diagnostics With Full On-Page SEO Audits in Studio",
          description:
            "Open On-Page Studio to audit headings, canonicals, schema, and links alongside your performance checks—or craft cleaner, faster-loading pages in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit on-page HTML signals alongside mobile speed checks",
            "Spot bloated markup, missing alt tags, and heading issues",
            "Keep technical performance and content QA in one studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Core Web Vitals With 6 Related Free Technical Tools",
          intro:
            "Combine speed diagnostics with full HTML audits, crawl directives, redirect chain checks, and image optimization.",
          tools: [
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Run a complete 8-pillar HTML audit covering metadata, headings, schema, and content quality.",
            },
            {
              slug: "robots-txt-generator",
              label: "Robots.txt Generator",
              why: "Ensure CSS, JS, and hero images aren't accidentally blocked from Googlebot rendering.",
            },
            {
              slug: "sitemap-xml-generator",
              label: "Sitemap.xml Generator & Validator",
              why: "Keep your XML sitemap limited to fast, canonical HTTP 200 URLs with zero crawl waste.",
            },
            {
              slug: "redirect-rule-generator",
              label: "301 Redirect Rule Generator",
              why: "Flatten multi-hop redirect chains that add hundreds of milliseconds to mobile TTFB and LCP.",
            },
            {
              slug: "image-alt-text-generator",
              label: "Image Alt Text Generator",
              why: "Pair optimized AVIF/WebP hero images with clean, accessible alt attributes for Lighthouse Accessibility.",
            },
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Verify fast-loading pages also deliver clear crawl access, structured answers, and clean schema.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Technical Performance & On-Page QA",
          intro:
            "Use structured prompts to turn PageSpeed diagnostic reports into prioritized engineering tickets.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Technical Audit Prompts",
              desc: "Turn raw Lighthouse and CrUX metrics into prioritized developer fixes sorted by LCP, INP, and CLS impact.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Given these mobile PageSpeed findings (LCP 3.8s, INP 310ms, CLS 0.18), rank the top 5 Next.js / WordPress fixes by effort vs. impact...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Ensure fast server-rendered HTML exposes core answers immediately without client-side rendering delays.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit whether our key answer blocks and specs render in initial SSR HTML rather than late client-side JavaScript...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Template Architecture Prompts",
              desc: "Standardize lightweight, high-speed templates across all pillar hubs and spoke articles.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Design a clean, minimal-JS article template layout that keeps hero LCP under 2.0s and CLS at 0.00 on mobile...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Connect Page Speed to Organic Rankings & Conversions",
          intro:
            "Explore practical technical SEO guides covering performance diagnostics, Search Console reports, and rank tracking.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Fast, Clean Page Architecture",
              summary:
                "Build lightweight templates that pass mobile Core Web Vitals from day one.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Page Experience Reports",
              summary:
                "Correlate Search Console Core Web Vitals validation windows with mobile CTR and bounce rate trends.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Technical SEO Stack for Speed & Audits",
              summary:
                "Combine Core Web Vitals checks, redirect flattening, and on-page audits in one free workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Core Web Vitals Checker FAQ"
        faqs={faqs}
      />
    </>
  );
}
