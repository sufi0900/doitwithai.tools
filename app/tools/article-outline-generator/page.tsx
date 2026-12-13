import type { Metadata } from "next";
import OutlineClient from "@/features/article-outline/OutlineClient";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";

const pageUrl = "https://doitwithai.tools/tools/article-outline-generator";
const title = "AI Article Outline Generator: Plan H1–H3 Heading Structure";
const description =
  "Plan an article around your reader's intent. Compare H1, H2, and H3 alternatives, edit section notes, and export a structured writing outline as Markdown.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Article Outline Generator",
  category: "AI SEO · Content Writing",
  ctaText: "Plan. Compare. Refine.",
  features: "Heading Alternatives,Writing Notes,Markdown Export",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ai article outline generator",
    "h1 h2 h3 outline generator",
    "blog post outline generator",
    "seo heading hierarchy planner",
    "content brief and outline tool",
    "article structure generator",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "AI Article Outline Generator",
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Article Outline Generator",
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
    question: "Does this tool write the entire article or just the outline?",
    answer:
      "It generates structured H1–H3 headings and section planning notes—not a full article. Use the approved outline to draft one section at a time, gather supporting evidence, and verify claims before publishing.",
  },
  {
    question: "Why does the generator require a short context brief alongside the title?",
    answer:
      "A title alone rarely explains the target reader, depth level, scope boundaries, or original angle. Adding brief context produces specific, task-oriented headings instead of generic filler labels.",
  },
  {
    question: "Why are three heading alternatives generated for each section?",
    answer:
      "Comparing three wording options lets you pick the clearest, most descriptive H2 or H3 for your audience—and avoid vague labels like 'Introduction', 'Overview', or 'Conclusion'.",
  },
  {
    question: "What do the Focused, Balanced, and Detailed depth controls mean?",
    answer:
      "Focused generates 4 to 5 core body sections, Balanced generates 5 to 6, and Detailed generates 7 to 8—with dedicated opening and actionable closing sections handled separately.",
  },
  {
    question: "Are generated outlines automatically SEO-validated against live SERPs?",
    answer:
      "They organize your supplied reader intent into a clean, accessible H1–H3 hierarchy with built-in heading counts and duplicate checks. Because the tool does not scrape live SERPs, pair it with manual competitor checks or our Semantic Entity Gap Analyzer.",
  },
  {
    question: "How can I save and export my finished outline?",
    answer:
      "Copy the outline to your clipboard or download it as Markdown—either as clean headings only or with full section writing notes included. Export before refreshing, as local workspace edits are not stored permanently.",
  },
];

export default function ArticleOutlineGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools AI Article Outline Generator",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Generate reader-focused H1, H2, and H3 outlines from your title and context brief",
          "Compare three wording alternatives per heading to eliminate vague labels",
          "Choose Focused (4–5), Balanced (5–6), or Detailed (7–8) body section depth",
          "Built-in heading counter and duplicate-heading detector for clean hierarchy",
          "Export Markdown outlines with headings only or complete section writing notes",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to plan an SEO-friendly H1–H3 article outline in three steps",
        description:
          "Input your title and reader context, select the clearest H1–H3 heading alternatives, and export a structured Markdown writing plan.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your working title, context brief, and depth",
            text: "Specify your audience, reader task, angle, and desired depth (Focused, Balanced, or Detailed) so every section serves a clear purpose.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Compare heading alternatives and refine H2/H3 hierarchy",
            text: "Pick the sharpest wording from 3 options per heading, reorder sections around reader logic, and verify clean H1→H2→H3 nesting with zero duplicates.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Add evidence notes and export Markdown",
            text: "Attach proof points or research reminders to each section, then copy or download Markdown (headings only or with writing notes) before drafting.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Article Outline Generator", item: pageUrl },
        ].map((s, i) => ({ "@type": "ListItem", position: i + 1, ...s })),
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
        slug="article-outline-generator"
        title="AI Article Outline Generator: Give Every Section a Purpose"
        description="Turn your title and context into a reader-focused article plan. Choose heading alternatives, shape the structure, and gather evidence before you draft."
        categoryLabel="AI SEO · Content Writing"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <OutlineClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="article-outline-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Heading & Outline Architecture",
          heading: "Why Should You Build Your H1–H3 Outline Before Writing?",
          body: "An SEO article outline is the structural skeleton of your page—a logical sequence of reader decisions, not decorative formatting. Building one clear H1, 5–8 descriptive H2 chapters, and purposeful H3 subsections before drafting ensures your page passes the 'scan-only-H2s test', avoids skipped heading levels, and gives Google and AI Overviews clean passage boundaries.",
        }}
        workflow={{
          eyebrow: "3-Step Outline Planning Workflow",
          heading: "Turn a Working Title Into a Coherent H1–H3 Blueprint",
          intro:
            "Lock down section purpose, logical flow, and evidence reminders before you write a single paragraph.",
          steps: [
            {
              num: "1",
              title: "Add Title, Context & Depth",
              body: "Provide your working title, target audience, angle, and depth setting (Focused 4–5, Balanced 5–6, or Detailed 7–8 body sections).",
            },
            {
              num: "2",
              title: "Compare 3 Heading Alternatives",
              body: "Select the clearest phrasing for each H1, H2, and H3, reorder sections around the reader's decision flow, and clear any duplicate headings.",
            },
            {
              num: "3",
              title: "Attach Notes & Export Markdown",
              body: "Review section writing notes, mark evidence you need to verify, and export clean Markdown (headings only or full notes) for drafting.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Structured for Clarity & Flow",
          heading: "What Makes This Article Outline Generator Different",
          intro:
            "Instead of spitting out generic 'Introduction / Overview / Conclusion' stubs, every heading is built to name a concrete reader task.",
          items: [
            {
              title: "Three Heading Alternatives Per Section",
              body: "Compare multiple phrasing angles side by side so you choose descriptive, natural headings rather than settling for the first AI line.",
              accent: "blue",
            },
            {
              title: "Task-Specific Closing Headings & Depth Modes",
              body: "Replaces vague 'Conclusion' headings with actionable next steps while letting you toggle Focused, Balanced, or Detailed depth.",
              accent: "emerald",
            },
            {
              title: "Duplicate Check + Flexible Markdown Export",
              body: "Tracks heading counts and flags duplicate labels in real time, then exports either a crisp heading tree or a full notes-included outline.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Intent-to-Outline Blueprint",
          heading: "Matching Article Outline Structure to the Reader's Task (2026)",
          intro:
            "Different search intents demand different H2 sequences. Pick the skeleton that solves the reader's job fastest.",
          headers: [
            "Reader Task / Intent",
            "Ideal Opening H2s",
            "Core Body Structure",
            "Actionable Closing Section",
          ],
          rows: [
            [
              "Learning a Subject (Informational)",
              "Direct definition H2 + 'Why it matters' context",
              "Core concepts → real examples → common mistakes (H2 + H3s)",
              "Practical first step or self-check checklist",
            ],
            [
              "Completing a Task (How-To Tutorial)",
              "Prerequisites, inputs & time required",
              "Chronological Step 1–N H2s with troubleshooting H3s",
              "Verification check confirming the workflow succeeded",
            ],
            [
              "Comparing Options (Commercial)",
              "Quick verdict table + evaluation criteria H2",
              "Side-by-side option breakdowns with consistent H3 specs",
              "Scenario-based decision framework ('Choose X if...')",
            ],
            [
              "Making a Decision (Evaluation / Review)",
              "Key constraints, costs & trade-offs upfront",
              "Tested strengths, failure modes, and alternatives",
              "Concrete decision process instead of a vague sales pitch",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Heading & Structure Playbook",
          heading: "SEO Outline Best Practices vs. Structural Mistakes",
          practicesTitle: "Heading Rules That Improve Rankings & Scannability",
          practices: [
            {
              title: "Run the 'Scan-Only-H2s Test' Before Drafting",
              body: "Read only your H1 and H2 list from top to bottom. If a reader can't tell the full arc and takeaway of your article without body copy, tighten your H2s.",
            },
            {
              title: "Keep Strict H1 → H2 → H3 Hierarchy (Never Skip Levels)",
              body: "Use one clear H1 for the main topic, H2s for major chapters, and H3s only when breaking an H2 into sub-parts. Skipping from H1 to H3 hurts both screen readers and crawl parsing.",
            },
            {
              title: "Front-Load Descriptive Words Under 60 Characters",
              body: "Descriptive headings ('Build Your H1–H3 Hierarchy') beat clever riddles ('The Secret Sauce') for human skimmers, Table of Contents jump links, and AI Overview passage extraction.",
            },
            {
              title: "Replace Generic 'Conclusion' Labels With a Next Action",
              body: "Give your closing H2 a concrete job—like 'Pre-Publish Review Checklist' or 'How to Choose Your Next Step'—so readers finish with clarity.",
            },
          ],
          mistakesTitle: "Outline & Heading Mistakes to Avoid",
          mistakes: [
            "Using vague, zero-value headings like 'Introduction', 'Overview', 'Things to Consider', or 'Conclusion'.",
            "Adding H3s or H4s purely for visual styling or font size instead of genuine structural nesting.",
            "Stuffing the exact primary keyword mechanically into every single H2 until the outline reads like spam.",
            "Creating overlapping sections that answer the same question twice instead of merging them cleanly.",
          ],
          sourceUrl: "https://www.w3.org/WAI/tutorials/page-structure/headings/",
          sourceLabel: "W3C Web Accessibility Tutorials: Page Structure & Headings",
          internalGuideHref: "/ai-seo/h1-heading",
          internalGuideLabel: "Read Our H1 Tag SEO Best Practices Guide",
        }}
        useCases={{
          eyebrow: "Who Uses This Outline Generator",
          heading: "Six Practical Article Outlining Workflows",
          items: [
            {
              title: "Long-Form Blog Posts & Pillar Guides",
              body: "Structure 7–8 Detailed H2 chapters with clean H3 subsections before committing hours to drafting.",
            },
            {
              title: "Step-by-Step Technical Tutorials",
              body: "Sequence prerequisites, chronological steps, edge-case H3s, and a final verification section cleanly.",
            },
            {
              title: "Product Comparisons & Reviews",
              body: "Establish clear evaluation criteria and parallel H3 specs so every product is judged fairly.",
            },
            {
              title: "Solo Creators Beating Blank-Page Friction",
              body: "Turn a rough topic idea and three bullet notes into an actionable section-by-section roadmap in under a minute.",
            },
            {
              title: "Editors Fixing Rambling First Drafts",
              body: "Rebuild a cleaner H2/H3 skeleton to eliminate redundant sections and sharpen narrative flow.",
            },
            {
              title: "AEO & Featured Snippet Structuring",
              body: "Shape question-aligned H2 headings upfront so every major section is ready for a 45–58 word lead answer.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & On-Page Studio",
          headline: "Turn Your Approved H1–H3 Outline Into a Polished Draft in Studio",
          description:
            "Take your exported Markdown outline straight into the AI Content Writer to draft one section at a time, then verify your published page in On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Draft section-by-section while preserving your H1–H3 tree",
            "Keep evidence notes and reader intent front and center",
            "Audit live heading hierarchy and on-page signals after publishing",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Your Outline With 6 Related Free Tools",
          intro:
            "Expand outlines into full writer briefs, sharpen your H1, audit live heading trees, and format H2 lead passages.",
          tools: [
            {
              slug: "seo-content-brief-generator",
              label: "SEO Content Brief Generator",
              why: "Wrap your outline with full audience goals, search intent, research gaps, and internal link targets.",
            },
            {
              slug: "heading-structure-analyzer",
              label: "Heading Structure Analyzer",
              why: "Audit live published URLs or HTML to confirm zero skipped heading levels or duplicate H1 tags.",
            },
            {
              slug: "h1-heading-generator",
              label: "AI H1 Heading Generator",
              why: "Generate and test click-worthy, search-aligned H1 headlines under 60 characters for your outline.",
            },
            {
              slug: "table-of-contents-generator",
              label: "Table of Contents Generator",
              why: "Convert your finished H2/H3 heading tree into clean jump-link HTML for UX and Google sitelinks.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Format crisp 45–58 word definitions, step lists, and tables directly under your outline's question H2s.",
            },
            {
              slug: "topical-map-generator",
              label: "Topical Map Generator",
              why: "See how this single article outline fits into your broader hub-and-spoke topical authority cluster.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Outlines, Headings & Section Flow",
          intro:
            "Copy ready-to-use prompts to test heading clarity, expand section writing notes, and align H2s with search intent.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Turn approved H2/H3 outlines into tight, evidence-backed paragraphs without robotic filler or repetition.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Audit this H1–H3 outline using the scan-only-H2s test: flag vague labels, merge overlapping sections, and add 1 proof note per H2...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "SEARCH INTENT",
              title: "ChatGPT Prompts for Search Intent Mapping",
              desc: "Match your H2 sequence directly to how readers learn, compare, execute, or decide on your topic.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Reorder these 7 H2 headings to match the dominant search intent for [Keyword], putting the highest-priority answer first...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Intent Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Shape question-based H2 headings and answer-first section leads ready for AI Overviews and People Also Ask.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Convert these 5 topic headings into crisp natural-language questions and write a 2-sentence answer-first note under each...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Blog Structure, Headings & People-First Planning",
          intro:
            "Learn how purposeful outlines, clean heading hierarchy, and post-publish diagnostics elevate organic performance.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Outlining High-Impact Guides",
              summary:
                "Turn target keywords and audience questions into clean H1–H3 outlines before opening your editor.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings After Restructuring Posts",
              summary:
                "Track visibility and CTR gains after replacing vague headings with clear, intent-aligned H2/H3 structures.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Tools for Outlining, Writing & Heading QA",
              summary:
                "Connect outline planning, content briefs, H1 testing, and heading audits in one free browser stack.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="AI Article Outline Generator FAQ"
        faqs={faqs}
      />
    </>
  );
}
