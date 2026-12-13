import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import GapClient from "@/features/backlink-gap/GapClient";

const pageUrl =
  "https://doitwithai.tools/tools/competitor-backlink-gap-analyzer";
const title = "Competitor Backlink Gap Analyzer | Compare CSV Exports";
const description =
  "Compare your backlink exports with up to 5 competitors directly in your browser. Find referring-domain gaps, inspect source evidence, shortlist prospects, and export CSV reports.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "competitor backlink gap analyzer",
    "link intersect tool",
    "backlink gap csv comparison",
    "referring domain gap finder",
    "competitor link building prospects",
    "free backlink intersect tool",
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
        alt: "Do It With AI Tools Competitor Backlink Gap Analyzer",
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
    question: "What is a competitor backlink gap analysis?",
    answer:
      "A backlink gap (or link intersect) analysis subtracts your referring domains from your competitors' referring domains to surface publishers already linking to rivals in your niche—but not yet linking to you. Always verify apparent gaps because sampled exports can omit existing links.",
  },
  {
    question: "Can I analyze competitors by typing only their domain names?",
    answer:
      "No. This tool compares backlink CSV/TSV exports or plain domain/URL lists you supply from Search Console, Bing Webmaster Tools, Ahrefs, Semrush, Moz, or outreach sheets. It does not query a paid backlink database automatically.",
  },
  {
    question: "How many competitors and rows can I compare?",
    answer:
      "Compare your own dataset against 1 to 5 competitors. Each dataset accepts up to 5,000 records, 100 columns, and 2 MB of decoded source text—all processed locally inside your browser.",
  },
  {
    question: "Why are domains linking to multiple competitors the highest priority?",
    answer:
      "A site linking to 2, 3, or all 5 of your direct rivals—such as an industry roundup, comparison guide, or curated directory—has already shown repeated editorial willingness to cover solutions in your category.",
  },
  {
    question: "How are duplicate rows and subdomains handled?",
    answer:
      "Identical normalized linking records are deduplicated per dataset so multiple links from one site cannot inflate competitor match counts. Registrable-domain grouping uses public suffix rules (preserving private hosted subdomains), while exact-host mode separates subdomains while grouping www.",
  },
  {
    question: "Are my uploaded competitor CSV exports sent to a server?",
    answer:
      "No. All parsing, domain grouping, filtering, and shortlist notes run locally in your browser. You can download a project file to resume later or export filtered CSV shortlists.",
  },
  {
    question: "Can I mix exports from different providers like GSC and Ahrefs?",
    answer:
      "Yes, with care. Column mapping handles different provider headers, and imported authority labels stay attached to their original provider without being blended into invented scores. Keep in mind GSC exports are sampled differently than commercial crawlers.",
  },
  {
    question: "What should I do after building a gap shortlist?",
    answer:
      "Open the actual linking page to confirm the link is live, check why the editor linked to your rivals (roundup, comparison, data citation, or directory), and craft a specific pitch showing what your resource adds.",
  },
];

export default function CompetitorBacklinkGapAnalyzerPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Competitor Backlink Gap Analyzer",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Compare your own backlink export against up to 5 competitors locally in your browser",
          "Import CSV, TSV, or plain domain/URL lists with interactive column mapping",
          "Filter by Missing From Your Export, All-Competitors Overlap, Shared, and Own-Only views",
          "Group by registrable domain (public suffix aware) or exact host without inflating counts",
          "Shortlist prospects with review notes, save/restore projects, and export CSV evidence",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to run a competitor backlink gap analysis and build a prospect shortlist in three steps",
        description:
          "Import your own backlink export alongside 1 to 5 rival exports, filter high-overlap referring domains, and export an evidence-backed outreach shortlist.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Upload your own backlink export and 1 to 5 peer competitors",
            text: "Add your own referring-domain or linking-page CSV/TSV first, then add 2–5 realistic peer competitors serving the same audience.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Confirm column mapping and inspect overlap views",
            text: "Verify source URL, target, anchor, and rel mappings, then focus on domains linking to multiple competitors while absent from your list.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Shortlist relevant publishers and export CSV evidence",
            text: "Expand source records to inspect linking pages, add review notes, save your project, and export your vetted outreach shortlist as CSV.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Competitor Backlink Gap Analyzer", item: pageUrl },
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
        slug="competitor-backlink-gap-analyzer"
        title="Find competitor backlink gaps you can actually review"
        description="Compare supplied backlink exports, uncover referring-source overlap, and turn apparent gaps into an evidence-based shortlist."
        categoryLabel="Off-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <GapClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="competitor-backlink-gap-analyzer"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Competitor Link Intersect",
          heading: "How Do You Turn a Competitor Backlink Gap Into Real Links?",
          body: "Compare your backlink export against 2 to 5 peer competitors targeting the same audience, subtract domains already linking to you, and prioritize publishers linking to multiple rivals—especially roundups, comparison lists, and curated directories. Always inspect the actual linking page and pitch a clear differentiator rather than chasing raw authority scores.",
        }}
        workflow={{
          eyebrow: "3-Step Backlink Gap Workflow",
          heading: "Compare Exports, Spot Multi-Rival Overlap & Build a Vetted Shortlist",
          intro:
            "Everything runs privately in your browser—up to 5,000 records per dataset across your site and up to 5 competitors.",
          steps: [
            {
              num: "1",
              title: "Load Your Export & 1–5 Competitors",
              body: "Upload CSV/TSV exports (GSC, Bing, Ahrefs, Semrush, Moz) or paste domain/URL lists and confirm column mappings.",
            },
            {
              num: "2",
              title: "Filter Multi-Competitor Overlap",
              body: "Switch between Missing From Your Export, All-Competitors Overlap, and Shared views while deduplicating repeat rows per domain.",
            },
            {
              num: "3",
              title: "Vet Source Pages & Export Shortlist",
              body: "Expand referring groups to inspect linking pages, anchors, and rel values, record shortlist notes, and export clean CSVs.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Transparent Browser-Local Intersect",
          heading: "Why SEO Teams & Agencies Run Gap Audits in This Workspace",
          intro:
            "No invented scores and no hidden server uploads—just clean set-difference math, honest provider labels, and built-in shortlist triage.",
          items: [
            {
              title: "Deduplicated Multi-Competitor Overlap",
              body: "Counts unique referring domains cleanly so a site linking to one competitor 40 times never inflates its overlap count.",
              accent: "blue",
            },
            {
              title: "Public-Suffix Domain & Exact-Host Grouping",
              body: "Handles multi-part TLDs (like .co.uk) and private hosting suffixes accurately, with an exact-host toggle for subdomain audits.",
              accent: "emerald",
            },
            {
              title: "Built-In Shortlisting & Project Save/Restore",
              body: "Tag prospects, write pitch notes, export filtered evidence CSVs, and download full project files to continue later.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Gap Comparison Views Explained",
          heading: "How to Prioritize Each Backlink Gap View (2026)",
          intro:
            "Start with multi-competitor overlap for the warmest outreach wins, then inspect shared domains for deeper placement gaps.",
          headers: [
            "Comparison View",
            "What It Reveals",
            "Outreach Priority",
            "Recommended Next Action",
          ],
          rows: [
            [
              "All Competitors, Missing for You",
              "Every included rival has a link from this referring domain",
              "Highest (proven category interest)",
              "Inspect linking page—likely a roundup, comparison, or niche directory",
            ],
            [
              "Missing From Your Export (2+ Rivals)",
              "Multiple competitors appear, absent from your dataset",
              "High (strong topical overlap)",
              "Check link type (editorial vs. PR vs. partner) and shortlist best fits",
            ],
            [
              "Missing From Your Export (1 Rival)",
              "Unique to a single competitor's dataset",
              "Selective (verify relevance)",
              "Filter out brand-specific press or partnerships you can't replicate",
            ],
            [
              "Shared With Competitors",
              "Both your site and at least one rival are linked",
              "Maintenance & expansion",
              "Compare target URLs, anchors, and placement prominence",
            ],
            [
              "Only in Your Export",
              "Present in your data, absent from competitor exports",
              "Competitive moat review",
              "Identify which linkable assets earn you unique coverage and double down",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Link Intersect Playbook",
          heading: "Smart Backlink Gap Strategy vs. Common Pitfalls",
          practicesTitle: "How to Get High-ROI Prospects From a Gap Audit",
          practices: [
            {
              title: "Pick 2–5 Realistic Peer Competitors, Not Mega-Portals",
              body: "Comparing a boutique SaaS against Wikipedia or giant enterprise incumbents floods your list with unreachable brand press. Choose direct audience peers.",
            },
            {
              title: "Prioritize Topical Relevance & Real Organic Traffic",
              body: "A niche-relevant blog or industry tool roundup with active readers delivers far better SEO and referral value than an unrelated high-DR directory.",
            },
            {
              title: "Group Prospects by Link Type Before Drafting Pitches",
              body: "Roundups, comparison tables, integration directories, and data citations each require a completely different outreach angle.",
            },
            {
              title: "Verify Apparent Gaps Against Live Pages First",
              body: "Historical or sampled exports can contain lost links or miss your own recent links—verify top shortlist URLs live before emailing editors.",
            },
          ],
          mistakesTitle: "Backlink Gap Mistakes to Avoid",
          mistakes: [
            "Chasing every single domain in a 1,000-row gap export instead of filtering down to the top 20–50 genuinely relevant publishers.",
            "Blending incompatible third-party authority scores across different SEO tools as if they were equivalent.",
            "Pitching competitor-specific PR stories, founder interviews, or exclusive sponsorships that cannot be replicated.",
            "Assuming an empty own-site export proves you have zero backlinks—always export your full GSC/backlink list first.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/fundamentals/seo-starter-guide",
          sourceLabel: "Google Search Central: SEO Starter Guide & Promotion",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Competitive SEO & Authority Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Backlink Gap Analyzer",
          heading: "Six Practical Competitive Link-Building Workflows",
          items: [
            {
              title: "SaaS & Tool Comparison Roundup Discovery",
              body: "Spot 'Best [Category] Tools' articles listing 2–4 of your direct rivals so you can pitch inclusion with clear product differentiation.",
            },
            {
              title: "Digital PR & Industry Journalist Prospecting",
              body: "Identify trade publications and newsletters that repeatedly cover competing studies, surveys, and product launches.",
            },
            {
              title: "Agency Client Quarterly Link-Gap Sprints",
              body: "Compare client exports against 3–5 local or national competitors in-browser, annotate shortlist decisions, and export CSV roadmaps.",
            },
            {
              title: "Page-Level Link Intersect for Key Money Pages",
              body: "Export backlinks pointing to top-3 ranking rival URLs for one high-value keyword to build a laser-focused link plan.",
            },
            {
              title: "Free-Stack Comparison Without Paid Intersect Seat Limits",
              body: "Combine Search Console, Bing Webmaster Tools, or one-off CSV exports locally with zero recurring seat fees.",
            },
            {
              title: "Audit-Ready Prospect Handoff to Outreach Writers",
              body: "Export filtered evidence CSVs containing exact competitor linking pages, anchors, and your review notes.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & Keyword Studio",
          headline: "Create Differentiated Assets That Give Publishers a Reason to Add You",
          description:
            "Finding a gap is half the battle—winning the link requires a stronger guide, benchmark, or comparison page. Plan missing topics in Keyword Studio and draft link-worthy assets in the AI Content Writer.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/keywords",
          secondaryLabel: "Open Keyword Studio",
          highlights: [
            "Spot content gaps alongside backlink gaps across your niche",
            "Draft original guides and comparisons worth featuring in roundups",
            "Keep keyword planning, content creation, and off-page outreach connected",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
            { href: "/studio/on-page", label: "On-Page Studio" },
          ],
        }}
        relatedTools={{
          heading: "Complete Your Competitive Link Stack With 6 Related Free Tools",
          intro:
            "Vet shortlisted publishers, verify live links, plan linkable assets, check broken links, and draft targeted outreach.",
          tools: [
            {
              slug: "link-placement-quality-checker",
              label: "Link Placement Quality Checker",
              why: "Vet shortlisted competitor referring domains for editorial quality and spam signals before pitching.",
            },
            {
              slug: "backlink-verification-tool",
              label: "Backlink Verification Tool",
              why: "Verify whether shortlisted competitor linking pages are still live—and track your own earned placements later.",
            },
            {
              slug: "broken-link-opportunity-finder",
              label: "Broken Link Opportunity Finder",
              why: "Scan competitor-linking resource pages for HTTP 404/410 links to open outreach with a helpful fix.",
            },
            {
              slug: "digital-pr-linkable-asset-planner",
              label: "Digital PR Linkable Asset Planner",
              why: "Design original studies, calculators, or templates tailored to the publications in your gap shortlist.",
            },
            {
              slug: "outreach-email-builder",
              label: "Outreach Email Builder",
              why: "Turn vetted gap prospects and review notes into concise, personalized outreach emails.",
            },
            {
              slug: "anchor-text-analyzer",
              label: "Anchor Text Analyzer",
              why: "Check your current backlink anchor ratios before launching outreach so new placements stay natural.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Competitive Gap Positioning & Outreach",
          intro:
            "Copy structured prompts to position your product cleanly against rivals featured in roundups and industry guides.",
          cards: [
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Citation & Roundup Prompts",
              desc: "Position your brand for inclusion in 'Best Tools' lists that drive both referral traffic and AI search citations.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Write a 100-word pitch to an editor whose roundup covers [Competitor A] and [Competitor B], highlighting our 2 clear differentiators...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Linkable Asset Prompts",
              desc: "Identify which content formats earn the most competitor backlinks and plan superior evergreen assets.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Analyze these 10 competitor pages that earned the most referring domains and propose 3 higher-utility assets we can publish...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Comparison Page Prompts",
              desc: "Strengthen the landing pages you pitch to roundup editors so visitors convert cleanly once links go live.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Audit our comparison and product overview sections so editors evaluating us alongside [Rivals] see clear specs and proof...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Close Authority Gaps With Focused Competitive Intelligence",
          intro:
            "Learn how to pair competitor link intersect data with strong content clusters and rank tracking.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Closing Link & Topic Gaps",
              summary:
                "Combine topical maps with competitor backlink gaps to prioritize the highest-leverage pages first.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings & Measure Competitive Gains",
              summary:
                "Track how closing referring-domain gaps moves your target pages past entrenched competitors.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Competitive SEO & Link Intersect Stack",
              summary:
                "Run private CSV gap analyses, publisher quality checks, and live backlink verification in one browser workspace.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Competitor Backlink Gap Analyzer FAQ"
        faqs={faqs}
      />
    </>
  );
}
