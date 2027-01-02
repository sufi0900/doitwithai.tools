"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CalendarDays,
  Cpu,
  FileText,
  Globe,
  KeyRound,
  Layers,
  Link2,
  type LucideIcon,
  Search,
  Share2,
} from "lucide-react";
import {
  SAMPLE_SITES,
  SEO_AUDIT_ITEMS,
  STUDIO_KEYWORDS,
  type SeoWorkbenchKey,
  type StudioSimTabId,
} from "./studioSimulatorData";
import {
  StudioBrandDnaTab,
  StudioContentWriterTab,
  StudioKeywordResearchTab,
} from "./StudioSimPrimaryTabs";
import {
  StudioOffPageSeoTab,
  StudioOnPageSeoTab,
  StudioTechnicalSeoTab,
} from "./StudioSimSeoWorkbenches";
import {
  StudioCopilotTab,
  StudioEditorialPlannerTab,
  StudioSocialHubTab,
} from "./StudioSimGrowthTabs";

interface NavGroup {
  heading: string;
  items: Array<{
    id: StudioSimTabId;
    label: string;
    shortLabel: string;
    icon: LucideIcon;
    badge?: string;
  }>;
}

const STUDIO_NAV_GROUPS: NavGroup[] = [
  {
    heading: "Core Workspace",
    items: [
      { id: "brand", label: "Brand DNA & Site", shortLabel: "Brand DNA", icon: Globe },
      { id: "keywords", label: "Keyword Research", shortLabel: "Keywords", icon: KeyRound },
      { id: "writer", label: "AI Content Writer", shortLabel: "Writer", icon: FileText },
    ],
  },
  {
    heading: "SEO Workbenches",
    items: [
      { id: "onpage", label: "On-Page SEO", shortLabel: "On-Page", icon: Search },
      { id: "technical", label: "Technical SEO", shortLabel: "Technical", icon: Cpu },
      { id: "offpage", label: "Off-Page SEO", shortLabel: "Off-Page", icon: Link2 },
    ],
  },
  {
    heading: "Growth & AI",
    items: [
      { id: "distribution", label: "Guided Social Studio", shortLabel: "Social Studio", icon: Share2 },
      { id: "planner", label: "Editorial Planner", shortLabel: "Planner", icon: CalendarDays },
      { id: "copilot", label: "Studio Copilot", shortLabel: "Copilot", icon: Bot, badge: "AI" },
    ],
  },
];

const ALL_NAV_ITEMS = STUDIO_NAV_GROUPS.flatMap((g) => g.items);

export default function HomeStudioInteractiveSimulator() {
  const [activeTab, setActiveTab] = useState<StudioSimTabId>("writer");

  // Brand DNA state
  const [selectedSiteId, setSelectedSiteId] = useState<string>(SAMPLE_SITES[0].id);
  const [syncedCustomDomain, setSyncedCustomDomain] = useState<string | null>(null);

  // Keyword & Writer shared state
  const [queuedKeywords, setQueuedKeywords] = useState<string[]>([
    STUDIO_KEYWORDS[0].keyword,
    STUDIO_KEYWORDS[1].keyword,
  ]);
  const [activeTopic, setActiveTopic] = useState<string>(STUDIO_KEYWORDS[0].keyword);
  const [writerScore, setWriterScore] = useState<number>(88);

  // SEO Workbenches state
  const [fixedIssueIds, setFixedIssueIds] = useState<string[]>([]);

  const activeSite = useMemo(
    () => SAMPLE_SITES.find((s) => s.id === selectedSiteId) ?? SAMPLE_SITES[0],
    [selectedSiteId],
  );
  const displayDomain = syncedCustomDomain ?? activeSite.domain;

  const siteHealthScore = useMemo(() => {
    const earned = SEO_AUDIT_ITEMS.reduce(
      (sum, item) => sum + (fixedIssueIds.includes(item.id) ? item.scoreBoost : 0),
      0,
    );
    return Math.min(99, 68 + earned);
  }, [fixedIssueIds]);

  function toggleKeyword(kw: string) {
    setQueuedKeywords((prev) =>
      prev.includes(kw) ? prev.filter((item) => item !== kw) : [kw, ...prev],
    );
  }

  function handleWriteKeyword(kw: string) {
    if (!queuedKeywords.includes(kw)) {
      setQueuedKeywords((prev) => [kw, ...prev]);
    }
    setActiveTopic(kw);
    setActiveTab("writer");
  }

  function toggleFixIssue(id: string) {
    setFixedIssueIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function fixAllInWorkbench(workbench: SeoWorkbenchKey) {
    const ids = SEO_AUDIT_ITEMS.filter((i) => i.workbench === workbench).map((i) => i.id);
    setFixedIssueIds((prev) => Array.from(new Set([...prev, ...ids])));
  }

  return (
    <section
      id="studio-simulator"
      aria-labelledby="studio-simulator-heading"
      className="border-b border-slate-200/90 bg-[#F6F8FD] py-16 sm:py-22 dark:border-slate-800/80 dark:bg-[#090F1E]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#4A6CF7] dark:text-[#93B4FF]">
            Interactive Studio Sandbox · All 9 Modules Connected
          </p>
          <h2
            id="studio-simulator-heading"
            className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Test-drive the full Do It With AI Studio{" "}
            <span className="text-[#5271FF] dark:text-[#7C9AFF]">before you sign up</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Click through every real workspace—Brand DNA, Keyword Research, the live rich-text AI
            Content Writer, On-Page, Technical &amp; Off-Page SEO, Guided Social Studio, Planner,
            and Copilot.
          </p>
        </div>

        {/* Authentic Studio Application Shell */}
        <div className="mt-10 overflow-hidden rounded-[22px] border border-slate-300/80 bg-white shadow-[0_26px_70px_-20px_rgba(15,23,42,0.18),0_4px_18px_-4px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.04] dark:border-slate-800 dark:bg-[#0B1222] dark:shadow-[0_30px_90px_-20px_rgba(0,0,0,0.65)] dark:ring-white/[0.04]">
          {/* Window Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/95 bg-slate-50/95 px-4 py-3 dark:border-slate-800/90 dark:bg-[#0F172A]/95">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-tight text-slate-900 dark:text-white">
                <Layers className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                Do It With AI · Studio
              </span>
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {displayDomain} · {activeSite.urlsSynced} URLs synced
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#4A6CF7] md:inline-flex dark:text-[#93B4FF]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" />
                9 Connected Modules
              </span>
              <Link
                href="/studio"
                className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#415FE8]"
              >
                <span>Open Real Studio</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 9-Module Left Sidebar + Fixed-Height Interactive Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-[232px_1fr]">
            {/* Mobile Horizontal Rail */}
            <div className="flex gap-1.5 overflow-x-auto border-b border-slate-200/95 bg-slate-50/85 p-2.5 lg:hidden dark:border-slate-800/90 dark:bg-[#0D1526]/90">
              {ALL_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-[#5271FF] text-white shadow-sm"
                        : "text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Desktop Grouped Studio Left Rail */}
            <aside className="hidden flex-col gap-3.5 border-r border-slate-200/95 bg-slate-50/85 p-3 lg:flex dark:border-slate-800/90 dark:bg-[#0D1526]/90">
              {STUDIO_NAV_GROUPS.map((group) => (
                <div key={group.heading} className="space-y-1">
                  <p className="px-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    {group.heading}
                  </p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveTab(item.id)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                          active
                            ? "bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                            : "text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{item.label}</span>
                        </span>
                        {item.badge && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                              active
                                ? "bg-white/20 text-white"
                                : "bg-[#5271FF]/12 text-[#4A6CF7] dark:bg-[#5271FF]/25 dark:text-[#93B4FF]"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}

              {/* Compact Live Telemetry Card */}
              <div className="mt-auto rounded-xl border border-slate-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0B1222]">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  Live Studio Metrics
                </p>
                <div className="mt-2.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                    <span>Queued topics</span>
                    <span className="font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                      {queuedKeywords.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                    <span>Article score</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {writerScore}/100
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                    <span>Site health</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {siteHealthScore}/100
                    </span>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Interactive Canvas */}
            <div className="flex min-h-[580px] min-w-0 flex-col bg-white lg:h-[630px] dark:bg-[#0B1222]">
              {activeTab === "brand" && (
                <StudioBrandDnaTab
                  activeSite={activeSite}
                  displayDomain={displayDomain}
                  syncedCustomDomain={syncedCustomDomain}
                  selectedSiteId={selectedSiteId}
                  onSelectSampleSite={(id) => {
                    setSyncedCustomDomain(null);
                    setSelectedSiteId(id);
                  }}
                  onSyncCustomDomain={(domain) => setSyncedCustomDomain(domain)}
                  onGoToTab={setActiveTab}
                />
              )}

              {activeTab === "keywords" && (
                <StudioKeywordResearchTab
                  displayDomain={displayDomain}
                  queuedKeywords={queuedKeywords}
                  onToggleKeyword={toggleKeyword}
                  onWriteKeyword={handleWriteKeyword}
                />
              )}

              {activeTab === "writer" && (
                <StudioContentWriterTab
                  activeTopic={activeTopic}
                  displayDomain={displayDomain}
                  authorName={activeSite.authorName}
                  onScoreChange={setWriterScore}
                />
              )}

              {activeTab === "onpage" && (
                <StudioOnPageSeoTab
                  displayDomain={displayDomain}
                  siteHealthScore={siteHealthScore}
                  fixedIssueIds={fixedIssueIds}
                  onToggleFixIssue={toggleFixIssue}
                  onFixAll={fixAllInWorkbench}
                />
              )}

              {activeTab === "technical" && (
                <StudioTechnicalSeoTab
                  displayDomain={displayDomain}
                  siteHealthScore={siteHealthScore}
                  fixedIssueIds={fixedIssueIds}
                  onToggleFixIssue={toggleFixIssue}
                  onFixAll={fixAllInWorkbench}
                />
              )}

              {activeTab === "offpage" && (
                <StudioOffPageSeoTab
                  displayDomain={displayDomain}
                  siteHealthScore={siteHealthScore}
                  fixedIssueIds={fixedIssueIds}
                  onToggleFixIssue={toggleFixIssue}
                  onFixAll={fixAllInWorkbench}
                />
              )}

              {activeTab === "distribution" && (
                <StudioSocialHubTab
                  displayDomain={displayDomain}
                  authorName={activeSite.authorName}
                  authorRole={activeSite.authorRole}
                />
              )}

              {activeTab === "planner" && (
                <StudioEditorialPlannerTab
                  queuedKeywords={queuedKeywords}
                  onWriteKeyword={handleWriteKeyword}
                />
              )}

              {activeTab === "copilot" && (
                <StudioCopilotTab
                  displayDomain={displayDomain}
                  activeSite={activeSite}
                  onGoToTab={setActiveTab}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
