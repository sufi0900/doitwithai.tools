import type { Metadata } from "next";
import ToolLandingHero from "@/features/tool-ui/ToolLandingHero";
import ToolSupportSections from "@/features/tool-ui/ToolSupportSections";
import OnPageRepairAgentClient from "@/features/on-page-repair-agent/OnPageRepairAgentClient";

const pageUrl = "https://doitwithai.tools/tools/on-page-ai-seo-repair-agent";
const title =
  "Free On-Page AI SEO Repair Agent | Auto-Fix Metadata, Headings & JSON-LD Patch";
const description =
  "Run an autonomous On-Page SEO Repair Agent on any live URL. Diagnose title pixel truncation, weak headings, missing alt text, and absent schema—then copy a ready-to-deploy HTML <head> and JSON-LD patch.";
const ogImageUrl =
  "https://doitwithai.tools/api/og?title=Autonomous+On-Page+AI+SEO+Repair+Agent&category=On-Page+SEO+Agent&eyebrow=Free+Browser+Tool";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: "Autonomous On-Page AI SEO Repair Agent",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImageUrl],
  },
};

const faqs = [
  {
    question:
      "How is the On-Page AI SEO Repair Agent different from a standard SEO audit tool?",
    answer:
      "Standard audit tools stop at warning lists and leave you to draft every fix manually across multiple tabs. This Repair Agent diagnoses title pixel truncation, weak H2 headings, missing image alt text, and absent structured data—then immediately compiles a drop-in HTML <head> patch, a 50-word Position Zero answer block, and a validated JSON-LD @graph.",
  },
  {
    question: "Can I import a live webpage URL automatically?",
    answer:
      "Yes. Paste any public URL into the top URL extractor bar to pull its live title tag, meta description, heading hierarchy, and unoptimized image attributes directly into the agent workspace.",
  },
  {
    question: "Why does the agent measure title tags in SERP pixels instead of just characters?",
    answer:
      "Google truncates desktop titles based on rendered pixel width (typically ~580px to 600px), not character count—wide letters like 'W' and 'M' take nearly twice the width of 'i' or 'l'. Keeping repaired titles under 580px prevents awkward mid-word ellipses and reduces Google title rewrites.",
  },
  {
    question: "What is included inside the compiled HTML <head> patch?",
    answer:
      "The Head Patch tab outputs a clean, copy-ready snippet containing your repaired <title>, single-sentence <meta name='description'>, self-referencing canonical tag, Open Graph and Twitter card metadata, and a linked Schema.org JSON-LD @graph.",
  },
  {
    question: "Does fixing on-page HTML and schema help with AI Overviews and ChatGPT Search?",
    answer:
      "Yes. In 2026, Google's AI Overviews and AI Mode require pages to be indexed, snippet-eligible, and structurally clear, while OAI-SearchBot and PerplexityBot rely on clean semantic headings, concise opening definitions, and matching visible-page schema to extract accurate citations.",
  },
  {
    question: "Should I replace generic headings like 'Overview' or 'Conclusion'?",
    answer:
      "Yes. Generic H2 labels waste valuable semantic landmarks. The Headings tab refactors vague subheadings into entity-rich, question-aligned H2/H3 landmarks that help both human scanners and retrieval engines map each section's exact topic.",
  },
  {
    question: "Is it safe to paste the generated HTML and JSON-LD patch straight into my CMS?",
    answer:
      "Yes, after a quick human editorial review to confirm brand names, canonical URLs, and visible-page parity. All generated metadata and JSON-LD blocks use standard, dependency-free HTML and Schema.org vocabulary—verify with Google's Rich Results Test after deploying.",
  },
  {
    question: "How do I verify that my on-page SEO repairs actually worked?",
    answer:
      "After shipping the patch, run URL Inspection in Google Search Console, re-test your structured data in the Rich Results Test, and track impressions, average position, and CTR on the repaired URL over the next 14 to 28 days.",
  },
];

export default function OnPageAiSeoRepairAgentPage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["WebApplication", "SoftwareApplication"],
        name: "Autonomous On-Page AI SEO Repair Agent",
        url: pageUrl,
        description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        creator: {
          "@type": "Organization",
          name: "DoItWithAI Tools",
          url: "https://doitwithai.tools",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: "https://doitwithai.tools" },
          { name: "AI Tools", item: "https://doitwithai.tools/tools" },
          { name: "On-Page AI SEO Repair Agent", item: pageUrl },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
      {
        "@type": "HowTo",
        name: "How to Diagnose and Ship On-Page SEO Repairs With One Patch",
        description:
          "Extract a live URL, review metadata, heading, alt-text, and schema diagnostics, and deploy the compiled HTML <head> and JSON-LD patch.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Import a live URL or paste your page metadata",
            text: "Enter any public URL in the top extractor bar to load its current title tag, meta description, H1/H2 structure, and image alt attributes.",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Inspect Diagnostics, Headings, and Schema tabs",
            text: "Run the agent to identify pixel-width truncation, generic subheadings, missing alt attributes, and schema gaps, alongside a 50-word Position Zero lead.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Copy and deploy the compiled HTML <head> patch",
            text: "Review the Head Patch tab for accuracy, paste the updated metadata and JSON-LD into your CMS or template, and verify indexing in Google Search Console.",
          },
        ],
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
    <main className="bg-white text-slate-900 dark:bg-[#0F1523] dark:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      <ToolLandingHero
        slug="on-page-ai-seo-repair-agent"
        title="Autonomous On-Page AI SEO Repair Agent"
        description="Move beyond passive SEO checklists. Extract any live URL, diagnose metadata and heading bottlenecks, and automatically compile a ready-to-deploy HTML <head> patch, 50-word Position Zero lead, semantic H1/H2 refactors, and validated JSON-LD schema."
        categoryLabel="Autonomous SEO Agent"
        categoryHref="/tools"
        workspaceId="tool-studio-workspace"
      >
        <div className="p-4 sm:p-6">
          <OnPageRepairAgentClient />
        </div>
      </ToolLandingHero>

      <ToolSupportSections
        slug="on-page-ai-seo-repair-agent"
        workspaceId="tool-studio-workspace"
        quickAnswer={{
          eyebrow: "AEO Quick Answer",
          heading: "What does an On-Page AI SEO Repair Agent actually fix?",
          body: "An On-Page AI SEO Repair Agent bridges the gap between finding SEO warnings and shipping live fixes. From a single URL, it diagnoses desktop title pixel truncation, weak heading hierarchy, missing image alt attributes, and absent structured data—then compiles a drop-in HTML <head> patch, Position Zero answer block, and linked JSON-LD @graph ready for deployment.",
        }}
        workflow={{
          eyebrow: "How It Works",
          heading: "Go from broken on-page signals to a deployable patch in 3 steps",
          intro:
            "An SEO audit is only finished when fixes are live and verified, not when a PDF report sits in Slack. Use this unified workflow to collapse five separate tools into one shipping sprint.",
          steps: [
            {
              num: "01",
              title: "Extract Live Page Signals",
              body: "Paste your target URL into the top extractor bar to pull its current title tag, meta description, heading tree, and missing alt attributes automatically.",
            },
            {
              num: "02",
              title: "Review Diagnostics, Headings & Schema",
              body: "Step through the Diagnostics, Headings, and Schema tabs to inspect pixel-safe title rewrites, entity-rich H2 refactors, alt-text repairs, and linked @graph markup.",
            },
            {
              num: "03",
              title: "Deploy the Compiled <head> Patch",
              body: "Open the Head Patch tab, copy the clean HTML and JSON-LD block into your CMS or Next.js metadata config, and validate with Google's Rich Results Test.",
            },
          ],
        }}
        differentiators={{
          eyebrow: "Why SEO Teams Ship Faster Here",
          heading: "Built for live implementation—not passive warning spreadsheets",
          intro:
            "Switching between a title pixel checker, heading analyzer, alt-text writer, and schema builder kills momentum. This repair agent compiles every fix into one coherent patch.",
          items: [
            {
              title: "Pixel-Accurate Metadata & CTR Repair",
              body: "Aligns your title tag, H1, and meta description around primary intent while staying under ~580px desktop SERP width to curb Google truncation and rewrites.",
              accent: "blue",
            },
            {
              title: "Ready-to-Paste HTML <head> + JSON-LD",
              body: "Outputs a single, dependency-free snippet bundling canonical tags, Open Graph social cards, and a connected Article/WebPage + FAQPage JSON-LD @graph.",
              accent: "emerald",
            },
            {
              title: "Semantic Heading & Accessibility Refactors",
              body: "Replaces filler subheadings ('Overview', 'Conclusion') with entity-rich H2/H3 landmarks and generates descriptive alt text for unoptimized images.",
              accent: "orange",
            },
          ],
        }}
        comparisonTable={{
          eyebrow: "2026 On-Page Repair Matrix",
          heading: "Priority On-Page SEO & AI-Crawler Repair Checklist",
          intro:
            "Tackle crawlability and metadata first, then headings and structured data—a page that crawlers cannot index or parse cleanly will never be saved by surface tweaks.",
          headers: [
            "Repair Layer",
            "Common Bottleneck Found",
            "Automated Repair Output",
            "Where to Verify Live",
          ],
          rows: [
            [
              "SERP Metadata & Canonical",
              "Titles >580px truncated, duplicate metas, missing canonical",
              "Front-loaded <580px title + crisp meta + self-canonical tag",
              "Google Search Console URL Inspection",
            ],
            [
              "Heading Tree & Position Zero",
              "Multiple H1s, vague 'Overview' H2s, buried opening answer",
              "Single H1 + entity-rich H2/H3 tree + 50-word lead answer",
              "Live DOM outline & SERP snippet preview",
            ],
            [
              "Structured Data (@graph)",
              "Missing or disconnected schema that mismatches visible copy",
              "Validated @graph linking WebPage, Article, and FAQPage",
              "Google Rich Results Test & Schema Validator",
            ],
            [
              "Images & AI-Crawler Access",
              "Empty alt attributes or blocked OAI-SearchBot / Googlebot",
              "Descriptive alt-text repairs + clean crawl/snippet tags",
              "robots.txt check & PageSpeed / Lighthouse",
            ],
          ],
        }}
        guidance={{
          eyebrow: "Technical & Editorial Playbook",
          heading: "Best Practices & Common On-Page SEO Repair Mistakes",
          practicesTitle: "High-Impact Repair Best Practices",
          practices: [
            {
              title: "Verify indexing and AI-bot access before tweaking copy",
              body: "Confirm your page returns HTTP 200, has no accidental noindex directive, and permits Googlebot, Bingbot, OAI-SearchBot, and PerplexityBot in robots.txt and your CDN firewall.",
            },
            {
              title: "Match structured data 1-to-1 with visible page content",
              body: "Only include FAQPage, HowTo, or Article properties that actually appear on the rendered page—hidden or fabricated schema violates Google's structured data policies.",
            },
            {
              title: "Pair every repaired URL with 2–3 fresh internal links",
              body: "After deploying your HTML patch, add contextual internal links from high-authority hub pages using descriptive anchors so crawlers recrawl and re-evaluate the page faster.",
            },
            {
              title: "Log every patch date to measure true 28-day lift",
              body: "Annotate your deployment date in Search Console or your SEO tracker so you can isolate CTR, impression, and ranking changes on each repaired URL.",
            },
          ],
          mistakesTitle: "On-Page Repair Mistakes to Avoid",
          mistakes: [
            "Deploying a new canonical URL without checking that it matches your XML sitemap and HTTPS/trailing-slash convention.",
            "Stuffing secondary keywords into the repaired title tag until it crosses 600px and gets rewritten by Google anyway.",
            "Leaving duplicate JSON-LD scripts from both an SEO plugin and a manual <head> paste on the same page.",
            "Treating an audit export as 'done' without re-crawling the live URL and confirming the HTML patch actually rendered.",
          ],
          internalGuideHref: "/ai-seo",
          internalGuideLabel: "Explore 2026 On-Page & Technical AI SEO Playbooks",
        }}
        useCases={{
          eyebrow: "Where This Shines",
          heading: "6 practical workflows for the On-Page AI SEO Repair Agent",
          items: [
            {
              title: "Page-2 Striking-Distance Rescues",
              body: "Repair titles, headings, and Position Zero leads on URLs ranking positions 8–20 to push them onto Page 1.",
            },
            {
              title: "Post-Migration HTML & Canonical Cleanup",
              body: "Audit newly migrated CMS templates for broken canonicals, missing Open Graph cards, and dropped schema graphs.",
            },
            {
              title: "Content Decay Refresh Sprints",
              body: "Update declining 2024–2025 articles with tighter entity headings, fresh metadata, and clean structured data in minutes.",
            },
            {
              title: "Client Onboarding Quick-Win Audits",
              body: "Deliver copy-ready <head> patches for a client's top 10 revenue pages in Week 1 instead of a 40-page slide deck.",
            },
            {
              title: "Programmatic & Template QA",
              body: "Test one representative URL from a SaaS or e-commerce template to spot systemic H1, alt-text, and schema flaws.",
            },
            {
              title: "Pre-Publish Editorial Gatekeeping",
              body: "Run staging or freshly published URLs through the agent before promoting them via email and social channels.",
            },
          ],
        }}
        studioPromo={{
          badge: "MY DIY STUDIO · ON-PAGE SEO",
          headline: "Turn single-page repairs into a repeatable sitewide SEO workflow",
          description:
            "Run deeper live-URL audits, track keyword coverage, and rewrite underperforming sections side-by-side inside DoItWithAI Studio On-Page.",
          primaryHref: "/studio/on-page",
          primaryLabel: "Open Studio On-Page",
          secondaryHref: "/studio/writer",
          secondaryLabel: "Open Studio Writer",
          highlights: [
            "Full-page SEO + AEO diagnostics",
            "Side-by-side section rewriting",
            "Connected keyword & schema tools",
          ],
          quickLinks: [
            { href: "/studio/on-page", label: "Studio On-Page" },
            { href: "/studio/writer", label: "Studio Writer" },
            { href: "/studio/keywords", label: "Studio Keywords" },
            { href: "/tools", label: "All Free Tools" },
          ],
        }}
        relatedTools={{
          heading: "Related On-Page Repair & Technical SEO Tools",
          tools: [
            {
              slug: "on-page-ai-seo-analyzer",
              label: "On-Page AI SEO Analyzer",
              why: "Run a comprehensive on-page score breakdown before generating your drop-in repair patch.",
            },
            {
              slug: "seo-optimizer-ai-agent",
              label: "SEO & AEO Page Optimizer AI Agent",
              why: "Execute a full 5-step intent, meta, AI Overview, E-E-A-T, and schema optimization chain.",
            },
            {
              slug: "heading-structure-analyzer",
              label: "Heading Structure Analyzer",
              why: "Inspect nested H1–H6 hierarchy and catch skipped heading levels across long guides.",
            },
            {
              slug: "structured-data-validator",
              label: "Structured Data Validator",
              why: "Double-check your compiled JSON-LD @graph syntax and required Schema.org properties.",
            },
            {
              slug: "gsc-striking-distance-finder",
              label: "GSC Striking-Distance Finder",
              why: "Identify the exact Page-2 URLs that will respond fastest to on-page metadata and heading repairs.",
            },
            {
              slug: "core-web-vitals-checker",
              label: "Core Web Vitals Checker",
              why: "Pair on-page HTML repairs with LCP, INP, and CLS performance diagnostics.",
            },
          ],
        }}
        promptCards={{
          heading: "Ready-Made AI Prompt Packs",
          items: [
            {
              badge: "84 ON-PAGE SEO PROMPTS",
              title: "On-Page SEO, Metadata & Heading Refactor Prompts",
              desc: "Rewrite truncated titles, tighten intro hooks, and turn vague H2s into entity-rich search landmarks.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              snippet:
                "Audit these 6 H2 headings for [Target Keyword] and rewrite each into a concise, entity-rich landmark aligned with 2026 search intent...",
              href: "/prompts/on-page-seo-content-writing-prompts",
              cta: "Open On-Page Prompts",
            },
            {
              badge: "94 AI SEARCH & AEO PROMPTS",
              title: "AI Overview & Schema Extraction Prompt Pack",
              desc: "Craft 50-word Position Zero answer blocks and visible-page FAQ sections built for RAG retrieval.",
              image: "/prompts/ai-search-aeo-geo-prompts-hero-v2.webp",
              snippet:
                "Write a self-contained 50-word opening definition for [Topic] that directly answers the core query with one verifiable benchmark...",
              href: "/prompts/ai-search-aeo-geo-prompts",
              cta: "Open AEO Prompts",
            },
            {
              badge: "87 REPURPOSING PROMPTS",
              title: "Post-Refresh Distribution & Re-Indexing Prompts",
              desc: "Re-promote freshly repaired guides across LinkedIn, X, and newsletters to accelerate recrawling.",
              image: "/prompts/content-repurposing-prompts-hero-v2.webp",
              snippet:
                "Summarize the 3 biggest 2026 updates we just shipped to [Refreshed Guide] into a crisp newsletter blurb and LinkedIn update...",
              href: "/prompts/content-repurposing-prompts",
              cta: "Open Repurposing Prompts",
            },
          ],
        }}
        guideCards={{
          heading: "Editorial Guides & Playbooks",
          items: [
            {
              category: "Technical SEO · 7 Min Read",
              title: "Best Free On-Page SEO Repair & Schema Tools in 2026",
              summary:
                "Compare browser-native utilities for pixel-safe metadata, heading audits, alt-text fixes, and JSON-LD validation.",
              image: "/prompts/on-page-seo-content-writing-prompts-hero-v2.webp",
              href: "/ai-tools",
              cta: "Browse AI Tool Reviews",
              author: "Sufian Mustafa",
            },
            {
              category: "AI Search · 8 Min Read",
              title: "What to Do After Keyword Research: Optimizing Live Pages",
              summary:
                "Turn keyword research into clean on-page execution that satisfies both Google Search and AI Overviews.",
              image: "/images/articles/what-to-do-after-keyword-research.jpg",
              href: "/ai-seo",
              cta: "Explore AI SEO Playbooks",
              author: "Sufian Mustafa",
            },
            {
              category: "Ranking Diagnostics · 6 Min Read",
              title: "How to Track CTR & Position Gains After On-Page SEO Repairs",
              summary:
                "Measure whether your new titles, headings, and JSON-LD patches lift impressions and clicks in Search Console.",
              image: "/images/articles/check-google-keyword-rankings.jpg",
              href: "/guides",
              cta: "Read Editorial Guides",
              author: "Sufian Mustafa",
            },
          ],
        }}
        faqTitle="On-Page AI SEO Repair Agent FAQs"
        faqs={faqs}
      />
    </main>
  );
}
