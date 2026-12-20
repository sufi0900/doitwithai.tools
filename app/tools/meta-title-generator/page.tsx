import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import type { Metadata } from "next";
import MetaTitleGeneratorClient from "@/features/meta-title-generator/components/MetaTitleGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/meta-title-generator";
const ogUrl = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Free AI Meta Title Generator with Search and Clarity Checks",
  category: "Free AI SEO Tool",
  ctaText: "Generate Better Meta Titles",
  features: "Pixel Check,Tri-Lens Options,SERP Preview",
}).toString()}`;

export const metadata: Metadata = {
  title: "Free AI Meta Title Generator with Search and Clarity Checks",
  description:
    "Free no-login AI meta title generator with live pixel checks and SERP previews. Compare 25 title options for blog, SaaS, and ecommerce pages in seconds.",
  keywords: [
    "meta title generator",
    "AI meta title generator",
    "SEO title generator",
    "title tag generator",
    "SERP title preview",
    "meta title pixel checker",
    "automate product descriptions and meta titles with ai",
    "ecommerce meta title generator",
  ],
  authors: [{ name: "Sufian Mustafa", url: "https://sufianmustafa.com" }],
  creator: "Sufian Mustafa",
  publisher: "Do It With AI Tools",
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    siteName: "Do It With AI Tools",
    title: "Free AI Meta Title Generator with Search and Clarity Checks",
    description:
      "Generate, compare, score, and preview meta titles for Search relevance, reader and context clarity",
    images: [
      {
        url: ogUrl,
        width: 1200,
        height: 630,
        alt: "AI Meta Title Generator by Do It With AI Tools",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Meta Title Generator with Live SERP Preview",
    description:
      "Compare Google, human, AI-readable, and unified meta title options with practical quality checks.",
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
    question: "What makes this meta title generator different?",
    answer:
      "It generates title ideas across distinct editorial lenses (search relevance, human clarity, AI-readable context, and unified balance), highlights top recommendations, and applies measurable character, pixel-width, keyword placement, and similarity checks in a live SERP preview.",
  },
  {
    question: "Does Google use a fixed meta title character limit?",
    answer:
      "No. Google Search Central states that title links have no fixed character limit and are truncated as needed to fit the device width. Keeping titles between 50 and 60 characters—and under ~580–600 pixels on desktop—is the practical sweet spot because wide characters like W and M consume more horizontal space than i or l.",
  },
  {
    question: "Why does Google sometimes rewrite my title tag in search results?",
    answer:
      "Google rewrites title links when a title is overly long (often above 65–70 characters), stuffed with repeated keywords, vague or boilerplate ('Home' or 'Untitled'), or mismatched with the visible H1 heading on the page. Concise, specific titles aligned with your H1 are far more rewrite-resistant.",
  },
  {
    question: "Can an AI-optimized meta title guarantee rankings or AI citations?",
    answer:
      "No. Clear entities, answer-oriented wording, and accurate format cues improve how search engines and AI systems interpret a page, but no title alone can guarantee rankings, clicks, or AI Overview citations without strong underlying content and authority.",
  },
  {
    question: "Should my brand name go at the start or end of the meta title?",
    answer:
      "For most blog posts, guides, and product pages, front-load the primary keyword and value proposition, then place your brand name at the end only if pixel width allows (e.g., ' | Brand'). Put the brand first primarily on your homepage or branded navigational pages.",
  },
  {
    question: "Should I publish an AI-generated title without editing it?",
    answer:
      "Treat every generated title as an editorial candidate. Confirm that it accurately matches your visible H1, brand voice, actual page evidence, audience, and search intent before publishing.",
  },
  {
    question:
      "How can I automate product descriptions and meta titles using AI?",
    answer:
      "Start with a structured product CSV (SKU, product name, key specs, variant, and primary keyword) and use a repeatable prompt template to draft unique product descriptions and 45–58 character meta titles in batches via ChatGPT, Claude, or a Shopify/WooCommerce workflow. Validate pixel width (under ~580px) with this Meta Title Generator so key product specs are not truncated, and review top-revenue SKUs by hand before bulk-importing.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools Meta Title Generator",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Generate 25 meta title candidates across 5 optimization lenses",
        "Real-time desktop (~580–600px) and mobile pixel-width SERP preview",
        "Primary keyword front-loading, duplication, and rewrite-risk checks",
        "Editable SERP lab with one-click title and HTML tag export",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to Generate and Pixel-Check an SEO Meta Title in 3 Steps",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Describe the real page and search intent",
          text: "Enter your page topic, primary keyword, audience, page type, and optional brand name or competitor titles.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Compare candidates across editorial lenses",
          text: "Review Search-focused, Reader-focused, Context-focused, and Balanced title candidates along with pixel-width and keyword checks.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Refine in the live SERP pixel lab and export",
          text: "Edit your chosen title live, verify desktop (~580–600px) and mobile fit, confirm H1 alignment, and copy clean text or HTML.",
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
          name: "Meta Title Generator",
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

export default function MetaTitleGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="meta-title-generator"
        title="Free AI Meta Title Generator & SERP Pixel Lab"
        description="Generate 25 distinct meta title candidates across 5 optimization lenses, compare ranked recommendations, and test exact desktop and mobile pixel widths in real time."
        categoryLabel="On-Page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <MetaTitleGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="meta-title-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Meta Title SEO",
          heading: "How long should an SEO meta title be in 2026?",
          body: "Aim for 50–60 characters and stay under ~580–600 pixels on desktop so Google does not truncate your value proposition. Front-load your primary keyword and clear reader benefit, align the title closely with your visible H1 heading to reduce Google title rewrites, and keep every URL's title tag unique.",
        }}
        workflow={{
          eyebrow: "3-Step SERP Title Workflow",
          heading: "How does the Free AI Meta Title Generator work?",
          intro:
            "Move from a raw topic brief to a pixel-verified, rewrite-resistant title tag in under a minute.",
          steps: [
            {
              num: "1",
              title: "Brief the real page",
              body: "Enter your topic, primary keyword, page type, audience, and optional brand name or competitor titles so suggestions stay grounded in what the page actually delivers.",
            },
            {
              num: "2",
              title: "Compare multi-lens candidates",
              body: "Evaluate Search-focused, Reader-focused, AI-context, and Balanced title groups side by side with transparent character, width, and keyword placement checks.",
            },
            {
              num: "3",
              title: "Refine in the SERP pixel lab",
              body: "Edit your favorite option directly in the live desktop and mobile preview, resolve any truncation or repetition warning, and copy clean text or HTML.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Editorial Checks Built In",
          heading: "More than a list of generic headline ideas",
          intro:
            "AI generates diverse angles while deterministic browser code measures exact pixel widths, keyword positioning, and duplication risk.",
          items: [
            {
              accent: "blue",
              title: "Pixel-accurate SERP width measurement",
              body: "Two 55-character titles can have dramatically different widths. Measuring actual rendered pixels catches wide uppercase letters and punctuation before Google truncates them.",
            },
            {
              accent: "orange",
              title: "Rewrite-resistance & H1 alignment",
              body: "Flags clickbait capitalization, repeated keyword stuffing, vague boilerplate labels, and excessive length—the exact triggers that cause Google to rewrite title links.",
            },
            {
              accent: "emerald",
              title: "Entity & AI-search readability",
              body: "Balances human CTR appeal with explicit topic and entity phrasing so both traditional search crawlers and AI answer engines classify the page accurately.",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Title Tag Specification Guide",
          heading: "Meta title targets by page type & search intent",
          intro:
            "Use these practical benchmarks alongside the live pixel preview above when finalizing title tags across your site.",
          headers: [
            "Page Type",
            "Target Length & Width",
            "Primary Structure",
            "Rewrite-Risk Check",
          ],
          rows: [
            [
              "Blog Guides & Tutorials",
              "50–58 chars (~520–580px)",
              "Primary Keyword + Specific Outcome + Year/Format",
              "Match the visible H1 closely; avoid vague clickbait promises.",
            ],
            [
              "SaaS & Free Tool Pages",
              "48–58 chars (~500–580px)",
              "Free/Action Modifier + Tool Name + Core Benefit",
              "Avoid stuffing 3+ synonyms separated by pipes or commas.",
            ],
            [
              "Product & Ecommerce Pages",
              "45–58 chars (~480–580px)",
              "Product Name + Key Spec/Variant + Brand",
              "Ensure price/offer claims match visible page copy and schema.",
            ],
            [
              "Local Service Pages",
              "50–60 chars (~520–590px)",
              "Core Service + City/Region + Differentiator",
              "Do not duplicate the same title across multiple city URLs.",
            ],
          ],
        }}
        guidance={{
          eyebrow: "Editorial Playbook",
          heading: "Meta title best practices vs. common mistakes",
          practicesTitle: "What earns higher clicks & fewer rewrites",
          practices: [
            {
              title: "Front-load the primary keyword",
              body: "Place the core subject in the first 3–5 words so mobile scanners and Google crawlers see relevance immediately.",
            },
            {
              title: "Keep every URL title unique",
              body: "Distinct titles prevent internal keyword cannibalization and help searchers tell sibling pages apart.",
            },
            {
              title: "Pair title and H1 intentionally",
              body: "They do not need to be identical, but aligning their core phrasing dramatically lowers Google's title rewrite rate.",
            },
            {
              title: "Verify pixel width, not just character count",
              body: "Test both desktop (~580–600px) and mobile wrapping in the live preview before publishing.",
            },
          ],
          mistakesTitle: "Common mistakes that hurt CTR",
          mistakes: [
            "Exceeding 65–70 characters so the core benefit or differentiator gets cut off mid-word.",
            "Keyword stuffing ('Best SEO Title, Title Generator, Free SEO Titles') which triggers Google rewrites and lowers reader trust.",
            "Using generic boilerplate titles like 'Home', 'Blog', or 'Services' across multiple pages.",
            "Writing hype promises ('Guaranteed #1 Ranking') that the actual page content cannot substantiate.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/appearance/title-link",
          sourceLabel: "Google Search Central: Influencing title links",
          internalGuideHref: "/ai-seo/meta-title",
          internalGuideLabel: "Read our complete Meta Title SEO Guide",
        }}
        useCases={{
          eyebrow: "Built for High-CTR Publishing",
          heading: "Who uses the Free AI Meta Title Generator?",
          items: [
            {
              title: "SEO Specialists & Agencies",
              body: "Audit and rewrite low-CTR pages from Google Search Console with pixel-checked variations before pushing client updates.",
            },
            {
              title: "Content Writers & Editors",
              body: "Test multiple headline angles while drafting so the title tag, H1 heading, and meta description tell one cohesive story.",
            },
            {
              title: "SaaS & Product Marketers",
              body: "Craft crisp feature, comparison, and landing-page titles that communicate clear value in competitive B2B SERPs.",
            },
            {
              title: "Ecommerce Store Owners",
              body: "Differentiate product and category pages with clean model, variant, and intent cues instead of repetitive catalog templates.",
            },
            {
              title: "Local Businesses & Consultants",
              body: "Combine primary services with city/region entities cleanly without crossing truncation thresholds.",
            },
            {
              title: "Niche Site & Blog Publishers",
              body: "Refresh aging posts stuck in positions 3–8 with clearer, intent-matched titles that capture more organic clicks.",
            },
          ],
        }}
        studioPromo={{
          badge: "My DIY Studio · AI Content Writer Studio",
          headline:
            "Optimize meta titles, H1s, and full SEO articles in one site-aware studio",
          description:
            "Move seamlessly from standalone title testing to end-to-end article production. Connect your Brand DNA once inside My DIY Studio to draft structured articles, auto-check SERP metadata, add real internal links, and publish faster.",
          primaryHref: "/studio/writer",
          primaryLabel: "Launch Content Writer Studio",
          secondaryHref: "/do-it-ai?tool=meta-title-generator",
          secondaryLabel: "Open in Do It AI Workspace",
          highlights: [
            "Brand DNA Grounded",
            "Live SEO & AEO Checks",
            "Saved Drafts & Exports",
          ],
          quickLinks: [
            {
              href: "/tools/meta-description-generator",
              label: "Meta Description Generator",
            },
            {
              href: "/tools/serp-rich-result-preview-generator",
              label: "SERP & Rich Result Simulator",
            },
          ],
        }}
        relatedTools={{
          heading: "Related free AI tools for on-page SEO & SERP CTR",
          items: [
            {
              slug: "meta-description-generator",
              label: "AI Meta Description Generator",
              why: "Pair your winning title with a 120–155 char snippet across 3 editorial angles",
            },
            {
              slug: "serp-rich-result-preview-generator",
              label: "SERP & Rich Result Simulator",
              why: "Preview desktop/mobile snippets alongside JSON-LD rich results",
            },
            {
              slug: "h1-heading-generator",
              label: "AI H1 Heading Generator",
              why: "Align your visible on-page H1 with your meta title tag",
            },
            {
              slug: "slug-generator",
              label: "SEO URL Slug Generator",
              why: "Create short, keyword-clean permalinks that match your title",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page SEO Analyzer",
              why: "Audit live URLs across 36+ on-page, heading, and metadata signals",
            },
            {
              slug: "ai-content-writer",
              label: "Free AI Content Writer Studio",
              why: "Draft complete, human-edited SEO articles from brief to export",
            },
          ],
        }}
        promptCards={{
          heading:
            "Copy-paste AI prompt packs for metadata, on-page SEO & AI search",
          items: [
            {
              badge: "META TITLE & DESCRIPTION PACK",
              title: "ChatGPT Prompts for Meta Titles & Meta Descriptions",
              desc: "Frameworks for high-CTR title tags, pixel-safe descriptions, and competitor SERP differentiation across every page type.",
              image: "/prompts/metadata-prompts-hero-v2.webp",
              snippet:
                "Act as an On-Page SEO Editor. Write 5 meta titles under 58 characters for [Topic] front-loading [Primary Keyword] with zero clickbait...",
              href: "/prompts/chatgpt-prompts-for-meta-title-and-meta-description",
              cta: "Open Metadata Prompt Pack",
            },
            {
              badge: "84 ON-PAGE SEO PROMPTS",
              title:
                "On-Page SEO, Headings, E-E-A-T & Readability Prompts",
              desc: "Align H1–H3 hierarchies, tighten introductions, and strengthen topical relevance across new and refreshed articles.",
              image:
                "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Audit my title tag against this H1–H3 outline and suggest 3 tighter heading pairs that reinforce search intent without duplication...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompt Pack",
            },
            {
              badge: "91 AI SEARCH & AEO PROMPTS",
              title: "AI Search (AEO), GEO & LLM Citation Optimization Prompts",
              desc: "Craft entity-clear titles, 50-word direct answers, and structured summaries built for Google AI Overviews and Perplexity.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Rewrite this page title and opening 50-word answer so the core entity, audience, and concrete takeaway are unambiguous to AI engines...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO & GEO Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Deep-dive SEO & metadata strategy guides",
          items: [
            {
              category: "On-Page SEO Playbook · 8 Min Read",
              title:
                "What to Do After Keyword Research: Mapping Titles, H1s & Clusters",
              summary:
                "Turn raw keyword lists into non-cannibalizing URL structures, high-CTR meta titles, and clean editorial briefs.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
            },
            {
              category: "CTR & Ranking Guide · 7 Min Read",
              title:
                "How to Check Google Keyword Rankings & Fix Underperforming Titles",
              summary:
                "Spot high-impression, low-CTR URLs in Search Console and systematically test sharper title tags without losing rankings.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo/check-google-keyword-rankings",
              cta: "Read Ranking Check Guide",
            },
            {
              category: "AI Tool Reviews · 6 Min Read",
              title:
                "Best Free AI SEO Tools for Metadata, SERP Previews & Content Audits",
              summary:
                "Compare browser-native SEO utilities that give you deterministic pixel checks and clean HTML exports at $0 cost.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
            },
          ],
        }}
        faqTitle="Meta Title Generator FAQs"
        faqs={faqs}
      />
    </>
  );
}
