"use client";

import React, { useEffect, useState } from "react";
import {
  Bold,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  Gauge,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Italic,
  List,
  Loader2,
  Mail,
  Monitor,
  MousePointerClick,
  Plus,
  RotateCcw,
  Search,
  Send,
  Share2,
  Smartphone,
  Sparkles,
  Wand2,
} from "lucide-react";

type StudioTabId =
  | "editor"
  | "score"
  | "meta"
  | "readability"
  | "visuals"
  | "keywords"
  | "social-ai";

const STUDIO_TABS: {
  id: StudioTabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "editor", label: "Editor & Article AI", shortLabel: "Editor", icon: FileText },
  { id: "score", label: "Content Score & NLP", shortLabel: "Score", icon: Gauge },
  { id: "meta", label: "Meta & SERP", shortLabel: "Meta", icon: Search },
  { id: "readability", label: "Readability", shortLabel: "Readability", icon: BookOpen },
  { id: "visuals", label: "Visuals & FAQs", shortLabel: "Visuals", icon: ImageIcon },
  { id: "keywords", label: "Keyword Planner", shortLabel: "Keywords", icon: List },
  { id: "social-ai", label: "Social & DoIt AI", shortLabel: "Social & AI", icon: Bot },
];

const INITIAL_HIGHLIGHT_TEXT =
  "Understanding how artificial intelligence processes page content transforms basic SEO maintenance into an efficient publishing workflow. Search engines evaluate title tags, snippet structure, and entity clarity to decide which pages earn top clicks and AI citations.";

const TRANSFORMATIONS: Record<string, string> = {
  Rewrite:
    "AI search engines evaluate heading hierarchy, answer clarity, and verified internal links to pick which pages earn top organic clicks and AI Overview citations.",
  Simplify:
    "Clear headings, direct answers, and relevant internal links help both Google Search and AI assistants understand—and cite—your articles faster.",
  "Add example":
    "For example, placing a 45-word summary directly under your H2 and linking to /studio/on-page gives Google AI Overviews a clean, self-contained answer to cite.",
  Shorten:
    "Structured headings, concise answers, and real sitemap links help your articles rank and earn AI citations.",
  Expand:
    "Modern search engines and LLM retrieval pipelines parse more than keywords—they inspect H1–H3 hierarchy, 45-word answer density, verifiable outbound citations, and internal link graphs from your live sitemap to decide which brand earns the citation.",
  "To bullets":
    "• Lead every H2 with a 40–50 word direct answer\n• Anchor claims to verified internal sitemap URLs\n• Pair text with structured tables and inline SVG visuals",
  "To numbered steps":
    "1. Map live SERP & People Also Ask questions\n2. Write answer-first H2 blocks in your Brand DNA\n3. Verify NLP coverage, readability & FAQ schema before export",
  "To callout":
    "Key Takeaway: Answer-first H2 leads paired with verified sitemap links lift both traditional organic CTR and AI Overview citation eligibility.",
  "To table":
    "| Signal | Generic Draft | Studio Draft |\n| H2 Lead | Vague intro | 45-word direct answer |\n| Links | Manual / missing | Auto-mapped from sitemap |",
};

const NLP_TERMS = [
  { id: "n1", label: "meta description", active: true },
  { id: "n2", label: "click-through rate", active: true },
  { id: "n3", label: "search intent", active: true },
  { id: "n4", label: "SERP preview", active: false },
  { id: "n5", label: "pixel width", active: false },
  { id: "n6", label: "AI Overviews", active: false },
  { id: "n7", label: "JSON-LD schema", active: false },
];

const KEYWORD_ROWS = [
  { id: "k1", kw: "ai meta description generator tutorial", intent: "Guide", kd: 24, vol: "2.4k" },
  { id: "k2", kw: "how to rank in google ai overviews", intent: "Informational", kd: 36, vol: "6.8k" },
  { id: "k3", kw: "b2b saas seo content brief template", intent: "Commercial", kd: 28, vol: "1.9k" },
  { id: "k4", kw: "internal linking strategy for large blogs", intent: "Guide", kd: 31, vol: "3.1k" },
  { id: "k5", kw: "faqpage schema json-ld best practices", intent: "Technical", kd: 19, vol: "1.5k" },
  { id: "k6", kw: "content decay refresh checklist", intent: "Guide", kd: 22, vol: "1.1k" },
  { id: "k7", kw: "serp pixel width checker for titles", intent: "Tool", kd: 18, vol: "2.2k" },
  { id: "k8", kw: "geo vs traditional seo metrics 2026", intent: "Comparison", kd: 29, vol: "4.3k" },
];

const CHAT_SCRIPT = {
  user: "Which saved guide should we refresh first for Google AI Overviews?",
  reply:
    "Refresh 'AI Meta Description Generator Tutorial' (2,658 words) first. Tightening the H2 lead to 45 words and linking to /tools/meta-description-generator closes your highest-impact citation gap.",
};

export function FlagshipStudioSimulatorV2({
  className = "",
}: {
  className?: string;
}) {
  const [activeTab, setActiveTab] = useState<StudioTabId>("editor");
  const [replayCount, setReplayCount] = useState(0);

  // Tab 1: Editable Rich Text Editor + Floating Ask Article AI Popover
  const [articleTitle, setArticleTitle] = useState(
    "How to Write Perfect Meta Descriptions with AI: A Step-by-Step Tutorial",
  );
  const [selectedParagraph, setSelectedParagraph] = useState(INITIAL_HIGHLIGHT_TEXT);
  const [popoverOpen, setPopoverOpen] = useState(true);
  const [customEditPrompt, setCustomEditPrompt] = useState("");
  const [activeFormat, setActiveFormat] = useState<string>("Paragraph");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);

  // Tab 2: Live Rainbow Speedometer Score & NLP
  const [activeNlp, setActiveNlp] = useState<string[]>(
    NLP_TERMS.filter((t) => t.active).map((t) => t.id),
  );

  // Tab 3: Editable Meta & SERP + AI Citation Preview
  const [metaTitle, setMetaTitle] = useState(
    "AI Meta Description Generator Tutorial: Step-by-Step Guide",
  );
  const [urlSlug, setUrlSlug] = useState("ai-meta-description-generator-tutorial");
  const [metaDesc, setMetaDesc] = useState(
    "Learn how to write high-converting SEO snippets using an AI meta description generator. Follow our practical tutorial, examples, and best practices.",
  );
  const [serpDevice, setSerpDevice] = useState<"desktop" | "mobile">("desktop");
  const [citationEngine, setCitationEngine] = useState<"aio" | "perplexity" | "chatgpt">("aio");

  // Tab 4: Readability & Burstiness
  const [audience, setAudience] = useState("General web readers (grade 9)");
  const [highlightMode, setHighlightMode] = useState<string>("very-hard");

  // Tab 5: Visuals (6) & FAQs
  const [visualSubTab, setVisualSubTab] = useState<"visuals" | "faqs">("visuals");

  // Tab 6: Scrollable Keyword Planner
  const [queuedIds, setQueuedIds] = useState<string[]>(["k1", "k3"]);

  // Tab 7: Social & Animated DoIt AI
  const [socialSubTab, setSocialSubTab] = useState<"doit-ai" | "social">("doit-ai");
  const [socialChannel, setSocialChannel] = useState<"linkedin" | "instagram" | "x" | "newsletter">("linkedin");
  const [typedUser, setTypedUser] = useState("");
  const [chatStage, setChatStage] = useState<"typing" | "thinking" | "done">("typing");

  function selectTab(tab: StudioTabId) {
    setActiveTab(tab);
    setReplayCount((c) => c + 1);
  }

  function handleReplay() {
    setReplayCount((c) => c + 1);
    if (activeTab === "editor") {
      setSelectedParagraph(INITIAL_HIGHLIGHT_TEXT);
      setPopoverOpen(true);
    }
    if (activeTab === "score") {
      setActiveNlp(NLP_TERMS.filter((t) => t.active).map((t) => t.id));
    }
  }

  // Animated DoIt AI chatbot loop whenever Tab 7 (doit-ai) opens or replays
  useEffect(() => {
    if (activeTab !== "social-ai" || socialSubTab !== "doit-ai") return;
    setTypedUser("");
    setChatStage("typing");
    let i = 0;
    const typeTimer = window.setInterval(() => {
      i += 2;
      setTypedUser(CHAT_SCRIPT.user.slice(0, i));
      if (i >= CHAT_SCRIPT.user.length) {
        window.clearInterval(typeTimer);
        setChatStage("thinking");
        window.setTimeout(() => setChatStage("done"), 950);
      }
    }, 28);
    return () => window.clearInterval(typeTimer);
  }, [activeTab, socialSubTab, replayCount]);

  function applyTransform(key: string) {
    if (TRANSFORMATIONS[key]) {
      setSelectedParagraph(TRANSFORMATIONS[key]);
    }
  }

  function handleCustomAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!customEditPrompt.trim()) return;
    setSelectedParagraph(
      `[Updated per "${customEditPrompt.trim()}"] Place a crisp 45-word answer under each H2, keep meta descriptions between 145–158 characters, and anchor to your verified sitemap pages.`,
    );
    setCustomEditPrompt("");
  }

  // Live rainbow speedometer math
  const liveScore = Math.min(98, 70 + activeNlp.length * 4);
  const arcLen = 251.2;
  const arcOffset = arcLen - (arcLen * liveScore) / 100;
  const titlePx = Math.round(metaTitle.length * 9.1);
  const descPx = Math.round(metaDesc.length * 6.2);

  return (
    <section
      aria-label="Interactive Do It With AI Studio Workspace Preview"
      className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_28px_70px_-30px_rgba(15,23,42,0.16)] dark:border-slate-800 dark:bg-[#0F1523] dark:shadow-[0_32px_90px_-30px_rgba(2,6,23,0.95)] ${className}`}
    >
      {/* Top Studio Header Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-[#0B101D]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-slate-900 dark:text-white">Do It With AI Studio</span>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 sm:inline-flex">
              <Globe className="h-3 w-3" />
              acme-saas.io · 142 URLs synced
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" />
            Live interactive simulation
          </span>
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-[#5271FF]/50 dark:hover:text-[#93B4FF]"
          >
            <RotateCcw className="h-3 w-3" />
            Replay
          </button>
        </div>
      </div>

      {/* Main Studio Shell: Left Sidebar + Active Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-[216px_minmax(0,1fr)]">
        {/* Left Navigation Rail */}
        <aside className="border-b border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-[#0C1220] lg:border-b-0 lg:border-r">
          <p className="mb-2 hidden px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 lg:block">
            Studio Workspace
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
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/30"
                      : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? "text-white" : "text-slate-400 dark:text-slate-500"
                    }`}
                  />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Panel Canvas */}
        <div
          key={`${activeTab}-${replayCount}`}
          className="min-h-[480px] p-4 sm:p-6 animate-[studioFadeIn_240ms_ease-out]"
        >
          <style>{`
            @keyframes studioFadeIn {
              from { opacity: 0; transform: translateY(5px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>

          {/* ── TAB 1: FULL EDITABLE RICH-TEXT EDITOR + FLOATING ASK ARTICLE AI ── */}
          {activeTab === "editor" && (
            <div className="flex flex-col rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
              {/* Real Editor Formatting Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2 dark:border-slate-800 dark:bg-[#0D1322]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    aria-label="Text block style"
                    value={activeFormat}
                    onChange={(e) => setActiveFormat(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option>Paragraph</option>
                    <option>Heading 1</option>
                    <option>Heading 2</option>
                    <option>Heading 3</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setIsBold((b) => !b)}
                    aria-pressed={isBold}
                    title="Toggle bold"
                    className={`rounded-lg border p-1.5 transition ${
                      isBold
                        ? "border-[#5271FF] bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]"
                        : "border-transparent text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Bold className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsItalic((i) => !i)}
                    aria-pressed={isItalic}
                    title="Toggle italic"
                    className={`rounded-lg border p-1.5 transition ${
                      isItalic
                        ? "border-[#5271FF] bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]"
                        : "border-transparent text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Italic className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPopoverOpen((o) => !o)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#5271FF]/35 bg-[#5271FF]/10 px-2.5 py-1 text-xs font-semibold text-[#4A6CF7] transition hover:bg-[#5271FF]/20 dark:text-[#93B4FF]"
                  >
                    <Sparkles className="h-3 w-3" />
                    {popoverOpen ? "Hide Selection Menu" : "Highlight & Ask Article AI"}
                  </button>
                </div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Editable Canvas · 2,658 words · 13 min read
                </span>
              </div>

              {/* Spacious Editable Document Area (No Right Panel) */}
              <div className="relative p-5 sm:p-7">
                <input
                  type="text"
                  value={articleTitle}
                  onChange={(e) => setArticleTitle(e.target.value)}
                  aria-label="Editable article title"
                  className="w-full bg-transparent text-xl font-extrabold tracking-tight text-slate-900 focus:outline-none dark:text-white sm:text-2xl"
                />

                <h4 className="mt-5 text-sm font-bold text-slate-900 dark:text-slate-100 sm:text-base">
                  Understanding the Role of AI in Meta Tag Optimization
                </h4>

                {/* Editable Highlighted Paragraph */}
                <div className="relative mt-2.5">
                  <textarea
                    rows={4}
                    value={selectedParagraph}
                    onChange={(e) => setSelectedParagraph(e.target.value)}
                    aria-label="Editable selected article paragraph"
                    className={`w-full resize-none rounded-xl border p-3.5 text-sm leading-relaxed transition focus:outline-none ${
                      popoverOpen
                        ? "border-[#5271FF]/50 bg-[#5271FF]/[0.08] text-slate-900 dark:bg-[#5271FF]/15 dark:text-white"
                        : "border-slate-200 bg-slate-50/60 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
                    } ${isBold ? "font-semibold" : "font-normal"} ${isItalic ? "italic" : ""}`}
                  />

                  {/* Authentic Floating "Ask Article AI" Selection Popover */}
                  {popoverOpen && (
                    <div className="mt-3 max-w-md rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xl shadow-slate-900/15 dark:border-slate-700 dark:bg-[#141C2F] dark:shadow-black/70">
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                          <Wand2 className="h-3.5 w-3.5" />
                          Ask Article AI
                        </span>
                        <span className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                          Click any action to transform live
                        </span>
                      </div>

                      <form onSubmit={handleCustomAsk} className="mt-2.5 flex gap-1.5">
                        <input
                          type="text"
                          value={customEditPrompt}
                          onChange={(e) => setCustomEditPrompt(e.target.value)}
                          placeholder="Describe an edit..."
                          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-[#0B101D] dark:text-white"
                        />
                        <button
                          type="submit"
                          aria-label="Apply custom edit"
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#5271FF] text-white transition hover:bg-[#415ee6]"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </form>

                      <div className="mt-3 space-y-2">
                        <div>
                          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Edit text
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {["Rewrite", "Simplify", "Add example", "Shorten", "Expand"].map((act) => (
                              <button
                                key={act}
                                type="button"
                                onClick={() => applyTransform(act)}
                                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF]/50 hover:bg-[#5271FF]/10 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:text-[#93B4FF]"
                              >
                                {act}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Convert format
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {["To bullets", "To numbered steps", "To callout", "To table"].map((fmt) => (
                              <button
                                key={fmt}
                                type="button"
                                onClick={() => applyTransform(fmt)}
                                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF]/50 hover:bg-[#5271FF]/10 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:text-[#93B4FF]"
                              >
                                {fmt}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 2: RAINBOW SPEEDOMETER SCORE & SERP BENCHMARK ─────────── */}
          {activeTab === "score" && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-[290px_minmax(0,1fr)]">
              {/* Real Rainbow Speedometer Card */}
              <div className="flex flex-col items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 text-center dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex w-full items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Content Score
                  </span>
                  <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    Target 75+
                  </span>
                </div>

                <div className="relative mt-4 flex items-center justify-center">
                  <svg viewBox="0 0 200 115" className="h-[112px] w-[192px]">
                    <defs>
                      <linearGradient id="studioRainbowArc" x1="0%" y1="50%" x2="100%" y2="50%">
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop offset="35%" stopColor="#f59e0b" />
                        <stop offset="68%" stopColor="#eab308" />
                        <stop offset="100%" stopColor="#10b981" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 20 100 A 80 80 0 0 1 180 100"
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 20 100 A 80 80 0 0 1 180 100"
                      fill="none"
                      stroke="url(#studioRainbowArc)"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeDasharray={arcLen}
                      strokeDashoffset={arcOffset}
                      style={{ transition: "stroke-dashoffset 420ms ease" }}
                    />
                  </svg>
                  <div className="absolute bottom-1 flex flex-col items-center">
                    <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                      {liveScore}
                      <span className="text-sm font-semibold text-slate-400">/100</span>
                    </span>
                    <span className="mt-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      Publish-Ready
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid w-full grid-cols-4 gap-1.5 border-t border-slate-200 pt-3.5 text-center dark:border-slate-800">
                  {[
                    { v: "2,658", k: "Words" },
                    { v: "9", k: "Headings" },
                    { v: `${activeNlp.length}/${NLP_TERMS.length}`, k: "NLP" },
                    { v: "6", k: "Images" },
                  ].map((s) => (
                    <div key={s.k}>
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white">{s.v}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">{s.k}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: SERP Competitor Benchmark + Clickable NLP Terms */}
              <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    SERP Competitor Benchmark
                  </h3>
                  <span className="rounded-full bg-[#5271FF]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                    89% match
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    { label: "Word Count", val: "2,658 / 2,475", pct: 100, color: "bg-emerald-500" },
                    { label: "Headings (H2–H3)", val: "9 / 9", pct: 100, color: "bg-emerald-500" },
                    {
                      label: "NLP Term Coverage",
                      val: `${Math.round((activeNlp.length / NLP_TERMS.length) * 100)}% / 78%`,
                      pct: Math.round((activeNlp.length / NLP_TERMS.length) * 100),
                      color: "bg-[#5271FF]",
                    },
                  ].map((bar) => (
                    <div key={bar.label}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-medium text-slate-600 dark:text-slate-300">{bar.label}</span>
                        <span className="font-bold text-slate-900 dark:text-white">{bar.val}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${bar.color}`}
                          style={{ width: `${bar.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <p className="mb-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Click missing NLP terms to insert &amp; lift score:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {NLP_TERMS.map((item) => {
                      const active = activeNlp.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setActiveNlp((prev) =>
                              prev.includes(item.id)
                                ? prev.filter((x) => x !== item.id)
                                : [...prev, item.id],
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            active
                              ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                              : "border-amber-500/35 bg-amber-500/10 text-amber-700 hover:border-[#5271FF] hover:text-[#4A6CF7] dark:text-amber-300"
                          }`}
                        >
                          {active ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 3: EDITABLE META & SERP + AI CITATION PREVIEW ─────────── */}
          {activeTab === "meta" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                <div>
                  <div className="mb-1 flex justify-between text-[11px] font-semibold">
                    <span className="text-slate-700 dark:text-slate-200">Meta Title</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {metaTitle.length} chars · {titlePx}/580 px
                    </span>
                  </div>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B101D] dark:text-white"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-[11px] font-semibold">
                    <span className="text-slate-700 dark:text-slate-200">URL Slug / Canonical Path</span>
                    <span className="text-slate-400">/blog/{urlSlug.slice(0, 22)}…</span>
                  </div>
                  <input
                    type="text"
                    value={urlSlug}
                    onChange={(e) => setUrlSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B101D] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] font-semibold">
                  <span className="text-slate-700 dark:text-slate-200">Meta Description</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {metaDesc.length} chars · {descPx}/920 px
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={metaDesc}
                  onChange={(e) => setMetaDesc(e.target.value)}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B101D] dark:text-white"
                />
              </div>

              {/* Interactive Google Search Preview (Desktop | Mobile) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#111827]">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Interactive Google Search Preview
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => setSerpDevice("desktop")}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                        serpDevice === "desktop"
                          ? "bg-[#5271FF] text-white"
                          : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      <Monitor className="h-3 w-3" /> Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setSerpDevice("mobile")}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                        serpDevice === "mobile"
                          ? "bg-[#5271FF] text-white"
                          : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      <Smartphone className="h-3 w-3" /> Mobile
                    </button>
                  </div>
                </div>

                <div
                  className={`rounded-xl border border-slate-200 bg-white p-4 text-left shadow-xs transition-all ${
                    serpDevice === "mobile" ? "max-w-[340px]" : "w-full"
                  }`}
                >
                  <p className="text-[11px] text-slate-600">
                    doitwithai.tools › blog › {urlSlug}
                  </p>
                  <p className="mt-1 text-base font-medium leading-snug text-[#1a0dab]">
                    {metaTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4d5156]">{metaDesc}</p>
                </div>
              </div>

              {/* AI Search Citation Preview (AEO / GEO) */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111827]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <Sparkles className="h-3.5 w-3.5 text-[#5271FF]" />
                    AI Search Citation Preview (AEO / GEO)
                  </span>
                  <div className="flex gap-1">
                    {(
                      [
                        ["aio", "Google AI Overview"],
                        ["perplexity", "Perplexity"],
                        ["chatgpt", "ChatGPT Search"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setCitationEngine(id)}
                        className={`rounded-md px-2 py-1 text-[10.5px] font-semibold transition ${
                          citationEngine === id
                            ? "bg-[#5271FF] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-2.5 rounded-lg border border-[#5271FF]/20 bg-[#5271FF]/[0.06] p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  <strong className="text-[#4A6CF7] dark:text-[#93B4FF]">
                    {citationEngine === "aio"
                      ? "AI Overview · Direct Answer:"
                      : citationEngine === "perplexity"
                        ? "Perplexity · Cited Source [1]:"
                        : "ChatGPT Search · Grounded Snippet:"}
                  </strong>{" "}
                  AI meta description generators turn page content into concise 145–158 character
                  click-ready snippets while preserving target keywords and pixel-safe truncation.
                </p>
              </div>
            </div>
          )}

          {/* ── TAB 4: READABILITY & HUMAN BURSTINESS ─────────────────────── */}
          {activeTab === "readability" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { k: "Grade Level", v: "Grade 8", sub: "Clear & scannable" },
                    { k: "Flesch Ease", v: "68.4", sub: "Avg 14.2 words/sent" },
                    { k: "Clarity", v: "91%", sub: "Sentences ≤25 words" },
                  ].map((m) => (
                    <div
                      key={m.k}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#0B101D]"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {m.k}
                      </span>
                      <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                        {m.v}
                      </p>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400">{m.sub}</p>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Target Reading Audience
                  </label>
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#0B101D] dark:text-slate-200"
                  >
                    <option>General web readers (grade 9)</option>
                    <option>B2B &amp; Technical buyers (grade 11)</option>
                    <option>Executive quick-scan (grade 7)</option>
                  </select>
                </div>

                {/* Human Burstiness & Sentence Rhythm Bar */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#0B101D]">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
                    <span>Human Burstiness &amp; Sentence Rhythm</span>
                    <span className="text-emerald-600 dark:text-emerald-400">84/100 · Natural</span>
                  </div>
                  <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full">
                    <div className="w-[30%] bg-emerald-500" title="Short sentences (30%)" />
                    <div className="w-[46%] bg-[#5271FF]" title="Medium sentences (46%)" />
                    <div className="w-[24%] bg-amber-400" title="Long sentences (24%)" />
                  </div>
                  <div className="mt-2 flex justify-between text-[10.5px] text-slate-500 dark:text-slate-400">
                    <span>Short (≤11w): 30%</span>
                    <span>Med (12–20w): 46%</span>
                    <span>Long (≥21w): 24%</span>
                  </div>
                </div>
              </div>

              {/* Inline Highlight Overlay Controls */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#111827]">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Inline Highlight Overlays in Editor
                </p>
                <div className="mt-3 space-y-2">
                  {[
                    { id: "very-hard", label: "Very hard sentences", count: 4, tone: "bg-rose-500 text-white" },
                    { id: "hard", label: "Hard-to-read (22+ words)", count: 7, tone: "bg-amber-500 text-white" },
                    { id: "passive", label: "Passive voice constructions", count: 0, tone: "bg-emerald-500 text-white" },
                    { id: "wordy", label: "Wordy phrases & qualifiers", count: 5, tone: "bg-[#5271FF] text-white" },
                  ].map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => setHighlightMode(row.id)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                        highlightMode === row.id
                          ? "border-[#5271FF] bg-[#5271FF]/10 text-slate-900 dark:text-white"
                          : "border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-300"
                      }`}
                    >
                      <span>{row.label}</span>
                      <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${row.tone}`}>
                        {row.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 5: VISUALS (6) & FAQS (PEOPLE ALSO ASK) ───────────────── */}
          {activeTab === "visuals" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-[#0B101D]">
                  <button
                    type="button"
                    onClick={() => setVisualSubTab("visuals")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      visualSubTab === "visuals"
                        ? "bg-[#5271FF] text-white"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" /> Visuals (6)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualSubTab("faqs")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      visualSubTab === "faqs"
                        ? "bg-[#5271FF] text-white"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    <HelpCircle className="h-3.5 w-3.5" /> FAQs &amp; PAA (4)
                  </button>
                </div>
                <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  {visualSubTab === "visuals" ? "Alt Score 100/100" : "FAQPage JSON-LD Ready"}
                </span>
              </div>

              {visualSubTab === "visuals" ? (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  {[
                    {
                      tag: "FEATURED · 1200×630",
                      title: "Master AI-Powered Meta Descriptions",
                      alt: "Tutorial cover for crafting click-optimized meta descriptions",
                      badge: "PNG · Discover",
                    },
                    {
                      tag: "SECTION 1 · INFOGRAPHIC",
                      title: "Understanding the Role of AI in Meta Tags",
                      alt: "Three-step diagram comparing manual vs AI snippet workflows",
                      badge: "SVG · Editable",
                    },
                    {
                      tag: "SECTION 2 · INFOGRAPHIC",
                      title: "Best Practices & Common Pitfalls to Avoid",
                      alt: "Visual checklist of pixel width, CTR hooks, and keyword placement",
                      badge: "SVG · Editable",
                    },
                  ].map((card) => (
                    <div
                      key={card.title}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111827]"
                    >
                      <div>
                        <div className="flex aspect-[16/10] flex-col justify-between rounded-lg bg-gradient-to-br from-[#5271FF] to-[#2B44B8] p-3 text-white">
                          <span className="w-fit rounded bg-white/20 px-1.5 py-0.5 text-[9px] font-bold">
                            {card.badge}
                          </span>
                          <p className="text-xs font-extrabold leading-snug">{card.title}</p>
                        </div>
                        <p className="mt-2.5 text-[10px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
                          {card.tag}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                          WCAG Alt: {card.alt}
                        </p>
                      </div>
                      <div className="mt-3 flex gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                        {["PNG", "SVG", "Insert in article"].map((btn) => (
                          <span
                            key={btn}
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {btn}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {[
                    {
                      q: "Why are meta descriptions still important if they don't directly affect rankings?",
                      a: "Meta descriptions act as your organic ad copy in Google SERPs—lifting click-through rate and signaling search relevance.",
                    },
                    {
                      q: "How do I prevent Google from truncating my AI-generated meta description?",
                      a: "Keep descriptions between 145–158 characters (under 920px on desktop) and verify live width in the Meta & SERP simulator.",
                    },
                    {
                      q: "Should every article include FAQPage JSON-LD schema?",
                      a: "Yes—clean question-and-answer blocks map directly to People Also Ask queries and AI Overview extraction.",
                    },
                  ].map((item) => (
                    <div
                      key={item.q}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#111827]"
                    >
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{item.q}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.a}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── TAB 6: SCROLLABLE KEYWORD PLANNER WITH HOVER & CURSOR ─────── */}
          {activeTab === "keywords" && (
            <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <Search className="h-3.5 w-3.5 text-[#5271FF]" />
                  Tracked Keyword Opportunities ({KEYWORD_ROWS.length})
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <MousePointerClick className="h-3.5 w-3.5 text-[#5271FF]" />
                  Scroll &amp; click + Queue to schedule
                </span>
              </div>

              <div className="max-h-[340px] divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                {KEYWORD_ROWS.map((row) => {
                  const queued = queuedIds.includes(row.id);
                  return (
                    <div
                      key={row.id}
                      className="group flex cursor-pointer items-center justify-between gap-3 px-4 py-3 transition hover:bg-[#5271FF]/[0.06] dark:hover:bg-[#5271FF]/10"
                      onClick={() =>
                        setQueuedIds((prev) =>
                          prev.includes(row.id)
                            ? prev.filter((x) => x !== row.id)
                            : [...prev, row.id],
                        )
                      }
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900 group-hover:text-[#4A6CF7] dark:text-white dark:group-hover:text-[#93B4FF]">
                          {row.kw}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-[10.5px] text-slate-500 dark:text-slate-400">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {row.intent}
                          </span>
                          <span>Vol {row.vol}/mo</span>
                          <span>KD {row.kd}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                          queued
                            ? "border border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                            : "bg-[#5271FF] text-white hover:bg-[#415ee6]"
                        }`}
                      >
                        {queued ? "Queued ✓" : "+ Queue"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── TAB 7: ANIMATED DOIT AI CHATBOT + VISUAL SOCIAL MOCKUPS ───── */}
          {activeTab === "social-ai" && (
            <div className="space-y-4">
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-[#0B101D]">
                <button
                  type="button"
                  onClick={() => setSocialSubTab("doit-ai")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    socialSubTab === "doit-ai"
                      ? "bg-[#5271FF] text-white"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <Bot className="h-3.5 w-3.5" /> DoIt AI Chatbot
                </button>
                <button
                  type="button"
                  onClick={() => setSocialSubTab("social")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    socialSubTab === "social"
                      ? "bg-[#5271FF] text-white"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  <Share2 className="h-3.5 w-3.5" /> Social &amp; Email Visuals
                </button>
              </div>

              {socialSubTab === "doit-ai" ? (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#111827] sm:p-5">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]">
                        <Bot className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          DoIt AI · Site-Aware Agent
                        </p>
                        <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                          Synced with acme-saas.io Brand DNA &amp; 142 sitemap URLs
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      Live Context
                    </span>
                  </div>

                  {/* Animated User Typing Bubble */}
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#5271FF] px-3.5 py-2.5 text-xs font-medium text-white">
                    {typedUser}
                    {chatStage === "typing" && (
                      <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-white align-middle" />
                    )}
                  </div>

                  {/* Animated Thinking -> Grounded Response */}
                  {chatStage === "thinking" && (
                    <div className="flex items-center gap-2.5 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-3 text-xs font-medium text-[#4A6CF7] dark:text-[#93B4FF]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Thinking &amp; exploring your saved drafts and sitemap links...</span>
                    </div>
                  )}

                  {chatStage === "done" && (
                    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-200">
                      <p>{CHAT_SCRIPT.reply}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          <Eye className="h-3 w-3 text-[#5271FF]" /> Inspect Article
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                          <CheckCircle2 className="h-3 w-3" /> Open On-Page Workbench
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ["linkedin", "LinkedIn Post"],
                        ["instagram", "Instagram Carousel"],
                        ["x", "X Thread"],
                        ["newsletter", "Email Newsletter"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSocialChannel(id)}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                          socialChannel === id
                            ? "border-[#5271FF] bg-[#5271FF] text-white"
                            : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Platform-Native Visual Frame */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111827]">
                    <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3 dark:border-slate-800">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-[#5271FF] text-xs font-bold text-white">
                        AS
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          Acme SaaS · {socialChannel === "newsletter" ? "Weekly Digest" : "Official"}
                        </p>
                        <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                          Repurposed automatically from your published guide
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {socialChannel === "linkedin" &&
                        "Most teams treat meta descriptions as an afterthought. After auditing 140+ guides, keeping snippets under 920px with an answer-first hook lifted organic CTR by 18%. Here is the 3-step checklist we now run on every post →"}
                      {socialChannel === "instagram" &&
                        "Slide 1: Why Google rewrites 60% of meta descriptions · Slide 2: The 145–158 char sweet spot · Slide 3: How to pair snippets with 45-word H2 answers."}
                      {socialChannel === "x" &&
                        "1/ Your article is ranking #4—so why is nobody clicking? Check your snippet width before rewriting the whole post (thread):"}
                      {socialChannel === "newsletter" &&
                        "Subject: The 155-character fix for flat organic clicks — Hi there, this week we published our step-by-step tutorial on crafting high-CTR meta descriptions with live pixel previews..."}
                    </p>
                    <div className="mt-3 flex items-center gap-4 border-t border-slate-100 pt-2.5 text-[11px] font-semibold text-slate-400 dark:border-slate-800">
                      <span className="inline-flex items-center gap-1">
                        {socialChannel === "newsletter" ? <Mail className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                        Ready to publish
                      </span>
                      <span className="text-[#4A6CF7] dark:text-[#93B4FF]">Brand DNA matched</span>
                    </div>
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
