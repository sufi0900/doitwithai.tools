import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import TopicalMapClient from "@/features/topical-map/TopicalMapClient";

const pageUrl = "https://doitwithai.tools/tools/topical-map-generator";
const description =
  "Generate an editable 3-tier topical map from a seed keyword or brief. Plan pillar hubs, cluster spokes, intent, and page vs. section decisions for 2026 topical authority.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI Topical Map Generator",
  category: "AI SEO · Content Planning",
  ctaText: "Explore. Map. Refine.",
  features: "Topic Hierarchy,Editable Branches,Content Planning",
})}`;

export const metadata: Metadata = {
  title: "AI Topical Map Generator for Pillar & Cluster Authority",
  description,
  keywords: [
    "topical map generator",
    "ai topical map seo",
    "topic cluster planner",
    "hub and spoke content architecture",
    "topical authority map",
    "seo content hierarchy tool",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "AI Topical Map Generator for Pillar & Cluster Authority",
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Topical Map Generator for Pillar & Cluster Authority",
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
    question: "Can I generate a topical map without an existing keyword list?",
    answer:
      "Yes. Start with a single seed topic, an article introduction, or a short project brief explaining your audience and offer. The generator builds a 3-tier hierarchy of root subject, pillar themes, and supporting topics that you can edit before running keyword validation.",
  },
  {
    question: "Does a deeper branch in the topical map mean lower keyword difficulty?",
    answer:
      "No. Branch depth reflects thematic specificity (broad pillar vs. narrower reader task), not ranking difficulty or commercial value. Narrow informational queries can still be highly competitive, which is why difficulty and search volume remain clearly marked as unverified until you validate them against live SERPs and keyword tools.",
  },
  {
    question: "Are the suggested keywords in the topical map verified search queries?",
    answer:
      "They are AI-assisted planning ideas designed to surface semantic coverage and reader tasks—not live search volume measurements. Always validate shortlisted branches in Google Search Console or a keyword research tool before committing production budget.",
  },
  {
    question: "Should every supporting topic become its own separate URL?",
    answer:
      "No. Turning every closely related subtopic into a standalone URL causes thin pages and keyword cannibalization. Decide whether each branch deserves its own spoke page, belongs as an H2/H3 section inside a parent pillar, or should upgrade an existing URL.",
  },
  {
    question: "What is the difference between topical mapping and keyword clustering?",
    answer:
      "Topical mapping works top-down from a seed subject or business goal to discover pillars, entities, and reader tasks you may have missed. Keyword clustering works bottom-up on a keyword list you already exported, grouping overlapping queries into strict one-URL-per-intent pages.",
  },
  {
    question: "Can I edit, save, and export my topical map?",
    answer:
      "Yes. You can rename nodes, move branches to a valid parent, add or remove children, undo recent edits, save locally in your browser, or export portable JSON, CSV, and Markdown files for team collaboration.",
  },
  {
    question: "How does a topical map help with Google AI Overviews and GEO in 2026?",
    answer:
      "Search engines and generative answer engines model subjects as connected entities rather than isolated pages. Covering a topic across coherent pillar hubs, intent-aligned spokes, and clear internal links signals deep domain expertise (E-E-A-T) and makes your site easier to disambiguate and cite.",
  },
];

export default function Page() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Topical Map Generator",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Generate an editable 3-tier topical hierarchy (Root, Pillars, Supporting Topics)",
          "Start from a seed keyword, article intro, or full project brief",
          "Review tentative intent, suggested content format, and reader-task rationale",
          "Decide page vs. section vs. existing-URL updates before publishing",
          "Keep unverified search metrics transparently separated from planning structure",
          "Save projects locally or export JSON, CSV, and Markdown roadmaps",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to build an SEO topical map for pillar and cluster authority",
        description:
          "Turn a seed niche or brief into an editable hub-and-spoke content architecture in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your seed topic, audience, and project scope",
            text: "Supply a core niche keyword, website focus, or project brief and choose a compact or expanded map size.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Refine branches and assign page vs. section decisions",
            text: "Inspect parent-child relationships, edit or prune off-brand branches, and decide which supporting tasks deserve standalone URLs versus H2 sections inside a pillar.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Validate demand and export your content roadmap",
            text: "Cross-check shortlisted branches against live SERPs and keyword data, then export JSON, CSV, or Markdown to move into clustering and outlining.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Topical Map Generator", item: pageUrl },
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
        slug="topical-map-generator"
        title="AI Topical Map Generator for Pillar & Cluster Authority"
        description="Expand a core niche or seed topic into a visual 3-tier topical hierarchy connecting your main pillar hub, category pillars, and supporting long-tail articles."
        categoryLabel="AI SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <TopicalMapClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="topical-map-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Entity & Semantic SEO",
          heading: "What Is an SEO Topical Map and Why Does It Build Authority?",
          body: "An SEO topical map is a structured blueprint organizing your site's content into interconnected pillar hubs, category themes, and focused supporting pages around one core domain. Instead of publishing isolated blog posts that compete for random keywords, a topical map demonstrates comprehensive entity coverage, strengthens E-E-A-T, prevents cannibalization, and improves visibility across both Google SERPs and AI Overviews.",
        }}
        workflow={{
          eyebrow: "3-Step Architecture Workflow",
          heading: "From Seed Subject to an Actionable Content Roadmap",
          intro:
            "Explore thematic coverage first, edit the hierarchy to match your real audience and existing URLs, and validate demand before writing a single draft.",
          steps: [
            {
              num: "1",
              title: "Define Subject & Audience",
              body: "Enter a seed topic, product focus, or article brief—plus optional country context—and generate a focused 3-tier hierarchy you can inspect node by node.",
            },
            {
              num: "2",
              title: "Edit Branches & Page Roles",
              body: "Re-parent misplaced nodes, trim off-strategy ideas, and mark each branch as a standalone spoke page, a section within its parent pillar, or an update to an existing URL.",
            },
            {
              num: "3",
              title: "Validate & Export Roadmap",
              body: "Verify shortlisted branches against live SERPs and Search Console data (since AI metrics stay transparently unverified), then export JSON, CSV, or Markdown.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Honest, Editable Planning",
          heading: "Built for Real Site Architecture—Not Fake Keyword Metrics",
          intro:
            "Many AI generators invent fake search volumes and push you to publish 100 thin pages. This workspace keeps strategy editable and evidence transparent.",
          items: [
            {
              title: "Fully Editable 3-Tier Tree",
              body: "Rename nodes, move branches across valid parents, add custom reader tasks, attach existing URL notes, and undo structural changes safely.",
              accent: "blue",
            },
            {
              title: "Zero Hallucinated Metrics",
              body: "Difficulty and search volume remain explicitly marked as \"Not verified\" so your team never mistakes an AI planning tree for live SERP competition data.",
              accent: "emerald",
            },
            {
              title: "Portable JSON, CSV & Markdown Exports",
              body: "Save drafts in your browser or export clean files ready for spreadsheets, editorial calendars, clustering tools, and content briefs.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Architecture Decision Guide",
          heading: "Pillar Hub vs. Cluster Spoke vs. In-Page Section (2026)",
          intro:
            "A strong topical map prevents bloat by assigning every branch to the right structural role before anyone starts drafting.",
          headers: [
            "Hierarchy Level",
            "Typical Scope & Intent",
            "URL & Linking Strategy",
            "When to Merge Instead of Split",
          ],
          rows: [
            [
              "Tier 1 · Root Subject / Content Hub",
              "Broad core domain or flagship category serving multiple buyer stages",
              "Dedicated hub URL linking down to every major pillar with descriptive anchors",
              "Keep a single canonical root hub; never launch competing overview pages",
            ],
            [
              "Tier 2 · Pillar Theme",
              "Major sub-discipline or workflow with 4–10 distinct supporting questions",
              "Comprehensive pillar guide linking out to spokes and back up to the root hub",
              "Combine two pillars if their live top-10 SERPs overlap heavily",
            ],
            [
              "Tier 3 · Supporting Spoke Page",
              "One concrete reader task, comparison, calculator, or how-to query",
              "Focused URL linking back to its parent pillar and 1–2 closely related siblings",
              "Merge into the parent pillar as an H2 if the topic takes under 300 words to answer",
            ],
            [
              "In-Page Section (H2 / H3)",
              "Definition, nuance, objection, or quick FAQ tied directly to a parent topic",
              "Lives inside the parent URL with clean anchor headings—zero extra URL bloat",
              "Promote to a standalone spoke only when searchers demand a dedicated format",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Topical Authority Playbook",
          heading: "Best Practices vs. Common Topical Mapping Mistakes",
          practicesTitle: "What Builds Compounding Topical Authority",
          practices: [
            {
              title: "Audit Existing URLs Before Adding New Spokes",
              body: "Map your live pages onto the tree first so you upgrade and consolidate existing equity instead of creating duplicate URLs.",
            },
            {
              title: "Connect Entities Across the Full Funnel",
              body: "Pair informational guides (how-to, definitions) with commercial branches (comparisons, alternatives, templates, tools) so authority translates into pipeline.",
            },
            {
              title: "Plan Bidirectional Contextual Internal Links",
              body: "Every supporting spoke should link up to its pillar page with clear, natural anchor text, and pillars should route readers to the right next spoke.",
            },
            {
              title: "Ship One Complete Cluster Before Jumping Niches",
              body: "Completing 1 pillar and 6–8 tightly linked spokes builds measurable topical momentum faster than publishing 15 scattered posts across unrelated topics.",
            },
          ],
          mistakesTitle: "Traps That Dilute Topical Authority",
          mistakes: [
            "Publishing a separate URL for every node in an AI-generated tree without checking whether two branches share identical search intent.",
            "Treating branch depth as a proxy for low keyword difficulty—specific bottom-of-funnel queries are often the most competitive.",
            "Leaving spokes orphaned without contextual links back to their parent pillar hub.",
            "Skipping live SERP validation and targeting queries that AI Overviews answer completely with zero click-through potential.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: Creating Helpful, People-First Content",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Topical Authority & AI SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Generator",
          heading: "Six Content Architecture Workflows",
          items: [
            {
              title: "New Website & Niche Launch Blueprints",
              body: "Map your first 3 core pillars and 15–20 supporting spokes before designing navigation menus or URL folders.",
            },
            {
              title: "SaaS & B2B Content Hub Planning",
              body: "Align product use cases, comparisons, integrations, and educational guides into one entity-coherent content ecosystem.",
            },
            {
              title: "Quarterly Editorial Roadmaps",
              body: "Export a clean CSV or Markdown hierarchy to prioritize which clusters your writers should complete next quarter.",
            },
            {
              title: "Blog & Pillar Article Outlining",
              body: "Paste a single article intro to uncover subtopics and reader questions that belong as H2/H3 sections inside one flagship guide.",
            },
            {
              title: "Landing Page Objection & Support Mapping",
              body: "Explore buyer questions, comparison angles, and supporting resources needed to back up a core commercial landing page.",
            },
            {
              title: "Agency Client Strategy Presentations",
              body: "Deliver a structured, visual 3-tier topical hierarchy during discovery calls to show clear coverage gaps against competitors.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Keyword & Writer Workbenches",
          headline: "Turn Your Topical Map Into Validated Clusters & Published Drafts",
          description:
            "Move seamlessly from high-level topical architecture into Keyword Studio for intent clustering and the AI Content Writer to build your pillar and spoke pages.",
          primaryHref: "/studio/keywords",
          primaryLabel: "Open Keyword Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Cluster exported map keywords into 1-URL-per-intent briefs",
            "Draft aligned pillar hubs and supporting spokes faster",
            "Keep your entire topical authority workflow in one workspace",
          ],
          quickLinks: [
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "Execute Your Topical Map With 6 Related Free Tools",
          intro:
            "Pair top-down topical mapping with bottom-up keyword validation, intent checks, and structured outlines.",
          tools: [
            {
              slug: "keyword-clustering-tool",
              label: "Keyword Clustering Tool",
              why: "Group validated keyword exports into strict one-page-per-intent clusters that lock in your spoke URLs.",
            },
            {
              slug: "keyword-research-tool",
              label: "Keyword Research Tool",
              why: "Expand each pillar theme with specific long-tail modifiers, questions, and commercial phrases.",
            },
            {
              slug: "search-intent-checker",
              label: "Search Intent Checker",
              why: "Verify whether each mapped branch calls for a guide, comparison table, checklist, or interactive tool.",
            },
            {
              slug: "keyword-cannibalization-finder",
              label: "Keyword Cannibalization Finder",
              why: "Audit existing Search Console pages before publishing new spokes so you never overlap live rankings.",
            },
            {
              slug: "seo-content-brief-generator",
              label: "SEO Content Brief Generator",
              why: "Turn approved map nodes into detailed writer briefs with target entities, questions, and internal link targets.",
            },
            {
              slug: "article-outline-generator",
              label: "Article Outline Generator",
              why: "Convert any pillar or spoke node into a clean H1–H3 section outline ready for drafting.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Topical Authority & Cluster Planning",
          intro:
            "Copy structured prompts to expand entity graphs, assign internal link anchors, and build cohesive hub-and-spoke calendars.",
          cards: [
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Topical Authority Prompts",
              desc: "Build hub-and-spoke architectures, entity relationships, and internal linking matrices that compound domain authority.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Map the core entities, pillar hubs, and 12 non-overlapping spoke articles for [Niche], noting internal link anchors for each...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "KEYWORD RESEARCH",
              title: "Keyword Research & Long-Tail Discovery Prompts",
              desc: "Uncover question modifiers, comparison terms, and audience-specific subtopics to enrich every pillar branch.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "For the pillar [Pillar Topic], list 20 specific reader tasks split across beginner how-tos, comparisons, and templates...",
              href: "/prompts/keyword-research-prompts",
              cta: "Open Keyword Prompts",
            },
            {
              badge: "SEARCH INTENT",
              title: "ChatGPT Prompts for Search Intent Mapping",
              desc: "Assign the right page template and funnel stage to every node in your topical map before drafting.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Review these 15 topical map branches and label each as Pillar Guide, Spoke Article, In-Page H2, or Commercial Landing Page...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Intent Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Hub-and-Spoke Architecture & Content Strategy",
          intro:
            "Go deeper on post-research workflows, ranking diagnostics, and building a lean AI SEO stack.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Building Your Topical Map",
              summary:
                "Turn raw seed keywords into structured pillars, non-overlapping spokes, and clean internal link hierarchies.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings Across Topic Clusters",
              summary:
                "Measure cluster-wide impression growth and spot early wins as your pillar and spoke pages get indexed.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Combining Free AI SEO Tools Into One Content Planning Stack",
              summary:
                "Connect topical maps, clustering, outlines, and on-page audits into a repeatable solo or agency workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="AI Topical Map Generator FAQ"
        faqs={faqs}
      />
    </>
  );
}
