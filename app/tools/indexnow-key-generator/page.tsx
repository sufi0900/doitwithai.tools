import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import IndexNowClient from "@/features/indexnow/IndexNowClient";

const pageUrl = "https://doitwithai.tools/tools/indexnow-key-generator";

export const metadata: Metadata = {
  title: "Free IndexNow Key Generator & URL Submitter",
  description:
    "Generate an IndexNow key, download the UTF-8 verification key file, verify live hosting on your domain, and submit new or updated URLs to participating search engines.",
  keywords: [
    "indexnow key generator",
    "indexnow submit urls",
    "indexnow key file",
    "bing indexnow tool",
    "yandex indexnow submitter",
    "instant url indexing tool",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free IndexNow Key Generator & URL Submitter",
    description:
      "Generate your IndexNow key, verify live key hosting, and notify Bing, Yandex, and participating search engines about changed URLs.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools IndexNow Key Generator and URL Submitter",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free IndexNow Key Generator & URL Submitter",
    description:
      "Generate an IndexNow key and submit changed URLs in minutes.",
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
    question: "Which search engines participate in IndexNow in 2026—and does Google?",
    answer:
      "Participating IndexNow endpoints include Microsoft Bing, Yandex, Naver, Seznam.cz, Yep, and Amazon—and submitting to one endpoint automatically shares the notification across all participating engines. Google does not participate in IndexNow; for Google, maintain a clean XML sitemap with accurate <lastmod> dates and use Google Search Console.",
  },
  {
    question: "What are the exact requirements for an IndexNow API key and key file?",
    answer:
      "An IndexNow key must be 8 to 128 hexadecimal/alphanumeric characters (a–z, A–Z, 0–9, and hyphens). Host a UTF-8 text file named <your-key>.txt at your domain root (https://yourdomain.com/<your-key>.txt) whose sole content is the exact key string.",
  },
  {
    question: "What do IndexNow HTTP 200, 202, 403, and 429 response codes mean?",
    answer:
      "200 OK means the URLs were accepted immediately; 202 Accepted means the engine received the URLs and is still validating your hosted key file; 403 Forbidden means the key file wasn't found or didn't match; 429 Too Many Requests means you hit rate limits—submit only genuinely changed URLs.",
  },
  {
    question: "Does submitting a URL via IndexNow guarantee indexing or higher rankings?",
    answer:
      "No. IndexNow is a push notification that tells participating engines a page was added, updated, or deleted so they can crawl it sooner. Each engine still decides independently whether to index and rank the URL.",
  },
  {
    question: "How many URLs can I submit per IndexNow request?",
    answer:
      "The IndexNow POST JSON protocol supports up to 10,000 same-host URLs per request. This browser tool batches up to 1,000 URLs per click for fast, reliable feedback and also outputs a copyable cURL command for automation.",
  },
  {
    question: "Is my IndexNow key or domain stored on your server?",
    answer:
      "No. The submission proxy forwards your request directly to IndexNow without storing keys or URLs. Your key is saved only locally in your own browser storage for convenience and can be cleared anytime.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools IndexNow Key Generator & URL Submitter",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Generate a cryptographic IndexNow API key in your browser",
        "Download the ready-to-upload UTF-8 <key>.txt verification file",
        "Verify live root key-file hosting before submitting URLs",
        "Validate and deduplicate same-host URLs automatically",
        "Submit changed URLs to IndexNow with plain-language HTTP status decoding",
        "Copy the equivalent cURL POST command for CI/CD automation",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to generate an IndexNow key and submit updated URLs in three steps",
      description:
        "Generate an IndexNow key, host the UTF-8 key file at your domain root, and push changed URLs to participating search engines.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Enter your host and generate a cryptographic IndexNow key",
          text: "Provide your exact domain host and generate an 8–128 character IndexNow key, then download the <key>.txt file.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Upload <key>.txt to your root directory and verify it live",
          text: "Publish the UTF-8 text file at https://yourdomain.com/<key>.txt and run the live key-file check to confirm it returns only the key.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Submit changed URLs and check the HTTP response status",
          text: "Paste newly published, updated, or deleted same-host URLs, submit to IndexNow, and verify a 200 OK or 202 Accepted response.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "IndexNow Key Generator & URL Submitter", item: pageUrl },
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

export default function IndexNowKeyGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="indexnow-key-generator"
        title="IndexNow Key Generator & Instant URL Submitter"
        description="Generate a cryptographic IndexNow API key, download the verification .txt file, verify live hosting on your domain, and submit updated URLs to participating search engines."
        categoryLabel="Technical SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <IndexNowClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="indexnow-key-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Instant Indexing Protocol",
          heading: "How Does IndexNow Work & Which Search Engines Use It in 2026?",
          body: "IndexNow lets you push instant URL add/update/delete notifications to participating engines—Bing (plus Microsoft Copilot grounding), Yandex, Naver, Seznam.cz, Yep, and Amazon—through a single HTTP request verified by a root /<key>.txt file. Google does not participate in IndexNow, so pair IndexNow with a clean XML sitemap.",
        }}
        workflow={{
          eyebrow: "3-Step IndexNow Setup Workflow",
          heading: "Generate, Verify & Push Changed URLs in Under Two Minutes",
          intro:
            "One verified key file works across every participating IndexNow engine—no separate API accounts required.",
          steps: [
            {
              num: "1",
              title: "Generate & Download Key File",
              body: "Enter your exact host domain, generate a valid random key, and download the ready-to-upload UTF-8 <key>.txt file.",
            },
            {
              num: "2",
              title: "Host at Root & Verify Live",
              body: "Upload <key>.txt to https://yourdomain.com/<key>.txt and click Check Key File to confirm the server returns the exact key.",
            },
            {
              num: "3",
              title: "Submit Changed URLs or Copy cURL",
              body: "Paste newly published, updated, or deleted URLs to push immediately—or copy the cURL POST command into your deploy script.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "End-to-End Verification & Push",
          heading: "Why Technical SEOs & Developers Use This IndexNow Workspace",
          intro:
            "Combines cryptographic key generation, live root-file verification, host validation, and plain-language HTTP status diagnostics in one screen.",
          items: [
            {
              title: "Live Key-File Hosting Pre-Check",
              body: "Verifies your root /<key>.txt file is reachable and returns exact UTF-8 text before you submit—eliminating 403 Forbidden errors.",
              accent: "blue",
            },
            {
              title: "Same-Host URL Validation & Deduplication",
              body: "Automatically cleans duplicate URLs and flags host mismatches (www vs. non-www) that trigger HTTP 422 rejections.",
              accent: "emerald",
            },
            {
              title: "Instant Push + Ready-to-Automate cURL",
              body: "Submit up to 1,000 URLs right from the browser or copy the exact JSON POST cURL snippet into GitHub Actions or CMS webhooks.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "IndexNow HTTP Status Reference",
          heading: "Understanding IndexNow Response Codes & Troubleshooting (2026)",
          intro:
            "Decode exactly what the IndexNow endpoint returns after every submission.",
          headers: [
            "HTTP Status",
            "Meaning",
            "Common Cause",
            "Recommended Fix",
          ],
          rows: [
            [
              "200 OK",
              "URLs received & key verified",
              "Valid host, verified /<key>.txt, properly formatted JSON payload",
              "Done—no further action needed; check Bing Webmaster Tools later",
            ],
            [
              "202 Accepted",
              "URLs queued; key validation pending",
              "First submission with a newly uploaded key file",
              "Normal on first run—verify /<key>.txt is publicly accessible",
            ],
            [
              "400 / 422 Error",
              "Bad request or URL host mismatch",
              "Malformed JSON, relative paths, or URLs from a different subdomain/host",
              "Ensure all submitted URLs exactly match your host (https:// + www consistency)",
            ],
            [
              "403 Forbidden",
              "Key invalid or unreachable",
              "/<key>.txt returns 404, contains extra whitespace/HTML, or is blocked by WAF",
              "Re-upload raw UTF-8 <key>.txt and allow IndexNow verification bots past WAF",
            ],
            [
              "429 Too Many Requests",
              "Rate limit exceeded",
              "Resubmitting unchanged URLs repeatedly or spamming high-frequency pings",
              "Honor Retry-After header and ping strictly when content actually changes",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Instant Indexing Playbook",
          heading: "IndexNow Best Practices vs. Rate-Limit Mistakes",
          practicesTitle: "How to Get Maximum Value From IndexNow",
          practices: [
            {
              title: "Ping Only When a Page Is Added, Updated, or Deleted",
              body: "IndexNow shines for real content changes—new articles, price updates, out-of-stock changes, or 404/410 deletions. Never loop through unchanged URLs daily.",
            },
            {
              title: "Keep One Stable Key File Across Deployments",
              body: "Store <key>.txt in your repo's /public folder (Next.js, Astro, Vite) so CI/CD deployments never accidentally wipe out verification.",
            },
            {
              title: "Pair IndexNow With XML Sitemaps for Full Engine Coverage",
              body: "IndexNow speeds up Bing (which also grounds Microsoft Copilot and several AI search tools), while sitemap.xml + accurate <lastmod> covers Googlebot.",
            },
            {
              title: "Submit Once to api.indexnow.org to Notify All Engines",
              body: "Participating engines share submissions automatically—you do not need to send duplicate POST requests to Bing, Yandex, and Seznam separately.",
            },
          ],
          mistakesTitle: "IndexNow Mistakes to Avoid",
          mistakes: [
            "Submitting the entire sitemap on every deploy instead of only changed URLs—risking HTTP 429 rate limits and ignored pings.",
            "Expecting IndexNow to notify Googlebot (Google does not participate in IndexNow).",
            "Mixing www and non-www or HTTP and HTTPS hosts between the keyLocation and urlList array.",
            "Submitting noindex, 301-redirected, or staging URLs that waste crawl attention.",
          ],
          sourceUrl: "https://www.indexnow.org/faq",
          sourceLabel: "Official IndexNow.org Protocol FAQ",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Technical SEO & Indexing Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This IndexNow Tool",
          heading: "Six Practical Instant-Indexing Workflows",
          items: [
            {
              title: "News, Deals & Time-Sensitive Publishers",
              body: "Notify Bing and participating engines within seconds of breaking updates instead of waiting for scheduled crawls.",
            },
            {
              title: "E-Commerce Price & Inventory Changes",
              body: "Push updated product URLs immediately when prices drop, items restock, or discontinued SKUs return 410.",
            },
            {
              title: "Next.js & Cloudflare Pages CI/CD Deploys",
              body: "Commit <key>.txt to /public and paste the generated cURL POST command into your post-deploy hook.",
            },
            {
              title: "Bing & Microsoft Copilot Visibility",
              body: "Accelerate Bing index freshness, which directly feeds Bing Search and Copilot grounded answers.",
            },
            {
              title: "Post-Migration URL Refresh Batches",
              body: "Notify participating engines about newly launched destination URLs right after deploying 301 redirects.",
            },
            {
              title: "Debugging Failed CMS Plugin Pings",
              body: "Test your live root key file and submit a test batch directly to isolate 403 or 422 errors.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Polish New & Updated Pages Before Pushing IndexNow Pings",
          description:
            "Open On-Page Studio to confirm fresh URLs have clean canonicals, headings, and JSON-LD before notifying search engines—or draft updates in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Verify canonicals and HTTP 200 health before pinging IndexNow",
            "Ensure refreshed content delivers real value worth recrawling",
            "Keep publishing and technical indexing aligned in one studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair IndexNow With 6 Related Free Technical Indexing Tools",
          intro:
            "Cover Google, Bing, and AI crawlers together with clean sitemaps, robots.txt governance, redirects, and speed checks.",
          tools: [
            {
              slug: "sitemap-xml-generator",
              label: "Sitemap.xml Generator & Validator",
              why: "Cover Googlebot alongside IndexNow with a clean, canonical XML sitemap and accurate <lastmod> dates.",
            },
            {
              slug: "robots-txt-generator",
              label: "Robots.txt Generator",
              why: "Confirm Bingbot, Googlebot, and desired AI search bots can crawl the URLs you push via IndexNow.",
            },
            {
              slug: "redirect-rule-generator",
              label: "301 Redirect Rule Generator",
              why: "Deploy flat single-hop redirects before pinging updated destination URLs to IndexNow.",
            },
            {
              slug: "llms-txt-generator",
              label: "llms.txt Generator",
              why: "Publish a curated /llms.txt Markdown index for developer docs and AI coding tools alongside IndexNow.",
            },
            {
              slug: "core-web-vitals-checker",
              label: "Core Web Vitals Checker",
              why: "Verify newly launched pages pass mobile LCP, INP, and CLS thresholds before indexing.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Run a full 8-pillar pre-publish HTML audit before notifying search engines of a new page.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Launch Automation & Indexing QA",
          intro:
            "Use structured prompts to automate change-only IndexNow pings and verify pre-launch indexing readiness.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Launch QA Prompts",
              desc: "Build a pre-publish checklist ensuring every URL you submit via IndexNow is canonical and index-worthy.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Create a pre-IndexNow QA checklist verifying HTTP 200 status, self-canonical, clean title/H1, and accurate lastmod for new pages...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Align Bing/Copilot freshness via IndexNow with clear, quotable answer capsules on your key pages.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit these 5 newly updated pages to confirm their opening 60 words state the latest 2026 specs before submitting to IndexNow...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Content Refresh Prompts",
              desc: "Plan meaningful content refreshes worth pinging to search engines rather than superficial date tweaks.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "List the substantive updates (new data, steps, comparisons) to add to this older guide before updating lastmod and pinging IndexNow...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Speed Up Discovery Across Bing, Google & AI Search",
          intro:
            "Explore practical technical guides on crawl efficiency, sitemap hygiene, and rank tracking.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Fast Indexing Workflows",
              summary:
                "Pair clean internal links, XML sitemaps, and IndexNow pings every time a new cluster goes live.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Multi-Engine Indexing",
              summary:
                "Track indexation speed and organic click growth across both Google Search Console and Bing Webmaster Tools.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Technical SEO Stack for Instant Publishing",
              summary:
                "Combine IndexNow, XML sitemaps, robots.txt, and on-page audits in one zero-login toolkit.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="IndexNow Key Generator & URL Submitter FAQ"
        faqs={faqs}
      />
    </>
  );
}
