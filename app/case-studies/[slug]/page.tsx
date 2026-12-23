import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CASE_STUDIES,
  getCaseStudyBySlug,
} from "@/lib/case-studies/registry";
import { CaseStudyFigure } from "@/components/case-studies/CaseStudyFigure";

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
  return {
    title: `${study.metaTitle} | Do It With AI`,
    description: study.metaDescription,
    alternates: { canonical },
    openGraph: {
      title: study.metaTitle,
      description: study.metaDescription,
      url: canonical,
      type: "article",
      publishedTime: study.publishedAt,
      modifiedTime: study.updatedAt,
      authors: [study.author.name],
    },
  };
}

const TOC_ITEMS = [
  { id: "introduction", label: "1. Introduction & Key Numbers" },
  { id: "methodology", label: "2. Methodology & Data Cleanup" },
  { id: "robots-vs-js", label: "3. robots.txt vs. JavaScript" },
  { id: "industry-breakdown", label: "4. 53-Industry Breakdown" },
  { id: "borrowed-crutches", label: "5. Why Big Brands Survive CSR" },
  { id: "zero-safety-net", label: "6. Zero Safety Net for Indie Sites" },
  { id: "suno-vs-udio", label: "7. Suno (SSR) vs. Udio & Boomy" },
  { id: "structural-gaps", label: "8. The 46.4% Structural HTML Gap" },
  { id: "action-checklist", label: "9. What To Do (and Avoid)" },
  { id: "faq", label: "10. Frequently Asked Questions" },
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
    a: "Direct no-JavaScript fetchers struggle with pure CSR shells. In our live tests, Claude failed to read the body content of Duolingo, Udio, and Scratch, and ChatGPT failed outright on Scratch and calculatus-world.lovable.app—retrieving only the page title.",
  },
  {
    q: "If BandLab and Duolingo use CSR, why does ChatGPT still know what is on their homepage?",
    a: "High-authority brands with millions of monthly visits benefit from stored search-index copies, separate server-rendered help docs, and widespread third-party web coverage. Smaller, growing websites lack those fallback crutches, so an empty CSR shell leaves their core copy unreadable on direct fetch.",
  },
  {
    q: "Does fixing CSR and technical AI readiness guarantee ChatGPT or Claude citations?",
    a: "No. Technical AI search readiness is Step 1—it ensures crawlers can reliably access and parse your content. Earning citations consistently still depends on brand authority, content depth, topical coverage, and ongoing publishing.",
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `https://doitwithai.tools/case-studies/${study.slug}#article`,
        headline: study.h1,
        description: study.metaDescription,
        datePublished: study.publishedAt,
        dateModified: study.updatedAt,
        author: {
          "@type": "Person",
          name: study.author.name,
          url: `https://doitwithai.tools${study.author.url}`,
        },
        publisher: {
          "@type": "Organization",
          name: "Do It With AI",
          url: "https://doitwithai.tools/",
        },
        mainEntityOfPage: `https://doitwithai.tools/case-studies/${study.slug}`,
      },
      {
        "@type": "FAQPage",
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
            item: `https://doitwithai.tools/case-studies/${study.slug}`,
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
              className="transition-colors hover:text-[#5271FF] dark:hover:text-[#8198FF]"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/case-studies"
              className="transition-colors hover:text-[#5271FF] dark:hover:text-[#8198FF]"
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
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Authored by{" "}
              <Link
                href={study.author.url}
                className="font-semibold text-slate-900 hover:text-[#5271FF] dark:text-white dark:hover:text-[#8198FF]"
              >
                {study.author.name}
              </Link>{" "}
              ({study.author.role})
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={study.githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Inspect Open-Source CLI &amp; Dataset ↗
              </a>
              <Link
                href="/tools/ai-citation-readiness-checker"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#415CE0]"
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

      {/* Main Content + Sticky Desktop TOC (Wide 940px Reading & Visual Column) */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#111827]">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              In This Study
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {TOC_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="block rounded-lg px-2 py-1 text-slate-600 transition-colors hover:bg-white hover:text-[#5271FF] dark:text-slate-300 dark:hover:bg-[#0F1523] dark:hover:text-[#8198FF]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <Link
                href="/tools/ai-citation-readiness-checker"
                className="block w-full rounded-xl bg-[#5271FF] px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-[#415CE0]"
              >
                Audit Your Site Free →
              </Link>
            </div>
          </div>
        </aside>

        <article className="w-full max-w-[940px] space-y-14 text-base leading-relaxed text-slate-700 dark:text-slate-300">
          {/* SECTION 1: FINALIZED INTRODUCTION */}
          <section id="introduction" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              1. Introduction: What 1,129 Live Websites Actually Revealed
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

            <div className="rounded-2xl border-l-4 border-[#5271FF] bg-slate-50 p-5 dark:bg-[#111827]">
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

          {/* SECTION 2: FINALIZED DEEP METHODOLOGY & DATA CLEANUP */}
          <section id="methodology" className="scroll-mt-24 space-y-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              2. How We Audited 1,129 Homepages (And Fixed Our Own Mistakes First)
            </h2>

            <p>
              Before you trust any benchmark on the internet, you should ask a
              simple question: <em>how easy would it be to fake these numbers by accident?</em>{" "}
              In technical SEO research, the answer is <em>very easy</em>. Run a
              basic crawler across a thousand domains and you will collect dozens
              of Cloudflare bot-challenge pages, <code>403 Forbidden</code>{" "}
              screens, rate-limit errors, and authenticated login portals—every
              single one of which returns near-zero visible text. If you lump
              those into your &ldquo;broken JavaScript&rdquo; bucket, you walk
              away with a dramatic headline and a misleading study.
            </p>

            <p>
              This research did not start as a case study at all. It started
              because we were building{" "}
              <a
                href={study.githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
              >
                ai-search-readiness-kit
              </a>
              —an open-source, zero-dependency CLI tool that lets any developer
              or SEO test how an AI search crawler actually reads their site. To
              make sure our scoring rubric held up against the real web, we
              stress-tested it across dozens of industries, and the patterns we
              found were too clear to leave buried in a terminal log.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              The 4-Pillar, 100-Point Technical Rubric
            </h3>
            <p>
              Every domain in our dataset was evaluated on the same four
              technical pillars (25 points each), mirroring what happens when an
              AI citation crawler fetches a public URL without spinning up a
              full headless browser:
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs font-bold uppercase tracking-wider text-[#5271FF] dark:text-[#8198FF]">
                  Pillar 1 • 25 Points
                </div>
                <h4 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  robots.txt AI Bot Access
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Separates <strong>5 AI citation/search bots</strong> (
                  <code>OAI-SearchBot</code>, <code>ChatGPT-User</code>,{" "}
                  <code>Claude-SearchBot</code>, <code>Claude-User</code>,{" "}
                  <code>PerplexityBot</code>) from model-training crawlers (
                  <code>GPTBot</code>, <code>ClaudeBot</code>,{" "}
                  <code>Google-Extended</code>) so sites blocking training are
                  never falsely flagged as blocking search.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs font-bold uppercase tracking-wider text-[#5271FF] dark:text-[#8198FF]">
                  Pillar 2 • 25 Points
                </div>
                <h4 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  No-JS HTML Extractability
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Inspects the raw initial HTML payload before any JavaScript
                  runs—counting visible body words, checking for a clear{" "}
                  <code>&lt;h1&gt;</code> and heading hierarchy, verifying{" "}
                  <code>&lt;main&gt;</code> landmarks, and checking canonical
                  tags.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs font-bold uppercase tracking-wider text-[#5271FF] dark:text-[#8198FF]">
                  Pillar 3 • 25 Points
                </div>
                <h4 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  /llms.txt &amp; Sitemap Discovery
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Verifies whether the domain publishes a valid, reachable{" "}
                  <code>/llms.txt</code> index file and a clean XML sitemap so
                  crawlers can locate high-value documentation and product pages
                  reliably.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="text-xs font-bold uppercase tracking-wider text-[#5271FF] dark:text-[#8198FF]">
                  Pillar 4 • 25 Points
                </div>
                <h4 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  Linked JSON-LD Entity Schema
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Parses embedded <code>application/ld+json</code> blocks and
                  checks whether the site connects its{" "}
                  <code>Organization</code>, <code>WebSite</code>, and page
                  entities using <code>@graph</code> and <code>@id</code>{" "}
                  references instead of disconnected snippets.
                </p>
              </div>
            </div>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Three Data-Hygiene Rules That Kept the Benchmark Honest
            </h3>
            <p>
              Automated crawls only tell the truth when you guard against false
              positives. Before we locked our dataset, we enforced two strict
              collection filters—and then caught a major mistake of our own
              during manual spot-checking:
            </p>

            <ul className="list-disc space-y-3 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  100% Live HTTP 200 Purity:
                </strong>{" "}
                Any domain that returned a <code>403</code>, <code>429</code>,{" "}
                <code>503</code>, timeout, or WAF JavaScript challenge screen
                was automatically dropped and replaced. Every single URL in the
                published benchmark returned a verified <code>HTTP 200</code>{" "}
                payload.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Accurate <code>&lt;noscript&gt;</code> Parsing:
                </strong>{" "}
                Early runs revealed two opposite traps inside{" "}
                <code>&lt;noscript&gt;</code> tags. Empty client-side shells
                frequently stuff boilerplate warnings (&ldquo;You need to enable
                JavaScript to run this app&rdquo;) inside{" "}
                <code>&lt;noscript&gt;</code>, while some legitimate
                server-rendered sites place real fallback content there. We
                patched the parser to strip short JS-required warnings while
                preserving real fallback markup so SSR pages were never falsely
                penalized.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Catching Our Own Mistake (The 1,300 → 1,129 Root-Homepage Cleanup):
                </strong>{" "}
                Our initial 20-batch sweep covered{" "}
                <strong className="text-slate-900 dark:text-white">
                  1,300 URLs
                </strong>{" "}
                and reported a startling{" "}
                <strong className="text-slate-900 dark:text-white">
                  16.5% CSR rate (215 sites)
                </strong>
                . It would have been easy to publish that bigger headline and
                move on. Instead, we began opening flagged domains manually in
                Chrome&apos;s <code>view-source:</code> and testing them live in
                ChatGPT and Claude.
              </li>
            </ul>

            <p>
              That manual verification immediately exposed a flaw in our own
              seed list:{" "}
              <strong className="text-slate-900 dark:text-white">
                171 of the 1,300 URLs were not public marketing homepages at all.
              </strong>{" "}
              They were authenticated product subdomains (<code>app.*</code>,{" "}
              <code>studio.*</code>, <code>dashboard.*</code>,{" "}
              <code>console.*</code>) and <code>/login</code> redirects. Take
              Amplitude as a textbook example: its public marketing homepage (
              <code>https://amplitude.com/</code>) is clean, fast,
              server-rendered HTML—scoring a perfect{" "}
              <strong className="text-slate-900 dark:text-white">
                25/25 on extractability (98/100 overall)
              </strong>{" "}
              with{" "}
              <strong className="text-slate-900 dark:text-white">
                1,037 raw HTML words
              </strong>
              , one clear <code>&lt;h1&gt;</code>, eight <code>&lt;h2&gt;</code>{" "}
              headings, and a valid <code>/llms.txt</code>. Meanwhile,{" "}
              <code>app.amplitude.com</code> redirected straight to{" "}
              <code>/login</code> with{" "}
              <strong className="text-slate-900 dark:text-white">
                1 raw word
              </strong>{" "}
              and <code>Disallow: /</code> in <code>robots.txt</code>. Counting
              a private login gate as a &ldquo;broken CSR homepage&rdquo; makes
              no sense—an authenticated web app is <em>supposed</em> to live
              behind client-side rendering and authentication.
            </p>

            <p>
              We also caught a quieter edge case at the opposite end of the
              spectrum: ultra-minimalist static HTML websites like{" "}
              <code>paulgraham.com</code>, which intentionally ship tiny,
              plain-HTML root pages with zero JavaScript frameworks, were
              falling into the low-word-count bucket. We created a dedicated{" "}
              <strong className="text-slate-900 dark:text-white">
                Minimalist HTML
              </strong>{" "}
              classification (25 sites, 2.2%) so plain static pages are never
              confused with empty JavaScript shells.
            </p>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-[#111827]">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Why We Chose 8.7% Over 16.5%
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Stripping all 171 app/login routes and reclassifying minimalist
                static HTML cut our headline CSR figure nearly in half—from{" "}
                <span className="line-through opacity-75">16.5% (215/1,300)</span>{" "}
                down to an honest, apples-to-apples{" "}
                <strong className="text-slate-900 dark:text-white">
                  8.7% (98 of 1,129 public root homepages across 53 industries)
                </strong>
                . The smaller number is less sensational, and infinitely more
                useful: every single one of those 98 shells is a real public
                root domain whose source you can verify yourself in ten seconds.
                (We kept the unfiltered 1,300-URL backup right alongside the
                cleaned dataset in our GitHub repo for full reproducibility.)
              </p>
            </div>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-2"]}
              figureNumber={2}
            />
          </section>

          {/* SECTION 3: ROBOTS VS JAVASCRIPT */}
          <section id="robots-vs-js" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              3. The robots.txt vs. JavaScript Paradox
            </h2>
            <p>
              Site owners spend hours debating whether to block AI bots in{" "}
              <code>robots.txt</code>, yet our data shows almost nobody blocks
              AI search citation crawlers intentionally:
            </p>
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
                      Block 1+ AI citation bot intentionally
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">22</td>
                    <td className="px-4 py-3 text-right tabular-nums">1.9%</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">
                      Block 1+ AI training bot (GPTBot / ClaudeBot / etc.)
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">71</td>
                    <td className="px-4 py-3 text-right tabular-nums">6.3%</td>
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
              In other words, most teams invite AI search crawlers in through{" "}
              <code>robots.txt</code>—and then unintentionally hand them an
              empty <code>&lt;div id=&quot;root&quot;&gt;&lt;/div&gt;</code>{" "}
              shell.
            </p>
          </section>

          {/* SECTION 4: 53-INDUSTRY BREAKDOWN */}
          <section id="industry-breakdown" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              4. Where Empty CSR Shells Concentrate Across 53 Industries
            </h2>
            <p>
              Empty CSR shells are not spread evenly across the web. Mature B2B
              SaaS, e-commerce, and SEO agencies have overwhelmingly adopted
              server-side rendering or static generation. Client-side shells
              cluster heavily in developer portfolios, free browser tools,
              vibe-coded launches, and interactive media web apps:
            </p>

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

            <p>
              Even inside the 98 root-domain CSR shells, three distinct
              archetypes emerged: <strong className="text-slate-900 dark:text-white">27 established brand &amp; product marketing homepages</strong>{" "}
              (such as BandLab, Duolingo, Scratch, Udio, Boomy, Roam Research,
              and Century 21),{" "}
              <strong className="text-slate-900 dark:text-white">
                22 indie portfolios &amp; newly launched MVPs
              </strong>
              , and{" "}
              <strong className="text-slate-900 dark:text-white">
                49 direct interactive canvas, map, or tool roots
              </strong>{" "}
              that open straight into a live workspace.
            </p>
          </section>

          {/* SECTION 5: BORROWED CRUTCHES */}
          <section id="borrowed-crutches" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              5. Why High-Authority Brands Survive CSR (The &ldquo;Borrowed Crutches&rdquo; Effect)
            </h2>
            <p>
              When we tested established CSR homepages live inside ChatGPT and
              Claude, we saw a pattern that explains why so many developers and
              marketers argue past each other:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Duolingo (1 raw HTML word):
                </strong>{" "}
                Searching <code>view-source</code> for its own hero headline
                (&ldquo;The most fun way to learn&rdquo;) returned{" "}
                <strong className="text-slate-900 dark:text-white">
                  0/0 matches
                </strong>
                . Claude&apos;s direct reader confirmed the gap verbatim:{" "}
                <em>
                  &ldquo;Only partly. I could open the page, but I got just its
                  title and hidden description data. The visible content
                  didn&apos;t come through, probably because the page loads it
                  with scripts.&rdquo;
                </em>{" "}
                ChatGPT still reconstructed Duolingo&apos;s features by leaning
                on its wider search index and product ecosystem pages.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  BandLab (1 raw HTML word, ~18.7M monthly visits):
                </strong>{" "}
                BandLab&apos;s raw HTML is a ~25-line empty shell, yet both
                ChatGPT and Claude returned accurate homepage summaries. Look
                closely at Claude&apos;s citation line and the mystery vanishes:{" "}
                <code>
                  Source: BandLab homepage (stored copy retrieved December 23,
                  2026)
                </code>
                . Massive search volume and domain authority earn pre-rendered,
                cached copies in search indexes.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Udio (6 raw words) &amp; Boomy (22 raw words):
                </strong>{" "}
                Claude could only read Udio&apos;s title and description;
                ChatGPT answered about both by searching their separate
                server-rendered documentation, pricing, and announcement pages.
              </li>
            </ul>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-3"]}
              figureNumber={3}
            />
            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-4"]}
              figureNumber={4}
            />
          </section>

          {/* SECTION 6: ZERO SAFETY NET */}
          <section id="zero-safety-net" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              6. Why Growing &amp; Indie Sites Have Zero Safety Net
            </h2>
            <p>
              High-authority brands can survive a client-side homepage because
              they have three borrowed crutches: cached search-engine renders,
              separate SSR documentation sites, and thousands of third-party
              mentions. Growing SaaS products, portfolios, and newly launched
              MVPs have none of those.
            </p>
            <p>
              When we tested{" "}
              <strong className="text-slate-900 dark:text-white">
                calculatus-world.lovable.app
              </strong>{" "}
              (11 raw words, empty CSR shell) directly in ChatGPT, ChatGPT
              stopped dead in its tracks:{" "}
              <em>
                &ldquo;I accessed the URL and retrieved its page title, but I
                have not read the complete webpage... I don&apos;t want to
                pretend that I have read content I couldn&apos;t actually
                retrieve.&rdquo;
              </em>{" "}
              And on{" "}
              <strong className="text-slate-900 dark:text-white">
                scratch.mit.edu
              </strong>{" "}
              (4 raw words), both ChatGPT and Claude failed directly on the
              JavaScript-disabled shell.
            </p>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-5"]}
              figureNumber={5}
            />
            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-6"]}
              figureNumber={6}
            />
          </section>

          {/* SECTION 7: SUNO VS UDIO/BOOMY */}
          <section id="suno-vs-udio" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              7. Same-Niche Proof: Suno (SSR) vs. Udio &amp; Boomy (CSR)
            </h2>
            <p>
              To remove industry bias, we compared three competitors in the
              exact same AI music space.{" "}
              <strong className="text-slate-900 dark:text-white">
                suno.com
              </strong>{" "}
              serves full server-rendered HTML (25/25 extractability, 459 raw
              words, 2/2 Ctrl+F matches for its section headings). On the very
              first fetch—with zero search fallback—ChatGPT extracted{" "}
              <strong className="text-slate-900 dark:text-white">
                263 lines and all 16 homepage sections
              </strong>
              , and Claude read the complete copy closely enough to spot a
              version mismatch inside the FAQ.
            </p>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-7"]}
              figureNumber={7}
            />
          </section>

          {/* SECTION 8: STRUCTURAL HTML, LLMS.TXT & SCHEMA */}
          <section id="structural-gaps" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              8. Beyond CSR: The 46.4% Structural HTML, /llms.txt &amp; Schema Gaps
            </h2>
            <p>
              Serving server-rendered HTML is only half the technical story.
              Across all 1,129 public root homepages, the average overall AI
              Search Readiness score was{" "}
              <strong className="text-slate-900 dark:text-white">
                70.9 / 100
              </strong>{" "}
              (with 240 sites—21.3%—scoring an F):
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  46.4% (524 sites)
                </strong>{" "}
                render HTML-first copy but still miss clean{" "}
                <code>&lt;h1&gt;</code> hierarchy,{" "}
                <code>&lt;main&gt;</code> landmarks, or explicit canonicals.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  54.7% (617 sites)
                </strong>{" "}
                still do not publish an <code>/llms.txt</code> discovery file
                (while 45.3% already have). You can generate a clean one in
                seconds with our{" "}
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
                  64.2% (725 sites)
                </strong>{" "}
                lack connected <code>@graph</code> / <code>@id</code> JSON-LD
                entity schema (61.2% include JSON-LD, but only 35.8% connect
                Organization, WebSite, and page entities cleanly). Build a
                validated graph with our{" "}
                <Link
                  href="/tools/schema-markup-generator"
                  className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
                >
                  Schema Markup Generator
                </Link>
                .
              </li>
            </ul>
          </section>

          {/* SECTION 9: DO / DON'T CHECKLIST & STUDIO BRIDGE */}
          <section id="action-checklist" className="scroll-mt-24 space-y-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              9. What You Should Do (and What You Shouldn&apos;t Do)
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                <h3 className="text-base font-bold text-emerald-900 dark:text-emerald-300">
                  Do This
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
                  <li>
                    Run the 10-second <code>view-source:</code> Ctrl+F test for
                    your main <code>&lt;h1&gt;</code> headline.
                  </li>
                  <li>
                    Keep public marketing, pricing, and blog pages server-rendered
                    or statically pre-rendered (SSR/SSG).
                  </li>
                  <li>
                    Allow AI search citation bots in{" "}
                    <Link
                      href="/tools/robots-txt-generator"
                      className="font-semibold text-[#5271FF] underline underline-offset-2 dark:text-[#8198FF]"
                    >
                      robots.txt
                    </Link>{" "}
                    and verify one clear <code>&lt;h1&gt;</code>,{" "}
                    <code>&lt;main&gt;</code>, and canonical tag.
                  </li>
                  <li>
                    Pair technical readability with consistent, deeply
                    researched content publishing.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 dark:border-rose-900/60 dark:bg-rose-950/20">
                <h3 className="text-base font-bold text-rose-900 dark:text-rose-300">
                  Avoid This
                </h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
                  <li>
                    Don&apos;t assume your site is fine just because ChatGPT can
                    summarize Duolingo or BandLab.
                  </li>
                  <li>
                    Don&apos;t rewrite your authenticated{" "}
                    <code>app.*</code> dashboard to SSR—keep CSR behind login
                    and use SSR on public landing pages.
                  </li>
                  <li>
                    Don&apos;t treat technical readiness as a magic ranking
                    switch; it removes crawl friction rather than replacing
                    authority and content quality.
                  </li>
                </ul>
              </div>
            </div>

            {/* Natural Conclusion CTA -> Free Tools & DoItWithAI Studio */}
            <div className="rounded-2xl border border-[#5271FF]/30 bg-gradient-to-br from-[#5271FF]/10 via-white to-slate-50 p-6 sm:p-8 dark:border-[#5271FF]/40 dark:from-[#5271FF]/15 dark:via-[#111827] dark:to-[#0F1523]">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Technical Readability Opens the Door—Consistent Content Earns the Citations
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                Start by checking your homepage with our free{" "}
                <strong className="text-slate-900 dark:text-white">
                  AI Citation Readiness Checker
                </strong>{" "}
                or running the open-source CLI locally. Once your technical
                foundation is clean, move into{" "}
                <strong className="text-slate-900 dark:text-white">
                  DoItWithAI Studio
                </strong>{" "}
                to research topics, structure entity-rich articles, and publish
                authoritative content that earns organic traffic and AI
                citations over time.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href="/tools/ai-citation-readiness-checker"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0F1523] dark:text-white dark:hover:bg-slate-800"
                >
                  Run Free Readiness Check
                </Link>
                <Link
                  href="/studio"
                  className="inline-flex items-center justify-center rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#415CE0]"
                >
                  Open DoItWithAI Studio →
                </Link>
              </div>
            </div>
          </section>

          {/* SECTION 10: FAQ */}
          <section id="faq" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              10. Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#111827]"
                >
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {item.q}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}
