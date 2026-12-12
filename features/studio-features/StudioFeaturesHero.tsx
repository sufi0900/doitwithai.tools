import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  STUDIO_JUMP_ITEMS,
  STUDIO_PROOF_STATS,
} from "./studio-features-data";
import s from "./studio-features.module.css";

export function StudioFeaturesHero() {
  return (
    <section className={s.hero} aria-labelledby="studio-features-title">
      <div className={`${s.container} ${s.heroInner}`}>
        <nav aria-label="Breadcrumb" className={s.breadcrumb}>
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Studio Features</span>
        </nav>

        <div className="mx-auto mt-4 max-w-4xl text-center sm:mt-5">
          <span className={s.shineBadge}>
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Do It With AI Studio · Complete Feature Architecture
          </span>

          <h1 id="studio-features-title" className={`${s.heroTitle} mt-4`}>
            Every Tool You Need to Research, Write,{" "}
            <span className={s.heroAccent}>Distribute &amp; Audit</span> in One Studio
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Connect your website once. Studio syncs your Brand DNA and live XML sitemap across
            cannibalization-free keyword research, E-E-A-T article writing, Infographic Studio V5,
            10 native social &amp; video channels, email newsletters, and three live SEO workbenches.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/studio"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#5271FF]/25 transition-all hover:-translate-y-0.5 hover:bg-[#3B5BE8]"
            >
              <span>Open Studio Workspace</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/ai-content-writer"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300/90 bg-white/90 px-5 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition-all hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-[#7c9aff]/60 dark:hover:text-[#93b4ff]"
            >
              <span>See AI Content Writer</span>
              <ArrowRight className="h-4 w-4 opacity-75" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Proof Metrics Strip */}
        <div className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-3 sm:mt-9 sm:grid-cols-3 lg:grid-cols-5">
          {STUDIO_PROOF_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200/90 bg-white/85 px-4 py-3.5 text-center shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-[#111827]/85"
            >
              <p className="text-2xl font-extrabold tracking-tight text-[#5271FF] dark:text-[#7c9aff]">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StudioFeaturesSectionNav() {
  return (
    <div className="sticky top-[72px] z-30 border-b border-slate-200/85 bg-white/85 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#0B101D]/85">
      <div className={s.container}>
        <nav
          aria-label="Studio feature sections"
          className="flex items-center gap-1 overflow-x-auto py-2.5 sm:justify-center sm:gap-1.5"
        >
          {STUDIO_JUMP_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-[#5271FF]/10 hover:text-[#4361EE] dark:text-slate-300 dark:hover:bg-[#5271FF]/15 dark:hover:text-[#93b4ff]"
            >
              {item.shortLabel}
            </a>
          ))}
          <a
            href="#studio-faq"
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-[#5271FF]/10 hover:text-[#4361EE] dark:text-slate-300 dark:hover:bg-[#5271FF]/15 dark:hover:text-[#93b4ff]"
          >
            FAQ
          </a>
        </nav>
      </div>
    </div>
  );
}
