"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Globe,
  KeyRound,
  Layers,
  type LucideIcon,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  COPILOT_PRESETS,
  DISTRIBUTION_PACKS,
  SAMPLE_SITES,
  SEO_AUDIT_ITEMS,
  STUDIO_KEYWORDS,
  type SeoWorkbenchKey,
  type StudioSimTabId,
} from "./studioSimulatorData";

const SIM_TABS: Array<{
  id: StudioSimTabId;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  badge?: string;
}> = [
  { id: "brand", label: "Website & Brand DNA", shortLabel: "Brand DNA", icon: Globe },
  { id: "keywords", label: "Search Console & Keywords", shortLabel: "Keywords", icon: KeyRound },
  { id: "writer", label: "AI Content Writer", shortLabel: "Writer", icon: FileText },
  { id: "seo", label: "SEO Workbenches", shortLabel: "SEO Audits", icon: ShieldCheck },
  { id: "distribution", label: "Social & Email Hub", shortLabel: "Social Hub", icon: Share2 },
  { id: "copilot", label: "Studio Copilot", shortLabel: "Copilot", icon: Bot, badge: "AI" },
];

export default function HomeStudioInteractiveSimulator() {
  const [activeTab, setActiveTab] = useState<StudioSimTabId>("brand");

  // Tab 1: Website & Brand DNA
  const [selectedSiteId, setSelectedSiteId] = useState<string>(SAMPLE_SITES[0].id);
  const [customDomain, setCustomDomain] = useState<string>("");
  const [syncingCustom, setSyncingCustom] = useState<boolean>(false);
  const [syncedCustomDomain, setSyncedCustomDomain] = useState<string | null>(null);
  const [guardrails, setGuardrails] = useState({
    internalLinks: true,
    brandVoice: true,
    verifiedCitations: true,
  });

  // Tab 2: Search Console & Keywords
  const [kwFilter, setKwFilter] = useState<"all" | "quick" | "Commercial" | "Informational">("all");
  const [queuedKeywords, setQueuedKeywords] = useState<string[]>([
    STUDIO_KEYWORDS[0].keyword,
  ]);

  // Tab 3: AI Content Writer
  const [writerTone, setWriterTone] = useState<"Authoritative" | "Conversational" | "Data-Driven">(
    "Authoritative",
  );
  const [writerEnhancements, setWriterEnhancements] = useState({
    sitemapLinks: true,
    citations: true,
    visuals: true,
  });
  const [wpStatus, setWpStatus] = useState<"idle" | "publishing" | "published">("idle");

  // Tab 4: SEO Workbenches
  const [seoWorkbench, setSeoWorkbench] = useState<SeoWorkbenchKey>("onpage");
  const [fixedIssueIds, setFixedIssueIds] = useState<string[]>([]);

  // Tab 5: Social & Email Hub
  const [activeChannelId, setActiveChannelId] = useState<string>("linkedin");
  const [copiedChannel, setCopiedChannel] = useState<boolean>(false);
  const [scheduledAll, setScheduledAll] = useState<boolean>(false);

  // Tab 6: Studio Copilot
  const [activePresetId, setActivePresetId] = useState<string>(COPILOT_PRESETS[0].id);
  const [copilotInput, setCopilotInput] = useState<string>("");
  const [customQuestion, setCustomQuestion] = useState<string | null>(null);

  const activeSite = useMemo(
    () => SAMPLE_SITES.find((s) => s.id === selectedSiteId) ?? SAMPLE_SITES[0],
    [selectedSiteId],
  );
  const displayDomain = syncedCustomDomain ?? activeSite.domain;

  const filteredKeywords = useMemo(() => {
    if (kwFilter === "all") return STUDIO_KEYWORDS;
    if (kwFilter === "quick") return STUDIO_KEYWORDS.filter((k) => k.quickWin);
    return STUDIO_KEYWORDS.filter((k) => k.intent === kwFilter);
  }, [kwFilter]);

  const activeTopic = queuedKeywords[0] ?? STUDIO_KEYWORDS[0].keyword;

  const writerScore =
    72 +
    (writerEnhancements.sitemapLinks ? 8 : 0) +
    (writerEnhancements.citations ? 8 : 0) +
    (writerEnhancements.visuals ? 6 : 0);

  const workbenchItems = useMemo(
    () => SEO_AUDIT_ITEMS.filter((item) => item.workbench === seoWorkbench),
    [seoWorkbench],
  );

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

  function handleCustomSync(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = customDomain
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "");
    if (!cleaned) return;
    setSyncingCustom(true);
    window.setTimeout(() => {
      setSyncedCustomDomain(cleaned);
      setSyncingCustom(false);
    }, 550);
  }

  function toggleKeyword(kw: string) {
    setQueuedKeywords((prev) =>
      prev.includes(kw) ? prev.filter((item) => item !== kw) : [kw, ...prev],
    );
  }

  function handlePublishWordPress() {
    if (wpStatus === "publishing") return;
    setWpStatus("publishing");
    window.setTimeout(() => {
      setWpStatus("published");
    }, 750);
  }

  function toggleFixIssue(id: string) {
    setFixedIssueIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function fixAllInWorkbench() {
    const ids = workbenchItems.map((i) => i.id);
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

  return (
    <section
      id="studio-simulator"
      aria-labelledby="studio-simulator-heading"
      className="border-b border-slate-200/90 bg-[#F6F8FD] py-14 sm:py-20 dark:border-slate-800/80 dark:bg-[#090F1E]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A6CF7] dark:text-[#93B4FF]">
            Interactive Studio Preview · Click Any Tab
          </p>
          <h2
            id="studio-simulator-heading"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Experience the entire AI SEO &amp; Content Studio{" "}
            <span className="text-[#5271FF] dark:text-[#7C9AFF]">before you sign up</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Switch between all 6 connected workspaces below—sync a site, queue a Search Console
            keyword, publish to WordPress, fix SEO issues, and repurpose across channels.
          </p>
        </div>

        {/* Interactive Application Window */}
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
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" />
                Interactive Sandbox
              </span>
              <Link
                href="/studio"
                className="hidden items-center gap-1 rounded-lg bg-[#5271FF] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#415FE8] sm:inline-flex"
              >
                <span>Open Real Studio</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Left Navigation Rail + Main Interactive Canvas */}
          <div className="grid grid-cols-1 lg:grid-cols-[232px_1fr]">
            <aside className="flex flex-row gap-1.5 overflow-x-auto border-b border-slate-200/95 bg-slate-50/80 p-2.5 lg:flex-col lg:overflow-x-visible lg:border-r lg:border-b-0 lg:p-3 dark:border-slate-800/90 dark:bg-[#0D1526]/90">
              <p className="hidden px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 lg:block dark:text-slate-500">
                Connected Modules
              </p>
              {SIM_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex shrink-0 cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                      isActive
                        ? "bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                        : "text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="hidden sm:inline">{tab.label}</span>
                      <span className="sm:hidden">{tab.shortLabel}</span>
                    </span>
                    {tab.badge && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-bold ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-[#5271FF]/12 text-[#4A6CF7] dark:bg-[#5271FF]/25 dark:text-[#93B4FF]"
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Compact Queue Summary in Sidebar (Desktop) */}
              <div className="mt-auto hidden rounded-xl border border-slate-200/90 bg-white p-3 lg:block dark:border-slate-800 dark:bg-[#0B1222]">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                  Live Workspace Status
                </p>
                <div className="mt-2 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                    <span>Queued topics</span>
                    <span className="font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                      {queuedKeywords.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                    <span>Draft SEO score</span>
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

            {/* Main Canvas */}
            <div className="flex min-h-[540px] min-w-0 flex-col bg-white p-5 sm:p-6 lg:h-[580px] lg:overflow-y-auto dark:bg-[#0B1222]">
              {/* TAB 1: WEBSITE & BRAND DNA */}
              {activeTab === "brand" && (
                <div className="flex h-full flex-col gap-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                        Connect Your Website Once — Sync Brand DNA &amp; Sitemap
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                        Pick a sample site or test your own domain to see how Studio grounds every
                        workflow in your real pages and voice.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SAMPLE_SITES.map((site) => {
                        const active = !syncedCustomDomain && selectedSiteId === site.id;
                        return (
                          <button
                            key={site.id}
                            type="button"
                            onClick={() => {
                              setSyncedCustomDomain(null);
                              setSelectedSiteId(site.id);
                            }}
                            className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                              active
                                ? "border-[#5271FF] bg-[#5271FF]/10 text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                            }`}
                          >
                            {site.domain}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Domain Sync Input */}
                  <form
                    onSubmit={handleCustomSync}
                    className="flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0F172A]/80"
                  >
                    <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-[#0B1222]">
                      <Globe className="h-4 w-4 shrink-0 text-[#5271FF]" aria-hidden="true" />
                      <input
                        type="text"
                        value={customDomain}
                        onChange={(e) => setCustomDomain(e.target.value)}
                        placeholder="Enter any website (e.g. yourbrand.com) to preview sync..."
                        className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm dark:text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#415FE8]"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{syncingCustom ? "Syncing..." : "Preview Sync"}</span>
                    </button>
                  </form>

                  {/* Brand DNA + Sitemap Cards */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#0F172A]/70">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
                          Brand Voice &amp; Author Authority
                        </p>
                        <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                          Synced
                        </span>
                      </div>
                      <dl className="mt-3 space-y-2 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-slate-500 dark:text-slate-400">Domain</dt>
                          <dd className="font-semibold text-slate-900 dark:text-white">
                            {displayDomain}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-slate-500 dark:text-slate-400">Voice &amp; Tone</dt>
                          <dd className="text-right font-semibold text-slate-900 dark:text-white">
                            {activeSite.voiceTone}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-slate-500 dark:text-slate-400">Author Profile</dt>
                          <dd className="text-right font-semibold text-slate-900 dark:text-white">
                            {activeSite.authorName} · {activeSite.authorRole}
                          </dd>
                        </div>
                      </dl>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {activeSite.voiceTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#0F172A]/70">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
                          Top Synced Sitemap URLs
                        </p>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {activeSite.gscQueries}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-2">
                        {activeSite.topPages.map((page) => (
                          <li
                            key={page.path}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#0B1222]"
                          >
                            <span className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-200">
                              {page.path}
                            </span>
                            <span className="shrink-0 font-semibold text-emerald-600 dark:text-emerald-400">
                              {page.clicks} · {page.pos}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Interactive Guardrails Bar */}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#5271FF]/25 bg-[#5271FF]/[0.05] px-4 py-3 dark:border-[#6E8BFF]/25 dark:bg-[#5271FF]/10">
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          ["internalLinks", "Auto-weave sitemap links"],
                          ["brandVoice", "Enforce Brand DNA voice"],
                          ["verifiedCitations", "Verify external citations"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setGuardrails((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            guardrails[key]
                              ? "border-[#5271FF] bg-[#5271FF] text-white"
                              : "border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-300"
                          }`}
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("keywords")}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#4A6CF7] hover:underline dark:text-[#93B4FF]"
                    >
                      <span>Next: Find Search Console Keywords</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: SEARCH CONSOLE & KEYWORDS */}
              {activeTab === "keywords" && (
                <div className="flex h-full flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                        Live Google Search Console &amp; Keyword Opportunities
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                        Filter striking-distance queries on {displayDomain} and queue topics directly
                        into your AI Content Writer.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ["all", "All"],
                          ["quick", "Quick Wins"],
                          ["Commercial", "Commercial"],
                          ["Informational", "Informational"],
                        ] as const
                      ).map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setKwFilter(val)}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            kwFilter === val
                              ? "border-[#5271FF] bg-[#5271FF] text-white"
                              : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-200/90 dark:border-slate-800">
                    <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-400">
                          <th className="px-4 py-2.5">Keyword &amp; GSC Signal</th>
                          <th className="px-3 py-2.5">Volume</th>
                          <th className="px-3 py-2.5">KD</th>
                          <th className="px-3 py-2.5">Intent</th>
                          <th className="px-4 py-2.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                        {filteredKeywords.map((row) => {
                          const isQueued = queuedKeywords.includes(row.keyword);
                          return (
                            <tr
                              key={row.keyword}
                              className="transition hover:bg-slate-50/80 dark:hover:bg-[#0F172A]/60"
                            >
                              <td className="px-4 py-3">
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  {row.keyword}
                                </p>
                                <p className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                                  {row.gscRank}
                                </p>
                              </td>
                              <td className="px-3 py-3 font-semibold text-slate-700 dark:text-slate-200">
                                {row.volume}
                              </td>
                              <td className="px-3 py-3">
                                <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                                  {row.kd}
                                </span>
                              </td>
                              <td className="px-3 py-3">
                                <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                  {row.intent}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => toggleKeyword(row.keyword)}
                                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                                    isQueued
                                      ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                                      : "bg-[#5271FF] text-white hover:bg-[#415FE8]"
                                  }`}
                                >
                                  {isQueued ? (
                                    <>
                                      <Check className="h-3 w-3" aria-hidden="true" />
                                      <span>Queued</span>
                                    </>
                                  ) : (
                                    <span>+ Queue</span>
                                  )}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-[#0F172A]/80">
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-white">
                        {queuedKeywords.length} topic{queuedKeywords.length === 1 ? "" : "s"} queued
                      </strong>{" "}
                      — active brief: <span className="font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">{activeTopic}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("writer")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#5271FF] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#415FE8]"
                    >
                      <span>Draft in AI Content Writer</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: AI CONTENT WRITER */}
              {activeTab === "writer" && (
                <div className="grid h-full grid-cols-1 gap-5 lg:grid-cols-[1fr_240px]">
                  {/* Left: Live Article Preview */}
                  <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#0F172A]/60">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800">
                      <span className="rounded-full bg-[#5271FF]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                        Tone: {writerTone}
                      </span>
                      <div className="flex gap-1">
                        {(["Authoritative", "Conversational", "Data-Driven"] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setWriterTone(t)}
                            className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                              writerTone === t
                                ? "bg-[#5271FF] text-white"
                                : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-[#0B1222] dark:text-slate-300"
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                      <h3 className="text-base font-extrabold capitalize text-slate-900 sm:text-lg dark:text-white">
                        {activeTopic}: Complete Playbook for 2027
                      </h3>
                      <p>
                        {writerTone === "Data-Driven"
                          ? "Across 1,400+ audited pages, sites that connect their live sitemap and Search Console data publish 3.4× faster and capture 2.1× more Page-1 rankings than generic prompt workflows."
                          : writerTone === "Conversational"
                            ? "If you're tired of pasting your brand voice into blank AI chat tabs every morning, there is a much calmer way to publish articles that actually sound like your team."
                            : "Building durable organic authority requires grounding every article in your real site architecture, verified citations, and structured answers built for both Google Search and AI Overviews."}
                      </p>

                      {writerEnhancements.sitemapLinks && (
                        <div className="rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/[0.06] px-3 py-2 text-xs text-slate-800 dark:border-[#6E8BFF]/30 dark:bg-[#5271FF]/12 dark:text-slate-200">
                          <span className="font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                            Auto Internal Links ({displayDomain}):
                          </span>{" "}
                          Wove contextual links to{" "}
                          <span className="underline">{activeSite.topPages[0].path}</span> and{" "}
                          <span className="underline">{activeSite.topPages[1].path}</span>.
                        </div>
                      )}

                      {writerEnhancements.citations && (
                        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3 py-2 text-xs text-emerald-900 dark:border-emerald-400/25 dark:bg-emerald-500/12 dark:text-emerald-200">
                          <span className="font-bold">Verified E-E-A-T Citations:</span> 3 live
                          authority references checked and linked—zero hallucinated URLs.
                        </div>
                      )}

                      {writerEnhancements.visuals && (
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs dark:border-slate-700 dark:bg-[#0B1222]">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            1200×630 Featured Cover + Editable SVG Chart ready
                          </span>
                          <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            WCAG Alt Text ✓
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Author: {activeSite.authorName} · Native Gutenberg Blocks
                      </span>
                      <button
                        type="button"
                        onClick={handlePublishWordPress}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition ${
                          wpStatus === "published"
                            ? "bg-emerald-600 hover:bg-emerald-700"
                            : "bg-[#5271FF] hover:bg-[#415FE8]"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {wpStatus === "publishing"
                            ? "Uploading Media & Blocks..."
                            : wpStatus === "published"
                              ? "Published to WordPress ✓"
                              : "1-Click Publish to WordPress"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Right: Live Score & Toggles */}
                  <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0F172A]/70">
                    <div className="text-center">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Live E-E-A-T &amp; SEO Score
                      </p>
                      <p className="mt-1 text-4xl font-extrabold tracking-tight text-[#5271FF] dark:text-[#7C9AFF]">
                        {writerScore}
                        <span className="text-base font-semibold text-slate-400">/100</span>
                      </p>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#5271FF] to-emerald-500 transition-all duration-300"
                          style={{ width: `${writerScore}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Toggle Enhancements
                      </p>
                      {(
                        [
                          ["sitemapLinks", "Sitemap Internal Links (+8)"],
                          ["citations", "Verified Citations (+8)"],
                          ["visuals", "AI Cover & SVG Chart (+6)"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setWriterEnhancements((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                            writerEnhancements[key]
                              ? "border-[#5271FF]/40 bg-white text-slate-900 shadow-xs dark:border-[#6E8BFF]/40 dark:bg-[#0B1222] dark:text-white"
                              : "border-slate-200 bg-transparent text-slate-500 dark:border-slate-800 dark:text-slate-400"
                          }`}
                        >
                          <span>{label}</span>
                          <span
                            className={`grid h-4 w-4 place-items-center rounded-full ${
                              writerEnhancements[key]
                                ? "bg-emerald-500 text-white"
                                : "border border-slate-300 dark:border-slate-600"
                            }`}
                          >
                            {writerEnhancements[key] && <Check className="h-2.5 w-2.5" />}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: SEO WORKBENCHES */}
              {activeTab === "seo" && (
                <div className="flex h-full flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                        On-Page, Technical &amp; Off-Page SEO Workbenches
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                        Click <strong className="text-slate-800 dark:text-slate-200">Fix with AI</strong> on
                        any audit item to watch your site health score climb in real time.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        Health Score: {siteHealthScore}/100
                      </span>
                      <button
                        type="button"
                        onClick={fixAllInWorkbench}
                        className="cursor-pointer rounded-xl bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#415FE8]"
                      >
                        Fix All Here
                      </button>
                    </div>
                  </div>

                  {/* Workbench Sub-tabs */}
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ["onpage", "On-Page & AI Search"],
                        ["technical", "Technical & Core Web Vitals"],
                        ["offpage", "Off-Page & Outreach"],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSeoWorkbench(key)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                          seoWorkbench === key
                            ? "border-[#5271FF] bg-[#5271FF]/10 text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300"
                        }`}
                      >
                        <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Issue Cards */}
                  <div className="space-y-3">
                    {workbenchItems.map((item) => {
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

              {/* TAB 5: SOCIAL & EMAIL HUB */}
              {activeTab === "distribution" && (
                <div className="flex h-full flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                        Turn 1 Article Into 10-Channel Social &amp; Email Packs
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                        Every post inherits your Brand DNA voice—preview, copy, or queue across all
                        channels in one click.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setScheduledAll(true)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition ${
                        scheduledAll
                          ? "bg-emerald-600"
                          : "bg-[#5271FF] hover:bg-[#415FE8]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {scheduledAll ? "All 5 Channels Queued ✓" : "Queue All 5 Channels"}
                      </span>
                    </button>
                  </div>

                  {/* Channel Selector Pills */}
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

                  {/* Active Channel Card */}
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

              {/* TAB 6: STUDIO COPILOT */}
              {activeTab === "copilot" && (
                <div className="flex h-full flex-col gap-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                      DoIt AI Copilot — Connected to Your Live Website
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                      Ask across your Search Console metrics, sitemap URLs, SEO audits, and content
                      calendar in one place.
                    </p>
                  </div>

                  {/* Preset Prompt Chips */}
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

                  {/* Conversation Area */}
                  <div className="flex-1 space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0F172A]/70">
                    {/* User Prompt Bubble */}
                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#5271FF] px-4 py-2.5 text-xs font-medium text-white sm:text-sm">
                      {customQuestion ?? activePreset.prompt}
                    </div>

                    {/* Copilot Response Bubble */}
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
                              `Cross-references ${displayDomain}'s ${activeSite.urlsSynced} synced sitemap URLs and live Search Console queries.`,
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
                      <div className="mt-3 pt-2">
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

                  {/* Interactive Question Input */}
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
