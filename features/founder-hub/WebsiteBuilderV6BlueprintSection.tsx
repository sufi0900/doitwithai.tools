"use client";

import React, { useState } from "react";
import {
  WEBSITE_BUILDER_V6_META,
  WEBSITE_BUILDER_PHASES,
  FOUNDER_DECISIONS,
  PUCK_INTEGRATED_DRAWERS,
  TWO_PATHWAY_ROUTES,
} from "@/lib/founder-hub/website-builder-v6-blueprint";

type BlueprintTab = "phases" | "decisions" | "architecture" | "commits";

export default function WebsiteBuilderV6BlueprintSection() {
  const [expanded, setExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<BlueprintTab>("phases");

  const tabs: { id: BlueprintTab; label: string }[] = [
    { id: "phases", label: "1. V5 & V6 Completed Phases" },
    { id: "decisions", label: "2. Founder Discussion & UX Decisions" },
    { id: "architecture", label: "3. 2-Pathway + 4-Drawer Puck Architecture" },
    { id: "commits", label: "4. Commit Ledger & File Map" },
  ];

  return (
    <section
      data-testid="website-builder-v6-blueprint-section"
      className="bg-slate-950 text-slate-100 border-b border-indigo-500/40"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="overflow-hidden rounded-3xl border border-indigo-500/40 bg-slate-950/90 text-slate-100 shadow-2xl">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-gradient-to-r from-indigo-950/70 via-slate-900 to-slate-950 px-6 py-5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                  LIVE BLUEPRINT · {WEBSITE_BUILDER_V6_META.lastUpdated}
                </span>
                <span className="inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-200">
                  Branch: {WEBSITE_BUILDER_V6_META.branch}
                </span>
                <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-200">
                  {WEBSITE_BUILDER_V6_META.productionBranchPolicy}
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                {WEBSITE_BUILDER_V6_META.title}
              </h2>
              <p className="max-w-3xl text-sm text-slate-300">
                {WEBSITE_BUILDER_V6_META.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-indigo-400 hover:text-white"
            >
              {expanded ? "Collapse Blueprint" : "Expand Blueprint"}
            </button>
          </div>

          {expanded && (
            <div className="space-y-6 p-6">
              {/* Top KPI Strip */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {WEBSITE_BUILDER_V6_META.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      {stat.label}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-white">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">{stat.detail}</div>
                  </div>
                ))}
              </div>

              {/* Tab Bar */}
              <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                        isActive
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab 1: Completed Phases */}
              {activeTab === "phases" && (
                <div className="grid gap-4 md:grid-cols-2">
                  {WEBSITE_BUILDER_PHASES.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                          {item.phase}
                        </span>
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          {item.status} · {item.commit}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                        {item.summary}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.keyFiles.map((file) => (
                          <code
                            key={file}
                            className="rounded bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300"
                          >
                            {file}
                          </code>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 2: Founder Discussion & UX Decisions */}
              {activeTab === "decisions" && (
                <div className="space-y-3">
                  {FOUNDER_DECISIONS.map((dec) => (
                    <div
                      key={dec.id}
                      className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-white">
                          {dec.topic}
                        </h3>
                        <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-indigo-300">
                          {dec.commitRef}
                        </span>
                      </div>
                      <div className="mt-3 grid gap-3 text-xs md:grid-cols-3">
                        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
                          <div className="font-semibold text-amber-300">
                            Founder Feedback
                          </div>
                          <p className="mt-1 text-slate-300">{dec.founderFeedback}</p>
                        </div>
                        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
                          <div className="font-semibold text-rose-300">Root Cause</div>
                          <p className="mt-1 text-slate-300">{dec.rootCause}</p>
                        </div>
                        <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
                          <div className="font-semibold text-emerald-300">
                            Shipped Resolution
                          </div>
                          <p className="mt-1 text-slate-300">{dec.resolution}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 3: 2-Pathway + 4-Drawer Puck Architecture */}
              {activeTab === "architecture" && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Unified 2-Pathway Route Architecture
                    </h3>
                    <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                      {TWO_PATHWAY_ROUTES.map((item) => (
                        <div
                          key={item.route}
                          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                        >
                          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                            {item.pathway}
                          </div>
                          <code className="mt-1 block text-xs font-semibold text-emerald-300">
                            {item.route}
                          </code>
                          <p className="mt-1.5 text-xs text-slate-300">{item.role}</p>
                          <ul className="mt-2 space-y-1 text-[11px] text-slate-400">
                            {item.highlights.map((h) => (
                              <li key={h}>• {h}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      4 V4 Power-Tool Drawers Integrated Directly Inside Puck
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Lazy-loaded via next/dynamic (ssr: false) in ComposableStudioClient.tsx — zero separate 3rd studio, live ComposableSiteDocument binding.
                    </p>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      {PUCK_INTEGRATED_DRAWERS.map((drawer) => (
                        <div
                          key={drawer.id}
                          className="rounded-xl border border-indigo-500/20 bg-slate-900/70 p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-white">
                              {drawer.label} Drawer
                            </span>
                            <code className="rounded bg-slate-950 px-2 py-0.5 text-[11px] text-indigo-300">
                              {drawer.testId}
                            </code>
                          </div>
                          <div className="mt-1 font-mono text-[11px] text-emerald-300">
                            {drawer.component}
                          </div>
                          <p className="mt-2 text-xs text-slate-300">{drawer.purpose}</p>
                          <div className="mt-2 text-[11px] text-slate-400">
                            Binding: {drawer.dataBinding}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 4: Commit Ledger & File Map */}
              {activeTab === "commits" && (
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="min-w-full divide-y divide-slate-800 text-left text-xs">
                    <thead className="bg-slate-900/90 text-slate-300">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Phase</th>
                        <th className="px-4 py-3 font-semibold">Commit</th>
                        <th className="px-4 py-3 font-semibold">Milestone</th>
                        <th className="px-4 py-3 font-semibold">Primary Files</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 bg-slate-950/60">
                      {WEBSITE_BUILDER_PHASES.map((item) => (
                        <tr key={item.id}>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-indigo-300">
                            {item.phase}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-emerald-300">
                            {item.commit}
                          </td>
                          <td className="px-4 py-3 text-slate-200">{item.title}</td>
                          <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                            {item.keyFiles.join(", ")}
                          </td>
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
