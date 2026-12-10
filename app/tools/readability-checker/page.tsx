import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import ReadabilityClient from "@/features/readability/ReadabilityClient";

const pageUrl = "https://doitwithai.tools/tools/readability-checker";
const description =
  "Free readability checker with live sentence highlights, ARI grade level, reading time, one-click fixes, and optional AI passage revisions with meaning guardrails. Stays in your browser.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Readability Checker and Improver",
  category: "AI SEO · Content Writing",
  ctaText: "Highlight. Fix. Refine.",
  features: "Live Highlights,Estimated Grade,Optional AI Rewrite",
})}`;

export const metadata: Metadata = {
  title: "Readability Checker & AI Sentence Improver | Free Editing Tool",
  description,
  keywords: [
    "readability checker",
    "free readability score checker",
    "grade level checker",
    "hard sentence highlighter",
    "plain english editor",
    "seo readability analyzer",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Readability Checker & AI Sentence Improver",
    description,
    url: pageUrl,
    type: "website",
    siteName: "Do It With AI Tools",
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Readability Checker & AI Sentence Improver",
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
    question: "How is the estimated grade level calculated?",
    answer:
      "The checker uses the Automated Readability Index (ARI): 4.71 × (letters ÷ words) + 0.5 × (words ÷ sentences) − 21.43, rounded to a whole grade. Letters and digits count as characters, punctuation and spaces do not, fenced code blocks are skipped, and headings count toward stats without being flagged.",
  },
  {
    question: "What is the best readability grade level for web content and SEO in 2026?",
    answer:
      "Readability is not a direct Google ranking factor, but clear prose improves scannability, dwell time, accessibility, and featured snippet / AI Overview extraction. For general web audiences, aiming around Grade 6 to 9 (with average sentences under 20 words and short 2–4 line paragraphs) works best, while specialist technical or B2B docs can comfortably sit higher when precise terminology is required.",
  },
  {
    question: "Why are some sentences highlighted red and others amber?",
    answer:
      "Sentences under 14 words are never flagged for length. Longer sentences (14+ words) are highlighted amber when their estimated level exceeds your chosen reader target, and red when they sit five or more grades above your target. Adjusting your target grade updates every highlight live.",
  },
  {
    question: "Should I remove every highlight in my draft?",
    answer:
      "No. Highlights are editorial prompts, not rigid rules. Technical terms, exact quotations, and careful hedging words (like 'may' or 'typically') often protect factual accuracy—keep wording that preserves exact meaning and cut only unnecessary friction.",
  },
  {
    question: "Does the optional AI revision check whether numbers or required terms changed?",
    answer:
      "Yes—literal guardrails flag altered numbers, missing required terms you specify, and dropped caution words after an AI rewrite. Because automated checks can still miss subtle nuance, always compare the revised passage side by side against your original.",
  },
  {
    question: "Can I paste formatted articles, and where is my draft stored?",
    answer:
      "Yes—you can paste headings, paragraphs, lists, quotes, bold/italic text, and links up to 30,000 characters. Your draft autosaves locally inside your browser only (click Clear text to wipe it). Optional AI revisions send only the 40-to-4,500 character passage you explicitly select.",
  },
  {
    question: "How does this compare to Hemingway Editor?",
    answer:
      "We are an independent tool inspired by plain-language editing standards. Like Hemingway, we offer live sentence/word highlights, grade level, and reading time—and we include free one-click simpler-word swaps, optional passage-level AI rewrites (Light edit, Plain language, Easy to scan), and literal number/term verification checks.",
  },
];

export default function Page() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Readability Checker & Sentence Improver",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Live highlights for very hard and hard sentences, passive voice, adverbs, weakeners, and simpler word swaps",
          "Transparent Automated Readability Index (ARI) grade level, reading time (238 wpm), and speaking time (150 wpm)",
          "One-click plain-language word replacements with undo",
          "Optional AI passage revisions across Light edit, Plain language, and Easy to scan modes",
          "Literal guardrail checks for changed numbers, required terms, and dropped hedges",
          "Rich-text paste support and local browser autosave up to 30,000 characters",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to check and improve article readability without losing accuracy",
        description:
          "Highlight dense sentences, simplify wordy phrasing, and refine selected passages in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Paste your formatted draft and pick a reader target",
            text: "Paste up to 30,000 characters of formatted text and set your target reading grade level to match your audience.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review live highlights and apply one-click swaps",
            text: "Click any highlighted sentence or phrase to inspect why it was flagged—split red/amber sentences, swap wordy phrases in one click, and trim empty filler.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Optionally refine dense passages with AI guardrails",
            text: "Select a 40-to-4,500 character passage, list any required terms to preserve, run Light edit, Plain language, or Easy to scan, and verify meaning before copying.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Readability Checker", item: pageUrl },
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
        slug="readability-checker"
        title="Readability Checker & AI Sentence Improver"
        description="Paste or edit your draft to highlight hard-to-read sentences, passive voice, adverbs, and wordy phrasing in real time—and apply one-click fixes or AI passage revisions."
        categoryLabel="Content Editing"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <ReadabilityClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="readability-checker"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Plain-Language & UX SEO",
          heading: "Why Does Content Readability Matter for Web Readers and SEO?",
          body: "Readability measures how easily a reader can scan and understand your sentences, vocabulary, and paragraph flow. While Google does not rank pages directly by a grade number, clear web prose (typically Grade 6–9, sentences averaging under 20 words, active voice, and 2–4 line paragraphs) reduces pogo-sticking, improves accessibility, and makes passages far easier for featured snippets and AI Overviews to extract.",
        }}
        workflow={{
          eyebrow: "3-Step Plain-Language Editing Workflow",
          heading: "Turn Dense Drafts Into Crisp, Scannable Copy in Minutes",
          intro:
            "Edit for a real human reader—not an arbitrary grade score—while keeping technical precision, numbers, and cautious qualifiers intact.",
          steps: [
            {
              num: "1",
              title: "Paste Draft & Set Audience",
              body: "Paste up to 30,000 characters (preserving headings, lists, bold text, and links) and choose a reader grade target suited to beginners, general web readers, or specialists.",
            },
            {
              num: "2",
              title: "Fix Friction With Live Highlights",
              body: "Split red and amber multi-clause sentences, click one-click simpler-word swaps (like replacing 'due to the fact that' with 'because'), and tighten passive voice where naming the actor adds clarity.",
            },
            {
              num: "3",
              title: "Polish Passages With Guardrails",
              body: "Use optional AI revisions (Light edit, Plain language, or Easy to scan) on dense paragraphs, add required terms to lock in terminology, and verify literal number/hedge checks.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Transparent Math & Meaning Protection",
          heading: "What Makes This Readability Editor Different",
          intro:
            "Blindly shortening sentences can accidentally distort statistics, drop legal qualifiers, or strip away expert nuance.",
          items: [
            {
              title: "Color + Underline Accessible Cues",
              body: "Every highlight category uses both a distinct color and underline style so feedback never relies on color alone—and clicking any highlight explains exactly why it fired.",
              accent: "blue",
            },
            {
              title: "Literal Number & Term Guardrails",
              body: "When you run an optional AI passage rewrite, built-in checks flag altered figures, dropped caution words, or missing required terms so edits stay factually faithful.",
              accent: "emerald",
            },
            {
              title: "Private Local Autosave + 3 Edit Modes",
              body: "Your full draft stays inside your browser with local autosave; switch between Light edit, Plain language, and Easy to scan only on the passages you select.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Highlight & Benchmark Reference",
          heading: "What Each Readability Highlight Measures & How to Edit It",
          intro:
            "Use this quick reference to decide when to tighten a flagged phrase versus when to keep it intentionally.",
          headers: [
            "Highlight / Metric",
            "How It Triggers",
            "Recommended Edit",
            "When to Keep As-Is",
          ],
          rows: [
            [
              "Very Hard Sentence (Red)",
              "14+ words and ≥ 5 grades above your reader target",
              "Split into two clear sentences or convert stacked clauses into a tight list",
              "Rarely—except verbatim legal or academic quotations",
            ],
            [
              "Hard Sentence (Amber)",
              "14+ words and above your target ARI grade",
              "Cut filler lead-ins and place the main verb closer to the subject",
              "Keep when a slightly longer sentence adds natural rhythm between short ones",
            ],
            [
              "Passive Voice",
              "Form of 'be' + past participle (e.g., 'was approved')",
              "Name who performs the action ('The team approved the plan')",
              "Keep when the actor is unknown or the recipient is the true focus",
            ],
            [
              "Adverbs & Weakeners",
              "-ly adverbs and hedges ('really', 'very', 'I think')",
              "Swap for a stronger verb or delete empty intensifiers",
              "Keep careful hedges ('may', 'typically') that protect factual accuracy",
            ],
            [
              "Simpler Word / Phrase",
              "Wordy boilerplate from our plain-English dictionary",
              "Click once to swap in the plainer equivalent (with instant undo)",
              "Keep if a domain-specific term carries exact legal or technical meaning",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Web Writing Playbook",
          heading: "Smart Readability Editing vs. Over-Simplification Traps",
          practicesTitle: "What Makes Web Copy Easy to Scan & Trust",
          practices: [
            {
              title: "Lead With the Conclusion (Inverted Pyramid)",
              body: "Eye-tracking research shows most web visitors scan in F-shaped or layer-cake patterns. Put your direct answer in the opening sentence, then unpack supporting details.",
            },
            {
              title: "Vary Sentence Length for Natural Rhythm",
              body: "Aim for an average under 20 words, mixing crisp 8-word points with clear 18-word explanations so your prose feels human rather than choppy.",
            },
            {
              title: "Keep Paragraphs to 2–4 Lines on Mobile",
              body: "Break dense 120-word blocks whenever the idea shifts, and pair descriptive H2/H3 subheadings every 250–300 words.",
            },
            {
              title: "Protect Technical Precision With Required Terms",
              body: "Enter product names, formulas, or clinical terms in the required-terms field before using AI rewrites so clarity never comes at the cost of accuracy.",
            },
          ],
          mistakesTitle: "Common Readability Mistakes to Avoid",
          mistakes: [
            "Dumbing down specialist B2B or engineering documentation to Grade 5 by stripping out essential domain terminology.",
            "Turning a cautious, evidence-based statement ('may reduce load time') into an overconfident claim ('always reduces load time') just to delete a hedge word.",
            "Breaking every sentence down to six words, creating robotic, monotonous prose that hurts reader trust.",
            "Assuming a low grade score replaces accurate facts, clear structure, and genuine search intent alignment.",
          ],
          sourceUrl: "https://www.nngroup.com/articles/how-users-read-on-the-web/",
          sourceLabel: "Nielsen Norman Group: How Users Read on the Web",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Content Clarity & AI SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Editor",
          heading: "Six High-Value Readability Workflows",
          items: [
            {
              title: "Polishing AI-Assisted Blog Drafts",
              body: "Spot and simplify the bloated clauses, passive voice, and filler transitions that LLMs often generate.",
            },
            {
              title: "SaaS Landing Pages & Product Copy",
              body: "Tighten hero subheads, feature blurbs, and onboarding text so visitors grasp your value proposition in seconds.",
            },
            {
              title: "Featured Snippet & AI Overview Tuning",
              body: "Edit 40–60 word definition blocks to Grade 6–9 clarity so search engines extract clean, direct answers.",
            },
            {
              title: "Help Docs & Customer Support Guides",
              body: "Turn dense troubleshooting steps into active-voice instructions that reduce support ticket volume.",
            },
            {
              title: "Executive Briefs & Client Proposals",
              body: "Use reading-time and speaking-time estimates (238 wpm / 150 wpm) to tighten stakeholder memos and scripts.",
            },
            {
              title: "Accessible Public & Educational Content",
              body: "Ensure policies, FAQs, and public guides remain clear and inclusive for global and non-native English readers.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & On-Page Studio",
          headline: "Draft, Edit & Audit Full SEO Articles in One Connected Workspace",
          description:
            "Take your polished passages straight into the AI Content Writer to build complete guides, or open On-Page Studio to check headings, schema, and links.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Write natural, scannable drafts tailored to your target audience",
            "Combine readability polish with full on-page SEO diagnostics",
            "Keep your writing, editing, and publishing flow in one place",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Editorial QA With 6 Related Free Tools",
          intro:
            "Combine readability editing with phrase coverage, heading flow, E-E-A-T trust checks, and snippet formatting.",
          tools: [
            {
              slug: "keyword-density-checker",
              label: "Keyword Density Checker",
              why: "Check 1-to-4 word phrase frequency and in-context repetition so readability edits keep target terms balanced.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Inspect your finished page's metadata, headings, links, schema, and AI citation readiness together.",
            },
            {
              slug: "heading-structure-analyzer",
              label: "Heading Structure Analyzer",
              why: "Verify your H1–H6 outline breaks up long copy cleanly with zero skipped levels.",
            },
            {
              slug: "featured-snippet-optimizer",
              label: "Featured Snippet Optimizer",
              why: "Shape crisp, plain-language 40–60 word answers directly beneath question-based H2 headings.",
            },
            {
              slug: "eeat-content-auditor",
              label: "E-E-A-T Content Auditor",
              why: "Pair clear writing with verifiable authorship, first-hand proof, and primary citations.",
            },
            {
              slug: "information-gain-auditor",
              label: "Information Gain Auditor",
              why: "Ensure your simplified draft still delivers original insights, concrete metrics, and unique value.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Crisp, Human-Sounding Web Copy",
          intro:
            "Use tested editorial prompts to cut AI fluff, sharpen sentence rhythm, and format scannable answers.",
          cards: [
            {
              badge: "ON-PAGE WRITING",
              title: "On-Page SEO & Content Writing Prompts",
              desc: "Edit wordy paragraphs into direct, active-voice prose while keeping all technical facts and entities intact.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Tighten this 200-word section to Grade 8 clarity: cut passive voice and filler transitions without altering any statistics or qualifiers...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Format plain-English definitions, bullet steps, and summary takeaways that both readers and AI Overviews love.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Rewrite this dense explanation into a 50-word inverted-pyramid answer followed by three concise, scannable bullet points...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "B2B VOICE",
              title: "LinkedIn & B2B Editorial Clarity Prompts",
              desc: "Strip corporate jargon out of thought-leadership posts, case studies, and executive summaries.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              snippet:
                "Replace corporate buzzwords in this draft with concrete verbs and plain-English examples while preserving executive credibility...",
              href: "/prompts/linkedin-personal-branding-b2b-prompts",
              cta: "Open B2B Writing Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Write Clearer Content That Holds Attention & Ranks",
          intro:
            "Explore practical frameworks for structuring readable articles, auditing on-page quality, and measuring engagement.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Drafting People-First Copy",
              summary:
                "Turn keyword briefs into crisp, scannable articles that satisfy search intent from the very first paragraph.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Keyword Rankings After Editorial Refreshes",
              summary:
                "Track whether simplifying dense sections and improving scannability lifts clicks and average position.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Editing & SEO Tools for Solo Writers",
              summary:
                "Pair readability checks with heading, density, and E-E-A-T audits for fast, publication-ready QA.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Readability Checker & Sentence Improver FAQ"
        faqs={faqs}
      />
    </>
  );
}
