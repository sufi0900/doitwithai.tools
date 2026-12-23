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
  },
  {
    category: "Free Online Tools & Niche Web Apps",
    sites: 20,
    cleanPct: "25%",
    csrPct: "35%",
    avgWords: "310",
  },
  {
    category: "Vibe-Coded & Newly Launched MVPs",
    sites: 24,
    cleanPct: "50%",
    csrPct: "29%",
    avgWords: "548",
  },
  {
    category: "Design, Media & Creative Web Editors",
    sites: 24,
    cleanPct: "42%",
    csrPct: "29%",
    avgWords: "1,210",
  },
  {
    category: "Browser Audio DAWs & Podcast Web Apps",
    sites: 20,
    cleanPct: "25%",
    csrPct: "25%",
    avgWords: "452",
  },
  {
    category: "Data Engineering, ETL & BI SaaS",
    sites: 25,
    cleanPct: "76%",
    csrPct: "0%",
    avgWords: "1,395",
  },
  {
    category: "Indie SaaS & Micro-Startups",
    sites: 20,
    cleanPct: "70%",
    csrPct: "0%",
    avgWords: "1,935",
  },
  {
    category: "Boutique SEO & Digital Agencies",
    sites: 20,
    cleanPct: "60%",
    csrPct: "0%",
    avgWords: "2,268",
  },
  {
    category: "Indie E-Commerce & D2C Brands",
    sites: 25,
    cleanPct: "40%",
    csrPct: "0%",
    avgWords: "2,021",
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
    a: "Not if you configure them separately. AI training bots (GPTBot, ClaudeBot, Google-Extended) are distinct from AI search and citation bots (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot). In our study, 6.3% of sites block training bots while 98.1% keep citation bots open.",
  },
  {
    q: "Does fixing CSR, /llms.txt, and JSON-LD schema guarantee AI citations?",
    a: "No. Technical AI search readiness is Step 1—it ensures crawlers can reliably access, parse, and attribute your live content. Earning citations consistently still depends on domain authority, content depth, topical coverage, and ongoing publishing.",
  },
  {
    q: "How can I check website AI readiness in 10 seconds?",
    a: "Open your public root homepage, copy your main H1 headline, right-click to open View Page Source, and press Ctrl+F (Cmd+F on Mac). If it returns 0/0 matches, your visible copy depends on client-side JavaScript. To inspect all four technical pillars at once, run our free AI Citation Readiness Checker or our open-source CLI.",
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

      {/* Main Content + Sticky Desktop TOC */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-[#111827]">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              In This Study
            </p>
            <ul className="mt-3 space-y-1.5 text-sm">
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
          {/* SECTION 1: INTRODUCTION */}
          <section id="introduction" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              1. Introduction: What 1,129 Live Websites Actually Revealed
            </h2>
            <p>
              Most advice about AI search and JavaScript swings to one of two
              extremes. Either you hear that client-side rendered (CSR) websites
              are completely invisible to ChatGPT and Claude, or someone pastes
              a high-authority JavaScript-heavy domain into ChatGPT, watches it
              return an accurate summary, and concludes that rendering no longer
              matters.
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
              high-authority domains with millions of monthly visits and massive
              search footprints—such as BandLab and Duolingo—often still appear
              in AI answers because AI systems fall back to stored search-index
              copies, separate server-rendered help docs, and third-party web
              mentions. Smaller, growing SaaS products, portfolios, and newly
              launched web apps do not have those safety nets. When an AI reader
              hits their empty JavaScript shell, it stops at the{" "}
              <code>&lt;title&gt;</code> tag and refuses to guess.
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

          {/* SECTION 2: CSR VS SSR, METHODOLOGY & LIVE WALKTHROUGH */}
          <section id="methodology" className="scroll-mt-24 space-y-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              2. How We Measured Website AI Readiness Across 1,129 Sites
            </h2>
            <p>
              Every domain in this website AI readiness audit was evaluated with
              our open-source CLI (
              <a
                href={study.githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
              >
                ai-search-readiness-kit
              </a>
              ) using a standardized{" "}
              <strong className="text-slate-900 dark:text-white">
                100-point technical rubric
              </strong>{" "}
              across four equally weighted pillars, then validated through live
              manual fetch tests in ChatGPT and Claude.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              First, What Are CSR and SSR? (And Why AI Crawlers Care)
            </h3>
            <p>
              Before looking at the benchmark numbers, it helps to understand
              the two main ways websites deliver content to a visitor—because
              human browsers and AI crawlers do not read them the same way.
              Think of a webpage like a restaurant meal:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  SSR (Server-Side Rendering) — Served Ready to Eat:
                </strong>{" "}
                When you visit an SSR website, the server prepares the complete
                HTML page (headlines, copy, links, pricing) and sends it
                ready-made. Both your browser and an AI crawler can read the
                entire page immediately on the first request.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  CSR (Client-Side Rendering) — DIY Ingredient Kit:
                </strong>{" "}
                When you visit a CSR website, the server sends an almost empty
                HTML shell (often just a <code>&lt;title&gt;</code> tag and a
                blank <code>&lt;div id=&quot;root&quot;&gt;&lt;/div&gt;</code>)
                along with JavaScript files. Your browser has to download and
                run that JavaScript to assemble the visible page.
              </li>
            </ul>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">Dimension</th>
                    <th className="px-4 py-3 font-semibold">
                      Server-Side Rendering (SSR / Static HTML)
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      Client-Side Rendering (CSR)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      What the server sends first
                    </td>
                    <td className="px-4 py-3">
                      Complete, readable HTML with all visible copy
                    </td>
                    <td className="px-4 py-3">
                      Mostly empty HTML shell + JavaScript bundle
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      What a human sees in Chrome
                    </td>
                    <td className="px-4 py-3">Full webpage immediately</td>
                    <td className="px-4 py-3">
                      Full webpage (after Chrome runs JavaScript)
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
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Best suited for
                    </td>
                    <td className="px-4 py-3">
                      Public homepages, blogs, pricing, docs, landing pages
                    </td>
                    <td className="px-4 py-3">
                      Private dashboards, logged-in web apps, interactive
                      editors
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p>
              That gap is why a website can look completely normal to you in
              Chrome while returning{" "}
              <strong className="text-slate-900 dark:text-white">
                zero readable lines
              </strong>{" "}
              to an AI page reader that does not execute JavaScript.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              The 4-Pillar Scoring Framework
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
                      bots (<code>GPTBot</code>, <code>ClaudeBot</code>,{" "}
                      <code>Google-Extended</code>).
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
                      raw HTML before JavaScript runs.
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
                      relationships linking the brand, site, and page.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Dataset Scope &amp; Inclusion Standards
            </h3>
            <p>
              To keep the benchmark apples-to-apples across all 53 industries,
              every URL in the final{" "}
              <strong className="text-slate-900 dark:text-white">
                1,129-site dataset
              </strong>{" "}
              passed four strict criteria:
            </p>
            <ul className="list-disc space-y-2 pl-6">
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
                  Verified <code>HTTP 200</code> responses only:
                </strong>{" "}
                Any domain returning <code>403</code>, <code>429</code>,{" "}
                <code>503</code>, timeouts, or bot-challenge screens was
                excluded rather than miscounted as a JavaScript failure.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Accurate <code>&lt;noscript&gt;</code> handling:
                </strong>{" "}
                Short &ldquo;please enable JavaScript&rdquo; notices are
                stripped, while genuine server-rendered fallback HTML is
                preserved.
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
              distinction means for established vs. growing sites in Sections 5,
              6, and 9.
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
              3. The robots.txt vs. JavaScript Paradox
            </h2>
            <p>
              Much of the conversation around AI search focuses on{" "}
              <code>robots.txt</code>—whether site owners are locking AI
              crawlers out to protect their content. Across 1,129 public
              homepages, the real data points in the opposite direction.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Most of the Web Welcomes AI Search Crawlers
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  98.1% (1,107 sites)
                </strong>{" "}
                allow all five major AI citation and search bots in{" "}
                <code>robots.txt</code>.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  91.3% (1,031 sites)
                </strong>{" "}
                serve HTML-first homepages that crawlers can parse without
                executing JavaScript.
              </li>
              <li>
                Only{" "}
                <strong className="text-slate-900 dark:text-white">
                  1.9% (22 sites)
                </strong>{" "}
                intentionally block one or more AI citation bots—and just{" "}
                <strong className="text-slate-900 dark:text-white">
                  0.3% (3 sites)
                </strong>{" "}
                block all five.
              </li>
            </ul>
            <p>
              In short, the vast majority of modern websites already follow the
              right baseline practices for crawler access.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Search Bots vs. Training Bots: A Distinction Most Teams Miss
            </h3>
            <p>
              One reason <code>robots.txt</code> discussions get muddy is that
              many teams treat all AI bots as identical. They are not:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  AI Citation &amp; Search Bots
                </strong>{" "}
                (<code>OAI-SearchBot</code>, <code>ChatGPT-User</code>,{" "}
                <code>Claude-SearchBot</code>, <code>Claude-User</code>,{" "}
                <code>PerplexityBot</code>) fetch pages to answer live user
                queries and link back to sources.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  AI Training Bots
                </strong>{" "}
                (<code>GPTBot</code>, <code>ClaudeBot</code>,{" "}
                <code>Google-Extended</code>) collect web data for future model
                training.
              </li>
            </ul>
            <p>
              In our dataset,{" "}
              <strong className="text-slate-900 dark:text-white">
                6.3% (71 sites)
              </strong>{" "}
              block at least one AI training bot—more than{" "}
              <strong className="text-slate-900 dark:text-white">3×</strong> the
              number that block AI search citation bots (1.9%). Publishers are
              increasingly comfortable drawing a clean line: opting out of model
              training while staying visible in AI search answers.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Where the Real Bottleneck Actually Lives
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">
                      Access / Readability Signal
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Sites (n = 1,129)
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Share
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Allow all 5 AI citation bots (<code>robots.txt</code>)
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">1,107</td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                      98.1%
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      HTML-first homepages (no-JS readable)
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">1,031</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#5271FF] tabular-nums dark:text-[#8198FF]">
                      91.3%
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">
                      Block 1+ AI training bot (<code>robots.txt</code>)
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">71</td>
                    <td className="px-4 py-3 text-right tabular-nums">6.3%</td>
                  </tr>
                  <tr className="bg-rose-50/50 dark:bg-rose-950/20">
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      Empty CSR shell (accidental JS block)
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      98
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-rose-700 tabular-nums dark:text-rose-400">
                      8.7%
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">
                      Block 1+ AI citation bot (<code>robots.txt</code>)
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">22</td>
                    <td className="px-4 py-3 text-right tabular-nums">1.9%</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">Block all 5 AI citation bots</td>
                    <td className="px-4 py-3 text-right tabular-nums">3</td>
                    <td className="px-4 py-3 text-right tabular-nums">0.3%</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              That contrast is the paradox at the heart of this study:{" "}
              <strong className="text-slate-900 dark:text-white">
                accidental JavaScript blocking (8.7%) is 4.5× more common than
                intentional <code>robots.txt</code> blocking (1.9%).
              </strong>{" "}
              Most of those 98 sites actively invite AI crawlers in—and then
              unintentionally hand them an empty JavaScript container instead of
              their actual copy.
            </p>
          </section>

          {/* SECTION 4: 53-INDUSTRY BREAKDOWN */}
          <section id="industry-breakdown" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              4. Where Empty CSR Shells Concentrate Across 53 Industries
            </h2>
            <p>
              An overall CSR rate of 8.7% can make JavaScript rendering sound
              like a minor edge case—until you slice the 1,129 domains by
              industry. Empty client-side shells are not spread evenly across
              the web. They cluster heavily in specific builder ecosystems while
              mature, SEO-driven categories sit at{" "}
              <strong className="text-slate-900 dark:text-white">0%</strong>.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Highest CSR Concentration vs. HTML-First Leaders
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">
                      Industry Category
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Sites
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Clean 25/25 HTML
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Empty CSR Shell
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Avg. Raw Words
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
                  HTML-first leaders (0% CSR):
                </strong>{" "}
                Data/BI SaaS, indie SaaS, SEO agencies, and D2C brands
                overwhelmingly publish on server-rendered or static stacks
                (Next.js App Router, Astro, WordPress, Shopify, Webflow). Their
                marketing homepages deliver 1,400–2,200+ words of readable HTML
                on the first byte.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  High-CSR clusters (25%–39% CSR):
                </strong>{" "}
                Portfolios, free browser utilities, and newly launched
                vibe-coded MVPs are frequently generated as default single-page
                React/Vite apps where the entire marketing copy lives inside a
                client-side JavaScript bundle—leaving an average of just 160–548
                raw HTML words.
              </li>
            </ul>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Not All 98 CSR Shells Are the Same: 3 Distinct Archetypes
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  27 Established Brand &amp; Product Marketing Homepages:
                </strong>{" "}
                High-authority consumer and SaaS domains (such as Duolingo,
                BandLab, Scratch, Udio, Boomy, Roam Research, and Century 21)
                whose public marketing copy is rendered client-side.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  22 Indie Portfolios &amp; Newly Launched MVPs:
                </strong>{" "}
                Solo developer portfolios and early-stage web apps (such as{" "}
                <code>calculatus-world.lovable.app</code>) built with
                client-only SPA defaults.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  49 Interactive Canvas, Map, Tool &amp; Game Roots:
                </strong>{" "}
                Web apps that open straight into a live browser workspace rather
                than a traditional landing page.
              </li>
            </ul>
          </section>

          {/* SECTION 5: BORROWED CRUTCHES */}
          <section id="borrowed-crutches" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              5. Why High-Authority Domains Survive CSR (The &ldquo;Borrowed
              Crutches&rdquo; Effect)
            </h2>
            <p>
              If you paste a high-authority JavaScript-heavy domain like
              Duolingo or BandLab into ChatGPT and receive an accurate summary,
              it is easy to assume CSR no longer affects AI visibility.
            </p>
            <p>
              To test that assumption rigorously, we selected{" "}
              <strong className="text-slate-900 dark:text-white">
                four established authority brands from the 27 brand CSR
                homepages in our dataset
              </strong>
              —Duolingo, BandLab, Udio, and Boomy—as representative proof cases
              and verified them two ways:
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  The Raw HTML Check (<code>View Page Source</code>):
                </strong>{" "}
                On each homepage, we copied a visible headline straight from the
                screen, opened the browser&apos;s <code>View Page Source</code>,
                and searched for it with <code>Ctrl+F</code>. This simple check
                proves whether the core copy actually exists inside the
                server&apos;s initial HTML tags (<code>&lt;h1&gt;</code>,{" "}
                <code>&lt;p&gt;</code>, links) or only appears after JavaScript
                executes.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Live AI Fetch Tests:
                </strong>{" "}
                We then asked{" "}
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
                Using CSR does not mean AI assistants know 0% about your brand,
                and using SSR does not automatically guarantee 100% AI
                citations.
              </strong>{" "}
              High-authority domains still appear in AI answers because they
              lean on three{" "}
              <strong className="text-slate-900 dark:text-white">
                &ldquo;borrowed crutches&rdquo;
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
                  Separate Server-Rendered Support &amp; Promo Pages:
                </strong>{" "}
                Even if a brand&apos;s root homepage is client-side rendered,
                its Help Center, pricing FAQ, blog, or press pages often run on
                a separate server-rendered stack that AI crawlers read cleanly.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Widespread Third-Party Coverage:
                </strong>{" "}
                Wikipedia entries, App Store listings, G2 reviews, Reddit
                discussions, and press articles already describe established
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
                    <th className="px-4 py-3 font-semibold">Raw HTML Check</th>
                    <th className="px-4 py-3 font-semibold">
                      Direct AI Fetch Result
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      How AI Still Answered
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
                    <td className="px-4 py-3">
                      1 word (~25-line shell)
                    </td>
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
                      ChatGPT searched separate SSR help, pricing &amp;
                      announcement pages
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
                      ChatGPT leaned on external press &amp; secondary pages
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Duolingo (Live Claude Fallback):
                </strong>{" "}
                Raw <code>view-source:https://www.duolingo.com</code> delivers
                metadata, <code>hreflang</code> tags, and an empty{" "}
                <code>&lt;div id=&quot;root&quot;&gt;&lt;/div&gt;</code> with
                zero body copy. When prompted to read the live URL, Claude
                returned <code>Read duolingo.com Failed</code> and fell back to
                third-party sources (<code>en.wikipedia.com</code> and{" "}
                <code>apps.apple.com</code>) to describe Duolingo&apos;s
                courses, format, and Super Duolingo pricing instead of reading
                Duolingo&apos;s own homepage.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  BandLab (Stored Copy Evidence):
                </strong>{" "}
                Despite serving an empty ~25-line raw HTML shell, Claude still
                summarized BandLab accurately—and its citation line explained
                why:{" "}
                <code>
                  Source: BandLab homepage (stored copy retrieved December 23,
                  2026)
                </code>
                .
              </li>
            </ul>

            <CaseStudyFigure
              slug={study.slug}
              slot={slotById["fig-3"]}
              figureNumber={6}
            />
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
              6. Zero Safety Net: What Happens When Growing &amp; Indie Sites
              Use CSR
            </h2>
            <p>
              High-authority domains can survive a client-side homepage because
              millions of monthly visits earn them cached search copies and
              thousands of third-party mentions.{" "}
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
            <blockquote className="rounded-xl border-l-4 border-rose-500 bg-rose-50/50 px-5 py-3.5 text-sm italic text-slate-700 dark:bg-rose-950/20 dark:text-slate-300">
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
              the live homepage directly—Claude replying plainly:{" "}
              <em>
                &ldquo;Scratch loads its content with JavaScript, and my page
                reader doesn&apos;t run it.&rdquo;
              </em>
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
              To see why copying a high-authority domain&apos;s frontend
              architecture backfires for growing products, compare two verified
              empty CSR shells from our dataset side by side:
            </p>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">Metric</th>
                    <th className="px-4 py-3 font-semibold">
                      <code>marimo.app</code> (Growing CSR Web App)
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      <code>bandlab.com</code> (Established Authority Domain)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  <tr>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                      Raw HTML Homepage
                    </td>
                    <td className="px-4 py-3">Empty CSR shell (23 words)</td>
                    <td className="px-4 py-3">Empty CSR shell (1 word)</td>
                  </tr>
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
                      Minimal cached index &amp; external press
                    </td>
                    <td className="px-4 py-3">
                      Stored search-index copies + massive third-party coverage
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
              This is where the real risk concentrates:{" "}
              <strong className="text-slate-900 dark:text-white">
                29% of vibe-coded MVPs
              </strong>
              ,{" "}
              <strong className="text-slate-900 dark:text-white">
                35% of free online tools
              </strong>
              , and{" "}
              <strong className="text-slate-900 dark:text-white">
                39% of developer portfolios
              </strong>{" "}
              in our audit ship empty CSR shells—precisely the domains that
              cannot afford to lose direct AI readability.
            </p>
          </section>

          {/* SECTION 7: SUNO VS UDIO & BOOMY */}
          <section id="suno-vs-udio" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              7. Same-Niche Proof: Suno (SSR) vs. Udio &amp; Boomy (CSR)
            </h2>
            <p>
              To rule out industry bias, we ran a controlled head-to-head
              comparison across three direct competitors in the exact same
              vertical—
              <strong className="text-slate-900 dark:text-white">
                AI music generation
              </strong>
              —where product complexity and user intent are virtually identical.
              The only major technical difference on their root homepages is
              rendering architecture.
            </p>

            <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">
              Direct Competitor Comparison (AI Music Generation)
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-800 dark:bg-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">Competitor</th>
                    <th className="px-4 py-3 font-semibold">Architecture</th>
                    <th className="px-4 py-3 font-semibold">Raw HTML Words</th>
                    <th className="px-4 py-3 font-semibold">
                      <code>view-source</code> Check
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      Live AI Direct Fetch Result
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
                      pricing docs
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
                  Clean first-fetch extraction requires zero fallback crutches:
                </strong>{" "}
                When a user or AI search crawler requests <code>suno.com</code>,
                the complete product positioning, model versions, pricing cues,
                and FAQ structure are parsed directly from the live HTML—nothing
                stale, nothing guessed.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  SSR works for complex, interactive web apps too:
                </strong>{" "}
                Suno runs a rich audio creation platform behind login while
                keeping its public root homepage server-rendered. You do not
                have to choose between an interactive product and an AI-readable
                marketing layer.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Competitive edge in fast-moving verticals:
                </strong>{" "}
                When three competitors compete for the same AI search queries,
                the domain whose live updates, pricing, and feature launches are
                readable on the first fetch avoids the lag and inaccuracy of
                cached or third-party fallbacks.
              </li>
            </ul>
          </section>

          {/* SECTION 8: STRUCTURAL HTML, LLMS.TXT & SCHEMA */}
          <section id="structural-gaps" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              8. Beyond CSR: The Structural HTML, /llms.txt &amp; Entity Schema
              Gaps
            </h2>
            <p>
              Shipping server-rendered HTML solves direct fetchability, but it
              is not the finish line. Across all 1,129 public root homepages,
              the average overall AI Search Readiness score was{" "}
              <strong className="text-slate-900 dark:text-white">
                70.9 / 100
              </strong>
              —with{" "}
              <strong className="text-slate-900 dark:text-white">
                333 domains (29.5%)
              </strong>{" "}
              earning an A and{" "}
              <strong className="text-slate-900 dark:text-white">
                240 domains (21.3%)
              </strong>{" "}
              failing with an F. Even among the{" "}
              <strong className="text-slate-900 dark:text-white">
                1,031 HTML-first websites
              </strong>
              , three secondary technical gaps appear repeatedly.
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
                      Leaves AI agents without a curated index of your most
                      important canonical pages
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
                      Isolated schema blocks miss the <code>@id</code> links
                      that tie Organization, WebSite, and Page entities together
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
                  Semantic HTML hierarchy (46.4% gap):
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
                  Curated <code>/llms.txt</code> adoption (45.3% live, 54.7%
                  missing):
                </strong>{" "}
                Nearly half of audited domains have already adopted{" "}
                <code>/llms.txt</code> to point AI crawlers directly toward
                flagship docs, pricing, and research pages. If you do not have
                one live yet, you can generate a compliant file in seconds with
                our{" "}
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
                  Connected <code>@graph</code> entity schema (64.2% gap):
                </strong>{" "}
                Over 61% of sites output at least one JSON-LD block, but only{" "}
                <strong className="text-slate-900 dark:text-white">
                  35.8%
                </strong>{" "}
                actually link their <code>Organization</code>,{" "}
                <code>WebSite</code>, and <code>WebPage</code> nodes via{" "}
                <code>@graph</code> and <code>@id</code>. Connecting those
                entities—which you can build cleanly using our free{" "}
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

          {/* SECTION 9: WHAT WE LEARNED — DO / AVOID */}
          <section id="action-checklist" className="scroll-mt-24 space-y-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              9. What We Learned: What To Do (and What To Avoid)
            </h2>

            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Three Core Lessons From 1,129 Live Audits
            </h3>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Accessibility is the norm, not the exception:
                </strong>{" "}
                98.1% of public homepages welcome AI citation bots in{" "}
                <code>robots.txt</code>, and 91.3% already serve HTML-first
                pages. The real competitive gap sits among the 8.7% hiding
                behind accidental CSR shells and the 46.4% shipping incomplete
                HTML structure.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Authority masks technical debt—until it doesn&apos;t:
                </strong>{" "}
                High-authority domains can survive CSR through cached search
                copies and third-party coverage (at the risk of stale
                information), whereas growing SaaS products, portfolios, and new
                launches hit a hard wall on direct fetch.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Rendering is only half the technical baseline:
                </strong>{" "}
                Even on SSR homepages, missing <code>/llms.txt</code> (54.7%)
                and disconnected JSON-LD schema (64.2%) leave easy
                machine-readability wins on the table.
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
                  0/0 matches
                </strong>{" "}
                means your core copy depends on client-side JavaScript.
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
                    </strong>{" "}
                    so complete copy ships in raw HTML.
                  </li>
                  <li>
                    Allow AI search citation bots (<code>OAI-SearchBot</code>,{" "}
                    <code>Claude-SearchBot</code>, <code>PerplexityBot</code>)
                    in{" "}
                    <Link
                      href="/tools/robots-txt-generator"
                      className="font-semibold text-[#5271FF] underline underline-offset-2 dark:text-[#8198FF]"
                    >
                      robots.txt
                    </Link>{" "}
                    independently from any training-bot restrictions.
                  </li>
                  <li>
                    Enforce clean semantic structure on every public page: one
                    clear <code>&lt;h1&gt;</code>, a <code>&lt;main&gt;</code>{" "}
                    landmark, a self-referencing canonical tag,{" "}
                    <code>/llms.txt</code>, and connected <code>@graph</code>{" "}
                    JSON-LD schema.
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
                    <code>app.*</code>, <code>studio.*</code>, or{" "}
                    <code>/login</code> dashboards to SSR—keep CSR behind
                    authentication and SSR on public pages.
                  </li>
                  <li>
                    Do not treat technical readiness as a guaranteed ranking
                    switch; it removes crawl friction rather than replacing
                    domain authority and content depth.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* SECTION 10: CONCLUSION & NEXT STEPS */}
          <section id="conclusion" className="scroll-mt-24 space-y-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              10. Conclusion: Your Next Steps for AI Search Readiness
            </h2>
            <p>
              The data across 1,129 live websites and direct ChatGPT and Claude
              fetch tests leaves one clear takeaway:{" "}
              <strong className="text-slate-900 dark:text-white">
                AI search visibility is a two-part equation.
              </strong>{" "}
              Part one is{" "}
              <strong className="text-slate-900 dark:text-white">
                technical extractability
              </strong>
              —making sure AI crawlers can read your live homepage, entity
              schema, and discovery files directly on the first fetch without
              relying on stale cached copies or third-party mentions. Part two
              is{" "}
              <strong className="text-slate-900 dark:text-white">
                content authority
              </strong>
              —consistently publishing original, well-structured, deeply
              researched pages that AI engines actually want to cite.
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
                or inspect your entire site locally with our open-source CLI (
                <a
                  href={study.githubRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
                >
                  ai-search-readiness-kit
                </a>
                ).
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Patch missing technical signals immediately:
                </strong>{" "}
                If your audit flags missing discovery files or disconnected
                markup, generate clean files in minutes with our free{" "}
                <Link
                  href="/tools/llms-txt-generator"
                  className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
                >
                  /llms.txt Generator
                </Link>
                ,{" "}
                <Link
                  href="/tools/schema-markup-generator"
                  className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
                >
                  Schema Markup Generator
                </Link>
                , and{" "}
                <Link
                  href="/tools/robots-txt-generator"
                  className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
                >
                  robots.txt Generator
                </Link>
                .
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">
                  Turn clean crawlability into recurring citations:
                </strong>{" "}
                Once your technical foundation is verified, move into{" "}
                <Link
                  href="/studio"
                  className="font-semibold text-[#5271FF] underline underline-offset-2 hover:text-[#415CE0] dark:text-[#8198FF]"
                >
                  DoItWithAI Studio
                </Link>{" "}
                to research high-intent topics, structure entity-rich articles,
                and publish authoritative content consistently.
              </li>
            </ol>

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
                  className="inline-flex items-center justify-center rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#415CE0]"
                >
                  Run Free AI Readiness Check →
                </Link>
                <a
                  href={study.githubRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0F1523] dark:text-white dark:hover:bg-slate-800"
                >
                  Explore Open-Source CLI ↗
                </a>
                <Link
                  href="/studio"
                  className="inline-flex items-center justify-center rounded-xl border border-[#5271FF]/40 bg-white px-5 py-2.5 text-sm font-semibold text-[#5271FF] transition-colors hover:bg-[#5271FF]/5 dark:bg-[#0F1523] dark:text-[#8198FF] dark:hover:bg-[#5271FF]/10"
                >
                  Open DoItWithAI Studio →
                </Link>
              </div>
            </div>
          </section>

          {/* SECTION 11: FAQ */}
          <section id="faq" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              11. Frequently Asked Questions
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
