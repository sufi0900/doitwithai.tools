"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  FilePenLine,
  Globe,
  KeyRound,
  LayoutDashboard,
  Pause,
  Play,
  Share2,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { STUDIO_EXPLORER_TABS } from "./studio-features-data";
import s from "./studio-features.module.css";

const TAB_ICONS: Record<string, LucideIcon> = {
  "brand-dna": LayoutDashboard,
  keywords: KeyRound,
  writer: FilePenLine,
  "social-email": Share2,
  "seo-workbenches": ShieldCheck,
  "ops-copilot": Bot,
};

function LiveStagePreview({ activeId }: { activeId: string }) {
  if (activeId === "brand-dna") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#0B1222]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-slate-800">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-800 dark:text-slate-200">
            <Globe className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
            northstarops.io
          </span>
          <span className="rounded-full bg-[#5271FF]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#3B5BDB] dark:bg-[#5271FF]/25 dark:text-[#BFD4FF]">
            GSC OAuth + 64 URLs Synced
          </span>
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]">
            <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Brand Voice</p>
            <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">Direct B2B Operator</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]">
            <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">GSC Top Query</p>
            <p className="mt-0.5 font-mono text-xs font-bold text-[#4361EE] dark:text-[#93B4FF]">saas trial churn</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]">
            <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Context Scope</p>
            <p className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">Shared Across 11 Apps</p>
          </div>
        </div>
      </div>
    );
  }

  if (activeId === "keywords") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#0B1222]">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300">
          <span>Sitemap Diff Check</span>
          <span className="font-mono text-[#4361EE] dark:text-[#93B4FF]">6 Net-New · 2 Overlaps Guarded</span>
        </div>
        <div className="mt-2.5 space-y-2">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#0F172A]">
            <span className="font-semibold text-slate-900 dark:text-white">day 3 saas activation email</span>
            <span className="rounded-md bg-[#5271FF]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#3B5BDB] dark:bg-[#5271FF]/25 dark:text-[#BFD4FF]">
              Net-New · 4.8K/mo
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#0F172A]">
            <span className="font-semibold text-slate-900 dark:text-white">b2b onboarding checklist</span>
            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-800 dark:text-amber-300">
              Exists in Sitemap
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (activeId === "writer") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#0B1222]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            Live Editor · Content Score 95/100
          </span>
          <div className="flex items-center gap-1.5">
            <span className="rounded-md bg-[#5271FF] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              WP Gutenberg Push
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300">
              Editable SVG Studio
            </span>
          </div>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 text-xs dark:border-slate-800 dark:bg-[#0F172A]">
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Sitemap Links</p>
            <p className="font-mono font-bold text-[#4361EE] dark:text-[#93B4FF]">5 Verified URLs</p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 text-xs dark:border-slate-800 dark:bg-[#0F172A]">
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Readability</p>
            <p className="font-mono font-bold text-slate-900 dark:text-white">Grade 8 · Clear</p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 text-xs dark:border-slate-800 dark:bg-[#0F172A]">
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Meta Title Fit</p>
            <p className="font-mono font-bold text-slate-900 dark:text-white">532 / 580 px</p>
          </div>
        </div>
      </div>
    );
  }

  if (activeId === "social-email") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#0B1222]">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300">
          <span>1 Article → Native Channel Formats</span>
          <span className="font-mono text-[#4361EE] dark:text-[#93B4FF]">10 Social + Email</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { name: "LinkedIn", ratio: "4:5 Carousel" },
            { name: "Pinterest", ratio: "2:3 Tall Pin" },
            { name: "TikTok", ratio: "9:16 Script" },
            { name: "Newsletter", ratio: "HTML + Header" },
          ].map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center dark:border-slate-800 dark:bg-[#0F172A]"
            >
              <p className="text-xs font-extrabold text-slate-900 dark:text-white">{item.name}</p>
              <p className="mt-0.5 font-mono text-[10px] text-[#4361EE] dark:text-[#93B4FF]">
                {item.ratio}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeId === "seo-workbenches") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#0B1222]">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "On-Page & GEO", val: "91 / 100", pct: 91 },
            { label: "Core Web Vitals", val: "1.6s LCP", pct: 92 },
            { label: "Linkability", val: "84 / 100", pct: 84 },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]"
            >
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="text-slate-600 dark:text-slate-400">{m.label}</span>
                <span className="font-mono text-slate-900 tabular-nums dark:text-white">{m.val}</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div style={{ width: `${m.pct}%` }} className="h-full rounded-full bg-[#5271FF] transition-all duration-700 ease-out" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#0B1222]">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-900 dark:text-white">DoIt AI Strategist · Prompt Vault</span>
        <span className="font-mono text-[11px] font-semibold text-[#4361EE] dark:text-[#93B4FF]">
          950+ Variable Prompts
        </span>
      </div>
      <div className="mt-2.5 rounded-xl border border-slate-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
        Audit{" "}
        <span className="rounded bg-[#5271FF]/15 px-1.5 py-0.5 font-bold text-[#3B5BDB] dark:bg-[#5271FF]/25 dark:text-[#BFD4FF]">
          {"{{target_url}}"}
        </span>{" "}
        against top 5 competitors for{" "}
        <span className="rounded bg-[#5271FF]/15 px-1.5 py-0.5 font-bold text-[#3B5BDB] dark:bg-[#5271FF]/25 dark:text-[#BFD4FF]">
          {"{{primary_keyword}}"}
        </span>{" "}
        and queue calendar brief.
      </div>
    </div>
  );
}

export function StudioSuiteExplorer() {
  const [activeId, setActiveId] = useState<string>(STUDIO_EXPLORER_TABS[0].id);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = STUDIO_EXPLORER_TABS.findIndex((t) => t.id === prev);
        return STUDIO_EXPLORER_TABS[(idx + 1) % STUDIO_EXPLORER_TABS.length].id;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const activeTab =
    STUDIO_EXPLORER_TABS.find((t) => t.id === activeId) || STUDIO_EXPLORER_TABS[0];
  const ActiveIcon = TAB_ICONS[activeTab.id] || LayoutDashboard;

  return (
    <section
      id="suite-explorer"
      className={`${s.sectionAnchor} pt-14 pb-10 sm:pt-20 sm:pb-12`}
      aria-labelledby="suite-explorer-heading"
    >
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className={s.eyebrowPill}>
            <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Studio Architecture</span>
          </div>
          <h2 id="suite-explorer-heading" className={`${s.sectionHeading} mt-3`}>
            Six Connected Layers—Powered by One Website Profile
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Select any layer below to inspect how your Brand DNA, XML sitemap, and Search Console
            data flow through every Studio module without repeating prompts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300"
        >
          {autoPlay ? (
            <>
              <Pause className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
              <span>Auto-Tour Active</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
              <span>Resume Tour</span>
            </>
          )}
        </button>
      </div>

      <div className={`${s.focalFrame} mt-8`}>
        <div className="grid gap-0 overflow-hidden rounded-[23.5px] bg-white lg:grid-cols-12 dark:bg-[#111827]">
          {/* Left Rail */}
          <div
            role="tablist"
            aria-label="Studio workflow layers"
            className="border-b border-slate-200/80 bg-slate-50/90 p-3 sm:p-4 lg:col-span-4 lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-[#0F1523]"
          >
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
              {STUDIO_EXPLORER_TABS.map((tab, idx) => {
                const Icon = TAB_ICONS[tab.id] || LayoutDashboard;
                const selected = tab.id === activeTab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveId(tab.id);
                      setAutoPlay(false);
                    }}
                    className={`relative flex w-full items-start gap-3 overflow-hidden rounded-xl border px-3.5 py-3 text-left transition-all duration-200 ${
                      selected
                        ? "border-[#5271FF]/50 bg-white shadow-sm ring-1 ring-[#5271FF]/15 dark:border-[#7c9aff]/40 dark:bg-[#162035] dark:ring-[#5271FF]/30"
                        : "border-transparent bg-transparent text-slate-600 hover:bg-white/75 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        selected
                          ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/30"
                          : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block font-mono text-[10px] font-bold uppercase tracking-wider ${
                          selected
                            ? "text-[#5271FF] dark:text-[#93b4ff]"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        0{idx + 1} · {tab.badge}
                      </span>
                      <span
                        className={`mt-0.5 block text-xs font-bold sm:text-sm ${
                          selected
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {tab.title}
                      </span>
                    </span>

                    {/* Auto-Tour 5.2s visual progress hairline */}
                    {selected && autoPlay && (
                      <span
                        key={`${tab.id}-progress`}
                        aria-hidden="true"
                        className={`${s.tourProgress} absolute inset-x-0 bottom-0 h-[2px] bg-[#5271FF]`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Stage with Smooth Keyed Panel Reveal */}
          <div
            key={activeTab.id}
            role="tabpanel"
            className={`${s.panelReveal} flex flex-col justify-between p-5 sm:p-8 lg:col-span-8`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-3 py-1 text-xs font-bold text-[#4361EE] dark:border-[#7c9aff]/30 dark:bg-[#5271FF]/20 dark:text-[#b4c6ff]">
                  <ActiveIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeTab.badge}
                </span>
                <div className="flex flex-wrap gap-2">
                  {activeTab.metrics.map((m) => (
                    <span
                      key={m.label}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300"
                    >
                      <span className="text-slate-400 dark:text-slate-500">{m.label}: </span>
                      <strong className="font-mono font-bold text-slate-900 tabular-nums dark:text-white">
                        {m.value}
                      </strong>
                    </span>
                  ))}
                </div>
              </div>

              <h3 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                {activeTab.title}
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-[#4361EE] dark:text-[#93b4ff]">
                {activeTab.tagline}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {activeTab.description}
              </p>

              <div className="mt-5">
                <LiveStagePreview activeId={activeTab.id} />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {activeTab.workflowSteps.map((step, i) => (
                  <div
                    key={step.label}
                    style={{ animationDelay: `${i * 70}ms` }}
                    className={`${s.rowReveal} rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0F1523]`}
                  >
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                      {step.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Included inside Do It With AI Studio · Grounded in your connected Brand DNA
              </p>
              <Link
                href={activeTab.href}
                prefetch={false}
                className="group inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#3B5BE8]"
              >
                <span>{activeTab.ctaLabel}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
