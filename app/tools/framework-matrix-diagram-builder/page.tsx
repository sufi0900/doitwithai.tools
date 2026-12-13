import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import FrameworkMatrixDiagramBuilderClient from "@/features/framework-matrix-diagram-builder/FrameworkMatrixDiagramBuilderClient";

const pageUrl = "https://doitwithai.tools/tools/framework-matrix-diagram-builder";
const title =
  "Free AI 2×2 Matrix, SWOT, Flywheel & Strategy Diagram Builder (12 Templates)";
const description =
  "Turn complex ideas or blog URLs into downloadable 1200×1200 PNG, SVG, and PDF strategy diagrams across 12 templates—2×2 Matrices, SWOT Grids, Flywheels, Pyramids, Venn Diagrams, and Topic Maps.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI 2×2 Matrix & Strategy Diagram Builder",
  category: "Visual Studio · 12 Diagram Templates",
  ctaText: "Map Ideas. Pick Model. Export.",
  features: "12 Consulting Models,1200×1200 PNG/SVG/PDF,Live Node & Color Editor",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "2x2 matrix diagram builder",
    "ai strategy diagram generator",
    "swot 4 quadrant graphic maker",
    "circular growth flywheel maker",
    "consulting framework visual generator",
    "hub and spoke topic map diagram",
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
    question: "Which 12 strategic diagram templates are included in the builder?",
    answer:
      "You can switch instantly between 12 visual models: 2×2 Strategy Matrix, SWOT 4-Quadrant Grid, Circular Growth Flywheel, 3-Pillar Architecture, Hub & Spoke Topic Map, Process Workflow Chain, 3D Layered Pyramid, Surface vs. Depth Iceberg, 3-Circle Venn Synergy, Ascending Maturity Steps, Hexagonal Ecosystem Grid, and Acquisition & Expansion Bow-Tie Funnel.",
  },
  {
    question: "What resolution and file formats can I export?",
    answer:
      "Every framework renders on a crisp 1200×1200 high-DPI canvas and downloads in one click as a PNG, scalable embedded SVG, print-ready PDF poster, or direct clipboard image—alongside a ready-to-paste companion social caption.",
  },
  {
    question: "How do I choose the right axes for a 2×2 strategy matrix?",
    answer:
      "Pick two independent, mutually exclusive axes tied to a real decision—such as Value vs. Effort for roadmap prioritization or Completeness of Vision vs. Ability to Execute for market positioning. If both axes measure the same underlying factor, items clump along a diagonal and the matrix loses decision clarity.",
  },
  {
    question: "Can I extract a framework directly from an existing blog post URL?",
    answer:
      "Yes. Paste any live article URL into the extractor bar to pull your core pillars, steps, or quadrants automatically, then refine each node's tag, title, and detail inline.",
  },
  {
    question: "How many quadrants or stages can I add to a diagram?",
    answer:
      "You can edit between 3 and 6 stages/nodes per diagram. Use 4 nodes for 2×2 Matrices and SWOT Grids, 3 for Venn Synergy and 3-Pillar Houses, and 4–6 for Growth Flywheels, Hub & Spoke Maps, and Process Chains.",
  },
  {
    question: "Can I match the diagram to my brand palette and domain footer?",
    answer:
      "Yes. Pick a curated visual theme or dial in exact hex values for Background, Card, Accent, and Text color pickers, plus add your brand URL or handle in the footer.",
  },
  {
    question: "Why do visual frameworks outperform text-only posts on LinkedIn and blogs?",
    answer:
      "Named visual models—like a 2×2 prioritization grid, Iceberg diagram, or Growth Flywheel—compress a 1,500-word explanation into a 3-second mental model, driving significantly higher LinkedIn saves, newsletter shares, and editorial backlinks.",
  },
  {
    question: "Are the exported diagrams free for commercial decks and client work?",
    answer:
      "Yes. Everything you generate is 100% free with no sign-up walls or forced watermarks, ready for client consulting decks, SaaS docs, courses, blogs, and LinkedIn posts.",
  },
];

export default function FrameworkMatrixDiagramBuilderPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools 2×2 Matrix, SWOT & Strategy Diagram Builder",
        alternateName: [
          "2x2 Strategy Matrix Maker",
          "SWOT & Flywheel Diagram Generator",
          "Consulting Visual Framework Builder",
        ],
        url: pageUrl,
        applicationCategory: "DesignApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description,
        featureList: [
          "12 consulting-grade diagram templates: 2×2 Matrix, SWOT, Flywheel, 3-Pillar House, Hub & Spoke, Workflow, Pyramid, Iceberg, Venn, Maturity Steps, Honeycomb, and Bow-Tie Funnel",
          "1-click URL article framework extraction + live 3–6 node inline editor",
          "Live custom brand color pickers, zoomable 1200×1200 canvas, and custom footer watermark",
          "Free 1-click export to PNG, SVG, PDF Poster, clipboard image, and companion social caption",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to Build a 1200×1200 Strategy Matrix or Framework Diagram",
        description:
          "Extract or define your framework stages, pick one of 12 consulting templates, customize brand colors, and export PNG/SVG/PDF in 3 steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste an article URL or outline 3–6 framework stages",
            text: "Extract core concepts automatically from a blog URL or type your central thesis, stage tags, quadrant titles, and concise descriptions.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Select from 12 strategic diagram templates and brand colors",
            text: "Switch between 2×2 Strategy Matrix, SWOT, Circular Flywheel, Iceberg, 3-Circle Venn, or Maturity Steps and tune Background, Card, Accent, and Text colors.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Download 1200×1200 PNG, SVG, or PDF and copy the caption",
            text: "Export your finished high-DPI diagram for slide decks, blog embeds, or LinkedIn posts and copy the companion framework summary.",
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
            name: "Framework Matrix & Diagram Builder",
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

  return (
    <div className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="framework-matrix-diagram-builder"
        title="AI 2×2 Matrix, SWOT & Strategy Diagram Builder"
        description="Paste any blog URL or strategic framework to render crisp 1200×1200 PNG, SVG, and PDF consulting visuals across 12 templates—2×2 Matrices, SWOT Grids, Growth Flywheels, Icebergs, Venn Synergies, and Maturity Steps."
        categoryLabel="Content Conversion"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <FrameworkMatrixDiagramBuilderClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="framework-matrix-diagram-builder"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "50-Word AEO Quick Answer",
          heading: "How Consultants Turn Strategy Into High-Clarity Diagrams",
          body: "Match the visual model to the exact decision: use a 2×2 Matrix with two independent axes (like Value vs. Effort) to prioritize trade-offs, a Circular Flywheel to show compounding loops, or an Iceberg Model to expose hidden root causes. Render at 1200×1200 px PNG/SVG with crisp 1-line node summaries.",
        }}
        workflow={{
          eyebrow: "3-Step Visual Thinking Workflow",
          heading: "Turn Abstract Playbooks Into Memorable Mental Models",
          intro:
            "Replace dense walls of consulting prose with clean, branded 1200×1200 diagrams in under 60 seconds—no Figma or slide-alignment wrestling required.",
          steps: [
            {
              num: "01",
              title: "Import a URL or Edit 3–6 Nodes",
              body: "Extract pillars automatically from any article URL or enter your central thesis, stage badges, quadrant titles, and concise takeaways.",
            },
            {
              num: "02",
              title: "Test 12 Consulting Models & Colors",
              body: "Toggle live between 2×2 Matrix, SWOT, Flywheel, 3-Pillar House, Iceberg, Venn, Pyramid, and Bow-Tie Funnel with live color pickers.",
            },
            {
              num: "03",
              title: "Export 1200×1200 PNG / SVG / PDF",
              body: "Download crisp assets for LinkedIn, slide decks, Notion docs, or blog articles and copy the companion social caption in one click.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Engineered for Strategists, Creators & Product Teams",
          heading: "12 Proven Mental-Model Layouts Built Directly on Canvas",
          intro:
            "Every template balances geometric hierarchy, generous breathing room, and readable typography so your framework lands at a glance.",
          items: [
            {
              title: "12 Signature Strategic Diagrams",
              body: "Includes 2×2 Matrix, SWOT, Circular Flywheel, 3-Pillar Architecture, Hub & Spoke, Process Chain, Pyramid, Iceberg, Venn, Maturity Steps, Honeycomb, and Bow-Tie Funnel.",
              accent: "blue",
            },
            {
              title: "Zero-Friction Inline Node Editing",
              body: "Add, edit, or trim stages (3–6 nodes) and update your central core thesis or diagram headline with instant canvas preview and zoom.",
              accent: "orange",
            },
            {
              title: "Slide-, Blog- & Social-Ready Exports",
              body: "Export 1200×1200 PNGs, scalable SVGs, or printable PDF posters with your own brand footer—free and watermark-free.",
              accent: "emerald",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Strategic Diagram Selection Guide",
          heading: "Match Your Thinking Model to the Right Visual Template",
          intro:
            "The best consulting visuals make the relationship between ideas unmistakable before a reader finishes the first sentence.",
          headers: [
            "Strategic Goal",
            "Recommended Template",
            "Ideal Structure",
            "Classic Real-World Example",
          ],
          rows: [
            [
              "Prioritize roadmap or trade-offs",
              "2×2 Strategy Matrix",
              "4 quadrants (2 independent axes)",
              "Value vs. Effort: Quick Wins, Big Bets, Fill-Ins, Time Sinks",
            ],
            [
              "Audit internal & market position",
              "SWOT 4-Quadrant Grid",
              "4 quadrants (S, W, O, T)",
              "Quarterly SaaS competitive & GTM readiness review",
            ],
            [
              "Show self-reinforcing growth",
              "Circular Growth Flywheel",
              "Core engine + 4–6 loop stages",
              "Content → Traffic → Free Tools → Signups → Referrals",
            ],
            [
              "Contrast symptoms vs. root causes",
              "Surface vs. Depth Iceberg",
              "Waterline split (visible vs. deep)",
              "Visible rankings vs. hidden technical & entity architecture",
            ],
            [
              "Define strategic sweet spot",
              "3-Circle Venn Synergy / 3-Pillar House",
              "3 core forces + apex/center",
              "Search Demand × Product Proof × Editorial Authority",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Visual Framework & Consulting Playbook",
          heading: "Sharp Decision-Making Diagrams vs. Muddy Visual Traps",
          practicesTitle: "How Top Strategists Design Memorable Frameworks",
          practices: [
            {
              title: "Ensure 2×2 Axes Are Truly Independent",
              body: "Never pair two correlated variables (like 'Traffic' and 'Revenue') on a 2×2 grid; pick genuinely competing trade-offs like Impact vs. Effort.",
            },
            {
              title: "Give Every Quadrant an Actionable Name",
              body: "Label quadrants with clear decisions ('Quick Wins — Ship Now', 'Big Bets — Plan Q2') rather than generic 'High/Low' coordinates.",
            },
            {
              title: "Keep Node Descriptions Under 12–15 Words",
              body: "A diagram is a visual anchor, not a full essay. Put crisp 1-line takeaways inside the canvas and expand the nuance in your surrounding article or caption.",
            },
            {
              title: "Name Your Proprietary Framework in the Headline",
              body: "Branded models ('The 4-Stage AEO Flywheel') get remembered, screenshotted, and cited with backlinks far more often than unnamed bullet lists.",
            },
          ],
          mistakesTitle: "Framework Diagram Mistakes to Avoid",
          mistakes: [
            "Stuffing 8+ stages or multi-sentence paragraphs into a single 1200×1200 graphic—cap at 3–6 crisp nodes.",
            "Using a linear Workflow Chain when the real system is a compounding Circular Flywheel (or vice versa).",
            "Choosing low-contrast pastel text on dark cards that becomes unreadable on mobile feeds or conference projectors.",
            "Forgetting your Brand Footer when publishing original models on LinkedIn where diagrams are frequently saved and reshared.",
          ],
          sourceUrl:
            "https://www.teamslide.com/consulting-resources/how-consultants-use-2x2-matrices-to-turn-analysis-into-decisions",
          sourceLabel:
            "How Consultants Use 2×2 Matrices to Turn Analysis Into Decisions",
          internalGuideHref: "/guides",
          internalGuideLabel: "Browse Content Strategy & SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Framework Matrix & Diagram Builder",
          heading: "Six High-Impact Strategy & Thought-Leadership Workflows",
          items: [
            {
              title: "Founders & B2B LinkedIn Creators",
              body: "Turn signature operating principles into branded 2×2 Matrices, Icebergs, and Growth Flywheels that drive saves and inbound leads.",
            },
            {
              title: "Product Managers & Roadmap Leads",
              body: "Visualize Value vs. Effort prioritization matrices and Maturity Steps for stakeholder alignment and sprint planning.",
            },
            {
              title: "SEO Strategists & Content Architects",
              body: "Map Hub & Spoke topic clusters, 3-Pillar SEO architectures, and Bow-Tie acquisition-to-retention funnels for clients.",
            },
            {
              title: "Management Consultants & Agencies",
              body: "Export clean 1200×1200 SVG and PDF SWOT boards and strategy models for executive workshops and QBR decks.",
            },
            {
              title: "Course Creators & Technical Writers",
              body: "Anchor complex documentation and lessons with Layered Pyramids, Venn Synergies, and Process Workflow Chains.",
            },
            {
              title: "Newsletter Publishers & Analysts",
              body: "Distill 2,000-word essays into a single signature mental model readers share on social media.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · Strategic Content & Topical Authority",
          headline: "Turn Visual Frameworks Into Full Pillar Guides & Topic Clusters",
          description:
            "A standout strategy diagram is the centerpiece of a high-ranking pillar page. Build complete topic clusters in Keyword Studio and draft deep guides in AI Content Writer.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Expand any Hub & Spoke or 3-Pillar framework into a structured pillar article in AI Content Writer",
            "Cluster supporting keywords and map internal links inside Keyword Studio",
            "Verify On-Page SEO, headings, and schema before publishing inside On-Page Studio",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Visual Strategy Stack With 6 Free Tools",
          intro:
            "Pair your consulting diagrams with quantitative chart cards, full-section infographics, topic maps, and LinkedIn carousels.",
          tools: [
            {
              slug: "blog-section-infographic-generator",
              label: "Blog Section Infographic Generator",
              why: "Turn multi-step guides and article sections into tall, editorial-grade infographics.",
            },
            {
              slug: "data-to-chart-visual-card-maker",
              label: "Data to Chart Visual Card Maker",
              why: "Back up your qualitative strategy frameworks with quantitative 1080×1080 bar, bento, and ROI charts.",
            },
            {
              slug: "quote-stat-testimonial-card-studio",
              label: "Quote, Stat & Testimonial Card Studio",
              why: "Highlight a core thesis quote or proof stat from your framework as a standalone social card.",
            },
            {
              slug: "blog-to-linkedin-carousel",
              label: "Blog to LinkedIn Carousel Generator",
              why: "Unpack each quadrant or flywheel stage across a swipeable multi-slide LinkedIn PDF carousel.",
            },
            {
              slug: "topical-map-generator",
              label: "Topical Map Generator",
              why: "Generate full hub-and-spoke SEO topic architectures to visualize in your Hub & Spoke diagram.",
            },
            {
              slug: "seo-content-brief-generator",
              label: "SEO Content Brief Generator",
              why: "Turn your strategic framework into an execution-ready writer brief with headings and entities.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Thought Leadership & Framework Design",
          intro:
            "Coined mental models, clear positioning matrices, and structured LinkedIn breakdowns start with sharper prompts.",
          cards: [
            {
              badge: "B2B AUTHORITY",
              title: "LinkedIn Personal Branding & B2B Prompts",
              desc: "Turn proprietary frameworks and 2×2 matrices into high-save LinkedIn posts and founder playbooks.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              snippet:
                "Distill my process into a named 2×2 Strategy Matrix with two independent axes, 4 memorable quadrant names, and a 12-word takeaway per quadrant...",
              href: "/prompts/linkedin-personal-branding-b2b-prompts",
              cta: "Open LinkedIn Prompts",
            },
            {
              badge: "CONTENT STRATEGY",
              title: "On-Page SEO & Pillar Guide Prompts",
              desc: "Build authoritative pillar pages anchored by custom diagrams, clear definitions, and structured takeaways.",
              image:
                "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Outline a pillar guide around a 3-Pillar Architecture diagram, defining each pillar with real-world examples and decision criteria...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open SEO Prompts",
            },
            {
              badge: "REPURPOSING",
              title: "Multi-Channel Content Repurposing Prompts",
              desc: "Convert one long-form strategy guide into a Flywheel diagram, SWOT board, carousel, and newsletter.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Extract the core compounding loop from this article into a 5-stage Circular Growth Flywheel with a 4-word label and 10-word detail per stage...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build Topical Authority With Visual Frameworks",
          intro:
            "See how clear mental models, topic maps, and structured content win both human readers and AI citations.",
          cards: [
            {
              category: "SEO Guides",
              title: "How to Build Authority & Track Organic Rankings",
              summary:
                "Pair original visual frameworks with clean internal linking to strengthen topical authority and backlinks.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Architecture & Clusters",
              summary:
                "Turn raw keyword clusters into Hub & Spoke content maps and differentiated strategy guides.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Visual Studio & Diagram Toolkit",
              summary:
                "Design 2×2 matrices, SWOT grids, chart cards, and infographics right in your browser without subscriptions.",
              image:
                "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Framework Matrix & Strategy Diagram Builder FAQs"
        faqs={faqs}
      />
    </div>
  );
}
