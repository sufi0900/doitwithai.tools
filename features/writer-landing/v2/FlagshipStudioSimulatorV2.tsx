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
  Italic,
  KeyRound,
  List,
  type LucideIcon,
  Plus,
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
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
import { SimulatorScoreTab } from "./SimulatorScoreTab";
import { SimulatorMetaSerpTab } from "./SimulatorMetaSerpTab";

function toStudioChannelName(id: string): string {
  if (id === "linkedin") return "LinkedIn";
  if (id === "x") return "X";
  if (id === "instagram") return "Instagram";
  if (id === "youtube") return "YouTube";
  return "Email";
}

const TABS: Array<{ id: TabId; label: string; icon: LucideIcon }> = [
  { id: "editor", label: "Editor", icon: FileText },
  { id: "score", label: "Content Score & NLP", icon: Gauge },
  { id: "meta", label: "Meta & SERP", icon: Search },
  { id: "readability", label: "Readability", icon: BookOpen },
  { id: "keywords", label: "Keyword Planner", icon: KeyRound },
  { id: "social", label: "Newsletter & Social", icon: Share2 },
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
    "How to Write Perfect Meta Descriptions with AI (2027 Guide)",
  );
  const [metaDesc, setMetaDesc] = useState(
    "Learn how to write pixel-validated meta descriptions that lift organic CTR and earn Google AI Overview citations—with live desktop & mobile SERP checks.",
  );
  const [metaSlug, setMetaSlug] = useState("guides/ai-meta-descriptions-2027");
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

  // Tab 6: Newsletter & Guided Social Studio
  const [activeSocialId, setActiveSocialId] = useState("email");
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
            <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Brand DNA · 142 URLs synced</span>
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" />
            <span>Interactive Sandbox</span>
          </div>
        </div>

        {/* Workspace Layout: Left Rail (6 Focused Tabs) + Main Interactive Canvas */}
        <div className="grid grid-cols-1 lg:grid-cols-[224px_1fr]">
          {/* Left Rail */}
          <aside className="flex flex-row gap-1 overflow-x-auto border-b border-slate-200/95 bg-slate-50/80 p-2.5 dark:border-slate-800/90 dark:bg-[#0D1526]/90 lg:flex-col lg:overflow-x-visible lg:border-b-0 lg:border-r lg:p-3">
            <p className="hidden px-2.5 pb-1.5 pt-1 text-[11.5px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 lg:block">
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
                    <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50 px-4 py-2 text-[11.5px] dark:border-slate-800 dark:bg-[#0D1526]">
                      <span className="font-medium text-slate-600 dark:text-slate-300">
                        Featured Cover · 16:9 Google Discover &amp; Open Graph
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 size={12} />
                        WCAG Alt 100/100
                      </span>
                    </figcaption>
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
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 size={13} />
                      Human-Reviewed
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
                      <p className="text-[11.5px] font-bold uppercase text-slate-400">Grade</p>
                      <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                        {clarityApplied ? "Grade 8" : "Grade 14"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11.5px] font-bold uppercase text-slate-400">Flesch</p>
                      <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                        {clarityApplied ? "74.2" : "35.1"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11.5px] font-bold uppercase text-slate-400">Clarity</p>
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
                        <span className={`rounded-md px-2 py-0.5 text-[11.5px] font-bold ${row.badge}`}>
                          {row.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-slate-800 dark:bg-slate-900/70">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Avg. sentence length</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {clarityApplied ? "14 words" : "26 words"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Active voice ratio</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {clarityApplied ? "94%" : "72%"}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={applyClarityFixes}
                    disabled={clarityApplied}
                    className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:bg-[#4361EE] disabled:bg-emerald-600"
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

            {/* TAB 6: AUTO-DRAFTED EMAIL NEWSLETTER & GUIDED SOCIAL HANDOFF */}
            {activeTab === "social" && (
              <div className="flex h-full flex-col justify-between overflow-y-auto p-5 sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Email Newsletter &amp; Guided Social Handoff
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Ship the auto-drafted newsletter digest alongside your article, or hand off
                        into Guided 14+ Social Studio with 2027 playbooks and media gates.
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
                      {copiedSocial ? "Copied!" : "Copy Draft"}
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
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                            active
                              ? "bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                              : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                          }`}
                        >
                          <SocialBrandIcon channel={toStudioChannelName(pack.id)} size={18} />
                          <span>{pack.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 grid flex-1 grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr]">
                  {/* Left: Grounded Editorial Copy Draft */}
                  <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-900/60">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                          <SocialBrandIcon
                            channel={toStudioChannelName(currentSocial.id)}
                            size={20}
                          />
                          {currentSocial.name} · {currentSocial.format}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                          {currentSocial.badge}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-extrabold leading-snug text-slate-900 dark:text-white">
                        {currentSocial.headline}
                      </p>
                      <div className="mt-3 whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                        {currentSocial.body}
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <span>{currentSocial.meta}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 size={13} />
                        Brand DNA Matched
                      </span>
                    </div>
                  </div>

                  {/* Right: Authentic Channel-Native Preview (No Generic Swipe Box) */}
                  <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0F172A]">
                    {/* Channel Preview Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-[#0B1222]">
                      <div className="flex items-center gap-2.5">
                        <SocialBrandIcon
                          channel={toStudioChannelName(currentSocial.id)}
                          size={28}
                        />
                        <div className="leading-tight">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {currentSocial.handle}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {currentSocial.id === "email"
                              ? "Auto-Drafted Subscriber Digest"
                              : `Guided Handoff · ${currentSocial.format}`}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 size={13} />
                        {currentSocial.id === "email" ? "Ready to Send" : "Playbook Active"}
                      </span>
                    </div>

                    {/* Channel-Specific Body */}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      {currentSocial.id === "email" ? (
                        <div className="space-y-3">
                          <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-[#0B1222]">
                            <p className="text-slate-500 dark:text-slate-400">
                              From: <span className="font-semibold text-slate-900 dark:text-white">editorial@yourbrand.com</span>
                            </p>
                            <p className="mt-1 font-bold text-slate-900 dark:text-white">
                              {currentSocial.headline}
                            </p>
                          </div>
                          <div className="space-y-2">
                            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Inside this issue
                            </p>
                            {currentSocial.slideBullets.map((pt) => (
                              <div
                                key={pt}
                                className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                              >
                                <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-500" />
                                <span>{pt}</span>
                              </div>
                            ))}
                          </div>
                          <div className="pt-1">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF] px-3.5 py-2 text-xs font-bold text-white">
                              Read the Full 2027 Guide <ArrowRight size={12} />
                            </span>
                          </div>
                        </div>
                      ) : currentSocial.id === "x" ? (
                        <div className="space-y-2.5">
                          {currentSocial.slideBullets.map((pt, idx) => (
                            <div key={pt} className="flex gap-2.5">
                              <div className="flex flex-col items-center">
                                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-900 text-[11px] font-bold text-white dark:bg-slate-800">
                                  {idx + 1}
                                </span>
                                {idx < currentSocial.slideBullets.length - 1 && (
                                  <span className="my-1 w-0.5 flex-1 bg-slate-200 dark:bg-slate-700" />
                                )}
                              </div>
                              <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-200">
                                {pt}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-[#0B1222]">
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#4361EE] dark:text-[#93B4FF]">
                              {currentSocial.id === "youtube"
                                ? "Timestamped Shorts Blueprint"
                                : currentSocial.id === "instagram"
                                  ? "Visual Carousel Brief · Media Gate"
                                  : "2027 LinkedIn Authority Structure"}
                            </p>
                            <p className="mt-1.5 text-[13px] font-bold leading-snug text-slate-900 dark:text-white">
                              {currentSocial.headline}
                            </p>
                          </div>
                          <div className="space-y-2">
                            {currentSocial.slideBullets.map((pt, idx) => (
                              <div
                                key={pt}
                                className="flex items-start gap-2.5 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-200"
                              >
                                <span className="font-mono text-[11px] font-bold text-[#5271FF] dark:text-[#93B4FF]">
                                  0{idx + 1}
                                </span>
                                <span className="leading-snug">{pt}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                        <span className="font-medium text-slate-500 dark:text-slate-400">
                          {currentSocial.id === "email"
                            ? "Beehiiv · Substack · Clean HTML"
                            : currentSocial.id === "linkedin" || currentSocial.id === "instagram" || currentSocial.id === "youtube"
                              ? "Direct OAuth Publish Ready"
                              : "Copy-Native Playbook Ready"}
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-[#4361EE] dark:text-[#93B4FF]">
                          {currentSocial.id === "email" ? "Export HTML" : "Open Social Studio"}{" "}
                          <ArrowRight size={12} />
                        </span>
                      </div>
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
