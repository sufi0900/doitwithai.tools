import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import BrokenLinksClient from "@/features/broken-links/BrokenLinksClient";

const pageUrl =
  "https://doitwithai.tools/tools/broken-link-opportunity-finder";
const title = "Broken Link Opportunity Finder | Check Resource Page Links";
const description =
  "Find broken external links on up to 5 supplied resource pages. Review HTTP 404 and 410 candidates, anchor text, redirects, and source context. Download CSV evidence.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "broken link opportunity finder",
    "broken link building tool",
    "resource page 404 checker",
    "dead link checker seo",
    "broken external link finder",
    "404 410 outreach checker",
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
        alt: "Do It With AI Tools Broken Link Opportunity Finder",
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
    question: "What does the Broken Link Opportunity Finder do?",
    answer:
      "It reads up to 5 publisher pages you supply (or pasted HTML) and runs bounded live HTTP checks on their editorial external links (15 unique destinations per page by default, up to 30 optional). HTTP 404 and 410 responses are surfaced as broken-resource candidates with exact anchor text and surrounding context.",
  },
  {
    question: "Does it search a web-wide backlink index automatically?",
    answer:
      "No. It inspects specific resource pages, reading lists, or editorial articles you supply from your own research rather than querying a third-party link database or inventing authority scores.",
  },
  {
    question: "What do HTTP 404 and 410 mean versus 403 and 429?",
    answer:
      "HTTP 404 (Not Found) and 410 (Gone) signal a missing or removed destination worth confirming in a browser. HTTP 401, 403, and 429 indicate blocked access or rate limits—this tool labels them Unverified rather than falsely pitching them as dead links.",
  },
  {
    question: "How are redirecting links handled during a scan?",
    answer:
      "The checker follows up to 5 redirects and records the full redirect chain. A destination resolving to a successful 2xx page is labeled Redirected rather than Broken, though you should still check whether the final URL matches the original reference.",
  },
  {
    question: "Why should I inspect dead URLs in the Wayback Machine before outreach?",
    answer:
      "Checking an archived snapshot reveals what the original dead page actually covered (a checklist, dataset, tutorial, or template) so you only pitch a replacement resource that matches or beats the original reader task.",
  },
  {
    question: "Can this checker detect JavaScript-only links or soft 404s?",
    answer:
      "No. It inspects fetched static HTML without executing scripts and does not evaluate destination body text for soft 404s. Always confirm top 404/410 candidates manually in your browser before contacting an editor.",
  },
  {
    question: "What evidence is included in the CSV export?",
    answer:
      "You can export all checked rows or only HTTP 404/410 candidates as CSV, complete with source URLs, destination URLs, anchor wording, surrounding context, HTTP status codes, redirect chains, timestamps, and scan limits.",
  },
  {
    question: "Does this tool send outreach emails automatically?",
    answer:
      "No. It collects clean, verifiable link evidence so you can decide whether a replacement genuinely helps the publisher's readers and write a concise, personalized fix-first email.",
  },
];

export default function BrokenLinkOpportunityFinderPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        "@id": `${pageUrl}#application`,
        name: "Do It With AI Tools Broken Link Opportunity Finder",
        url: pageUrl,
        description,
        applicationCategory: "SEOApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: [
          "Scan up to 5 supplied resource pages or pasted HTML for broken external links",
          "Surface HTTP 404 and 410 candidates with exact anchor wording and surrounding context",
          "Separate blocked 401/403/429 and 5xx timeouts as Unverified instead of false positives",
          "Follow up to 5 redirects and log complete redirect chains",
          "Export full scan evidence or 404/410-only candidate lists as CSV",
        ],
        creator: {
          "@type": "Person",
          name: "Sufian Mustafa",
          url: "https://doitwithai.tools/author/sufian-mustafa",
        },
      },
      {
        "@type": "HowTo",
        name: "How to find and qualify broken link building opportunities in three steps",
        description:
          "Scan relevant resource pages for HTTP 404/410 external links, verify the dead page's original context, and export outreach-ready CSV evidence.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Enter up to 5 relevant resource pages or articles",
            text: "Paste specific reading lists, tool roundups, or editorial guides in your niche (one URL per line) rather than bare homepages.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Review HTTP 404/410 candidates alongside anchor context",
            text: "Filter true missing-resource responses (404/410) separately from WAF-blocked 403/429 checks and inspect the surrounding paragraph.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Verify in a browser, match intent, and export CSV evidence",
            text: "Confirm the link is genuinely dead, check its archived purpose if needed, and export CSV rows to guide short, fix-first outreach.",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "Tools", item: "https://doitwithai.tools/tools" },
          { name: "Broken Link Opportunity Finder", item: pageUrl },
        ].map((entry, i) => ({
          "@type": "ListItem",
          position: i + 1,
          ...entry,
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
        slug="broken-link-opportunity-finder"
        title="Broken Link Opportunity Finder with evidence worth reviewing"
        description="Inspect relevant resource pages for missing external destinations. Keep the source, anchor text, and response evidence before considering a replacement."
        categoryLabel="Off-page SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <BrokenLinksClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="broken-link-opportunity-finder"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Broken Link Building",
          heading: "How Does Broken Link Building Actually Earn Editorial Links in 2026?",
          body: "Broken link building works when you lead with genuine help: spot a confirmed HTTP 404 or 410 external link on an active resource page, inspect what the original dead resource covered, confirm your page solves that exact reader task better, and send a concise under-150-word fix-first note without spammy templates.",
        }}
        workflow={{
          eyebrow: "3-Step Broken Link Discovery Workflow",
          heading: "Find Confirmed 404/410 Candidates With Full Context Before Pitching",
          intro:
            "Every candidate preserves the publisher page, anchor text, surrounding sentence, and HTTP evidence so you never embarrass yourself pitching a working link.",
          steps: [
            {
              num: "1",
              title: "Add Up to 5 Niche Resource Pages",
              body: "Paste specific curated guides, reading lists, or industry roundups (one per line)—the scanner prioritizes main editorial content over nav/footer boilerplate.",
            },
            {
              num: "2",
              title: "Isolate True 404/410 Candidates",
              body: "Review missing destinations (404/410) separately from redirected 301s and unverified 403/429 bot blocks with exact anchor context.",
            },
            {
              num: "3",
              title: "Verify Intent & Export CSV Evidence",
              body: "Confirm top dead links in a browser, check whether your resource genuinely fits the original reference, and export CSV evidence for outreach.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Evidence-First Dead-Link QA",
          heading: "Why Link Builders & Content Marketers Use This Broken Link Finder",
          intro:
            "Built to eliminate false positives: separates genuine 404/410 removals from WAF blocks, logs redirect chains, and preserves full surrounding copy.",
          items: [
            {
              title: "Surrounding Anchor Context Included",
              body: "Shows the exact anchor wording and paragraph around every broken URL so you immediately see why the editor cited that resource.",
              accent: "blue",
            },
            {
              title: "Strict 404/410 vs. Blocked Separation",
              body: "Keeps HTTP 401, 403, 429, and 5xx timeouts labeled Unverified so you never email an editor claiming a live Cloudflare-protected link is broken.",
              accent: "emerald",
            },
            {
              title: "Redirect Chains & Clean CSV Exports",
              body: "Logs up to 5 redirect hops and lets you export all checked rows or 404/410-only candidates with timestamps and scan boundaries.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "HTTP Evidence Classification",
          heading: "How to Read Broken Link Scan Responses Before Outreach (2026)",
          intro:
            "Never pitch an unverified error code—use this response matrix to filter true dead-resource opportunities cleanly.",
          headers: [
            "Observed HTTP Response",
            "Tool Classification",
            "Outreach Eligibility",
            "Recommended Next Step",
          ],
          rows: [
            [
              "404 Not Found / 410 Gone",
              "Missing-resource candidate",
              "High (verify in browser first)",
              "Check Wayback Machine for original topic & confirm your page matches",
            ],
            [
              "301 / 302 → 200 OK",
              "Redirected successfully",
              "Low (unless redirected to irrelevant homepage)",
              "Open final URL to see if it still fulfills the original anchor",
            ],
            [
              "200 OK",
              "Successful HTTP response",
              "None (unless manual soft-404)",
              "Skip unless the live page visibly shows a soft-404 notice",
            ],
            [
              "401, 403, or 429",
              "Unverified access (WAF / rate limit)",
              "Do not pitch blindly",
              "Open manually in your browser—many live sites block automated bots",
            ],
            [
              "5xx, Timeout, or DNS Failure",
              "Unverified destination",
              "Hold & recheck later",
              "Retry after 24–48 hours to confirm permanent outage vs. brief downtime",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Broken Link Outreach Playbook",
          heading: "High-Reply Broken Link Habits vs. Spam Mistakes",
          practicesTitle: "How to Earn Replies Without Sounding Like a Template",
          practices: [
            {
              title: "Always Confirm Dead Links Manually in a Browser First",
              body: "Nothing kills credibility faster than flagging a 'broken link' that works when the editor clicks it. Verify every 404/410 candidate before sending.",
            },
            {
              title: "Inspect the Dead Page's Original Purpose via Wayback Machine",
              body: "If the broken link was a free calculator, template, or primary dataset, pitch an equivalent working resource—never a generic product homepage.",
            },
            {
              title: "Keep Outreach Under 150 Words, Plain-Text & Fix-First",
              body: "Open with the specific article and exact broken anchor text, note where it sits on the page, and offer your matching resource gently as one option.",
            },
            {
              title: "Prioritize Active, Recently Updated Resource Pages",
              body: "Focus on pages updated within the last 1–3 years with real editorial maintenance rather than abandoned directories from a decade ago.",
            },
          ],
          mistakesTitle: "Broken Link Building Mistakes to Avoid",
          mistakes: [
            "Treating HTTP 403, 429, or temporary timeouts as dead links and emailing site owners false alarms.",
            "Pitching thin AI-generated blog posts to replace deep original studies, templates, or official documentation.",
            "Sending blasted HTML templates with 'URGENT broken link!' subject lines instead of quiet, specific plain-text notes.",
            "Pitching a broad commercial sales page when the original dead link served an educational tutorial or checklist.",
          ],
          sourceUrl:
            "https://developers.google.com/search/docs/crawling-indexing/http-network-errors",
          sourceLabel: "Google Search Central: HTTP Status & Network Errors",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Off-Page & Link Reclamation Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Broken Link Finder",
          heading: "Six Practical Broken Link Building & QA Workflows",
          items: [
            {
              title: "Curated Resource Page & Roundup Outreach",
              body: "Scan 5 curated 'best resources' pages in your niche to find confirmed 404/410 references your guide can cleanly replace.",
            },
            {
              title: "Tool & Template Replacement Campaigns",
              body: "Spot dead free calculators, spreadsheets, or checklists on industry hubs where your live browser tool is a 1:1 upgrade.",
            },
            {
              title: "Auditing Your Own Pillar Articles for Link Rot",
              body: "Run your own top-performing guides through the scanner to catch dead outbound citations before readers hit 404 pages.",
            },
            {
              title: "Digital PR & Study Link Reclamation",
              body: "Find older news or blog citations pointing to retired industry reports and offer your updated 2026 benchmark study.",
            },
            {
              title: "Pre-Outreach Evidence Verification for Agencies",
              body: "Export timestamped CSV evidence (source URL, anchor, status code, redirect chain) for transparent client outreach approval.",
            },
            {
              title: "Inspecting Pasted HTML From Paywalled or JS Pages",
              body: "Paste source HTML directly when you already have the article DOM and want bounded live checks on its external destinations.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · AI Content Writer & On-Page Studio",
          headline: "Build Stronger Replacement Guides Worth Swapping In",
          description:
            "Editors only replace dead links with resources that genuinely upgrade their page. Draft high-utility replacement guides in the AI Content Writer or polish existing assets in On-Page Studio.",
          primaryHref: "/studio/writer",
          primaryLabel: "Open AI Content Writer",
          secondaryHref: "/studio/on-page",
          secondaryLabel: "Open On-Page Studio",
          highlights: [
            "Create thorough, reader-first guides that beat archived dead pages",
            "Verify your replacement URL has clean headings, speed, and HTTP 200 health",
            "Keep content production and off-page link outreach aligned",
          ],
          quickLinks: [
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Broken Link Discovery With 6 Related Free Off-Page Tools",
          intro:
            "Draft personalized outreach emails, verify earned links live, analyze competitor link gaps, and vet publisher quality.",
          tools: [
            {
              slug: "outreach-email-builder",
              label: "Outreach Email Builder",
              why: "Turn confirmed 404/410 CSV candidates into concise, personalized under-150-word fix-first outreach emails.",
            },
            {
              slug: "backlink-verification-tool",
              label: "Backlink Verification Tool",
              why: "Verify live link placement, anchor text, and rel attributes once a publisher swaps in your URL.",
            },
            {
              slug: "unlinked-brand-mention-checker",
              label: "Unlinked Brand Mention Checker",
              why: "Combine dead-link outreach with easier wins where publishers already cite your brand without a link.",
            },
            {
              slug: "competitor-backlink-gap-analyzer",
              label: "Competitor Backlink Gap Analyzer",
              why: "Identify high-overlap publisher domains linking to rivals so you know which resource pages to scan next.",
            },
            {
              slug: "link-placement-quality-checker",
              label: "Link Placement Quality Checker",
              why: "Evaluate a resource page's editorial standards and topical fit before spending time on outreach.",
            },
            {
              slug: "outbound-link-checker",
              label: "Outbound Link Checker",
              why: "Audit external links on your own replacement guides for rel compliance and HTTPS hygiene.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Broken-Link Replacement & Outreach",
          intro:
            "Use structured prompts to reverse-engineer dead resources and write quiet, high-reply fix-first outreach notes.",
          cards: [
            {
              badge: "ON-PAGE SEO",
              title: "On-Page & Replacement Asset Prompts",
              desc: "Outline a replacement resource that matches the dead page's intent while adding fresher 2026 examples and data.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Based on this archived broken page summary [Notes], outline a cleaner, up-to-date 2026 replacement guide that solves the same reader task...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Citation Prompts",
              desc: "Structure your replacement resource with clear answer capsules and specs so editors and AI engines cite it readily.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Write a plain-text, under-120-word fix-first email noting the broken 404 link '[Anchor]' on [Page URL] and suggesting our matching guide...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & Resource Hub Prompts",
              desc: "Turn your best evergreen templates, checklists, and guides into linkable hubs editors gladly swap in.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Identify 5 evergreen checklists or reference tables in [Niche] that frequently rot on resource pages and deserve a lasting hub...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Earn Sustainable Editorial Links Through Helpful Outreach",
          intro:
            "Explore practical guides on link building quality, topic hubs, and tracking organic growth.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Linkable Resource Hubs",
              summary:
                "Build evergreen guides and tools that earn natural replacements on curated industry resource pages.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings After Earning Resource Links",
              summary:
                "Measure position and referral traffic lifts as replaced editorial links get recrawled by Google.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Broken-Link & Off-Page Outreach Stack",
              summary:
                "Combine 404 discovery, outreach drafting, and live backlink verification with zero subscriptions.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="Broken Link Opportunity Finder FAQ"
        faqs={faqs}
      />
    </>
  );
}
