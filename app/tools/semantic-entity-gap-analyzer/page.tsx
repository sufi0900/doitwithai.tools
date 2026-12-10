import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import SemanticEntityGapAnalyzerClient from "@/features/semantic-entity-gap-analyzer/SemanticEntityGapAnalyzerClient";

const pageUrl = "https://doitwithai.tools/tools/semantic-entity-gap-analyzer";
const title =
  "Free Semantic Entity & Competitor Content Gap Analyzer | On-Page SEO Tool";
const description =
  "Compare your article against top-ranking competitor URLs or drafts. Extract missing named entities, domain phrases, and H2/H3 subtopics with CSV and DOCX briefs.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "semantic entity gap analyzer",
    "entity seo checker",
    "competitor content gap tool",
    "nlp entity coverage seo",
    "topical coverage analyzer",
    "semantic seo brief generator",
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
        alt: "Semantic Entity & Competitor Content Gap Analyzer",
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
    question: "What does the Semantic Entity & Competitor Content Gap Analyzer do?",
    answer:
      "It compares your live page or draft against 1 to 3 top-ranking competitor pages to identify named entities, technical phrases, and H2/H3 subheadings that competitors cover while your content misses them—plus terms unique to your draft.",
  },
  {
    question: "How is semantic entity coverage different from keyword density or LSI keywords?",
    answer:
      "Keyword density measures how often a single string repeats, and 'LSI keywords' are an outdated myth. Semantic entity analysis checks whether your page clearly covers the real-world concepts, tools, standards, metrics, and subtopics Google and AI search engines expect for comprehensive topical coverage.",
  },
  {
    question: "What are the 4 entity buckets in the report?",
    answer:
      "Terms are grouped into: (1) Missing Critical Gaps (covered by competitors, 0 mentions on your page), (2) Under-Used Terms (present on your page at less than 45% of competitor frequency), (3) Well-Covered Core Entities, and (4) Unique to You (net-new entities that contribute original Information Gain).",
  },
  {
    question: "Can I compare unpublished drafts without live URLs?",
    answer:
      "Yes. Switch to the 'Compare Pasted Drafts / HTML' tab to paste your unpublished article alongside competitor text and run the entire entity diff directly in your browser.",
  },
  {
    question: "Should I stuff every missing entity into my article?",
    answer:
      "No. Only incorporate entities and subtopics that genuinely serve the reader's search intent. Adding a concise, accurate H2/H3 explanation or comparison table is always far more effective than wedging isolated terms into unrelated sentences.",
  },
  {
    question: "What files can I export from this analyzer?",
    answer:
      "You can download the complete Entity Gap Matrix as a CSV spreadsheet or export an editable Microsoft Word (.docx) Content Optimization Brief with recommended mention ranges for writers.",
  },
];

export default function SemanticEntityGapAnalyzerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Semantic Entity & Competitor Content Gap Analyzer",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Compare your live URL or pasted draft against 1 to 3 ranking competitor pages",
          "Extract capitalized named entities, technical acronyms, and multi-word domain phrases",
          "Classify terms into Missing Critical Gaps, Under-Used (<45%), Well-Covered, and Unique to You",
          "Surface missing competitor H2 and H3 subtopics for complete topical coverage",
          "Export a CSV Entity Gap Matrix or editable Word (.docx) Content Optimization Brief",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to run a semantic entity and competitor content gap analysis",
        description:
          "Compare your draft or live URL against top-ranking competitors, prioritize missing entities and H2 subtopics, and export a writer brief in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your URL or draft alongside 1–3 competitors",
            text: "Load your live webpage URL or paste your draft text, then add up to three top-ranking competitor URLs or excerpts for the same target query.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect the 4 entity buckets and H2/H3 subtopic gaps",
            text: "Review Missing Critical Gaps, Under-Used entities, Well-Covered terms, and Unique to You concepts alongside competitor heading comparisons.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Close meaningful gaps and export your brief",
            text: "Add concise sections or tables for missing concepts that serve reader intent, preserve your unique Information Gain entities, and export CSV or DOCX.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Semantic Entity Gap Analyzer", item: pageUrl },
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
        slug="semantic-entity-gap-analyzer"
        title="Semantic Entity & Competitor Content Gap Analyzer"
        description="Compare your live page URL or draft against top-ranking competitors to find missing named entities, technical phrases, and H2/H3 subtopics—plus see where your content brings unique differentiation."
        categoryLabel="On-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <SemanticEntityGapAnalyzerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="semantic-entity-gap-analyzer"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Semantic SEO & Entity Coverage",
          heading: "What Is Semantic Entity Gap Analysis in SEO?",
          body: "Semantic entity gap analysis compares the real-world concepts, tools, standards, metrics, and subtopics on your page against top-ranking competitors. Because Google and AI answer engines evaluate meaning ('things, not strings') rather than keyword repetition, closing critical entity and H2 gaps signals full topical depth—while preserving your unique entities protects Information Gain.",
        }}
        workflow={{
          eyebrow: "3-Step Entity Diff Workflow",
          heading: "Spot Missing Concepts & Competitor Subtopics in Seconds",
          intro:
            "Move beyond single-keyword counts. Benchmark your conceptual depth directly against the pages already winning page one.",
          steps: [
            {
              num: "1",
              title: "Load Your Page & 1–3 Competitors",
              body: "Enter public URLs or paste unpublished drafts/HTML so the analyzer can extract entities, acronyms, domain phrases, and H2/H3 headings side by side.",
            },
            {
              num: "2",
              title: "Review 4 Entity Coverage Buckets",
              body: "Separate Missing Critical Gaps and Under-Used terms (<45% competitor frequency) from Well-Covered core concepts and terms Unique to You.",
            },
            {
              num: "3",
              title: "Upgrade Sections & Export Brief",
              body: "Turn meaningful gaps into clear subsections, definitions, or tables, then download a CSV Entity Gap Matrix or editable DOCX brief for your writers.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Built for Modern Semantic SEO",
          heading: "Why Editors Use This Entity Gap Analyzer Over Keyword Counters",
          intro:
            "Ranking for hundreds of related long-tail queries requires covering the topic's full conceptual perimeter—without turning prose into keyword soup.",
          items: [
            {
              title: "Named Entity & Domain Phrase Extraction",
              body: "Surfaces people, brands, standards, technical acronyms, and multi-word domain phrases across up to 3 competitors simultaneously.",
              accent: "blue",
            },
            {
              title: "H2/H3 Subtopic Gap Detection",
              body: "Reveals structural subtopics and secondary questions top-ranking pages answer so your outline matches complete search intent.",
              accent: "emerald",
            },
            {
              title: "Unique-to-You Differentiation + DOCX Export",
              body: "Separates consensus gaps from your original entities so you close blind spots without erasing your unique angle—ready to export as CSV or DOCX.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "4-Bucket Coverage Framework",
          heading: "How to Act on Each Semantic Entity Bucket (2026)",
          intro:
            "Not every missing word deserves to be added. Use this decision matrix to prioritize editorial edits that actually improve topical depth.",
          headers: [
            "Entity Bucket",
            "What It Means",
            "Editorial Action",
            "What to Avoid",
          ],
          rows: [
            [
              "1. Missing Critical Gaps",
              "Core concepts or standards cited by competitors with 0 mentions on your page",
              "Add a dedicated H2/H3, clear definition, or table row where it serves reader intent",
              "Dropping bare entity names into random sentences without explaining their relevance",
            ],
            [
              "2. Under-Used Terms (<45%)",
              "Entities you mention briefly while top pages explore them in depth",
              "Expand with concrete examples, thresholds, or how the concept connects to the main topic",
              "Artificially repeating the exact phrase just to match a competitor's count",
            ],
            [
              "3. Well-Covered Core Entities",
              "Baseline topical entities already aligned with SERP consensus",
              "Keep explanations crisp, accurate, and clearly linked to neighboring concepts",
              "Over-editing strong sections and diluting readability",
            ],
            [
              "4. Unique to You",
              "Net-new entities, benchmarks, or edge cases present only in your draft",
              "Highlight and back with first-hand proof—this is your Information Gain edge",
              "Deleting unique insights just because competitors didn't mention them",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Semantic Coverage Playbook",
          heading: "Entity-First SEO Best Practices vs. Outdated Keyword Myths",
          practicesTitle: "How to Build Real Topical Depth",
          practices: [
            {
              title: "Connect Entities With Clear Relationships, Not Lists",
              body: "Search engines map how concepts relate (cost, steps, alternatives, failure modes). Explain why an entity matters to the main subject rather than name-dropping it.",
            },
            {
              title: "Audit Competitor H2s Before Expanding Word Count",
              body: "Missing a whole subtopic (like 'pricing trade-offs' or 'common errors') hurts far more than missing a single synonym. Fix structural subtopic gaps first.",
            },
            {
              title: "Keep Entity Naming Consistent Across Your Cluster",
              body: "Use clear, canonical names for tools, standards, and products across your hub and spoke articles so Knowledge Graph disambiguation stays unambiguous.",
            },
            {
              title: "Pair Consensus Coverage With Unique First-Party Entities",
              body: "Closing critical gaps gets you into the conversation; keeping your Unique-to-You metrics and edge cases earns AI Overview citations and page-one clicks.",
            },
          ],
          mistakesTitle: "Semantic SEO Mistakes to Avoid",
          mistakes: [
            "Chasing 'LSI keyword' checklists or stuffing 40 disconnected terms into a footer paragraph.",
            "Comparing your page against competitors serving a different search intent (e.g., a product page vs. an informational guide).",
            "Copying competitor brand names, outdated years, or irrelevant boilerplate entities into your own brief.",
            "Ignoring internal links—if a missing subtopic deserves 1,000 words of its own, build a spoke page and link to it cleanly.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel: "Google Search Central: Creating Helpful, Reliable, People-First Content",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Semantic SEO & Entity Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Analyzer",
          heading: "Six Practical Semantic Entity Gap Workflows",
          items: [
            {
              title: "Upgrading Stuck Page-2 Articles",
              body: "Diff your #8–#15 ranking URL against the top 3 results to uncover the exact subtopics and entities keeping you off the top fold.",
            },
            {
              title: "Pre-Publish Draft QA",
              body: "Paste unpublished drafts alongside top SERP pages before launch so you publish with full topical depth on day one.",
            },
            {
              title: "Writer Optimization Briefs",
              body: "Export editable DOCX briefs showing writers which missing concepts need clear subsections—without dictating robotic keyword counts.",
            },
            {
              title: "AI Overview & GEO Depth Audits",
              body: "Ensure your guide covers the full entity perimeter AI search engines expect when synthesizing multi-source answers.",
            },
            {
              title: "Hub-and-Spoke Cluster Planning",
              body: "Spot big missing subtopics that deserve dedicated spoke pages rather than bloating a single pillar article.",
            },
            {
              title: "Quarterly Content Refresh Sprints",
              body: "Re-compare aging guides against newer 2026 competitors to catch newly emerging tools, standards, and terminology.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Turn Entity Gaps Into Complete, High-Authority Sections in Studio",
          description:
            "Open On-Page Studio to combine entity checks with full technical and metadata diagnostics, then draft missing subsections directly in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit headings, metadata, and topical depth in one view",
            "Draft concise subsections for missing critical entities",
            "Keep your entire semantic optimization pipeline connected",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Semantic SEO Stack With 6 Related Free Tools",
          intro:
            "Cover expected entities first, verify originality and Knowledge Graph alignment, and format key answers for extraction.",
          tools: [
            {
              slug: "information-gain-auditor",
              label: "Information Gain Auditor",
              why: "Measure how much unique, non-commodity data and entity value your draft adds beyond competitor consensus.",
            },
            {
              slug: "entity-sameas-finder",
              label: "Entity & sameAs Finder",
              why: "Build verified Person and Organization sameAs JSON-LD links to anchor your core entities in Knowledge Graphs.",
            },
            {
              slug: "keyword-density-checker",
              label: "Keyword Density Checker",
              why: "Make sure closing entity gaps never tips your draft into repetitive n-gram stuffing.",
            },
            {
              slug: "topical-map-generator",
              label: "Topical Map Generator",
              why: "Spin large missing subtopics into a structured hub-and-spoke cluster roadmap with internal links.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Run a complete 8-pillar HTML audit with side-by-side Improve mode before publishing updates.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Turn your newly added entity definitions into crisp 45–58 word Position Zero and AI Overview passages.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Semantic Depth & Entity Optimization",
          intro:
            "Use structured prompts to weave missing entities naturally into new subsections, definitions, and comparison tables.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Weave missing domain entities into clear explanations, examples, and tables without sounding stuffed or robotic.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Integrate these missing entities naturally into my draft by proposing 2 concise H3 subsections and 1 comparison table row...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Entity Depth Prompts",
              desc: "Map which missing entities belong inside your current article versus on dedicated spoke pages in your cluster.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Group these 20 missing entities into 'Add to current hub page' vs. 'Create dedicated spoke page' with suggested anchor text...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Turn core entities and relationships into self-contained answer capsules and factual triples AI engines cite easily.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Rewrite each core entity definition in Subject-Predicate-Object clarity so both humans and AI Overviews parse the relationship...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Semantic SEO & Topical Authority in 2026",
          intro:
            "Learn how entity coverage, hub-and-spoke clusters, and ranking diagnostics work together to win modern SERPs.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Mapping Entities & Subtopics",
              summary:
                "Move from raw keyword lists to entity-complete outlines and hub-and-spoke topical authority.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings After Entity Upgrades",
              summary:
                "Track whether closing entity and H2 gaps expands your page's query footprint in Search Console.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Tools for Semantic & On-Page Optimization",
              summary:
                "Pair entity gap diffs with Information Gain, heading audits, and schema validation in one free stack.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Semantic Entity & Competitor Content Gap FAQ"
        faqs={faqs}
      />
    </>
  );
}
