import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileText,
  Globe2,
  Image as ImageIcon,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const SEARCH_SURFACES = [
  "Google Search",
  "AI Overviews",
  "ChatGPT Search",
  "Perplexity",
  "Claude",
  "Bing Copilot",
];

const SOCIAL_CHANNELS = [
  "LinkedIn",
  "X / Twitter",
  "YouTube",
  "TikTok",
  "Instagram",
  "Newsletter",
  "Facebook",
  "Threads",
  "Reddit",
  "Pinterest",
];

const WORKBENCH_SCORES = [
  { label: "On-Page SEO & Entities", score: 96, barClass: "w-[96%] bg-[#5271FF]" },
  { label: "Technical & Core Web Vitals", score: 94, barClass: "w-[94%] bg-emerald-500" },
  { label: "Off-Page & Authority Signals", score: 91, barClass: "w-[91%] bg-indigo-500" },
];

export default function HomeStudioPillars() {
  return (
    <section
      id="studio-pillars"
      aria-labelledby="studio-pillars-title"
      className="relative border-b border-slate-200/90 bg-[#f4f7fc] py-16 sm:py-20 lg:py-24 dark:border-slate-800/80 dark:bg-[#0D1527]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.1em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>One Connected Studio</span>
            </p>
            <h2
              id="studio-pillars-title"
              className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[36px] lg:leading-[1.15] dark:text-white"
            >
              Everything you need to plan, write, audit, and distribute authority content
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-300">
              Replace disconnected chat tabs, manual SEO spreadsheets, and stock-photo
              workarounds with one workspace synced to your Brand DNA and live sitemap.
            </p>
          </div>
          <Link
            href="/studio"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#4361EE] transition hover:text-[#2E5CE0] dark:text-[#9aabff] dark:hover:text-white"
          >
            <span>Explore the full Studio</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 12-Column Asymmetric Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Pillar 1 (Wide 7-col): Flagship AI Content Writer */}
          <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-300/90 bg-white p-6 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.16)] transition hover:border-[#5271FF]/60 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-[#111827] dark:shadow-[0_18px_42px_-20px_rgba(0,0,0,0.65)] dark:hover:border-[#5271FF]/50">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF]/10 px-3 py-1.5 text-xs font-bold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#a8b8ff]">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Flagship AI Content Writer</span>
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                  90-pt SEO + 10-pt E-E-A-T
                </span>
              </div>

              <h3 className="mt-5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Write search-backed articles grounded in your Brand DNA and real sitemap links
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-[15px] dark:text-slate-300">
                Draft long-form, human-reviewed content with live SERP intelligence,
                author credentials, real-time E-E-A-T scoring, realistic AI photography,
                and editable SVG infographics inside one editor.
              </p>

              {/* Compact Visual Capability Strip */}
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-[#0B1221]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <ShieldCheck className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                    <span>Brand DNA Sync</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Internal sitemap URLs &amp; author tone woven in automatically.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-[#0B1221]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <ImageIcon className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                    <span>Visual Studio</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    1200×630 covers, AI editorial photos &amp; custom SVG charts.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-[#0B1221]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>Inline Article AI</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    1-click section rewrites with transparent diff previews.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-2">
              <Link
                href="/ai-content-writer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#3B6EF5] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#2E5CE0]"
              >
                <span>Explore AI Content Writer</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Pillar 2 (5-col): Unified SEO Workbenches */}
          <article className="flex flex-col justify-between rounded-3xl border border-slate-300/90 bg-white p-6 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.16)] transition hover:border-[#5271FF]/60 sm:p-8 lg:col-span-5 dark:border-slate-800 dark:bg-[#111827] dark:shadow-[0_18px_42px_-20px_rgba(0,0,0,0.65)] dark:hover:border-[#5271FF]/50">
            <div>
              <span className="inline-flex items-center gap-2 rounded-xl bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                <span>3 Unified SEO Workbenches</span>
              </span>

              <h3 className="mt-5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Audit On-Page, Technical &amp; Off-Page SEO in real time
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Inspect live URLs for metadata pixel widths, JSON-LD schema, Core Web
                Vitals, heading structure, and authority gaps from one dashboard.
              </p>

              {/* Clean Score Preview Widget */}
              <div className="mt-5 space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#0B1221]">
                {WORKBENCH_SCORES.map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-800 dark:text-slate-200">
                        {item.label}
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {item.score}/100
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div className={`h-full rounded-full ${item.barClass}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-2">
              <Link
                href="/studio"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4361EE] transition hover:text-[#2E5CE0] dark:text-[#9aabff] dark:hover:text-white"
              >
                <span>Open SEO Workbenches</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Pillar 3 (5-col): 10-Channel Social & Distribution Studio */}
          <article className="flex flex-col justify-between rounded-3xl border border-slate-300/90 bg-white p-6 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.16)] transition hover:border-[#5271FF]/60 sm:p-8 lg:col-span-5 dark:border-slate-800 dark:bg-[#111827] dark:shadow-[0_18px_42px_-20px_rgba(0,0,0,0.65)] dark:hover:border-[#5271FF]/50">
            <div>
              <span className="inline-flex items-center gap-2 rounded-xl bg-sky-500/10 px-3 py-1.5 text-xs font-bold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>10-Channel Distribution Studio</span>
              </span>

              <h3 className="mt-5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Turn one authority article into a full multi-channel campaign
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Repurpose any finished draft into platform-native threads, carousels,
                short-form video scripts, and newsletter editions without re-explaining
                your brand.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {SOCIAL_CHANNELS.map((channel) => (
                  <span
                    key={channel}
                    className="rounded-lg border border-slate-300/80 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700/80 dark:bg-[#0B1221] dark:text-slate-200"
                  >
                    {channel}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-2">
              <Link
                href="/studio"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4361EE] transition hover:text-[#2E5CE0] dark:text-[#9aabff] dark:hover:text-white"
              >
                <span>Try Social &amp; Email Studio</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Pillar 4 (Wide 7-col): Built for Google Search & AI Citations */}
          <article className="flex flex-col justify-between rounded-3xl border border-slate-300/90 bg-white p-6 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.16)] transition hover:border-[#5271FF]/60 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-[#111827] dark:shadow-[0_18px_42px_-20px_rgba(0,0,0,0.65)] dark:hover:border-[#5271FF]/50">
            <div>
              <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <Globe2 className="h-4 w-4" aria-hidden="true" />
                <span>2027 Search Readiness · SEO + AEO + GEO</span>
              </span>

              <h3 className="mt-5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                Engineered to rank on Google and get cited across every AI search engine
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-[15px] dark:text-slate-300">
                Modern visibility requires both classic organic rankings and clear,
                verifiable answer blocks that generative engines trust and cite. Every
                Studio workflow structures your entities, schema, and claims for both.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {SEARCH_SURFACES.map((surface) => (
                  <div
                    key={surface}
                    className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/90 px-3.5 py-2.5 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-[#0B1221] dark:text-slate-100"
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-[#5271FF]"
                    />
                    <span>{surface}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/ai-content-writer"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4361EE] transition hover:text-[#2E5CE0] dark:text-[#9aabff] dark:hover:text-white"
              >
                <span>See how E-E-A-T scoring works</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/ai-seo"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                <span>Read SEO &amp; AI Search guides</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
