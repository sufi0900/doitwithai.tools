import Link from "next/link";
import {
  ArrowRight,
  FilePenLine,
  Globe,
  KeyRound,
  Layers,
  Share2,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  STUDIO_JUMP_ITEMS,
  STUDIO_PROOF_STATS,
} from "./studio-features-data";
import s from "./studio-features.module.css";

interface PipelineNode {
  label: string;
  sub: string;
  href: string;
  icon: LucideIcon;
}

const PIPELINE_NODES: PipelineNode[] = [
  { label: "Website DNA", sub: "Sitemap + GSC", href: "#suite-explorer", icon: Globe },
  { label: "Keywords", sub: "Net-New Diff", href: "#keyword-research", icon: KeyRound },
  { label: "AI Writer", sub: "Draft + SVG", href: "#content-writer", icon: FilePenLine },
  { label: "10 Channels", sub: "Social + Email", href: "#social-studio", icon: Share2 },
  { label: "WP & Audits", sub: "1-Click Live", href: "#integrations", icon: ShieldCheck },
];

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
          <span className={s.eyebrowPill}>
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Do It With AI Studio · Complete Platform Architecture
          </span>

          <h1 id="studio-features-title" className={`${s.heroTitle} mt-4`}>
            One Connected AI SEO Studio From{" "}
            <span className={s.heroAccent}>Research to Multi-Channel Growth</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Connect your website once so every module—keyword research, content writing,
            infographics, 10 social channels, WordPress publishing, and live SEO audits—works from
            your real brand voice and live site data.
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
              <span>Explore AI Content Writer</span>
              <ArrowRight className="h-4 w-4 opacity-75" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Animated Connected Ecosystem Pipeline */}
        <div className="mx-auto mt-9 max-w-5xl">
          <div className="relative rounded-2xl border border-slate-200/90 bg-white/85 p-4 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-[#111827]/85 sm:p-5">
            {/* Desktop 60fps Animated SVG Backbone */}
            <div
              className="pointer-events-none absolute inset-x-14 top-1/2 hidden -translate-y-1/2 lg:block"
              aria-hidden="true"
            >
              <svg viewBox="0 0 800 12" fill="none" className="h-3 w-full" preserveAspectRatio="none">
                <line
                  x1="0"
                  y1="6"
                  x2="800"
                  y2="6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  className="text-slate-300 dark:text-slate-700"
                />
                <line
                  x1="0"
                  y1="6"
                  x2="800"
                  y2="6"
                  stroke="#5271FF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className={s.conduitFlow}
                />
              </svg>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {PIPELINE_NODES.map((node, idx) => {
                const Icon = node.icon;
                return (
                  <a
                    key={node.label}
                    href={node.href}
                    className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 transition hover:border-[#5271FF]/60 hover:shadow-sm dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-[#7c9aff]/60"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#5271FF]/10 text-[#4361EE] transition group-hover:bg-[#5271FF] group-hover:text-white dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 leading-tight">
                      <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                        {idx + 1}. {node.label}
                      </p>
                      <p className="truncate font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {node.sub}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Proof Metrics Strip */}
        <div className="mx-auto mt-5 grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {STUDIO_PROOF_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200/90 bg-white/85 px-4 py-3.5 text-center shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-[#111827]/85"
            >
              <p className="font-mono text-2xl font-extrabold tracking-tight text-[#5271FF] dark:text-[#7c9aff]">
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
    <div className="sticky top-[72px] z-30 border-b border-slate-200/85 bg-white/90 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#0B101D]/90">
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
