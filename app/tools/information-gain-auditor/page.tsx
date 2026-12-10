import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import InformationGainAuditorClient from "@/features/information-gain-auditor/InformationGainAuditorClient";

const pageUrl = "https://doitwithai.tools/tools/information-gain-auditor";
const title =
  "Free Information Gain & Originality Scorer | Audit SEO Content Value";
const description =
  "Compare your draft against competing SERP pages across 6 concrete Information Gain dimensions: net-new entities, quantitative metrics, first-hand proof, tables, unique H2s, and AI cliché removal.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "information gain seo checker",
    "information gain auditor",
    "content originality scorer",
    "seo content differentiation tool",
    "ai overview citation originality",
    "unique entity gap checker",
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
        alt: "Information Gain & Originality Scorer",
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
    question: "What does Information Gain mean in SEO and AI Search?",
    answer:
      "Information Gain measures the net-new facts, original data points, unique subtopics, edge-case warnings, or first-hand observations your page adds beyond what a reader has already seen in other top-ranking results on the same topic.",
  },
  {
    question: "Is Information Gain a confirmed Google ranking factor?",
    answer:
      "Google was granted a patent titled 'Contextual Estimation of Link Information Gain' describing how assistant and search systems evaluate net-new information beyond documents a user already viewed. While Google has never confirmed a standalone 'information gain score' ranking factor, its 2026 AI Search and helpful-content guidelines explicitly warn against recycling consensus and reward unique, non-commodity insights.",
  },
  {
    question: "How does this auditor measure Information Gain without inventing fake scores?",
    answer:
      "It evaluates 6 concrete, observable signals in your draft against your competitor baseline: (1) Net-New Named Entities, (2) Quantitative Data & Percentages, (3) First-Hand Testing Phrasing ('we tested', 'our benchmark'), (4) Structured Tables & Lists, (5) Unique H2/H3 Subheadings, and (6) Absence of Generic AI-Cliché Filler.",
  },
  {
    question: "Why do commodity summaries fail to earn AI Overview and LLM citations?",
    answer:
      "In a traditional 10-link SERP, the fourth page repeating the same summary still appeared on page one. In synthesized AI answers, redundant consensus gets dropped—answer engines cite the single clearest consensus source plus pages that supply unique statistics, proprietary comparisons, or edge-case guidance.",
  },
  {
    question: "How can I quickly increase Information Gain in an existing blog post?",
    answer:
      "Run a small first-party test or benchmark, add a structured comparison table with concrete thresholds, document edge cases or mistakes competitors skip, include original annotated screenshots, and cut generic introductory fluff.",
  },
  {
    question: "What reports can I export from this tool?",
    answer:
      "You can download a 6-dimension Information Gain CSV scorecard or an editable Microsoft Word (.docx) Editorial Differentiation Brief for your writers and editors.",
  },
];

export default function InformationGainAuditorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Information Gain & Originality Scorer",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Compare your draft against competing SERP text across 6 observable Information Gain dimensions",
          "Diff net-new named entities and technical concepts unique to your article",
          "Detect quantitative figures, sample sizes, and first-hand testing proof",
          "Check structured tables, lists, and unique H2/H3 subheading angles",
          "Flag generic AI-cliché filler phrases that dilute originality and trust",
          "Export a CSV scorecard or editable DOCX Editorial Differentiation Brief",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to audit and increase Information Gain in your SEO articles",
        description:
          "Compare your draft against competing content across 6 originality signals and export a differentiation brief in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste your article draft and competitor baseline",
            text: "Add your draft text alongside one or more top-ranking competitor excerpts so the auditor can compare unique entities and subheadings directly.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect all 6 Information Gain dimensions",
            text: "Review net-new entities, quantitative metrics, practitioner testing language, structured exhibits, unique H2/H3 angles, and flagged AI-cliché filler.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Add first-party proof and export your editorial brief",
            text: "Replace redundant consensus paragraphs with original benchmarks, edge cases, or comparison tables, then export a CSV scorecard or DOCX brief.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Information Gain Auditor", item: pageUrl },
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
        slug="information-gain-auditor"
        title="Information Gain & Originality Scorer"
        description="Compare your draft against competing articles to measure net-new entities, quantitative proof points, practitioner testing evidence, and unique subheadings—while stripping out generic AI filler."
        categoryLabel="On-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <InformationGainAuditorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="information-gain-auditor"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Non-Commodity SEO & GEO",
          heading: "Why Does Information Gain Matter for Rankings and AI Citations?",
          body: "Information Gain is the unique, net-new value your page contributes beyond what competing top-ranking articles already say. Covering expected consensus is only the baseline; in 2026, synthesized AI answers drop redundant summaries and cite pages that contribute original data, first-hand test results, concrete comparison tables, and edge-case answers no competitor covered.",
        }}
        workflow={{
          eyebrow: "3-Step Differentiation Workflow",
          heading: "Spot Consensus Overlap & Add High-Value Originality Fast",
          intro:
            "Stop publishing another rephrased copy of the top 3 SERP results. Audit six concrete originality signals before you hit publish.",
          steps: [
            {
              num: "1",
              title: "Load Draft & Competitor Baseline",
              body: "Paste your article draft alongside competing page copy so the analyzer can diff overlapping concepts against net-new entities and subheadings.",
            },
            {
              num: "2",
              title: "Audit 6 Originality Dimensions",
              body: "Inspect your coverage of net-new entities, quantitative figures, first-hand testing phrasing, structured tables/lists, unique H2/H3 angles, and AI-cliché filler.",
            },
            {
              num: "3",
              title: "Upgrade Weak Sections & Export",
              body: "Swap generic filler for real metrics, decision thresholds, or testing notes, then export a CSV scorecard or editable DOCX differentiation brief.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Observable Differentiation Signals",
          heading: "What Makes This Information Gain Scorer Practical",
          intro:
            "Instead of giving you an opaque 'originality %', every dimension points to exact phrases, entities, or structural blocks you can improve immediately.",
          items: [
            {
              title: "Net-New Entity & Subheading Diffing",
              body: "Highlights named entities, technical concepts, and H2/H3 angles present in your draft that competing articles miss completely.",
              accent: "blue",
            },
            {
              title: "Quantitative & First-Hand Proof Audit",
              body: "Checks whether claims are backed by percentages, sample sizes, tables, and concrete testing observations rather than vague advice.",
              accent: "emerald",
            },
            {
              title: "AI-Cliché Filler Detection + DOCX Brief",
              body: "Flags overused LLM boilerplate phrases ('in today's fast-paced digital landscape') and exports an editable Word brief for writers.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "6-Dimension Differentiation Matrix",
          heading: "The 6 Observable Information Gain Signals Audited in 2026",
          intro:
            "Use this matrix to turn a commodity outline into a citation-worthy resource.",
          headers: [
            "Information Gain Dimension",
            "What Commodity Pages Do",
            "High-Gain 2026 Upgrade",
            "Citation & UX Payoff",
          ],
          rows: [
            [
              "1. Net-New Named Entities",
              "Repeat only the top 5 obvious terms from competitor headers",
              "Introduce adjacent tools, standards, failure modes, and sub-entities",
              "Expands semantic depth and long-tail query matching",
            ],
            [
              "2. Quantitative Data & Metrics",
              "Use vague words like 'faster', 'cheaper', or 'very effective'",
              "Cite exact thresholds, percentages, test counts, and cost comparisons",
              "Gives AI Overviews and journalists quotable facts",
            ],
            [
              "3. First-Hand Testing Proof",
              "Summarize third-party docs without ever running the workflow",
              "Include 'we tested', real trade-offs, screenshots, and edge-case logs",
              "Proves authentic Experience (E-E-A-T) AI cannot fabricate",
            ],
            [
              "4. Structured Tables & Exhibits",
              "Bury comparisons inside dense 400-word text walls",
              "Present side-by-side decision matrices, checklists, and clear specs",
              "Increases scannability and structured snippet extraction",
            ],
            [
              "5. Unique H2/H3 Subheadings",
              "Clone the exact 6 H2 headings of the #1 ranking article",
              "Add follow-up questions readers ask next (costs, migration, gotchas)",
              "Captures follow-up query fan-out in AI Mode and PAA",
            ],
            [
              "6. Zero AI-Cliché Filler",
              "Pad word count with generic intros and robotic transitions",
              "Lead directly with concrete answers, caveats, and verifiable steps",
              "Raises trust and keeps readers engaged past the fold",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Originality Playbook",
          heading: "How to Build Genuine Information Gain Without Fluff",
          practicesTitle: "High-Leverage Ways to Add Unique Value",
          practices: [
            {
              title: "Cover Consensus First, Then Add Your Unique Angle",
              body: "Don't skip foundational answers just to be different. Satisfy the core query concisely, then earn the click and citation with proprietary data, contrarian trade-offs, or step-by-step proofs.",
            },
            {
              title: "Anticipate the Reader's Next Follow-Up Question",
              body: "Google's Information Gain patent centers on what users need next. Adding a 'When NOT to use this' or 'Common failure modes' H2 solves the exact follow-up searchers type next.",
            },
            {
              title: "Run Micro-Experiments Even Without Big Budgets",
              body: "You don't need a 10,000-person survey—testing 10 real URLs, benchmarking 5 tools, or auditing 25 real examples creates genuine first-party data no competitor owns.",
            },
            {
              title: "Pair Original Insights With Clear Source Attribution",
              body: "Label your sample size, date, and methodology beside every statistic so readers and AI engines can verify provenance.",
            },
          ],
          mistakesTitle: "Common Originality Traps to Avoid",
          mistakes: [
            "Adding random off-topic trivia just to inflate 'net-new entities'—irrelevant tangents dilute topical focus.",
            "Fabricating fake statistics or 'we tested' claims you didn't actually run, which destroys brand trust and E-E-A-T.",
            "Assuming longer word count equals higher Information Gain—500 sharp words with original data beat 3,000 words of recycled fluff.",
            "Ignoring competitor gaps entirely and missing core subtopics searchers expect on page one.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: Creating Helpful, Reliable, People-First Content",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Non-Commodity AI SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Scorer",
          heading: "Six Content Differentiation Workflows",
          items: [
            {
              title: "Upgrading AI-Assisted First Drafts",
              body: "Spot where an LLM draft merely echoed web consensus and pinpoint exact spots to inject first-hand data and examples.",
            },
            {
              title: "Beating Stagnant Page-2 Rankings",
              body: "Compare your stuck article against top-3 competitors to see why Google has no reason to swap you into the top spots yet.",
            },
            {
              title: "Winning AI Overview & Perplexity Citations",
              body: "Add unique benchmarks, decision tables, and follow-up answers that synthesized AI responses can't get from other URLs.",
            },
            {
              title: "Product Review & Comparison Guides",
              body: "Ensure reviews feature concrete measurements, real testing notes, and structured spec tables rather than rewritten spec sheets.",
            },
            {
              title: "Editorial Team QA & Writer Briefs",
              body: "Export DOCX differentiation briefs before publication so writers know which unique proof points are required.",
            },
            {
              title: "Quarterly Content Refresh Sprints",
              body: "Audit aging guides and inject fresh 2026 data, updated benchmarks, and new edge cases to reclaim lost clicks.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Turn Differentiation Insights Into Publication-Ready Upgrades",
          description:
            "Use On-Page Studio to audit your page's full technical and semantic health, then jump into the AI Content Writer to add structured tables, edge cases, and sharper sections.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Combine Information Gain audits with full on-page checks",
            "Draft high-value comparison tables and follow-up sections",
            "Keep your entire content upgrade pipeline in one studio",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Originality Audits With 6 Related Free Tools",
          intro:
            "Cover expected competitor entities first, then prove your unique value with strong E-E-A-T and extractable passages.",
          tools: [
            {
              slug: "semantic-entity-gap-analyzer",
              label: "Semantic Entity Gap Analyzer",
              why: "Identify core entities top competitors cover so you satisfy baseline consensus before layering in net-new insights.",
            },
            {
              slug: "eeat-content-auditor",
              label: "E-E-A-T Content Auditor",
              why: "Audit 20 observable Experience, Expertise, Authoritativeness, and Trust signals backing your original claims.",
            },
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Verify crawler access, answer-first structure, and sourcing cues so AI engines can cite your unique data.",
            },
            {
              slug: "content-evidence-review",
              label: "Content Evidence Review",
              why: "Spot unsupported claims in your draft that need primary citations, sample sizes, or methodology notes.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Format your unique findings into 45–58 word definitions, step lists, and tables ready for Position Zero.",
            },
            {
              slug: "seo-originality-plagiarism-checker",
              label: "SEO Originality & Plagiarism Checker",
              why: "Verify phrasing originality and spot unintended overlap with competing pages before publishing.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Non-Commodity Content & Original Angles",
          intro:
            "Use structured prompts to surface blind spots competitors missed, design comparison tables, and strip out generic AI fluff.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Transform raw first-party data and testing notes into citation-ready tables, statistics blocks, and direct answers.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Compare my outline against standard consensus on [Topic] and propose 4 high-gain follow-up sections covering edge cases and trade-offs...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Eliminate robotic AI clichés and replace vague paragraphs with concrete thresholds, steps, and decision matrices.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Strip all generic filler from this draft and flag every claim that needs a specific number, example, or first-hand observation...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Depth Prompts",
              desc: "Plan follow-up subtopics that anticipate what readers search next—building real depth across your entire cluster.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "List the 8 most common follow-up questions practitioners ask after reading a basic guide on [Topic], grouped by funnel stage...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Stand Out in a World of Recycled AI Content",
          intro:
            "Learn how original exhibits, entity depth, and ranking diagnostics work together to win competitive SERPs.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Adding Real Information Gain",
              summary:
                "Build content briefs that bake first-party proof, unique angles, and structured tables into every article.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings After Content Upgrades",
              summary:
                "Measure whether adding original benchmarks and removing filler lifts page-two articles onto page one.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Tools for Editorial Quality & Originality",
              summary:
                "Combine Information Gain, E-E-A-T, and citation readiness checks into one repeatable pre-publish workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Information Gain & Originality Auditor FAQ"
        faqs={faqs}
      />
    </>
  );
}
