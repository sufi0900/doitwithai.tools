import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import RobotsClient from "@/features/robots-generator/RobotsClient";

const pageUrl = "https://doitwithai.tools/tools/robots-txt-generator";

export const metadata: Metadata = {
  title: "Free Robots.txt Generator & AI Crawler Checker",
  description:
    "Build and validate robots.txt rules, fetch your live domain's file, manage Googlebot alongside AI training and search crawlers, and download clean rules.",
  keywords: [
    "robots.txt generator",
    "robots.txt validator",
    "AI crawler blocker",
    "GPTBot",
    "OAI-SearchBot",
    "ClaudeBot",
    "PerplexityBot",
    "Google-Extended",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free Robots.txt Generator & AI Crawler Checker",
    description:
      "Build or validate robots.txt and see which AI training, search, and user-fetch crawlers are allowed or blocked, with a live checklist.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Robots.txt Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Robots.txt Generator & AI Crawler Checker",
    description:
      "Build or validate robots.txt with a live AI-crawler access matrix.",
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
    question: "Why does the AI crawler matrix separate training, search, and user-fetch bots?",
    answer:
      "Major AI vendors operate separate user-agents for model training (GPTBot, ClaudeBot, CCBot), live cited search answers (OAI-SearchBot, Claude-SearchBot, PerplexityBot), and user-triggered page fetches (ChatGPT-User, Claude-User, Perplexity-User). Separating them lets you block model training without losing AI search citations.",
  },
  {
    question: "Does blocking Google-Extended remove my site from Google AI Overviews?",
    answer:
      "No. Google-Extended is a control token (not a separate crawler) governing Gemini model training and grounding. As of August 31, 2026, opting out of Google Search AI Overviews and AI Mode is managed through a dedicated Google Search Console setting—not robots.txt.",
  },
  {
    question: "Do all user-triggered AI fetchers obey robots.txt?",
    answer:
      "Not all of them. While Anthropic documents that Claude-User honors robots.txt, OpenAI, Perplexity, and Meta note that user-initiated fetchers may bypass robots.txt because a human explicitly asked for the URL. Enforce strict access controls at the server or edge firewall level.",
  },
  {
    question: 'What does "Disallow:" with nothing after it mean?',
    answer:
      "An empty Disallow: directive means allow everything—the exact opposite of Disallow: / (block everything). It is one of the most frequent hand-written robots.txt mistakes, which is why the live validator flags it automatically.",
  },
  {
    question: "Is robots.txt a security or noindex mechanism?",
    answer:
      "No. Robots.txt only instructs well-behaved crawlers not to fetch a path; URLs blocked in robots.txt can still be indexed as URL-only results if linked externally, and anyone can read your robots.txt file directly. Use authentication or HTTP X-Robots-Tag / meta noindex for true privacy or de-indexing.",
  },
  {
    question: "Can I fetch and edit my existing live robots.txt before downloading?",
    answer:
      "Yes. Switch to the live check mode to fetch your current domain's robots.txt, toggle individual AI bots in one click, edit raw rules directly if needed, and download the validated robots.txt file for your root directory.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools Robots.txt Generator & AI Crawler Checker",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Visual robots.txt rule builder with one-click SEO and AI presets",
        "Fetch and validate an existing live domain's robots.txt",
        "AI crawler access matrix separating training, search, and user-fetch bots",
        "Real-time syntax and directive validation checklist",
        "One-click raw editor, copy, and robots.txt file download",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to generate and validate a robots.txt file for Googlebot and AI crawlers",
      description:
        "Choose an SEO or AI-crawler preset, review live rule checks, and deploy your robots.txt to your domain root.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Pick a preset or fetch your existing robots.txt",
          text: "Start from Standard SEO, Block AI Training / Allow AI Search, or import your live domain's current robots.txt file.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Configure paths, Sitemap URL, and AI crawler groups",
          text: "Set Disallow/Allow paths for admin or API routes, add your absolute HTTPS Sitemap: URL, and toggle AI training vs. search crawlers.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Verify the validation checklist and deploy to /robots.txt",
          text: "Confirm zero syntax errors, download robots.txt, upload it to your site root, and verify in Google Search Console.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "Robots.txt Generator", item: pageUrl },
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

export default function RobotsTxtGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="robots-txt-generator"
        title="Robots.txt Generator & AI Crawler Access Matrix"
        description="Build a clean robots.txt file from scratch or fetch your live domain's rules. Control Googlebot alongside named AI training, search, and user-fetch bots in one click."
        categoryLabel="Technical SEO & GEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <RobotsClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="robots-txt-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Search & AI Crawler Governance",
          heading: "How Should You Configure Robots.txt for Google & AI Bots in 2026?",
          body: "In 2026, a smart robots.txt separates AI model-training bots (GPTBot, ClaudeBot, CCBot, Google-Extended) from live AI search crawlers (OAI-SearchBot, Claude-SearchBot, PerplexityBot). Blocking training bots protects bandwidth with zero referral-traffic loss, while keeping search crawlers open preserves cited traffic—and always reference your absolute HTTPS Sitemap URL.",
        }}
        workflow={{
          eyebrow: "3-Step Robots.txt Workflow",
          heading: "Build, Audit & Deploy Spec-Compliant Crawler Rules in Minutes",
          intro:
            "Avoid accidental full-site de-indexing or blanket AI blocks that wipe out referral traffic. Test every user-agent group before uploading.",
          steps: [
            {
              num: "1",
              title: "Choose a Preset or Import Live File",
              body: "Start with Standard SEO or Block AI Training + Allow AI Search—or fetch your live domain's robots.txt to audit existing rules.",
            },
            {
              num: "2",
              title: "Tune Paths & AI Crawler Matrix",
              body: "Block noisy admin, staging, or parameterized paths, toggle training vs. search bots individually, and add your full HTTPS Sitemap URL.",
            },
            {
              num: "3",
              title: "Validate Checklist & Upload to Root",
              body: "Check for empty Disallow lines or conflicting rules, download robots.txt, and deploy it at https://yourdomain.com/robots.txt.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Granular 2026 Bot Controls",
          heading: "Why Technical SEOs & Publishers Use This Robots.txt Builder",
          intro:
            "Generic generators only know User-agent: *. This workspace models the real 3-tier AI crawler ecosystem active in late 2026.",
          items: [
            {
              title: "3-Tier AI Crawler Access Matrix",
              body: "Separates training bots (GPTBot, ClaudeBot), live search crawlers (OAI-SearchBot, PerplexityBot), and user-triggered fetchers so you never make blind blanket blocks.",
              accent: "blue",
            },
            {
              title: "Live Domain Import & Syntax Linter",
              body: "Pull your current production robots.txt to inspect active directives and catch common traps like empty Disallow: lines or relative Sitemap URLs.",
              accent: "emerald",
            },
            {
              title: "Instant Raw Editing & Clean Export",
              body: "Switch between visual group controls and direct raw editing with live validation, then copy or download a production-ready robots.txt.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 AI & Search Bot Matrix",
          heading: "Major Search & AI Crawler Roles and Robots.txt Impact (Late 2026)",
          intro:
            "Know exactly what each user-agent does before writing a Disallow: / rule.",
          headers: [
            "Crawler / Control Token",
            "Operator & Role",
            "Respects Robots.txt?",
            "Impact of Blocking",
          ],
          rows: [
            [
              "Googlebot / Bingbot",
              "Google & Microsoft — Core Search Indexing",
              "Yes (RFC 9309)",
              "Removes crawling for organic Search & Copilot grounding—keep allowed",
            ],
            [
              "GPTBot / ClaudeBot / CCBot",
              "OpenAI, Anthropic, Common Crawl — Model Training",
              "Yes",
              "Prevents model training ingestion; zero loss of search referral traffic",
            ],
            [
              "Google-Extended",
              "Google — Control token for Gemini training & grounding",
              "Yes (token, not a separate bot)",
              "Opts out of Gemini training; does NOT control Search AI Overviews (Search Console handles AIO)",
            ],
            [
              "OAI-SearchBot / Claude-SearchBot / PerplexityBot",
              "OpenAI, Anthropic, Perplexity — Live AI Search",
              "Yes",
              "Removes your pages from live cited answers and AI referral traffic",
            ],
            [
              "ChatGPT-User / Perplexity-User / Claude-User",
              "User-Triggered Live Page Fetchers",
              "Mixed (Claude-User yes; OpenAI/Perplexity may bypass)",
              "Use server/edge rules or auth if strict private-content blocking is required",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Crawl Governance Playbook",
          heading: "Robots.txt Best Practices vs. High-Risk Crawl Mistakes",
          practicesTitle: "How to Keep Crawl Directives Safe & Effective",
          practices: [
            {
              title: "Separate Training Blocks From AI Search Visibility",
              body: "If you want cited AI traffic without donating training data, disallow GPTBot, ClaudeBot, and CCBot while explicitly allowing OAI-SearchBot, Claude-SearchBot, and PerplexityBot.",
            },
            {
              title: "Include Absolute HTTPS Sitemap Declarations",
              body: "Always add Sitemap: https://yourdomain.com/sitemap.xml at the bottom of robots.txt so every crawler discovers your canonical URLs immediately.",
            },
            {
              title: "Never Block CSS, JS, or Image Assets Needed for Rendering",
              body: "Googlebot renders pages like a modern browser—blocking /static/ or /_next/static/ can break layout rendering and mobile usability signals.",
            },
            {
              title: "Use Noindex (Not Robots.txt) to Remove Pages From Google",
              body: "If a page is already indexed, Googlebot must be allowed to crawl it to see a meta robots noindex or X-Robots-Tag header.",
            },
          ],
          mistakesTitle: "Costly Robots.txt Mistakes to Avoid",
          mistakes: [
            "Deploying a staging Disallow: / rule to production and silently de-indexing your entire website.",
            "Blocking a URL in robots.txt while expecting a meta noindex tag on that same page to remove it from search results.",
            "Relying on robots.txt to hide private customer data, API secrets, or admin panels instead of real authentication.",
            "Assuming Crawl-delay works for Googlebot (Google ignores Crawl-delay; use Search Console or HTTP 429/503 if server load spikes).",
          ],
          sourceUrl: "https://developers.google.com/search/docs/crawling-indexing/robots/intro",
          sourceLabel: "Google Search Central: Introduction to robots.txt",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Technical SEO & AI Crawler Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Generator",
          heading: "Six Practical Robots.txt & AI Bot Control Workflows",
          items: [
            {
              title: "Publishers Balancing AI Traffic vs. Model Training",
              body: "Block GPTBot, ClaudeBot, and CCBot to cut scraping load while keeping OAI-SearchBot and PerplexityBot open for cited referrals.",
            },
            {
              title: "E-Commerce Faceted Filter Crawl Control",
              body: "Prevent Googlebot from wasting crawl budget on infinite sort, filter, cart, and internal search parameter URLs.",
            },
            {
              title: "Next.js, Vercel & Cloudflare Site Launches",
              body: "Verify production robots.txt rules allow /_next/static/ assets while keeping /api/ and internal previews cleanly excluded.",
            },
            {
              title: "SaaS Docs & Help Center Visibility",
              body: "Keep public documentation crawlable for Google and AI answer engines while blocking authenticated app routes.",
            },
            {
              title: "Post-Migration Live Robots Audits",
              body: "Fetch a freshly launched domain's robots.txt immediately after deployment to ensure no staging Disallow: / rule leaked live.",
            },
            {
              title: "Agency Technical SEO Onboarding",
              body: "Audit a new client's existing robots.txt against the 2026 AI crawler matrix and hand over a clean, documented replacement.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Audit Crawlability Alongside On-Page & AI Citation Signals in Studio",
          description:
            "Open On-Page Studio to inspect canonicals, meta robots tags, headings, and structured data across live pages—or plan indexable content in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Check meta robots and canonicals alongside robots.txt rules",
            "Ensure priority pages stay crawlable and indexable",
            "Keep technical and editorial SEO connected in one studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Robots.txt Setup With 6 Related Free Technical Tools",
          intro:
            "Complete your crawl and indexing stack with XML sitemaps, llms.txt discovery files, redirect rules, and AI citation audits.",
          tools: [
            {
              slug: "llms-txt-generator",
              label: "LLMs.txt Generator",
              why: "Create a curated /llms.txt index guiding AI assistants directly to your highest-value docs and pages.",
            },
            {
              slug: "sitemap-xml-generator",
              label: "Sitemap.xml Generator & Validator",
              why: "Build a clean XML sitemap and copy the exact Sitemap: line to paste into your robots.txt file.",
            },
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Audit crawler directives, snippet controls, authorship signals, and schema alignment for AI search.",
            },
            {
              slug: "redirect-rule-generator",
              label: "301 Redirect Rule Generator",
              why: "Generate clean Next.js, Apache, Nginx, and Cloudflare redirects so crawlers never hit dead chains.",
            },
            {
              slug: "indexnow-key-generator",
              label: "IndexNow Key Generator",
              why: "Notify Bing and Yandex immediately when new or updated canonical URLs go live.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Check meta robots tags, canonical URLs, headings, and structured data across any live webpage.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Technical Crawl Strategy & AI Visibility",
          intro:
            "Use structured prompts to document crawl-budget rules, AI bot governance policies, and pre-launch technical checklists.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Design a clear policy balancing AI model-training opt-outs with maximum visibility in cited AI answers.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Draft an AI crawler governance policy for a [SaaS / Publisher / E-commerce] site separating training bots from live AI search bots...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Technical Launch Prompts",
              desc: "Generate pre-launch QA checklists covering robots.txt, meta robots, canonicals, and sitemaps.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Create a 10-point pre-launch crawlability checklist for a Next.js site covering robots.txt, sitemap.xml, and noindex tags...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Site Architecture Prompts",
              desc: "Keep your URL folder hierarchy clean so robots.txt Allow/Disallow rules stay simple and maintainable.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Organize these public content hubs and private utility routes into clean URL prefixes that simplify robots.txt management...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Crawl Governance & AI Search Indexing",
          intro:
            "Explore practical guides on technical SEO hygiene, crawl budget management, and ranking diagnostics.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Technical Crawl Foundations",
              summary:
                "Ensure Googlebot and AI search crawlers can cleanly reach every new content cluster you publish.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Crawl Indexing Health",
              summary:
                "Spot accidental robots.txt blocks and indexing drops in Search Console before traffic slides.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Technical SEO Stack for Site Launches",
              summary:
                "Combine robots.txt, sitemap.xml, redirects, and IndexNow setup in one browser-based workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Robots.txt Generator & AI Crawler FAQ"
        faqs={faqs}
      />
    </>
  );
}
