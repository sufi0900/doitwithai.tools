import type { Metadata } from "next";
import Link from "next/link";
import {
  CASE_STUDIES,
  getCaseStudyAssetUrl,
} from "@/lib/case-studies/registry";

const HUB_URL = "https://doitwithai.tools/case-studies";
const FEATURED_STUDY = CASE_STUDIES[0];
const FEATURED_IMAGE_URL =
  FEATURED_STUDY && FEATURED_STUDY.assetSlots[0]
    ? getCaseStudyAssetUrl(
        FEATURED_STUDY.slug,
        FEATURED_STUDY.assetSlots[0].filename
      )
    : "";

export const metadata: Metadata = {
  title: "AI Search & Technical SEO Case Studies | Do It With AI",
  description:
    "Explore original live-audited benchmarks and technical SEO case studies revealing how AI search crawlers read, parse, and evaluate modern websites.",
  keywords: [
    "AI search case studies",
    "technical SEO research",
    "AI search readiness benchmark",
    "CSR vs SSR SEO study",
    "llms.txt benchmark",
  ],
  authors: [
    {
      name: "Sufian Mustafa",
      url: "https://doitwithai.tools/author/sufian-mustafa",
    },
  ],
  creator: "Sufian Mustafa",
  publisher: "Do It With AI",
  alternates: {
    canonical: HUB_URL,
  },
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
    title: "AI Search & Technical SEO Case Studies | Do It With AI",
    description:
      "Explore original live-audited benchmarks and technical SEO case studies revealing how AI search crawlers read, parse, and evaluate modern websites.",
    url: HUB_URL,
    siteName: "Do It With AI",
    locale: "en_US",
    type: "website",
    ...(FEATURED_IMAGE_URL
      ? {
          images: [
            {
              url: FEATURED_IMAGE_URL,
              width: 2400,
              height: 1080,
              alt: FEATURED_STUDY.assetSlots[0].title,
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Search & Technical SEO Case Studies | Do It With AI",
    description:
      "Original live-audited benchmarks and technical SEO case studies revealing how AI search crawlers read and evaluate modern websites.",
    ...(FEATURED_IMAGE_URL ? { images: [FEATURED_IMAGE_URL] } : {}),
  },
};

function getKpiToneClasses(tone?: string) {
  switch (tone) {
    case "emerald":
      return "border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200";
    case "rose":
      return "border-rose-200 bg-rose-50/70 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200";
    case "amber":
      return "border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200";
    default:
      return "border-[#5271FF]/25 bg-[#5271FF]/5 text-slate-900 dark:border-[#5271FF]/35 dark:bg-[#5271FF]/10 dark:text-white";
  }
}

export default function CaseStudiesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://doitwithai.tools/#organization",
        name: "Do It With AI",
        url: "https://doitwithai.tools/",
        sameAs: ["https://github.com/sufi0900"],
      },
      {
        "@type": "WebSite",
        "@id": "https://doitwithai.tools/#website",
        url: "https://doitwithai.tools/",
        name: "Do It With AI",
        inLanguage: "en-US",
        publisher: {
          "@id": "https://doitwithai.tools/#organization",
        },
      },
      {
        "@type": "CollectionPage",
        "@id": `${HUB_URL}#webpage`,
        url: HUB_URL,
        name: "AI Search & Technical SEO Case Studies | Do It With AI",
        description:
          "Original live-audited benchmarks and technical SEO case studies from Do It With AI.",
        inLanguage: "en-US",
        isPartOf: {
          "@id": "https://doitwithai.tools/#website",
        },
        breadcrumb: {
          "@id": `${HUB_URL}#breadcrumb`,
        },
        mainEntity: {
          "@id": `${HUB_URL}#itemlist`,
        },
      },
      {
        "@type": "ItemList",
        "@id": `${HUB_URL}#itemlist`,
        name: "Published AI Search & Technical SEO Case Studies",
        numberOfItems: CASE_STUDIES.length,
        itemListElement: CASE_STUDIES.map((study, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${HUB_URL}/${study.slug}`,
          name: study.title,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${HUB_URL}#breadcrumb`,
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
            item: HUB_URL,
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

      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-slate-50 via-white to-white dark:border-slate-800/80 dark:from-[#111827] dark:via-[#0F1523] dark:to-[#0F1523]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"
          >
            <Link
              href="/"
              className="transition-colors duration-200 ease-out hover:text-[#5271FF] dark:hover:text-[#8198FF]"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-slate-900 dark:text-white">
              Case Studies
            </span>
          </nav>

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#5271FF] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#8198FF]">
              Original Research &amp; Live Benchmarks
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
              AI Search &amp; Technical SEO Case Studies
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Evidence-backed studies built on live website audits, open-source
              tooling, and direct testing inside ChatGPT and Claude—designed for
              SEOs, founders, and builders who prefer verified data over hype.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-800 dark:bg-[#111827]">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              100% Live HTTP 200 Verification
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-800 dark:bg-[#111827]">
              <span className="h-2 w-2 rounded-full bg-[#5271FF]" />
              Open-Source Audit Methodology
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-800 dark:bg-[#111827]">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Reproducible Datasets &amp; Live AI Tests
            </span>
          </div>
        </div>
      </section>

      {/* Case Studies Listing */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Published Studies
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Click any study to inspect the full methodology, live screenshots,
              and downloadable dataset.
            </p>
          </div>
          <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 sm:inline-flex dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300">
            {CASE_STUDIES.length} Published Benchmark
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {CASE_STUDIES.map((study) => (
            <article
              key={study.slug}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 ease-out hover:border-[#5271FF]/50 hover:shadow-md sm:p-8 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#5271FF]/60"
            >
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="rounded-full bg-[#5271FF]/10 px-3 py-1 font-semibold text-[#5271FF] dark:bg-[#5271FF]/20 dark:text-[#8198FF]">
                  {study.category}
                </span>
                <span>{study.sampleSize}</span>
                <span aria-hidden="true">•</span>
                <span>{study.categoriesAudited} Industries</span>
                <span aria-hidden="true">•</span>
                <time dateTime={study.publishedAt}>{study.publishedAt}</time>
                <span aria-hidden="true">•</span>
                <span>{study.readTime}</span>
              </div>

              <h3 className="mt-4 text-2xl font-bold leading-snug tracking-tight text-slate-900 transition-colors duration-200 ease-out group-hover:text-[#5271FF] sm:text-3xl dark:text-white dark:group-hover:text-[#8198FF]">
                <Link href={`/case-studies/${study.slug}`}>{study.h1}</Link>
              </h3>

              <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {study.summary}
              </p>

              {/* Mini KPI Strip */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {study.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className={`rounded-xl border p-3.5 ${getKpiToneClasses(kpi.tone)}`}
                  >
                    <div className="text-xl font-extrabold tracking-tight sm:text-2xl">
                      {kpi.value}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold">
                      {kpi.label}
                    </div>
                    <div className="mt-0.5 text-[11px] opacity-80">
                      {kpi.sublabel}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-slate-800">
                <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-400">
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
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  </Link>
                  <div>
                    By{" "}
                    <Link
                      href={study.author.url}
                      className="font-semibold text-slate-900 transition-colors duration-200 ease-out hover:text-[#5271FF] dark:text-white dark:hover:text-[#8198FF]"
                    >
                      {study.author.name}
                    </Link>{" "}
                    <span className="hidden sm:inline">
                      — {study.author.role}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={study.githubRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-200 ease-out hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0F1523] dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800/60"
                  >
                    Open-Source CLI
                    <span aria-hidden="true">↗</span>
                  </a>
                  <Link
                    href={`/case-studies/${study.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 ease-out hover:bg-[#415CE0]"
                  >
                    Read Full Case Study
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom Conversion Banner */}
        <div className="mt-14 rounded-2xl border border-slate-200 bg-slate-50 p-7 sm:p-10 dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                Want to run this exact check on your own website?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                Test your homepage readability with our free browser tools in
                seconds, or use DoItWithAI Studio to publish structured,
                citation-ready content consistently.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/tools/ai-citation-readiness-checker"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors duration-200 ease-out hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0F1523] dark:text-white dark:hover:bg-slate-800"
              >
                Free AI Readiness Checker
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center justify-center rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 ease-out hover:bg-[#415CE0]"
              >
                Explore DoItWithAI Studio →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
