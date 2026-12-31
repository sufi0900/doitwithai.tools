import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CASE_STUDIES,
  getCaseStudyAssetUrl,
  getCaseStudyBySlug,
} from "@/lib/case-studies/registry";
import { CaseStudyFigure } from "@/components/case-studies/CaseStudyFigure";
import { CaseStudyFaq } from "@/components/case-studies/CaseStudyFaq";
import { CaseStudyToc } from "@/components/case-studies/CaseStudyToc";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) {
    return { title: "Case Study Not Found | Do It With AI" };
  }

  const canonical = `https://doitwithai.tools/case-studies/${study.slug}`;
  const primarySlot = study.assetSlots[0];
  const primaryImageUrl = primarySlot
    ? getCaseStudyAssetUrl(study.slug, primarySlot.filename)
    : "";

  return {
    title: `${study.metaTitle} | Do It With AI`,
    description: study.metaDescription,
    keywords: [
      "AI search readiness",
      "AI search readiness benchmark",
      "CSR vs SSR SEO",
      "ChatGPT web crawler",
      "Claude web reader",
      "robots.txt AI bots",
      "llms.txt adoption",
      "JSON-LD entity schema",
      "technical SEO case study",
    ],
    authors: [
      {
        name: study.author.name,
        url: `https://doitwithai.tools${study.author.url}`,
      },
    ],
    creator: study.author.name,
    publisher: "Do It With AI",
    category: "Technical SEO Research",
    alternates: { canonical },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title: study.metaTitle,
      description: study.metaDescription,
      url: canonical,
      siteName: "Do It With AI",
      locale: "en_US",
      type: "article",
      publishedTime: study.publishedAt,
      modifiedTime: study.updatedAt,
      section: "Original Research",
      authors: [`https://doitwithai.tools${study.author.url}`],
      tags: [
        "AI Search Readiness",
        "Technical SEO",
        "CSR vs SSR",
        "robots.txt",
        "llms.txt",
        "JSON-LD Schema",
      ],
      ...(primaryImageUrl
        ? {
            images: [
              {
                url: primaryImageUrl,
                width: 2400,
                height: 1080,
                alt: primarySlot.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: study.metaTitle,
      description: study.metaDescription,
      ...(primaryImageUrl ? { images: [primaryImageUrl] } : {}),
    },
  };
}

const TOC_ITEMS = [
  { id: "introduction", label: "1. Introduction & Key Numbers" },
  { id: "methodology", label: "2. CSR vs. SSR & Audit Scope" },
  { id: "robots-vs-js", label: "3. robots.txt vs. JavaScript" },
  { id: "industry-breakdown", label: "4. 53-Industry Breakdown" },
  { id: "borrowed-crutches", label: "5. Why Authority Domains Survive CSR" },
  { id: "zero-safety-net", label: "6. Zero Safety Net for Indie Sites" },
  { id: "suno-vs-udio", label: "7. Suno (SSR) vs. Udio & Boomy" },
  { id: "structural-gaps", label: "8. Structural HTML, /llms.txt & Schema" },
  { id: "action-checklist", label: "9. What We Learned: Do & Avoid" },
  { id: "conclusion", label: "10. Conclusion & Next Steps" },
  { id: "faq", label: "11. Frequently Asked Questions" },
];

const INDUSTRY_CONTRAST_ROWS = [
  {
    category: "Developer & Designer Portfolios",
    sites: 18,
    cleanPct: "6%",
    csrPct: "39%",
    avgWords: "160",
    risk: "High CSR Risk",
  },
  {
    category: "Free Online Tools & Niche Web Apps",
    sites: 20,
    cleanPct: "25%",
    csrPct: "35%",
    avgWords: "310",
    risk: "High CSR Risk",
  },
  {
    category: "Vibe-Coded & Newly Launched MVPs",
    sites: 24,
    cleanPct: "50%",
    csrPct: "29%",
    avgWords: "548",
    risk: "High CSR Risk",
  },
  {
    category: "Design, Media & Creative Web Editors",
    sites: 24,
    cleanPct: "42%",
    csrPct: "29%",
    avgWords: "1,210",
    risk: "High CSR Risk",
  },
  {
    category: "Browser Audio DAWs & Podcast Web Apps",
    sites: 20,
    cleanPct: "25%",
    csrPct: "25%",
    avgWords: "452",
    risk: "Elevated CSR Risk",
  },
  {
    category: "Data Engineering, ETL & BI SaaS",
    sites: 25,
    cleanPct: "76%",
    csrPct: "0%",
    avgWords: "1,395",
    risk: "HTML-First Leader",
  },
  {
    category: "Indie SaaS & Micro-Startups",
    sites: 20,
    cleanPct: "70%",
    csrPct: "0%",
    avgWords: "1,935",
    risk: "HTML-First Leader",
  },
  {
    category: "Boutique SEO & Digital Agencies",
    sites: 20,
    cleanPct: "60%",
    csrPct: "0%",
    avgWords: "2,268",
    risk: "HTML-First Leader",
  },
  {
    category: "Indie E-Commerce & D2C Brands",
    sites: 25,
    cleanPct: "40%",
    csrPct: "0%",
    avgWords: "2,021",
    risk: "HTML-First Leader",
  },
];

const FAQ_ITEMS = [
  {
    q: "Can ChatGPT and Claude read client-side rendered (CSR) JavaScript websites?",
    a: "Direct no-JavaScript page readers struggle with empty CSR shells. In our live tests, ChatGPT hit a content block on httpstatus.io and returned zero readable content lines on calculatus-world.lovable.app, while Claude failed to load the live body copy on httpstatus.io, Duolingo, Udio, and Scratch.",
  },
  {
    q: "If high-authority domains like BandLab and Duolingo use CSR, why does ChatGPT still know what is on their homepage?",
    a: "High-authority domains with millions of monthly visits benefit from cached search-index snapshots, separate server-rendered help and pricing pages, and extensive third-party web coverage (such as Wikipedia and app-store listings). Smaller, growing websites lack those fallbacks, leaving their live copy unreadable on direct fetch—and even major brands risk serving outdated information from cached copies.",
  },
  {
    q: "Does blocking AI training bots in robots.txt hide my site from ChatGPT or Claude search answers?",
    a: "Not necessarily. Search and citation crawlers (such as OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, and PerplexityBot) use separate user-agent tokens from model-training crawlers (such as GPTBot and ClaudeBot). Across our benchmark, 6.3% of sites block at least one training bot while keeping AI search citation bots allowed.",
  },
  {
    q: "Does fixing CSR and technical AI readiness guarantee ChatGPT or Claude citations?",
    a: "No. Technical AI search readiness is Step 1—it ensures crawlers can reliably access and parse your content without hitting an empty shell. Earning citations consistently still depends on brand authority, content depth, topical coverage, and ongoing publishing.",
  },
  {
    q: "How can I check in 10 seconds if my website has a CSR readability problem?",
    a: "Open your homepage in a browser, right-click, select View Page Source, and press Ctrl+F (or Cmd+F) for your main H1 headline. If it returns 0/0 matches, your core copy relies on client-side JavaScript. You can also run our free AI Citation Readiness Checker or our open-source CLI.",
  },
  {
    q: "What percentage of live websites still use empty CSR shells on their public homepage?",
    a: "Across 1,129 verified HTTP 200 public root homepages spanning 53 industries, 91.3% (1,031 sites) serve HTML-first pages and 8.7% (98 sites) serve empty CSR shells—more than 4.5 times the 1.9% (22 sites) that intentionally block AI citation bots in robots.txt.",
  },
];

function getKpiAccent(tone?: string) {
  switch (tone) {
    case "emerald":
      return "text-emerald-700 dark:text-emerald-400";
    case "rose":
      return "text-rose-700 dark:text-rose-400";
    case "amber":
      return "text-amber-700 dark:text-amber-400";
    default:
      return "text-[#5271FF] dark:text-[#8198FF]";
  }
}

export default async function CaseStudyDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) notFound();

  const slotById = Object.fromEntries(
    study.assetSlots.map((slot) => [slot.id, slot])
  );

  const canonical = `https://doitwithai.tools/case-studies/${study.slug}`;
  const authorId = `https://doitwithai.tools${study.author.url}#person`;
  const orgId = "https://doitwithai.tools/#organization";
  const websiteId = "https://doitwithai.tools/#website";
  const webpageId = `${canonical}#webpage`;
  const articleId = `${canonical}#article`;
  const primaryImageId = `${canonical}#primaryimage`;
  const datasetId = `${canonical}#dataset`;
  const cliId = `${canonical}#cli`;
  const faqId = `${canonical}#faq`;
  const breadcrumbId = `${canonical}#breadcrumb`;

  const primarySlot = study.assetSlots[0];
  const primaryImageUrl = primarySlot
    ? getCaseStudyAssetUrl(study.slug, primarySlot.filename)
    : "";
  const authorAvatarUrl = `https://doitwithai.tools${
    study.author.avatarUrl || "/sufian-mustafa-founder-doitwithaitools.png"
  }`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: "Do It With AI",
        url: "https://doitwithai.tools/",
        founder: { "@id": authorId },
        sameAs: ["https://github.com/sufi0900"],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: "https://doitwithai.tools/",
        name: "Do It With AI",
        inLanguage: "en-US",
        publisher: { "@id": orgId },
      },
      {
        "@type": "Person",
        "@id": authorId,
        name: study.author.name,
        jobTitle: study.author.role,
        url: `https://doitwithai.tools${study.author.url}`,
        image: {
          "@type": "ImageObject",
          url: authorAvatarUrl,
        },
        worksFor: { "@id": orgId },
        sameAs: ["https://github.com/sufi0900", "https://sufianmustafa.com"],
      },
      ...(primaryImageUrl
        ? [
            {
              "@type": "ImageObject",
              "@id": primaryImageId,
              url: primaryImageUrl,
              contentUrl: primaryImageUrl,
              width: 2400,
              height: 1080,
              caption: primarySlot.caption,
              creditText: "Do It With AI",
            },
          ]
        : []),
      {
        "@type": "WebPage",
        "@id": webpageId,
        url: canonical,
        name: `${study.metaTitle} | Do It With AI`,
        description: study.metaDescription,
        inLanguage: "en-US",
        datePublished: study.publishedAt,
        dateModified: study.updatedAt,
        isPartOf: { "@id": websiteId },
        ...(primaryImageUrl
          ? { primaryImageOfPage: { "@id": primaryImageId } }
          : {}),
        breadcrumb: { "@id": breadcrumbId },
        mainEntity: { "@id": articleId },
      },
      {
        "@type": ["Article", "TechArticle"],
        "@id": articleId,
        headline: study.h1,
        alternativeHeadline: study.title,
        description: study.metaDescription,
        ...(primaryImageUrl ? { image: { "@id": primaryImageId } } : {}),
        datePublished: study.publishedAt,
        dateModified: study.updatedAt,
        inLanguage: "en-US",
        isAccessibleForFree: true,
        articleSection: "Technical SEO & AI Search Research",
        keywords: [
          "AI Search Readiness",
          "CSR vs SSR",
          "robots.txt AI Crawlers",
          "llms.txt",
          "JSON-LD Entity Schema",
          "Technical SEO Benchmark",
        ],
        author: { "@id": authorId },
        publisher: { "@id": orgId },
        mainEntityOfPage: { "@id": webpageId },
        isPartOf: { "@id": webpageId },
        isBasedOn: { "@id": datasetId },
        mentions: [{ "@id": cliId }],
        about: [
          { "@type": "Thing", name: "Server-Side Rendering (SSR)" },
          { "@type": "Thing", name: "Client-Side Rendering (CSR)" },
          { "@type": "Thing", name: "AI Search Engine Optimization" },
          { "@type": "Thing", name: "robots.txt" },
          { "@type": "Thing", name: "llms.txt" },
          { "@type": "Thing", name: "JSON-LD" },
        ],
      },
      {
        "@type": "Dataset",
        "@id": datasetId,
        name: "AI Search Readiness Benchmark Dataset (1,129 Live Public Homepages)",
        description:
          "Verified HTTP 200 technical AI search readiness dataset auditing 1,129 public root homepages across 53 industries for robots.txt AI bot access, no-JavaScript HTML extractability, /llms.txt and XML sitemap discovery, and connected JSON-LD @graph entity schema.",
        url: canonical,
        sameAs: study.githubRepoUrl,
        isAccessibleForFree: true,
        datePublished: study.publishedAt,
        dateModified: study.updatedAt,
        inLanguage: "en-US",
        creator: { "@id": authorId },
        publisher: { "@id": orgId },
        measurementTechnique:
          "Automated HTTP 200 static HTML fetch, robots.txt parser, /llms.txt and XML sitemap validator, and JSON-LD @graph inspector via ai-search-readiness-kit, paired with manual live ChatGPT and Claude URL fetch verification.",
        variableMeasured: [
          "AI citation bot robots.txt access (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot)",
          "No-JavaScript raw HTML word count and structural extractability score",
          "/llms.txt and XML sitemap discovery adoption",
          "Connected JSON-LD @graph entity schema presence",
        ],
        distribution: [
          {
            "@type": "DataDownload",
            name: "ai-search-readiness-kit Open-Source CLI & Dataset Repository",
            contentUrl: study.githubRepoUrl,
            encodingFormat: "text/csv",
          },
        ],
      },
      {
        "@type": "SoftwareSourceCode",
        "@id": cliId,
        name: "ai-search-readiness-kit",
        description:
          "Open-source, zero-dependency CLI tool for auditing website AI search readiness across robots.txt, no-JS HTML extractability, /llms.txt, and JSON-LD entity schema.",
        codeRepository: study.githubRepoUrl,
        url: study.githubRepoUrl,
        programmingLanguage: "JavaScript",
        author: { "@id": authorId },
      },
      {
        "@type": "FAQPage",
        "@id": faqId,
        isPartOf: { "@id": webpageId },
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://doitwithai.tools/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Case Studies",
            item: "https://doitwithai.tools/case-studies",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: study.title,
            item: canonical,
          },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen bg-white text-slate-900 dark:bg-[#0F1523] dark:text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Article Header */}
      <header className="border-b border-slate-200 bg-gradient-to-b from-slate-50 via-white to-white dark:border-slate-800/80 dark:from-[#111827] dark:via-[#0F1523] dark:to-[#0F1523]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400"
          >
            <Link
              href="/"
              className="transition-colors duration-200 ease-out hover:text-[#5271FF] dark:hover:text-[#8198FF]"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/case-studies"
              className="transition-colors duration-200 ease-out hover:text-[#5271FF] dark:hover:text-[#8198FF]"
            >
              Case Studies
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-900 dark:text-white">
              AI Search Readiness Benchmark
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[#5271FF] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#8198FF]">
              {study.category}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300">
              {study.sampleSize}
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300">
              {study.categoriesAudited} Industries
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Updated {study.updatedAt} • {study.readTime}
            </span>
          </div>

          <h1 className="mt-5 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] dark:text-white">
            {study.h1}
          </h1>

          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            {study.summary}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                href={study.author.url}
                className="shrink-0 overflow-hidden rounded-full ring-1 ring-slate-200 transition-opacity duration-200 ease-out hover:opacity-90 dark:ring-slate-700"
              >
                <img
                  src={
                    study.author.avatarUrl ||
                    "/sufian-mustafa-founder-doitwithaitools.png"
                  }
                  alt={study.author.name}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full object-cover"
                />
              </Link>
              <div className="text-sm leading-tight">
                <div className="text-slate-600 dark:text-slate-400">
                  Authored by{" "}
                  <Link
                    href={study.author.url}
                    className="font-semibold text-slate-900 transition-colors duration-200 ease-out hover:text-[#5271FF] dark:text-white dark:hover:text-[#8198FF]"
                  >
                    {study.author.name}
                  </Link>
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {study.author.role}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={study.githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors duration-200 ease-out hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Inspect Open-Source CLI &amp; Dataset ↗
              </a>
              <Link
                href="/tools/ai-citation-readiness-checker"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 ease-out hover:bg-[#415CE0]"
              >
                Test Your Homepage Free →
              </Link>
            </div>
          </div>

          {/* 4-KPI Summary Strip */}
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {study.kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111827]"
              >
                <div
                  className={`text-2xl font-extrabold tracking-tight sm:text-3xl ${getKpiAccent(kpi.tone)}`}
                >
                  {kpi.value}
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  {kpi.label}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {kpi.sublabel}
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content + Sticky Desktop TOC */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="hidden lg:block">
          <CaseStudyToc items={TOC_ITEMS} />
        </aside>

        <article className="max-w-[940px] space-y-14 text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {/* SECTION 1: INTRODUCTION */}
          <section id="introduction" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Introduction: What 1,129 Live Websites Actually Revealed
            </h2>
            <p>
              Most advice about AI search and JavaScript swings to one of two
              extremes. Either you hear that client-side rendered (CSR) websites
              are completely invisible to ChatGPT and Claude, or someone pastes
              a famous JavaScript-heavy brand into ChatGPT, watches it return an
              accurate summary, and concludes that rendering no longer matters.
            </p>
            <p>
              Both claims are half-truths—and believing either one leads teams
              to make the wrong technical decisions.
            </p>
            <p>
              This study started with a simple engineering goal: we built an
              open-source, zero-dependency CLI (
              <a
                href={study.githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
              >
                ai-search-readiness-kit
              </a>
              ) to inspect how AI search crawlers actually read a webpage across
              four technical pillars—<code>robots.txt</code> bot access,{" "}
              <code>/llms.txt</code> and sitemap discovery, linked JSON-LD
              entity schema, and raw no-JavaScript HTML extractability. To
              benchmark the real web instead of guessing, we ran that tool
              across{" "}
              <strong className="text-slate-900 dark:text-white">
                1,129 verified HTTP 200 public homepages spanning 53 industries
              </strong>
              , then manually tested real CSR and SSR websites side by side in{" "}
              <strong className="text-slate-900 dark:text-white">
                ChatGPT
              </strong>{" "}
              and{" "}
              <strong className="text-slate-900 dark:text-white">Claude</strong>
              .
            </p>
            <p>
              The good news is that the vast majority of the web is open to AI
              discovery:{" "}
              <strong className="text-slate-900 dark:text-white">
                98.1% (1,107 of 1,129 websites)
              </strong>{" "}
              explicitly allow AI citation bots in <code>robots.txt</code>, and{" "}
              <strong className="text-slate-900 dark:text-white">
                91.3% (1,031 of 1,129 websites)
              </strong>{" "}
              deliver HTML-first homepages that crawlers can parse without
              running JavaScript. Only{" "}
              <strong className="text-slate-900 dark:text-white">
                1.9% (22 websites)
              </strong>{" "}
              intentionally block AI citation bots.
            </p>
            <p>
              Yet when we dug deeper into the remaining sites, a striking gap
              appeared:{" "}
              <strong className="text-slate-900 dark:text-white">
                8.7% (98 websites)
              </strong>
              —more than{" "}
              <strong className="text-slate-900 dark:text-white">
                4.5 times as many sites
              </strong>{" "}
              as intentional blockers—accidentally hide their homepage behind an
              empty client-side JavaScript shell with virtually no readable raw
              HTML text. Even among the 1,031 HTML-first sites,{" "}
              <strong className="text-slate-900 dark:text-white">
                46.4% (524 websites)
              </strong>{" "}
              still leave structural HTML gaps such as missing{" "}
              <code>&lt;h1&gt;</code> headings, missing <code>&lt;main&gt;</code>{" "}
              landmarks, or missing canonical tags, while{" "}
              <strong className="text-slate-900 dark:text-white">
                64.2% (725 websites)
              </strong>{" "}
              lack connected <code>@graph</code> entity schema.
            </p>
            <p>
              Even more revealing was what happened when we tested those empty
              CSR shells live inside ChatGPT and Claude. Established,
              high-authority platforms with millions of monthly visits and
              massive search footprints—such as BandLab and Duolingo—often still
              appear in AI answers because AI systems fall back to stored
              search-index copies, separate server-rendered help docs, and
              third-party web mentions. Smaller, growing SaaS products,
              portfolios, and newly launched web apps do not have those safety
              nets. When an AI reader hits their empty JavaScript shell, it
              stops at the <code>&lt;title&gt;</code> tag and refuses to guess.
            </p>

            <div className="rounded-2xl border border-[#5271FF]/25 bg-[#5271FF]/[0.04] p-5 dark:border-[#5271FF]/30 dark:bg-[#111827]">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                An Honest Note on Scope
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                This benchmark measures{" "}
                <strong className="text-slate-900 dark:text-white">
                  technical AI search readiness and direct crawler readability
                </strong>
                —not citation rankings or overall share of voice. Passing every
                technical check will not guarantee AI citations on its own;
                brand authority, content depth, and consistent publishing still
                do the heavy lifting. Think of technical readability as
                unlocking the front door so AI systems can accurately read what
                you publish.
              </p>
            </div>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-1"]}
              figureNumber={1}
            />
          </section>

          {/* SECTION 2: CSR VS SSR, METHODOLOGY & LIVE WALKTHROUGH */}
          <section id="methodology" className="scroll-mt-24 space-y-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              How We Measured Website AI Readiness Across 1,129 Sites
            </h2>
            <p>
              Before diving into the numbers, it helps to see the exact
              difference between{" "}
              <strong className="text-slate-900 dark:text-white">
                Server-Side Rendering (SSR / HTML-First)
              </strong>{" "}
              and{" "}
              <strong className="text-slate-900 dark:text-white">
                Client-Side Rendering (CSR)
              </strong>{" "}
              from an AI crawler&apos;s perspective.
            </p>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">Dimension</th>
                    <th className="px-4 py-3 font-semibold">
                      HTML-First (SSR / SSG)
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      Empty CSR Shell (Client-Side JS)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Initial server HTML response
                    </td>
                    <td className="px-4 py-3">
                      Complete page copy, <code>&lt;h1&gt;</code>, links, and
                      structured markup
                    </td>
                    <td className="px-4 py-3">
                      Minimal shell (<code>&lt;div id=&quot;root&quot;&gt;</code>{" "}
                      or <code>&lt;div id=&quot;app&quot;&gt;</code>) + JS
                      bundles
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      What a human sees in Chrome
                    </td>
                    <td className="px-4 py-3">Full styled webpage</td>
                    <td className="px-4 py-3">
                      Full styled webpage (after browser runs JS)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      What a fast no-JS AI crawler sees
                    </td>
                    <td className="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-400">
                      Full headlines, body copy, and links
                    </td>
                    <td className="px-4 py-3 font-medium text-rose-700 dark:text-rose-400">
                      Almost blank page (usually just &lt;title&gt; and meta
                      tags)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              The 4-Pillar Scoring Rubric (100 Points Total)
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">Pillar</th>
                    <th className="px-4 py-3 font-semibold">Weight</th>
                    <th className="px-4 py-3 font-semibold">What It Measures</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      AI Bot Access (<code>robots.txt</code>)
                    </td>
                    <td className="px-4 py-3 tabular-nums">25 pts</td>
                    <td className="px-4 py-3">
                      Checks access for 5 AI search/citation bots (
                      <code>OAI-SearchBot</code>, <code>ChatGPT-User</code>,{" "}
                      <code>Claude-SearchBot</code>, <code>Claude-User</code>,{" "}
                      <code>PerplexityBot</code>) separately from model-training
                      bots.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      No-JS HTML Extractability
                    </td>
                    <td className="px-4 py-3 tabular-nums">25 pts</td>
                    <td className="px-4 py-3">
                      Measures visible body words, <code>&lt;h1&gt;</code>–
                      <code>&lt;h3&gt;</code> heading hierarchy,{" "}
                      <code>&lt;main&gt;</code> landmarks, and canonical tags in
                      the raw server response before JavaScript executes.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Discovery Files
                    </td>
                    <td className="px-4 py-3 tabular-nums">25 pts</td>
                    <td className="px-4 py-3">
                      Verifies whether a valid <code>/llms.txt</code> index file
                      and reachable XML sitemap are present.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Structured Entity Schema
                    </td>
                    <td className="px-4 py-3 tabular-nums">25 pts</td>
                    <td className="px-4 py-3">
                      Checks for valid JSON-LD markup and connected{" "}
                      <code>@graph</code> / <code>@id</code> entity
                      relationships.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Data Hygiene Rules We Enforced
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  100% live HTTP 200 verification:
                </strong>{" "}
                Every <code>403</code>, <code>429</code>, <code>503</code>, or
                WAF bot-challenge screen was excluded so blocked responses never
                inflate CSR numbers.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Public root homepages only:
                </strong>{" "}
                Authenticated product portals, studio workspaces, dashboards,
                and login routes (<code>app.*</code>, <code>studio.*</code>,{" "}
                <code>dashboard.*</code>, <code>/login</code>) were excluded so
                the study measures only publicly indexable root homepages.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Honest <code>&lt;noscript&gt;</code> parsing:
                </strong>{" "}
                Short &ldquo;Please enable JavaScript&rdquo; warnings are
                stripped, while real server-rendered fallback HTML inside{" "}
                <code>&lt;noscript&gt;</code> is preserved.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Minimalist static HTML separated:
                </strong>{" "}
                Plain, framework-free static pages (such as{" "}
                <code>paulgraham.com</code>) are tracked separately under
                HTML-first pages rather than grouped with empty JavaScript
                shells.
              </li>
            </ul>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              What Clean HTML-First (SSR) Looks Like: doitwithai.tools
            </h3>
            <p>
              To see what our audit script and static AI fetchers inspect in
              practice, take{" "}
              <strong className="text-slate-900 dark:text-white">
                doitwithai.tools
              </strong>{" "}
              as an HTML-first reference. In the browser, visitors see the hero
              headline, studio positioning, and navigation. Open{" "}
              <code>view-source:https://doitwithai.tools</code>, and that exact{" "}
              <code>&lt;h1 id=&quot;hero-heading&quot;&gt;</code> and{" "}
              <code>&lt;p id=&quot;hero-description&quot;&gt;</code> copy is
              already present inside the raw server HTML—earning{" "}
              <strong className="text-slate-900 dark:text-white">
                25/25 (3,730 raw words, Clean HTML-First)
              </strong>{" "}
              at Row #1 of our master audit.
            </p>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-2a"]}
              figureNumber={2}
            />

            <p>
              When given only the root URL,{" "}
              <strong className="text-slate-900 dark:text-white">
                ChatGPT
              </strong>{" "}
              crawled the page directly and extracted approximately{" "}
              <strong className="text-slate-900 dark:text-white">
                930 lines across all 11 homepage sections
              </strong>
              , while{" "}
              <strong className="text-slate-900 dark:text-white">Claude</strong>{" "}
              confirmed it read the live homepage directly—accurately
              summarizing the brand positioning, Studio modules, and target
              audience without falling back to third-party search results.
            </p>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-2b"]}
              figureNumber={3}
            />

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              What an Empty CSR Shell Looks Like: httpstatus.io
            </h3>
            <p>
              Contrast that with{" "}
              <strong className="text-slate-900 dark:text-white">
                httpstatus.io
              </strong>
              , a widely used technical SEO utility. In Chrome with JavaScript
              enabled, the homepage renders cleanly and works immediately. In{" "}
              <code>view-source:https://httpstatus.io</code>, however, the
              entire server response is just{" "}
              <strong className="text-slate-900 dark:text-white">
                10 lines
              </strong>
              : metadata, a <code>&lt;noscript&gt;</code> warning (
              <em>
                &ldquo;We&rsquo;re sorry but httpstatus.io doesn&rsquo;t work
                properly without JavaScript enabled&rdquo;
              </em>
              ), and an empty <code>&lt;div id=&quot;app&quot;&gt;&lt;/div&gt;</code>
              —scoring{" "}
              <strong className="text-slate-900 dark:text-white">
                2/25 (20 raw words, Empty CSR Shell)
              </strong>{" "}
              at Row #192 of the audit.
            </p>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-2c"]}
              figureNumber={4}
            />

            <p>
              On a direct URL read,{" "}
              <strong className="text-slate-900 dark:text-white">
                ChatGPT
              </strong>{" "}
              returned <code>Live page reached, content blocked</code> (
              <em>
                &ldquo;The server is not providing the actual homepage content
                to my text-based browser&rdquo;
              </em>
              ), and{" "}
              <strong className="text-slate-900 dark:text-white">Claude</strong>{" "}
              reported it could not load the live homepage because it requires
              JavaScript. At the same time, Ahrefs Traffic Checker (Nov 2026)
              estimates{" "}
              <strong className="text-slate-900 dark:text-white">
                254K monthly visits (+11.6K)
              </strong>{" "}
              for <code>httpstatus.io</code>, including{" "}
              <strong className="text-slate-900 dark:text-white">
                55.3K from organic search (22%)
              </strong>{" "}
              and{" "}
              <strong className="text-slate-900 dark:text-white">
                31.4K from AI search (12%)
              </strong>
              . Showing both sides up front keeps the benchmark honest: an empty
              CSR shell does not automatically erase visibility for an
              established, high-traffic domain—and we unpack what that
              distinction means for established vs. growing sites in the
              sections below.
            </p>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-2d"]}
              figureNumber={5}
            />
          </section>

          {/* SECTION 3: ROBOTS VS JAVASCRIPT */}
          <section id="robots-vs-js" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              The robots.txt vs. JavaScript Paradox
            </h2>
            <p>
              Most AI SEO discussions fixate on <code>robots.txt</code> rules
              and whether publishers are locking out AI crawlers. Across 1,129
              live homepages, the real data points in the opposite direction.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Most of the Web Welcomes AI Search Crawlers
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  98.1% (1,107 sites)
                </strong>{" "}
                allow all five major AI search and citation bots in{" "}
                <code>robots.txt</code>.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  1.9% (22 sites)
                </strong>{" "}
                block at least one AI citation bot intentionally.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  0.3% (3 sites)
                </strong>{" "}
                block all five AI citation bots.
              </li>
            </ul>
            <p>
              In practice, nearly every public marketing site already follows the
              right baseline practices for crawler access.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Search Bots vs. Training Bots: A Distinction Most Teams Miss
            </h3>
            <p>
              While only 1.9% block AI citation crawlers,{" "}
              <strong className="text-slate-900 dark:text-white">
                6.3% (71 sites)
              </strong>{" "}
              block at least one AI model-training crawler (such as{" "}
              <code>GPTBot</code> or <code>ClaudeBot</code>). Separating these
              user agents lets publishers opt out of model training while
              staying visible in AI search answers.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Where the Real Bottleneck Actually Lives
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">Readiness Signal</th>
                    <th className="px-4 py-3 text-right font-semibold">Sites</th>
                    <th className="px-4 py-3 text-right font-semibold">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Allow all 5 AI citation bots in robots.txt
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">1,107</td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                      98.1%
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">
                      Block 1+ AI training bot (GPTBot / ClaudeBot / etc.)
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">71</td>
                    <td className="px-4 py-3 text-right tabular-nums">6.3%</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">
                      Block 1+ AI citation bot intentionally
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">22</td>
                    <td className="px-4 py-3 text-right tabular-nums">1.9%</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">Block all 5 AI citation bots</td>
                    <td className="px-4 py-3 text-right tabular-nums">3</td>
                    <td className="px-4 py-3 text-right tabular-nums">0.3%</td>
                  </tr>
                  <tr className="bg-rose-50/50 dark:bg-rose-950/20">
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      Accidentally serve an Empty CSR Shell homepage
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      98
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-rose-700 tabular-nums dark:text-rose-400">
                      8.7%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              In other words, accidental JavaScript blocking (98 sites) is{" "}
              <strong className="text-slate-900 dark:text-white">
                4.5 times more common
              </strong>{" "}
              than intentional <code>robots.txt</code> blocking (22 sites).
            </p>
          </section>

          {/* SECTION 4: 53-INDUSTRY BREAKDOWN */}
          <section id="industry-breakdown" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Where Empty CSR Shells Concentrate Across 53 Industries
            </h2>
            <p>
              Empty CSR shells are not spread evenly across the web. Some
              categories hit{" "}
              <strong className="text-slate-900 dark:text-white">
                25%–39% CSR
              </strong>
              , while mature SaaS, SEO agency, and e-commerce verticals sit at{" "}
              <strong className="text-slate-900 dark:text-white">0%</strong>.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Highest CSR Concentration vs. HTML-First Leaders
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 text-right font-semibold">Sites</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Clean 25/25
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Empty CSR
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Avg Words
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {INDUSTRY_CONTRAST_ROWS.map((row) => (
                    <tr key={row.category}>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                        {row.category}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {row.sites}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {row.cleanPct}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-semibold tabular-nums ${
                          row.csrPct === "0%"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-rose-700 dark:text-rose-400"
                        }`}
                      >
                        {row.csrPct}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {row.avgWords}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Why Certain Categories Hit 25%–39% While Others Hit 0%
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Default SPA scaffolding:
                </strong>{" "}
                Portfolios, browser tools, and vibe-coded MVPs frequently deploy
                straight from client-only React/Vite templates without
                pre-rendering the root marketing page.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  SEO-mature verticals already solved this:
                </strong>{" "}
                Data SaaS, indie micro-startups, agencies, and D2C brands rely
                heavily on organic search acquisition, so their marketing
                homepages overwhelmingly ship server-rendered or static HTML.
              </li>
            </ul>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Not All 98 CSR Shells Are the Same: 3 Distinct Archetypes
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  27 established brand &amp; product marketing homepages
                </strong>{" "}
                (including BandLab, Duolingo, Scratch, Udio, Boomy, Roam
                Research, and Century 21).
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  22 indie portfolios &amp; newly launched MVPs
                </strong>{" "}
                with limited off-site mentions or cached search footprints.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  49 interactive canvas, map, or browser tool roots
                </strong>{" "}
                where the root URL opens directly into an interactive app rather
                than a traditional landing page.
              </li>
            </ul>
          </section>

          {/* SECTION 5: BORROWED CRUTCHES */}
          <section id="borrowed-crutches" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Why High-Authority Domains Survive CSR (The &ldquo;Borrowed
              Crutches&rdquo; Effect)
            </h2>
            <p>
              To test how AI assistants actually behave when they encounter an
              empty CSR shell on a major domain, we took four well-known brands
              —Duolingo, BandLab, Udio, and Boomy—as representative proof cases
              and verified them two ways:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  The Raw HTML Check (<code>View Page Source</code>):
                </strong>{" "}
                Inspecting the exact server HTML delivered before JavaScript
                executes.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Live Direct URL Reads:
                </strong>{" "}
                Prompting{" "}
                <strong className="text-slate-900 dark:text-white">
                  ChatGPT
                </strong>{" "}
                and{" "}
                <strong className="text-slate-900 dark:text-white">
                  Claude
                </strong>{" "}
                directly to open and read each live homepage URL.
              </li>
            </ul>
            <p>
              The results revealed a nuanced reality—neither extreme is true.{" "}
              <strong className="text-slate-900 dark:text-white">
                High-authority domains survive CSR because of three borrowed
                crutches
              </strong>
              :
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Cached Search-Index Copies:
                </strong>{" "}
                Search engines invest heavy compute to render and save snapshots
                of high-traffic domains. When a direct fetch hits an empty CSR
                shell, AI readers can fall back to a <em>stored copy</em> from a
                search index instead of reading the live page.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Separate SSR Help, Pricing &amp; Docs Subdomains:
                </strong>{" "}
                Even when a homepage is CSR, major products often host help
                centers, blogs, and pricing docs on server-rendered CMS
                platforms.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Massive Third-Party Coverage:
                </strong>{" "}
                Wikipedia, app stores, review sites, and press articles describe
                authority brands in detail, giving AI models external sources to
                piece together an answer.
              </li>
            </ul>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Representative Proof: Four High-Authority CSR Domains Tested Live
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">Domain</th>
                    <th className="px-4 py-3 font-semibold">Raw HTML Words</th>
                    <th className="px-4 py-3 font-semibold">
                      Direct Fetch Result
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      How AI Answered Anyway
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      <code>duolingo.com</code>
                    </td>
                    <td className="px-4 py-3">
                      1 word (empty <code>&lt;div id=&quot;root&quot;&gt;</code>)
                    </td>
                    <td className="px-4 py-3">
                      Claude returned <code>Read duolingo.com Failed</code>
                    </td>
                    <td className="px-4 py-3">
                      Fell back to <code>en.wikipedia.com</code> &amp;{" "}
                      <code>apps.apple.com</code>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      <code>bandlab.com</code>
                    </td>
                    <td className="px-4 py-3">1 word (~25-line shell)</td>
                    <td className="px-4 py-3">
                      Empty raw shell in <code>view-source</code>
                    </td>
                    <td className="px-4 py-3">
                      Claude cited a <em>stored copy</em> (backed by 18.7M
                      monthly visits)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      <code>udio.com</code>
                    </td>
                    <td className="px-4 py-3">6 words</td>
                    <td className="px-4 py-3">
                      Claude saw only title &amp; meta description
                    </td>
                    <td className="px-4 py-3">
                      ChatGPT used separate SSR help &amp; pricing pages
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      <code>boomy.com</code>
                    </td>
                    <td className="px-4 py-3">22 words</td>
                    <td className="px-4 py-3">
                      Empty marketing shell in raw HTML
                    </td>
                    <td className="px-4 py-3">
                      AI relied on secondary pages &amp; third-party mentions
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p>
              <strong className="text-slate-900 dark:text-white">
                Duolingo (Live Claude Fallback):
              </strong>{" "}
              Raw <code>view-source:https://www.duolingo.com</code> delivers
              metadata, <code>hreflang</code> tags, and an empty{" "}
              <code>&lt;div id=&quot;root&quot;&gt;&lt;/div&gt;</code> with zero
              body copy. When prompted to read the live URL, Claude returned{" "}
              <code>Read duolingo.com Failed</code> and fell back to third-party
              sources (<code>en.wikipedia.com</code> and{" "}
              <code>apps.apple.com</code>) to describe Duolingo&apos;s courses,
              format, and Super Duolingo pricing instead of reading
              Duolingo&apos;s own homepage.
            </p>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-3"]}
              figureNumber={6}
            />

            <p>
              <strong className="text-slate-900 dark:text-white">
                BandLab (Stored Copy Backed by 18.7M Monthly Visits):
              </strong>{" "}
              BandLab&apos;s raw <code>view-source</code> is a ~25-line Angular
              shell with zero rendered marketing copy, yet Claude still
              summarized its features cleanly. The opening line reveals why:
              Claude explicitly stated the answer came from{" "}
              <em>
                &ldquo;a stored copy of the homepage, retrieved on 23 December
                2026&rdquo;
              </em>
              —a fallback earned by BandLab&apos;s massive{" "}
              <strong className="text-slate-900 dark:text-white">
                18.7M monthly visits
              </strong>
              .
            </p>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-4"]}
              figureNumber={7}
            />

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Even High-Authority Domains Pay a Hidden Price
            </h3>
            <p>
              Relying on Wikipedia, app-store listings, or cached search
              snapshots means an authority brand gives up real-time control of
              its own narrative. When pricing tiers, product positioning, or
              flagship features change on the homepage, direct AI fetchers still
              cannot verify the live page—leaving third-party sites to speak on
              the brand&apos;s behalf.
            </p>
          </section>

          {/* SECTION 6: ZERO SAFETY NET */}
          <section id="zero-safety-net" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Zero Safety Net: What Happens When Growing &amp; Indie Sites Use
              CSR
            </h2>
            <p>
              <strong className="text-slate-900 dark:text-white">
                Smaller SaaS products, solo portfolios, local businesses, and
                newly launched MVPs have none of those fallbacks.
              </strong>{" "}
              When an AI crawler hits an empty CSR shell on a smaller domain
              with limited external press, there is no stored copy to rescue
              it—the direct fetch simply stops at the page{" "}
              <code>&lt;title&gt;</code>.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Live Test: When ChatGPT Hits a Vibe-Coded CSR Homepage
            </h3>
            <p>
              We tested{" "}
              <strong className="text-slate-900 dark:text-white">
                calculatus-world.lovable.app
              </strong>
              —a newly launched web app serving an empty CSR shell (
              <strong className="text-slate-900 dark:text-white">
                11 raw HTML words
              </strong>
              , <code>7/25</code> extractability)—directly inside ChatGPT.
              Instead of guessing or falling back to external articles (which
              did not exist), ChatGPT flagged{" "}
              <code>Content extraction limited</code> and reported{" "}
              <strong className="text-slate-900 dark:text-white">
                &ldquo;zero readable content lines&rdquo;
              </strong>{" "}
              beyond the HTML <code>&lt;title&gt;</code> tag:
            </p>
            <blockquote className="rounded-2xl border border-rose-200 bg-rose-50/50 px-5 py-4 text-sm italic leading-relaxed text-slate-700 dark:border-rose-900/60 dark:bg-rose-950/20 dark:text-slate-300">
              &ldquo;However, the website reader returned zero readable content
              lines. This means I cannot yet confirm its complete features or
              inspect its actual interface.&rdquo;
            </blockquote>
            <p>
              We saw the same hard wall on{" "}
              <strong className="text-slate-900 dark:text-white">
                scratch.mit.edu
              </strong>{" "}
              (4 raw HTML words), where both ChatGPT and Claude failed to read
              the live homepage directly—Claude replying plainly that the
              rendered body never loaded without JavaScript.
            </p>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-5"]}
              figureNumber={8}
            />

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              The 4,450× Traffic &amp; Authority Gap
            </h3>
            <p>
              Comparing a growing developer tool against an established giant
              explains why copying a mega-brand&apos;s CSR architecture is risky
              for smaller domains:
            </p>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">Metric</th>
                    <th className="px-4 py-3 font-semibold">
                      <code>marimo.app</code> (Growing Tool)
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      <code>bandlab.com</code> (Established Giant)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Est. Monthly Visits (Ahrefs)
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums">
                      4.2K / month
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums">
                      18.7M / month
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Traffic Footprint Gap
                    </td>
                    <td className="px-4 py-3">Baseline</td>
                    <td className="px-4 py-3 font-semibold text-[#5271FF] dark:text-[#8198FF]">
                      4,450× larger
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Fallback Safety Net
                    </td>
                    <td className="px-4 py-3">
                      Minimal third-party coverage; relies on direct crawlability
                    </td>
                    <td className="px-4 py-3">
                      Stored search copies, Wikipedia, app stores &amp; press
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-6"]}
              figureNumber={9}
            />

            <p>
              If your site does not have millions of monthly visits and
              thousands of external mentions acting as a safety net, shipping
              clean server-rendered HTML on your public marketing pages is the
              cheapest, highest-leverage insurance you can build.
            </p>
          </section>

          {/* SECTION 7: SUNO VS UDIO & BOOMY */}
          <section id="suno-vs-udio" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Same-Niche Proof: Suno (SSR) vs. Udio &amp; Boomy (CSR)
            </h2>
            <p>
              To eliminate industry bias, we compared three direct competitors
              in the exact same AI music generation niche with very different
              rendering architecture.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Direct Competitor Comparison (AI Music Generation)
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">Domain</th>
                    <th className="px-4 py-3 font-semibold">Architecture</th>
                    <th className="px-4 py-3 font-semibold">Raw HTML</th>
                    <th className="px-4 py-3 font-semibold">Ctrl+F Match</th>
                    <th className="px-4 py-3 font-semibold">
                      Live ChatGPT &amp; Claude Result
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr className="bg-emerald-50/40 dark:bg-emerald-950/15">
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      <code>suno.com</code>
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">
                      SSR (25/25)
                    </td>
                    <td className="px-4 py-3 tabular-nums">459 words</td>
                    <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">
                      2/2 matches
                    </td>
                    <td className="px-4 py-3">
                      <strong className="text-slate-900 dark:text-white">
                        100% Direct Pass:
                      </strong>{" "}
                      ChatGPT extracted{" "}
                      <strong className="text-slate-900 dark:text-white">
                        263 lines &amp; all 16 homepage sections
                      </strong>{" "}
                      on first fetch; Claude read full body &amp; pricing
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      <code>udio.com</code>
                    </td>
                    <td className="px-4 py-3 font-semibold text-rose-700 dark:text-rose-400">
                      Empty CSR Shell
                    </td>
                    <td className="px-4 py-3 tabular-nums">6 words</td>
                    <td className="px-4 py-3">0/0 matches</td>
                    <td className="px-4 py-3">
                      Claude read only <code>&lt;title&gt;</code> &amp; meta
                      description; ChatGPT relied on separate SSR help &amp;
                      pricing pages
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      <code>boomy.com</code>
                    </td>
                    <td className="px-4 py-3 font-semibold text-rose-700 dark:text-rose-400">
                      Empty CSR Shell
                    </td>
                    <td className="px-4 py-3 tabular-nums">22 words</td>
                    <td className="px-4 py-3">0/0 matches</td>
                    <td className="px-4 py-3">
                      Direct homepage body unreadable; AI assistants fell back
                      to secondary &amp; third-party pages
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-7"]}
              figureNumber={10}
            />

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              What This Head-to-Head Proves
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Rich web apps can still ship clean SSR homepages:
                </strong>{" "}
                Suno is a complex, interactive AI music product, yet its public
                homepage delivers full server-rendered copy that AI crawlers
                extract in one pass.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  First-party accuracy beats fallback guesswork:
                </strong>{" "}
                When Suno updates pricing, model versions, or features, direct
                AI readers see the live change immediately instead of relying on
                older cached snippets.
              </li>
            </ul>
          </section>

          {/* SECTION 8: STRUCTURAL HTML, LLMS.TXT & SCHEMA */}
          <section id="structural-gaps" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Beyond CSR: The Structural HTML, /llms.txt &amp; Entity Schema
              Gaps
            </h2>
            <p>
              Serving server-rendered HTML is only half the technical story.
              Across all 1,129 public root homepages, the average overall AI
              Search Readiness score was{" "}
              <strong className="text-slate-900 dark:text-white">
                70.9 / 100
              </strong>{" "}
              (333 Grade A sites at 29.5%, vs. 240 Grade F sites at 21.3%):
            </p>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">
                      Technical Signal
                    </th>
                    <th className="px-4 py-3 font-semibold">Passing Domains</th>
                    <th className="px-4 py-3 font-semibold">Missing / Gap</th>
                    <th className="px-4 py-3 font-semibold">
                      Why It Matters for AI Search
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Clean HTML Structure (25/25)
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      482 (<strong>42.7%</strong>)
                    </td>
                    <td className="px-4 py-3 font-semibold text-amber-700 tabular-nums dark:text-amber-400">
                      524 (46.4%)
                    </td>
                    <td className="px-4 py-3">
                      Missing <code>&lt;h1&gt;</code>,{" "}
                      <code>&lt;main&gt;</code> landmarks, or canonicals force
                      parsers to guess primary topics and duplicate URLs
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Valid XML Sitemap
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      902 (<strong>79.9%</strong>)
                    </td>
                    <td className="px-4 py-3 tabular-nums">227 (20.1%)</td>
                    <td className="px-4 py-3">
                      Slows discovery of deep product, pricing, and
                      documentation URLs
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      <code>/llms.txt</code> Discovery File
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      512 (<strong>45.3%</strong>)
                    </td>
                    <td className="px-4 py-3 font-semibold text-amber-700 tabular-nums dark:text-amber-400">
                      617 (54.7%)
                    </td>
                    <td className="px-4 py-3">
                      Misses an explicit, curated Markdown index of key pages
                      for LLM agents
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Any Valid JSON-LD Schema
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      691 (<strong>61.2%</strong>)
                    </td>
                    <td className="px-4 py-3 tabular-nums">438 (38.8%)</td>
                    <td className="px-4 py-3">
                      Forces crawlers to infer brand, product, and publisher
                      metadata from unstructured copy
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Connected <code>@graph</code> Entity Schema
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      404 (<strong>35.8%</strong>)
                    </td>
                    <td className="px-4 py-3 font-semibold text-rose-700 tabular-nums dark:text-rose-400">
                      725 (64.2%)
                    </td>
                    <td className="px-4 py-3">
                      Disconnected schema blocks leave Organization, WebSite,
                      and author entities unlinked
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Three High-Leverage Fixes Most HTML-First Sites Still Miss
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Close the 46.4% structural HTML gap:
                </strong>{" "}
                Nearly half of the dataset renders readable HTML yet omits a
                single clear <code>&lt;h1&gt;</code>, wraps core copy in generic{" "}
                <code>&lt;div&gt;</code> soup without a <code>&lt;main&gt;</code>{" "}
                landmark, or drops a self-referencing canonical tag. Clean
                semantic markup makes content extraction unambiguous for both
                search engines and LLM chunkers.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Publish a clean <code>/llms.txt</code> file:
                </strong>{" "}
                Adoption has already reached 45.3% across live sites. You can
                generate one in seconds with our{" "}
                <Link
                  href="/tools/llms-txt-generator"
                  className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
                >
                  free /llms.txt Generator
                </Link>
                .
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Connect your JSON-LD with <code>@graph</code> and{" "}
                  <code>@id</code>:
                </strong>{" "}
                Linking Organization, WebSite, and page entities cleanly—using
                our{" "}
                <Link
                  href="/tools/schema-markup-generator"
                  className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
                >
                  Schema Markup Generator
                </Link>
                —gives crawlers an unambiguous entity graph.
              </li>
            </ul>
          </section>

          {/* SECTION 9: WHAT WE LEARNED */}
          <section id="action-checklist" className="scroll-mt-24 space-y-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              What We Learned: What To Do (and What To Avoid)
            </h2>

            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Three Core Lessons From 1,129 Live Audits
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  CSR is not an automatic death sentence—but it removes your
                  control:
                </strong>{" "}
                Mega-brands with millions of visits survive on stored copies and
                third-party coverage, while growing domains hit an immediate
                blank wall.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Allowing AI bots in <code>robots.txt</code> is not enough:
                </strong>{" "}
                98.1% keep the door open, yet 8.7% hand bots an empty shell and
                46.4% ship structural HTML gaps.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Technical readiness is Step 1, not the whole game:
                </strong>{" "}
                Clean HTML ensures AI systems can read what you publish; brand
                authority and helpful content earn the citations.
              </li>
            </ul>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              How to Check Website AI Readiness in 10 Seconds
            </h3>
            <ol className="list-decimal space-y-1.5 pl-6">
              <li>
                Open your public root homepage in Chrome or Edge and copy your
                main visible <code>&lt;h1&gt;</code> headline.
              </li>
              <li>
                Right-click →{" "}
                <strong className="text-slate-900 dark:text-white">
                  View Page Source
                </strong>{" "}
                and press <code>Ctrl+F</code> (<code>Cmd+F</code> on Mac) to
                search for that headline.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  0/0 matches?
                </strong>{" "}
                Your core copy relies on client-side JavaScript—pre-render or
                server-render your public marketing pages.
              </li>
            </ol>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                <h3 className="text-base font-bold text-emerald-900 dark:text-emerald-300">
                  Do This
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
                  <li>
                    Serve public acquisition pages (homepage, pricing, blog,
                    case studies, docs) via{" "}
                    <strong className="text-slate-900 dark:text-white">
                      SSR or static pre-rendering (SSG)
                    </strong>
                    .
                  </li>
                  <li>
                    Allow AI search citation bots in{" "}
                    <Link
                      href="/tools/robots-txt-generator"
                      className="font-semibold text-[#5271FF] underline underline-offset-2 dark:text-[#8198FF]"
                    >
                      robots.txt
                    </Link>{" "}
                    while managing training bots separately if needed.
                  </li>
                  <li>
                    Ship one clear <code>&lt;h1&gt;</code>, a{" "}
                    <code>&lt;main&gt;</code> landmark, a self-referencing
                    canonical, <code>/llms.txt</code>, and connected{" "}
                    <code>@graph</code> JSON-LD.
                  </li>
                  <li>
                    Pair clean technical extractability with original research
                    and authoritative content publishing.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 dark:border-rose-900/60 dark:bg-rose-950/20">
                <h3 className="text-base font-bold text-rose-900 dark:text-rose-300">
                  Avoid This
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
                  <li>
                    Do not assume CSR is safe for a growing domain just because
                    ChatGPT can summarize high-authority domains like Duolingo,
                    BandLab, or httpstatus.io.
                  </li>
                  <li>
                    Do not waste engineering effort converting private{" "}
                    <code>app.*</code> or authenticated dashboards to SSR—keep
                    CSR behind login and use SSR on public landing pages.
                  </li>
                  <li>
                    Do not treat technical readiness as a magic ranking switch;
                    it removes crawl friction rather than replacing authority
                    and content depth.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* SECTION 10: CONCLUSION & NEXT STEPS */}
          <section id="conclusion" className="scroll-mt-24 space-y-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Conclusion: Your Next Steps for AI Search Readiness
            </h2>
            <p>
              Auditing 1,129 live homepages and pairing the dataset with direct
              fetch tests leaves one clear takeaway:{" "}
              <strong className="text-slate-900 dark:text-white">
                AI search visibility is a two-part equation.
              </strong>{" "}
              Part one is{" "}
              <strong className="text-slate-900 dark:text-white">
                technical extractability
              </strong>{" "}
              so AI crawlers can read your live pages directly without hitting
              empty JavaScript shells or relying on stale third-party snippets.
              Part two is{" "}
              <strong className="text-slate-900 dark:text-white">
                consistent, authoritative content
              </strong>{" "}
              that gives search engines and LLMs a reason to cite you.
            </p>

            <h3 className="pt-1 text-xl font-bold text-slate-900 dark:text-white">
              Recommended 3-Step Next Action Plan
            </h3>
            <ol className="list-decimal space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Audit your baseline in under 60 seconds:
                </strong>{" "}
                Run your URL through our free{" "}
                <Link
                  href="/tools/ai-citation-readiness-checker"
                  className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
                >
                  AI Citation Readiness Checker
                </Link>{" "}
                or run the open-source CLI locally.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Fix raw HTML &amp; entity signals first:
                </strong>{" "}
                Ensure public marketing pages ship server-rendered copy, clean{" "}
                <code>&lt;h1&gt;</code> / <code>&lt;main&gt;</code> landmarks,{" "}
                <code>/llms.txt</code>, and connected <code>@graph</code>{" "}
                JSON-LD.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Scale citation-ready content consistently:
                </strong>{" "}
                Once your front door is unlocked, build topical authority inside{" "}
                <Link
                  href="/studio"
                  className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
                >
                  DoItWithAI Studio
                </Link>
                .
              </li>
            </ol>

            <p className="text-sm text-slate-600 dark:text-slate-400">
              Need plain-English definitions for terms used throughout this
              study—like SSR vs. CSR, query fan-out,{" "}
              <code>robots.txt</code> AI crawlers, <code>llms.txt</code>, or{" "}
              AEO vs. GEO? Bookmark our{" "}
              <Link
                href="/digital-marketing-ai-glossary#category-ai-search-aeo-geo"
                prefetch={false}
                className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
              >
                2027 Digital Marketing, SEO &amp; AI Glossary (369 Terms + Free PDF)
              </Link>
              .
            </p>

            {/* Conclusion Brand Blue CTA Card */}
            <div className="rounded-2xl border border-[#5271FF]/30 bg-gradient-to-br from-[#5271FF]/10 via-white to-slate-50 p-6 sm:p-8 dark:border-[#5271FF]/40 dark:from-[#5271FF]/15 dark:via-[#111827] dark:to-[#0F1523]">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Ready to See What AI Search Crawlers Actually Read on Your Site?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                Audit your homepage free in seconds—or inspect the open-source
                1,129-site benchmark CLI on GitHub—then scale citation-ready,
                entity-structured content inside{" "}
                <strong className="text-slate-900 dark:text-white">
                  DoItWithAI Studio
                </strong>
                .
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href="/tools/ai-citation-readiness-checker"
                  className="inline-flex items-center justify-center rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 ease-out hover:bg-[#415CE0]"
                >
                  Run Free Readiness Check
                </Link>
                <a
                  href={study.githubRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-200 ease-out hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0F1523] dark:text-white dark:hover:bg-slate-800"
                >
                  View GitHub CLI &amp; Dataset ↗
                </a>
                <Link
                  href="/studio"
                  className="inline-flex items-center justify-center rounded-xl border border-[#5271FF]/40 bg-white px-5 py-2.5 text-sm font-semibold text-[#5271FF] transition-colors duration-200 ease-out hover:bg-[#5271FF]/5 dark:bg-[#0F1523] dark:text-[#8198FF] dark:hover:bg-[#5271FF]/10"
                >
                  Open DoItWithAI Studio →
                </Link>
              </div>
            </div>
          </section>

          {/* SECTION 11: COLLAPSIBLE FAQ */}
          <section id="faq" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Frequently Asked Questions
            </h2>
            <CaseStudyFaq items={FAQ_ITEMS} />
          </section>
        </article>
      </div>
    </main>
  );
}
