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
      {/* ── PART 1: HONEST EXPORT & HANDOFF FORMATS ─────────────────────── */}
      <section
        aria-labelledby="exports-heading"
        className="rounded-2xl border border-white/[0.09] bg-[#0b1020] p-5 sm:p-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
            <Download className="h-3.5 w-3.5" />
            Portable Exports · Works With Any CMS
          </span>
          <h2
            id="exports-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Export clean, production-ready assets—zero vendor lock-in
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Download your finished article, schema, inline visuals, and 1200×630 Discover banner in
            the exact format your publishing workflow needs.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {REAL_EXPORTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="rounded-xl border border-white/[0.08] bg-[#0e1529] p-4 transition hover:border-indigo-400/40"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-400/25 bg-indigo-500/15 text-indigo-300">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-3 text-xs font-bold text-white sm:text-sm">{item.name}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── PART 2: FRAGMENTED STACK VS. DO IT WITH AI STUDIO ───────────── */}
      <section aria-labelledby="stack-comparison-heading">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
            Workflow Consolidation
          </span>
          <h2
            id="stack-comparison-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl"
          >
            Replace five disconnected content tools with one unified Studio
          </h2>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Left: Fragmented Stack */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b1020] p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-3.5">
              <div>
                <h3 className="text-sm font-bold text-slate-100 sm:text-base">
                  The Fragmented Way
                </h3>
                <p className="text-xs text-slate-400">5 separate tools, constant copy-pasting</p>
              </div>
              <span className="rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-rose-300">
                High Friction
              </span>
            </div>

            <ul className="mt-4 space-y-3">
              {FRAGMENTED_STACK.map((row) => (
                <li
                  key={row.role}
                  className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#070b16] p-3"
                >
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400/80" />
                  <div>
                    <p className="text-xs font-bold text-slate-200">{row.role}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{row.pain}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Do It With AI Studio */}
          <div className="flex flex-col justify-between rounded-2xl border border-indigo-400/35 bg-gradient-to-b from-indigo-500/[0.12] via-[#0c1224] to-[#0b1020] p-5 shadow-[0_24px_70px_-30px_rgba(99,102,241,0.55)] sm:p-6">
            <div>
              <div className="flex items-center justify-between border-b border-white/[0.09] pb-3.5">
                <div>
                  <h3 className="text-sm font-bold text-white sm:text-base">
                    Do It With AI Studio
                  </h3>
                  <p className="text-xs text-indigo-200/80">
                    One connected workspace from keyword to distribution
                  </p>
                </div>
                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-300">
                  All-in-One
                </span>
              </div>

              <ul className="mt-4 space-y-3">
                {UNIFIED_STUDIO.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-100 sm:text-[13px]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.08] px-4 py-3 text-xs font-medium text-emerald-200">
              One Brand DNA profile. One synced sitemap. Every article, visual, and social post stays
              consistent automatically.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
