import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import TableOfContentsGeneratorClient from "@/features/table-of-contents-generator/TableOfContentsGeneratorClient";

const pageUrl = "https://doitwithai.tools/tools/table-of-contents-generator";
const title =
  "Free SEO Table of Contents & Jump-Link Generator | HTML & Markdown TOC";
const description =
  "Generate a semantic HTML or Markdown Table of Contents from H2–H4 headings, automatically inject unique id attributes into your article, and export Jump-Link JSON-LD.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "table of contents generator html",
    "seo table of contents generator",
    "jump link generator seo",
    "markdown table of contents generator",
    "heading anchor id injector",
    "serp jump to sitelinks tool",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "SEO Table of Contents & Jump-Link Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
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
    question: "How does a Table of Contents help On-Page SEO and AI Search?",
    answer:
      "A semantic HTML <nav> Table of Contents paired with matching id='...' attributes on your H2 and H3 headings lets Google surface clickable 'Jump to' sitelinks directly in search snippets, improves mobile navigation, and gives AI answer engines a clear structural map of your article.",
  },
  {
    question: "Why is it important to inject id attributes into the headings too?",
    answer:
      "An anchor link like <a href='#step-1'> only scrolls to the section if the target heading actually carries id='step-1'. The 'Full HTML + Injected IDs' tab automatically writes collision-free id attributes onto every H2–H4 tag.",
  },
  {
    question: "How are duplicate heading names handled?",
    answer:
      "If two subheadings share the exact same text (such as 'Examples'), the generator automatically appends a unique numeric suffix (#examples and #examples-2) so your HTML stays valid and every jump link lands on the right section.",
  },
  {
    question: "Does the generated HTML Table of Contents require JavaScript?",
    answer:
      "No. It outputs pure semantic HTML (<nav>, <ol>/<ul>, <li>, and <a href='#slug'>) so it works immediately with zero client-side JavaScript and zero Cumulative Layout Shift (CLS).",
  },
  {
    question: "When should I skip adding a Table of Contents?",
    answer:
      "Short posts with only 2 or 3 headings rarely benefit from a TOC—it just adds visual clutter above the fold. Reserve jump-link navigation for long-form guides, comparison hubs, documentation, and reference pages with 4+ distinct sections.",
  },
  {
    question: "What does the Jump-Link ItemList JSON-LD export do?",
    answer:
      "It provides clean Schema.org ItemList markup mapping each section title to its canonical URL fragment (#slug), reinforcing your page's section hierarchy alongside your semantic HTML <nav>.",
  },
];

export default function TableOfContentsGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools SEO Table of Contents & Jump-Link Generator",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Parse H2–H4 headings from pasted HTML or Markdown into a nested Table of Contents",
          "Automatically inject collision-free id attributes directly into article heading tags",
          "Customize anchor slugs or exclude specific headings with live preview updates",
          "Export pure zero-JS semantic HTML (<nav>), GitHub-Flavored Markdown, or Jump-Link ItemList JSON-LD",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to generate an SEO Table of Contents with matching heading IDs",
        description:
          "Paste your HTML or Markdown article, customize heading slugs, and export a semantic TOC with injected anchor IDs in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste your article HTML or Markdown",
            text: "Drop in your draft so the tool extracts every H2, H3, and H4 heading and generates clean, lowercase, hyphenated anchor slugs.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Trim long slugs and exclude unnecessary headings",
            text: "Shorten verbose fragment slugs (e.g., #pricing-comparison) and uncheck minor H3/H4 headings to keep the TOC compact and scannable.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy the semantic TOC, updated HTML with IDs, and JSON-LD",
            text: "Paste the zero-JS <nav> block near the top of your article, use the updated heading HTML with injected id attributes, and optionally add ItemList JSON-LD.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Table of Contents Generator", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="table-of-contents-generator"
        title="SEO Table of Contents & Jump-Link Generator"
        description="Turn HTML or Markdown headings into a clean, accessible &lt;nav&gt; Table of Contents, automatically inject collision-free id attributes into your headings, and export Jump-Link JSON-LD schema."
        categoryLabel="On-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <TableOfContentsGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="table-of-contents-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 In-Page Navigation & SERP Jump Links",
          heading: "Does an HTML Table of Contents Help SEO and Accessibility?",
          body: "While a Table of Contents is not a standalone Google ranking factor, pairing a semantic <nav> anchor list with matching id attributes on your H2 and H3 headings helps Google display 'Jump to' sitelinks in search snippets, speeds up mobile and screen-reader navigation, and clarifies section boundaries for AI answer extraction.",
        }}
        workflow={{
          eyebrow: "3-Step Anchor Navigation Workflow",
          heading: "Build Collision-Free Jump Links & Injected Heading IDs Fast",
          intro:
            "Generate the navigation block and the matching heading id attributes together so every anchor works on the first paste.",
          steps: [
            {
              num: "1",
              title: "Paste Article HTML or Markdown",
              body: "Insert your long-form draft to automatically extract H2–H4 headings and create clean, lowercase, hyphenated URL fragment slugs.",
            },
            {
              num: "2",
              title: "Edit Slugs & Filter Depth",
              body: "Shorten verbose anchor IDs for shareable deep links and toggle off minor H3/H4 subheadings so the TOC stays scannable.",
            },
            {
              num: "3",
              title: "Export TOC, Updated HTML & JSON-LD",
              body: "Copy the zero-JS <nav> block, grab the full HTML with injected id attributes, and optionally embed the Jump-Link ItemList JSON-LD.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Zero-JS Semantic Output",
          heading: "Why Editors Prefer Pure HTML Jump Links Over Heavy Plugins",
          intro:
            "WordPress TOC plugins often inject extra scripts and layout shift. Clean semantic HTML loads instantly and never breaks Core Web Vitals.",
          items: [
            {
              title: "Automatic Heading ID Injection",
              body: "Outputs both the <nav> list and your updated article body with matching id='...' attributes on every H2–H4 tag—deduplicating repeated headings automatically.",
              accent: "blue",
            },
            {
              title: "Editable Slugs & Depth Controls",
              body: "Shorten clunky auto-slugs into clean shareable fragments (#pricing, #step-1) and uncheck minor headings with instant preview updates.",
              accent: "emerald",
            },
            {
              title: "HTML, Markdown & ItemList JSON-LD",
              body: "Works across WordPress, Webflow, Next.js, Ghost, and GitHub READMEs—zero JavaScript dependencies and zero CLS.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "TOC Format & Placement Guide",
          heading: "Choosing the Right Table of Contents Setup by Page Type (2026)",
          intro:
            "Match your TOC depth and placement to how readers actually scan the page.",
          headers: [
            "Page Type",
            "Recommended TOC Depth",
            "Best Placement",
            "SEO & UX Payoff",
          ],
          rows: [
            [
              "Long-Form Pillar Guides (2,000+ words)",
              "H2 + selective H3s (6–12 links max)",
              "Top of article below intro or sticky desktop sidebar",
              "Unlocks SERP 'Jump to' sitelinks and slashes mobile pogo-sticking",
            ],
            [
              "How-To Tutorials & Setup Docs",
              "Ordered <ol> of H2 steps",
              "Directly after prerequisites summary",
              "Lets returning users jump straight to the exact step they need",
            ],
            [
              "Comparison & Review Roundups",
              "H2 product names + Verdict / Pricing",
              "Above the first product breakdown",
              "Improves commercial navigation and direct deep-link sharing",
            ],
            [
              "Short News or 2–3 Section Posts",
              "Skip TOC entirely",
              "No TOC needed",
              "Prevents unnecessary above-the-fold clutter on short reads",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Navigation & Accessibility Playbook",
          heading: "Table of Contents Best Practices vs. Common Anchor Pitfalls",
          practicesTitle: "What Makes Jump Links Work for Users & Bots",
          practices: [
            {
              title: "Wrap Your TOC in <nav aria-label='Table of contents'>",
              body: "Native HTML landmark semantics let keyboard and screen-reader users jump directly to or past the contents list without redundant ARIA roles.",
            },
            {
              title: "Keep Anchor Slugs Short, Stable & Descriptive",
              body: "Use durable IDs like #pricing-tiers instead of #1-our-updated-2026-pricing-tiers so external bookmarks and shared section links never break.",
            },
            {
              title: "Add CSS scroll-margin-top for Sticky Headers",
              body: "If your site uses a fixed navbar, set scroll-margin-top on h2/h3 elements so jumping to a #slug never hides the heading behind the top bar.",
            },
            {
              title: "Keep TOC Labels Aligned With Your Actual Headings",
              body: "Matching link text to the visible heading text prevents reader confusion and gives Google clear anchor context for SERP jump links.",
            },
          ],
          mistakesTitle: "Jump-Link Mistakes to Avoid",
          mistakes: [
            "Forgetting to inject matching id attributes onto the H2/H3 tags—leaving every TOC link broken.",
            "Allowing duplicate IDs on the same page (e.g., three H3s all named #pros-and-cons), which breaks HTML validation and jumps to the wrong spot.",
            "Rendering a 45-link TOC including every H4 sub-bullet, pushing the actual introduction far below the mobile fold.",
            "Building a TOC purely with client-side JavaScript onclick handlers instead of real <a href='#id'> links that crawlers can follow.",
          ],
          sourceUrl: "https://www.w3.org/WAI/tutorials/page-structure/headings/",
          sourceLabel: "W3C WAI: Page Structure & Accessible Headings",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore On-Page Structure & AI SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Generator",
          heading: "Six Practical Table of Contents Workflows",
          items: [
            {
              title: "Long-Form SEO Pillar Guides",
              body: "Make 3,000-word guides effortless to scan on mobile while giving Google clean anchors for SERP jump links.",
            },
            {
              title: "Static HTML & Next.js / MDX Blogs",
              body: "Generate dependency-free <nav> HTML and injected heading IDs without installing heavy runtime TOC libraries.",
            },
            {
              title: "GitHub READMEs & Technical Docs",
              body: "Switch to Markdown output to drop a clean, collision-free anchor list at the top of documentation repositories.",
            },
            {
              title: "WordPress & Webflow Custom HTML Blocks",
              body: "Replace bloated TOC plugins that trigger CLS with lightweight semantic HTML you control completely.",
            },
            {
              title: "Commercial Comparison & Buying Guides",
              body: "Let buyers jump directly to specific product reviews, pricing tables, or final recommendations.",
            },
            {
              title: "Accessibility & WCAG Content Audits",
              body: "Add valid landmark navigation and deduplicated anchor IDs to satisfy keyboard and screen-reader usability checks.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Audit Full Heading Hierarchy & Polish Long-Form Guides in Studio",
          description:
            "Open On-Page Studio to verify your heading tree, metadata, and technical signals together, or draft well-structured guides in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Validate H1–H4 nesting alongside full on-page SEO checks",
            "Draft scannable long-form guides with clear section boundaries",
            "Keep structure, writing, and technical QA in one studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Jump Links With 6 Related Free Structure Tools",
          intro:
            "Verify your heading hierarchy, refine your outline, format H2 snippet blocks, and clean up page URLs in one pass.",
          tools: [
            {
              slug: "heading-structure-analyzer",
              label: "Heading Structure Analyzer",
              why: "Confirm your page has one H1 and clean H2–H4 nesting with zero skipped levels before generating a TOC.",
            },
            {
              slug: "article-outline-generator",
              label: "Article Outline Generator",
              why: "Plan descriptive, non-generic H2 and H3 chapters before writing so your TOC reads like a sharp roadmap.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Place crisp 45–58 word answers immediately beneath your anchored H2 headings for Position Zero.",
            },
            {
              slug: "slug-generator",
              label: "AI SEO Slug Generator",
              why: "Keep your main page URL slug as concise, lowercase, and durable as your in-page #anchor IDs.",
            },
            {
              slug: "article-to-markdown",
              label: "Article to Markdown",
              why: "Convert any live webpage into clean Markdown headings ready for TOC generation or documentation.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Pair your Jump-Link ItemList markup with complete Article, FAQPage, and BreadcrumbList JSON-LD.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Scannable Structure & Long-Form UX",
          intro:
            "Use structured prompts to sharpen verbose H2s into crisp TOC labels and align every section with search intent.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Tighten long headings into crisp, descriptive 5–9 word H2s that look great in both TOCs and SERP jump links.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Shorten these 8 H2 headings to under 55 characters each so they read cleanly inside a Table of Contents and SERP jump links...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Pair clear section anchors with self-contained opening answer capsules that AI engines extract cleanly.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "For each H2 in this Table of Contents, write a 2-sentence direct answer capsule to place immediately below the heading...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Pillar Page Prompts",
              desc: "Organize multi-section pillar hubs so your TOC links naturally to deeper spoke articles across your site.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Design a 7-section pillar page TOC for [Topic] and note which 4 sections should link out to dedicated spoke guides...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build Faster, More Scannable Long-Form Pages",
          intro:
            "Explore practical guides connecting clean HTML structure, heading hierarchy, and search performance.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Structuring Pillar Pages",
              summary:
                "Map multi-section guides with clean H2/H3 hierarchies and jump-link navigation from the start.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings & SERP Jump Links",
              summary:
                "Track whether clearer heading anchors and scannable UX lift CTR on long-form organic landing pages.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Tools for HTML Structure & Accessibility",
              summary:
                "Combine TOC generation, heading audits, schema markup, and slug checks in one zero-bloat workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="SEO Table of Contents & Jump-Link FAQ"
        faqs={faqs}
      />
    </>
  );
}
