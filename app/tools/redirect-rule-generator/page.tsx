import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import RedirectRuleClient from "@/features/redirect-rules/RedirectRuleClient";

const pageUrl = "https://doitwithai.tools/tools/redirect-rule-generator";

export const metadata: Metadata = {
  title: "Free 301 Redirect Rule Generator for Next.js, Apache & Nginx",
  description:
    "Turn a list of old and new URLs into production-ready redirect rules for Next.js, Vercel, Netlify, Cloudflare Pages, Apache, and Nginx. Detects loops, flattens chains, and runs locally in your browser.",
  keywords: [
    "301 redirect generator",
    "redirect rule generator",
    "htaccess redirect generator",
    "nginx redirect generator",
    "next.js redirects generator",
    "cloudflare pages _redirects generator",
    "bulk redirect tool",
  ],
  alternates: { canonical: pageUrl },
  openGraph: {
    type: "website",
    url: pageUrl,
    title: "Free 301 Redirect Rule Generator for Next.js, Apache & Nginx",
    description:
      "Bulk-convert old and new URLs into safe, chain-free redirect rules for your hosting platform.",
    siteName: "Do It With AI Tools",
    images: [
      {
        url: "https://doitwithai.tools/ogimage.png",
        width: 1200,
        height: 630,
        alt: "Do It With AI Tools Redirect Rule Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free 301 Redirect Rule Generator for Next.js, Apache & Nginx",
    description: "Generate and check redirect rules in seconds.",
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
    question: "Which platforms and config formats does this redirect generator support?",
    answer:
      "It generates copy-pasteable rules for Next.js (next.config.js), Vercel (vercel.json), Netlify and Cloudflare Pages (_redirects), Apache (.htaccess via mod_alias), and Nginx (rewrite rules), plus a cleaned CSV mapping export.",
  },
  {
    question: "What is the SEO difference between 301, 308, 302, and 307 redirects?",
    answer:
      "Google treats both 301 and 308 as permanent redirects that pass PageRank and ranking signals, while 302 and 307 are temporary. Use 301 as the standard default for page moves, or 308 when you also need to strictly preserve HTTP POST/PUT request methods (such as Next.js permanent: true or API endpoints).",
  },
  {
    question: "How long should I keep 301 permanent redirects in place?",
    answer:
      "Google recommends keeping permanent redirects active for at least one year so crawlers fully transfer signals to the new URLs—and indefinitely for legacy URLs that still receive external backlinks, bookmarks, or referral traffic.",
  },
  {
    question: "Can I redirect an entire folder or URL prefix with wildcards?",
    answer:
      "Yes. End both the old and new path with /* (for example, /old-blog/*, /blog/*) to preserve every nested slug automatically, or leave the * off the destination to send an entire retired folder to a single landing page.",
  },
  {
    question: "Why were some of my input rules flagged or rejected?",
    answer:
      "The analyzer automatically catches redirect loops (A -> B -> A), self-redirects (A -> A), duplicate conflicting sources, unsafe characters, and query-string matches that fail in path-level server rules—reporting the exact line number and reason.",
  },
  {
    question: "Does this tool upload my migration URL list to a server?",
    answer:
      "No. Rule parsing, chain flattening, loop detection, and platform formatting run 100% in your browser so pre-launch migration maps stay private.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["WebApplication", "SoftwareApplication"],
      "@id": `${pageUrl}#application`,
      name: "Do It With AI Tools 301 Redirect Rule Generator & Chain Checker",
      url: pageUrl,
      applicationCategory: "SEOApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: metadata.description,
      featureList: [
        "Bulk-convert old and new URL maps into platform-specific redirect rules",
        "Export syntax for Next.js, Vercel, Netlify, Cloudflare Pages, Apache (.htaccess), and Nginx",
        "Wildcard folder redirects with trailing /* support",
        "Automatic redirect loop, conflict, and self-redirect detection",
        "Automatic multi-hop redirect chain flattening (A -> B -> C to A -> C)",
        "Cleaned redirect map CSV export",
      ],
      creator: {
        "@type": "Person",
        name: "Sufian Mustafa",
        url: "https://doitwithai.tools/author/sufian-mustafa",
      },
    },
    {
      "@type": "HowTo",
      name: "How to generate safe, chain-free 301/308 redirect rules in three steps",
      description:
        "Paste old-to-new URL pairs, resolve loops and chains automatically, and export rules for your hosting platform.",
      step: [
        {
          "@type": "HowToStep",
          position: 1,
          name: "Paste or upload your old-to-new URL mapping",
          text: "Enter one redirect per line (old URL, new URL, optional status code) or upload a CSV file up to 5 MB.",
        },
        {
          "@type": "HowToStep",
          position: 2,
          name: "Review loop detection and automatic chain flattening",
          text: "Inspect flagged loops, self-redirects, or duplicate sources and let the tool collapse multi-hop chains directly to the final destination.",
        },
        {
          "@type": "HowToStep",
          position: 3,
          name: "Select your platform, deploy, and verify with curl",
          text: "Choose Next.js, Vercel, Netlify/Cloudflare Pages, Apache, or Nginx, copy the generated config, test status headers with curl -I, and update internal links and sitemap.xml.",
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools" },
        { "@type": "ListItem", position: 2, name: "Tools", item: "https://doitwithai.tools/tools" },
        { "@type": "ListItem", position: 3, name: "Redirect Rule Generator", item: pageUrl },
      ],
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

export default function RedirectRuleGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="redirect-rule-generator"
        title="301 Redirect Rule Generator & Chain Checker"
        description="Convert a list of old and new URLs into production-ready redirect rules for Next.js, Apache (.htaccess), Nginx, Cloudflare, and Vercel—while automatically flattening chains."
        categoryLabel="Technical SEO"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <RedirectRuleClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="redirect-rule-generator"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "Quick Answer · 2026 Redirect Equity & Migration Rules",
          heading: "How Do You Write SEO-Safe Redirects Without Losing Rankings?",
          body: "Use single-hop 301 (or 308 for strict method preservation) redirects pointing each old URL to its closest topical match—never mass-redirecting unrelated pages to your homepage. Flatten multi-hop chains, eliminate loops, keep permanent redirects live for at least one year, and update internal links and sitemap.xml immediately.",
        }}
        workflow={{
          eyebrow: "3-Step Zero-Chain Redirect Workflow",
          heading: "Turn Messy Migration Spreadsheets Into Clean Server Configs",
          intro:
            "Catch infinite loops, duplicate conflicts, and 3-hop chains locally before pushing a broken config to production.",
          steps: [
            {
              num: "1",
              title: "Paste or Upload URL Pairs",
              body: "Add old and new paths (one per line or via CSV) with optional per-line status codes and /* folder wildcards.",
            },
            {
              num: "2",
              title: "Flatten Chains & Fix Conflicts",
              body: "Automatically collapse A → B → C chains into single-hop A → C rules and resolve flagged loops or duplicate sources.",
            },
            {
              num: "3",
              title: "Export Config & Verify Headers",
              body: "Switch output to Next.js, Vercel, Cloudflare Pages, Apache, or Nginx, deploy, and confirm HTTP 301/308 Location headers.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Multi-Platform Safety Compiler",
          heading: "Why Developers & SEOs Trust This Redirect Rule Generator",
          intro:
            "Hand-editing regex in .htaccess or Nginx is notorious for breaking sites. Automated safety checks eliminate migration disasters.",
          items: [
            {
              title: "5 Production Hosting Formats Included",
              body: "Outputs clean syntax for Next.js (next.config.js), Vercel (vercel.json), Netlify & Cloudflare Pages (_redirects), Apache (.htaccess), and Nginx.",
              accent: "blue",
            },
            {
              title: "Automatic Chain Flattening & Loop Guard",
              body: "Detects circular loops, self-redirects, and duplicate rules while collapsing multi-hop chains into single-hop redirects.",
              accent: "emerald",
            },
            {
              title: "Wildcard Folders & Clean CSV Export",
              body: "Handles /* section migrations and lets you download a cleaned redirect map CSV for QA sign-off and client documentation.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "HTTP Status Code Matrix",
          heading: "301 vs. 308 vs. 302 vs. 307 Redirects for SEO (2026)",
          intro:
            "Pick the exact status code that matches your migration permanence and HTTP method requirements.",
          headers: [
            "HTTP Code",
            "Permanence & SEO Equity",
            "HTTP Method Behavior",
            "Best Use Case",
          ],
          rows: [
            [
              "301 Moved Permanently",
              "Permanent — Transfers PageRank & indexing signals",
              "Clients may switch POST to GET",
              "Default choice for URL migrations, slug changes, and site consolidations",
            ],
            [
              "308 Permanent Redirect",
              "Permanent — Treated identically to 301 by Google",
              "Strictly preserves method & body (POST/PUT)",
              "Next.js permanent: true rules, form endpoints, and permanent API moves",
            ],
            [
              "302 Found",
              "Temporary — Keeps original URL indexed short-term",
              "Clients may switch POST to GET",
              "Short-term promos, seasonal campaigns, or temporary page maintenance",
            ],
            [
              "307 Temporary Redirect",
              "Temporary — No permanent equity transfer",
              "Strictly preserves method & body (POST/PUT)",
              "Temporary API routing, HSTS upgrades, or checkout/form A/B tests",
            ],
          ],
        }}
        guidance={{
          eyebrow: "2026 Migration & Redirect Playbook",
          heading: "Redirect Best Practices vs. Equity-Draining Mistakes",
          practicesTitle: "How to Preserve 100% of Your Organic Equity",
          practices: [
            {
              title: "Map Every Old URL to Its Closest 1-to-1 Topical Match",
              body: "Equity transfers cleanly only when the destination answers the same search intent. When a page is truly retired with no replacement, return a clean 404 or 410 instead of redirecting to the homepage.",
            },
            {
              title: "Keep Permanent Redirects Live for at Least 12 Months",
              body: "Google recommends maintaining 301/308 redirects for at least a year—and keeping high-backlink legacy redirects active indefinitely.",
            },
            {
              title: "Update Internal Links & Sitemap.xml Right After Deploying",
              body: "Redirects are a safety net for external links and bookmarks—never leave internal navigation or sitemap.xml pointing at 301 URLs.",
            },
            {
              title: "Test Live Status Codes With curl -I Before Announcing Launch",
              body: "Spot-check top traffic and backlink URLs with curl -I https://yourdomain.com/old-path to confirm a single-hop 301/308 resolving to a clean HTTP 200.",
            },
          ],
          mistakesTitle: "Redirect Mistakes to Avoid",
          mistakes: [
            "Mass-redirecting hundreds of unrelated deleted blog posts or out-of-stock products to the homepage (Google treats this as a soft 404).",
            "Stacking multi-hop chains (HTTP → HTTPS → non-www → trailing-slash → new slug) that burn crawl budget and slow mobile TTFB.",
            "Using temporary 302/307 redirects for a permanent domain or URL-structure migration.",
            "Forgetting to remove old redirected URLs from sitemap.xml or leaving conflicting canonical tags pointing back to old paths.",
          ],
          sourceUrl: "https://developers.google.com/search/docs/crawling-indexing/301-redirects",
          sourceLabel: "Google Search Central: Redirects and Google Search",
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore Site Migration & Technical SEO Guides",
        }}
        useCases={{
          eyebrow: "Who Uses This Redirect Generator",
          heading: "Six Practical URL Migration & Redirect Workflows",
          items: [
            {
              title: "WordPress to Next.js / Cloudflare Migrations",
              body: "Convert legacy /2023/post-name/ WordPress permalinks into clean next.config.js or Cloudflare Pages _redirects rules.",
            },
            {
              title: "Content Consolidation & Pruning Campaigns",
              body: "Merge overlapping cannibalized blog posts into one authoritative pillar URL with single-hop 301 rules.",
            },
            {
              title: "Category & Folder URL Restructuring",
              body: "Use /* wildcard patterns to move /resources/* to /guides/* cleanly without manually listing hundreds of slugs.",
            },
            {
              title: "Flattening Multi-Year Legacy Redirect Chains",
              body: "Paste an older migration spreadsheet to collapse stacked 2-hop and 3-hop redirects into fast single-hop rules.",
            },
            {
              title: "Apache (.htaccess) to Nginx Server Moves",
              body: "Re-export the exact same cleaned URL map into Nginx rewrite syntax without hand-translating regex.",
            },
            {
              title: "Agency Migration Sign-Off & QA",
              body: "Export a loop-free, conflict-checked CSV redirect map for client review before engineering deploys.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · On-Page & AI Content Writer",
          headline: "Audit Destination Pages & Consolidate Content in Studio",
          description:
            "Open On-Page Studio to verify every redirect destination returns clean headings, canonicals, and schema—or merge overlapping articles inside the AI Content Writer.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open On-Page Studio",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open AI Content Writer",
          highlights: [
            "Verify destination URLs have matching canonicals and intent",
            "Merge cannibalized posts into one stronger pillar draft",
            "Keep technical migrations and editorial refreshes unified",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "On-Page Studio" },
            { href: "/studio/writer", label: "AI Content Writer" },
            { href: "/studio/keywords", label: "Keyword Studio" },
          ],
        }}
        relatedTools={{
          heading: "Pair Redirect Rules With 6 Related Free Technical Tools",
          intro:
            "Finish your migration cleanly by updating sitemaps, verifying robots.txt, polishing new slugs, and auditing broken links.",
          tools: [
            {
              slug: "sitemap-xml-generator",
              label: "Sitemap.xml Generator & Validator",
              why: "Rebuild a clean sitemap.xml containing only final HTTP 200 URLs—removing every redirected path.",
            },
            {
              slug: "robots-txt-generator",
              label: "Robots.txt Generator",
              why: "Confirm your old paths aren't blocked in robots.txt so Googlebot can crawl and see your new 301/308 redirects.",
            },
            {
              slug: "slug-generator",
              label: "URL Slug Generator",
              why: "Design crisp, evergreen 3–5 word replacement slugs before locking in permanent redirect mappings.",
            },
            {
              slug: "outbound-link-checker",
              label: "Outbound Link Checker",
              why: "Audit live pages for broken 404 links or unnecessary redirect hops that need direct URL updates.",
            },
            {
              slug: "broken-link-opportunity-finder",
              label: "Broken Link Opportunity Finder",
              why: "Spot dead URLs across your site or niche that need either a topical 301 replacement or fresh content.",
            },
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Audit each destination page after launch to verify canonical alignment, metadata, and content parity.",
            },
          ],
        }}
        promptCards={{
          eyebrow: "Free AI Prompt Packs",
          heading: "Prompt Playbooks for Site Migrations & URL Consolidation",
          intro:
            "Use structured prompts to match legacy URLs to topical replacements and build zero-downtime migration QA checklists.",
          cards: [
            {
              badge: "TOPICAL AUTHORITY",
              title: "Topic Clustering & URL Consolidation Prompts",
              desc: "Identify overlapping posts to merge into stronger hubs and map every retired URL to the closest match.",
              image: "/prompts/topic-clustering-topical-authority-prompts-hero-v2.webp",
              snippet:
                "Match each of these 25 legacy blog URLs to the single closest topical replacement URL—marking any with no match as 410 instead of homepage...",
              href: "/prompts/topic-clustering-topical-authority-prompts",
              cta: "Open Clustering Prompts",
            },
            {
              badge: "ON-PAGE SEO",
              title: "On-Page SEO & Migration QA Prompts",
              desc: "Build a post-migration checklist covering 301/308 verification, canonical updates, and internal link fixes.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Create a step-by-step post-migration QA checklist for moving from Apache to Next.js without losing organic traffic...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "AEO & GEO",
              title: "AI Search (AEO / GEO) Visibility Prompts",
              desc: "Preserve entity identity and canonical authority across major URL or brand restructurings.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "List every canonical, JSON-LD @id, and sitemap update required after moving our main guides from /blog/ to /guides/...",
              href: "/prompts/ai-search-aeo-geo-visibility-prompts",
              cta: "Open AEO / GEO Prompts",
            },
          ],
        }}
        guideCards={{
          eyebrow: "Editorial Guides & Playbooks",
          heading: "Execute Clean Migrations Without Losing Rankings",
          intro:
            "Explore practical technical SEO guides covering URL restructuring, crawl monitoring, and post-launch rank checks.",
          cards: [
            {
              category: "AI SEO Hub",
              title: "What to Do After Keyword Research: Consolidating & Restructuring Hubs",
              summary:
                "Clean up overlapping URLs with single-hop 301 redirects and stronger consolidated pillar guides.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              author: "Sufian Mustafa",
              href: "/ai-seo",
              cta: "Read AI SEO Hub",
            },
            {
              category: "SEO Guides",
              title: "How to Check Google Rankings After a Site Migration",
              summary:
                "Track URL-level ranking transfer and catch soft 404s or redirect errors in Search Console early.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              author: "Sufian Mustafa",
              href: "/guides",
              cta: "Browse SEO Guides",
            },
            {
              category: "AI Tools Workflow",
              title: "Free Browser Technical SEO Stack for Zero-Loss Migrations",
              summary:
                "Combine redirect generation, sitemap validation, and robots.txt audits in one browser workflow.",
              image: "/prompts/linkedin-personal-branding-b2b-prompts-hero-v2.webp",
              author: "Sufian Mustafa",
              href: "/ai-tools",
              cta: "Explore AI Tools Hub",
            },
          ],
        }}
        faqTitle="301 Redirect Rule Generator FAQ"
        faqs={faqs}
      />
    </>
  );
}
