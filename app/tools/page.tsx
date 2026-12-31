import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Download, ShieldCheck, Sparkles, Zap } from "lucide-react";
import ToolCatalog from "@/features/tool-catalog/ToolCatalog";
import { collectionSchema, tools } from "@/features/tool-catalog/catalog";

export const revalidate = 3600;

const toolsOgImage = `https://doitwithai.tools/api/og?${new URLSearchParams({
  v: "2027-01",
  category: "Free Browser SEO Tools",
  title: `${tools.length}+ Free AI SEO, AEO/GEO & Content Tools`,
  subtitle:
    "Run live URL audits, keyword clustering, schema validation, Core Web Vitals checks, and visual cards directly in your browser.",
  features:
    "No Signup Required,Live URL Audits,AEO & GEO Checks,Offline .ZIP Packs",
  ctaText: "Browse 100+ Tools",
}).toString()}`;

export const metadata: Metadata = {
  title:
    "Free AI SEO, Content Writing & Digital Marketing Tools | Do It With AI Tools",
  description: `Explore ${tools.length}+ free AI tools for SEO, keyword research, content writing, technical schema, and social media marketing. Built for practical workflows and human review.`,
  keywords: [
    "Free AI SEO Tools",
    "AI Content Writing Tools",
    "Keyword Clustering Tool",
    "Schema Markup Generator",
    "AEO GEO Readiness Checker",
    "Core Web Vitals Checker",
    "Do It With AI Tools",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: { canonical: "https://doitwithai.tools/tools" },
  openGraph: {
    title: "Free AI SEO, Content Writing & Digital Marketing Tools",
    description:
      "Practical AI tools for On-Page SEO, Technical SEO, Content Writing, Keyword Research, and Social Media workflows.",
    url: "https://doitwithai.tools/tools",
    type: "website",
    images: [
      {
        url: toolsOgImage,
        width: 1200,
        height: 630,
        alt: "Free AI SEO, Content Writing & Digital Marketing Tools — Do It With AI",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AI SEO, Content Writing & Digital Marketing Tools",
    description:
      "Practical AI tools for On-Page SEO, Technical SEO, Content Writing, Keyword Research, and Social Media workflows.",
    images: [toolsOgImage],
  },
};

const workspaceFaqs = [
  [
    "What can AI do for your SEO and keyword research workflow?",
    "AI tools can group large keyword lists by topic and reader task, classify search intent, draft title tags and meta descriptions, inspect heading hierarchies, and generate structured data. You still verify live search results, real search demand, and page accuracy before publishing.",
  ],
  [
    "How can AI help with content marketing and blog writing?",
    "AI can turn a topic brief into an article outline, suggest clearer H1s and introductions, check readability, and spot missing supporting evidence. Combining AI speed with your own examples and subject expertise keeps content helpful for readers.",
  ],
  [
    "Can AI help with social media marketing and content repurposing?",
    "Yes. Once an article or brief is ready, you can use AI utilities to adapt key takeaways into LinkedIn posts, social threads, short-form video scripts, and visual infographic cards while keeping your tone and factual claims consistent.",
  ],
  [
    "Are these SEO and content writing tools free to use?",
    "Yes. All interactive tools in the workspace run directly in your browser without requiring an account or paid subscription.",
  ],
] as const;

export default function ToolsPage() {
  const fullSchema = {
    "@context": "https://schema.org",
    "@graph": [
      collectionSchema("AI & Productivity Tools Directory", "/tools", tools),
      {
        "@type": "BreadcrumbList",
        "@id": "https://doitwithai.tools/tools#breadcrumbs",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://doitwithai.tools/" },
          { "@type": "ListItem", position: 2, name: "Free AI & SEO Tools", item: "https://doitwithai.tools/tools" },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": "https://doitwithai.tools/tools#faq",
        mainEntity: workspaceFaqs.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };

  return (
    <div className="min-h-full bg-slate-50 pb-16 pt-5 text-slate-900 dark:bg-[#0B1120] dark:text-white sm:pt-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(fullSchema).replace(/</g, "\\u003c"),
        }}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Prominent, Clean Hero Banner */}
        <header className="relative mb-8 overflow-hidden rounded-3xl border border-slate-200/85 bg-white px-6 py-8 shadow-sm sm:px-10 sm:py-11 dark:border-slate-800/90 dark:bg-[#0F172A]">
          {/* Subtle Brand Blue Ambient Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#5271FF]/12 blur-3xl dark:bg-[#5271FF]/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl dark:bg-sky-500/10"
          />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
              >
                <Link
                  href="/"
                  className="font-medium transition hover:text-[#4361EE] dark:hover:text-[#9aabff]"
                >
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <span
                  aria-current="page"
                  className="font-semibold text-slate-800 dark:text-slate-200"
                >
                  Tools Directory
                </span>
              </nav>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#4361EE] uppercase dark:border-[#5271FF]/35 dark:bg-[#5271FF]/15 dark:text-[#9aabff]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {tools.length}+ Live Utilities
              </span>
            </div>

            <h1 className="mt-4 max-w-4xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
              Free AI SEO, Content &amp;{" "}
              <span className="bg-gradient-to-r from-[#5271FF] to-[#4361EE] bg-clip-text text-transparent dark:from-[#7c94ff] dark:to-[#9aabff]">
                Marketing Tools
              </span>
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg dark:text-slate-300">
              Run {tools.length}+ browser-based utilities for On-Page SEO
              audits, Technical schema &amp; Core Web Vitals, keyword clustering,
              AEO/GEO readiness, content writing, and social repurposing — built
              for fast execution and human review.
            </p>

            {/* Trust Micro-Pills + Action CTAs */}
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 dark:border-slate-700/80 dark:bg-slate-800/70">
                  <Zap className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                  Instant Browser Execution
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 dark:border-slate-700/80 dark:bg-slate-800/70">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                  No Login Required
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#4361EE] sm:text-sm"
                >
                  Open Studio Free
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/tools/downloadable-ai-tools"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#5271FF]/60 dark:hover:text-[#9aabff]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Offline .ZIP Tools
                </Link>
                <Link
                  href="/digital-marketing-ai-glossary"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#5271FF]/60 dark:hover:text-[#9aabff]"
                >
                  <BookOpen className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                  2027 SEO &amp; AI Glossary
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Main Interactive Tool Catalog */}
        <ToolCatalog faqs={workspaceFaqs} />
      </div>
    </div>
  );
}
