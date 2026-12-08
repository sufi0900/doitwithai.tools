import React from "react";
import {
  CheckCircle2,
  Code2,
  Download,
  FileCode2,
  FileJson,
  FileText,
  Image as ImageIcon,
  Layers,
  Webhook,
  XCircle,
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

const FRAGMENTED_STACK = [
  { role: "Separate Keyword Tool", pain: "Exports CSVs that never sync with your drafts" },
  { role: "Generic AI Chat", pain: "Zero awareness of your sitemap or Brand DNA" },
  { role: "Standalone SEO Scorer", pain: "Constant copy-pasting back and forth to edit" },
  { role: "Design Tool for Covers", pain: "Manual 1200×630 banners & broken AI text visuals" },
  { role: "Social Repurposing Tool", pain: "Re-explaining every article for LinkedIn, X & email" },
];

const UNIFIED_STUDIO = [
  "Live SERP research, PAA extraction & Editorial Calendar in one place",
  "Brand DNA + real sitemap URLs automatically woven into every draft",
  "Live Content Score speedometer, readability & surgical Article AI diffs",
  "Built-in inline SVG infographics & 1200×630 Featured Banner Studio",
  "1-click Social & Video Studio + Email Newsletter repurposing",
  "Site-aware DoIt AI strategist connected to your entire workspace",
];

export function RealExportAndValueSection() {
  return (
    <div className="space-y-12 sm:space-y-16">
      {/* ── PART 1: PORTABLE EXPORT FORMATS ─────────────────────────────── */}
      <section
        aria-labelledby="exports-heading"
        className="rounded-[24px] border border-slate-300/80 bg-white p-5 shadow-[0_18px_46px_-18px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none sm:p-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <Download className="h-3.5 w-3.5" />
            Portable Exports · Works With Any CMS
          </span>
          <h2
            id="exports-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Export clean, production-ready assets—zero vendor lock-in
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
                className="rounded-xl border border-slate-200/95 bg-slate-50/90 p-4 shadow-2xs transition hover:border-[#5271FF]/50 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-[#0B101D] dark:hover:bg-[#0F172A]"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#5271FF]/25 bg-[#5271FF]/10 text-[#4A6CF7] dark:text-[#93B4FF]">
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

      {/* ── PART 2: FRAGMENTED STACK VS. DO IT WITH AI STUDIO ───────────── */}
      <section aria-labelledby="stack-comparison-heading">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            Workflow Consolidation
          </span>
          <h2
            id="stack-comparison-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            Replace five disconnected content tools with one unified Studio
          </h2>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Left: Fragmented Stack */}
          <div className="rounded-[24px] border border-slate-300/80 bg-white p-5 shadow-[0_18px_46px_-18px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                  The Fragmented Way
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  5 separate tools, constant copy-pasting
                </p>
              </div>
              <span className="rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-rose-600 dark:text-rose-300">
                High Friction
              </span>
            </div>

            <ul className="mt-4 space-y-3">
              {FRAGMENTED_STACK.map((row) => (
                <li
                  key={row.role}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-200/95 bg-slate-50/90 p-3 dark:border-slate-800 dark:bg-[#0B101D]"
                >
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{row.role}</p>
                    <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">{row.pain}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Do It With AI Studio */}
          <div className="flex flex-col justify-between rounded-[24px] border border-[#5271FF]/45 bg-gradient-to-b from-[#5271FF]/[0.08] via-white to-white p-5 shadow-[0_20px_50px_-18px_rgba(82,113,255,0.22),0_4px_14px_-4px_rgba(15,23,42,0.06)] ring-1 ring-[#5271FF]/10 dark:from-[#5271FF]/[0.14] dark:via-[#111827] dark:to-[#0F1523] dark:shadow-none sm:p-6">
            <div>
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                    Do It With AI Studio
                  </h3>
                  <p className="text-xs text-[#4A6CF7] dark:text-[#93B4FF]">
                    One connected workspace from keyword to distribution
                  </p>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
                  All-in-One
                </span>
              </div>

              <ul className="mt-4 space-y-3">
                {UNIFIED_STUDIO.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-800 dark:text-slate-100 sm:text-[13px]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
              One Brand DNA profile. One synced sitemap. Every article, visual, and social post stays
              consistent automatically.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
