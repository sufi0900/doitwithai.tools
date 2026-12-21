"use client";

import { useEffect, useState } from "react";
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

        <div className="mx-auto mt-5 max-w-4xl text-center sm:mt-6">
          <span className={s.eyebrowPill}>
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#5271FF] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#5271FF]" />
            </span>
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Do It With AI Studio · Complete Platform Architecture</span>
          </span>

          <h1 id="studio-features-title" className={`${s.heroTitle} mt-4`}>
            One Connected AI SEO Studio From{" "}
            <span className={s.heroAccent}>Research to Multi-Channel Growth</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-[17px] dark:text-slate-300">
            Connect your website once so every module—keyword research, content writing,
            infographics, 10 social channels, WordPress publishing, and live SEO audits—works from
            your real brand voice and live site data.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/studio"
              prefetch={false}
              className="group inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_28px_-10px_rgba(82,113,255,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3B5BE8] hover:shadow-[0_14px_32px_-10px_rgba(82,113,255,0.75)]"
            >
              <span>Open Studio Workspace</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/ai-content-writer"
              prefetch={false}
              className="group inline-flex items-center gap-2 rounded-xl border border-slate-300/90 bg-white/95 px-5 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/55 hover:text-[#4A6CF7] hover:shadow-md dark:border-slate-700 dark:bg-slate-900/85 dark:text-slate-100 dark:hover:border-[#7c9aff]/60 dark:hover:text-[#93b4ff]"
            >
              <span>Explore AI Content Writer</span>
              <ArrowRight
                className="h-4 w-4 opacity-75 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Animated Connected Ecosystem Pipeline */}
        <div className="mx-auto mt-10 max-w-5xl">
          <div className={`${s.surfaceCard} relative rounded-2xl p-4 backdrop-blur-md sm:p-5`}>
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
                    className="group flex items-center gap-3 rounded-xl border border-slate-200/90 bg-white px-3.5 py-3 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/60 hover:shadow-[0_10px_24px_-12px_rgba(82,113,255,0.35)] dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-[#7c9aff]/60"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#5271FF]/10 text-[#4361EE] transition-colors duration-200 group-hover:bg-[#5271FF] group-hover:text-white dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 leading-tight">
                      <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                        {idx + 1}. {node.label}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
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
              className={`${s.surfaceCard} group relative overflow-hidden rounded-2xl px-4 py-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/45`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#5271FF]/70 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              />
              <p className="font-mono text-2xl font-extrabold tracking-tight text-[#5271FF] tabular-nums dark:text-[#7c9aff]">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const NAV_ITEMS = [
  ...STUDIO_JUMP_ITEMS,
  { id: "studio-faq", label: "FAQ", shortLabel: "FAQ" },
];

export function StudioFeaturesSectionNav() {
  const [activeSection, setActiveSection] = useState<string>(NAV_ITEMS[0].id);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  useEffect(() => {
    const sectionEls = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-140px 0px -55% 0px",
        threshold: 0.05,
      }
    );

    sectionEls.forEach((el) => observer.observe(el));

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setScrollProgress(pct);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="sticky top-[72px] z-30 border-b border-slate-200/85 bg-white/92 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#0B101D]/92">
      <div className={s.container}>
        <nav
          aria-label="Studio feature sections"
          className={`${s.noScrollbar} flex items-center gap-1 overflow-x-auto py-2.5 sm:justify-center sm:gap-1.5`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveSection(item.id)}
                aria-current={isActive ? "true" : undefined}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                    : "text-slate-600 hover:bg-[#5271FF]/10 hover:text-[#4361EE] dark:text-slate-300 dark:hover:bg-[#5271FF]/15 dark:hover:text-[#93b4ff]"
                }`}
              >
                {item.shortLabel}
              </a>
            );
          })}
        </nav>
      </div>
      {/* Reading Progress Hairline */}
      <div className="h-[2px] w-full bg-transparent" aria-hidden="true">
        <div
          style={{ width: `${scrollProgress}%` }}
          className="h-full bg-gradient-to-r from-[#5271FF] via-[#4361EE] to-[#0EA5E9] transition-[width] duration-150 ease-out"
        />
      </div>
    </div>
  );
}
