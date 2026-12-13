import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import FaqSchemaValidatorClient from "@/features/faq-schema-validator/FaqSchemaValidatorClient";

const pageUrl = "https://doitwithai.tools/tools/faq-schema-validator";
const title = "Free FAQ Schema Validator & AI Visibility Optimizer";
const description =
  "Validate, repair, and optimize your FAQPage, Product, and WebApplication JSON-LD schema markup—checking Schema.org syntax, 40–55 word concise answers, and unified @graph entities.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Free FAQ Schema Validator & AI Visibility Optimizer",
  category: "AI SEO · Structured Data & AI Search Citations",
  ctaText: "Validate. Repair. Cite.",
  features: "FAQPage JSON-LD Validator,Product + FAQ @graph,40-55w AI Answer Check",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "faq schema validator",
    "faqpage json-ld validator",
    "product faq schema graph",
    "faq schema optimizer ai search",
    "schema.org faqpage checker",
    "json-ld faq repair tool",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630 }],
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
    question: "Did Google retire FAQ rich results in 2026, and is FAQPage schema still valid?",
    answer:
      "Yes—Google retired classic FAQ rich-result dropdowns in May 2026 (ending Search Console FAQ reporting in June 2026). However, FAQPage remains completely valid Schema.org vocabulary that causes zero harm, clarifies Q&A structure for non-Google crawlers and AI retrieval systems, and pairs cleanly with active Product or Article graphs when matching visible FAQs.",
  },
  {
    question: "What does this FAQ Schema Validator check and repair?",
    answer:
      "It checks strict Schema.org JSON-LD syntax (@context https://schema.org, @type: FAQPage, mainEntity Question/Answer array, and XSS < escaping) alongside answer conciseness—flagging bloated answers outside the crisp 40–55 word window and repairing raw JSON-LD or plain Q:/A: pairs.",
  },
  {
    question: "How do I combine Product or WebApplication schema with FAQPage in @graph?",
    answer:
      "Choose 'FAQPage + Product (@graph)' or 'FAQPage + WebApplication (@graph)' in the workspace to merge active Google rich-result nodes (such as Product Offer price, currency, availability, and ratings) with your visible Q&As inside one clean JSON-LD script.",
  },
  {
    question: "What is the ideal length for acceptedAnswer.text and visible FAQ copy?",
    answer:
      "Aim for 40 to 55 clear, factual words per answer—leading the first sentence with a direct verdict and at least one concrete specification, threshold, or step so both human skimmers and AI answer systems parse it cleanly.",
  },
  {
    question: "Why does the validator standardize http://schema.org to https://schema.org?",
    answer:
      "Modern Schema.org validators and structured data parsers standardize on 'https://schema.org' and expect all embedded canonical URLs and Offer links to use absolute HTTPS paths.",
  },
  {
    question: "When should I remove FAQPage schema from a page?",
    answer:
      "Remove FAQPage markup if the Q&As are no longer visible on the rendered page, or if a thin FAQ block was stuffed onto the page solely to chase old SERP dropdowns. Keep it only for genuinely helpful, visible buyer or reader questions.",
  },
];

export default function FaqSchemaValidatorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools FAQ Schema Validator & AI Visibility Optimizer",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Validate and repair FAQPage JSON-LD syntax, @context HTTPS normalization, and XSS escaping",
          "Build unified @graph blocks combining FAQPage with Product or WebApplication nodes",
          "Convert plain Q: / A: text pairs directly into spec-compliant Schema.org JSON-LD",
          "Check acceptedAnswer.text conciseness against a 40–55 word direct-answer benchmark",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to validate and optimize FAQPage and Product @graph schema",
        description:
          "Validate JSON-LD syntax, calibrate concise visible Q&A answers, and build a combined @graph in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your topic, canonical URL, and @graph mode",
            text: "Provide the page topic and HTTPS canonical URL, then choose Standalone FAQPage, FAQPage + Product, or FAQPage + WebApplication.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Paste existing JSON-LD or plain Q: / A: pairs",
            text: "Load broken JSON-LD to repair syntax and HTTPS @context issues, or paste plain Q&A text to auto-generate valid mainEntity objects.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Refine 40–55 word answers and embed with visible HTML parity",
            text: "Tighten verbose answers into direct factual statements, copy the validated <script type='application/ld+json'> tag, and ensure 100% parity with visible FAQs.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "FAQ Schema Validator & AI Visibility Optimizer", item: pageUrl },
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
        slug="faq-schema-validator"
        title="Free FAQ Schema Validator & AI Visibility Optimizer"
        description="Validate, repair, and optimize your FAQPage, Product, and WebApplication JSON-LD markup—checking 40–55 word AI Overview answer lengths, Schema.org syntax, and unified @graph entities."
        categoryLabel="STRUCTURED DATA STUDIO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <FaqSchemaValidatorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="faq-schema-validator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · Late-2026 FAQPage Reality & Q&A Structure",
          heading: "How Should You Use FAQPage Schema After Google's May 2026 Change?",
          body: "Google permanently retired classic FAQ SERP dropdowns on May 7, 2026—so never add bloated FAQs just for old accordions. However, valid FAQPage JSON-LD paired with active Product, Article, or WebApplication @graph nodes still gives non-Google crawlers and AI retrieval pipelines crisp, 40–55 word Q&A pairs when every answer matches visible page HTML.",
        }}
        workflow={{
          eyebrow: "3-Step FAQ Schema Workflow",
          heading: "Repair Broken JSON-LD & Build Unified @graph Markup Fast",
          intro:
            "Validate syntax, normalize HTTPS @context URLs, tighten wordy answers, and merge active Product or WebApplication entities in one pass.",
          steps: [
            {
              num: "1",
              title: "Choose Standalone or Combined @graph",
              body: "Enter your topic and canonical URL, then select Standalone FAQPage, FAQPage + Product, or FAQPage + WebApplication.",
            },
            {
              num: "2",
              title: "Paste Raw JSON-LD or Q: / A: Pairs",
              body: "Repair malformed JSON-LD blocks automatically or convert plain-text questions and answers straight into valid mainEntity arrays.",
            },
            {
              num: "3",
              title: "Calibrate Answers & Verify Visible Parity",
              body: "Keep each acceptedAnswer.text concise (40–55 factual words), copy the escaped <script> block, and confirm 100% match with visible HTML.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Syntax + Concise Answer QA",
          heading: "Why Teams Use This FAQ Schema & @graph Validator",
          intro:
            "Combines strict Schema.org JSON-LD validation with practical answer-clarity checks and active Product/WebApplication graph wiring.",
          items: [
            {
              title: "Automatic Syntax & HTTPS @context Repair",
              body: "Fixes common broken quotes, upgrades http://schema.org to https://schema.org, and escapes '<' safely for inline script tags.",
              accent: "blue",
            },
            {
              title: "Unified Product + WebApp @graph Builder",
              body: "Pairs FAQPage with active Google rich-result nodes (Product Offer price, stock, ratings, or WebApplication details) in a single graph.",
              accent: "emerald",
            },
            {
              title: "40–55 Word Direct-Answer Calibration",
              body: "Flags rambling 200-word FAQ answers so your visible Q&As stay crisp, scannable, and easy for readers and AI parsers to quote.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Implementation Matrix",
          heading: "Comparing FAQ & Q&A Markup Approaches in Late 2026",
          intro:
            "Choose the cleanest setup for your page type—prioritizing active rich results and genuine reader utility.",
          headers: [
            "Implementation Pattern",
            "Google SERP & AI Parsing Reality",
            "Best Page Type",
            "Maintenance Rule",
          ],
          rows: [
            [
              "Product / WebApp + FAQPage (@graph)",
              "Product/Offer remains eligible for active Google rich results; FAQPage structures buyer Q&As",
              "E-commerce product pages, SaaS pricing, and free web tools",
              "Generate from the same CMS data so prices and Q&As never drift",
            ],
            [
              "Standalone FAQPage JSON-LD (40–55w)",
              "No Google SERP dropdown (retired May 2026); valid Schema.org for Bing & AI parsers",
              "Long-form guides, tutorials, and documentation FAQs",
              "Keep only genuine reader questions visible on the page",
            ],
            [
              "Visible Semantic HTML Q&As Only",
              "Fully readable by Google AI Overviews and LLMs (Google confirms schema is not required for AIO)",
              "Lightweight posts or pages where CMS restricts custom JSON-LD",
              "Use clear H3 questions + 45-word direct lead answers",
            ],
            [
              "Hidden or Thin Spam FAQ Markup",
              "Risks Google structured data manual action with zero user benefit",
              "Avoid on all pages",
              "Delete orphaned FAQ schema whenever visible Q&As are removed",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Honest FAQ Schema Playbook",
          heading: "Smart FAQ Markup Practices vs. Outdated 2023 Habits",
          practicesTitle: "What Still Pays Off in Late 2026",
          practices: [
            {
              title: "Keep Visible FAQs Focused on Real Buyer & Reader Objections",
              body: "Write 4–6 genuinely helpful questions users actually ask (pricing, limits, compatibility, edge cases)—great visible Q&As convert users and feed People Also Ask.",
            },
            {
              title: "Pair FAQPage With Active Rich-Result Types in @graph",
              body: "Because Google retired FAQ dropdowns in May 2026, anchor your @graph around active types like Product, Article, Organization, or BreadcrumbList.",
            },
            {
              title: "Lead Every Answer With a Direct 40–55 Word Fact",
              body: "Skip 'That's a great question!' filler. Open immediately with 'Yes—...' or 'No—...' followed by one concrete metric, rule, or step.",
            },
            {
              title: "Maintain 100% Parity Between Visible HTML and JSON-LD",
              body: "Every Question and acceptedAnswer.text in your script must match the visible page copy so crawlers never flag deceptive markup.",
            },
          ],
          mistakesTitle: "Outdated FAQ Schema Mistakes to Avoid",
          mistakes: [
            "Expecting FAQPage schema to display expandable Google SERP accordions (permanently retired May 7, 2026) or testing it in Google Rich Results Test for FAQ eligibility.",
            "Stuffing 15 thin, repetitive SEO questions onto a landing page purely to inflate schema size.",
            "Leaving stale or hidden FAQPage JSON-LD in page headers after redesigning the visible FAQ section.",
            "Embedding unescaped HTML tags or broken quotes inside acceptedAnswer.text that invalidate the entire @graph script.",
          ],
          sourceUrl: "https://developers.google.com/search/updates",
          sourceLabel: "Google Search Central: Official Documentation Updates",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore 2026 AEO & Structured Data Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Validator",
          heading: "Six Practical FAQ & @graph Optimization Workflows",
          items: [
            {
              title: "E-Commerce Product Page Q&A Upgrades",
              body: "Combine active Product Offer/Rating schema with concise shipping, warranty, and sizing Q&As in one @graph.",
            },
            {
              title: "SaaS Pricing & Feature Objection FAQs",
              body: "Pair WebApplication/SoftwareApplication markup with crisp 40–55 word answers on billing, limits, and security.",
            },
            {
              title: "Repairing Legacy Broken FAQ JSON-LD",
              body: "Paste malfunctioning CMS plugin scripts to fix syntax errors, upgrade http://schema.org, and strip bloated text.",
            },
            {
              title: "Converting Plain Q&A Copy to JSON-LD",
              body: "Turn approved writer Q: / A: pairs directly into clean, escaped <script type='application/ld+json'> markup.",
            },
            {
              title: "Post-May 2026 Schema Hygiene Audits",
              body: "Audit older FAQ blocks to remove thin filler, confirm visible parity, and validate against Schema.org standards.",
            },
            {
              title: "AI Retrieval & Help Center Documentation",
              body: "Structure clean Question/Answer pairs across product docs so both human readers and AI assistants locate exact specs fast.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Audit Full Page Schema & Draft Crisp Q&A Blocks in Studio",
          description:
            "Open On-Page Studio to inspect your live JSON-LD and visible-HTML alignment across the whole page, or draft sharper FAQ sections in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Check visible FAQs and JSON-LD alignment in one audit",
            "Write concise 40–55 word direct answers without fluff",
            "Combine technical schema QA with editorial polishing",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Q&A & Schema Stack With 6 Related Free Tools",
          intro:
            "Brainstorm high-intent questions, build full 16-type schema graphs, debug live JSON-LD, and optimize answer passages.",
          tools: [
            {
              slug: "ai-faq-generator",
              label: "AI FAQ Generator",
              why: "Brainstorm high-intent buyer and People Also Ask questions before formatting and validating your FAQ JSON-LD.",
            },
            {
              slug: "schema-markup-generator",
              label: "Schema Markup Generator",
              why: "Generate deterministic JSON-LD for active 2026 rich-result types like Product, Article, Organization, and BreadcrumbList.",
            },
            {
              slug: "structured-data-validator",
              label: "Structured Data Validator",
              why: "Inspect every JSON-LD script and nested entity across a live URL to catch syntax or date errors.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Calibrate 45–58 word lead definitions, step lists, and comparison tables beneath your page's main H2s.",
            },
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Audit crawler rules, snippet controls, opening answer capsules, and sourcing clarity across AI search engines.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Run a complete 8-pillar HTML audit verifying visible copy, headings, and structured data together.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Concise FAQs & Product @graph Markup",
          intro:
            "Copy ready-to-use prompts to tighten verbose FAQ answers into 40–55 word facts and pair them with Product or Article schema.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Rewrite wordy FAQ answers into 40–55 word direct factual blocks backed by concrete metrics and specs.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Rewrite these 5 FAQ pairs for [Topic] so every answer is 40–55 words, opens with a direct factual verdict, and includes 1 concrete spec...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Draft high-converting buyer objection FAQs for Product and SaaS pages without generic filler.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "List the top 5 buyer objections for [Product] and write concise, honest 45-word answers matching our visible pricing and specs...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "SEARCH INTENT",
              title: "ChatGPT Prompts for Search Intent Mapping",
              desc: "Surface the exact follow-up questions readers ask next so every FAQ earns its place on the page.",
              image: "/prompts/search-intent-prompts-hero.webp",
              snippet:
                "Identify 6 real follow-up questions searchers ask after reading a guide on [Keyword], avoiding basic definitions already covered in H2s...",
              href: "/prompts/chatgpt-prompts-for-search-intent",
              cta: "Open Intent Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Adapt Your Structured Data & Q&A Strategy for 2026",
          intro:
            "Learn how clean Q&A UX, active rich-result schema, and Search Console diagnostics work together.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Structuring High-Value FAQs",
              summary:
                "Turn real customer objections and follow-up intent into crisp visible FAQs and valid @graph markup.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Post-Deprecation CTR Shifts",
              summary:
                "Track organic impressions and clicks as Google transitions from legacy SERP features to AI search.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser SEO Tools for Structured Data & AEO QA",
              summary:
                "Combine FAQ validation, full schema generation, and citation readiness checks in one free stack.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="FAQ Schema Validator & AI Visibility FAQ"
        faqs={faqs}
      />
    </>
  );
}
