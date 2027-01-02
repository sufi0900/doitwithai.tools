"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Bold,
  Check,
  CheckCircle2,
  Globe,
  Italic,
  List,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Underline,
  UserCheck,
} from "lucide-react";
import {
  INITIAL_STUDIO_ARTICLE_BLOCKS,
  INITIAL_STUDIO_NLP_TERMS,
  SAMPLE_SITES,
  STUDIO_COVER_URL,
  STUDIO_KEYWORDS,
  type SampleSiteProfile,
  type StudioBlockKind,
  type StudioEditorBlock,
  type StudioNlpTerm,
  type StudioSimTabId,
} from "./studioSimulatorData";

export function StudioBrandDnaTab({
  activeSite,
  displayDomain,
  syncedCustomDomain,
  selectedSiteId,
  onSelectSampleSite,
  onSyncCustomDomain,
  onGoToTab,
}: {
  activeSite: SampleSiteProfile;
  displayDomain: string;
  syncedCustomDomain: string | null;
  selectedSiteId: string;
  onSelectSampleSite: (id: string) => void;
  onSyncCustomDomain: (domain: string) => void;
  onGoToTab: (tab: StudioSimTabId) => void;
}) {
  const [customDomainInput, setCustomDomainInput] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [enabledBans, setEnabledBans] = useState<string[]>(activeSite.bannedPhrases);
  const [toneValues, setToneValues] = useState(activeSite.toneScores);

  // Sync local tone & banned phrases when user switches sample site
  React.useEffect(() => {
    setToneValues(activeSite.toneScores);
    setEnabledBans(activeSite.bannedPhrases);
  }, [activeSite]);

  function handleSyncSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = customDomainInput
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "");
    if (!cleaned) return;
    setSyncing(true);
    window.setTimeout(() => {
      onSyncCustomDomain(cleaned);
      setSyncing(false);
    }, 520);
  }

  function toggleBan(phrase: string) {
    setEnabledBans((prev) =>
      prev.includes(phrase) ? prev.filter((p) => p !== phrase) : [...prev, phrase],
    );
  }

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-5 sm:p-6">
      {/* Header + Sample Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
            Website Intelligence &amp; Brand DNA Profile
          </h3>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Switch sites or enter your domain to inspect live sitemap sync, voice guardrails, and
            author E-E-A-T calibration.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_SITES.map((site) => {
            const active = !syncedCustomDomain && selectedSiteId === site.id;
            return (
              <button
                key={site.id}
                type="button"
                onClick={() => onSelectSampleSite(site.id)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? "border-[#5271FF] bg-[#5271FF] text-white shadow-xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {site.domain}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Sync Bar */}
      <form
        onSubmit={handleSyncSubmit}
        className="flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-2.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0F172A]/80"
      >
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-[#0B1222]">
          <Globe className="h-4 w-4 shrink-0 text-[#5271FF]" aria-hidden="true" />
          <input
            type="text"
            value={customDomainInput}
            onChange={(e) => setCustomDomainInput(e.target.value)}
            placeholder="Test any website URL (e.g. yourcompany.com) to simulate sitemap & Brand DNA sync..."
            className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
        </div>
        <button
          type="submit"
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#415FE8]"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{syncing ? "Scanning Sitemap..." : "Sync Domain"}</span>
        </button>
      </form>

      {/* 4-Metric Connected Telemetry Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Synced Sitemap URLs", value: String(activeSite.urlsSynced), sub: "Auto-linked" },
          { label: "Live GSC Queries", value: activeSite.gscQueries, sub: "28-day window" },
          { label: "Organic Clicks / mo", value: activeSite.monthlyClicks, sub: `Avg ${activeSite.avgPosition}` },
          { label: "WordPress Bridge", value: "Connected", sub: "Gutenberg + Media" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#0F172A]/70"
          >
            <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
              {kpi.label}
            </p>
            <p className="mt-0.5 text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              {kpi.value}
            </p>
            <p className="text-[11.5px] font-medium text-emerald-600 dark:text-emerald-400">
              {kpi.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Main 2-Column Brand Intelligence Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left: Voice Calibration + Author E-E-A-T */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#0F172A]/70">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
              Brand Voice Calibration
            </p>
            <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11.5px] font-bold text-emerald-700 dark:text-emerald-300">
              Active on {displayDomain}
            </span>
          </div>

          <div className="space-y-2.5">
            {(
              [
                ["formality", "Editorial Formality"],
                ["directness", "Answer-First Directness"],
                ["depth", "Technical & Data Depth"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{label}</span>
                  <span className="font-mono font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                    {toneValues[key]}%
                  </span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={100}
                  value={toneValues[key]}
                  onChange={(e) =>
                    setToneValues((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                  }
                  className="mt-1 h-1.5 w-full cursor-pointer accent-[#5271FF]"
                />
              </div>
            ))}
          </div>

          {/* Author Authority Card */}
          <div className="mt-1 rounded-xl border border-slate-200/90 bg-white p-3 dark:border-slate-800 dark:bg-[#0B1222]">
            <div className="flex items-start gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#5271FF]/12 text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                <UserCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {activeSite.authorName}
                </p>
                <p className="text-[11px] font-medium text-[#4A6CF7] dark:text-[#93B4FF]">
                  {activeSite.authorRole}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  {activeSite.authorBio}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Synced Sitemap URLs + Banned AI Clichés */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#0F172A]/70">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
              Indexed Sitemap Pillar URLs
            </p>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Internal link graph
            </span>
          </div>

          <ul className="space-y-1.5">
            {activeSite.topPages.map((page) => (
              <li
                key={page.path}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#0B1222]"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                    {page.path}
                  </p>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    Cluster: {page.cluster}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[11.5px] font-bold text-emerald-700 dark:text-emerald-300">
                  {page.clicks} · {page.pos}
                </span>
              </li>
            ))}
          </ul>

          {/* Banned AI Clichés */}
          <div className="mt-1 border-t border-slate-200/80 pt-2.5 dark:border-slate-800">
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Auto-Blocked AI Clichés (Click to Toggle)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {activeSite.bannedPhrases.map((phrase) => {
                const blocked = enabledBans.includes(phrase);
                return (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => toggleBan(phrase)}
                    className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                      blocked
                        ? "border-rose-400/35 bg-rose-500/10 text-rose-700 line-through dark:text-rose-300"
                        : "border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-400"
                    }`}
                  >
                    {phrase}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Strip */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/[0.06] px-4 py-2.5 dark:border-[#6E8BFF]/30 dark:bg-[#5271FF]/12">
        <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
          Brand DNA is synced across all 9 Studio modules for{" "}
          <strong className="text-slate-900 dark:text-white">{displayDomain}</strong>.
        </p>
        <button
          type="button"
          onClick={() => onGoToTab("keywords")}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#4A6CF7] hover:underline dark:text-[#93B4FF]"
        >
          <span>Explore Keyword Research</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function StudioKeywordResearchTab({
  displayDomain,
  queuedKeywords,
  onToggleKeyword,
  onWriteKeyword,
}: {
  displayDomain: string;
  queuedKeywords: string[];
  onToggleKeyword: (kw: string) => void;
  onWriteKeyword: (kw: string) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<
    "all" | "quick" | "Commercial" | "Informational" | "Comparison"
  >("all");

  const filteredRows = useMemo(() => {
    return STUDIO_KEYWORDS.filter((row) => {
      const matchesSearch =
        !searchQuery.trim() ||
        row.keyword.toLowerCase().includes(searchQuery.toLowerCase()) ||
        row.cluster.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      if (filterMode === "all") return true;
      if (filterMode === "quick") return row.quickWin;
      return row.intent === filterMode;
    });
  }, [searchQuery, filterMode]);

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-hidden p-5 sm:p-6">
      {/* Header + Search + Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
            Keyword Research &amp; Search Console Opportunities
          </h3>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Showing {filteredRows.length} live opportunities for {displayDomain} — queue topics or
            launch directly into the AI Content Writer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-slate-700 dark:bg-[#0F172A]">
            <Search className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter keywords or clusters..."
              className="w-40 bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", `All (${STUDIO_KEYWORDS.length})`],
              ["quick", "Quick Wins (GSC)"],
              ["Commercial", "Commercial"],
              ["Informational", "Informational"],
              ["Comparison", "Comparison"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setFilterMode(val)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                filterMode === val
                  ? "border-[#5271FF] bg-[#5271FF] text-white"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-[#5271FF]/40 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
          {queuedKeywords.length} queued in Planner
        </span>
      </div>

      {/* Scrollable Rich Keyword Table */}
      <div className="min-h-0 flex-1 overflow-auto rounded-2xl border border-slate-200/90 dark:border-slate-800">
        <table className="w-full min-w-[680px] border-collapse text-left text-xs">
          <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-[11.5px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-400">
            <tr>
              <th className="px-3.5 py-2.5">Keyword · Cluster · GSC Signal</th>
              <th className="px-2.5 py-2.5">Vol</th>
              <th className="px-2.5 py-2.5">KD</th>
              <th className="px-2.5 py-2.5">CPC</th>
              <th className="px-2.5 py-2.5">Intent &amp; SERP</th>
              <th className="px-3.5 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {filteredRows.map((row) => {
              const queued = queuedKeywords.includes(row.keyword);
              return (
                <tr
                  key={row.keyword}
                  className="transition hover:bg-slate-50/90 dark:hover:bg-[#0F172A]/70"
                >
                  <td className="px-3.5 py-2.5">
                    <p className="font-semibold text-slate-900 dark:text-white">{row.keyword}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px]">
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        {row.cluster}
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400">{row.gscRank}</span>
                    </div>
                  </td>
                  <td className="px-2.5 py-2.5 font-bold text-slate-800 dark:text-slate-100">
                    {row.volume}
                  </td>
                  <td className="px-2.5 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        {row.kd}
                      </span>
                      <div className="h-1.5 w-10 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full ${
                            row.kd <= 22 ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${Math.min(100, row.kd * 2.5)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-2.5 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    {row.cpc}
                  </td>
                  <td className="px-2.5 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11.5px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {row.intent}
                      </span>
                      {row.serpFeatures.map((feat) => (
                        <span
                          key={feat}
                          className="rounded-full bg-[#5271FF]/10 px-1.5 py-0.5 text-[11.5px] font-bold text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleKeyword(row.keyword)}
                        className={`cursor-pointer rounded-lg border px-2 py-1 text-[11.5px] font-semibold transition ${
                          queued
                            ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                            : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200"
                        }`}
                      >
                        {queued ? "Queued ✓" : "+ Queue"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onWriteKeyword(row.keyword)}
                        className="cursor-pointer rounded-lg bg-[#5271FF] px-2.5 py-1 text-[11.5px] font-semibold text-white transition hover:bg-[#415FE8]"
                      >
                        Write →
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StudioContentWriterTab({
  activeTopic,
  displayDomain,
  authorName,
  onScoreChange,
}: {
  activeTopic: string;
  displayDomain: string;
  authorName: string;
  onScoreChange: (score: number) => void;
}) {
  const [blocks, setBlocks] = useState<StudioEditorBlock[]>(INITIAL_STUDIO_ARTICLE_BLOCKS);
  const [selectedBlockId, setSelectedBlockId] = useState<string>("sb2");
  const [coverImgError, setCoverImgError] = useState(false);
  const [nlpTerms, setNlpTerms] = useState<StudioNlpTerm[]>(INITIAL_STUDIO_NLP_TERMS);
  const [wpStatus, setWpStatus] = useState<"idle" | "publishing" | "published">("idle");

  // Update H1 cleanly when user launches a different keyword from Keyword Research
  React.useEffect(() => {
    setBlocks((prev) =>
      prev.map((b, idx) =>
        idx === 0
          ? {
              ...b,
              text: `${activeTopic.charAt(0).toUpperCase()}${activeTopic.slice(1)} (2027 Playbook)`,
            }
          : b,
      ),
    );
  }, [activeTopic]);

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) ?? blocks[0];

  const wordCount = useMemo(
    () =>
      blocks.reduce((sum, b) => sum + b.text.trim().split(/\s+/).filter(Boolean).length, 0),
    [blocks],
  );

  const nlpCoveredCount = nlpTerms.filter((t) => t.used >= t.target).length;
  const liveScore = Math.min(98, 76 + nlpCoveredCount * 3);

  React.useEffect(() => {
    onScoreChange(liveScore);
  }, [liveScore, onScoreChange]);

  function updateBlock(id: string, patch: Partial<StudioEditorBlock>) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  function addParagraphAfterSelected() {
    const newId = `sb-${Date.now()}`;
    const newBlock: StudioEditorBlock = {
      id: newId,
      kind: "p",
      text: "Write your next paragraph here, or switch heading levels (H1–H6) from the toolbar above.",
    };
    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === selectedBlockId);
      if (idx === -1) return [...prev, newBlock];
      const next = [...prev];
      next.splice(idx + 1, 0, newBlock);
      return next;
    });
    setSelectedBlockId(newId);
  }

  function toggleNlpTerm(term: string) {
    setNlpTerms((prev) =>
      prev.map((item) =>
        item.term === term
          ? { ...item, used: item.used >= item.target ? Math.max(0, item.target - 1) : item.target }
          : item,
      ),
    );
  }

  function handlePublishWp() {
    if (wpStatus === "publishing") return;
    setWpStatus("publishing");
    window.setTimeout(() => setWpStatus("published"), 700);
  }

  return (
    <div className="flex h-full flex-col">
      {/* Authentic Rich-Text Formatting Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/95 bg-slate-50/90 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0F172A]/90">
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            aria-label="Block heading or list format"
            value={selectedBlock.kind}
            onChange={(e) =>
              updateBlock(selectedBlock.id, { kind: e.target.value as StudioBlockKind })
            }
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="p">Paragraph</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
            <option value="h5">Heading 5</option>
            <option value="h6">Heading 6</option>
            <option value="ul">Bullet List</option>
          </select>

          <button
            type="button"
            title="Toggle Bold"
            onClick={() => updateBlock(selectedBlock.id, { bold: !selectedBlock.bold })}
            className={`cursor-pointer rounded-lg p-1.5 transition ${
              selectedBlock.bold
                ? "bg-[#5271FF] text-white"
                : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <Bold size={13} />
          </button>
          <button
            type="button"
            title="Toggle Italic"
            onClick={() => updateBlock(selectedBlock.id, { italic: !selectedBlock.italic })}
            className={`cursor-pointer rounded-lg p-1.5 transition ${
              selectedBlock.italic
                ? "bg-[#5271FF] text-white"
                : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <Italic size={13} />
          </button>
          <button
            type="button"
            title="Toggle Underline"
            onClick={() => updateBlock(selectedBlock.id, { underline: !selectedBlock.underline })}
            className={`cursor-pointer rounded-lg p-1.5 transition ${
              selectedBlock.underline
                ? "bg-[#5271FF] text-white"
                : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <Underline size={13} />
          </button>
          <button
            type="button"
            title="Toggle Bullet List"
            onClick={() =>
              updateBlock(selectedBlock.id, {
                kind: selectedBlock.kind === "ul" ? "p" : "ul",
              })
            }
            className={`cursor-pointer rounded-lg p-1.5 transition ${
              selectedBlock.kind === "ul"
                ? "bg-[#5271FF] text-white"
                : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            <List size={13} />
          </button>

          <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

          <button
            type="button"
            onClick={addParagraphAfterSelected}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Plus size={12} /> Add Block
          </button>
          <button
            type="button"
            onClick={() => {
              setBlocks(INITIAL_STUDIO_ARTICLE_BLOCKS);
              setSelectedBlockId("sb2");
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <RotateCcw size={11} /> Reset
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden text-[11px] font-semibold text-slate-500 sm:inline dark:text-slate-400">
            {wordCount} words · Editable
          </span>
          <button
            type="button"
            onClick={handlePublishWp}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold text-white transition ${
              wpStatus === "published"
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-[#5271FF] hover:bg-[#415FE8]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {wpStatus === "publishing"
                ? "Publishing..."
                : wpStatus === "published"
                  ? "Published to WordPress ✓"
                  : "Publish to WordPress"}
            </span>
          </button>
        </div>
      </div>

      {/* 2-Column Editor Body: Plain-Paper Editable Sheet + Live E-E-A-T Inspector */}
      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[1fr_238px]">
        {/* Left: Plain-Paper Editable Document */}
        <div className="min-h-0 space-y-4 overflow-y-auto px-5 py-5 sm:px-8">
          <figure className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-900 shadow-md dark:border-slate-800">
            {!coverImgError ? (
              <img
                src={STUDIO_COVER_URL}
                alt="Editorial workspace featured cover banner for topical authority guide"
                onError={() => setCoverImgError(true)}
                className="aspect-[16/9] max-h-[205px] w-full object-cover object-center"
              />
            ) : (
              <div className="flex aspect-[16/9] max-h-[205px] w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#132044] to-slate-950 p-5 text-center text-white">
                <Sparkles className="h-5 w-5 text-[#93B4FF]" />
                <p className="mt-1.5 text-xs font-bold">AI Featured Cover · 1200×630</p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent px-3.5 pb-2.5 pt-8">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-slate-950/65 px-2.5 py-0.5 text-[11.5px] font-bold text-white backdrop-blur-sm">
                <Sparkles size={10} className="text-[#93B4FF]" />
                1200×630 Discover Cover · {displayDomain}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-0.5 text-[11.5px] font-bold text-emerald-200 backdrop-blur-sm">
                <CheckCircle2 size={10} />
                WCAG Alt 100/100
              </span>
            </div>
          </figure>

          {/* Editable Rich Blocks */}
          <div className="space-y-2.5">
            {blocks.map((block) => {
              const styleClasses = [
                block.bold ? "font-bold" : "",
                block.italic ? "italic" : "",
                block.underline ? "underline underline-offset-4" : "",
              ].join(" ");

              const kindClasses: Record<StudioBlockKind, string> = {
                h1: "text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight",
                h2: "text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white pt-1.5",
                h3: "text-sm sm:text-base font-bold text-slate-900 dark:text-white pt-1",
                h4: "text-sm font-bold text-slate-800 dark:text-slate-100",
                h5: "text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200",
                h6: "text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400",
                p: "text-[13.5px] leading-6 text-slate-700 dark:text-slate-300",
                ul: "text-[13.5px] leading-6 text-slate-700 dark:text-slate-300 pl-3.5 border-l-2 border-[#5271FF]/45",
              };

              return (
                <textarea
                  key={block.id}
                  aria-label={`Editable ${block.kind}`}
                  onFocus={() => setSelectedBlockId(block.id)}
                  onClick={() => setSelectedBlockId(block.id)}
                  rows={
                    block.kind === "ul"
                      ? Math.max(3, block.text.split("\n").length)
                      : block.kind === "p"
                        ? Math.max(2, Math.ceil(block.text.length / 86))
                        : 1
                  }
                  value={block.text}
                  onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                  className={`block w-full resize-none rounded-md bg-transparent px-1 py-0.5 transition focus:bg-[#5271FF]/[0.05] focus:outline-none dark:focus:bg-[#5271FF]/[0.09] ${kindClasses[block.kind]} ${styleClasses}`}
                />
              );
            })}
          </div>

          {/* Embedded Topical Authority Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <th className="px-3 py-2 font-bold">Authority Signal</th>
                  <th className="px-3 py-2 font-bold">Blank AI Chat</th>
                  <th className="px-3 py-2 font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                    DoItWithAI Studio
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                <tr>
                  <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                    Internal Linking
                  </td>
                  <td className="px-3 py-2">Manual or hallucinated</td>
                  <td className="px-3 py-2 font-semibold text-emerald-600 dark:text-emerald-400">
                    Auto-woven from sitemap
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                    Publishing
                  </td>
                  <td className="px-3 py-2">Copy-paste broken HTML</td>
                  <td className="px-3 py-2 font-semibold text-emerald-600 dark:text-emerald-400">
                    1-Click Gutenberg + Media
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Compact Live SEO & NLP Inspector */}
        <aside className="hidden flex-col gap-3.5 border-l border-slate-200/90 bg-slate-50/70 p-4 xl:flex dark:border-slate-800 dark:bg-[#0D1526]/85">
          <div className="rounded-xl border border-slate-200/90 bg-white p-3.5 text-center dark:border-slate-800 dark:bg-[#0B1222]">
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Live Content &amp; E-E-A-T
            </p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight text-[#5271FF] dark:text-[#7C9AFF]">
              {liveScore}
              <span className="text-sm font-semibold text-slate-400">/100</span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#5271FF] to-emerald-500 transition-all duration-300"
                style={{ width: `${liveScore}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
              Author: {authorName}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                NLP Terms (Click to Add)
              </p>
              <span className="font-mono text-[11.5px] font-bold text-emerald-600 dark:text-emerald-400">
                {nlpCoveredCount}/{nlpTerms.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {nlpTerms.map((item) => {
                const done = item.used >= item.target;
                return (
                  <button
                    key={item.term}
                    type="button"
                    onClick={() => toggleNlpTerm(item.term)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11.5px] font-semibold transition ${
                      done
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-slate-200 bg-white text-slate-600 hover:border-[#5271FF] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-300"
                    }`}
                  >
                    {done && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                    <span>{item.term}</span>
                    <span className="font-mono text-[11.5px] opacity-75">
                      {item.used}/{item.target}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-auto rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] p-3 text-[11px] text-emerald-900 dark:border-emerald-400/25 dark:bg-emerald-500/12 dark:text-emerald-200">
            <p className="font-bold">Gutenberg &amp; Schema Ready</p>
            <p className="mt-0.5 opacity-90">
              3 verified citations + 3 sitemap links + Article JSON-LD attached.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
