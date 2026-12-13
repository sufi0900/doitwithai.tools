import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

interface PromptStudioConfig {
  href: string;
  badge: string;
  headline: string;
  description: string;
  ctaLabel: string;
  highlights: readonly [string, string, string];
}

const DEFAULT_STUDIO_CONFIG: PromptStudioConfig = {
  href: "/studio",
  badge: "All-in-One Workspace",
  headline: "Run these prompts automatically with your Brand DNA in My DIY Studio",
  description:
    "Skip copy-pasting context into blank chats — connect your website once and execute SEO audits, content drafting, and distribution in one studio.",
  ctaLabel: "Launch My DIY Studio",
  highlights: ["Brand DNA Memory", "Saved Workflows", "Free to Start"],
};

const PROMPT_TO_STUDIO: Record<string, PromptStudioConfig> = {
  "keyword-research": {
    href: "/studio/keywords",
    badge: "Keyword & Intent Workbench",
    headline: "Cluster keywords, map search intent & save topic roadmaps in one studio",
    description:
      "Turn these keyword prompts into live topic clusters and prioritized content briefs grounded in your website's Brand DNA.",
    ctaLabel: "Launch Keyword Studio",
    highlights: ["Intent Classification", "Topic Clustering", "Saved Keyword Sets"],
  },
  "topic-clustering-authority": {
    href: "/studio/keywords",
    badge: "Topical Authority Workbench",
    headline: "Build pillar-and-spoke maps without juggling spreadsheets or blank chats",
    description:
      "Connect your domain once inside Keyword Studio to organize clusters, prevent cannibalization, and launch drafts directly.",
    ctaLabel: "Launch Keyword Studio",
    highlights: ["Pillar & Spoke Maps", "Brand DNA Context", "1-Click Draft Handoff"],
  },
  "search-intent": {
    href: "/studio/keywords",
    badge: "Keyword & Intent Workbench",
    headline: "Classify search intent & match winning page formats automatically",
    description:
      "Move from manual prompt testing to repeatable intent mapping, SERP alignment, and saved briefs inside Keyword Studio.",
    ctaLabel: "Launch Keyword Studio",
    highlights: ["SERP Intent Match", "Saved Briefs", "Free to Start"],
  },
  "on-page-seo-writing": {
    href: "/studio/writer",
    badge: "AI Content Writer Studio",
    headline: "Draft, structure & SEO-score complete articles with your Brand DNA",
    description:
      "Stop pasting brand guidelines into every prompt — write human-edited, AEO-ready articles with real internal links inside Content Studio.",
    ctaLabel: "Launch Content Studio",
    highlights: ["Brand DNA Grounded", "Live SEO & AEO Score", "Internal Link Engine"],
  },
  "meta-title": {
    href: "/studio/writer",
    badge: "AI Content Writer Studio",
    headline: "Optimize titles, H1s & full articles inside one site-aware editor",
    description:
      "Pair pixel-checked meta titles with structured drafts, heading audits, and ready-to-publish exports in AI Content Writer Studio.",
    ctaLabel: "Launch Content Studio",
    highlights: ["SERP Pixel Checks", "Full-Article Editor", "Multi-Format Export"],
  },
  "ai-search-aeo-geo": {
    href: "/studio/on-page",
    badge: "On-Page & AI Search Workbench",
    headline: "Audit pages for Google rankings and AI citations in one studio",
    description:
      "Check answer-first structure, entity depth, and citation readiness across your live URLs with saved runs inside On-Page SEO Studio.",
    ctaLabel: "Launch On-Page Studio",
    highlights: ["AEO & GEO Audits", "36+ Live Signals", "Saved URL History"],
  },
  "local-seo-gbp": {
    href: "/studio/on-page",
    badge: "Local & On-Page Workbench",
    headline: "Audit local service pages & on-page signals from one workspace",
    description:
      "Keep your local landing pages, entity coverage, and prioritized SEO fix checklists organized inside On-Page SEO Studio.",
    ctaLabel: "Launch On-Page Studio",
    highlights: ["Page-Level Audits", "Saved Audit Runs", "Prioritized Fixes"],
  },
  "technical-seo-audit-schema": {
    href: "/studio/technical",
    badge: "Technical SEO Workbench",
    headline: "Inspect Core Web Vitals, @graph schema & crawl health in one dashboard",
    description:
      "Pair these technical prompts with live diagnostics for LCP/INP/CLS, JSON-LD validation, sitemaps, and /llms.txt inside Technical Studio.",
    ctaLabel: "Launch Technical Studio",
    highlights: ["Core Web Vitals", "Schema & Crawl Checks", "Saved Diagnostics"],
  },
  "link-building-digital-pr": {
    href: "/studio/off-page",
    badge: "Off-Page & Authority Workbench",
    headline: "Track backlinks, anchor text & outreach angles from one hub",
    description:
      "Combine these Digital PR prompts with live backlink gap analysis and authority tracking inside Off-Page SEO Studio.",
    ctaLabel: "Launch Off-Page Studio",
    highlights: ["Backlink & Anchor Audits", "Competitor Gap Radar", "Saved Campaigns"],
  },
  "content-repurposing": {
    href: "/studio/social",
    badge: "10-Channel Social Studio",
    headline: "Turn 1 article into posts, carousels, scripts & newsletters in minutes",
    description:
      "Automate your repurposing prompts inside Social Studio — generate native assets for LinkedIn, X, YouTube, and Email in one click.",
    ctaLabel: "Launch Social Studio",
    highlights: ["10-Channel Repurposing", "Brand Voice Match", "Ready-to-Post Assets"],
  },
  "youtube-video-scripts": {
    href: "/studio/social",
    badge: "Social & Video Distribution Hub",
    headline: "Plan video hooks, scripts & cross-channel promos in one studio",
    description:
      "Keep your YouTube scripts, Shorts hooks, and companion social posts aligned with your Brand DNA inside Social Studio.",
    ctaLabel: "Launch Social Studio",
    highlights: ["Script & Hook Workflows", "Multi-Platform Sync", "Saved Content Queue"],
  },
  "linkedin-personal-branding": {
    href: "/studio/social",
    badge: "Social & B2B Distribution Hub",
    headline: "Build consistent LinkedIn posts, carousels & thought leadership faster",
    description:
      "Connect your Brand DNA once inside Social Studio to turn guides and insights into authority-building LinkedIn content.",
    ctaLabel: "Launch Social Studio",
    highlights: ["LinkedIn Carousels", "Brand Voice Memory", "Saved Post Queue"],
  },
  "infographic-data-visualization": {
    href: "/studio/social",
    badge: "Social & Visual Studio",
    headline: "Turn data & articles into branded visuals and social assets in one hub",
    description:
      "Move straight from visual prompts to branded cards, infographics, and multi-channel distribution inside Social & Visual Studio.",
    ctaLabel: "Launch Visual Studio",
    highlights: ["Branded Visual Assets", "1-Click Repurposing", "PNG & SVG Ready"],
  },
};

export interface PromptStudioPromoCardProps {
  promptId: string;
}

export default function PromptStudioPromoCard({
  promptId,
}: PromptStudioPromoCardProps) {
  const target = PROMPT_TO_STUDIO[promptId] || DEFAULT_STUDIO_CONFIG;

  return (
    <aside
      aria-label={`Continue in ${target.badge}`}
      className="relative my-12 overflow-hidden rounded-2xl border border-[#5271FF]/25 bg-gradient-to-br from-white via-[#F6F8FF] to-[#EEF2FF] p-5 shadow-sm sm:p-6 lg:p-7 dark:border-[#5271FF]/30 dark:from-[#0F172A] dark:via-[#121D3A] dark:to-[#0E172E]"
    >
      {/* Subtle Brand Blue Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#5271FF]/12 blur-3xl dark:bg-[#5271FF]/20"
      />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          <div className="inline-flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-0.5 text-[11px] font-bold tracking-wider text-[#4361EE] uppercase dark:border-[#5271FF]/40 dark:bg-[#5271FF]/20 dark:text-[#b5c2ff]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              My DIY Studio
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {target.badge}
            </span>
          </div>

          <h2 className="mt-2.5 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl dark:text-white">
            {target.headline}
          </h2>

          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {target.description}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {target.highlights.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/85 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200"
              >
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#7c94ff]"
                  aria-hidden="true"
                />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center lg:w-[240px] lg:flex-col lg:items-stretch">
          <Link
            href={target.href}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:bg-[#4361EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5271FF] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F172A]"
          >
            <span>{target.ctaLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>

          {target.href !== "/studio" && (
            <Link
              href="/studio"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300/90 bg-white/90 px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-2xs transition hover:border-[#5271FF]/60 hover:bg-white hover:text-[#4361EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5271FF] focus-visible:ring-offset-2 dark:border-slate-600/80 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:border-[#7c94ff]/70 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:ring-offset-[#0F172A]"
            >
              <span>Explore Full Studio</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
