import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import PlannerClient from "@/features/digital-pr/PlannerClient";

const pageUrl =
  "https://doitwithai.tools/tools/digital-pr-linkable-asset-planner";
const title = "Digital PR and Linkable Asset Planner | Free Campaign Brief";
const description =
  "Plan a linkable asset from your audience, reader problem, and evidence access. Edit your digital PR campaign brief and download DOCX, Markdown, and CSV action checklists.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "digital pr linkable asset planner",
    "digital pr campaign brief template",
    "linkable asset seo planner",
    "data study pr brief generator",
    "editorial backlink asset planner",
    "free digital pr workflow tool",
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
        alt: "Do It With AI Tools Digital PR and Linkable Asset Planner",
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
    question: "What does this Digital PR & Linkable Asset Planner create?",
    answer:
      "It builds an editable campaign brief, evidence-collection protocol, asset outline, publisher research workflow, measurement plan, and task checklist from your audience, reader problem, and evidence access—all locally in your browser.",
  },
  {
    question: "How does the asset format recommendation work?",
    answer:
      "Public or proprietary data suggests a Research Report; expert access or early-stage ideas suggest a Practical Guide; optional overrides let you plan a Calculator/Worksheet or Visual Explainer brief. The recommendation is a deterministic planning rule, not a score.",
  },
  {
    question: "Can I plan a campaign before collecting data?",
    answer:
      "Yes. Select 'No evidence collected yet' and the brief explicitly outlines the dataset sourcing, methodology, and expert review work required before you publish or pitch any findings.",
  },
  {
    question: "Why do data-led linkable assets earn more coverage in 2026?",
    answer:
      "Journalists and AI answer engines both rely on verifiable, original numbers. A clean benchmark study, interactive calculator, or visual explainer with transparent methodology gives reporters a ready-to-cite hook instead of generic opinion.",
  },
  {
    question: "Is this an AI text generator or a journalist contact database?",
    answer:
      "No. Guided planning rules organize your real inputs locally in the browser without calling external AI APIs, scraping websites, finding journalist emails, or sending outreach.",
  },
  {
    question: "Which file formats can I export from the planner?",
    answer:
      "Export an editable Microsoft Word (.docx) campaign brief, a Markdown (.md) brief + checklist, or a CSV action list with task owners and completion statuses.",
  },
  {
    question: "Are my campaign briefs saved on your servers?",
    answer:
      "No. Brief assembly, editing, and exports run 100% locally in your browser and are not uploaded between visits—export a copy before leaving the page.",
  },
  {
    question: "Does editing form inputs overwrite my custom brief edits?",
    answer:
      "No. Your edited brief stays preserved until you explicitly click Rebuild, so you can refine wording freely without losing manual notes.",
  },
];

export default function DigitalPrLinkableAssetPlannerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Digital PR and Linkable Asset Planner",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Match your evidence access to the right linkable asset format (Research Report, Practical Guide, Calculator, or Visual Explainer)",
          "Generate an editable Digital PR campaign brief, methodology protocol, and publisher research checklist",
          "Assign task owners and track production steps locally in your browser",
          "Export editable Microsoft Word (.docx), Markdown (.md), and CSV action checklists",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to plan a linkable asset and Digital PR campaign brief in three steps",
        description:
          "Define a concrete reader problem, match your evidence access to the best asset format, and export an editable DOCX, Markdown, or CSV brief.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Define your topic, audience, and concrete reader task",
            text: "Specify who the asset helps and the exact decision or question it answers—narrow subjects earn clearer editorial citations.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Select your evidence access and asset format",
            text: "State whether you have proprietary data, public datasets, expert reviewers, or early hypotheses, and pick the matching format.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Refine the brief, assign owners, and export DOCX / MD / CSV",
            text: "Customize the methodology, outline, and publisher research steps, then download editable files for your production team.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Digital PR & Linkable Asset Planner", item: pageUrl },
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
        slug="digital-pr-linkable-asset-planner"
        title="Digital PR and Linkable Asset Planner start with a reason to cite"
        description="Turn a reader problem and your evidence access into a practical campaign brief. Plan the research, asset, review, and outreach before production begins."
        categoryLabel="Off-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <PlannerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="digital-pr-linkable-asset-planner"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Digital PR & Linkable Assets",
          heading: "What Makes a Linkable Asset Actually Earn Editorial Backlinks?",
          body: "Journalists and editors cite assets that save them reporting time—original benchmark studies, verifiable public-data analyses, free interactive calculators, and clear visual explainers backed by transparent methodology. Planning the evidence protocol, story angle, and target beat before production prevents publishing costly content nobody wants to reference.",
        }}
        workflow={{
          eyebrow: "3-Step Campaign Brief Workflow",
          heading: "Plan Evidence, Format & Distribution Before Writing a Single Word",
          intro:
            "Organize your audience task, dataset access, methodology checks, and outreach workflow into one clean brief locally in your browser.",
          steps: [
            {
              num: "1",
              title: "Define the Reader Decision",
              body: "Enter your topic, target audience, and the concrete problem the asset solves—focused topics earn far sharper press hooks than broad slogans.",
            },
            {
              num: "2",
              title: "Match Evidence to Format",
              body: "Declare your real evidence access (owned data, public data, expert review, or uncollected) and choose Research Report, Guide, Calculator, or Visual Explainer.",
            },
            {
              num: "3",
              title: "Edit & Export DOCX, MD, or CSV",
              body: "Refine the methodology, outline, and publisher research notes, assign owners, and download ready-to-share team deliverables.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Evidence-First Campaign Planning",
          heading: "Why Digital PR & SEO Teams Plan Linkable Assets Here First",
          intro:
            "Eliminates fluff-first brainstorming by forcing every campaign angle to tie directly to verifiable data, clear reader utility, and realistic outreach.",
          items: [
            {
              title: "Evidence-Matched Format Logic",
              body: "Aligns your campaign format with the data and expert review you actually have—so you never pitch thin opinions disguised as research.",
              accent: "blue",
            },
            {
              title: "Built-In Methodology & Review Gates",
              body: "Includes sample definitions, exclusions, source-reuse checks, and editorial QA milestones so journalists trust your numbers.",
              accent: "emerald",
            },
            {
              title: "Editable DOCX, Markdown & CSV Exports",
              body: "Hands writers, designers, and PR leads a structured brief and owner-assigned action tracker with zero account walls.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Linkable Asset Format Matrix (2026)",
          heading: "Choosing the Right Linkable Asset Format for Your Evidence",
          intro:
            "Pick the format that fits your data access and editorial goal—strong methodology and visual clarity beat bloated word counts.",
          headers: [
            "Asset Format",
            "Best Evidence Input",
            "Why Editors Cite It",
            "Key Verification Requirement",
          ],
          rows: [
            [
              "Original Data / Benchmark Study",
              "Proprietary product data, surveys, or public datasets",
              "Gives journalists fresh headline numbers and exclusive stats",
              "Document sample size, date range, exclusions & methodology",
            ],
            [
              "Interactive Calculator / Tool",
              "Verified formulas, pricing tiers, or benchmark rules",
              "Solves a repeatable reader calculation editors can't embed",
              "Validate edge cases, show transparent math & keep free",
            ],
            [
              "Visual Explainer / Chart Hub",
              "Complex comparisons, timelines, or multi-step frameworks",
              "Embeddable charts save writers design time on tight deadlines",
              "Use honest scales, readable downloads & clear source credits",
            ],
            [
              "Practitioner Guide & Template",
              "First-hand workflow steps + subject-matter expert review",
              "Fills practical gaps on resource lists and 'how-to' roundups",
              "Include real examples, exceptions & downloadable checklists",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Digital PR Playbook",
          heading: "High-Citation Asset Habits vs. Unpitchable Content Mistakes",
          practicesTitle: "How to Build Assets Journalists & AI Engines Cite",
          practices: [
            {
              title: "Start With Search & Beat Demand Before Picking a Headline",
              body: "Check which topics reporters covered in the last 90 days and which statistics competitors keep citing from outdated 2022–2023 studies.",
            },
            {
              title: "Publish a Clean Methodology Box & Embeddable Charts",
              body: "Journalists verify credibility in seconds—a clear sample note, downloadable PNG chart, and quotable 2-sentence takeaway lift pickup rates.",
            },
            {
              title: "Design the Asset Page to Pass Equity to Commercial Pages",
              body: "Link naturally from your data hub or calculator into your core product and service pages so earned PR links lift commercial rankings.",
            },
            {
              title: "Treat Proposed Angles as Hypotheses Until Data Confirms Them",
              body: "Never promise a headline before analyzing the numbers—let real findings shape the final pitch angle.",
            },
          ],
          mistakesTitle: "Linkable Asset Mistakes to Avoid",
          mistakes: [
            "Publishing a 'research report' built on unverified guesses, tiny biased samples, or hidden methodology.",
            "Gating your benchmark study or calculator behind a mandatory email wall—journalists will skip gated links immediately.",
            "Creating off-topic viral stunts unrelated to your brand's niche, earning links that fail to build topical authority.",
            "Launching the asset without preparing a beat-targeted media list and a concise, data-first journalist pitch.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: Creating Helpful, Reliable Content",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Digital PR & Authority Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Digital PR Planner",
          heading: "Six Practical Linkable Asset Planning Workflows",
          items: [
            {
              title: "B2B SaaS Quarterly Benchmark Studies",
              body: "Scope anonymized usage trends or pricing analyses into clear journalist-ready reports with documented methodologies.",
            },
            {
              title: "SEO Agencies Pitching Linkable Campaigns to Clients",
              body: "Export an editable Word (.docx) campaign brief and CSV production schedule for fast client sign-off.",
            },
            {
              title: "Public-Data Analysis & Regional Comparisons",
              body: "Turn government, census, or open-portal datasets into city- or industry-level rankings that earn local and trade press.",
            },
            {
              title: "Free Browser Calculators & Interactive Templates",
              body: "Specify inputs, transparent formulas, and example scenarios before handing a tool brief to developers.",
            },
            {
              title: "Visual Infographic & Chart Hubs",
              body: "Plan scannable data visuals with honest axes and attribution credits designed for natural editorial embeds.",
            },
            {
              title: "AI Search (GEO) Brand Citation Assets",
              body: "Build authoritative reference hubs that earn third-party news mentions—a primary driver of LLM and AI Overview visibility.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & Keyword Studio",
          headline: "Turn Your Campaign Brief Into a Publish-Ready Linkable Hub",
          description:
            "Validate search demand around your PR angle in Keyword Studio, then draft the finished research guide, executive summary, and methodology page inside the AI Content Writer.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Align PR campaign topics with high-value commercial search terms",
            "Draft clean, structured reports and methodology sections faster",
            "Connect earned PR hubs seamlessly to your on-page SEO clusters",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "Execute Your Campaign With 6 Related Free Digital PR Tools",
          intro:
            "Pitch journalists, personalize outreach, visualize study charts, find competitor link targets, and verify live coverage.",
          tools: [
            {
              slug: "journalist-pitch-builder",
              label: "Journalist Pitch Builder",
              why: "Turn your finished study's sharpest findings into a sub-200-word, quote-ready journalist pitch.",
            },
            {
              slug: "outreach-email-builder",
              label: "Outreach Email Builder",
              why: "Draft personalized resource-suggestion emails for bloggers, newsletters, and roundup editors.",
            },
            {
              slug: "data-to-chart-visual-card-maker",
              label: "Data to Chart Visual Card Maker",
              why: "Convert your study's headline statistics into clean, embeddable visual cards journalists love to include.",
            },
            {
              slug: "competitor-backlink-gap-analyzer",
              label: "Competitor Backlink Gap Analyzer",
              why: "Find publications that already cover rival studies and industry benchmarks in your niche.",
            },
            {
              slug: "unlinked-brand-mention-checker",
              label: "Unlinked Brand Mention Checker",
              why: "Spot news articles citing your research by name without linking back so you can reclaim the credit.",
            },
            {
              slug: "backlink-verification-tool",
              label: "Backlink Verification Tool",
              why: "Verify live editorial links, anchors, and rel attributes once campaign coverage goes live.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Data Angles & Digital PR Ideation",
          intro:
            "Use structured prompts to stress-test study hypotheses, refine headline hooks, and plan citation-worthy visuals.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Citation & Authority Prompts",
              desc: "Design quotable data capsules and methodology blocks that earn citations from both reporters and AI engines.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Suggest 5 verifiable public-data study angles in [Industry] that journalists covering [Beat] would cite for 2026 trend pieces...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Linkable Hub Prompts",
              desc: "Map how your flagship data study or calculator should connect internally to your commercial cluster pages.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Design a hub-and-spoke plan connecting our new [Linkable Asset] to 5 commercial landing pages with natural internal anchors...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Executive Summary Prompts",
              desc: "Structure your published asset with a crisp top-of-page key-findings summary journalists can quote in 10 seconds.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Distill these research findings into 4 concise, data-backed bullet takeaways and a transparent 60-word methodology block...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Turn Original Research Into Compounding Authority",
          intro:
            "Explore practical guides on content hubs, earned authority, and measuring organic ranking lifts.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Linkable Asset Strategy",
              summary:
                "Combine search-led topic clusters with original data studies that earn editorial links naturally.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Measure Digital PR ROI",
              summary:
                "Track branded search lifts and commercial page rankings after major editorial coverage lands.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Digital PR & Off-Page Planning Stack",
              summary:
                "Plan linkable briefs, build journalist pitches, and verify earned backlinks in one zero-login toolkit.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Digital PR & Linkable Asset Planner FAQ"
        faqs={faqs}
      />
    </>
  );
}
