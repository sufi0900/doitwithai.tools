"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Gauge,
  Globe,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  Mail,
  Plus,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Wand2,
} from "lucide-react";

type StudioTabId = "editor" | "score" | "theatre" | "planner" | "social" | "doit-ai";

interface StudioTabMeta {
  id: StudioTabId;
  label: string;
  shortLabel: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STUDIO_TABS: StudioTabMeta[] = [
  { id: "editor", label: "Editor & Article AI", shortLabel: "Editor", icon: FileText },
  { id: "score", label: "Live Score & NLP", shortLabel: "Score", badge: "94", icon: Gauge },
  { id: "theatre", label: "Writing Theatre", shortLabel: "Theatre", badge: "12", icon: Layers },
  { id: "planner", label: "Keywords & Planner", shortLabel: "Planner", icon: CalendarDays },
  { id: "social", label: "Social & Email Kit", shortLabel: "Social", icon: Share2 },
  { id: "doit-ai", label: "DoIt AI Agent", shortLabel: "DoIt AI", icon: Bot },
];

const NLP_TERMS = [
  { id: "t1", term: "search intent", defaultActive: true },
  { id: "t2", term: "topical authority", defaultActive: true },
  { id: "t3", term: "AI Overviews", defaultActive: true },
  { id: "t4", term: "internal link graph", defaultActive: false },
  { id: "t5", term: "semantic clustering", defaultActive: false },
  { id: "t6", term: "JSON-LD schema", defaultActive: false },
  { id: "t7", term: "entity grounding", defaultActive: false },
];

const THEATRE_STAGES = [
  "Article Brief",
  "Internal Links",
  "Source Research",
  "Keywords & Intent",
  "Search Metadata",
  "Article Outline",
  "Featured Image",
  "Section Drafts",
  "Section Visuals",
  "Editorial Review",
  "Social & Video Assets",
  "Article AI & Context",
];

const KEYWORD_IDEAS = [
  { id: "kw1", keyword: "b2b saas content audit template", intent: "Commercial", kd: 28, day: "Thu 12" },
  { id: "kw2", keyword: "how to rank in google ai overviews", intent: "Informational", kd: 34, day: "Sat 14" },
  { id: "kw3", keyword: "internal linking strategy for blogs", intent: "Guide", kd: 22, day: "Mon 16" },
];

const SOCIAL_CHANNELS = [
  {
    id: "linkedin",
    label: "LinkedIn",
    tag: "Carousel Hook",
    content:
      "Most teams publish 20 blog posts a month and wonder why Google AI Overviews skip them.\n\nWe audited 140+ pages and found 3 structural signals that double citation rate:\n1. 45-word direct answer directly under every H2\n2. Verified internal link clusters from your live sitemap\n3. Original comparison tables + inline infographics\n\nFull breakdown in our latest guide →",
  },
  {
    id: "instagram",
    label: "Instagram",
    tag: "Slide 1–5 Caption",
    content:
      "Stop writing SEO articles from blank prompts.\n\nSlide 1: Why generic AI drafts stall on page 3\nSlide 2: Start with live SERP & PAA gaps\nSlide 3: Lock Brand DNA + sitemap links\nSlide 4: Score NLP coverage before hitting publish\n\nSave this checklist for your next content sprint.",
  },
  {
    id: "x",
    label: "X Thread",
    tag: "4-Post Thread",
    content:
      "1/ Ranking on Google in 2026 isn't about word count—it's about answer density.\n\nHere's the exact 12-stage workflow we use to turn one target keyword into a citation-ready guide + inline visual in minutes (thread):",
  },
  {
    id: "newsletter",
    label: "Email Newsletter",
    tag: "Subscriber Digest",
    content:
      "Subject: The 3-part fix for articles that don't get cited by AI search\n\nHi there — this week we broke down how to map your existing sitemap URLs directly into new long-form briefs so every article strengthens topical authority...",
  },
];

export function FlagshipStudioSimulatorV2({
  className = "",
}: {
  className?: string;
}) {
  const [activeTab, setActiveTab] = useState<StudioTabId>("editor");
  const [replayCount, setReplayCount] = useState(0);

  // Tab 1: Editor & Article AI state
  const [diffApplied, setDiffApplied] = useState(false);

  // Tab 2: Live Content Score & NLP state
  const [activeTerms, setActiveTerms] = useState<string[]>(
    NLP_TERMS.filter((t) => t.defaultActive).map((t) => t.id),
  );

  // Tab 3: Writing Theatre live sequential animation
  const [completedStages, setCompletedStages] = useState(0);

  // Tab 4: Keywords -> Planner state
  const [queuedKeywords, setQueuedKeywords] = useState<string[]>(["kw1"]);

  // Tab 5: Social & Email channel state
  const [activeChannel, setActiveChannel] = useState("linkedin");
  const [copiedSocial, setCopiedSocial] = useState(false);

  // Tab 6: DoIt AI live thinking -> response reveal
  const [aiReady, setAiReady] = useState(false);

  function selectTab(tab: StudioTabId) {
    setActiveTab(tab);
    setReplayCount((c) => c + 1);
  }

  function handleReplay() {
    setReplayCount((c) => c + 1);
    if (activeTab === "editor") setDiffApplied(false);
    if (activeTab === "score") {
      setActiveTerms(NLP_TERMS.filter((t) => t.defaultActive).map((t) => t.id));
    }
  }

  // Re-trigger Writing Theatre step-by-step animation whenever Theatre tab is selected or replayed
  useEffect(() => {
    if (activeTab !== "theatre") return;
    setCompletedStages(0);
    const interval = window.setInterval(() => {
      setCompletedStages((prev) => {
        if (prev >= THEATRE_STAGES.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 340);
    return () => window.clearInterval(interval);
  }, [activeTab, replayCount]);

  // Re-trigger DoIt AI brief thinking pulse whenever DoIt AI tab is selected or replayed
  useEffect(() => {
    if (activeTab !== "doit-ai") return;
    setAiReady(false);
    const timer = window.setTimeout(() => setAiReady(true), 850);
    return () => window.clearTimeout(timer);
  }, [activeTab, replayCount]);

  const toggleTerm = (id: string) => {
    setActiveTerms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleQueueKeyword = (id: string) => {
    setQueuedKeywords((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Live calculated score for Tab 2 speedometer
  const liveScore = Math.min(98, 72 + activeTerms.length * 4);
  const arcLength = 251.2; // semi-circle r=80 -> pi * 80
  const arcOffset = arcLength - (arcLength * liveScore) / 100;

  const selectedSocial =
    SOCIAL_CHANNELS.find((c) => c.id === activeChannel) ?? SOCIAL_CHANNELS[0];

  const handleCopySocial = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(selectedSocial.content).catch(() => {});
    }
    setCopiedSocial(true);
    window.setTimeout(() => setCopiedSocial(false), 1600);
  };

  const theatrePercent = Math.round((completedStages / THEATRE_STAGES.length) * 100);

  return (
    <section
      aria-label="Interactive Do It With AI Studio Preview"
      className={`overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0b1020] shadow-[0_32px_90px_-30px_rgba(2,6,23,0.95)] ${className}`}
    >
      {/* Top Studio Chrome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#080d1a] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/75" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/75" />
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-white">Do It With AI Studio</span>
            <span className="hidden text-slate-600 sm:inline">/</span>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 sm:inline-flex">
              <Globe className="h-3 w-3" />
              acme-saas.io · 142 URLs synced
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-[11px] text-slate-400 md:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Interactive Preview · Click any panel
          </span>
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:border-indigo-400/40 hover:bg-indigo-500/15 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </button>
        </div>
      </div>

      {/* Main Studio Body: Left Sidebar Rail + Active Interactive Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-[224px_minmax(0,1fr)]">
        {/* Left Navigation Rail */}
        <aside className="border-b border-white/[0.08] bg-[#090e1c] p-2.5 lg:border-b-0 lg:border-r">
          <p className="mb-2 hidden px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 lg:block">
            Workspace Panels
          </p>
          <div
            role="tablist"
            aria-label="Studio workspace views"
            className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {STUDIO_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectTab(tab.id)}
                  className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-all ${
                    isActive
                      ? "border border-indigo-400/35 bg-indigo-500/18 text-white shadow-[0_0_20px_-6px_rgba(99,102,241,0.65)]"
                      : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? "text-indigo-300" : "text-slate-500"
                      }`}
                    />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                  </span>
                  {tab.badge && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? "bg-indigo-400/25 text-indigo-100"
                          : "bg-white/[0.06] text-slate-400"
                      }`}
                    >
                      {tab.id === "score" ? liveScore : tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Mini Brand DNA Card in Sidebar */}
          <div className="mt-4 hidden rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 lg:block">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-200">
              <span>Brand DNA</span>
              <span className="text-emerald-400">Synced</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Voice: Direct, tactical SaaS. Internal links &amp; product entities auto-injected.
            </p>
          </div>
        </aside>

        {/* Active Interactive Canvas (re-animates cleanly via key on tab/replay) */}
        <div
          key={`${activeTab}-${replayCount}`}
          className="min-h-[430px] p-4 sm:p-6 animate-[fadeSlideIn_260ms_ease-out]"
        >
          <style>{`
            @keyframes fadeSlideIn {
              from { opacity: 0; transform: translateY(6px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>

          {/* ── TAB 1: LIVE EDITOR & ARTICLE AI ─────────────────────────── */}
          {activeTab === "editor" && (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_270px]">
              <div className="rounded-xl border border-white/[0.08] bg-[#0e1529] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <span className="rounded bg-white/[0.06] px-2 py-0.5 text-slate-200">H1</span>
                    <span className="rounded bg-white/[0.04] px-2 py-0.5">H2</span>
                    <span className="rounded bg-white/[0.04] px-2 py-0.5">Bold</span>
                    <span className="inline-flex items-center gap-1 rounded bg-indigo-500/15 px-2 py-0.5 text-indigo-200">
                      <Link2 className="h-3 w-3" /> 6 Internal Links
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                      diffApplied
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-indigo-500/15 text-indigo-200"
                    }`}
                  >
                    Score: {diffApplied ? "94 / 100" : "84 / 100"}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white sm:text-lg">
                  How to Structure B2B Guides for Google AI Overviews in 2026
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Direct answer blocks placed immediately beneath each H2 give search crawlers and
                  LLM retrieval systems clean, verifiable claims to cite.
                </p>

                {/* Interactive Article AI Inline Diff Box */}
                <div className="mt-3.5 rounded-xl border border-indigo-400/30 bg-[#0a1020] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-300">
                      <Wand2 className="h-3.5 w-3.5" />
                      Article AI · Grounded Revision
                    </span>
                    <button
                      type="button"
                      onClick={() => setDiffApplied((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                        diffApplied
                          ? "border border-white/15 bg-white/[0.05] text-slate-200 hover:bg-white/10"
                          : "bg-indigo-600 text-white hover:bg-indigo-500"
                      }`}
                    >
                      {diffApplied ? (
                        <>
                          <RotateCcw className="h-3 w-3" /> Undo Revision
                        </>
                      ) : (
                        <>
                          <Check className="h-3 w-3" /> Apply Suggestion (+10 Score)
                        </>
                      )}
                    </button>
                  </div>

                  {!diffApplied ? (
                    <div className="mt-2.5 space-y-2 text-xs leading-relaxed">
                      <p className="rounded-lg border border-rose-500/20 bg-rose-500/[0.07] px-2.5 py-1.5 text-rose-200/85 line-through">
                        Internal links are important for SEO and help users find more pages on your
                        site over time.
                      </p>
                      <p className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-1.5 text-emerald-100">
                        Anchor every pillar section to 2–3 verified cluster pages from your sitemap—such
                        as your <span className="underline decoration-emerald-400">/technical-seo-checklist</span>—to
                        reinforce topical authority and cut crawl depth.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs leading-relaxed text-emerald-100">
                      <span className="mb-1 inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Applied to live draft
                      </span>
                      <p>
                        Anchor every pillar section to 2–3 verified cluster pages from your sitemap—such
                        as your <span className="underline decoration-emerald-400">/technical-seo-checklist</span>—to
                        reinforce topical authority and cut crawl depth.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Mini Panel: Inline Section Infographic */}
              <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0e1529] p-4">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-200">
                    <span className="inline-flex items-center gap-1.5">
                      <ImageIcon className="h-3.5 w-3.5 text-indigo-300" />
                      Inline Section Visual
                    </span>
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                      SVG Ready
                    </span>
                  </div>
                  <div className="mt-3 rounded-lg border border-indigo-400/20 bg-[#090f1f] p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                      Citation Funnel
                    </p>
                    <div className="mt-2.5 space-y-2">
                      {[
                        { step: "01", title: "Live SERP & PAA Gap", pct: "100%" },
                        { step: "02", title: "45-Word H2 Answer", pct: "84%" },
                        { step: "03", title: "Sitemap Link Cluster", pct: "72%" },
                      ].map((row) => (
                        <div key={row.step} className="space-y-1">
                          <div className="flex justify-between text-[10.5px] text-slate-300">
                            <span>
                              <strong className="text-indigo-300">{row.step}</strong> · {row.title}
                            </span>
                            <span className="text-emerald-300">{row.pct}</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                              style={{ width: row.pct }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                  Generated natively inside your draft—exportable as crisp SVG or 1200×630 PNG.
                </p>
              </div>
            </div>
          )}

          {/* ── TAB 2: LIVE CONTENT SCORE & CLICKABLE NLP TERMS ─────────── */}
          {activeTab === "score" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[260px_minmax(0,1fr)]">
              {/* Real Studio 188px Speedometer Card */}
              <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.08] bg-[#0e1529] p-5 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Live Content Score
                </p>
                <div className="relative mt-3 flex items-center justify-center">
                  <svg viewBox="0 0 200 115" className="h-[110px] w-[188px]">
                    <path
                      d="M 20 100 A 80 80 0 0 1 180 100"
                      fill="none"
                      stroke="rgba(148,163,184,0.16)"
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 20 100 A 80 80 0 0 1 180 100"
                      fill="none"
                      stroke={liveScore >= 88 ? "#10b981" : "#6366f1"}
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeDasharray={arcLength}
                      strokeDashoffset={arcOffset}
                      style={{ transition: "stroke-dashoffset 450ms ease, stroke 300ms ease" }}
                    />
                  </svg>
                  <div className="absolute bottom-1 flex flex-col items-center">
                    <span className="text-3xl font-extrabold tracking-tight text-white">
                      {liveScore}
                    </span>
                    <span className="text-[10.5px] font-semibold text-emerald-400">
                      {liveScore >= 90 ? "Citation Ready" : "Strong Draft"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid w-full grid-cols-2 gap-2 text-left">
                  {[
                    { k: "Words", v: "2,140" },
                    { k: "Headings", v: "14 H2/H3" },
                    { k: "NLP Terms", v: `${activeTerms.length}/${NLP_TERMS.length}` },
                    { k: "Readability", v: "Grade 8" },
                  ].map((stat) => (
                    <div
                      key={stat.k}
                      className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5"
                    >
                      <span className="block text-[10px] text-slate-400">{stat.k}</span>
                      <span className="text-xs font-bold text-slate-100">{stat.v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive NLP Chips + Live Impact */}
              <div className="rounded-xl border border-white/[0.08] bg-[#0e1529] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Click NLP terms to insert &amp; watch your score update live
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Extracted from top-ranking SERP competitors and AI answer citations.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {NLP_TERMS.map((item) => {
                    const active = activeTerms.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleTerm(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                            : "border-amber-400/30 bg-amber-500/10 text-amber-200 hover:border-indigo-400/50 hover:bg-indigo-500/15 hover:text-white"
                        }`}
                      >
                        {active ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Plus className="h-3.5 w-3.5 text-amber-300" />
                        )}
                        {item.term}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#090f1f] p-3.5 text-xs leading-relaxed text-slate-300">
                  <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                    Live Draft Coverage Preview
                  </span>
                  To build lasting{" "}
                  <mark className="rounded bg-emerald-500/20 px-1 text-emerald-200">
                    topical authority
                  </mark>{" "}
                  and match{" "}
                  <mark className="rounded bg-emerald-500/20 px-1 text-emerald-200">
                    search intent
                  </mark>
                  , pair concise{" "}
                  <mark className="rounded bg-emerald-500/20 px-1 text-emerald-200">
                    AI Overviews
                  </mark>{" "}
                  summaries with{" "}
                  {activeTerms.includes("t4") ? (
                    <mark className="rounded bg-indigo-500/25 px-1 text-indigo-200">
                      a clean internal link graph
                    </mark>
                  ) : (
                    <span className="text-slate-500">[click &quot;internal link graph&quot;]</span>
                  )}
                  ,{" "}
                  {activeTerms.includes("t5") ? (
                    <mark className="rounded bg-indigo-500/25 px-1 text-indigo-200">
                      semantic clustering
                    </mark>
                  ) : (
                    <span className="text-slate-500">[click &quot;semantic clustering&quot;]</span>
                  )}
                  , and{" "}
                  {activeTerms.includes("t6") ? (
                    <mark className="rounded bg-indigo-500/25 px-1 text-indigo-200">
                      JSON-LD schema
                    </mark>
                  ) : (
                    <span className="text-slate-500">[click &quot;JSON-LD schema&quot;]</span>
                  )}
                  .
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 3: 12-STAGE WRITING THEATRE ─────────────────────────── */}
          {activeTab === "theatre" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#0e1529] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      12-Stage Live Writing Theatre
                    </h3>
                    <p className="text-xs text-slate-400">
                      Every stage runs sequentially with live progress—no black-box single-prompt generation.
                    </p>
                  </div>
                  <span className="rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-200">
                    {theatrePercent}% Complete
                  </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 transition-all duration-300"
                    style={{ width: `${theatrePercent}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {THEATRE_STAGES.map((stage, idx) => {
                  const isDone = idx < completedStages;
                  const isActive = idx === completedStages && completedStages < THEATRE_STAGES.length;
                  return (
                    <div
                      key={stage}
                      className={`rounded-xl border p-3 transition-all duration-200 ${
                        isDone
                          ? "border-emerald-500/30 bg-emerald-500/[0.07]"
                          : isActive
                            ? "border-indigo-400/50 bg-indigo-500/15 shadow-[0_0_20px_-6px_rgba(99,102,241,0.6)]"
                            : "border-white/[0.06] bg-[#0e1529]/70 opacity-65"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Step {idx + 1}
                        </span>
                        {isDone ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : isActive ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-300" />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-slate-600" />
                        )}
                      </div>
                      <p className="mt-1.5 text-xs font-semibold text-white">{stage}</p>
                      <p className="mt-0.5 text-[10.5px] text-slate-400">
                        {isDone ? "Complete" : isActive ? "Working..." : "Waiting"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── TAB 4: KEYWORDS & EDITORIAL PLANNER ─────────────────────── */}
          {activeTab === "planner" && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="rounded-xl border border-white/[0.08] bg-[#0e1529] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <Search className="h-3.5 w-3.5 text-indigo-300" />
                    Keyword Opportunities
                  </span>
                  <span className="text-[11px] text-slate-400">Click + Queue to schedule</span>
                </div>
                <div className="space-y-2">
                  {KEYWORD_IDEAS.map((item) => {
                    const queued = queuedKeywords.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#090f1f] px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-100">
                            {item.keyword}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-slate-400">
                            {item.intent} · KD {item.kd}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleQueueKeyword(item.id)}
                          className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                            queued
                              ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                              : "bg-indigo-600 text-white hover:bg-indigo-500"
                          }`}
                        >
                          {queued ? "Scheduled ✓" : "+ Queue"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#0e1529] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                    <CalendarDays className="h-3.5 w-3.5 text-indigo-300" />
                    Editorial Content Calendar
                  </span>
                  <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-indigo-200">
                    {queuedKeywords.length + 1} Active Slots
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.07] p-2.5">
                    <span className="text-[10px] font-bold uppercase text-emerald-300">
                      Tue 10 · Ready
                    </span>
                    <p className="mt-1 text-xs font-semibold text-white">
                      AI Search Citation Checklist
                    </p>
                  </div>

                  {KEYWORD_IDEAS.map((item) => {
                    const queued = queuedKeywords.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`rounded-lg border p-2.5 transition-all ${
                          queued
                            ? "border-indigo-400/35 bg-indigo-500/12"
                            : "border-dashed border-white/10 bg-white/[0.02] opacity-45"
                        }`}
                      >
                        <span className="text-[10px] font-bold uppercase text-indigo-300">
                          {item.day} · {queued ? "Queued" : "Open Slot"}
                        </span>
                        <p className="mt-1 line-clamp-2 text-xs font-semibold text-white">
                          {queued ? item.keyword : "Queue a keyword on the left"}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 5: SOCIAL & EMAIL DISTRIBUTION ──────────────────────── */}
          {activeTab === "social" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {SOCIAL_CHANNELS.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveChannel(ch.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        activeChannel === ch.id
                          ? "border-indigo-400/45 bg-indigo-500/20 text-white"
                          : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
                      }`}
                    >
                      {ch.id === "newsletter" ? (
                        <Mail className="h-3 w-3 text-indigo-300" />
                      ) : (
                        <Share2 className="h-3 w-3 text-indigo-300" />
                      )}
                      {ch.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleCopySocial}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-indigo-400/40 hover:bg-indigo-500/15"
                >
                  {copiedSocial ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy Draft
                    </>
                  )}
                </button>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#0e1529] p-4 sm:p-5">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{selectedSocial.label}</span>
                  <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-indigo-200">
                    {selectedSocial.tag} · Auto-generated from article
                  </span>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-200">
                  {selectedSocial.content}
                </pre>
              </div>
            </div>
          )}

          {/* ── TAB 6: DOIT AI BRAND-AWARE AGENT ────────────────────────── */}
          {activeTab === "doit-ai" && (
            <div className="space-y-3.5 rounded-xl border border-white/[0.08] bg-[#0e1529] p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-500/20 text-indigo-300">
                    <Bot className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">DoIt AI · Site-Aware Strategist</p>
                    <p className="text-[10.5px] text-slate-400">
                      Grounded in acme-saas.io Brand DNA, 142 sitemap URLs &amp; saved articles
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-300">
                  Live Context
                </span>
              </div>

              <div className="ml-auto max-w-[82%] rounded-xl bg-indigo-600/90 px-3.5 py-2 text-xs font-medium text-white">
                Which of our saved drafts should we refresh first for Google AI Overviews?
              </div>

              {!aiReady ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-3 text-xs text-indigo-200">
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-300" />
                  <span>Exploring Brand DNA, saved articles &amp; sitemap internal links...</span>
                </div>
              ) : (
                <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#090f1f] p-3.5 text-xs leading-relaxed text-slate-200">
                  <p>
                    Prioritize <strong className="text-white">B2B SaaS Onboarding Checklist</strong>{" "}
                    (2,140 words): adding a 45-word summary box under H2 #2 and linking to{" "}
                    <span className="text-indigo-300">/guides/activation-metrics</span> closes your
                    biggest citation gap.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                      <FileText className="h-3 w-3 text-indigo-300" />
                      Inspect: B2B Onboarding Checklist
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200">
                      <Activity className="h-3 w-3" />
                      Open On-Page SEO Workbench
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
                      <Sparkles className="h-3 w-3" />
                      Run GEO Prompt Matrix
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
