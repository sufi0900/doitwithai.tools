import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import OutboundLinkCheckerClient from "@/features/outbound-link-checker/OutboundLinkCheckerClient";

const pageUrl = "https://doitwithai.tools/tools/outbound-link-checker";
const title = "Free Outbound Link Checker & External SEO Link Auditor";
const description =
  "Audit your outbound links, anchor text, rel attributes (nofollow, sponsored, ugc), and citation authority with instant SEO-safe HTML and Markdown fixes.";
const image = `https://doitwithai.tools/api/og?${new URLSearchParams({
  title,
  category: "AI SEO · Link Audit & Citation Verification",
  ctaText: "Inspect. Qualify. Protect.",
  features:
    "Outbound Rel Tag Checker,Anchor Leak Prevention,Auto-Repaired HTML Links",
})}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "outbound link checker",
    "external link auditor",
    "rel sponsored checker",
    "nofollow ugc link checker",
    "external anchor text audit",
    "outbound link seo tool",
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
    question: "What does an outbound link checker inspect for SEO and AI search?",
    answer:
      "It parses your HTML and Markdown links to verify HTTPS security, Google rel attribute compliance (rel='sponsored', rel='ugc', rel='nofollow', rel='noopener'), primary-source deep-link quality, and whether any external anchor text accidentally leaks your page's primary target keyword.",
  },
  {
    question:
      "When should I use rel='sponsored' vs. rel='nofollow' vs. rel='ugc' on external links?",
    answer:
      "Per Google Search Central guidelines, use rel='sponsored' on affiliate links, paid placements, and compensated partner URLs; use rel='ugc' on user-generated comments or forum posts; and use rel='nofollow' when you cannot vouch for an external page's editorial integrity. Leave genuine editorial citations as standard unqualified links.",
  },
  {
    question:
      "Why is linking out with my page's primary target keyword dangerous for SEO?",
    answer:
      "When you hyperlink your own target keyword to an external domain, you signal to search engines that the external destination is the authoritative resource for that exact query—creating an external anchor leak that can compete with your own page.",
  },
  {
    question:
      "Do outbound links to authoritative sources help Google E-E-A-T and AI citations?",
    answer:
      "Yes. While outbound links aren't a direct ranking shortcut on their own, citing specific HTTPS deep links from primary standards bodies, official docs, government datasets, and peer-reviewed studies backs up factual claims and helps readers and AI answer engines verify your sources.",
  },
  {
    question:
      "Why does the checker flag bare homepage URLs (like https://example.com/)?",
    answer:
      "Bare root URLs rarely substantiate a specific claim, statistic, or technical standard. Replacing root domain links with the exact documentation page or study URL improves reader verification and citation precision.",
  },
  {
    question: "Should I put rel='nofollow' on every outbound link by default?",
    answer:
      "No. Blanket nofollowing legitimate editorial citations provides no PageRank hoarding advantage and can reduce the semantic clarity of your references. Reserve rel='sponsored', rel='ugc', and rel='nofollow' for links that actually require qualification.",
  },
];

export default function OutboundLinkCheckerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Outbound Link Checker & External SEO Link Auditor",
        alternateName: [
          "Outbound Link Checker",
          "External Link & Rel Attribute Auditor",
          "Affiliate & Sponsored Link Compliance Checker",
        ],
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Parse HTML <a> tags, Markdown links, and raw URLs simultaneously",
          "Audit rel='sponsored', rel='ugc', rel='nofollow', and rel='noopener' compliance",
          "Flag external anchors that leak your page's primary target keyword",
          "Catch insecure http:// links, bare root homepages, and generic 'click here' anchors",
          "Generate instant copy-ready repaired HTML snippets and CSV exports",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to audit outbound links for rel compliance and anchor safety in three steps",
        description:
          "Inspect external HTML and Markdown links for Google rel compliance, HTTPS security, deep-link authority, and keyword anchor leaks.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter your target keyword, domain, and HTML or Markdown links",
            text: "Provide your page's primary keyword and root domain so internal links are separated from external citations, then paste your links.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review flagged rel compliance, HTTPS, and anchor leak diagnostics",
            text: "Inspect every link for missing rel='sponsored' on affiliate parameters, insecure http:// URLs, bare homepages, and exact-keyword anchor conflicts.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy auto-repaired HTML links or export the CSV audit",
            text: "Replace weak or non-compliant markup with the repaired, SEO-safe HTML snippet before publishing or refreshing your article.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Outbound Link Checker", item: pageUrl },
        ].map((s, i) => ({ "@type": "ListItem", position: i + 1, ...s })),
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="outbound-link-checker"
        title="Free Outbound Link Checker & External SEO Link Auditor"
        description="Inspect your external HTML and Markdown links for rel=&ldquo;sponsored&rdquo; / &ldquo;nofollow&rdquo; compliance, target-keyword anchor leaks, insecure HTTP URLs, and E-E-A-T deep-link authority—with instant, copy-ready HTML repairs."
        categoryLabel="LINK AUDIT & VERIFICATION"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <OutboundLinkCheckerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="outbound-link-checker"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Outbound Link SEO",
          heading: "How Should You Qualify & Optimize Outbound Links for SEO?",
          body: "Qualify paid and affiliate links with rel='sponsored noopener', tag user submissions with rel='ugc', and use rel='nofollow' only when you cannot vouch for a destination—while leaving genuine editorial citations unqualified. Never hyperlink your page's primary target keyword to an external site, and link directly to specific HTTPS studies or documentation.",
        }}
        workflow={{
          eyebrow: "3-Step Outbound Link Audit",
          heading: "Audit Rel Compliance, Anchor Safety & Deep Links in Seconds",
          intro:
            "Paste HTML <a> tags, Markdown links, or raw URLs from any draft to catch compliance gaps and generate clean replacement markup.",
          steps: [
            {
              num: "1",
              title: "Set Target Keyword & Paste Links",
              body: "Enter your page's primary keyword and domain so internal links are excluded, then paste your HTML or Markdown outbound links.",
            },
            {
              num: "2",
              title: "Inspect Rel, HTTPS & Anchor Flags",
              body: "Review missing rel='sponsored' tags on ?ref=/?via=/?aff= URLs, target-keyword anchor leaks, insecure http:// links, and bare homepages.",
            },
            {
              num: "3",
              title: "Copy Repaired HTML or Export CSV",
              body: "Grab the auto-repaired, SEO-safe HTML snippet with clean rel attributes and descriptive anchors—or export the audit table as CSV.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Editorial & Compliance Precision",
          heading: "Why SEOs & Affiliate Publishers Audit Outbound Links Before Publishing",
          intro:
            "Go beyond basic status checks by validating Google's rel qualification rules, protecting your own target keyword, and enforcing deep-link citation quality.",
          items: [
            {
              title: "Affiliate & Rel Attribute Compliance",
              body: "Automatically detects ?ref=, ?aff=, and ?via= tracking parameters missing rel='sponsored' and ensures target='_blank' links include rel='noopener'.",
              accent: "blue",
            },
            {
              title: "Target-Keyword Anchor Leak Guard",
              body: "Flags any external link whose anchor text matches your own page's primary keyword so you never hand topical relevance to a competing URL.",
              accent: "emerald",
            },
            {
              title: "One-Click Repaired HTML Output",
              body: "Generates clean, compliant HTML replacement tags alongside E-E-A-T deep-link recommendations and CSV exports.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Google Rel Attribute Matrix",
          heading: "Qualifying Outbound Links Correctly in 2026 (Dofollow vs. Sponsored vs. UGC)",
          intro:
            "Use the right rel attribute for every external relationship so Google understands your editorial intent without over-nofollowing legitimate citations.",
          headers: [
            "Outbound Link Scenario",
            "Recommended Rel Attribute",
            "Anchor Text Rule",
            "SEO & E-E-A-T Impact",
          ],
          rows: [
            [
              "Editorial Primary Citation (.gov, .edu, Official Docs)",
              "Standard unqualified (add rel='noopener' if _blank)",
              "Specific study, standard, or specification title",
              "Strongest factual verification & semantic clarity",
            ],
            [
              "Affiliate, Partner, or Paid Placement",
              "rel='sponsored noopener'",
              "Brand or product name (never your target keyword)",
              "Full Google link-spam policy compliance",
            ],
            [
              "User Comments, Forum Posts & Reviews",
              "rel='ugc nofollow noopener'",
              "Descriptive context; strip raw spam URLs",
              "Protects site trust from untrusted user links",
            ],
            [
              "Unverified or Untrusted External Page",
              "rel='nofollow noopener'",
              "Neutral brand or claim reference",
              "Prevents unintended endorsement signals",
            ],
            [
              "Direct Competitor Feature Reference",
              "rel='nofollow noopener' (if cited at all)",
              "Brand name only (never commercial head terms)",
              "Avoids passing equity to a direct SERP rival",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 External Citation Playbook",
          heading: "High-Trust Outbound Linking vs. Common Compliance Mistakes",
          practicesTitle: "Outbound Linking Habits That Strengthen Trust",
          practices: [
            {
              title: "Link Directly to Primary Deep URLs, Never Bare Homepages",
              body: "Point citations straight to the specific documentation section, research paper, or official dataset URL that proves your claim.",
            },
            {
              title: "Leave Genuine Editorial Citations Unqualified (Dofollow)",
              body: "Google treats legitimate editorial links as helpful web context—blanket nofollowing authoritative sources offers zero ranking benefit.",
            },
            {
              title: "Keep Affiliate & Partner Links Tagged rel='sponsored'",
              body: "Consistently tag compensated URLs with rel='sponsored noopener' across reviews, listicles, and comparison tables.",
            },
            {
              title: "Audit Existing Posts Periodically for External Link Rot",
              body: "External pages move, expire, or get parked over time—replace dead 404s and multi-hop redirects during quarterly content refreshes.",
            },
          ],
          mistakesTitle: "Outbound Link Mistakes to Avoid",
          mistakes: [
            "Hyperlinking your page's exact target keyword to an external site instead of using the cited source's name or study title.",
            "Leaving affiliate tracking URLs (?ref=, ?via=, ?aff=) without rel='sponsored', risking Google link-spam violations.",
            "Pasting legacy http:// links or messy UTM-laden URLs copied from social feeds into permanent editorial articles.",
            "Using vague 'click here' or 'source' anchors that fail both human scannability and screen-reader accessibility.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links",
          sourceLabel: "Google Search Central: Qualify Your Outbound Links",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Citation & Link Quality Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Outbound Link Checker",
          heading: "Six Practical External Link QA Workflows",
          items: [
            {
              title: "Affiliate & Product Review Publishers",
              body: "Verify every partner and affiliate link carries rel='sponsored noopener' and doesn't leak commercial target keywords.",
            },
            {
              title: "YMYL, SaaS & Technical Documentation Teams",
              body: "Confirm all external references use HTTPS deep links pointing to official specs, standards, and primary studies.",
            },
            {
              title: "Pre-Publish Editorial QA Checklists",
              body: "Paste a finished article's HTML or Markdown links to catch 'click here' anchors and bare root URLs in one pass.",
            },
            {
              title: "Content Refresh & Link-Rot Cleanup",
              body: "Standardize legacy outbound links when updating older guides for 2026 accuracy and clean rel compliance.",
            },
            {
              title: "Guest Post & Contributed Article Moderation",
              body: "Inspect contributor drafts for hidden affiliate parameters, exact-match anchor grabs, or unverified external domains.",
            },
            {
              title: "Agency Client Compliance Audits",
              body: "Export CSV outbound-link audit sheets and drop-in repaired HTML snippets for client dev or editorial teams.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Verify Outbound Citations Alongside Full On-Page SEO Signals",
          description:
            "Open On-Page Studio to audit external links, internal links, headings, and schema on any live URL—or draft well-cited guides inside the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Inspect outbound links together with 8 on-page SEO pillars",
            "Keep editorial citations compliant and anchor-safe from draft to publish",
            "Pair clean external sourcing with strong internal cluster links",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Link Quality Stack With 6 Related Free Tools",
          intro:
            "Evaluate external source credibility, audit internal anchors, verify backlinks, and find broken-link opportunities.",
          tools: [
            {
              slug: "external-link-source-review",
              label: "External Link & Source Review",
              why: "Evaluate the factual credibility and authority of the external domains your article cites.",
            },
            {
              slug: "internal-link-anchor-auditor",
              label: "Internal Link Anchor Auditor",
              why: "Audit your internal links for anchor cannibalization, generic CTAs, and accidental internal nofollow leaks.",
            },
            {
              slug: "internal-link-opportunity-finder",
              label: "Internal Link Opportunity Finder",
              why: "Balance external citations with natural contextual internal links across your own topic cluster.",
            },
            {
              slug: "backlink-verification-tool",
              label: "Backlink Verification Tool",
              why: "Check whether external publishers linking back to your site keep your live link and expected rel attributes intact.",
            },
            {
              slug: "broken-link-opportunity-finder",
              label: "Broken Link Opportunity Finder",
              why: "Spot dead outbound links on target pages and turn broken references into outreach opportunities.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Run a complete 8-pillar HTML audit covering outbound links, headings, metadata, and structured data.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Outbound Compliance & E-E-A-T Sourcing",
          intro:
            "Use structured prompts to upgrade weak citations into primary HTTPS deep links and verify affiliate rel compliance.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Citation QA Prompts",
              desc: "Audit article drafts for missing rel='sponsored' tags, insecure http:// links, and keyword-leaking external anchors.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Audit all external HTML/Markdown links in this draft targeting [Keyword]: flag missing rel='sponsored' on affiliate URLs and rewrite leaky anchors...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Strengthen factual verifiability by pairing every key statistic with a primary-source deep link and descriptive entity anchor.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Replace every bare homepage citation or 'click here' link in this guide with a descriptive 4–6 word entity anchor pointing to primary docs...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Editorial Governance Prompts",
              desc: "Standardize when writers should link internally to your own hub vs. externally to primary industry documentation.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Create an editorial linking policy distinguishing when writers must link to our internal pillar pages vs. citing external primary studies...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build Trustworthy Pages With Clean Citations & Link Hygiene",
          intro:
            "Learn how primary sourcing, rel compliance, and on-page link architecture reinforce organic rankings.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Citation & Link Hygiene",
              summary:
                "Back up claims with primary HTTPS deep links while protecting your page's target keyword anchors.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Monitor Content Quality Signals",
              summary:
                "Track how clean outbound citations, refreshed links, and E-E-A-T upgrades impact organic positions.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Link Audit & Citation QA Toolkit",
              summary:
                "Combine outbound compliance checks, source reviews, and internal anchor audits in one free stack.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Outbound Link Checker & External SEO FAQ"
        faqs={faqs}
      />
    </>
  );
}
