import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import BacklinkClient from "@/features/backlink-verifier/BacklinkClient";

const pageUrl = "https://doitwithai.tools/tools/backlink-verification-tool";
const title = "Free Backlink Verification Tool | Check Link Status & Anchors";
const description =
  "Verify live backlinks on up to 50 supplied pages. Check anchors, rel attributes (nofollow, sponsored, ugc), redirects, and page directives. Compare baselines and export CSV.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "backlink verification tool",
    "live backlink checker",
    "check if backlink is live",
    "dofollow nofollow backlink checker",
    "backlink anchor and rel verifier",
    "bulk backlink status checker",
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
        alt: "Do It With AI Tools Backlink Verification Tool",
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
    question: "What does this backlink verification tool check?",
    answer:
      "It inspects up to 50 supplied source pages (or pasted HTML) for links to your domain or exact target URL. Each result reports the observed anchor text, rel attributes (nofollow, sponsored, ugc), page-level meta directives, canonical tag, surrounding context, and transparent verification limits.",
  },
  {
    question: "Can this tool discover every backlink pointing to my website?",
    answer:
      "No. Supply known source page URLs or import a CSV of publisher, partner, or directory pages to verify them live. This tool does not query a third-party backlink index to discover unknown links.",
  },
  {
    question: "How do I check whether a backlink is dofollow or nofollow?",
    answer:
      "Expand any matched result to inspect both link-level rel attributes (nofollow, sponsored, ugc) and page-level robots meta directives. Ordinary editorial links require no special 'dofollow' attribute—absence of nofollow/sponsored/ugc means the link is unqualified.",
  },
  {
    question: "Why might a visible backlink be reported as 'Not found in HTML'?",
    answer:
      "The link may be injected client-side via JavaScript or loaded inside an iframe (this verifier inspects static HTML without executing scripts). Verify your matching mode (Domain vs. Exact Page), check final redirects, or paste rendered HTML directly.",
  },
  {
    question: "Does an access error or timeout mean my backlink was removed?",
    answer:
      "No. Blocked requests, WAF challenges, 403/429 responses, or timeouts are labeled 'Unable to verify'—never 'lost'. Recheck later or inspect the publisher's page directly before emailing a webmaster.",
  },
  {
    question: "Does this tool confirm whether a linking page is indexed by Google?",
    answer:
      "It reports observed noindex directives, canonical tags, and robots policy from the fetched HTML, which reveal indexability blockers—but no external HTML parser can prove Google's live index status or chosen canonical.",
  },
  {
    question: "How do saved baseline comparisons work?",
    answer:
      "Save a completed live run as a baseline in your browser's local storage, then run a later manual check with matching target settings to compare link presence, anchor changes, and rel attribute shifts—and export the diff as CSV.",
  },
  {
    question: "What are the exact batch and inspection limits?",
    answer:
      "Live runs accept up to 50 unique source URLs (processed in batches of 5, max 2 MB HTML per page), retain up to 100 matching placements per source, and verify up to 6 unique matching destination responses per batch.",
  },
];

export default function BacklinkVerificationToolPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Backlink Verification Tool",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Verify up to 50 supplied source pages in batches of 5 or inspect pasted HTML",
          "Choose Domain, Include Subdomains, or Exact Page matching rules",
          "Inspect observed anchor text, rel attributes (nofollow/sponsored/ugc), and page-level noindex/canonical tags",
          "Separate verified absence from blocked or unverified fetches",
          "Save browser baselines for manual recheck comparisons and export CSV reports",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to verify live backlinks, anchors, and rel attributes in three steps",
        description:
          "Set your target domain or exact URL, supply up to 50 linking source pages, and verify live HTML presence, anchors, rel values, and baseline changes.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Choose your target domain or exact destination URL",
            text: "Enter your website for domain matching—or an exact page URL—and optionally specify an expected anchor or rel status.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Paste up to 50 source URLs, import a CSV, or supply HTML",
            text: "Add one known linking page per line from your outreach sheet, partner list, or directory log—or paste rendered HTML directly.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Inspect placements, save a baseline, and export CSV",
            text: "Expand each source result to check anchors, rel attributes, page directives, and destination responses, then save a baseline or download CSV.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Backlink Verification Tool", item: pageUrl },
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
        slug="backlink-verification-tool"
        title="Verify live backlinks and review every placement"
        description="Check whether known pages still link to you. Inspect anchors, link attributes, redirects, and source evidence in one clear report."
        categoryLabel="Off-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <BacklinkClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="backlink-verification-tool"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Live Backlink Verification",
          heading: "How Do You Verify If Earned Backlinks Are Still Live & Properly Tagged?",
          body: "Backlink verification fetches known linking pages to confirm your <a href> placement still exists in HTML, check its exact anchor text and rel attributes (unqualified vs. nofollow/sponsored/ugc), inspect page-level noindex or canonical tags, and verify destination HTTP responses—while separating blocked fetches from genuinely removed links.",
        }}
        workflow={{
          eyebrow: "3-Step Backlink Verification Workflow",
          heading: "Verify Up to 50 Known Linking Pages & Track Changes Cleanly",
          intro:
            "Built for evidence-first outreach QA: verify live HTML placements, keep blocked errors separate from removed links, and save local baselines.",
          steps: [
            {
              num: "1",
              title: "Choose Domain or Exact Page Target",
              body: "Enter your root domain (grouping root + www), optionally include subdomains, or lock to an exact destination URL with expected anchor/rel rules.",
            },
            {
              num: "2",
              title: "Supply Up to 50 Source Pages or CSV",
              body: "Paste one publisher, partner, or directory URL per line, import a CSV list, or paste rendered HTML when inspecting JS-rendered evidence.",
            },
            {
              num: "3",
              title: "Review Evidence, Compare Baselines & Export",
              body: "Expand each source for anchors, rel values, and page directives; save a local browser baseline for later rechecks and export CSV reports.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Evidence-First Link QA",
          heading: "Why SEO Teams & Link Builders Trust This Backlink Verifier",
          intro:
            "Every status clearly reflects what was actually observed in HTML—no false 'lost link' alarms caused by WAF blocks or timeouts.",
          items: [
            {
              title: "Every Retained Placement + Context",
              body: "Captures up to 100 matching placements per source page, keeping text links and linked images separate with exact anchors, rel tags, and surrounding copy.",
              accent: "blue",
            },
            {
              title: "Separates Absence From Access Errors",
              body: "Blocked requests, timeouts, or 2 MB HTML limits stay clearly labeled 'Unable to verify' so you never accuse a publisher of removing a live link.",
              accent: "emerald",
            },
            {
              title: "Local Baseline Diffs & CSV Exports",
              body: "Save completed live runs in your browser to compare later manual rechecks for anchor edits, rel shifts, or removals—and export clean CSVs.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "Verification Result Reference",
          heading: "How to Interpret Each Backlink Verification Status (2026)",
          intro:
            "Read link-level attributes alongside page-level robots and canonical signals before following up with a publisher.",
          headers: [
            "Observed Status",
            "What Was Found in HTML",
            "Key Signal to Check",
            "Recommended Next Step",
          ],
          rows: [
            [
              "Link Found (Unqualified)",
              "Matching <a href> present with no rel restriction",
              "Check page-level meta robots (noindex/nofollow) & canonical",
              "Save baseline; confirm destination URL returns HTTP 200",
            ],
            [
              "Link Found (Nofollow / Sponsored / UGC)",
              "Matching link present with explicit rel qualification",
              "Verify whether placement matches your campaign or editorial agreement",
              "Review context; nofollow/ugc links can still send referral value",
            ],
            [
              "Different Target Page",
              "Source links to another URL on your same domain",
              "Compare observed href vs. your intended landing page",
              "Confirm if the alternate URL is acceptable or request an update",
            ],
            [
              "Not Found in HTML",
              "Complete HTML fetch returned zero matching links",
              "Check if the publisher renders links via JavaScript or iframes",
              "Inspect live in browser or test pasted HTML before flagging as lost",
            ],
            [
              "Unable to Verify",
              "Access block (403/429), timeout, or fetch limit prevented check",
              "Check HTTP error code or WAF challenge note",
              "Retry later or inspect manually—never mark as removed",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Backlink QA Playbook",
          heading: "Smart Backlink Monitoring Habits vs. False-Alarm Mistakes",
          practicesTitle: "How to Run Reliable Backlink Verification Audits",
          practices: [
            {
              title: "Check Page-Level Directives Alongside Individual Rel Tags",
              body: "A clean <a href> without rel='nofollow' can still be neutralized if the hosting page carries <meta name='robots' content='noindex, nofollow'> or an off-domain canonical.",
            },
            {
              title: "Match Your Target Mode to Your Outreach Goal",
              body: "Use Domain mode for brand PR mentions and Exact Page mode when verifying specific resource-page, guest-post, or partner deep links.",
            },
            {
              title: "Verify Your Own Destination URL Returns HTTP 200",
              body: "Earned backlinks lose value if your own site later moves or deletes the target slug—confirm every linked destination resolves cleanly without 404s.",
            },
            {
              title: "Keep Saved Baselines for Quarterly Link-Rot Checks",
              body: "Save a baseline right after a campaign wraps, then run a manual recheck 60–90 days later to spot silent anchor swaps or accidental removals.",
            },
          ],
          mistakesTitle: "Backlink Verification Mistakes to Avoid",
          mistakes: [
            "Emailing publishers over a 'lost link' when the status is actually 'Unable to verify' due to Cloudflare or WAF bot blocking.",
            "Ignoring JavaScript-rendered resource directories where the link appears visually in a browser but isn't in static HTML.",
            "Assuming rel='nofollow' or rel='ugc' means a placement is toxic—judge links by editorial context and referral relevance.",
            "Letting high-authority backlinks point to 404 pages on your own site instead of deploying clean single-hop 301 redirects.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/crawling-indexing/links-crawlable",
          sourceLabel: "Google Search Central: Crawlable Links & Attributes",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Off-Page & Backlink QA Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Backlink Verifier",
          heading: "Six Practical Backlink QA & Link-Maintenance Workflows",
          items: [
            {
              title: "Digital PR & Outreach Campaign Sign-Off",
              body: "Verify up to 50 newly published partner, press, or resource placements in one batch and export a CSV proof sheet.",
            },
            {
              title: "Quarterly Earned-Link Rot & Anchor Drift Checks",
              body: "Compare a fresh manual run against your saved browser baseline to catch silent anchor changes, rel flips, or removed links.",
            },
            {
              title: "Agency Client Deliverable Verification",
              body: "Confirm live URL presence, exact target paths, and page-level indexability directives before sending monthly link reports.",
            },
            {
              title: "Directory, Partner & Integration Badge Audits",
              body: "Check linked logos and partner listings to confirm alt-text anchors and valid HTTPS target destinations.",
            },
            {
              title: "Post-Migration Backlink Destination Checks",
              body: "Verify whether high-value referring pages still point to old redirected URLs or updated canonical destinations.",
            },
            {
              title: "JS-Rendered Page Verification via Pasted HTML",
              body: "Paste rendered DOM HTML from DevTools when a publisher's WAF blocks automated fetches or loads links client-side.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Protect Earned Backlink Equity With Healthy Destination Pages",
          description:
            "Open On-Page Studio to confirm the pages receiving your best backlinks have clean canonicals, fast structure, and strong internal links—or build new linkable assets in the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Audit destination pages receiving your highest-value external links",
            "Pass earned backlink equity smoothly via strong internal linking",
            "Draft original data studies and guides built to earn natural links",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Backlink Verification With 6 Related Free Off-Page Tools",
          intro:
            "Audit anchor ratios, vet publisher quality, reclaim broken links, and handle disavow hygiene in one browser toolkit.",
          tools: [
            {
              slug: "anchor-text-analyzer",
              label: "Anchor Text Analyzer",
              why: "Import your verified backlinks CSV to audit exact-match, partial-match, and branded anchor ratios.",
            },
            {
              slug: "link-placement-quality-checker",
              label: "Link Placement Quality Checker",
              why: "Evaluate publisher editorial standards and topical fit before pursuing new placements.",
            },
            {
              slug: "broken-link-opportunity-finder",
              label: "Broken Link Opportunity Finder",
              why: "Find broken outbound references on relevant industry pages and pitch your working resource.",
            },
            {
              slug: "disavow-file-generator",
              label: "Google Disavow File Generator",
              why: "Format a clean domain-level disavow.txt file when cleaning up confirmed spammy backlink footprints.",
            },
            {
              slug: "unlinked-brand-mention-checker",
              label: "Unlinked Brand Mention Checker",
              why: "Spot publishers citing your brand name without a hyperlink so you can request an easy link addition.",
            },
            {
              slug: "outbound-link-checker",
              label: "Outbound Link Checker",
              why: "Audit the external links on your own pages for rel='sponsored'/'ugc' compliance and anchor safety.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Link Reclamation & Publisher Follow-Ups",
          intro:
            "Copy polite, high-reply prompts to reclaim lost backlinks, fix wrong target URLs, and pitch linkable resources.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Destination Page QA Prompts",
              desc: "Ensure every page earning backlinks has crisp intent alignment, clean canonicals, and helpful internal links.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Audit this landing page that recently earned 12 editorial backlinks to maximize topical alignment and internal equity flow...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Citation & Authority Prompts",
              desc: "Turn verified third-party backlinks and brand citations into stronger visibility across Google and AI answer engines.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Draft a concise, polite publisher follow-up email requesting a broken-link update from our old URL to our new canonical guide...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Linkable Asset Prompts",
              desc: "Plan original checklists, calculators, and benchmark hubs designed to attract natural, lasting editorial links.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Propose 5 linkable asset ideas (benchmarks, templates, calculators) for [Niche] that publishers naturally cite and keep live...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Protect & Compound Your Backlink Authority Over Time",
          intro:
            "Read practical guides on off-page QA, rank tracking, and building durable organic authority.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Earning & Keeping Links",
              summary:
                "Connect high-authority backlink targets to your core topic clusters so every verified link lifts multiple pages.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings After New Backlinks Go Live",
              summary:
                "Track impression and position lifts in Search Console as verified referring pages get recrawled.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Off-Page QA & Backlink Verification Stack",
              summary:
                "Verify live placements, audit anchor ratios, and check publisher quality with zero subscriptions.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Backlink Verification Tool FAQ"
        faqs={faqs}
      />
    </>
  );
}
