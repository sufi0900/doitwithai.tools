"use client";

import React, { useState } from "react";
import {
  PLATFORM_UPDATES_DEC_2026_META,
  DEC_2026_SPRINTS,
  DEC_2026_DECISIONS,
  DEC_2026_R2_INCIDENT_TIMELINE,
  DEC_2026_COMMIT_LEDGER,
} from "@/lib/founder-hub/platform-updates-dec-2026";

type UpdatesTab = "sprints" | "decisions" | "r2-cdn" | "commits";

export default function PlatformUpdatesDec2026Section() {
  const [expanded, setExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<UpdatesTab>("sprints");

  const sprintNumbers = DEC_2026_SPRINTS.map((s) => s.sprintNumber);
  const minSprint = sprintNumbers.length ? Math.min(...sprintNumbers) : 20;
  const maxSprint = sprintNumbers.length ? Math.max(...sprintNumbers) : 35;

  const tabs: { id: UpdatesTab; label: string }[] = [
    { id: "sprints", label: `1. Shipped Sprints (${minSprint}–${maxSprint})` },
    { id: "decisions", label: "2. Architecture & Security Decisions" },
    { id: "r2-cdn", label: "3. R2 CDN Migration & Hotlink Fix" },
    { id: "commits", label: `4. Commit Ledger (through ${PLATFORM_UPDATES_DEC_2026_META.lastUpdated})` },
  ];

  return (
    <section
      data-testid="platform-updates-dec-2026-section"
      className="bg-slate-950 text-slate-100 border-b border-emerald-500/40"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="overflow-hidden rounded-3xl border border-emerald-500/40 bg-slate-950/90 text-slate-100 shadow-2xl">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-gradient-to-r from-emerald-950/70 via-slate-900 to-slate-950 px-6 py-5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                  LATEST LOG · {PLATFORM_UPDATES_DEC_2026_META.lastUpdated}
                </span>
                <span className="inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-200">
                  Branch: {PLATFORM_UPDATES_DEC_2026_META.branch}
                </span>
                <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-200">
                  {PLATFORM_UPDATES_DEC_2026_META.productionBranchPolicy}
                </span>
                <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-xs font-mono text-slate-300">
                  {PLATFORM_UPDATES_DEC_2026_META.docPath}
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                {PLATFORM_UPDATES_DEC_2026_META.title}
              </h2>
              <p className="max-w-4xl text-sm text-slate-300">
                {PLATFORM_UPDATES_DEC_2026_META.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400/50 hover:text-white transition"
            >
              {expanded ? "Collapse Log" : "Expand Log"}
            </button>
          </div>

          {expanded && (
            <div className="p-6 space-y-6">
              {/* KPI Strip */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {PLATFORM_UPDATES_DEC_2026_META.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      {kpi.label}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-white">{kpi.value}</p>
                    <p className="mt-1 text-xs text-emerald-300">{kpi.note}</p>
                  </div>
                ))}
              </div>

              {/* Tab Switcher */}
              <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/50"
                          : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab 1: Shipped Sprints */}
              {activeTab === "sprints" && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {DEC_2026_SPRINTS.map((sprint) => (
                    <article
                      key={sprint.sprintNumber}
                      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300">
                            Sprint {sprint.sprintNumber}
                          </span>
                          <span className="text-xs font-mono text-slate-400">{sprint.date}</span>
                          <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                            {sprint.category}
                          </span>
                        </div>
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          {sprint.status}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-white">{sprint.title}</h3>
                      <p className="text-sm text-slate-300">{sprint.summary}</p>
                      <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                        {sprint.highlights.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-1.5">
                        {sprint.commits.map((sha) => (
                          <span
                            key={sha}
                            className="rounded bg-slate-950 border border-slate-800 px-2 py-0.5 font-mono text-[11px] text-emerald-300"
                          >
                            {sha}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* Tab 2: Architecture & Security Decisions */}
              {activeTab === "decisions" && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {DEC_2026_DECISIONS.map((item) => (
                    <div
                      key={item.area}
                      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                          {item.area}
                        </span>
                        <span className="text-xs font-mono text-slate-400">{item.date}</span>
                      </div>
                      <p className="text-sm font-semibold text-white">{item.decision}</p>
                      <p className="text-xs text-slate-300">{item.rationale}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 3: R2 CDN & Hotlink Incident */}
              {activeTab === "r2-cdn" && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {DEC_2026_R2_INCIDENT_TIMELINE.map((item) => (
                    <div
                      key={item.step}
                      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-1.5"
                    >
                      <h3 className="text-sm font-bold text-emerald-300">{item.step}</h3>
                      <p className="text-xs leading-relaxed text-slate-300">{item.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 4: Commit Ledger */}
              {activeTab === "commits" && (
                <div className="overflow-x-auto rounded-2xl border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3">Commit</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Scope</th>
                        <th className="px-4 py-3">Summary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 bg-slate-950/60 text-slate-200">
                      {DEC_2026_COMMIT_LEDGER.map((row) => (
                        <tr key={row.sha} className="hover:bg-slate-900/50">
                          <td className="px-4 py-2.5 font-mono text-emerald-300">{row.sha}</td>
                          <td className="px-4 py-2.5 font-mono text-slate-400">{row.date}</td>
                          <td className="px-4 py-2.5 font-semibold text-indigo-300">{row.scope}</td>
                          <td className="px-4 py-2.5 text-slate-300">{row.summary}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
