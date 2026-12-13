import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import LinkPlacementQualityCheckerClient from "@/features/link-placement-quality-checker/LinkPlacementQualityCheckerClient";

const pageUrl =
  "https://doitwithai.tools/tools/link-placement-quality-checker";
const title =
  "Free Guest Post & Link Placement Quality Checker | 10-Point Vetting Tool";
const description =
  "Vet guest post sites and link building prospects across 10 real on-page checkpoints: indexability, canonical alignment, outbound link density, dofollow ratio, and PBN footprints.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "link placement quality checker",
    "guest post site vetting tool",
    "backlink prospect quality checker",
    "check website for link farm pbn",
    "editorial backlink vetting checklist",
    "free guest post quality analyzer",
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
        alt: "Do It With AI Tools Guest Post and Link Placement Quality Checker",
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
    question:
      "How does the Guest Post & Link Placement Quality Checker evaluate a prospect?",
    answer:
      "It inspects 10 observable technical and editorial signals on the candidate page: (1) meta/header indexability, (2) self-referencing canonical alignment, (3) outbound dofollow vs. nofollow/sponsored policy, (4) external link density per 1,000 words, (5) internal-to-external link ratio, (6) 'write for us' and high-risk commercial footprints, (7) body word count and heading depth, (8) topical relevance overlap with your niche keywords, (9) author attribution and schema markup, and (10) publication/update timestamps.",
  },
  {
    question:
      "Does this tool invent Domain Rating (DR) or Domain Authority (DA) numbers?",
    answer:
      "No. Third-party authority metrics are proprietary to their vendors and are routinely gamed on expired-domain link farms. Instead, this tool inspects the actual HTML, HTTP headers, link density, and editorial signals on the exact page where your link would live.",
  },
  {
    question:
      "Why should I enter a sample article URL rather than just a bare homepage?",
    answer:
      "Auditing a real article URL (or your exact niche-edit target page) reveals whether individual posts are indexable, whether body links are dofollow or forced nofollow, and whether articles include real internal links and named authors.",
  },
  {
    question: "What outbound link density is considered a red flag?",
    answer:
      "When an article packs more than 15–22 external links per 1,000 words across unrelated domains—especially paired with zero internal links—it strongly resembles a paid guest-post farm or PBN page.",
  },
  {
    question: "Why does canonical tag alignment matter for link placements?",
    answer:
      "If a publisher page carries a <link rel='canonical'> pointing to the site's homepage or another URL, search engines ignore the article itself and consolidate link equity away from your placement.",
  },
  {
    question: "Can I compare multiple guest post prospects at once?",
    answer:
      "Yes. Enter up to 5 public URLs in batch mode to generate a side-by-side comparison scorecard and downloadable CSV or Word (.docx) vetting report.",
  },
  {
    question: "What if a publisher site blocks automated crawlers with a firewall?",
    answer:
      "Switch to the 'Inspect Pasted Publisher HTML' tab, copy the page source from your browser, and run the exact same 10-point audit locally.",
  },
  {
    question: "What exports are included for agency or client sign-off?",
    answer:
      "Download a side-by-side CSV prospect matrix for spreadsheets or an editable Microsoft Word (.docx) vetting audit detailing all 10 checkpoints per site.",
  },
];

export default function LinkPlacementQualityCheckerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Guest Post & Link Placement Quality Checker",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Audit up to 5 candidate publisher URLs (or pasted HTML) across 10 real on-page checkpoints",
          "Detect hidden noindex directives, misconfigured canonicals, and sitewide nofollow policies",
          "Measure external links per 1,000 words, internal-to-external link ratios, and spam footprints",
          "Check topical keyword overlap, named author schema, and export CSV or Word (.docx) scorecards",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to vet a guest post or link placement prospect in three steps",
        description:
          "Submit up to 5 sample article URLs with your niche keywords, inspect the 10-point technical and editorial scorecard, and export CSV or DOCX.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter up to 5 sample article URLs (or paste publisher HTML)",
            text: "Use representative article URLs rather than bare homepages so the analyzer checks actual post-level indexability and link behavior.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Add your niche keywords for topical relevance scoring",
            text: "Provide 3–6 core industry topics to verify whether the candidate page genuinely aligns with your subject area.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Compare the 10 checkpoints and export CSV or DOCX",
            text: "Filter out noindex pages, canonical traps, and high-outbound link farms, then download client-ready vetting scorecards.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Link Placement Quality Checker", item: pageUrl },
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
        slug="link-placement-quality-checker"
        title="Guest Post & Link Placement Quality Vetting Scorecard"
        description="Inspect candidate publisher pages across 10 real technical and editorial checkpoints before outreach. Catch hidden noindex tags, sitewide nofollow policies, outbound link farms, and PBN footprints."
        categoryLabel="Off-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <LinkPlacementQualityCheckerClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="link-placement-quality-checker"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Backlink Prospect Vetting",
          heading: "How Do You Evaluate Link Placement Quality Before Pitching a Site?",
          body: "Never judge a publisher on Domain Rating alone—expired-domain link farms routinely inflate DR while publishing unindexed articles stuffed with paid links. Vet a real sample article across observable signals: indexability, self-referencing canonical, contextual dofollow policy, low outbound density (<10 external links per 1,000 words), topical relevance, and genuine author attribution.",
        }}
        workflow={{
          eyebrow: "3-Step Publisher Vetting Workflow",
          heading: "Qualify Up to 5 Link Prospects Side-by-Side Before Outreach",
          intro:
            "Replace gut-feel spreadsheets with a repeatable 10-point technical and editorial scorecard built directly from live HTML evidence.",
          steps: [
            {
              num: "1",
              title: "Paste Sample Article URLs",
              body: "Enter up to 5 representative article URLs (or switch to Paste HTML if a firewall blocks bots) so you inspect real post templates.",
            },
            {
              num: "2",
              title: "Add Your Niche Keywords",
              body: "Supply 3–6 industry topics so the scorecard checks genuine page-level topical alignment alongside technical link health.",
            },
            {
              num: "3",
              title: "Compare & Export CSV / DOCX",
              body: "Spot noindex traps, canonical mismatches, and spam footprints immediately, then export a client-ready vetting report.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Real On-Page Evidence",
          heading: "Why Agencies & In-House SEOs Vet Prospects Here Before Pitching",
          intro:
            "Controlling risk before exposure saves outreach hours, protects your link profile, and gives clients transparent approval criteria.",
          items: [
            {
              title: "10 Observable Technical & Editorial Checks",
              body: "Audits indexability, canonicals, rel policies, outbound link density, internal link ratio, E-E-A-T author schema, and spam footprints.",
              accent: "blue",
            },
            {
              title: "Zero Inflated Third-Party DR/DA Guessing",
              body: "Evaluates the real HTML where your link will live rather than easily manipulated expired-domain authority scores.",
              accent: "emerald",
            },
            {
              title: "Batch 5-Site Comparison & DOCX/CSV Exports",
              body: "Compare strong editorial publications against risky guest-post farms side-by-side and download approval packets in one click.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 Link Placement Vetting Benchmarks",
          heading: "Strong Editorial Publisher vs. High-Risk Link Farm Signals",
          intro:
            "Use these concrete on-page thresholds to approve high-value placements and reject risky domains before committing outreach time.",
          headers: [
            "On-Page Checkpoint",
            "Strong Editorial Site",
            "Caution / Review Needed",
            "High-Risk Red Flag",
          ],
          rows: [
            [
              "Indexability & Canonical",
              "index, follow + self-referencing canonical",
              "Missing canonical or redirect chain",
              "noindex meta/header or canonical pointing to homepage",
            ],
            [
              "Outbound Link Density",
              "2–10 contextual links per 1,000 words",
              "11–15 links/1,000 words across mixed topics",
              ">15–22 external links/1,000 words + zero internal links",
            ],
            [
              "Link Attribute Policy",
              "Natural editorial dofollow in main body copy",
              "Mixed dofollow & nofollow depending on section",
              "Sitewide forced nofollow or undisclosed paid placements",
            ],
            [
              "Editorial & E-E-A-T Signals",
              "Named author bio, Article schema, recent dates",
              "Generic staff byline or thin heading structure",
              "'Write For Us' hub + casino, CBD, crypto & essay links",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Editorial Link Quality Playbook",
          heading: "Smart Prospect Vetting Habits vs. Costly Link-Building Mistakes",
          practicesTitle: "How to Qualify High-Value Link Placements Consistently",
          practices: [
            {
              title: "Start With Topical Relevance Before Looking at Authority Metrics",
              body: "A contextual link from a focused industry publication ranking for your niche keywords outperforms a high-DR general blog covering pets, crypto, and finance.",
            },
            {
              title: "Always Inspect a Published Article, Not Just the Homepage",
              body: "Homepages almost always look indexable and clean—individual guest posts are where hidden noindex tags, forced nofollow rules, and link stuffing hide.",
            },
            {
              title: "Check Internal Linking & Real Author Bylines",
              body: "Genuine publications weave articles into their own site architecture with internal links and real human authors—orphan guest-post pages pass minimal equity.",
            },
            {
              title: "Audit Co-Citations & Outbound Neighbors",
              body: "If a candidate post links out to payday loans, online casinos, or unrelated commercial anchors, walk away regardless of how high its DR looks.",
            },
          ],
          mistakesTitle: "Link Prospecting Mistakes to Avoid",
          mistakes: [
            "Approving guest post or niche-edit targets solely on DR/DA without checking live page indexability or canonical tags.",
            "Paying for placements on sites advertising public 'Write For Us' guest-post pricing menus across dozens of unrelated niches.",
            "Accepting links buried in author bios, footers, or sidebar widgets instead of natural editorial body context.",
            "Skipping post-publication verification—always confirm the final live URL matches the vetted template.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/essentials/spam-policies#link-spam",
          sourceLabel: "Google Search Central: Link Spam Policies",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Off-Page SEO & Link Quality Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Link Placement Vetting Tool",
          heading: "Six Practical Link Quality & Prospect Screening Workflows",
          items: [
            {
              title: "Guest Post Publisher Qualification",
              body: "Verify that target blogs index contributor posts, pass natural editorial links, and maintain clean outbound density.",
            },
            {
              title: "Niche-Edit & Link-Insertion Auditing",
              body: "Inspect the exact existing article URL before requesting a contextual link addition to confirm topical overlap and clean canonicals.",
            },
            {
              title: "Digital PR & Trade Outlet Screening",
              body: "Quickly vet unfamiliar trade publications before investing time in custom founder commentary or exclusive data pitches.",
            },
            {
              title: "Agency Client Link-Approval Scorecards",
              body: "Export standardized CSV matrices and editable Word (.docx) audits for transparent client sign-off.",
            },
            {
              title: "Competitor Backlink Gap Filtering",
              body: "Clean raw competitor referring domains by separating genuine editorial publishers from low-quality link farms.",
            },
            {
              title: "PBN & Expired-Domain Link Farm Detection",
              body: "Catch classic PBN footprints—zero internal links, generic 'Admin' authors, thin copy, and spammy outbound co-citations.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page Studio & AI Content Writer",
          headline: "Create Editorial-Grade Guest Articles & Target Pages",
          description:
            "Once a publisher passes your 10-point vetting check, draft an authoritative guest contribution in the AI Content Writer and verify your own target landing page in On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Draft genuinely helpful, E-E-A-T-ready guest articles editors accept quickly",
            "Ensure your own destination pages deserve editorial backlinks",
            "Align off-page placements with your core on-page keyword clusters",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Link Quality Stack With 6 Related Free Tools",
          intro:
            "Find broken links on vetted sites, draft tailored outreach, verify live placements, and audit outbound link quality.",
          tools: [
            {
              slug: "backlink-verification-tool",
              label: "Backlink Verification Tool",
              why: "Confirm your live link placement, anchor text, and rel attributes once an approved article publishes.",
            },
            {
              slug: "broken-link-opportunity-finder",
              label: "Broken Link Opportunity Finder",
              why: "Scan vetted publisher resource pages for confirmed HTTP 404/410 links you can offer to replace.",
            },
            {
              slug: "outreach-email-builder",
              label: "Outreach Email Builder",
              why: "Draft concise, personalized pitches for every qualified site that passes your 10-point scorecard.",
            },
            {
              slug: "competitor-backlink-gap-analyzer",
              label: "Competitor Backlink Gap Analyzer",
              why: "Source fresh prospect domains already linking to 2–5 of your direct niche competitors.",
            },
            {
              slug: "disavow-file-generator",
              label: "Disavow File Generator",
              why: "Compile a clean Google-compliant disavow file if an audit uncovers severe paid link-farm spam.",
            },
            {
              slug: "external-link-source-review",
              label: "External Link & Source Review",
              why: "Audit outbound links, anchor text, and rel attributes on your own articles before publishing.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Editorial Pitching & Authority Building",
          intro:
            "Use structured prompts to pitch unique guest-article angles and strengthen author E-E-A-T signals.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Guest Article Pitch Prompts",
              desc: "Propose concrete, gap-filling guest-post outlines tailored to a vetted publication's real readership.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Suggest 3 original, data-backed guest article angles for [Publisher] that fill a clear gap in their recent [Topic] coverage...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Authority & Citation Prompts",
              desc: "Prioritize earned placements on trusted publications that lift both organic search and LLM visibility.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Evaluate these 5 industry publications on topical authority, audience overlap, and editorial credibility for a 2026 citation campaign...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Link Target Prompts",
              desc: "Match each qualified publisher to the exact commercial or hub page on your site that needs topical link support.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Pair these 5 vetted niche publications with the highest-leverage target URLs and natural anchor concepts in our [Topic] cluster...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Build a Clean, Durable Backlink Profile That Survives Updates",
          intro:
            "Read practical guides on off-page vetting, editorial authority, and tracking ranking improvements.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Safe Link Acquisition",
              summary:
                "Combine strict publisher vetting with high-utility content hubs to earn links that compound safely.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings After New Placements Land",
              summary:
                "Measure whether vetted editorial backlinks actually lift impressions and clicks on target URLs.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Backlink Vetting & Verification Stack",
              summary:
                "Vet prospects, pitch editors, and confirm live links in one transparent browser toolkit.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Guest Post & Link Placement Quality Checker FAQ"
        faqs={faqs}
      />
    </>
  );
}
