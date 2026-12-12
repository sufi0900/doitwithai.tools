import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CalendarCheck2,
  CheckCircle2,
  FilePenLine,
  FileSearch,
  KeyRound,
  Link2,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  KEYWORD_RESEARCH_PILLARS,
  SEO_WORKBENCHES,
  WORKSPACE_OPS_CARDS,
  WRITER_CAPABILITIES,
} from "./studio-features-data";
import s from "./studio-features.module.css";

const WORKBENCH_ICONS: Record<string, typeof FileSearch> = {
  "on-page": FileSearch,
  technical: ShieldCheck,
  "off-page": Link2,
};

const OPS_ICONS: Record<string, typeof CalendarCheck2> = {
  planner: CalendarCheck2,
  vault: BookOpen,
  copilot: Bot,
  "standalone-tools": Wrench,
};

export function KeywordResearchFeatureSection() {
  return (
    <section
      id="keyword-research"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="keyword-research-heading"
    >
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-col justify-between gap-5 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-end dark:border-slate-800">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-3 py-1 text-xs font-bold text-[#4361EE] dark:border-[#7c9aff]/30 dark:bg-[#5271FF]/20 dark:text-[#b4c6ff]">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              Top-of-Sidebar Discovery Engine
            </span>
            <h2
              id="keyword-research-heading"
              className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
            >
              Keyword Research &amp; Topic Clusters—Without Cannibalization
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Start every content sprint by uncovering net-new search opportunities verified
              against every URL already published on your domain, then ship winners directly to
              Content Writer or Social Studio.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/studio/keywords"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BE8]"
            >
              <span>Open Keyword Research</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/tools/keyword-research-tool"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition-colors hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0F1523] dark:text-slate-200 dark:hover:text-[#93b4ff]"
            >
              <span>Standalone Keyword Tool</span>
              <ArrowRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {KEYWORD_RESEARCH_PILLARS.map((pillar, idx) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 transition-colors hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#0F1523]"
            >
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5271FF] dark:text-[#7c9aff]">
                0{idx + 1} · Discovery Capability
              </span>
              <h3 className="mt-1.5 text-base font-extrabold text-slate-900 dark:text-white">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WriterDeepDiveFeatureSection() {
  return (
    <section
      id="content-writer"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="writer-deep-dive-heading"
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
            Inside the Flagship Content Writer
          </p>
          <h2
            id="writer-deep-dive-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Everything Built Into the E-E-A-T Article &amp; Visual Editor
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Rather than outputting raw unverified prose, Studio&apos;s Content Writer combines live
            SERP research, sitemap internal linking, external citations, inline AI diff editing,
            Infographic Studio V5, and multi-format exports in one distraction-free editor.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/studio/writer"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BE8]"
          >
            <FilePenLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Content Writer</span>
          </Link>
          <Link
            href="/ai-content-writer"
            prefetch={false}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-colors hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:text-[#93b4ff]"
          >
            <span>Full Writer Showcase</span>
            <ArrowRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {WRITER_CAPABILITIES.map((cap) => (
          <article
            key={cap.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all hover:border-[#5271FF]/45 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#7c9aff]/45"
          >
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5271FF] dark:text-[#7c9aff]">
                {cap.eyebrow}
              </p>
              <h3 className="mt-2 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                {cap.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {cap.description}
              </p>
            </div>

            <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
              {cap.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                >
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#7c9aff]"
                    aria-hidden="true"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export function SeoWorkbenchesFeatureSection() {
  return (
    <section
      id="seo-workbenches"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="seo-workbenches-heading"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
          3-Pillar Live SEO Workbenches
        </p>
        <h2
          id="seo-workbenches-heading"
          className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Audit On-Page, Technical &amp; Off-Page SEO on Your Connected Domain
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Every workbench locks to your active website, pulls URLs straight from your synced
          sitemap, auto-saves historical snapshots, and turns audit findings into actionable fixes.
        </p>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {SEO_WORKBENCHES.map((wb) => {
          const Icon = WORKBENCH_ICONS[wb.id] || FileSearch;
          return (
            <article
              key={wb.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all hover:border-[#5271FF]/45 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#7c9aff]/45"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5271FF]/10 text-[#5271FF] dark:bg-[#5271FF]/20 dark:text-[#93b4ff]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {wb.eyebrow}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {wb.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {wb.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {wb.subViews.map((sub) => (
                    <span
                      key={sub}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-700/80 dark:bg-[#0F1523] dark:text-slate-300"
                    >
                      {sub}
                    </span>
                  ))}
                </div>

                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                  {wb.capabilities.map((cap) => (
                    <li
                      key={cap}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#7c9aff]"
                        aria-hidden="true"
                      />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                <Link
                  href={wb.href}
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5271FF] transition-colors hover:text-[#3B5BE8] dark:text-[#93b4ff] dark:hover:text-white"
                >
                  <span>{wb.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function WorkspaceOpsFeatureSection() {
  return (
    <section
      id="workspace-ops"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="workspace-ops-heading"
    >
      <div className="max-w-3xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
          Planning, Prompts, Copilot &amp; Open Tools
        </p>
        <h2
          id="workspace-ops-heading"
          className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Built-In Operations &amp; Ecosystem Tools That Keep Teams Moving
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Beyond core writing and audits, Studio equips you with an Editorial Planner, a 650+
          Prompt Vault, your Brand Strategist copilot, and instant access to 90+ standalone browser
          utilities.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {WORKSPACE_OPS_CARDS.map((card) => {
          const Icon = OPS_ICONS[card.id] || Sparkles;
          return (
            <article
              key={card.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all hover:border-[#5271FF]/45 hover:shadow-md dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#7c9aff]/45"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5271FF]/10 text-[#5271FF] dark:bg-[#5271FF]/20 dark:text-[#93b4ff]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5271FF] dark:text-[#7c9aff]">
                      {card.eyebrow}
                    </p>
                    <h3 className="text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
                      {card.title}
                    </h3>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {card.description}
                </p>

                <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                  {card.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#7c9aff]"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
                <Link
                  href={card.href}
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5271FF] transition-colors hover:text-[#3B5BE8] dark:text-[#93b4ff] dark:hover:text-white"
                >
                  <span>{card.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function StudioFeaturesClosingCta() {
  return (
    <section
      className="mt-16 sm:mt-24"
      aria-labelledby="studio-closing-cta-heading"
    >
      <div className="overflow-hidden rounded-3xl border border-[#5271FF]/30 bg-gradient-to-br from-[#5271FF] via-[#4A6CF7] to-[#3652DB] p-8 text-white shadow-xl shadow-[#5271FF]/20 sm:p-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Ready Inside Your Browser
            </span>
            <h2
              id="studio-closing-cta-heading"
              className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl"
            >
              Experience the Complete Do It With AI Studio Workflow
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-indigo-100 sm:text-base">
              Connect your domain in seconds or start directly with Quick Article mode. Research
              net-new topics, write E-E-A-T authority drafts, design infographics, and distribute
              across all 10 social channels from one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/studio"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-[#3B5BE8] shadow-md transition-all hover:-translate-y-0.5 hover:bg-slate-50"
            >
              <span>Launch Studio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/tools"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <span>Browse 90+ Free Tools</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
