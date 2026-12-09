"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bold,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Gauge,
  Globe,
  Heart,
  Italic,
  KeyRound,
  List,
  type LucideIcon,
  MessageCircle,
  Plus,
  Repeat2,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Underline,
  Wand2,
} from "lucide-react";
import {
  FEATURED_COVER_URL,
  INITIAL_BLOCKS,
  INITIAL_NLP_TERMS,
  INITIAL_READABILITY_SENTENCES,
  KEYWORD_ROWS,
  SOCIAL_PACKS,
  type BlockKind,
  type EditorBlock,
  type NlpTerm,
  type ReadabilitySentence,
  type TabId,
} from "./simulatorData";
import { SimulatorScoreTab } from "./SimulatorScoreTab";
import { SimulatorMetaSerpTab } from "./SimulatorMetaSerpTab";

function SocialPlatformIcon({ id, className = "h-4 w-4" }: { id: string; className?: string }) {
  if (id === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
      </svg>
    );
  }
  if (id === "x") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (id === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
      </svg>
    );
  }
  if (id === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

const TABS: Array<{ id: TabId; label: string; icon: LucideIcon }> = [
  { id: "editor", label: "Editor", icon: FileText },
  { id: "score", label: "Content Score & NLP", icon: Gauge },
  { id: "meta", label: "Meta & SERP", icon: Search },
  { id: "readability", label: "Readability", icon: BookOpen },
  { id: "keywords", label: "Keyword Planner", icon: KeyRound },
  { id: "social", label: "Social Studio", icon: Share2 },
];

export default function FlagshipStudioSimulatorV2() {
  const [activeTab, setActiveTab] = useState<TabId>("editor");
  const [dotCount, setDotCount] = useState(1);

  // Tab 1: Pure Plain-Paper Rich-Text Editor
  const [blocks, setBlocks] = useState<EditorBlock[]>(INITIAL_BLOCKS);
  const [selectedBlockId, setSelectedBlockId] = useState<string>("b2");
  const [coverImgError, setCoverImgError] = useState(false);

  // Tab 2: Content Score & NLP + E-E-A-T Animation
  const [nlpTerms, setNlpTerms] = useState<NlpTerm[]>(INITIAL_NLP_TERMS);
  const [benchmarking, setBenchmarking] = useState(false);
  const [benchmarked, setBenchmarked] = useState(false);
  const [scoreAnimReady, setScoreAnimReady] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);

  // Tab 3: Meta & SERP
  const [metaTitle, setMetaTitle] = useState(
    "How to Write Perfect Meta Descriptions with AI (2026 Guide)",
  );
  const [metaDesc, setMetaDesc] = useState(
    "Learn how to write pixel-validated meta descriptions that lift organic CTR and earn Google AI Overview citations—with live desktop & mobile SERP checks.",
  );
  const [metaSlug, setMetaSlug] = useState("guides/ai-meta-descriptions-2026");
  const [serpMode, setSerpMode] = useState<"desktop" | "mobile" | "ai">("desktop");
  const [aiEngine, setAiEngine] = useState<"aio" | "perplexity" | "chatgpt">("aio");

  // Tab 4: Plain-Paper Inline Readability
  const [sentences, setSentences] = useState<ReadabilitySentence[]>(INITIAL_READABILITY_SENTENCES);
  const [audience, setAudience] = useState("General web readers (grade 9)");
  const [clarityApplied, setClarityApplied] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | "very-hard" | "hard" | "wordy">("all");

  // Tab 5: Keyword Planner
  const [kwFilter, setKwFilter] = useState<"all" | "high" | "Commercial" | "Informational">("all");
  const [queuedKeywords, setQueuedKeywords] = useState<string[]>([]);

  // Tab 6: Social Studio
  const [activeSocialId, setActiveSocialId] = useState("linkedin");
  const [copiedSocial, setCopiedSocial] = useState(false);

  useEffect(() => {
    const dotTimer = window.setInterval(() => {
      setDotCount((prev) => (prev % 3) + 1);
    }, 340);
    return () => window.clearInterval(dotTimer);
  }, []);

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) ?? blocks[0];
  const editorWordCount = useMemo(
    () =>
      blocks.reduce(
        (sum, b) => sum + b.text.trim().split(/\s+/).filter(Boolean).length,
        0,
      ),
    [blocks],
  );

  const nlpCoveredCount = nlpTerms.filter((t) => t.used >= t.target).length;
  const contentScore = Math.min(98, 66 + nlpCoveredCount * 3 + (benchmarked ? 4 : 0));

  useEffect(() => {
    if (activeTab !== "score") {
      setScoreAnimReady(false);
      setDisplayScore(0);
      return;
    }

    setScoreAnimReady(false);
    setDisplayScore(0);

    const startTimer = window.setTimeout(() => {
      setScoreAnimReady(true);
    }, 65);

    let rafId = 0;
    const duration = 700;
    const startTime = performance.now() + 65;

    const tick = (now: number) => {
      if (now < startTime) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(contentScore * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.clearTimeout(startTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === "score" && scoreAnimReady) {
      setDisplayScore(contentScore);
    }
  }, [contentScore, activeTab, scoreAnimReady]);

  const filteredKeywords = useMemo(() => {
    if (kwFilter === "all") return KEYWORD_ROWS;
    if (kwFilter === "high") return KEYWORD_ROWS.filter((k) => k.opportunity === "High");
    return KEYWORD_ROWS.filter((k) => k.intent === kwFilter);
  }, [kwFilter]);

  const currentSocial = SOCIAL_PACKS.find((p) => p.id === activeSocialId) ?? SOCIAL_PACKS[0];

  function updateBlock(id: string, patch: Partial<EditorBlock>) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  function addParagraphAfterSelected() {
    const newId = `b-${Date.now()}`;
    const newBlock: EditorBlock = {
      id: newId,
      kind: "p",
      text: "Type your next paragraph here, or choose H1–H6 from the toolbar above.",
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

  function fixAllMissingNlp() {
    setNlpTerms((prev) => prev.map((item) => ({ ...item, used: Math.max(item.used, item.target) })));
  }

  function runLiveBenchmark() {
    if (benchmarking) return;
    setBenchmarking(true);
    window.setTimeout(() => {
      setBenchmarking(false);
      setBenchmarked(true);
    }, 950);
  }

  function applyClarityFixes() {
    setSentences((prev) =>
      prev.map((s) => ({
        ...s,
        original: s.simplified,
        severity: "clean",
      })),
    );
    setClarityApplied(true);
  }

  function resetReadability() {
    setSentences(INITIAL_READABILITY_SENTENCES);
    setClarityApplied(false);
    setActiveFilter("all");
  }

  function toggleKeywordQueue(kw: string) {
    setQueuedKeywords((prev) =>
      prev.includes(kw) ? prev.filter((item) => item !== kw) : [...prev, kw],
    );
  }

  function copySocialPost() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(`${currentSocial.headline}\n\n${currentSocial.body}`).catch(() => {});
    }
    setCopiedSocial(true);
    window.setTimeout(() => setCopiedSocial(false), 1600);
  }

  const titlePx = Math.round(metaTitle.length * 9.2);
  const descPx = Math.round(metaDesc.length * 5.9);
  const arcCircumference = Math.PI * 66;
  const animatedScorePct = scoreAnimReady ? contentScore : 0;
  const arcOffset = arcCircumference * (1 - animatedScorePct / 100);
  const dots = ".".repeat(dotCount);

  const veryHardCount = sentences.filter((s) => s.severity === "very-hard").length;
  const hardCount = sentences.filter((s) => s.severity === "hard").length;
  const wordyCount = sentences.filter((s) => s.severity === "wordy").length;

  return (
    <section
      aria-label="Interactive DoIt With AI Studio Workspace"
      className="mx-auto mt-10 w-full max-w-[1220px] px-4 sm:px-6"
    >
      <style>{`
        @keyframes diwaStudioSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="overflow-hidden rounded-[22px] border border-slate-300/80 bg-white shadow-[0_26px_70px_-20px_rgba(15,23,42,0.2),0_4px_18px_-4px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.04] dark:border-slate-800 dark:bg-[#0B1222] dark:shadow-[0_30px_90px_-20px_rgba(0,0,0,0.65)] dark:ring-white/[0.04]">
        {/* Top Studio Window Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/95 bg-slate-50/95 px-4 py-3 dark:border-slate-800/90 dark:bg-[#0F172A]/95">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <span className="text-xs font-extrabold tracking-tight text-slate-900 dark:text-white">
              DoIt With AI · Studio
            </span>
            <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300 sm:inline-flex">
              Brand DNA · 142 URLs synced
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-2.5 py-1 text-[#4A6CF7] dark:text-[#93B4FF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" />
              Live Interactive Workspace
            </span>
          </div>
        </div>

        {/* Workspace Layout: Left Rail (6 Focused Tabs) + Main Interactive Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-[224px_1fr]">
          {/* Left Rail */}
          <aside className="flex flex-row gap-1 overflow-x-auto border-b border-slate-200/95 bg-slate-50/80 p-2.5 dark:border-slate-800/90 dark:bg-[#0D1526]/90 lg:flex-col lg:overflow-x-visible lg:border-b-0 lg:border-r lg:p-3">
            <p className="hidden px-2.5 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 lg:block">
              Studio Workspace
            </p>
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? "bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                      : "text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Interactive Area — Consistent Fixed Height Across All 6 Tabs */}
          <div className="flex min-h-[580px] min-w-0 flex-col bg-white dark:bg-[#0B1222] lg:h-[620px]">
            {/* TAB 1: SEAMLESS PLAIN-PAPER EDITOR */}
            {activeTab === "editor" && (
              <div className="flex h-full flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/95 bg-slate-50/80 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0F172A]/80">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      aria-label="Block heading or list format"
                      value={selectedBlock.kind}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, { kind: e.target.value as BlockKind })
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
                      className={`rounded-lg p-1.5 transition ${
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
                      onClick={() =>
                        updateBlock(selectedBlock.id, { italic: !selectedBlock.italic })
                      }
                      className={`rounded-lg p-1.5 transition ${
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
                      onClick={() =>
                        updateBlock(selectedBlock.id, { underline: !selectedBlock.underline })
                      }
                      className={`rounded-lg p-1.5 transition ${
                        selectedBlock.underline
                          ? "bg-[#5271FF] text-white"
                          : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Underline size={13} />
                    </button>
                    <button
                      type="button"
                      title="Convert to Bullet List"
                      onClick={() =>
                        updateBlock(selectedBlock.id, {
                          kind: selectedBlock.kind === "ul" ? "p" : "ul",
                        })
                      }
                      className={`rounded-lg p-1.5 transition ${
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
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Plus size={12} /> Add Paragraph
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBlocks(INITIAL_BLOCKS);
                        setSelectedBlockId("b2");
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      <RotateCcw size={11} /> Reset
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>{editorWordCount} words · Editable Document</span>
                  </div>
                </div>

                {/* Seamless Plain-Paper Article Sheet */}
                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-10">
                  <figure className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-900 shadow-lg dark:border-slate-800">
                    {!coverImgError ? (
                      <img
                        src={FEATURED_COVER_URL}
                        alt="Modern sunlit editorial desk with sleek laptop displaying analytics curves and ceramic espresso cup"
                        onError={() => setCoverImgError(true)}
                        className="aspect-[16/9] max-h-[250px] w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex aspect-[16/9] max-h-[250px] w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#132044] to-slate-950 p-6 text-center text-white">
                        <Sparkles className="h-6 w-6 text-[#93B4FF]" />
                        <p className="mt-2 text-sm font-bold">Editorial Featured Cover · 16:9</p>
                        <p className="mt-1 text-xs text-slate-300">
                          AI-generated photography ready for Google Discover &amp; Open Graph
                        </p>
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent px-4 pb-3 pt-10">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/65 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white backdrop-blur-sm">
                        <Sparkles size={11} className="text-[#93B4FF]" />
                        AI Editorial Cover · 16:9
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-200 backdrop-blur-sm">
                        <CheckCircle2 size={11} />
                        WCAG Alt 100/100
                      </span>
                    </div>
                  </figure>

                  {/* Seamless Document Blocks */}
                  <div className="space-y-3">
                    {blocks.map((block) => {
                      const styleClasses = [
                        block.bold ? "font-bold" : "",
                        block.italic ? "italic" : "",
                        block.underline ? "underline underline-offset-4" : "",
                      ].join(" ");

                      const kindClasses: Record<BlockKind, string> = {
                        h1: "text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight",
                        h2: "text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white pt-2",
                        h3: "text-base sm:text-lg font-bold text-slate-900 dark:text-white pt-1",
                        h4: "text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100",
                        h5: "text-xs sm:text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200",
                        h6: "text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400",
                        p: "text-sm leading-7 text-slate-700 dark:text-slate-300",
                        ul: "text-sm leading-7 text-slate-700 dark:text-slate-300 pl-4 border-l-2 border-[#5271FF]/40",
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
                                ? Math.max(2, Math.ceil(block.text.length / 92))
                                : 1
                          }
                          value={block.text}
                          onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                          className={`block w-full resize-none rounded-md bg-transparent px-1 py-0.5 transition focus:bg-[#5271FF]/[0.05] focus:outline-none dark:focus:bg-[#5271FF]/[0.08] ${kindClasses[block.kind]} ${styleClasses}`}
                        />
                      );
                    })}
                  </div>

                  {/* Embedded Comparison Table */}
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                          <th className="px-3.5 py-2.5 font-bold">Surface</th>
                          <th className="px-3.5 py-2.5 font-bold">Safe Pixel Limit</th>
                          <th className="px-3.5 py-2.5 font-bold">Recommended Length</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                        <tr>
                          <td className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-white">
                            Google Desktop SERP
                          </td>
                          <td className="px-3.5 py-2.5">920px max</td>
                          <td className="px-3.5 py-2.5">145–158 characters</td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-white">
                            Google Mobile SERP
                          </td>
                          <td className="px-3.5 py-2.5">680px max</td>
                          <td className="px-3.5 py-2.5">115–125 characters</td>
                        </tr>
                        <tr>
                          <td className="px-3.5 py-2.5 font-semibold text-slate-900 dark:text-white">
                            AI Overview Lead
                          </td>
                          <td className="px-3.5 py-2.5">40–55 words</td>
                          <td className="px-3.5 py-2.5">Direct answer under H2</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Frequently Asked Questions */}
                  <div className="pt-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Frequently Asked Questions
                    </h3>
                    <div className="mt-2.5 space-y-3 text-xs leading-relaxed">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          Does Google always display my custom meta description?
                        </p>
                        <p className="text-slate-600 dark:text-slate-400">
                          Google uses your custom snippet far more often when it directly answers the
                          query within 680px–920px without keyword stuffing.
                        </p>
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          Should meta descriptions include a call to action?
                        </p>
                        <p className="text-slate-600 dark:text-slate-400">
                          Yes—pair one concrete outcome (such as a checklist, benchmark, or template)
                          with an active verb so searchers immediately know what they will gain.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Editorial Author Authority Byline */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-[#5271FF]/15 text-xs font-extrabold text-[#4A6CF7] dark:text-[#93B4FF]">
                        EV
                      </span>
                      <div className="leading-tight">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          Elena Vance · Principal SEO Strategist
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Author Authority Profile synced · 6 sitemap internal links verified
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 size={12} />
                      Human-Reviewed ✓
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CONTENT SCORE & NLP */}
            {activeTab === "score" && (
              <SimulatorScoreTab
                nlpTerms={nlpTerms}
                nlpCoveredCount={nlpCoveredCount}
                benchmarking={benchmarking}
                benchmarked={benchmarked}
                dots={dots}
                scoreAnimReady={scoreAnimReady}
                displayScore={displayScore}
                arcCircumference={arcCircumference}
                arcOffset={arcOffset}
                toggleNlpTerm={toggleNlpTerm}
                runLiveBenchmark={runLiveBenchmark}
                fixAllMissingNlp={fixAllMissingNlp}
              />
            )}

            {/* TAB 3: META & SERP */}
            {activeTab === "meta" && (
              <SimulatorMetaSerpTab
                metaTitle={metaTitle}
                setMetaTitle={setMetaTitle}
                metaDesc={metaDesc}
                setMetaDesc={setMetaDesc}
                metaSlug={metaSlug}
                setMetaSlug={setMetaSlug}
                serpMode={serpMode}
                setSerpMode={setSerpMode}
                aiEngine={aiEngine}
                setAiEngine={setAiEngine}
                titlePx={titlePx}
                descPx={descPx}
              />
            )}

            {/* TAB 4: SEAMLESS PLAIN-PAPER READABILITY */}
            {activeTab === "readability" && (
              <div className="grid h-full grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 md:grid-cols-[1fr_340px] md:divide-x md:divide-y-0">
                <div className="min-h-0 overflow-y-auto px-6 py-6 sm:px-9">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      Conclusion &amp; Key Takeaways
                    </h3>
                    {clarityApplied && (
                      <button
                        type="button"
                        onClick={resetReadability}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      >
                        <RotateCcw size={11} /> Reset Highlights
                      </button>
                    )}
                  </div>

                  <h4 className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-100">
                    Summary of the AI Meta Description Workflow
                  </h4>
                  <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                    The final step is to embed the AI-crafted snippet into your CMS and monitor
                    performance. The workflow folds into five core actions:
                  </p>

                  <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-slate-800 dark:text-slate-200">
                    {sentences.map((item) => {
                      const dimmed = activeFilter !== "all" && item.severity !== activeFilter;
                      const inlineHighlight =
                        item.severity === "very-hard"
                          ? "rounded bg-rose-500/15 px-1 underline decoration-rose-500 decoration-2 underline-offset-4 dark:bg-rose-500/20"
                          : item.severity === "hard"
                            ? "rounded bg-amber-500/18 px-1 underline decoration-amber-500 decoration-2 underline-offset-4 dark:bg-amber-500/22"
                            : item.severity === "wordy"
                              ? "rounded bg-[#5271FF]/15 px-1 underline decoration-[#5271FF] decoration-2 underline-offset-4 dark:bg-[#5271FF]/22"
                              : "";

                      return (
                        <li
                          key={item.id}
                          className={`transition-opacity ${dimmed ? "opacity-30" : "opacity-100"}`}
                        >
                          <span className={inlineHighlight}>
                            <strong>{item.lead}</strong> {item.original}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  <p className="mt-5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Click any category counter on the right to isolate sentences, or click{" "}
                    <strong>Suggest Clarity Edits</strong> to simplify all highlighted sentences in
                    one click.
                  </p>
                </div>

                {/* Right: Readability & Human Burstiness Panel */}
                <div className="bg-slate-50/80 p-5 dark:bg-[#0D1526]/80">
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-white p-3 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900/70">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">Grade</p>
                      <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                        {clarityApplied ? "Grade 8" : "Grade 14"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">Flesch</p>
                      <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                        {clarityApplied ? "74.2" : "35.1"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">Clarity</p>
                      <p className="mt-0.5 text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                        {clarityApplied ? "96%" : "82%"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label
                      htmlFor="sim-audience"
                      className="block text-[11px] font-bold text-slate-600 dark:text-slate-300"
                    >
                      Target Reading Audience
                    </label>
                    <select
                      id="sim-audience"
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      <option>General web readers (grade 9)</option>
                      <option>B2B SaaS executives (grade 10)</option>
                      <option>Technical practitioners (grade 11)</option>
                    </select>
                  </div>

                  <div className="mt-4 space-y-2">
                    {[
                      {
                        id: "very-hard" as const,
                        label: "Very hard sentences",
                        count: veryHardCount,
                        badge: "bg-rose-500 text-white",
                      },
                      {
                        id: "hard" as const,
                        label: "Hard-to-read (22+ words)",
                        count: hardCount,
                        badge: "bg-amber-500 text-white",
                      },
                      {
                        id: "wordy" as const,
                        label: "Wordy phrases & qualifiers",
                        count: wordyCount,
                        badge: "bg-[#5271FF] text-white",
                      },
                    ].map((row) => (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() =>
                          setActiveFilter((prev) => (prev === row.id ? "all" : row.id))
                        }
                        className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                          activeFilter === row.id
                            ? "border-[#5271FF] bg-[#5271FF]/10 text-[#4A6CF7] dark:text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                        }`}
                      >
                        <span>{row.label}</span>
                        <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold ${row.badge}`}>
                          {row.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={applyClarityFixes}
                    disabled={clarityApplied}
                    className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:bg-[#4361EE] disabled:bg-emerald-600"
                  >
                    {clarityApplied ? (
                      <>
                        <Check size={14} /> Clarity Edits Applied
                      </>
                    ) : (
                      <>
                        <Wand2 size={14} /> Suggest Clarity Edits (1-Click)
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 5: KEYWORD PLANNER */}
            {activeTab === "keywords" && (
              <div className="flex h-full flex-col p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Keyword Gap &amp; Brief Queue
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Filter live search opportunities, scroll to explore all {KEYWORD_ROWS.length}{" "}
                      keywords, and queue topics into your Editorial Calendar.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ["all", "All"],
                        ["high", "High Opportunity"],
                        ["Commercial", "Commercial"],
                        ["Informational", "Informational"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setKwFilter(id)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                          kwFilter === id
                            ? "bg-[#5271FF] text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-[#5271FF]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 min-h-0 flex-1 overflow-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 z-10">
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                        <th className="px-4 py-3 font-bold">Target Keyword</th>
                        <th className="px-4 py-3 font-bold">Monthly Vol</th>
                        <th className="px-4 py-3 font-bold">KD</th>
                        <th className="px-4 py-3 font-bold">Intent</th>
                        <th className="px-4 py-3 text-right font-bold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-[#0B1222]">
                      {filteredKeywords.map((row) => {
                        const queued = queuedKeywords.includes(row.keyword);
                        return (
                          <tr
                            key={row.keyword}
                            className="transition hover:bg-slate-50/80 dark:hover:bg-slate-900/40"
                          >
                            <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                              {row.keyword}
                            </td>
                            <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                              {row.volume}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`rounded-md px-2 py-0.5 font-bold ${
                                  row.kd <= 25
                                    ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                                    : "bg-amber-500/12 text-amber-700 dark:text-amber-300"
                                }`}
                              >
                                {row.kd}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                              {row.intent}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => toggleKeywordQueue(row.keyword)}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                                  queued
                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : "bg-[#5271FF] text-white hover:bg-[#4361EE]"
                                }`}
                              >
                                {queued ? (
                                  <>
                                    <Check size={12} /> Queued
                                  </>
                                ) : (
                                  <>
                                    <Plus size={12} /> Add Brief
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <span>
                    Showing {filteredKeywords.length} of {KEYWORD_ROWS.length} keywords ·{" "}
                    {queuedKeywords.length} queued
                  </span>
                  <span>Scroll table for more opportunities ↓</span>
                </div>
              </div>
            )}

            {/* TAB 6: DEDICATED SOCIAL STUDIO */}
            {activeTab === "social" && (
              <div className="flex h-full flex-col justify-between overflow-y-auto p-5 sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        1-Click Social &amp; Newsletter Repurposing
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Turn your finished article into platform-native threads, carousels, scripts,
                        and email digests.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={copySocialPost}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {copiedSocial ? (
                        <Check size={13} className="text-emerald-500" />
                      ) : (
                        <Copy size={13} />
                      )}
                      {copiedSocial ? "Copied!" : "Copy Caption"}
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {SOCIAL_PACKS.map((pack) => {
                      const active = pack.id === activeSocialId;
                      return (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => setActiveSocialId(pack.id)}
                          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                            active
                              ? "bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                              : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                          }`}
                        >
                          <SocialPlatformIcon id={pack.id} className="h-3.5 w-3.5" />
                          <span>{pack.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr]">
                  <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-900/60">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                          <SocialPlatformIcon id={currentSocial.id} className="h-4 w-4" />
                          {currentSocial.name} · {currentSocial.format}
                        </span>
                        <span className="rounded-md bg-[#5271FF]/12 px-2 py-0.5 text-[10.5px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                          {currentSocial.badge}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-extrabold text-slate-900 dark:text-white">
                        {currentSocial.headline}
                      </p>
                      <pre className="mt-3 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {currentSocial.body}
                      </pre>
                    </div>
                    <p className="mt-4 border-t border-slate-200 pt-3 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      {currentSocial.meta}
                    </p>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-[#0F172A]">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="grid h-8 w-8 place-items-center rounded-full text-white"
                          style={{ backgroundColor: currentSocial.brandBg }}
                        >
                          <SocialPlatformIcon id={currentSocial.id} className="h-4 w-4" />
                        </span>
                        <div className="leading-tight">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {currentSocial.handle}
                          </p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">
                            Just now · {currentSocial.format}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        Ready to Post
                      </span>
                    </div>

                    <div className="p-4">
                      <div className="rounded-xl border border-[#5271FF]/30 bg-gradient-to-br from-[#0F172A] via-[#172554] to-[#1E3A8A] p-4 text-white">
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-blue-200">
                          <span>Swipe Guide · 01/05</span>
                          <span className="inline-flex items-center gap-1">
                            <Globe size={11} /> yourbrand.com
                          </span>
                        </div>
                        <p className="mt-2.5 text-sm font-extrabold leading-snug">
                          {currentSocial.headline}
                        </p>
                        <div className="mt-3 space-y-1.5">
                          {currentSocial.slideBullets.map((pt) => (
                            <div
                              key={pt}
                              className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-blue-50 backdrop-blur-xs"
                            >
                              <CheckCircle2 size={12} className="shrink-0 text-emerald-400" />
                              <span>{pt}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-1">
                          <Heart size={13} className="text-rose-500" /> {currentSocial.stats.likes}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageCircle size={13} /> {currentSocial.stats.comments}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Repeat2 size={13} /> {currentSocial.stats.shares}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                        Export PNG <ArrowRight size={11} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
