import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import Client from "@/features/keyword-density/Client";

const pageUrl = "https://doitwithai.tools/tools/keyword-density-checker";
const title =
  "Free Keyword Density & Phrase Coverage Checker | On-Page SEO Tool";
const description =
  "Check 1-to-4 word phrase frequency, target keyword placement across title, H1, and body thirds, and in-context passage repetition. Export clean CSV coverage reports.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Keyword Density Checker",
  category: "SEO · Content Editing",
  ctaText: "Count. Inspect. Edit.",
  features: "Phrase Counts,Context Highlights,Live Counts",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "keyword density checker",
    "phrase frequency analyzer",
    "n-gram keyword counter",
    "keyword stuffing checker",
    "on-page seo phrase coverage",
    "keyword placement checker",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Keyword Density & Phrase Coverage Checker",
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Keyword Density & Phrase Coverage Checker",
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
    question: "Is there an ideal keyword density percentage for Google SEO in 2026?",
    answer:
      "No. Google does not use a fixed target keyword density percentage, and modern semantic search evaluates topical depth, entities, and search intent rather than exact string counts. As a practical editorial guardrail, keeping your primary phrase around 0.5% to 1.5% while flagging anything above 2.5% to 3% helps catch robotic repetition without forcing unnatural edits.",
  },
  {
    question: "How is keyword density calculated for 1-to-4 word phrases?",
    answer:
      "Every normalized match of a 1-, 2-, 3-, or 4-word phrase counts as one occurrence and is divided by total source words × 100. Capitalization is normalized, internal commas do not split a phrase, and sentence boundaries or line breaks end multi-word spans.",
  },
  {
    question: "Does keyword coverage measure full topical completeness?",
    answer:
      "No. Exact phrase coverage shows whether your target terms appear cleanly and without clustering, while synonyms, related entities, and clear explanations carry much of your semantic relevance. Pair this checker with an entity gap audit for full topical coverage.",
  },
  {
    question: "How is beginning, middle, and end distribution measured?",
    answer:
      "Your article body is split into three equal thirds by word-token position. Each phrase match is mapped to the third where it begins so you can immediately see whether mentions bunch up in the intro or stay balanced across the draft.",
  },
  {
    question: "Do optional Title, Meta Description, and H1/H2 fields change my body density score?",
    answer:
      "No. Optional Title, Meta Description, H1, and H2–H3 inputs are audited separately for strategic placement coverage and never inflate or distort your body word count denominator.",
  },
  {
    question: "What does the English stop-word filter change?",
    answer:
      "Enabling the stop-word filter hides discovered n-grams that begin or end with common function words (like 'the', 'and', or 'of') so meaningful topical phrases surface first. It never alters your total word count or supplied target phrase counts.",
  },
  {
    question: "What data is included when I export a CSV report?",
    answer:
      "Your UTF-8 CSV download records every target phrase's count, density percentage, beginning/middle/end distribution, optional field placement checks, and the top discovered 1-to-4 word n-grams.",
  },
];

export default function Page() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Keyword Density & Phrase Coverage Checker",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Instant 1-to-4 word n-gram frequency analysis in your browser",
          "Target keyword placement checks across Title, Meta Description, H1, and H2–H3",
          "Beginning, middle, and end body distribution breakdown",
          "In-context paragraph match highlighting to catch localized stuffing",
          "Stop-word toggle without distorting total word counts",
          "One-click UTF-8 CSV export for editorial QA",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to check keyword density and phrase coverage without over-optimizing",
        description:
          "Audit exact phrase frequency, strategic placement, and paragraph-level repetition before publishing.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste your article draft and target phrases",
            text: "Paste your full draft into the editor and enter your primary and secondary target keywords (one per line), plus optional Title, Meta Description, and heading fields.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect placement, body thirds, and top n-grams",
            text: "Confirm your core phrase appears naturally in the Title, H1, and opening third, then scan 1-to-4 word discovered n-grams for unintended repetition.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Highlight matches in context and export QA notes",
            text: "Click any phrase to highlight its exact occurrences in your draft, rewrite crowded paragraphs with natural synonyms, and export a CSV report if needed.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Keyword Density Checker", item: pageUrl },
        ].map((v, i) => ({ "@type": "ListItem", position: i + 1, ...v })),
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
        slug="keyword-density-checker"
        title="Keyword Density Checker & Phrase Coverage Analyzer"
        description="Paste your article draft to inspect 1-to-4 word phrase frequency, check target keyword placement across title, H1, and body thirds, and spot over-repeated passages in context."
        categoryLabel="On-Page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <Client />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="keyword-density-checker"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Semantic On-Page SEO",
          heading: "How Should You Use Keyword Density in Modern SEO?",
          body: "Keyword density is the percentage of times a phrase appears in your draft—calculated as (occurrences ÷ total words) × 100. Google has no magic ideal percentage; instead of chasing a rigid number, use density as an editorial guardrail (roughly 0.5%–1.5% for a primary phrase, flagging anything above 2.5%–3%) to verify clear placement in your title, H1, and intro while catching accidental paragraph-level stuffing.",
        }}
        workflow={{
          eyebrow: "3-Step Editorial QA Workflow",
          heading: "Inspect Phrase Coverage, Distribution & Context in Seconds",
          intro:
            "A whole-article percentage can hide four awkward repetitions packed inside one paragraph. Follow this three-step check before hitting publish.",
          steps: [
            {
              num: "1",
              title: "Paste Draft & Target Terms",
              body: "Drop in your article text, add your primary and supporting phrases (one per line), and optionally include your Title Tag, Meta Description, H1, and H2–H3 headings.",
            },
            {
              num: "2",
              title: "Review Placement & Body Thirds",
              body: "Check whether key phrases appear in high-signal zones (Title, H1, first third) and toggle 1-to-4 word n-grams with stop-word filtering to spot accidental crutch phrases.",
            },
            {
              num: "3",
              title: "Highlight in Context & Polish",
              body: "Click any phrase row to highlight every occurrence directly inside your passages, replace stiff repetitions with natural variations or entities, and export a clean CSV.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Context Over Arbitrary Percentages",
          heading: "What Makes This Phrase Coverage Checker Different",
          intro:
            "Legacy density counters dump a raw word count with zero context. This analyzer shows where phrases land, how they cluster, and how they read in real sentences.",
          items: [
            {
              title: "In-Context Passage Highlighting",
              body: "Click any target or discovered phrase to spotlight every match across your draft so you can evaluate readability and tone before rewriting a single sentence.",
              accent: "blue",
            },
            {
              title: "Separate Field & Thirds Tracking",
              body: "Audits optional Title, Meta Description, H1, and H2–H3 coverage alongside beginning/middle/end body distribution without skewing your body word count.",
              accent: "emerald",
            },
            {
              title: "Consistent Token Normalization",
              body: "Normalizes casing, keeps hyphenated terms like \"on-page\" intact, allows internal commas, and stops multi-word spans at sentence boundaries for accurate n-gram counts.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Placement & Token Reference",
          heading: "Strategic Keyword Placement & Normalization Rules (2026)",
          intro:
            "Where a phrase appears—and whether surrounding copy covers related entities—matters far more than repeating an exact string twenty times.",
          headers: [
            "On-Page Zone / Pattern",
            "Recommended Target",
            "Why It Matters for Search & Readers",
            "What to Watch Out For",
          ],
          rows: [
            [
              "Title Tag & H1 Heading",
              "1 natural exact or close match",
              "Sets immediate topical relevance for Google, AI Overviews, and SERP click-through",
              "Never repeat the same phrase twice inside a single title tag or H1",
            ],
            [
              "Opening Third (First 100–150 Words)",
              "1 clear mention answering the core query",
              "Confirms search intent immediately for readers and answer-engine extractors",
              "Avoid burying the topic behind generic throat-clearing intros",
            ],
            [
              "Body Copy (Primary Phrase)",
              "~0.5%–1.5% editorial range (natural flow)",
              "Reinforces topic consistency across beginning, middle, and end thirds",
              "Flag >2.5%–3% or 3+ repeats inside a single paragraph as potential stuffing",
            ],
            [
              "H2–H3 Subheadings & Body Entities",
              "Semantic variations & subtopic phrases",
              "Expands topical coverage for NLP models without sounding repetitive",
              "Forcing the exact head keyword into every H2 reads like spam",
            ],
            [
              "Token Normalization (Hyphens & Stops)",
              "Case-insensitive; stops at periods/line breaks",
              "Ensures \"AI Tools\" and \"ai tools\" merge cleanly while preventing false cross-sentence phrases",
              "Stop-word toggle cleans discovered n-grams without altering total word count",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 On-Page Editing Playbook",
          heading: "Smart Phrase Optimization vs. Outdated Stuffing Habits",
          practicesTitle: "What Works for Semantic Search & Readability",
          practices: [
            {
              title: "Prioritize Placement Over Raw Frequency",
              body: "One natural mention in the Title, H1, intro, and a relevant H2 outperforms stuffing the same exact string twelve times in body paragraphs.",
            },
            {
              title: "Replace Repeated Strings With Related Entities",
              body: "When a phrase clusters too densely in one section, swap extra repeats for concrete attributes, synonyms, metrics, or process terms that deepen topical authority.",
            },
            {
              title: "Audit AI-Assisted Drafts for Crutch Phrases",
              body: "AI drafts frequently over-repeat the same 2-word and 3-word phrases across consecutive paragraphs. Use the 2-gram and 3-gram tabs to spot and vary them fast.",
            },
            {
              title: "Check Beginning, Middle & End Balance",
              body: "Use the thirds breakdown to verify your topic stays anchored through the conclusion without front-loading all mentions into the first 200 words.",
            },
          ],
          mistakesTitle: "Outdated Density Traps to Avoid",
          mistakes: [
            "Trying to force every article to hit an arbitrary 2% or 3% exact-match score regardless of length or natural phrasing.",
            "Breaking grammar to insert awkward exact-match keywords (like \"best plumber Chicago cheap\") instead of writing natural prose.",
            "Ignoring multi-word n-grams—repeating a 3-word phrase 15 times can sound robotic even when single-word density looks modest.",
            "Assuming exact phrase coverage equals topical completeness without checking missing semantic entities and user questions.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/essentials/spam-policies#keyword-stuffing",
          sourceLabel: "Google Search Central: Spam Policies on Keyword Stuffing",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Read Our On-Page & Semantic SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Checker",
          heading: "Six Everyday Workflows for Writers & SEO Editors",
          items: [
            {
              title: "Pre-Publish Editorial QA",
              body: "Run a 30-second check on every draft to confirm Title, H1, and intro alignment before moving articles into your CMS.",
            },
            {
              title: "De-Stuffing Legacy SEO Posts",
              body: "Clean up older articles written during the exact-match era by spotting over-repeated 2- and 3-word phrases in context.",
            },
            {
              title: "Polishing AI-Generated Drafts",
              body: "Catch repetitive phrasing patterns that LLMs introduce across adjacent paragraphs and replace them with sharper, varied copy.",
            },
            {
              title: "Landing Page & SaaS Copy Audits",
              body: "Verify that hero headlines, feature blocks, and FAQs reinforce core commercial terminology without sounding mechanical.",
            },
            {
              title: "Agency Writer Guidelines & Handoffs",
              body: "Export a UTF-8 CSV coverage summary alongside edited drafts to document phrase placement and distribution for clients.",
            },
            {
              title: "Content Refresh & Update Sprints",
              body: "Compare updated sections against new secondary keywords so refreshed posts reflect current search terminology naturally.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Go Beyond Density: Audit Full On-Page SEO & Rewrite Naturally",
          description:
            "Combine phrase coverage with full-page SEO scoring, heading audits, and human-sounding rewrites inside DoItWithAI Studio.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit headings, metadata, links & content depth together",
            "Rewrite repetitive paragraphs while preserving key entities",
            "Keep your entire SEO editing workflow in one workspace",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your On-Page QA With 6 Related Free Tools",
          intro:
            "Density is only one signal—pair this analyzer with entity coverage, readability, and SERP preview checks for high-performing pages.",
          tools: [
            {
              slug: "semantic-entity-gap-analyzer",
              label: "Semantic Entity Gap Analyzer",
              why: "Find missing concepts and related entities so you build real topical depth instead of repeating one exact phrase.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Score your entire page's headings, structure, metadata, and AI-readiness in one comprehensive audit.",
            },
            {
              slug: "readability-checker",
              label: "Readability Checker",
              why: "Ensure your keyword edits keep sentence length, grade level, and flow crisp and easy to scan.",
            },
            {
              slug: "search-intent-checker",
              label: "Search Intent Checker",
              why: "Confirm your draft matches the exact format and funnel intent Google rewards before fine-tuning phrasing.",
            },
            {
              slug: "meta-title-generator",
              label: "Meta Title Generator",
              why: "Craft pixel-safe, high-CTR title tags that front-load your primary phrase naturally without truncation.",
            },
            {
              slug: "meta-description-generator",
              label: "Meta Description Generator",
              why: "Write compelling search snippets that include your core phrase naturally and earn higher click-through rates.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Natural, Semantic On-Page Copy",
          intro:
            "Use structured prompts to weave target phrases and supporting entities into your drafts without triggering keyword-stuffing signals.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Refine H1s, introductions, and body sections so target keywords read naturally while covering every subtopic.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Rewrite this paragraph to remove duplicate mentions of [primary keyword], replacing extra repeats with concrete entities and examples...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Structure clear definitions, comparison tables, and entity-rich passages that both Google and AI answer engines cite.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Turn this keyword-heavy section into a concise 50-word direct answer followed by supporting facts and semantic variations...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "KEYWORD RESEARCH",
              title: "Keyword Research & Semantic Expansion Prompts",
              desc: "Generate natural secondary phrases, questions, and modifier variations so your draft never leans on a single repetitive string.",
              image: "/prompts/keyword-research-prompts-hero-v2.webp",
              snippet:
                "List 15 semantic variations, related entities, and natural reader questions to support [primary keyword] without exact-match stuffing...",
              href: "/prompts/keyword-research-prompts",
              cta: "Open Keyword Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Master Semantic On-Page Optimization",
          intro:
            "Learn how modern on-page structure, entity coverage, and ranking diagnostics fit together.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Briefs, Entities & Placement",
              summary:
                "Turn target keyword lists into natural, high-ranking drafts with clear heading hierarchy and balanced phrase placement.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings After On-Page Edits",
              summary:
                "Measure whether de-stuffing, improved introductions, and semantic enrichments lift impressions and click-through rates.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Essential Free AI SEO Tools for Faster Editorial QA",
              summary:
                "Combine phrase coverage, readability, entity gaps, and SERP previews into a 5-minute pre-publish checklist.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Keyword Density & Phrase Coverage FAQ"
        faqs={faqs}
      />
    </>
  );
}
