import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import SlugGeneratorClient from "@/features/slug-generator/components/SlugGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/slug-generator";
const ogUrl = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI SEO Slug Generator That Understands Your Page",
  category: "Free AI SEO Tool",
  ctaText: "Generate a Smarter Slug",
  features: "Context Analysis,Short URLs,Quality Checks",
}).toString()}`;

export const metadata: Metadata = {
  title: "AI SEO Slug Generator for Short, Context-Aware URLs",
  description:
    "Describe your page and generate short SEO-friendly URL slugs based on topic, keyword, intent, and permanence—not mechanical text conversion.",
  keywords: [
    "SEO slug generator",
    "URL slug generator",
    "AI slug generator",
    "SEO friendly URL generator",
    "short URL slug generator",
    "permalink generator",
  ],
  authors: [{ name: "Sufian Mustafa", url: "https://sufianmustafa.com" }],
  creator: "Sufian Mustafa",
  publisher: "Do It With AI Tools",
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    siteName: "Do It With AI Tools",
    title: "AI SEO Slug Generator: Understand First, Shorten Second",
    description:
      "Turn a page brief into concise, keyword-aware, intent-aligned URL slug recommendations with visible reasoning and quality checks.",
    images: [
      {
        url: ogUrl,
        width: 1200,
        height: 630,
        alt: "AI SEO Slug Generator by Do It With AI Tools",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI SEO Slug Generator for Context-Aware URLs",
    description:
      "Generate short URL slugs from page meaning—not by inserting hyphens into your sentence.",
    images: [ogUrl],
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
  other: {
    "ai-content-declaration": "human-created, ai-assisted",
  },
};

const faqs = [
  {
    question: "How is this different from a normal mechanical slug generator?",
    answer:
      "A basic slugifier just replaces spaces with hyphens in whatever sentence you paste. This tool reads your page brief, extracts the durable core topic and search intent, strips dates and filler stop-words, and recommends concise slug options with visible quality checks.",
  },
  {
    question: "Do I need to provide a primary keyword?",
    answer:
      "No. Your page context or working title is the only required field. Add a primary keyword when you have completed keyword research and want its essential terms preserved and checked explicitly.",
  },
  {
    question: "Should every URL slug contain three to five words?",
    answer:
      "Three to five meaningful words is a practical clarity target—not a strict Google rule. A two-word slug can be even stronger when it is unmistakably clear, while specialized documentation or comparison pages may occasionally need more context.",
  },
  {
    question: "Why does Google recommend hyphens instead of underscores in URLs?",
    answer:
      "Google Search Central explicitly recommends hyphens (-) rather than underscores (_) as word separators. Google reads keyword-research as two separate words, whereas underscores are historically treated as word joiners.",
  },
  {
    question: "Should I change the slug of an existing published page?",
    answer:
      "Only with a strong reason and a complete migration plan. Treat indexed URLs as effectively permanent—if you must change a live slug, implement a 301 permanent redirect from the old URL and update internal links, canonicals, and your XML sitemap.",
  },
  {
    question: "Can an SEO-friendly slug guarantee rankings or AI citations?",
    answer:
      "No. Google has noted that words in a URL act as a very lightweight signal. A clean, durable slug improves click trust, shareability, crawl organization, and long-term URL stability—working alongside strong content and technical SEO.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools SEO Slug Generator",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Generate short, context-aware SEO URL slugs from a page brief or long article title",
        "Strip filler stop-words, volatile years, and listicle numbers for evergreen URL permanence",
        "Enforce lowercase ASCII and hyphenated word boundaries aligned with Google URL guidelines",
        "Inspect visible reasoning, keyword preservation, and redirect-safety reminders before publishing",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to generate a clean, durable SEO URL slug in three steps",
      description:
        "Turn a long article title or page brief into a short, lowercase, hyphenated URL slug built for long-term permanence.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Describe your page or paste your working title",
          text: "Enter the page context and optional primary keyword so the generator understands the durable topic and intent rather than mechanically hyphenating every word.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Compare concise, evergreen slug recommendations",
          text: "Review 3–5 word lowercase, hyphenated candidates stripped of dates, counts, and unnecessary stop-words alongside visible quality checks.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Lock the slug before publishing (or set a 301 redirect)",
          text: "Copy your chosen slug into your CMS before initial publication—or pair any live URL change with a permanent 301 redirect and updated sitemap.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "SEO Slug Generator", item: pageUrl },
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

export default function SlugUrlGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="slug-generator"
        title="AI SEO Slug Generator for Clean, Durable URLs"
        description="Transform long article titles or page briefs into concise, hyphenated, lowercase URL slugs stripped of stop-words and date clutter—with redirect safety checks."
        categoryLabel="On-Page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <SlugGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="slug-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 URL Structure & Permanence",
          heading: "What Makes a Great SEO-Friendly URL Slug?",
          body: "An SEO-friendly URL slug is short (ideally 3–5 descriptive words), strictly lowercase, separated by hyphens rather than underscores, and stripped of volatile years, list counts, and filler stop-words. Clean slugs make your topic immediately readable in SERPs, social shares, and AI citations—and stay permanent when you refresh the article later.",
        }}
        workflow={{
          eyebrow: "3-Step Permalink Workflow",
          heading: "Understand the Page First, Shorten the URL Second",
          intro:
            "Stop letting your CMS auto-generate 14-word permalinks with baked-in dates. Lock a clean, evergreen slug before you hit publish.",
          steps: [
            {
              num: "1",
              title: "Enter Page Brief or Title",
              body: "Paste your working headline or describe what the page helps readers do, plus an optional primary keyword if you want specific terms preserved.",
            },
            {
              num: "2",
              title: "Compare Context-Aware Options",
              body: "Review concise, hyphenated, lowercase candidates with visible explanations showing why filler words, years, or redundant modifiers were cut.",
            },
            {
              num: "3",
              title: "Lock Permanently or Plan 301s",
              body: "Copy the winning slug into your CMS before initial launch—or if updating an indexed URL, pair it with a 301 redirect and canonical check.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Smarter Than Mechanical Slugifiers",
          heading: "Why SEOs Use a Context-Aware Slug Generator",
          intro:
            "Turning '17 Best Free Ways to Optimize Your Blog Post URLs in 2026' into a 12-word string creates brittle links. Meaning-first compression fixes that.",
          items: [
            {
              title: "Evergreen Permanence Compression",
              body: "Removes brittle years ('2026') and list counts ('17-ways') so you can update titles and content every year without breaking backlinks.",
              accent: "blue",
            },
            {
              title: "Google URL Spec Compliance",
              body: "Strictly applies lowercase ASCII characters and hyphen (-) word boundaries—preventing case-sensitive duplicate URLs and underscore parsing issues.",
              accent: "emerald",
            },
            {
              title: "Visible Reasoning & Redirect Hygiene",
              body: "Explains trade-offs across multiple slug lengths and reminds you when an existing indexed page requires a 301 redirect plan.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "URL Hygiene Matrix",
          heading: "Brittle Auto-Generated Slugs vs. Clean 2026 SEO Slugs",
          intro:
            "See how stripping noise turns clunky CMS defaults into durable, clickable permalinks.",
          headers: [
            "Page Type / Working Title",
            "Brittle CMS Auto-Slug",
            "Clean Evergreen Slug",
            "Why It Wins",
          ],
          rows: [
            [
              "Listicle: '15 Best Email Marketing Tools for Small Teams in 2026'",
              "/15-best-email-marketing-tools-for-small-teams-in-2026",
              "/email-marketing-tools-small-teams",
              "Survives future updates when you expand to 20 tools in 2027",
            ],
            [
              "How-To: 'How to Fix Slow Core Web Vitals on WordPress Fast'",
              "/how-to-fix-slow-core-web-vitals-on-wordpress-fast",
              "/fix-wordpress-core-web-vitals",
              "4 crisp descriptive words; zero filler or truncation in SERPs",
            ],
            [
              "Product Comparison: 'Notion vs Obsidian: Which Should You Choose?'",
              "/notion_vs_obsidian_which_should_you_choose",
              "/notion-vs-obsidian",
              "Uses hyphens (not underscores) and mirrors exact commercial query",
            ],
            [
              "Dynamic App Page: 'index.php?cat=4&item=9821'",
              "/index.php?cat=4&item=9821",
              "/seo-audit-checklist",
              "Human-readable topic cue for users, crawlers, and AI agents",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Permalink Playbook",
          heading: "URL Slug Best Practices vs. Ranking-Loss Mistakes",
          practicesTitle: "Rules Worth Following on Every New Page",
          practices: [
            {
              title: "Always Use Lowercase Letters & Hyphens (-)",
              body: "URLs are case-sensitive under HTTP standards (/Guide and /guide can index as two separate URLs), and Google recommends hyphens over underscores to separate words.",
            },
            {
              title: "Strip Years, Numbers & Stop-Words for Permanence",
              body: "Keep dates and counts in your H1 and title tag—not your URL slug—so refreshing an article next year never forces a URL migration.",
            },
            {
              title: "Keep It Short, Clear & Folder-Aware",
              body: "Avoid repeating the parent folder inside the slug (prefer /blog/url-slug-guide over /blog/blog-url-slug-guide) to keep full paths clean and scannable.",
            },
            {
              title: "Treat Indexed Slugs as Effectively Permanent",
              body: "Google's John Mueller notes URLs act primarily as identifiers. Don't rename an already-ranking URL purely for minor cosmetic tweaks.",
            },
          ],
          mistakesTitle: "Costly URL Slug Mistakes to Avoid",
          mistakes: [
            "Changing a live, indexed URL slug without setting a 301 redirect—instantly discarding accumulated backlinks and ranking signals.",
            "Using underscores (_), spaces (%20), uppercase letters, or special symbols that break cleanly shared links.",
            "Stuffing multiple keywords into a repetitive 12-word slug (/seo-slug-generator-free-seo-url-slug-tool).",
            "Leaving CMS default slugs like /untitled-post-2 or /?p=1482 live on production pages.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/crawling-indexing/url-structure",
          sourceLabel: "Google Search Central: URL Structure Best Practices",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore On-Page & Technical SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Slug Generator",
          heading: "Six Practical Permalink & URL Planning Workflows",
          items: [
            {
              title: "Pre-Publish Blog & Editorial QA",
              body: "Convert long, curiosity-driven H1 headlines into clean 3–5 word evergreen slugs before publishing in WordPress, Ghost, or Sanity.",
            },
            {
              title: "E-Commerce Product & Category Launches",
              body: "Standardize concise, readable product and collection slugs without SKU clutter or duplicate folder words.",
            },
            {
              title: "SaaS Feature & Comparison Landing Pages",
              body: "Craft crisp commercial permalinks (/brand-vs-competitor, /feature-name) that look trustworthy in ads and search snippets.",
            },
            {
              title: "Site Migrations & URL Cleanup Audits",
              body: "Design clean target URLs when migrating off legacy numeric IDs, paired with a mapped 301 redirect sheet.",
            },
            {
              title: "Content Calendar & Cluster Architecture",
              body: "Lock consistent, non-overlapping slugs across hub-and-spoke briefs so two articles never collide on the same path.",
            },
            {
              title: "Docs & Knowledge Base Hierarchies",
              body: "Keep technical documentation URLs short, predictable, and easy for developers and AI agents to reference.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & Keyword Studio",
          headline: "Align Slugs, Titles, Descriptions & Intent in One Studio",
          description:
            "Open On-Page Studio to audit your live URL structure alongside titles, headings, and canonicals—or map clean cluster URLs in Keyword Studio.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Audit URL cleanliness, canonicals, and metadata together",
            "Keep hub-and-spoke slugs organized across keyword clusters",
            "Catch structural issues before they hit production",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Snippet & URL Setup With 6 Related Free Tools",
          intro:
            "Pair clean slugs with safe 301 redirects, pixel-checked titles and descriptions, and full on-page audits.",
          tools: [
            {
              slug: "redirect-rule-generator",
              label: "Redirect Rule Generator",
              why: "Generate exact 301 redirect rules for Apache, Nginx, Cloudflare, or Next.js whenever you must change a live URL.",
            },
            {
              slug: "meta-title-generator",
              label: "Meta Title Generator",
              why: "Write click-worthy 50–60 character title tags that pair naturally with your clean evergreen slug.",
            },
            {
              slug: "meta-description-generator",
              label: "Meta Description Generator",
              why: "Craft concise 140–155 character SERP descriptions to maximize clicks alongside your readable URL.",
            },
            {
              slug: "h1-heading-generator",
              label: "AI H1 Heading Generator",
              why: "Keep your on-page H1 expressive and date-fresh while your URL slug stays short and permanent.",
            },
            {
              slug: "serp-rich-result-preview-generator",
              label: "SERP & Rich Result Preview",
              why: "Preview how your title, URL breadcrumb slug, and meta description render on desktop and mobile Google results.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Verify canonical alignment, heading structure, and full technical health after publishing your URL.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Clean Site Architecture & On-Page Metadata",
          intro:
            "Copy proven prompts to batch-design consistent URL structures, titles, and meta descriptions across new content hubs.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Generate coordinated URL slugs, title tags, H1s, and meta descriptions for entire article batches in one pass.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "For each of these 10 article titles, output a 3–5 word evergreen lowercase hyphenated URL slug (no years or numbers) plus a 55-char title tag...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & URL Taxonomy Prompts",
              desc: "Plan flat, predictable folder and slug hierarchies across pillar pages and spoke articles.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Design a clean, non-redundant URL taxonomy (/hub/spoke-slug) for these 15 cluster articles with zero overlapping words...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "SEARCH INTENT",
              title: "ChatGPT Prompts for Search Intent Mapping",
              desc: "Ensure every landing page slug reflects the exact commercial or informational intent of its target query.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Check whether these 8 planned URL slugs clearly signal each page's search intent (guide vs. template vs. comparison)...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Intent Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build Clean, Durable Site Architecture From Day One",
          intro:
            "Learn how readable URLs, metadata alignment, and rank tracking work together over the lifetime of a page.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Locking Clean URL Slugs",
              summary:
                "Map target keywords to permanent, non-cannibalizing URL slugs before writers start drafting.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings After URL Migrations",
              summary:
                "Verify 301 redirects, canonical indexing, and ranking stability whenever you clean up legacy URLs.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Tools for On-Page & Technical Hygiene",
              summary:
                "Pair slug generation with SERP previews, redirect rules, and full on-page audits in one free stack.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="AI SEO Slug Generator FAQ"
        faqs={faqs}
      />
    </>
  );
}
