import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  Layers,
  Sparkles,
  Wrench,
} from "lucide-react";
import { tools } from "@/features/tool-catalog/catalog";
import ToolCard from "@/features/tool-catalog/ToolCard";

const CORE_CLUSTER_GUIDES = [
  {
    href: "/ai-seo/h1-heading",
    badge: "H1 Pillar Guide",
    title: "H1 Tag in SEO: Best Practices, Length & Examples",
    desc: "Learn the 20–70 char & 600px rules, H1 vs. title tag differences, CMS fixes, and AI workflows.",
  },
  {
    href: "/ai-seo/meta-title",
    badge: "Title Tag Guide",
    title: "How to Create Better Meta Titles With AI",
    desc: "Craft 50–60 character title links that win SERP clicks and align with your visible H1.",
  },
  {
    href: "/ai-seo/meta-description",
    badge: "SERP Snippets",
    title: "Write Clearer Meta Descriptions With AI Prompts",
    desc: "Summarize page value within desktop and mobile pixel limits to lift organic CTR.",
  },
  {
    href: "/ai-seo/blog-introduction",
    badge: "First-Fold UX",
    title: "Turn an AI Draft Into a Clear Blog Introduction",
    desc: "Pair your H1 heading with a direct 40–60 word opening answer for readers and AI Overviews.",
  },
  {
    href: "/ai-seo/write-slug-urls",
    badge: "URL Architecture",
    title: "Choose Clear URL Slugs & Keep Links Stable",
    desc: "Structure concise, lowercase URL slugs that align with your title tag and H1 heading.",
  },
  {
    href: "/ai-seo/what-to-do-after-keyword-research",
    badge: "Content Planning",
    title: "What to Do After Keyword Research (10-Step Plan)",
    desc: "Filter raw exports, match search intent, cluster keywords, and map groups to target URLs.",
  },
];

const SEO_PILLARS = [
  {
    icon: Layers,
    label: "On-Page & Entity SEO",
    detail: "H1–H6 structure, title tags, semantic coverage & internal linking",
  },
  {
    icon: Cpu,
    label: "Technical & Core Web Vitals",
    detail: "LCP/INP/CLS diagnostics, @graph JSON-LD schema & crawl hygiene",
  },
  {
    icon: CheckCircle2,
    label: "AEO & AI Citations (GEO)",
    detail: "Answer-first formatting, E-E-A-T proof & /llms.txt readiness",
  },
];

export default function SeoListingHero() {
  const selected = [
    "h1-heading-generator",
    "heading-structure-analyzer",
    "article-outline-generator",
    "meta-title-generator",
    "on-page-ai-seo-analyzer",
    "search-intent-checker",
  ]
    .map((slug) => tools.find((tool) => tool.slug === slug))
    .filter(Boolean);

  return (
    <section aria-labelledby="ai-seo-heading" className="mb-14 min-w-0">
      {/* Elevated Studio-Grade AI SEO Hub Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-gradient-to-br from-[#0B1224] via-[#101B3B] to-[#0E172E] px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14">
        {/* Ambient Brand Blue Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#5271FF]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-sky-500/15 blur-3xl"
        />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/40 bg-[#5271FF]/15 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#b5c2ff] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#7c94ff]" aria-hidden="true" />
            AI SEO · AEO · GEO Strategy Hub
          </div>

          <h1
            id="ai-seo-heading"
            className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl"
          >
            Practical AI SEO Guides,{" "}
            <span className="bg-gradient-to-r from-[#7c94ff] to-sky-300 bg-clip-text text-transparent">
              Audits &amp; Prompts
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base lg:text-lg">
            Learn the search engineering behind rankings and AI citations, test
            your pages with browser-based SEO utilities, and adapt proven prompt
            workflows before you publish.
          </p>

          {/* Primary & Secondary Actions */}
          <nav
            aria-label="Explore the SEO hub"
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <Link
              href="/studio/on-page"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:bg-[#4361EE]"
            >
              Launch On-Page SEO Studio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/tools"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:border-white/35 hover:bg-white/15"
            >
              <Wrench className="h-4 w-4 text-[#9aabff]" aria-hidden="true" />
              Explore 90+ Free Tools
            </Link>
            <a
              href="#seo-hub-guides"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              <BookOpen className="h-4 w-4 text-sky-300" aria-hidden="true" />
              Jump to Guides
            </a>
            <Link
              href="/prompts"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              SEO Prompts
            </Link>
            <Link
              href="/digital-marketing-ai-glossary"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition hover:border-emerald-300/60 hover:bg-emerald-500/25 hover:text-white"
            >
              2027 SEO &amp; AI Glossary
            </Link>
          </nav>

          {/* 3-Pillar Micro-Strip */}
          <div className="mt-8 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
            {SEO_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.label}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#5271FF]/20 text-[#9aabff]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">
                      {pillar.label}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                      {pillar.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Core On-Page SEO Topic Cluster Guides */}
      <section aria-labelledby="seo-hub-cluster" className="mt-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-wider text-[#4361EE] uppercase dark:text-[#9aabff]">
              Foundation Playbooks
            </p>
            <h2
              id="seo-hub-cluster"
              className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
            >
              Core On-Page SEO Topic Cluster Guides
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Master how your URL slug, meta title tag, visible H1 heading,
              opening answer block, and H2–H3 hierarchy work together.
            </p>
          </div>
        </div>
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_CLUSTER_GUIDES.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#5271FF]/55 hover:shadow-md dark:border-slate-800 dark:bg-[#0B1222] dark:hover:border-[#5271FF]/55"
            >
              <div>
                <span className="inline-block rounded-full border border-[#5271FF]/20 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold text-[#4361EE] dark:border-[#5271FF]/30 dark:bg-[#5271FF]/15 dark:text-[#9aabff]">
                  {g.badge}
                </span>
                <h3 className="mt-3 text-base font-extrabold text-slate-900 transition group-hover:text-[#4361EE] dark:text-white dark:group-hover:text-[#9aabff]">
                  {g.title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-400">
                  {g.desc}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#4361EE] dark:text-[#9aabff]">
                Read guide
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>

        {/* Companion Reference Banner: 2027 Digital Marketing, SEO & AI Glossary */}
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#5271FF]/25 bg-gradient-to-r from-[#5271FF]/[0.06] via-white to-slate-50 px-5 py-4 sm:flex-row sm:items-center dark:border-[#5271FF]/35 dark:from-[#5271FF]/15 dark:via-[#0B1222] dark:to-[#0B1222]">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-[#9aabff]">
              2027 Reference Field Guide · 369 Terms + Free 39-Page PDF
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
              Need plain-English definitions for AEO, GEO, E-E-A-T, CWV, RAG, MCP &amp; GA4?
            </p>
          </div>
          <Link
            href="/digital-marketing-ai-glossary"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#4361EE]"
          >
            Explore 2027 Glossary
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Put the Guidance Into Practice */}
      <section aria-labelledby="seo-hub-tools" className="mt-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-wider text-[#4361EE] uppercase dark:text-[#9aabff]">
              Interactive Utilities
            </p>
            <h2
              id="seo-hub-tools"
              className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
            >
              Put the guidance into practice
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Generate reader-first H1 headings, audit your H1–H6 hierarchy,
              plan article outlines, or optimize title tags.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#5271FF]/60 dark:hover:text-[#9aabff]"
          >
            View all tools
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid min-w-0 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {selected.map((tool) => (
            <ToolCard key={tool.id} tool={tool} headingLevel={3} />
          ))}
        </div>
      </section>
    </section>
  );
}
