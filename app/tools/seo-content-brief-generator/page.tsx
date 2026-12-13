import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ContentBriefClient from "@/features/content-brief/Client";

const pageUrl = "https://doitwithai.tools/tools/seo-content-brief-generator";
const title = "SEO Content Brief Generator | Free Writer Brief Template";
const description =
  "Create an editable SEO content brief with reader goals, search intent, H2/H3 writer instructions, research gaps, and suggested internal links. Export as Markdown.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "seo content brief generator",
    "free content brief template",
    "ai content brief tool",
    "seo writer handoff brief",
    "search intent content brief",
    "markdown content brief generator",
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
        alt: "SEO Content Brief Generator",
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
    question: "How is an SEO content brief different from a simple article outline?",
    answer:
      "An outline lists headings and section order. An SEO content brief goes further—defining the business goal, target reader, search intent, unique editorial angle, must-answer questions, research/evidence tasks, scope boundaries, and purposeful internal links so writers don't have to guess.",
  },
  {
    question: "Does this tool crawl live search results or download candidate URLs?",
    answer:
      "No. It works strictly from the topic, notes (up to 6,000 characters), and up to eight candidate titles/URLs you supply. That keeps your brief grounded in your real constraints while you verify live SERP formats and destination URLs manually.",
  },
  {
    question: "Can I build a clean content brief template without using AI?",
    answer:
      "Yes. Click 'Build free template' inside the workspace to generate a structured, editable Markdown starting brief you can fill in directly without calling AI.",
  },
  {
    question: "How long should a practical SEO content brief be in 2026?",
    answer:
      "One to two focused pages is the sweet spot. A brief should make core strategic decisions upfront—intent, audience, angle, required evidence, and internal links—without becoming a 10-page script that produces stiff, robotic writing.",
  },
  {
    question: "Does this generator write the full article or enforce arbitrary word counts?",
    answer:
      "No. It builds writer instructions, section goals, and research gap checklists—not a finished article—and intentionally avoids arbitrary word-count or keyword-density quotas so scope stays aligned with the reader's task.",
  },
  {
    question: "What happens if AI generation fails, and how do I share the brief?",
    answer:
      "Your inputs and any previous brief stay preserved in the editor so nothing is lost. Once reviewed, edit the Markdown directly and copy or export it into Notion, Google Docs, Linear, or your CMS.",
  },
];

export default function SeoContentBriefGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools SEO Content Brief Generator",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Generate structured SEO content briefs from your topic, target reader, and first-hand notes (up to 6,000 chars)",
          "Switch between AI-assisted brief generation and an instant free manual template mode",
          "Define search intent, editorial angle, section-by-section writer guidance, and explicit research gaps",
          "Map up to 8 candidate internal link titles and URLs with reader-focused placement suggestions",
          "Edit and export clean Markdown briefs ready for Notion, Google Docs, or writer handoff",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to create an SEO content brief for writers in three steps",
        description:
          "Define reader intent and source notes, generate an editable brief with research gaps and internal links, and review before handoff.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter topic, target reader, notes, and internal link candidates",
            text: "Specify the core topic, intended audience, desired reader outcome, up to 6,000 characters of first-hand notes/constraints, and up to 8 existing site pages.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Generate your brief or start from the free template",
            text: "Create a structured brief containing search intent, editorial angle, H2/H3 section guidance, answer-first prompts, and explicit evidence/research gaps.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Review, refine Markdown, and hand off to your writer",
            text: "Replace any vague guidance with concrete examples, verify candidate internal link destinations, and export the reviewed Markdown brief.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "SEO Content Brief Generator", item: pageUrl },
        ].map((x, i) => ({ "@type": "ListItem", position: i + 1, ...x })),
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
        slug="seo-content-brief-generator"
        title="AI-Assisted SEO Content Brief Generator"
        description="Turn a target keyword, audience, and topic into a structured writer handoff—complete with search intent, H2/H3 section plan, reader questions, and internal link targets."
        categoryLabel="AI SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <ContentBriefClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="seo-content-brief-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Editorial Planning",
          heading: "What Makes an SEO Content Brief Actually Work?",
          body: "A strong SEO content brief sits between keyword research and drafting: in 1–2 focused pages, it locks down the target reader, search intent, unique editorial angle, section-by-section H2/H3 goals, answer-first opening cues for AI search, required first-hand evidence, and purposeful internal links—eliminating guesswork and costly rewrites.",
        }}
        workflow={{
          eyebrow: "3-Step Writer Handoff Workflow",
          heading: "Go From Raw Keyword Idea to Actionable Brief in Minutes",
          intro:
            "Stop handing writers a bare keyword and hoping for the best. Capture strategic decisions upfront before a single paragraph gets drafted.",
          steps: [
            {
              num: "1",
              title: "Supply Topic, Audience & Notes",
              body: "Enter your core topic, target reader, up to 6,000 characters of first-hand insights or product constraints, and up to 8 candidate internal link URLs.",
            },
            {
              num: "2",
              title: "Generate Brief or Free Template",
              body: "Use AI-assisted generation or the zero-AI template mode to build a structured plan with intent, angle, H2/H3 instructions, and research gaps.",
            },
            {
              num: "3",
              title: "Review & Export Clean Markdown",
              body: "Sharpen concrete examples, verify internal link targets, and export clean Markdown directly into Notion, Google Docs, or your editorial tracker.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for Editorial Precision",
          heading: "Why Content Leads Choose This SEO Brief Generator",
          intro:
            "Generic brief tools dump 40 disconnected keywords and arbitrary word counts. This workspace focuses on reader outcomes, evidence, and scope.",
          items: [
            {
              title: "First-Hand Notes & Research Gaps Built In",
              body: "Lets you inject up to 6,000 characters of customer questions, testing notes, and product constraints—and explicitly flags unverified claims to research.",
              accent: "blue",
            },
            {
              title: "Purposeful Internal Link Mapping",
              body: "Accepts up to 8 of your own page titles and URLs to suggest contextual anchors and placements that actually help readers navigate.",
              accent: "emerald",
            },
            {
              title: "AI Mode + Instant Free Template + Markdown",
              body: "Switch effortlessly between AI drafting and a clean manual template, edit directly in Markdown, and keep your inputs intact if you iterate.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Brief vs. Outline & Field Matrix",
          heading: "What Belongs in a High-Performing 2026 SEO Content Brief",
          intro:
            "Every section in a 1–2 page brief should make a concrete decision for the writer rather than adding bloated filler.",
          headers: [
            "Brief Component",
            "Mandatory or Flexible",
            "What Strong Briefs Specify",
            "Weak-Brief Pitfall to Avoid",
          ],
          rows: [
            [
              "Search Intent & Reader Outcome",
              "Mandatory",
              "Exact job to be done (learn, compare, execute, decide) and reader skill level",
              "Listing only a keyword with zero context on who is reading or why",
            ],
            [
              "Unique Editorial Angle",
              "Mandatory",
              "What makes this page worth ranking above 10 lookalike summaries (data, trade-offs, POV)",
              "Copying the #1 competitor's outline verbatim with no net-new Information Gain",
            ],
            [
              "Annotated H2/H3 Plan + Answer-First Cues",
              "Mandatory",
              "Section purpose + 1–2 sentence direct-answer guidance under key H2s for AEO/GEO",
              "Rigid scripts or 10-page briefs that strip away writer judgment",
            ],
            [
              "Evidence & Research Gap Checklist",
              "Mandatory",
              "Primary sources to check, customer quotes, screenshots, or testing logs required",
              "Letting writers invent vague stats or rely on unverified secondary summaries",
            ],
            [
              "Internal Links & Anchor Context",
              "Mandatory",
              "3–8 verified sibling/hub URLs with reader-focused placement and natural anchor text",
              "Forgetting internal links until after publication or using 'click here' anchors",
            ],
            [
              "Word Count & Secondary Terms",
              "Flexible",
              "Scope boundaries ('cover X, skip Y') and 5–10 natural supporting concepts",
              "Enforcing arbitrary 2,500-word minimums or 40-term keyword-stuffing checklists",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Content Operations Playbook",
          heading: "How to Write Content Briefs That Cut Rewrites in Half",
          practicesTitle: "Briefing Habits of Top Editorial Teams",
          practices: [
            {
              title: "Define the Angle Before the Headings",
              body: "Google's helpful-content guidance emphasizes why a page exists. State your unique angle in 2–3 sentences at the top of the brief so every H2 reinforces it.",
            },
            {
              title: "Add an 'Answer-First' Cue to Major H2 Sections",
              body: "For 2026 AI Overviews and Featured Snippets, note the direct 1–2 sentence answer each key H2 should open with before expanding into nuance and examples.",
            },
            {
              title: "Set Explicit Scope Boundaries ('What to Skip')",
              body: "Telling a writer what NOT to cover prevents scope creep, stops keyword cannibalization with sibling posts, and keeps drafts tight and readable.",
            },
            {
              title: "Assign Evidence Collection Before Drafting Starts",
              body: "List missing screenshots, benchmarks, or SME quotes under Research Gaps so writers gather proof upfront instead of leaving '[insert stat]' placeholders.",
            },
          ],
          mistakesTitle: "Common Content Briefing Mistakes",
          mistakes: [
            "Treating a bare list of headings as a full brief—leaving writers guessing on audience, funnel stage, and CTA.",
            "Handing writers 40+ unrelated 'NLP terms' without explaining which sections they belong in.",
            "Skipping manual SERP checks before finalizing format (e.g., briefing a glossary post when page one is all interactive calculators or comparisons).",
            "Never reviewing the generated brief—always replace generic placeholder guidance with your real product and audience specifics.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: Creating Helpful, Reliable, People-First Content",
          internalGuideHref: "/ai-seo/chatgpt-target-audience-research",
          internalGuideLabel: "Read Our Target Audience Research Guide",
        }}
        useCases={{
          eyebrow: "Who Uses This Generator",
          heading: "Six Practical SEO Content Briefing Workflows",
          items: [
            {
              title: "In-House Content Leads & Editors",
              body: "Standardize 1–2 page writer briefs across blogs, comparison pages, and guides so every draft hits intent on the first pass.",
            },
            {
              title: "Freelance SEO Writers & Consultants",
              body: "Send clients a clean, reviewable Markdown brief before writing so scope, angle, and evidence are approved upfront.",
            },
            {
              title: "SEO Agencies Scaling Client Production",
              body: "Pair verified internal link targets, research gaps, and AEO answer cues into repeatable briefs for external writers.",
            },
            {
              title: "SaaS Product & Solutions Marketing",
              body: "Inject real product constraints, customer objections, and positioning notes directly into commercial comparison briefs.",
            },
            {
              title: "Content Refresh & Consolidation Sprints",
              body: "Build focused refresh briefs listing exact sections to add, outdated stats to replace, and internal links to re-point.",
            },
            {
              title: "AI-Assisted Human-Edited Workflows",
              body: "Give your editor or AI Content Writer strict boundaries—facts to use, claims to verify, and exact section goals—before drafting.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & Keyword Studio",
          headline: "Turn Your Approved Brief Into a Structured Draft in Studio",
          description:
            "Once your brief is locked, open the AI Content Writer to draft section by section with your notes, or plan your next cluster in Keyword Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Draft section-by-section directly from your approved brief",
            "Keep keyword clusters, intent, and internal links aligned",
            "Move seamlessly from planning to publication-ready drafts",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "Build Stronger Briefs With 6 Related Free Tools",
          intro:
            "Validate search intent, map competitor entities, compare heading options, and check draft clarity across one connected workflow.",
          tools: [
            {
              slug: "article-outline-generator",
              label: "Article Outline Generator",
              why: "Compare 3 alternative H1/H2/H3 wording options per section and fine-tune your heading sequence.",
            },
            {
              slug: "search-intent-checker",
              label: "Search Intent Checker",
              why: "Verify whether the target query is informational, commercial, transactional, or navigational before locking format.",
            },
            {
              slug: "semantic-entity-gap-analyzer",
              label: "Semantic Entity Gap Analyzer",
              why: "Extract missing competitor entities and H2 subtopics to include in your brief's must-cover list.",
            },
            {
              slug: "topical-map-generator",
              label: "Topical Map Generator",
              why: "Plan hub-and-spoke article clusters so every brief knows its exact sibling and pillar internal links.",
            },
            {
              slug: "target-audience-research-tool",
              label: "Target Audience Research Tool",
              why: "Clarify reader pain points, objections, and skill level to sharpen your brief's audience section.",
            },
            {
              slug: "readability-checker",
              label: "Readability Checker",
              why: "Review the finished writer draft for Grade 6–9 clarity, passive voice, and scannable paragraph length.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Content Briefs, Intent & Audience Depth",
          intro:
            "Pair your brief template with proven prompts for intent mapping, editorial angles, and AEO answer cues.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Convert approved briefs into tight, evidence-backed drafts with zero filler and clear section takeaways.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Using this approved content brief and source notes, draft Section 2 opening with a 50-word direct answer and flagging any claim needing a citation...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "SEARCH INTENT",
              title: "ChatGPT Prompts for Search Intent Mapping",
              desc: "Diagnose the exact format, depth, and follow-up questions readers expect before writing your brief.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Analyze the search intent behind [Keyword]: identify the primary reader task, expected content format, and 3 angles competitors usually miss...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Intent Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Internal Link Prompts",
              desc: "Plan scope boundaries and purposeful internal link anchors across your entire content calendar.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Given these 8 existing URLs on my site, recommend which 4 belong in this brief with natural anchor text and exact H2 placement...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Plan People-First Content That Ranks & Converts",
          intro:
            "Connect keyword strategy, audience research, and post-publish rank tracking into one repeatable editorial system.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: From Keywords to Briefs",
              summary:
                "Turn prioritized keyword clusters into crisp, writer-ready content briefs with clear intent and proof requirements.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings After Publishing",
              summary:
                "Measure whether brief-driven articles hit page one faster and require fewer post-publish rewrites.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Tools for Content Planning & QA",
              summary:
                "Combine brief generation, outline planning, readability checks, and E-E-A-T audits in one free stack.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="SEO Content Brief Generator FAQ"
        faqs={faqs}
      />
    </>
  );
}
