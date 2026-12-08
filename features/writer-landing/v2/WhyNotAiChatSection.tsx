import React from "react";

const COMPARISON_ROWS = [
  {
    dimension: "Site & Brand Context",
    generic: "Starts from a blank prompt with no awareness of your domain, voice, or existing pages.",
    studio: "Connects your live sitemap, Brand DNA, and Author Authority Profile automatically before drafting.",
  },
  {
    dimension: "Internal & External Linking",
    generic: "Produces unlinked walls of text or invents dead URLs that require manual fact-checking.",
    studio: "Weaves contextual internal links from your real sitemap alongside verified authoritative external sources.",
  },
  {
    dimension: "Author Control & Language",
    generic: "Forces rigid templates or ignores nuanced structural instructions mid-article.",
    studio: "Accepts natural-language Author Directives in English, Hindi, Urdu, or any language and obeys them first.",
  },
  {
    dimension: "Google E-E-A-T Scoring",
    generic: "No visibility into whether an article satisfies Experience, Expertise, Authority, or Trust.",
    studio: "Unified 90-pt Core SEO + 10-pt 4-pillar E-E-A-T score with a flat Human-Reviewed polish indicator.",
  },
  {
    dimension: "Visuals & Distribution",
    generic: "Outputs raw Markdown text only—leaving images, banners, and social posts to separate tools.",
    studio: "Generates realistic AI photography, editable SVG infographics, 1200×630 covers, and multi-channel kits.",
  },
];

const EEAT_PILLARS = [
  {
    code: "01",
    pillar: "Experience",
    weight: "3 pts",
    detail: "First-hand directives, real examples, and native-language Author Prompts grounded in the brief.",
  },
  {
    code: "02",
    pillar: "Expertise",
    weight: "2 pts",
    detail: "Connected Author Authority Profile (name, credentials, niche angle) paired with your Brand DNA.",
  },
  {
    code: "03",
    pillar: "Authoritativeness",
    weight: "2 pts",
    detail: "Live SERP competitor benchmarking, topical NLP depth, and real sitemap internal linking.",
  },
  {
    code: "04",
    pillar: "Trustworthiness",
    weight: "3 pts",
    detail: "Authoritative external citations, verification ledger, and flat Human-Reviewed editorial polish.",
  },
];

export function WhyNotAiChatSection({ summary }: { summary: string }) {
  return (
    <section aria-labelledby="writer-summary" className="my-16 sm:my-24">
      <div className="max-w-3xl">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A6CF7] dark:text-[#93B4FF]">
          Editorial Architecture · Google E-E-A-T
        </p>
        <h2
          id="writer-summary"
          className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          Built like an editorial newsroom, not a blank prompt box.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          {summary}
        </p>
      </div>

      {/* Minimalist High-Contrast Architectural Comparison Table (Zero Red/Green AI Fluff) */}
      <div className="mt-9 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0E1525]">
        <div className="hidden grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.15fr)] border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-400 md:grid">
          <div className="px-6 py-3.5">Capability</div>
          <div className="border-l border-slate-200 px-6 py-3.5 dark:border-slate-800">
            Standard AI Chat
          </div>
          <div className="border-l border-slate-200 bg-[#5271FF]/[0.05] px-6 py-3.5 text-[#3B5BE8] dark:border-slate-800 dark:bg-[#5271FF]/[0.1] dark:text-[#93B4FF]">
            Do It With AI Studio
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {COMPARISON_ROWS.map((row) => (
            <div
              key={row.dimension}
              className="grid grid-cols-1 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.15fr)]"
            >
              <div className="px-5 pt-4 pb-1 text-xs font-bold text-slate-900 dark:text-white md:px-6 md:py-4.5 md:text-[13px]">
                {row.dimension}
              </div>
              <div className="px-5 py-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400 md:border-l md:border-slate-200 md:px-6 md:py-4.5 dark:md:border-slate-800">
                <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-slate-400 md:hidden">
                  Standard AI Chat
                </span>
                {row.generic}
              </div>
              <div className="bg-[#5271FF]/[0.03] px-5 pt-1.5 pb-4 text-xs font-medium leading-relaxed text-slate-800 dark:bg-[#5271FF]/[0.06] dark:text-slate-100 md:border-l md:border-slate-200 md:px-6 md:py-4.5 dark:md:border-slate-800">
                <span className="mb-0.5 block font-mono text-[10px] uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF] md:hidden">
                  Do It With AI Studio
                </span>
                {row.studio}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clean Monochrome 4-Pillar E-E-A-T Architectural Row */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {EEAT_PILLARS.map((item) => (
          <div
            key={item.pillar}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                {item.code}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                {item.weight}
              </span>
            </div>
            <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
              {item.pillar}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
