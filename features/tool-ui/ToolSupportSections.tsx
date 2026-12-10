import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import ToolFaq from "./ToolFaq";
import ToolResources from "@/features/tool-catalog/ToolResources";

export interface ToolSupportStep {
  num: string;
  title: string;
  body: string;
}

export interface ToolSupportFeature {
  title: string;
  body: string;
  accent?: "blue" | "orange" | "emerald";
}

export interface ToolSupportTable {
  eyebrow: string;
  heading: string;
  intro?: string;
  headers: string[];
  rows: string[][];
}

export interface ToolSupportUseCase {
  title: string;
  body: string;
}

export interface ToolSupportRelatedTool {
  slug: string;
  label: string;
  why: string;
}

export interface ToolSupportPromptCard {
  badge: string;
  title: string;
  desc: string;
  image: string;
  snippet: string;
  href: string;
  cta: string;
}

export interface ToolSupportGuideCard {
  category: string;
  title: string;
  summary: string;
  image: string;
  author: string;
  href: string;
  cta: string;
}

export interface ToolSupportStudioPromo {
  badge: string;
  headline: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
  highlights: [string, string, string];
  quickLinks: Array<{ href: string; label: string }>;
}

export interface ToolSupportGuidance {
  eyebrow: string;
  heading: string;
  practicesTitle: string;
  practices: Array<{ title: string; body: string }>;
  mistakesTitle: string;
  mistakes: string[];
  sourceUrl?: string;
  sourceLabel?: string;
  internalGuideHref?: string;
  internalGuideLabel?: string;
}

export interface ToolSupportSectionsProps {
  slug: string;
  workspaceId?: string;
  quickAnswer: {
    eyebrow: string;
    heading: string;
    body: string;
  };
  workflow: {
    eyebrow: string;
    heading: string;
    intro: string;
    steps: ToolSupportStep[];
  };
  differentiators: {
    eyebrow: string;
    heading: string;
    intro?: string;
    items: ToolSupportFeature[];
  };
  comparisonTable: ToolSupportTable;
  guidance?: ToolSupportGuidance;
  useCases: {
    eyebrow: string;
    heading: string;
    items: ToolSupportUseCase[];
  };
  studioPromo: ToolSupportStudioPromo;
  relatedTools: {
    eyebrow?: string;
    heading: string;
    intro?: string;
    items?: ToolSupportRelatedTool[];
    tools?: ToolSupportRelatedTool[];
  };
  promptCards: {
    eyebrow?: string;
    heading: string;
    intro?: string;
    items?: ToolSupportPromptCard[];
    cards?: ToolSupportPromptCard[];
  };
  guideCards: {
    eyebrow?: string;
    heading: string;
    intro?: string;
    items?: ToolSupportGuideCard[];
    cards?: ToolSupportGuideCard[];
  };
  faqTitle: string;
  faqs: Array<{ question: string; answer: string }>;
}

const sectionClass = "mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8";
const cardHover =
  "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md";

export default function ToolSupportSections({
  slug,
  workspaceId = "tool-studio-workspace",
  quickAnswer,
  workflow,
  differentiators,
  comparisonTable,
  guidance,
  useCases,
  studioPromo,
  relatedTools,
  promptCards,
  guideCards,
  faqTitle,
  faqs,
}: ToolSupportSectionsProps) {
  return (
    <div className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
      {/* 1. 50-WORD AEO QUICK ANSWER BOX */}
      <section className={sectionClass}>
        <div className="rounded-3xl border border-slate-200 bg-slate-50/85 p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900/80 sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#4361EE] dark:text-blue-300">
            {quickAnswer.eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            {quickAnswer.heading}
          </h2>
          <p className="mt-4 text-base leading-8 text-slate-600 dark:text-slate-300">
            {quickAnswer.body}
          </p>
        </div>
      </section>

      {/* 2. 3-STEP VISUAL WORKFLOW */}
      <section
        className={`${sectionClass} border-t border-slate-200 dark:border-slate-800`}
      >
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#4361EE] dark:text-blue-300">
            {workflow.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            {workflow.heading}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
            {workflow.intro}
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {workflow.steps.map((step) => (
            <div
              key={step.num}
              className={`rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/80 ${cardHover}`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#4361EE] to-[#5271FF] text-sm font-black text-white shadow-sm shadow-[#5271FF]/30">
                  {step.num}
                </span>
                <h3 className="text-lg font-black text-slate-950 dark:text-white">
                  {step.title}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. STRATEGIC FEATURE BREAKDOWN & 2026 SEO COMPARISON TABLE */}
      <section
        className={`${sectionClass} border-t border-slate-200 dark:border-slate-800`}
      >
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#4361EE] dark:text-blue-300">
            {differentiators.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            {differentiators.heading}
          </h2>
          {differentiators.intro && (
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              {differentiators.intro}
            </p>
          )}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {differentiators.items.map((item, idx) => {
            const accent =
              item.accent ||
              (idx === 0 ? "blue" : idx === 1 ? "orange" : "emerald");
            const Icon =
              accent === "blue"
                ? Layers
                : accent === "orange"
                  ? ShieldCheck
                  : Sparkles;
            const iconColor =
              accent === "blue"
                ? "text-[#5271FF]"
                : accent === "orange"
                  ? "text-amber-500"
                  : "text-emerald-500";
            return (
              <div
                key={item.title}
                className={`rounded-3xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900 ${cardHover}`}
              >
                <Icon className={iconColor} size={26} aria-hidden="true" />
                <h3 className="mt-4 text-xl font-black text-slate-950 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>

        {/* Comparison / Spec Table */}
        <div className="mt-12">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#4361EE] dark:text-blue-300">
                {comparisonTable.eyebrow}
              </p>
              <h3 className="mt-1 text-2xl font-black text-slate-950 dark:text-white">
                {comparisonTable.heading}
              </h3>
              {comparisonTable.intro && (
                <p className="mt-1.5 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {comparisonTable.intro}
                </p>
              )}
            </div>
            <a
              href={`#${workspaceId}`}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#4361EE] hover:underline dark:text-blue-300"
            >
              Test in the live tool above ↑
            </a>
          </div>
          <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/60">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-slate-100/90 text-slate-900 dark:bg-slate-800/90 dark:text-white">
                <tr>
                  {comparisonTable.headers.map((header) => (
                    <th key={header} className="px-4 py-3.5 font-extrabold">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {comparisonTable.rows.map((row) => (
                  <tr
                    key={row[0]}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    {row.map((cell, i) => (
                      <td
                        key={i}
                        className={`px-4 py-3.5 leading-6 ${
                          i === 0
                            ? "font-bold text-slate-950 dark:text-white"
                            : "text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* OPTIONAL: BEST PRACTICES & COMMON MISTAKES MINI-GUIDE */}
      {guidance && (
        <section
          className={`${sectionClass} border-t border-slate-200 dark:border-slate-800`}
        >
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#4361EE] dark:text-blue-300">
              {guidance.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              {guidance.heading}
            </h2>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/70">
              <h3 className="flex items-center gap-2 text-lg font-black text-slate-950 dark:text-white">
                <CheckCircle2
                  className="h-5 w-5 text-emerald-500"
                  aria-hidden="true"
                />
                {guidance.practicesTitle}
              </h3>
              <ul className="mt-4 space-y-3.5">
                {guidance.practices.map((p) => (
                  <li
                    key={p.title}
                    className="flex gap-2.5 text-sm leading-7 text-slate-600 dark:text-slate-300"
                  >
                    <CheckCircle2
                      className="mt-1.5 h-4 w-4 shrink-0 text-[#5271FF] dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-slate-900 dark:text-white">
                        {p.title}:
                      </strong>{" "}
                      {p.body}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/70">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-black text-slate-950 dark:text-white">
                  <AlertTriangle
                    className="h-5 w-5 text-amber-500"
                    aria-hidden="true"
                  />
                  {guidance.mistakesTitle}
                </h3>
                <ul className="mt-4 space-y-3.5">
                  {guidance.mistakes.map((m) => (
                    <li
                      key={m}
                      className="flex gap-2.5 text-sm leading-7 text-slate-600 dark:text-slate-300"
                    >
                      <AlertTriangle
                        className="mt-1.5 h-4 w-4 shrink-0 text-amber-500"
                        aria-hidden="true"
                      />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {(guidance.sourceUrl || guidance.internalGuideHref) && (
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
                  {guidance.sourceUrl && guidance.sourceLabel && (
                    <a
                      href={guidance.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#4361EE] underline underline-offset-4 hover:text-[#5271FF] dark:text-blue-300"
                    >
                      {guidance.sourceLabel}
                    </a>
                  )}
                  {guidance.internalGuideHref &&
                    guidance.internalGuideLabel && (
                      <Link
                        href={guidance.internalGuideHref}
                        className="font-bold text-[#4361EE] underline underline-offset-4 hover:text-[#5271FF] dark:text-blue-300"
                      >
                        {guidance.internalGuideLabel}
                      </Link>
                    )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 4. 6 INDUSTRY & PERSONA USE CASES */}
      <section
        className={`${sectionClass} border-t border-slate-200 dark:border-slate-800`}
      >
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#4361EE] dark:text-blue-300">
            {useCases.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            {useCases.heading}
          </h2>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {useCases.items.map((u) => (
            <div
              key={u.title}
              className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/80 ${cardHover}`}
            >
              <h3 className="text-base font-black text-slate-950 dark:text-white">
                {u.title}
              </h3>
              <p className="mt-1.5 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {u.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. MY DIY STUDIO WORKFLOW INTEGRATION */}
      <section
        className={`${sectionClass} border-t border-slate-200 dark:border-slate-800`}
      >
        <div className="rounded-3xl border-2 border-[#5271FF]/30 bg-gradient-to-br from-[#0B1325] via-[#111C35] to-[#19284C] p-7 text-white shadow-2xl sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5271FF]/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-blue-300 ring-1 ring-blue-400/30">
                <Sparkles size={13} aria-hidden="true" /> {studioPromo.badge}
              </span>
              <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
                {studioPromo.headline}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-200 sm:text-base">
                {studioPromo.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-bold text-slate-200">
                {studioPromo.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5"
                  >
                    <CheckCircle2
                      size={14}
                      className="text-emerald-400"
                      aria-hidden="true"
                    />
                    {h}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-slate-950/60 p-5 lg:col-span-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-blue-300">
                Launch Connected Workflows
              </p>
              <Link
                href={studioPromo.primaryHref}
                className="inline-flex items-center justify-between rounded-xl bg-gradient-to-r from-[#4361EE] to-[#5271FF] px-4 py-3 text-xs font-black text-white shadow-lg shadow-[#5271FF]/25 transition hover:brightness-110"
              >
                <span>{studioPromo.primaryLabel}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                href={studioPromo.secondaryHref}
                className="inline-flex items-center justify-between rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/15"
              >
                <span>{studioPromo.secondaryLabel}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              {studioPromo.quickLinks.map((q) => (
                <Link
                  key={q.href}
                  href={q.href}
                  className="inline-flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  <span>{q.label}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. RELATED FREE AI TOOLS */}
      <section
        className={`${sectionClass} border-t border-slate-200 dark:border-slate-800`}
      >
        <h2 className="text-2xl font-black tracking-tight text-slate-950 dark:text-white sm:text-3xl">
          {relatedTools.heading}
        </h2>
        {relatedTools.intro && (
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            {relatedTools.intro}
          </p>
        )}
        <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {(relatedTools.tools ?? relatedTools.items ?? []).map((r) => (
            <Link
              key={r.slug}
              href={`/tools/${r.slug}`}
              className={`group rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#5271FF] dark:border-slate-800 dark:bg-slate-900 ${cardHover}`}
            >
              <span className="flex items-center justify-between text-sm font-black text-slate-950 dark:text-white">
                {r.label}
                <ArrowRight
                  size={14}
                  className="text-[#5271FF] transition group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-1.5 block text-xs leading-5 text-slate-600 dark:text-slate-300">
                {r.why}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. READY-MADE AI PROMPT PACKS */}
      <section
        className={`${sectionClass} border-t border-slate-200 dark:border-slate-800`}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-300">
              <Terminal size={13} aria-hidden="true" /> Ready-Made Prompt
              Libraries
            </span>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              {promptCards.heading}
            </h2>
            {promptCards.intro && (
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                {promptCards.intro}
              </p>
            )}
          </div>
          <Link
            href="/prompts"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#4361EE] underline underline-offset-4 dark:text-blue-300"
          >
            Browse all prompt packs <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-7 grid gap-6 md:grid-cols-3">
          {(promptCards.cards ?? promptCards.items ?? []).map((card) => (
            <article
              key={card.href}
              className={`flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-purple-500/25 bg-slate-950 text-white shadow-xl hover:border-purple-400/60 ${cardHover}`}
            >
              <div>
                <div className="relative h-40 w-full overflow-hidden bg-slate-900">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-85"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-purple-600/95 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow">
                    {card.badge}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-base font-black leading-snug">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-slate-300">
                    {card.desc}
                  </p>
                  <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-xl border border-purple-500/30 bg-slate-900/90 p-3 font-mono text-[11px] leading-5 text-purple-200">
                    {card.snippet}
                  </pre>
                </div>
              </div>
              <div className="border-t border-slate-800 px-5 py-3.5">
                <Link
                  href={card.href}
                  className="inline-flex w-full items-center justify-between text-xs font-black text-purple-300 transition hover:text-white"
                >
                  <span>{card.cta}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 8. EDITORIAL BLOG & STRATEGY GUIDES */}
      <section
        className={`${sectionClass} border-t border-slate-200 dark:border-slate-800`}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5271FF]/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-blue-300">
              <BookOpen size={13} aria-hidden="true" /> Editorial Playbooks
              &amp; Guides
            </span>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              {guideCards.heading}
            </h2>
            {guideCards.intro && (
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                {guideCards.intro}
              </p>
            )}
          </div>
          <Link
            href="/guides"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#4361EE] underline underline-offset-4 dark:text-blue-300"
          >
            View all editorial guides{" "}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-7 grid gap-6 md:grid-cols-3">
          {(guideCards.cards ?? guideCards.items ?? []).map((post) => (
            <article
              key={post.title}
              className={`flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 ${cardHover}`}
            >
              <div>
                <div className="h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4361EE] dark:text-blue-300">
                    {post.category}
                  </span>
                  <h3 className="mt-2 text-lg font-black leading-snug text-slate-950 dark:text-white">
                    {post.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
                    {post.summary}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 text-xs dark:border-slate-800">
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  By {post.author}
                </span>
                <Link
                  href={post.href}
                  className="inline-flex items-center gap-1 font-extrabold text-[#4361EE] hover:underline dark:text-blue-300"
                >
                  <span>{post.cta}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 9. COMPANION TOOL RESOURCES & FAQ ACCORDION */}
      <ToolResources slug={slug} />
      <ToolFaq title={faqTitle} faqs={faqs} />
    </div>
  );
}
