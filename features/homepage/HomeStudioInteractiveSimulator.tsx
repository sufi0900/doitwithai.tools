"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  FileText,
  Globe,
  KeyRound,
  Layers,
  Link2,
  type LucideIcon,
  Search,
  Send,
  Share2,
  Sparkles,
} from "lucide-react";
import {
  COPILOT_PRESETS,
  DISTRIBUTION_PACKS,
  INITIAL_PLANNER_ITEMS,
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
      { id: "distribution", label: "Social & Video Hub", shortLabel: "Social Hub", icon: Share2 },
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

  // Distribution state
  const [activeChannelId, setActiveChannelId] = useState<string>("linkedin");
  const [copiedChannel, setCopiedChannel] = useState<boolean>(false);
  const [scheduledAll, setScheduledAll] = useState<boolean>(false);

  // Copilot state
  const [activePresetId, setActivePresetId] = useState<string>(COPILOT_PRESETS[0].id);
  const [copilotInput, setCopilotInput] = useState<string>("");
  const [customQuestion, setCustomQuestion] = useState<string | null>(null);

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

  const activeChannel =
    DISTRIBUTION_PACKS.find((p) => p.id === activeChannelId) ?? DISTRIBUTION_PACKS[0];

  const activePreset =
    COPILOT_PRESETS.find((p) => p.id === activePresetId) ?? COPILOT_PRESETS[0];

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

  function handleCopyChannel() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(`${activeChannel.hook}\n\n${activeChannel.body}\n\n${activeChannel.cta}`)
        .catch(() => {});
    }
    setCopiedChannel(true);
    window.setTimeout(() => setCopiedChannel(false), 1600);
  }

  function handleCopilotSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = copilotInput.trim();
    if (!trimmed) return;
    setCustomQuestion(trimmed);
    setCopilotInput("");
  }

  const isSeoTab = activeTab === "onpage" || activeTab === "technical" || activeTab === "offpage";
  const currentSeoWorkbench: SeoWorkbenchKey = isSeoTab ? activeTab : "onpage";
  const currentSeoItems = SEO_AUDIT_ITEMS.filter((i) => i.workbench === currentSeoWorkbench);

  const seoHeadings: Record<SeoWorkbenchKey, { title: string; subtitle: string }> = {
    onpage: {
      title: "On-Page SEO & AI Search Optimization Workbench",
      subtitle: "Audit SERP pixel widths, H2 direct-answer blocks, and internal link gaps.",
    },
    technical: {
      title: "Technical SEO, Schema & Core Web Vitals Workbench",
      subtitle: "Inspect unified JSON-LD @graph entities, mobile LCP, and canonical hygiene.",
    },
    offpage: {
      title: "Off-Page SEO, Backlink Gap & Outreach Workbench",
      subtitle: "Reclaim unlinked brand mentions and close competitor resource-page gaps.",
    },
  };

  return (
    <section
      id="studio-simulator"
      aria-labelledby="studio-simulator-heading"
      className="border-b border-slate-200/90 bg-[#F6F8FD] py-16 sm:py-22 dark:border-slate-800/80 dark:bg-[#090F1E]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A6CF7] dark:text-[#93B4FF]">
            Interactive Studio Sandbox · All 9 Modules Connected
          </p>
          <h2
            id="studio-simulator-heading"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Test-drive the full Do It With AI Studio{" "}
            <span className="text-[#5271FF] dark:text-[#7C9AFF]">before you sign up</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Click through every real workspace—Brand DNA, Keyword Research, the live rich-text AI
            Content Writer, On-Page, Technical &amp; Off-Page SEO, Social Hub, Planner, and Copilot.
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
                  <p className="px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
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
              <div className="mt-auto rounded-xl border border-slate-200/90 bg-white p-3 dark:border-slate-800 dark:bg-[#0B1222]">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                  Live Studio Metrics
                </p>
                <div className="mt-2 space-y-1 text-[11px]">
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

              {isSeoTab && (
                <div className="flex h-full flex-col gap-4 overflow-y-auto p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                        {seoHeadings[currentSeoWorkbench].title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {seoHeadings[currentSeoWorkbench].subtitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        Health: {siteHealthScore}/100
                      </span>
                      <button
                        type="button"
                        onClick={() => fixAllInWorkbench(currentSeoWorkbench)}
                        className="cursor-pointer rounded-xl bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#415FE8]"
                      >
                        Fix All
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {currentSeoItems.map((item) => {
                      const fixed = fixedIssueIds.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center ${
                            fixed
                              ? "border-emerald-500/35 bg-emerald-500/[0.06] dark:border-emerald-400/30 dark:bg-emerald-500/10"
                              : "border-slate-200/90 bg-slate-50/70 dark:border-slate-800 dark:bg-[#0F172A]/70"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  fixed
                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : item.impact === "High"
                                      ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                }`}
                              >
                                {fixed ? "Fixed" : `${item.impact} Impact`}
                              </span>
                              <p className="text-xs font-bold text-slate-900 sm:text-sm dark:text-white">
                                {item.title}
                              </p>
                            </div>
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                              {fixed ? item.fixResult : item.detail}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFixIssue(item.id)}
                            className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                              fixed
                                ? "border border-emerald-500/30 bg-white text-emerald-700 dark:bg-[#0B1222] dark:text-emerald-300"
                                : "bg-[#5271FF] text-white hover:bg-[#415FE8]"
                            }`}
                          >
                            {fixed ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Applied (+{item.scoreBoost})</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Fix with AI</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === "distribution" && (
                <div className="flex h-full flex-col gap-4 overflow-y-auto p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                        10-Channel Social, Video &amp; Email Repurposing Hub
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        Every post inherits {displayDomain}&apos;s Brand DNA voice—preview, copy, or
                        queue across all channels.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setScheduledAll(true)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition ${
                        scheduledAll ? "bg-emerald-600" : "bg-[#5271FF] hover:bg-[#415FE8]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{scheduledAll ? "All Channels Queued ✓" : "Queue All Channels"}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {DISTRIBUTION_PACKS.map((pack) => {
                      const active = pack.id === activeChannel.id;
                      return (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => setActiveChannelId(pack.id)}
                          className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                            active
                              ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300"
                          }`}
                        >
                          {pack.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-1 flex-col rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0F172A]/70">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#5271FF]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                          {activeChannel.label} · {activeChannel.format}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {activeChannel.meta}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyChannel}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200"
                      >
                        {copiedChannel ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy Post</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                      {activeChannel.hook}
                    </p>
                    <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                      {activeChannel.body}
                    </p>
                    <p className="mt-auto pt-4 text-xs font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                      {activeChannel.cta}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "planner" && (
                <div className="flex h-full flex-col gap-4 overflow-y-auto p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                        Editorial Content Planner &amp; Publishing Schedule
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        Organize WordPress articles, social packs, and newsletter drops synced from
                        your Keyword Research queue.
                      </p>
                    </div>
                    <span className="rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-3 py-1 text-xs font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                      {queuedKeywords.length} queued topic{queuedKeywords.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {INITIAL_PLANNER_ITEMS.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0F172A]/70"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-mono font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                            {item.day} · {item.dateLabel}
                          </span>
                          <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            {item.status}
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Channel: {item.channel}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "copilot" && (
                <div className="flex h-full flex-col gap-4 overflow-y-auto p-5 sm:p-6">
                  <div>
                    <h3 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                      DoIt AI Copilot — Connected to {displayDomain}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      Ask across your Search Console metrics, sitemap URLs, SEO audits, and content
                      planner in one place.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {COPILOT_PRESETS.map((preset) => {
                      const active = !customQuestion && activePreset.id === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setCustomQuestion(null);
                            setActivePresetId(preset.id);
                          }}
                          className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "border-[#5271FF] bg-[#5271FF] text-white"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex-1 space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0F172A]/70">
                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#5271FF] px-4 py-2.5 text-xs font-medium text-white sm:text-sm">
                      {customQuestion ?? activePreset.prompt}
                    </div>

                    <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0B1222]">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                        <Bot className="h-4 w-4" aria-hidden="true" />
                        <span>DoIt AI Copilot · Grounded in {displayDomain}</span>
                      </div>
                      <p className="mt-2 text-xs font-semibold text-slate-900 sm:text-sm dark:text-white">
                        {customQuestion
                          ? `Here is how Studio handles "${customQuestion}" using your synced site data:`
                          : activePreset.responseTitle}
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {(customQuestion
                          ? [
                              `Cross-references ${displayDomain}'s ${activeSite.urlsSynced} synced sitemap URLs and ${activeSite.gscQueries} live Search Console queries.`,
                              `Applies your "${activeSite.voiceTone}" Brand DNA voice and ${activeSite.authorName}'s author profile automatically.`,
                              "Generates ready-to-publish outputs for WordPress Gutenberg, SEO workbenches, and 10 social channels.",
                            ]
                          : activePreset.bullets
                        ).map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#93B4FF]"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 pt-1">
                        <button
                          type="button"
                          onClick={() => setActiveTab(activePreset.actionTab)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1.5 text-xs font-semibold text-[#4A6CF7] transition hover:bg-[#5271FF] hover:text-white dark:border-[#6E8BFF]/35 dark:bg-[#5271FF]/20 dark:text-[#93B4FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
                        >
                          <span>{activePreset.actionLabel}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleCopilotSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={copilotInput}
                      onChange={(e) => setCopilotInput(e.target.value)}
                      placeholder="Ask Studio Copilot anything about your SEO or content workflow..."
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#5271FF] focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-[#0F172A] dark:text-white"
                    />
                    <button
                      type="submit"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#415FE8]"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ask</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
