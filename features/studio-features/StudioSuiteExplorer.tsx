"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  FilePenLine,
  KeyRound,
  LayoutDashboard,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { STUDIO_EXPLORER_TABS } from "./studio-features-data";
import s from "./studio-features.module.css";

const TAB_ICONS: Record<string, typeof LayoutDashboard> = {
  "brand-dna": LayoutDashboard,
  keywords: KeyRound,
  writer: FilePenLine,
  "social-email": Share2,
  "seo-workbenches": ShieldCheck,
  "ops-copilot": Bot,
};

export function StudioSuiteExplorer() {
  const [activeId, setActiveId] = useState<string>(STUDIO_EXPLORER_TABS[0].id);
  const activeTab =
    STUDIO_EXPLORER_TABS.find((t) => t.id === activeId) ||
    STUDIO_EXPLORER_TABS[0];
  const ActiveIcon = TAB_ICONS[activeTab.id] || LayoutDashboard;

  return (
    <section
      id="suite-explorer"
      className={`${s.sectionAnchor} mt-12 sm:mt-16`}
      aria-labelledby="suite-explorer-heading"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
          Interactive Studio Architecture
        </p>
        <h2
          id="suite-explorer-heading"
          className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          One Connected System—From Brand DNA to Multi-Channel Publishing
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Select any workflow layer below to see how your connected website context flows across
          every Studio module without repeating prompts.
        </p>
      </div>

      <div className={`${s.focalFrame} mt-8`}>
        <div className="grid gap-0 overflow-hidden rounded-[22.5px] bg-white lg:grid-cols-12 dark:bg-[#111827]">
          {/* Left Rail: Interactive Module Selector */}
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
                    onClick={() => setActiveId(tab.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-all ${
                      selected
                        ? "border-[#5271FF]/40 bg-white shadow-sm ring-1 ring-[#5271FF]/20 dark:border-[#7c9aff]/40 dark:bg-[#162035] dark:ring-[#5271FF]/30"
                        : "border-transparent bg-transparent text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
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
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider ${
                            selected
                              ? "text-[#5271FF] dark:text-[#93b4ff]"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          0{idx + 1} · {tab.badge}
                        </span>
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
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Stage: Active Module Deep Preview */}
          <div
            role="tabpanel"
            className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-8"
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
                      <span className="text-slate-400 dark:text-slate-500">
                        {m.label}:{" "}
                      </span>
                      <strong className="font-bold text-slate-900 dark:text-white">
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
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {activeTab.description}
              </p>

              {/* 3-Step Workflow Bar */}
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {activeTab.workflowSteps.map((step) => (
                  <div
                    key={step.label}
                    className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#0F1523]"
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

              {/* Key Highlights */}
              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {activeTab.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#5271FF] dark:text-[#7c9aff]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Included inside Do It With AI Studio · Works with your connected Brand DNA
              </p>
              <Link
                href={activeTab.href}
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BE8]"
              >
                <span>{activeTab.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
