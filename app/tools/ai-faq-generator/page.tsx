import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import FaqGeneratorClient from "@/features/faq-generator/Client";

const pageUrl = "https://doitwithai.tools/tools/ai-faq-generator";
const title = "Free AI FAQ Generator from Text | Source-Backed Answer Drafts";
const description =
  "Generate FAQs from your article or product notes. Compare answers with matched source quotes, identify research gaps, and export reviewed FAQs as Markdown, HTML, or JSON-LD.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "AI FAQ Generator",
  category: "AI SEO · Source-Backed FAQ & AEO Studio",
  ctaText: "Source. Review. Publish.",
  features: "Source Quotes,Research Gaps,Editable FAQ Exports",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "ai faq generator",
    "faq generator from text",
    "source backed faq generator",
    "faqpage json-ld generator",
    "faq section seo 2026",
    "ai overview faq optimization",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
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
    question: "How does this AI FAQ generator ground answers in my source text?",
    answer:
      "It selects passages from the article or product notes you supply and drafts concise questions and answers tied directly to matched source quotes, letting you inspect the full supporting passage before approving any item for export.",
  },
  {
    question: "Does a matched quote guarantee an answer is 100% accurate?",
    answer:
      "No. A quote match confirms the quoted text appears in your supplied passage, not that your source is up to date or covers every nuance. Always review each answer against its limits, dates, exceptions, and current product facts.",
  },
  {
    question: "Why do FAQ sections still matter in 2026 after Google retired FAQ rich results?",
    answer:
      "Google retired expandable FAQ rich result dropdowns in May 2026, yet clear question-and-answer blocks remain one of the most effective formats for human pre-sales clarity and AI search extraction—Google AI Overviews, ChatGPT, and Perplexity routinely lift self-contained Q&As into generated answers.",
  },
  {
    question: "How does the tool handle long articles up to 60,000 characters?",
    answer:
      "You can paste up to 60,000 characters. The generator analyzes up to 14,000 normalized source characters—sampling the beginning, middle, end, and passages matching your topic and custom questions—and displays partial coverage clearly before you run.",
  },
  {
    question: "Why did one of my questions turn into a 'needs-information' research task?",
    answer:
      "When your supplied text does not contain evidence to support a question, the tool flags it as a research task instead of hallucinating a plausible-sounding guess. Add the missing facts or pricing details to your source and regenerate.",
  },
  {
    question: "Does this tool pull live Google People Also Ask questions?",
    answer:
      "No. Questions are supplied by you or drafted from your pasted text—they are not live search volume or People Also Ask scrapes. Pair your real customer support questions with our Search Intent Checker to validate reader demand.",
  },
  {
    question: "What export formats are available after reviewing my FAQs?",
    answer:
      "You can export reviewed items as clean Markdown for your CMS draft, accessible HTML <details>/<summary> accordion markup, validated FAQPage JSON-LD script tags, or separate editorial review notes containing quotes and research gaps.",
  },
  {
    question: "Are my pasted drafts or generated FAQs saved on the server?",
    answer:
      "No. Drafts are not stored between visits, so copy or download your reviewed Markdown, HTML, JSON-LD, or editorial review notes before closing the tab.",
  },
];

export default function AiFaqGeneratorPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools AI FAQ Generator With Source Quotes & JSON-LD",
        alternateName: [
          "AI FAQ Generator",
          "Source-Backed FAQ Generator",
          "FAQPage JSON-LD & Accordion Builder",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Generate concise FAQ drafts traced directly to matched quotes from your supplied article or product notes",
          "Flag unsupported questions as research tasks instead of inventing unverified claims or pricing",
          "Analyze up to 60,000-character drafts with transparent 14,000-character passage coverage previews",
          "Export reviewed FAQs as Markdown, accessible HTML accordions, FAQPage JSON-LD, or editorial review notes",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to create source-backed FAQs from an article or product page",
        description:
          "Draft, verify against source quotes, and export reader-focused FAQs as Markdown, HTML, or FAQPage JSON-LD in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste your source article or product notes and target questions",
            text: "Supply your topic, intended reader, optional custom questions from customer conversations, and up to 60,000 characters of source text.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Compare each drafted answer with its matched source quote",
            text: "Inspect the supporting passage, keep limits and dates intact, and separate any 'needs-information' research tasks from publishable FAQs.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Approve reviewed items and export Markdown, HTML, or JSON-LD",
            text: "Edit any wording inline, select reviewed answers, and export clean Markdown, an HTML accordion, FAQPage JSON-LD, or editorial review notes.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "AI FAQ Generator", item: pageUrl },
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
        slug="ai-faq-generator"
        title="AI FAQ Generator With Source Quotes & JSON-LD"
        description="Turn your article or product page into reader-focused FAQ questions and concise answers traced directly back to your source text—complete with validated FAQPage schema."
        categoryLabel="On-Page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <FaqGeneratorClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="ai-faq-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Source-Backed FAQ Strategy",
          heading: "How Do You Write FAQ Sections That Readers & AI Search Actually Trust?",
          body: "Even after Google retired visual FAQ rich results in May 2026, well-structured FAQ sections remain high-leverage pre-sales and AI search assets. Ground every answer in verified text from your page, lead sentence one with a self-contained answer that survives without surrounding context, flag unsupported questions for human research, and export clean Markdown, HTML, and FAQPage JSON-LD.",
        }}
        workflow={{
          eyebrow: "3-Step Evidence-First FAQ Workflow",
          heading: "Draft, Verify & Export Source-Backed FAQs Without Hallucinations",
          intro:
            "Keep a visible evidence trail from every generated answer back to your original passage so no unverified promise slips onto your site.",
          steps: [
            {
              num: "1",
              title: "Supply Source Text & Reader Questions",
              body: "Paste up to 60,000 characters of article or product notes, add your audience, and include real questions from sales or support.",
            },
            {
              num: "2",
              title: "Verify Answers Against Source Quotes",
              body: "Compare each draft beside its matched source passage, preserve caveats and dates, and turn missing facts into separate research tasks.",
            },
            {
              num: "3",
              title: "Review & Export Clean Formats",
              body: "Approve edited items and export ready-to-publish Markdown, accessible HTML accordions, FAQPage JSON-LD, or editorial review notes.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Zero-Hallucination Editorial Guardrails",
          heading: "Why Content Teams Choose a Source-Backed FAQ Generator",
          intro:
            "A fluent AI answer can still invent a feature, warranty, or price your page never promised—visible source quotes catch errors before publish.",
          items: [
            {
              title: "Side-by-Side Matched Source Quotes",
              body: "Displays the exact supporting passage next to every drafted answer, with a one-click option to use source wording directly.",
              accent: "blue",
            },
            {
              title: "Automatic Research-Gap Detection",
              body: "Converts unsupported questions into explicit 'needs-information' tasks instead of fabricating confident-sounding guesses.",
              accent: "emerald",
            },
            {
              title: "4 Clean Editorial & Developer Exports",
              body: "Exports only reviewed items into Markdown, zero-JS HTML <details> accordions, FAQPage JSON-LD, or reviewer handoff notes.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 FAQ Editorial Decision Matrix",
          heading: "How to Handle Common Source Situations & Export Formats",
          intro:
            "Good FAQ sections answer real buyer objections accurately—never pad a page with vague filler or unsupported guarantees.",
          headers: [
            "Editorial Situation",
            "What Happens in This Tool",
            "Recommended Human Check",
            "Best Export Format",
          ],
          rows: [
            [
              "Source directly answers buyer question",
              "Drafts concise Q&A paired with matched source quote",
              "Confirm limits, dates & scope match current product truth",
              "Markdown or HTML Accordion",
            ],
            [
              "Question asks about omitted pricing/SLA",
              "Flags item as 'needs-information' research task",
              "Verify live pricing/policy source, add to text & regenerate",
              "Editorial Review Notes",
            ],
            [
              "Long 40,000+ character pillar guide",
              "Samples up to 14,000 chars with coverage preview",
              "Paste a focused section if a specific detail was omitted",
              "Markdown + FAQPage JSON-LD",
            ],
            [
              "Post-May 2026 AI Search / AEO Page",
              "Builds self-contained Q&As + clean FAQPage schema",
              "Test each answer standalone—it should read clearly with zero context",
              "HTML Accordion + JSON-LD",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 FAQ & AEO Playbook",
          heading: "High-Trust FAQ Habits vs. Outdated SEO Tactics",
          practicesTitle: "How to Write FAQs That Win Readers & AI Citations",
          practices: [
            {
              title: "Pass the Zero-Context Standalone Test",
              body: "Copy one FAQ answer into a blank document without the surrounding page—if it still reads as a complete, specific answer, LLMs can cite it cleanly.",
            },
            {
              title: "Mine Real Questions From Support & Sales Calls",
              body: "Bring actual customer objections, billing questions, and onboarding blockers rather than repeating your existing H2 headings as filler.",
            },
            {
              title: "Place FAQs on Relevant Service & Pillar Pages",
              body: "Strategic page-level FAQs tied to the topic outperform bloated, catch-all '/faq' mega-pages that create governance and UX clutter.",
            },
            {
              title: "Keep Visible Q&As 100% Matched to FAQPage JSON-LD",
              body: "Even without Google's old SERP dropdown, structured FAQPage markup helps search engines and AI systems parse your visible Q&A pairs cleanly.",
            },
          ],
          mistakesTitle: "FAQ Section Mistakes to Avoid",
          mistakes: [
            "Publishing unreviewed AI FAQ drafts that invent pricing tiers, guarantees, or product capabilities not in your source.",
            "Expecting FAQPage schema alone to trigger Google rich result dropdowns (Google retired FAQ rich results in May 2026).",
            "Writing vague one-line answers like 'Yes, it depends on your needs' that fail both buyers and AI answer extraction.",
            "Padding a short article with 15 repetitive questions when 4–6 sharp, high-intent answers serve readers far better.",
          ],
          sourceUrl: "https://developers.google.com/search/updates",
          sourceLabel:
            "Google Search Central: Search Documentation & Feature Updates",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore On-Page & AEO Content Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Source-Backed AI FAQ Generator",
          heading: "Six Practical Content, Product & AEO Workflows",
          items: [
            {
              title: "SaaS Product Marketers & Pricing Pages",
              body: "Turn release notes and plan docs into objection-handling FAQs without risking inaccurate billing or SLA claims.",
            },
            {
              title: "SEO Content Editors Upgrading Pillar Articles",
              body: "Extract 5–8 high-intent Q&As from existing guides to improve scannability and AI Overview extractability.",
            },
            {
              title: "Healthcare, Legal & Financial Compliance Teams",
              body: "Maintain a strict quote-to-answer evidence trail and hand off unsupported questions as documented research tasks.",
            },
            {
              title: "E-Commerce Category & Product Page Managers",
              body: "Convert sizing guides, shipping policies, and spec sheets into clean HTML <details> accordions.",
            },
            {
              title: "Customer Support & Knowledge Base Leads",
              body: "Standardize concise help-center answers directly from approved internal SOP documentation.",
            },
            {
              title: "Technical SEOs & Web Developers",
              body: "Export reviewed Q&A pairs directly into accessible HTML accordions and validated FAQPage JSON-LD.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & On-Page Studio",
          headline: "Turn Research Gaps & Reader Questions Into Full Ranking Guides",
          description:
            "Found recurring customer questions that deserve more than a 3-sentence FAQ? Expand them into complete articles in AI Content Writer and audit page clarity inside On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Turn complex FAQ research tasks into dedicated, source-grounded guides",
            "Verify heading hierarchy, readability, and on-page intent alignment",
            "Discover new question-based keywords inside Keyword Studio",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Connect Your FAQs to Your Content Plan With 6 Free Tools",
          intro:
            "Validate FAQPage JSON-LD, check search intent, tighten readability, and build companion 50-word summary boxes.",
          tools: [
            {
              slug: "faq-schema-validator",
              label: "FAQ Schema Validator",
              why: "Validate your exported FAQPage JSON-LD markup for clean syntax and parity with your visible Q&As.",
            },
            {
              slug: "ai-article-summarizer",
              label: "AI Article Summarizer",
              why: "Pair your bottom-of-page FAQs with a 50-word Google AI Overview summary box right below the H1.",
            },
            {
              slug: "search-intent-checker",
              label: "Search Intent Checker",
              why: "Verify what readers are actually trying to accomplish before choosing which FAQ questions to prioritize.",
            },
            {
              slug: "seo-content-brief-generator",
              label: "SEO Content Brief Generator",
              why: "Plan scope, audience questions, and evidence requirements before drafting your article and FAQs.",
            },
            {
              slug: "readability-checker",
              label: "Readability Checker",
              why: "Trim long sentences in your drafted answers so every FAQ reads clearly on mobile and desktop.",
            },
            {
              slug: "internal-link-opportunity-finder",
              label: "Internal Link Opportunity Finder",
              why: "Connect your FAQ answers naturally to deeper supporting guides and conversion pages on your site.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for High-Trust FAQs & AEO Visibility",
          intro:
            "Use structured prompts to surface real audience objections, refine direct answers, and build topical clusters.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Question-Answer Prompts",
              desc: "Craft standalone, evidence-backed FAQ answers that ChatGPT, Perplexity, and AI Overviews can quote cleanly.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Review these 6 FAQ answers for [Topic] and rewrite any sentence that relies on surrounding context so each answer stands completely on its own...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Pre-Sales Content Prompts",
              desc: "Turn sales objections and support tickets into structured, conversion-friendly page sections.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Group these 12 customer support questions into 5 concise, non-repetitive FAQs for our [Product/Service] landing page...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Supporting Guide Prompts",
              desc: "Identify which complex FAQ questions should become standalone supporting cluster articles.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Identify which of these buyer questions warrant a dedicated 1,200-word cluster guide versus a 50-word FAQ entry on our pillar page...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Go Deeper on Reader-First FAQs & Modern AI SEO",
          intro:
            "Learn how audience research, structured Q&A content, and ranking tracking work together across organic and AI search.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Question-Led Content",
              summary:
                "Turn real audience questions into high-trust articles, FAQs, and internal-linking hubs that convert.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Track Rankings & Impressions After FAQ Updates",
              summary:
                "Monitor query impressions and long-tail visibility after adding reviewed, source-backed FAQ blocks.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser On-Page & AEO Content Toolkit",
              summary:
                "Generate source-backed FAQs, 50-word summary boxes, schema validators, and content briefs free.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="AI FAQ Generator FAQs"
        faqs={faqs}
      />
    </>
  );
}
