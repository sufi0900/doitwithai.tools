import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import Client from "@/features/content-evidence/Client";

const pageUrl = "https://doitwithai.tools/tools/content-evidence-review";
const title = "Content Evidence Review | Check Claims and Source Context";
const description =
  "Find statistics, guarantees, research claims, and testing statements in your content. Inspect nearby sources, record editorial decisions, and export your review as CSV or JSON.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title: "Content Evidence Review",
  category: "On-page SEO · Editorial Review",
  ctaText: "Find claims. Check evidence.",
  features: "Claim Cues,Source Context,Review Notes",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "content evidence review tool",
    "seo fact checking workflow",
    "check unsupported claims in article",
    "eeat editorial sourcing review",
    "article citation context checker",
    "people first content verification",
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
    question: "Does this tool automatically tell me whether a claim is true or false?",
    answer:
      "No. It surfaces passages containing statistics, guarantees, comparisons, attribution, or testing statements alongside nearby candidate links. A human editor must inspect the primary evidence and decide whether it genuinely supports the claim.",
  },
  {
    question: "What counts as a nearby source candidate?",
    answer:
      "A candidate link appears in the same passage or an adjacent passage within the same section. Proximity alone does not prove relevance—always open the linked page and check its date, sample, and exact wording.",
  },
  {
    question: "Why did my article show zero flagged claims?",
    answer:
      "The workspace scans for selected English wording and numerical cues. Factual assertions can still appear without those specific cues, so zero detected flags should never be treated as proof of factual accuracy.",
  },
  {
    question: "Does recording evidence here generate or boost an E-E-A-T score?",
    answer:
      "There is no automated E-E-A-T score here—Google itself notes E-E-A-T is a quality framework rather than a single numeric ranking factor. Saved decisions track your editorial verification progress and help you publish clearer, better-sourced content.",
  },
  {
    question: "Can I cite my own firsthand testing, internal data, or a printed book?",
    answer:
      "Yes. Record your testing setup, sample size, publication title, page number, or internal methodology note. An external evidence URL is optional whenever you document a clear source note.",
  },
  {
    question: "Does this workspace edit my website or CMS draft automatically?",
    answer:
      "No. The review records your editorial decisions locally in the browser. Apply revisions in your CMS or document editor, then re-import the updated draft if you want a follow-up check.",
  },
  {
    question: "What if a live URL cannot be imported due to login or client-side rendering?",
    answer:
      "Paste your article text or raw page HTML directly into the workspace. Private drafts, paywalled pages, and JavaScript-injected sections work best via direct paste.",
  },
  {
    question: "How do I save and share my completed evidence review?",
    answer:
      "Export CSV for a clean editorial task list or JSON for full passage and source-context records. Reloading or closing the tab clears the session, so save your decisions and export before leaving.",
  },
];

export default function ContentEvidenceReviewPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Content Evidence Review & Claim Verification Desk",
        alternateName: [
          "Content Evidence Review",
          "Article Claim & Source Checker",
          "Editorial Fact-Check Desk",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Scan live URLs, pasted drafts, or HTML for statistics, guarantees, comparisons, and testing claims",
          "Inspect nearby outbound links in passage context before deciding whether a source supports a claim",
          "Record structured editorial decisions (evidence recorded, needs revision, or no evidence needed) with source notes",
          "Export completed editorial task lists to CSV or full source-context audit logs to JSON",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to review factual claims and source evidence before publishing an article",
        description:
          "Import a draft, inspect flagged claims beside nearby links, record editorial decisions, and export a verification log in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Import a public article URL or paste your draft HTML/text",
            text: "Load the article to surface passages containing numbers, superlatives, attribution cues, comparisons, or firsthand testing claims.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Open nearby candidate sources and check primary context",
            text: "Compare the primary source's date, sample size, methodology, and caveats against the exact claim written in your draft.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Record each editorial decision and export CSV or JSON",
            text: "Log verified source links or revision notes for every flagged passage and export your review checklist for writers or editors.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Content Evidence Review", item: pageUrl },
        ].map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          ...item,
        })),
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
        slug="content-evidence-review"
        title="Content Evidence Review & Claim Verification Desk"
        description="Scan any live article URL or HTML draft to flag unsupported statistics, superlatives, and factual claims—then inspect nearby outbound links and export your editorial review."
        categoryLabel="On-Page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <Client />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="content-evidence-review"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Editorial Verification & E-E-A-T",
          heading: "How Do You Audit Claims and Sources Before Publishing SEO Content?",
          body: "Scan your draft for statistics, superlatives, guarantees, and testing statements, then trace each claim back to its primary source rather than secondary roundups. Check the source's publication date, sample size, and limits, document firsthand testing methodology explicitly, narrow any unsupported absolute wording, and export your verified decision log before hitting publish.",
        }}
        workflow={{
          eyebrow: "3-Step Editorial Verification Desk",
          heading: "Find Unsupported Claims, Verify Primary Sources & Log Decisions",
          intro:
            "Smooth prose can hide weak numbers or overbroad promises—this review desk turns sourcing checks into a clear, repeatable editorial pass.",
          steps: [
            {
              num: "1",
              title: "Import URL or Paste Draft",
              body: "Scan a public URL, plain text, or HTML draft to surface statistics, guarantees, comparisons, and testing claims in context.",
            },
            {
              num: "2",
              title: "Inspect Primary Source Context",
              body: "Open nearby candidate links and verify whether the original study, docs, or internal test actually supports the claim's scope and date.",
            },
            {
              num: "3",
              title: "Record Decisions & Export Log",
              body: "Mark each item as evidence recorded, needs revision, or no evidence required, then export a CSV task list or JSON audit log.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Transparent Human-in-the-Loop Verification",
          heading: "Why Editors & YMYL Teams Use This Claim Review Desk",
          intro:
            "Instead of inventing a fake accuracy percentage, the workspace organizes real human verification around exact passages and nearby links.",
          items: [
            {
              title: "Focused Claim-Cue Detection",
              body: "Highlights statistics, guarantees, superlatives, attribution, and firsthand testing statements so editors know where to look first.",
              accent: "blue",
            },
            {
              title: "Passage-Level Source Context",
              body: "Shows candidate links located in the same or adjacent paragraph while clearly reminding reviewers to check actual source content.",
              accent: "emerald",
            },
            {
              title: "Structured CSV & JSON Audit Exports",
              body: "Captures source notes, internal test methods, and revision requests into clean handoff files for writers and compliance reviewers.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Editorial Finding & Decision Guide",
          heading: "How to Read Every Evidence Label and Take the Right Next Step",
          intro:
            "Treat each finding as an editorial prompt—verify primary context before revising, citing, or approving.",
          headers: [
            "Review Finding",
            "What It Means",
            "Primary Editorial Check",
            "Recommended Next Step",
          ],
          rows: [
            [
              "No nearby link detected",
              "Passage contains a claim cue with no link in immediate context",
              "Is this common knowledge, firsthand testing, or an uncited stat?",
              "Add a primary source link, document your test setup, or soften wording",
            ],
            [
              "Source candidate",
              "A link appears nearby, but relevance is unverified",
              "Open the URL and compare date, sample, and exact scope",
              "Confirm direct support or replace with the original primary study",
            ],
            [
              "Evidence recorded by you",
              "You logged a verified URL, book reference, or test note",
              "Check that caveats and dates survived into your published copy",
              "Apply any citation edits in your CMS and export the review log",
            ],
            [
              "Needs revision",
              "You flagged overbroad, outdated, or unsupported wording",
              "Remove guarantees ('always', 'guarantees #1') and stale stats",
              "Narrow the claim accurately before publishing or re-importing",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Sourcing & People-First Playbook",
          heading: "High-Trust Verification Habits vs. Common Sourcing Traps",
          practicesTitle: "What Makes Evidence Genuinely Useful to Readers & AI Search",
          practices: [
            {
              title: "Trace Statistics Back to the Primary Source",
              body: "A percentage repeated across ten blogs often originates from one outdated survey—always link and verify the original study, docs, or dataset.",
            },
            {
              title: "Preserve Sample Size, Date & Methodology Limits",
              body: "State who was measured, when the test ran, and where results may not generalize; clear caveats build far more trust than hype.",
            },
            {
              title: "Document Firsthand Experience Explicitly",
              body: "For your own experiments or product reviews, note the setup, sample size, date tested, and concrete limitations—both readers and AI systems value real testing.",
            },
            {
              title: "Separate Correlation From Causation",
              body: "Avoid turning observational SEO or industry studies into absolute guarantees; use accurate language that reflects what the evidence actually proves.",
            },
          ],
          mistakesTitle: "Editorial Sourcing Mistakes to Avoid",
          mistakes: [
            "Linking to a random secondary blog post that itself cites no original source or methodology.",
            "Leaving sweeping guarantees ('guarantees first-page rankings', '100% proven') in AI-assisted drafts.",
            "Assuming zero flagged cues or a high link count proves an article is factually accurate.",
            "Updating a 2022 statistic's year label to 2026 without checking whether the underlying figure actually changed.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
          sourceLabel:
            "Google Search Central: Creating Helpful, Reliable, People-First Content",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore E-E-A-T & AI SEO Verification Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Content Evidence Review Desk",
          heading: "Six Practical Fact-Checking & Editorial QA Workflows",
          items: [
            {
              title: "SEO Managing Editors Reviewing AI-Assisted Drafts",
              body: "Catch unverified percentages, sweeping guarantees, and missing citations before freelance or AI-assisted drafts go live.",
            },
            {
              title: "YMYL Health, Finance & Legal Content Teams",
              body: "Maintain a clear CSV/JSON audit trail tying sensitive claims to primary official guidance and named SME reviewers.",
            },
            {
              title: "B2B SaaS Product & Comparison Writers",
              body: "Verify competitor pricing, benchmark claims, and customer ROI stats against dated primary sources.",
            },
            {
              title: "Content Refresh & Decay Recovery Sprints",
              body: "Scan aging top-traffic articles to replace broken or outdated 2021–2024 statistics with current primary data.",
            },
            {
              title: "Research & Data-Journalism Teams",
              body: "Log internal methodology notes, sample sizes, and book/PDF references cleanly alongside outbound web links.",
            },
            {
              title: "Digital Agencies Running Pre-Publish QA",
              body: "Deliver documented editorial verification logs alongside client articles to demonstrate rigorous E-E-A-T standards.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & AI Content Writer",
          headline: "Turn Verified Research Into Authoritative, Well-Structured Articles",
          description:
            "Once your claims and primary sources are verified, check overall headings, metadata, and on-page signals in On-Page Studio or draft your next evidence-backed guide in AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit on-page headings, metadata, and link structure alongside your sourcing review",
            "Draft structured long-form articles ready for human SME proof injection",
            "Keep editorial quality, sourcing clarity, and search intent aligned",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Claim Verification With 6 Related Free Editorial Tools",
          intro:
            "Audit E-E-A-T signals, verify outbound source domains, check information gain, and review overall on-page SEO health.",
          tools: [
            {
              slug: "eeat-content-auditor",
              label: "E-E-A-T Content Auditor",
              why: "Review author bio visibility, firsthand experience cues, transparency, and trust signals across your page.",
            },
            {
              slug: "external-link-source-review",
              label: "External Link Source Review",
              why: "Inspect every outbound domain, anchor text, rel attribute, and source mix on your published page.",
            },
            {
              slug: "information-gain-auditor",
              label: "Information Gain Auditor",
              why: "Check whether your article adds original testing, unique data, and real takeaways beyond SERP consensus.",
            },
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Review how clearly your verified claims and direct answers are structured for AI Overviews and LLMs.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Inspect Title tags, H1–H3 structure, metadata, and technical on-page signals alongside your fact check.",
            },
            {
              slug: "outbound-link-checker",
              label: "Outbound Link Checker",
              why: "Verify that every cited source URL resolves cleanly without broken 404s or messy redirect chains.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for E-E-A-T Proof & Editorial Rigor",
          intro:
            "Use structured prompts to tighten overbroad claims, surface firsthand experience, and strengthen AI search trust.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Citation & Trust Prompts",
              desc: "Format verified statistics, expert quotes, and dated benchmarks so answer engines cite your work.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Review this draft section and replace vague claims with specific, source-attributable statements including date, scope, and methodology caveats...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & People-First Editing Prompts",
              desc: "Audit drafts for fluff, unsupported superlatives, and missing firsthand proof before publishing.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Flag every unsubstantiated superlative or sweeping guarantee in this article draft and suggest calmer, evidence-accurate rewrites...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Research Hub Prompts",
              desc: "Connect your original benchmarks, methodology posts, and supporting guides into a trusted authority hub.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Plan a topical authority cluster anchored by one original benchmark study and 5 supporting deep-dive guides with consistent citations...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Go Deeper on People-First Sourcing & Trust Signals",
          intro:
            "Learn how primary sourcing, author credibility, and ranking tracking build durable search authority.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Trust & Evidence-Led SEO",
              summary:
                "Build content that survives every core update by pairing clear intent with verifiable primary sources.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings After E-E-A-T Refreshes",
              summary:
                "Measure visibility and impression gains after auditing claims, citations, and author proof.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Editorial QA & E-E-A-T Toolkit",
              summary:
                "Verify claims, audit E-E-A-T signals, check outbound domains, and test AI citation readiness free.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Content Evidence Review FAQs"
        faqs={faqs}
      />
    </>
  );
}
