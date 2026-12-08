import React from "react";
import {
  Code2,
  Download,
  FileCode2,
  FileJson,
  FileText,
  Image as ImageIcon,
  Layers,
  Webhook,
} from "lucide-react";

const REAL_EXPORTS = [
  { icon: Code2, name: "Clean HTML", desc: "Paste-ready semantic markup for any CMS" },
  { icon: FileCode2, name: "Markdown (.md)", desc: "Frontmatter-ready for Docs, Git & headless blogs" },
  { icon: FileText, name: "Microsoft Word (.docx)", desc: "Client review & agency handoff ready" },
  { icon: Download, name: "Print-Ready PDF", desc: "Clean editorial layout for sharing & archiving" },
  { icon: FileJson, name: "Article JSON", desc: "Structured sections, metadata & schema payload" },
  { icon: ImageIcon, name: "1200×630 PNG Banner", desc: "Google Discover & Open Graph cover export" },
  { icon: Layers, name: "Inline Vector SVGs", desc: "Crisp section infographics at any resolution" },
  { icon: Webhook, name: "Custom Webhook", desc: "Push finished payloads to your own pipeline" },
];

const CONSOLIDATION_MATRIX = [
  {
    stage: "Keyword & Topic Planning",
    disconnected: "Separate keyword tools exporting static CSVs that never sync with drafts",
    unified: "Live SERP research, PAA extraction, and Editorial Calendar synced directly to your writer",
  },
  {
    stage: "Drafting & Brand Voice",
    disconnected: "Generic AI chat tabs with zero memory of your sitemap, offers, or author credentials",
    unified: "Brand DNA, Author Profile, native-language directives, and real sitemap links woven in automatically",
  },
  {
    stage: "SEO & E-E-A-T Scoring",
    disconnected: "Standalone SEO scorers requiring constant copy-pasting back and forth to edit",
    unified: "Live 90-pt Core SEO + 10-pt 4-pillar E-E-A-T score with inline Article AI diffs inside one editor",
  },
  {
    stage: "Editorial Visuals & Covers",
    disconnected: "Separate design apps and stock photo libraries for section visuals and 1200×630 banners",
    unified: "Built-in realistic AI photography, editable SVG infographics, and 1200×630 Featured Banner Studio",
  },
  {
    stage: "Multi-Channel Distribution",
    disconnected: "Re-explaining every published post across separate social, video, and newsletter tools",
    unified: "1-click Social & Video Studio, Newsletter kit, and workspace-aware DoIt AI strategist",
  },
];

export function RealExportAndValueSection() {
  return (
    <div className="space-y-14 sm:space-y-20">
      {/* ── PART 1: PORTABLE EXPORT FORMATS ─────────────────────────────── */}
      <section
        aria-labelledby="exports-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A6CF7] dark:text-[#93B4FF]">
            Portable Exports · Zero Vendor Lock-In
          </p>
          <h2
            id="exports-heading"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Export clean, production-ready assets to any CMS
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Download your finished article, schema, inline visuals, and 1200×630 Discover banner in
            the exact format your publishing workflow needs.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {REAL_EXPORTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="rounded-xl border border-slate-200/95 bg-slate-50/70 p-4 transition hover:border-[#5271FF]/45 hover:bg-white dark:border-slate-800 dark:bg-[#0B101D] dark:hover:bg-[#0F172A]"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#4A6CF7] dark:border-slate-700/80 dark:bg-slate-900 dark:text-[#93B4FF]">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-3 text-xs font-bold text-slate-900 dark:text-white sm:text-sm">
                  {item.name}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── PART 2: EXECUTIVE WORKFLOW CONSOLIDATION MATRIX ─────────────── */}
      <section aria-labelledby="stack-comparison-heading">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A6CF7] dark:text-[#93B4FF]">
            Workflow Consolidation
          </p>
          <h2
            id="stack-comparison-heading"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            Replace five disconnected content tools with one unified Studio
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            One Brand DNA profile, one synced sitemap, and one editorial workspace—eliminating
            tab-switching and copy-paste drift from keyword research through distribution.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0E1525]">
          <div className="hidden grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)_minmax(0,1.15fr)] border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-400 md:grid">
            <div className="px-6 py-3.5">Workflow Stage</div>
            <div className="border-l border-slate-200 px-6 py-3.5 dark:border-slate-800">
              Disconnected 5-Tool Stack
            </div>
            <div className="border-l border-slate-200 bg-[#5271FF]/[0.05] px-6 py-3.5 text-[#3B5BE8] dark:border-slate-800 dark:bg-[#5271FF]/[0.1] dark:text-[#93B4FF]">
              Do It With AI Studio
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {CONSOLIDATION_MATRIX.map((row) => (
              <div
                key={row.stage}
                className="grid grid-cols-1 md:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)_minmax(0,1.15fr)]"
              >
                <div className="px-5 pt-4 pb-1 text-xs font-bold text-slate-900 dark:text-white md:px-6 md:py-4.5 md:text-[13px]">
                  {row.stage}
                </div>
                <div className="px-5 py-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400 md:border-l md:border-slate-200 md:px-6 md:py-4.5 dark:md:border-slate-800">
                  <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-slate-400 md:hidden">
                    5-Tool Stack
                  </span>
                  {row.disconnected}
                </div>
                <div className="bg-[#5271FF]/[0.03] px-5 pt-1.5 pb-4 text-xs font-medium leading-relaxed text-slate-800 dark:bg-[#5271FF]/[0.06] dark:text-slate-100 md:border-l md:border-slate-200 md:px-6 md:py-4.5 dark:md:border-slate-800">
                  <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF] md:hidden">
                    Do It With AI Studio
                  </span>
                  {row.unified}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
