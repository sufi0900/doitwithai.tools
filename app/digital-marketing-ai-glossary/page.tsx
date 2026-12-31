import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Cpu,
  Download,
  FileText,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  ALL_GLOSSARY_TERMS,
  CAMPAIGN_WALKTHROUGH_STEPS,
  COMPETENCY_LEVEL_META,
  GLOSSARY_CANONICAL_URL,
  GLOSSARY_CATEGORIES,
  GLOSSARY_CHANGELOG,
  GLOSSARY_FAQS,
  GLOSSARY_LAST_VERIFIED_ISO,
  GLOSSARY_LAST_VERIFIED_LABEL,
  GLOSSARY_PDF_PATH,
  GLOSSARY_STATS,
  MODEL_FAMILIES_SNAPSHOT,
  MODEL_SELECTION_FACTORS,
  OUTLOOK_2027_TRENDS,
  ROADMAP_12_WEEKS,
  SKILLS_MATRIX_2027,
  WORK_SYSTEM_STAGES,
} from "@/lib/glossary";
import {
  GlossaryExplorer,
  GlossaryFaqAccordion,
  GlossaryPdfCtaButtons,
  GlossarySourcesDrawer,
} from "@/features/glossary/GlossaryClient";
import {
  GlossaryComparisonTables,
  GlossarySystemMaps,
} from "@/features/glossary/GlossaryDiagrams";

export const revalidate = 3600;

const PAGE_TITLE = `Digital Marketing, SEO & AI Glossary (2027): ${GLOSSARY_STATS.totalTerms} Acronyms, Terms & Free PDF`;
const PAGE_DESCRIPTION = `Understand ${GLOSSARY_STATS.totalTerms} digital marketing, SEO, AI search (AEO/GEO), analytics (GSC/GA4), LLM, RAG, AI agent, MCP & API terms in plain English — organized by 11 modern 2027 workflows with a free 39-page PDF.`;

const OG_IMAGE_URL =
  "https://doitwithai.tools/api/og?v=2027-01&category=2027+FIELD+GUIDE&bgColor=blue&title=Digital+Marketing%2C+SEO+%26+AI+Glossary+%282027%29&subtitle=369+Essential+Acronyms%2C+Comparisons%2C+System+Maps+%26+Free+39-Page+PDF&features=369+Verified+Terms%2C11+Knowledge+Areas%2CAEO+%2F+GEO+%2F+MCP+%2F+RAG%2CFree+Ungated+PDF&ctaText=Explore+Glossary+%26+PDF";

export const metadata: Metadata = {
  title: `${PAGE_TITLE} | Do It With AI`,
  description: PAGE_DESCRIPTION,
  keywords: [
    "digital marketing and AI glossary",
    "AI marketing glossary 2027",
    "AI SEO glossary",
    "digital marketing abbreviations 2027",
    "digital marketing acronyms PDF",
    "AEO vs GEO",
    "ChatGPT vs GPT difference",
    "API vs MCP explained",
    "LLM vs RAG vs AI agent",
    "SEO terminology 2027",
    "GA4 key events glossary",
  ],
  authors: [
    {
      name: "Sufian Mustafa",
      url: "https://doitwithai.tools/author/sufian-mustafa",
    },
  ],
  creator: "Sufian Mustafa",
  publisher: "Do It With AI",
  category: "Digital Marketing & AI Reference",
  alternates: {
    canonical: GLOSSARY_CANONICAL_URL,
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
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: GLOSSARY_CANONICAL_URL,
    siteName: "Do It With AI",
    locale: "en_US",
    type: "article",
    publishedTime: GLOSSARY_LAST_VERIFIED_ISO,
    modifiedTime: GLOSSARY_LAST_VERIFIED_ISO,
    authors: ["https://doitwithai.tools/author/sufian-mustafa"],
    section: "Digital Marketing & AI Glossary",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: PAGE_TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
};

function getConfidenceClasses(
  confidence: (typeof OUTLOOK_2027_TRENDS)[number]["confidence"],
) {
  switch (confidence) {
    case "High":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300";
    case "Medium-High":
      return "border-[#5271FF]/30 bg-[#5271FF]/10 text-[#4361EE] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#9aabff]";
    case "Medium":
      return "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:border-violet-400/35 dark:bg-violet-500/15 dark:text-violet-300";
    default:
      return "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300";
  }
}

export default function DigitalMarketingAiGlossaryPage() {
  const orgId = "https://doitwithai.tools/#organization";
  const websiteId = "https://doitwithai.tools/#website";
  const authorId = "https://doitwithai.tools/author/sufian-mustafa#person";
  const webpageId = `${GLOSSARY_CANONICAL_URL}#webpage`;
  const termSetId = `${GLOSSARY_CANONICAL_URL}#termset`;
  const pdfId = `${GLOSSARY_CANONICAL_URL}#pdf`;
  const faqId = `${GLOSSARY_CANONICAL_URL}#faq`;
  const breadcrumbId = `${GLOSSARY_CANONICAL_URL}#breadcrumb`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: "Do It With AI",
        url: "https://doitwithai.tools/",
        founder: { "@id": authorId },
        sameAs: [
          "https://github.com/sufi0900",
          "https://x.com/doitwithaitools",
          "https://www.linkedin.com/company/do-it-with-ai-tools",
        ],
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
        name: "Sufian Mustafa",
        jobTitle: "Founder & AI SEO Systems Builder",
        url: "https://doitwithai.tools/author/sufian-mustafa",
        image: {
          "@type": "ImageObject",
          url: "https://doitwithai.tools/sufian-mustafa-founder-doitwithaitools.png",
        },
        worksFor: { "@id": orgId },
        sameAs: ["https://github.com/sufi0900", "https://sufianmustafa.com"],
      },
      {
        "@type": "WebPage",
        "@id": webpageId,
        url: GLOSSARY_CANONICAL_URL,
        name: `${PAGE_TITLE} | Do It With AI`,
        description: PAGE_DESCRIPTION,
        inLanguage: "en-US",
        datePublished: GLOSSARY_LAST_VERIFIED_ISO,
        dateModified: GLOSSARY_LAST_VERIFIED_ISO,
        isPartOf: { "@id": websiteId },
        author: { "@id": authorId },
        publisher: { "@id": orgId },
        breadcrumb: { "@id": breadcrumbId },
        mainEntity: { "@id": termSetId },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "#glossary-intro-summary"],
        },
      },
      {
        "@type": "DefinedTermSet",
        "@id": termSetId,
        name: "2027 Digital Marketing, SEO & AI Glossary",
        description: PAGE_DESCRIPTION,
        url: GLOSSARY_CANONICAL_URL,
        inLanguage: "en-US",
        creator: { "@id": authorId },
        publisher: { "@id": orgId },
        hasDefinedTerm: ALL_GLOSSARY_TERMS.map((item) => ({
          "@type": "DefinedTerm",
          "@id": `${GLOSSARY_CANONICAL_URL}#term-${item.slug}`,
          name: item.term,
          alternateName: item.fullForm,
          description: item.meaning,
          url: `${GLOSSARY_CANONICAL_URL}#term-${item.slug}`,
          inDefinedTermSet: { "@id": termSetId },
        })),
      },
      {
        "@type": "DigitalDocument",
        "@id": pdfId,
        name: "Digital Marketing, SEO & AI Glossary (2027 Field Guide PDF)",
        description: `Complete 39-page text-selectable PDF reference covering ${GLOSSARY_STATS.totalTerms} Digital Marketing, SEO, AEO/GEO, Analytics, LLM, Agent, MCP & API terms plus the 12-week learning roadmap.`,
        url: `https://doitwithai.tools${GLOSSARY_PDF_PATH}`,
        encodingFormat: "application/pdf",
        numberOfPages: 39,
        isAccessibleForFree: true,
        dateModified: GLOSSARY_LAST_VERIFIED_ISO,
        author: { "@id": authorId },
        publisher: { "@id": orgId },
        mainEntityOfPage: { "@id": webpageId },
      },
      {
        "@type": "FAQPage",
        "@id": faqId,
        isPartOf: { "@id": webpageId },
        mainEntity: GLOSSARY_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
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
            name: "Digital Marketing, SEO & AI Glossary (2027)",
            item: GLOSSARY_CANONICAL_URL,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ================================================================= */}
      {/* HERO SECTION                                                      */}
      {/* ================================================================= */}
      <header className="border-b border-slate-200 bg-gradient-to-b from-slate-50 via-white to-white dark:border-slate-800/90 dark:from-[#0F172A] dark:via-[#0B1120] dark:to-[#0B1120]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400"
          >
            <Link
              href="/"
              prefetch={false}
              className="transition hover:text-[#4361EE] dark:hover:text-[#9aabff]"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/ai-seo"
              prefetch={false}
              className="transition hover:text-[#4361EE] dark:hover:text-[#9aabff]"
            >
              SEO &amp; Learning Hub
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 dark:text-white">
              Digital Marketing &amp; AI Glossary (2027)
            </span>
          </nav>

          {/* Top Metadata Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[#4361EE] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/15 dark:text-[#9aabff]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              2027 Practical Field Guide
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300">
              {GLOSSARY_STATS.totalTerms} Verified Acronyms &amp; Terms
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-700 dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300">
              {GLOSSARY_STATS.totalCategories} Modern Work Areas
            </span>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-700 dark:border-emerald-400/35 dark:text-emerald-300">
              Zero Legacy Filler · Free Ungated PDF
            </span>
          </div>

          <h1 className="mt-5 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] dark:text-white">
            Digital Marketing, SEO &amp; AI Glossary (2027)
          </h1>

          <p
            id="glossary-intro-summary"
            className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300"
          >
            One plain-English, workflow-organized field guide covering{" "}
            <strong className="text-slate-900 dark:text-white">
              {GLOSSARY_STATS.totalTerms} essential acronyms and modern concepts
            </strong>{" "}
            across SEO, AI Search (AEO/GEO), Content &amp; Schema, Analytics
            (GSC/GA4), Paid Economics, LLMs, RAG, AI Agents, MCP, APIs, and AI
            Governance — built for how marketers actually work in 2027, not as a
            generic A–Z dictionary.
          </p>

          {/* Author Row + Primary CTAs */}
          <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/author/sufian-mustafa"
                prefetch={false}
                className="shrink-0 overflow-hidden rounded-full ring-1 ring-slate-200 dark:ring-slate-700"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/sufian-mustafa-founder-doitwithaitools.png"
                  alt="Sufian Mustafa"
                  width={42}
                  height={42}
                  className="h-10 w-10 rounded-full object-cover"
                />
              </Link>
              <div className="text-xs sm:text-sm">
                <p className="text-slate-600 dark:text-slate-400">
                  Curated by{" "}
                  <Link
                    href="/author/sufian-mustafa"
                    prefetch={false}
                    className="font-bold text-slate-900 hover:text-[#4361EE] dark:text-white dark:hover:text-[#9aabff]"
                  >
                    Sufian Mustafa
                  </Link>{" "}
                  · Founder, Do It With AI
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <CalendarCheck
                    className="h-3.5 w-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                  Last Verified: {GLOSSARY_LAST_VERIFIED_LABEL} · Quarterly
                  Review Cadence
                </p>
              </div>
            </div>

            <GlossaryPdfCtaButtons />
          </div>

          {/* 4-Card Summary KPI Strip */}
          <div className="mt-9 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <a
              href="#glossary-explorer"
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#5271FF]/50 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#5271FF]/60"
            >
              <p className="text-2xl font-extrabold tabular-nums text-[#4361EE] dark:text-[#9aabff]">
                {GLOSSARY_STATS.totalTerms}
              </p>
              <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                High-Signal Terms
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Organized by 11 modern workflows
              </p>
            </a>

            <a
              href="#compare-llm-agent"
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#5271FF]/50 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#5271FF]/60"
            >
              <p className="text-2xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                3 Matrices
              </p>
              <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                Don&apos;t Confuse These
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                GPT/ChatGPT · API/MCP · AEO/GEO
              </p>
            </a>

            <a
              href="#glossary-explorer"
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#5271FF]/50 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#5271FF]/60"
            >
              <p className="text-2xl font-extrabold tabular-nums text-violet-600 dark:text-violet-400">
                {GLOSSARY_STATS.linkedToolAndGuideCount}+
              </p>
              <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                Actionable Tool Links
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Jump straight from definition to tool
              </p>
            </a>

            <a
              href="#roadmap-2027"
              className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#5271FF]/50 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#5271FF]/60"
            >
              <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                12 Weeks
              </p>
              <p className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                Practical Roadmap
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Skills ladder + dated AI model table
              </p>
            </a>
          </div>

          {/* Section Quick-Jump Nav Bar */}
          <nav
            aria-label="Glossary page sections"
            className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-5 text-xs font-bold dark:border-slate-800"
          >
            <span className="text-[11px] uppercase tracking-wider text-slate-400">
              Jump to:
            </span>
            {[
              { href: "#system-maps", label: "System Maps" },
              { href: "#key-distinctions", label: "Don't Confuse These" },
              {
                href: "#glossary-explorer",
                label: `All ${GLOSSARY_STATS.totalTerms} Terms`,
              },
              { href: "#model-snapshot", label: "AI Models (Dec 2026)" },
              { href: "#skills-2027", label: "2027 Skills Ladder" },
              { href: "#roadmap-2027", label: "12-Week Roadmap" },
              { href: "#outlook-2027", label: "2027 Outlook" },
              { href: "#faq", label: "FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-800 dark:bg-[#111827] dark:text-slate-300 dark:hover:text-[#9aabff]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* ================================================================= */}
      {/* MAIN BODY CONTAINER                                               */}
      {/* ================================================================= */}
      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        {/* SECTION 1: CONNECTED OPERATING MODEL + 2 SYSTEM MAPS */}
        <section id="system-maps" className="scroll-mt-24 space-y-6">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              How Modern Marketing &amp; AI Systems Connect
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Learn Connected Workflows — Not Isolated Acronyms
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Every term in this guide belongs to a real operating stage:
              understanding buyers, earning search and AI discovery, creating
              proof-backed experiences, distributing demand, converting cleanly,
              measuring incrementality, and building safe AI workflows.
            </p>
          </div>

          <GlossarySystemMaps />

          {/* 4 Competency Level Legend */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              Object.entries(COMPETENCY_LEVEL_META) as Array<
                [
                  keyof typeof COMPETENCY_LEVEL_META,
                  (typeof COMPETENCY_LEVEL_META)[keyof typeof COMPETENCY_LEVEL_META],
                ]
              >
            ).map(([key, meta]) => (
              <div
                key={key}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#111827]"
              >
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
                  {meta.label}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {meta.description}
                </p>
                <p className="mt-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  e.g., {meta.examples}
                </p>
              </div>
            ))}
          </div>

          {/* Connected Operating Model + 7-Step Walkthrough */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827] lg:col-span-7">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                7-Stage 2027 Marketer Operating Model
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2 pr-3 font-semibold">Stage</th>
                      <th className="py-2 pr-3 font-semibold">Core Question</th>
                      <th className="py-2 font-semibold">Key Terms</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                    {WORK_SYSTEM_STAGES.map((row) => (
                      <tr key={row.stage}>
                        <td className="py-2.5 pr-3 font-bold whitespace-nowrap text-slate-900 dark:text-white">
                          {row.stage}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">
                          {row.coreQuestions}
                        </td>
                        <td className="py-2.5 text-slate-500 dark:text-slate-400">
                          {row.keyAreas}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827] lg:col-span-5">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                One Real Campaign: Start to Finish
              </h3>
              <ol className="mt-3 space-y-2.5">
                {CAMPAIGN_WALKTHROUGH_STEPS.map((item) => (
                  <li key={item.step} className="flex items-start gap-2.5 text-xs">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#5271FF]/30 bg-[#5271FF]/10 text-[10px] font-extrabold text-[#4361EE] dark:text-[#9aabff]">
                      {item.step}
                    </span>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* SECTION 2: DON'T CONFUSE THESE — 3 HIGH-INTENT COMPARISON TABLES */}
        <section id="key-distinctions" className="scroll-mt-24 space-y-5">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              High-Clarity Distinctions
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Don&apos;t Confuse These Terms in 2027
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Bookmark these three side-by-side matrices before auditing tools,
              writing technical briefs, or reviewing agency pitches.
            </p>
          </div>

          <GlossaryComparisonTables />
        </section>

        {/* SECTION 3: INTERACTIVE 11-CATEGORY GLOSSARY (ALL 369 TERMS SSR) */}
        <GlossaryExplorer terms={ALL_GLOSSARY_TERMS} />

        {/* SECTION 4: DATED AI MODEL FAMILIES SNAPSHOT */}
        <section id="model-snapshot" className="scroll-mt-24 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                Dated Ecosystem Snapshot · Verified {GLOSSARY_LAST_VERIFIED_LABEL}
              </span>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Leading AI Model Families to Recognize
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                This table is a dated reference snapshot —{" "}
                <strong className="text-slate-900 dark:text-white">
                  not a permanent &ldquo;best model&rdquo; ranking
                </strong>
                . Model IDs, context windows, and pricing move fast; always
                recheck official API docs and benchmark on your real prompts.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300">
                  <th className="px-4 py-3">Provider &amp; Family</th>
                  <th className="px-4 py-3">Snapshot Models (Dec 31, 2026)</th>
                  <th className="px-4 py-3">Marketer / Builder Takeaway</th>
                  <th className="px-4 py-3">Status &amp; Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {MODEL_FAMILIES_SNAPSHOT.map((m) => (
                  <tr
                    key={`${m.provider}-${m.family}`}
                    className="align-top transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/50"
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-extrabold text-slate-900 dark:text-white">
                        {m.provider}
                      </p>
                      <p className="text-xs font-semibold text-[#4361EE] dark:text-[#9aabff]">
                        {m.family}
                      </p>
                      <span className="mt-1.5 inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {m.deployment}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {m.models}
                    </td>
                    <td className="px-4 py-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {m.marketerTakeaway}
                    </td>
                    <td className="px-4 py-3.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {m.statusNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 9-Factor Model Comparison Rubric */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#111827] sm:p-6">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              How to Compare Any AI Model Properly (9-Factor Rubric)
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MODEL_SELECTION_FACTORS.map((item, idx) => (
                <div
                  key={item.factor}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0B1222]"
                >
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    <span className="mr-1.5 text-[#4361EE] dark:text-[#9aabff]">
                      0{idx + 1}.
                    </span>
                    {item.factor}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.question}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5: 2027 SKILLS LADDER & 12-WEEK LEARNING ROADMAP */}
        <section id="skills-2027" className="scroll-mt-24 space-y-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              T-Shaped 2027 Career Framework
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              The 2027 Marketer Skills Ladder
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              You do not need to master every discipline at an engineering
              level. Build solid fundamentals across the full marketing loop,
              go deep in 1–2 specialties, and stay practically fluent across AI,
              analytics, and governance.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300">
                  <th className="px-4 py-3">Discipline</th>
                  <th className="px-4 py-3">Beginner Baseline</th>
                  <th className="px-4 py-3">Working / Advanced Fluency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {SKILLS_MATRIX_2027.map((skill) => (
                  <tr key={skill.area}>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {skill.area}
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {skill.beginner}
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {skill.workingAdvanced}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 12-Week Practical Roadmap */}
          <div id="roadmap-2027" className="scroll-mt-24 space-y-4">
            <div>
              <h3 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                12-Week Practical Learning Roadmap
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Every two-week sprint ends with one concrete artifact you can
                deploy on your site or showcase in a portfolio.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {ROADMAP_12_WEEKS.map((step) => (
                <div
                  key={step.period}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
                >
                  <div>
                    <span className="inline-flex rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-0.5 text-[11px] font-extrabold text-[#4361EE] dark:border-[#5271FF]/40 dark:text-[#9aabff]">
                      {step.period}
                    </span>
                    <h4 className="mt-2.5 text-base font-extrabold text-slate-900 dark:text-white">
                      {step.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {step.priority}
                    </p>
                  </div>
                  <p className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300">
                    <strong className="font-bold text-slate-900 dark:text-white">
                      Deliverable:{" "}
                    </strong>
                    {step.deliverable}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: EVIDENCE-BACKED 2027 OUTLOOK */}
        <section id="outlook-2027" className="scroll-mt-24 space-y-5">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              Evidence-Backed 2027 Outlook
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              What Is Shifting in 2027 — And What to Do Now
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Each trend carries an explicit confidence label separating live
              platform rollouts from early experimental watchlists.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {OUTLOOK_2027_TRENDS.map((item) => (
              <div
                key={item.trend}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {item.trend}
                    </h3>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getConfidenceClasses(item.confidence)}`}
                    >
                      {item.confidence}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.whyItMatters}
                  </p>
                </div>

                <p className="mt-3.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300">
                  <strong className="font-bold text-[#4361EE] dark:text-[#9aabff]">
                    What to do now:{" "}
                  </strong>
                  {item.practicalResponse}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 7: DOWNLOAD FREE 39-PAGE PDF FIELD GUIDE BANNER */}
        <section
          id="download-pdf"
          className="scroll-mt-24 rounded-3xl border border-[#5271FF]/30 bg-gradient-to-br from-[#0B1222] via-[#111B33] to-[#0D1527] p-6 text-white shadow-xl sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/45 bg-[#5271FF]/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#C7D7FF]">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Free Ungated Desk Reference · No Email Required
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Download the Complete 2027 Digital Marketing &amp; AI Glossary
                PDF
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                Save or share the clean 39-page, 100% text-selectable PDF
                edition with your marketing team, clients, or new hires.
                Includes the Top 20 Starter Cheat Sheet, all 3 &ldquo;Don&apos;t
                Confuse These&rdquo; matrices, all {GLOSSARY_STATS.totalTerms}{" "}
                categorized definitions, the Dec 2026 AI Model Snapshot, and the
                12-Week Learning Roadmap.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={`${GLOSSARY_PDF_PATH}?download=1`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#5271FF]/30 transition hover:bg-[#4361EE]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Free PDF (39 Pages)</span>
                </a>
                <a
                  href={GLOSSARY_PDF_PATH}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-900/70 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-[#5271FF] hover:text-white"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Open PDF in Browser</span>
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-700/80 bg-slate-900/70 p-5 lg:col-span-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#9aabff]">
                Put This Glossary Into Action
              </p>
              <div className="mt-3 space-y-2.5">
                <Link
                  href="/tools"
                  prefetch={false}
                  className="flex items-center justify-between rounded-xl border border-slate-700/80 bg-[#0B1222] px-4 py-3 text-xs font-bold text-white transition hover:border-[#5271FF]"
                >
                  <span>Explore All 124 Free Browser SEO &amp; AI Tools</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#9aabff]" />
                </Link>
                <Link
                  href="/case-studies/ai-search-readiness-benchmark"
                  prefetch={false}
                  className="flex items-center justify-between rounded-xl border border-slate-700/80 bg-[#0B1222] px-4 py-3 text-xs font-bold text-white transition hover:border-[#5271FF]"
                >
                  <span>Read AI Search Readiness Benchmark (1,129 Sites)</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#9aabff]" />
                </Link>
                <Link
                  href="/studio"
                  prefetch={false}
                  className="flex items-center justify-between rounded-xl border border-[#5271FF]/40 bg-[#5271FF]/15 px-4 py-3 text-xs font-bold text-[#C7D7FF] transition hover:bg-[#5271FF]/25"
                >
                  <span>Launch Authority-First AI Content Studio Free</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 8: FAQ ACCORDION */}
        <section id="faq" className="scroll-mt-24 space-y-5">
          <div className="max-w-3xl">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
              Direct Answers
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <GlossaryFaqAccordion />
        </section>

        {/* SECTION 9: PRIMARY SOURCES, CHANGELOG & EDUCATIONAL DISCLAIMER */}
        <section className="space-y-4">
          <GlossarySourcesDrawer />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <CalendarCheck
                  className="h-4 w-4 text-emerald-500"
                  aria-hidden="true"
                />
                <span>Editorial Changelog &amp; Maintenance</span>
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {GLOSSARY_CHANGELOG.map((entry) => (
                  <li key={entry.version}>
                    <strong className="text-slate-900 dark:text-white">
                      {entry.version} ({entry.date}):
                    </strong>{" "}
                    {entry.summary}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <ShieldCheck
                  className="h-4 w-4 text-[#5271FF]"
                  aria-hidden="true"
                />
                <span>Accuracy &amp; Legal Literacy Notice</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Privacy, regulatory, security, and copyright definitions (such
                as GDPR, CCPA/CPRA, EU AI Act, and C2PA) are provided for
                practical marketing literacy only and do not constitute legal or
                compliance advice. Core marketing/SEO entries are reviewed every
                6–12 months; AI models, search reporting features, and protocols
                (MCP, A2A, UCP, WebMCP) are reviewed quarterly.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
