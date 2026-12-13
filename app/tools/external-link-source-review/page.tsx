import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import Client from "@/features/external-links/Client";

const pageUrl = "https://doitwithai.tools/tools/external-link-source-review";
const title = "External Link and Source Review | Inspect Outbound Links";
const description =
  "Review outbound links, anchor text, source context, and rel attributes (sponsored, ugc, nofollow) in passage context. Log editorial decisions and export a CSV source checklist.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "external link source review",
    "outbound link auditor",
    "rel sponsored ugc nofollow checker",
    "outbound anchor text review tool",
    "seo source credibility audit",
    "editorial outbound link checklist",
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
        alt: "Do It With AI Tools External Link and Source Review Auditor",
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
    question: "Does this tool check HTTP status codes or broken links?",
    answer:
      "No. It extracts and inspects every outbound link inside your page's main content—along with anchor text, surrounding passage context, and rel attributes—without crawling external destinations. Pair it with our Outbound Link Checker when you also want live HTTP status checks.",
  },
  {
    question: "Does every external link need rel='nofollow'?",
    answer:
      "No. Ordinary editorial citations and primary sources do not need special qualification. Google recommends rel='sponsored' for paid or affiliate placements, rel='ugc' for user-generated content, and rel='nofollow' only when you do not want to endorse a destination.",
  },
  {
    question: "Is linking to a competitor an SEO mistake?",
    answer:
      "Not automatically. Judge every reference by whether it helps readers and accurately backs up your surrounding claim. Citing a primary study or official spec builds credibility even when published by an industry peer.",
  },
  {
    question: "Why does the same destination URL sometimes appear multiple times?",
    answer:
      "Each occurrence on your page can carry different anchor text, rel attributes, and surrounding context. Reviewing occurrences individually prevents overlooking a weak 'click here' anchor or missing sponsored tag on one instance.",
  },
  {
    question: "Why might some navigation or footer links be excluded?",
    answer:
      "The extractor focuses on main article content so your editorial review stays focused on body citations rather than sitewide navigation, sidebars, or footer boilerplate.",
  },
  {
    question: "Does a familiar domain guarantee a source is accurate?",
    answer:
      "No. Always open and inspect the exact destination page, publication date, methodology, and author credentials. This tool deliberately avoids invented domain authority scores.",
  },
  {
    question: "Can I paste raw HTML without providing a page URL?",
    answer:
      "Yes, though adding your article's URL lets the auditor resolve relative links cleanly and separate internal links from external origins.",
  },
  {
    question: "Does saving a keep/update/remove decision edit my live website?",
    answer:
      "No. Decisions are stored locally in your browser session so you can export a clean CSV editorial checklist and apply approved edits safely in your CMS.",
  },
];

export default function ExternalLinkSourceReviewPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools External Link & Source Relationship Auditor",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Extract every main-content outbound link with exact anchor text, host, and surrounding passage context",
          "Flag short generic anchors ('click here', 'source') for clearer reader-friendly wording",
          "Audit rel attributes against Google's editorial, sponsored, ugc, and nofollow qualification rules",
          "Record keep, update, or remove decisions with editorial notes and export a CSV review checklist",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to audit external links, anchor text, and rel attributes in three steps",
        description:
          "Import a public article URL or paste HTML, inspect each outbound link in passage context, and export your saved editorial decisions as CSV.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Fetch a public webpage URL or paste your draft HTML",
            text: "Enter the article URL (or paste HTML with the canonical page URL) to extract main-content outbound links cleanly.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect anchor wording, surrounding passage, and rel attributes",
            text: "Review flagged generic anchors, open each destination to verify primary evidence, and classify whether the link is editorial, paid, or UGC.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Save keep, update, or remove decisions and export CSV",
            text: "Record action notes for your writer or editor and download a clean CSV checklist before updating your CMS.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "External Link and Source Review", item: pageUrl },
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
        slug="external-link-source-review"
        title="External Link & Source Relationship Auditor"
        description="Inspect every outbound reference on a webpage in context. Audit anchor text, destination domains, and rel attributes (sponsored, ugc, nofollow) before publishing."
        categoryLabel="On-Page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <Client />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="external-link-source-review"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Outbound Link & Citation Audits",
          heading: "How Do Clean Outbound Links Strengthen E-E-A-T and AI Search Trust?",
          body: "Every external link should prove a specific claim, use descriptive anchor text instead of 'click here', and apply Google's rel attributes accurately—unqualified for genuine editorial sources, rel='sponsored' for paid or affiliate placements, and rel='ugc' for user-generated links. Well-sourced pages consistently earn stronger reader trust and AI Overview citations.",
        }}
        workflow={{
          eyebrow: "3-Step Editorial Source Review",
          heading: "Audit Every Outbound Reference in Context Before Publishing",
          intro:
            "Inspect anchor wording, surrounding passages, and rel qualification rules side-by-side without modifying your live site.",
          steps: [
            {
              num: "1",
              title: "Import Article URL or Draft HTML",
              body: "Fetch any public article or paste pre-publish HTML (with its page URL) to isolate main-content outbound references.",
            },
            {
              num: "2",
              title: "Review Context, Anchor & Rel",
              body: "Read each link inside its original paragraph, spot generic anchors, and check whether editorial, sponsored, or ugc rules apply.",
            },
            {
              num: "3",
              title: "Log Decisions & Export CSV",
              body: "Mark each link keep, update, or remove with clear notes, then export a structured CSV handoff for your editorial team.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Context-First Source Auditing",
          heading: "Why Editors & SEO Leads Audit Outbound Citations Here",
          intro:
            "A URL alone never tells you if a citation is accurate—reading the anchor and surrounding sentence together catches weak sourcing fast.",
          items: [
            {
              title: "Passage-Level Anchor & Context View",
              body: "Displays every outbound link alongside the exact paragraph where it appears and flags vague anchors like 'click here' or 'source'.",
              accent: "blue",
            },
            {
              title: "Accurate Google Rel Qualification Guidance",
              body: "Matches your declared link relationship (editorial, paid/sponsored, or UGC) directly to Google's current outbound link documentation.",
              accent: "emerald",
            },
            {
              title: "Non-Destructive Editorial Sign-Off & CSV",
              body: "Lets reviewers log keep, update, or remove actions with zero invented authority scores and export an audit-ready CSV checklist.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Google Outbound Link Qualification Matrix (2026)",
          heading: "Choosing the Right rel Attribute & Anchor Style Per Link Type",
          intro:
            "Follow Google's link qualification rules accurately so editorial citations pass natural attribution while commercial links stay compliant.",
          headers: [
            "Link Relationship",
            "Recommended rel Value",
            "Anchor Text Best Practice",
            "Editorial Review Check",
          ],
          rows: [
            [
              "Editorial Citation / Primary Source",
              "None required (standard link)",
              "Descriptive study, report, or doc title",
              "Confirm exact page supports claim & date is current",
            ],
            [
              "Paid / Affiliate / Sponsored Link",
              "rel=\"sponsored\" (or nofollow)",
              "Clear product or partner name + disclosure",
              "Verify commercial disclosure & proper rel tagging",
            ],
            [
              "User-Generated (Comments / Forum)",
              "rel=\"ugc\" (or nofollow)",
              "Watch for spammy exact-match keywords",
              "Remove low-value spam; keep genuinely helpful links",
            ],
            [
              "Untrusted / Unendorsed Example",
              "rel=\"nofollow\"",
              "Neutral, factual description",
              "Use when referencing a site you do not endorse",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Outbound Sourcing & E-E-A-T Playbook",
          heading: "Credibility-Building Citation Habits vs. Common Linking Mistakes",
          practicesTitle: "How to Make Every Outbound Link Work for Readers & SEO",
          practices: [
            {
              title: "Ask 'What Does This Link Prove or Add?' Before Keeping It",
              body: "Every external reference should substantiate a number, define a technical standard, or point to original primary evidence—cut filler links.",
            },
            {
              title: "Write Descriptive Anchors That Preview the Destination",
              body: "Phrases like 'Google's crawlable links documentation' tell both readers and search engines what is on the other side; 'click here' tells neither.",
            },
            {
              title: "Cite Primary Original Studies Instead of Secondary Rewrites",
              body: "Trace statistics back to the original survey, government dataset, or official documentation so your claims withstand fact-checking.",
            },
            {
              title: "Verify Publication Dates & Methodology, Not Just Domain Names",
              body: "A recognizable publication can still host an outdated 2019 article or opinion column—inspect the exact URL before citing it.",
            },
          ],
          mistakesTitle: "Outbound Linking Mistakes to Avoid",
          mistakes: [
            "Blanket-applying rel='nofollow' to every external link out of outdated 'PageRank sculpting' habits.",
            "Leaving affiliate, sponsored, or paid partner links unqualified without rel='sponsored'.",
            "Using generic one-word anchors ('here', 'source', 'link') that hurt accessibility and contextual clarity.",
            "Publishing data-heavy or YMYL articles with zero external primary citations to back up factual claims.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links",
          sourceLabel: "Google Search Central: Qualify Your Outbound Links",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore E-E-A-T & Citation SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This External Link Auditor",
          heading: "Six Practical Outbound Link & Source QA Workflows",
          items: [
            {
              title: "Pre-Publish Editorial Fact-Checking",
              body: "Paste draft HTML to verify every cited URL, anchor label, and surrounding claim before clicking publish.",
            },
            {
              title: "Affiliate & Sponsored Link Compliance Audits",
              body: "Spot commercial partner links missing rel='sponsored' across product reviews and comparison pages.",
            },
            {
              title: "Anchor Text & Accessibility Cleanup",
              body: "Catch vague 'click here' or 'read more' outbound anchors and rewrite them into clear, screen-reader-friendly phrases.",
            },
            {
              title: "Content Refresh & Stale-Source Replacement",
              body: "Review older high-traffic articles to replace outdated 2021–2023 citations with current primary benchmarks.",
            },
            {
              title: "E-E-A-T & AI Overview Citation Readiness",
              body: "Ensure key informational and YMYL guides link cleanly to verifiable primary documentation and research.",
            },
            {
              title: "Agency Writer & Freelancer Deliverable Sign-Off",
              body: "Export a CSV link review sheet with keep/update/remove notes so writers fix citations cleanly in one revision pass.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & AI Content Writer",
          headline: "Pair Spotless Outbound Citations With Full On-Page QA",
          description:
            "After auditing your external references, run a full structural check in On-Page Studio or refresh outdated sections directly inside the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit headings, metadata, readability, and citations in one workflow",
            "Rewrite outdated passages with clearer, primary-source framing",
            "Keep editorial credibility and technical SEO aligned on every publish",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Source Reviews With 6 Related Free SEO Tools",
          intro:
            "Check live HTTP status codes, audit factual claims, strengthen E-E-A-T signals, and verify AI citation readiness.",
          tools: [
            {
              slug: "outbound-link-checker",
              label: "Outbound Link Checker",
              why: "Test live HTTP status codes, redirects, and broken destinations across all external links on a page.",
            },
            {
              slug: "content-evidence-review",
              label: "Content Evidence Review",
              why: "Audit unsupported factual claims alongside your outbound citations so every key stat has clear backing.",
            },
            {
              slug: "eeat-content-auditor",
              label: "E-E-A-T Content Auditor",
              why: "Evaluate author transparency, primary sourcing, and trust signals across informational and YMYL pages.",
            },
            {
              slug: "ai-citation-readiness-checker",
              label: "AI Citation Readiness Checker",
              why: "Check whether your well-sourced articles are structured cleanly for AI Overviews and answer engines.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Run a complete on-page audit covering headings, internal links, metadata, and semantic coverage.",
            },
            {
              slug: "link-placement-quality-checker",
              label: "Link Placement Quality Checker",
              why: "Vet external publisher sites across 10 technical and editorial signals before citing or pitching them.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Better Citations & Anchor Clarity",
          intro:
            "Use proven prompts to replace vague anchors, locate primary sources, and tighten editorial fact-checking.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Descriptive Anchor Prompts",
              desc: "Rewrite generic 'click here' and 'source' links into concise, descriptive anchor phrases that fit naturally.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Rewrite these 6 generic outbound link anchors ('click here', 'this study') into concise, descriptive 3–6 word anchors matching each destination...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Citation & Trust Prompts",
              desc: "Strengthen factual grounding and source attribution so search engines and LLMs treat your page as authoritative.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Audit this article draft for unsupported statistics or vague claims and list the exact primary source type needed to back each one...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Internal vs. External Link Prompts",
              desc: "Balance external primary citations with strong internal links to your own supporting pillar and cluster guides.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Review where this draft links externally for basic definitions that we should instead cover and link internally inside our [Topic] hub...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build High-Trust, Well-Sourced Content That Ranks",
          intro:
            "Explore practical guides on editorial sourcing, E-E-A-T credibility, and on-page SEO best practices.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Sourcing & E-E-A-T",
              summary:
                "Combine primary-source citations with clean on-page structure to earn lasting search visibility.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings After Content & Source Refreshes",
              summary:
                "Track impression and click gains after replacing stale citations and cleaning up outbound links.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Editorial QA & Link Audit Stack",
              summary:
                "Audit external citations, check live status codes, and verify E-E-A-T readiness with zero login.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="External Link & Source Review FAQ"
        faqs={faqs}
      />
    </>
  );
}
