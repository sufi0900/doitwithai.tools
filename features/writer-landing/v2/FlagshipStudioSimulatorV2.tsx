"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
  Italic,
  KeyRound,
  List,
  Monitor,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Share2,
  Smartphone,
  Sparkles,
  Underline,
  Wand2,
} from "lucide-react";

type TabId =
  | "editor"
  | "score"
  | "meta"
  | "readability"
  | "keywords"
  | "article-ai"
  | "social";

type BlockKind = "h1" | "h2" | "h3" | "p" | "ul";

interface EditorBlock {
  id: string;
  kind: BlockKind;
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}

const INITIAL_BLOCKS: EditorBlock[] = [
  {
    id: "b1",
    kind: "h1",
    text: "How to Write Perfect Meta Descriptions with AI: A Step-by-Step Tutorial",
  },
  {
    id: "b2",
    kind: "p",
    text: "AI meta description workflows turn raw page copy into concise, click-worthy search snippets in seconds. This guide walks through sitemap grounding, pixel-width limits, real-world examples, and validation rules so Google and AI Overviews surface your exact message.",
  },
  {
    id: "b3",
    kind: "h2",
    text: "1. Why Pixel Width Matters More Than Character Count",
  },
  {
    id: "b4",
    kind: "p",
    text: "Google truncates search snippets by rendered pixel width (around 920px on desktop and 680px on mobile), not raw character count. Writing front-loaded 145–155 character summaries keeps your primary keyword and value hook visible on every viewport.",
  },
  {
    id: "b5",
    kind: "ul",
    text: "Lead with the concrete outcome in the first 80 characters\nMatch the exact search intent behind the query\nInclude one specific proof point or timeframe instead of filler adjectives",
  },
  {
    id: "b6",
    kind: "h2",
    text: "2. Desktop vs. Mobile Snippet Guardrails",
  },
  {
    id: "b7",
    kind: "p",
    text: "Every draft in Studio checks desktop and mobile truncation simultaneously, pairs each H2 with a 40-word answer block for AI Overviews, and generates a 1200×630 branded featured banner with WCAG-ready alt text.",
  },
];

interface NlpTerm {
  term: string;
  used: number;
  target: number;
}

const INITIAL_NLP_TERMS: NlpTerm[] = [
  { term: "meta description", used: 4, target: 4 },
  { term: "click-through rate", used: 3, target: 3 },
  { term: "search intent", used: 2, target: 2 },
  { term: "pixel width", used: 2, target: 2 },
  { term: "SERP preview", used: 1, target: 2 },
  { term: "AI Overviews", used: 0, target: 2 },
  { term: "JSON-LD schema", used: 0, target: 1 },
  { term: "canonical tag", used: 0, target: 1 },
  { term: "organic CTR", used: 1, target: 2 },
  { term: "featured snippet", used: 1, target: 1 },
];

interface ReadabilitySentence {
  id: string;
  severity: "very-hard" | "hard" | "wordy" | "clean";
  original: string;
  simplified: string;
}

const INITIAL_READABILITY_SENTENCES: ReadabilitySentence[] = [
  {
    id: "r1",
    severity: "clean",
    original: "The final step is to embed the AI-crafted snippet into your CMS and track CTR.",
    simplified: "The final step is to embed the AI-crafted snippet into your CMS and track CTR.",
  },
  {
    id: "r2",
    severity: "very-hard",
    original:
      "Generate the snippet by feeding structured page-level metadata, primary keywords, and competing SERP signals into the generator while simultaneously enforcing pixel-width thresholds and brand-voice constraints.",
    simplified:
      "Feed your URL, primary keyword, and outline into the generator. Keep length between 150–160 characters so Google displays the full message.",
  },
  {
    id: "r3",
    severity: "very-hard",
    original:
      "Validate quality systematically by benchmarking the draft against top-ranking competitor snippets, eliminating repetitive phrasing, and confirming alignment with your H1 headline before publishing.",
    simplified:
      "Check the draft against top search results. Remove filler words and make sure it matches your headline.",
  },
  {
    id: "r4",
    severity: "hard",
    original:
      "Deploy and test: insert the snippet into your CMS, run a Google Search Console preview, and watch click-through rate over the next 30 days.",
    simplified:
      "Publish the snippet in your CMS. Track click-through rate in Google Search Console over the next 30 days.",
  },
  {
    id: "r5",
    severity: "wordy",
    original:
      "In order to achieve significantly better organic visibility, teams should basically review underperforming snippets on a monthly cadence.",
    simplified:
      "To lift organic clicks, review underperforming snippets every month.",
  },
];

interface KeywordRow {
  query: string;
  volume: string;
  intent: "Commercial" | "Informational";
  kd: number;
  highOpp?: boolean;
}

const KEYWORD_ROWS: KeywordRow[] = [
  { query: "ai content writer for aeo", volume: "12.4K", intent: "Commercial", kd: 21, highOpp: true },
  { query: "what is ai seo & geo", volume: "22.8K", intent: "Informational", kd: 22, highOpp: true },
  { query: "meta description pixel width", volume: "4.8K", intent: "Informational", kd: 14 },
  { query: "schema markup generator", volume: "11.2K", intent: "Commercial", kd: 27 },
  { query: "internal linking strategy guide", volume: "5.4K", intent: "Informational", kd: 19, highOpp: true },
  { query: "eeat content audit checklist", volume: "6.7K", intent: "Informational", kd: 18 },
  { query: "topical map generator workflow", volume: "8.1K", intent: "Commercial", kd: 24 },
  { query: "perplexity citation tracking", volume: "3.9K", intent: "Informational", kd: 16, highOpp: true },
];

interface AiScenario {
  id: string;
  prompt: string;
  thinkingLabel: string;
  summary: string;
  beforeText: string;
  afterText: string;
  badge: string;
}

const ARTICLE_AI_SCENARIOS: AiScenario[] = [
  {
    id: "hook",
    prompt: "Improve the intro hook",
    thinkingLabel: "Rewriting intro hook for Google & AI Overviews...",
    summary: "Sharpened the opening paragraph to connect entity structure directly with AI answer-engine citations.",
    beforeText:
      "Many websites publish isolated blog articles targeting disconnected keywords. Without a structured topical map, search engines struggle to recognize subject depth and authority across your domain.",
    afterText:
      "Publishing isolated keyword posts no longer earns reliable organic visibility. Modern search engines and AI Overviews cite domains that connect every core entity, intent stage, and internal link into one coherent topical architecture.",
    badge: "Intro Hook Updated in Draft",
  },
  {
    id: "aeo",
    prompt: "Tighten for AI Overview citation",
    thinkingLabel: "Structuring 40-word answer block with verified entity signals...",
    summary: "Condensed the lead answer to 38 words with explicit entity framing so Google AI Overviews can extract it cleanly.",
    beforeText:
      "When you optimize content for search, you should think about how both traditional search algorithms and newer AI systems read your headings and paragraphs to decide what to show.",
    afterText:
      "An AI-ready article pairs every H2 with a direct 40-word answer, grounded competitor NLP terms, and valid FAQPage schema—giving Google Search and AI Overviews a clean, citable passage.",
    badge: "AI Overview Answer Block Applied",
  },
  {
    id: "cta",
    prompt: "Add a crisp takeaway summary",
    thinkingLabel: "Drafting scannable key takeaway callout...",
    summary: "Added an actionable 2-line takeaway anchored to your sitemap and internal linking workflow.",
    beforeText:
      "Remember to review your articles regularly and make sure your links and headings stay organized over time.",
    afterText:
      "Key Takeaway: Anchor each pillar page to one clear commercial entity, link 6–10 intent-matched cluster guides via descriptive anchors, and refresh underperforming snippets every 30 days.",
    badge: "Key Takeaway Inserted",
  },
];

interface SocialChannelPack {
  id: string;
  name: string;
  format: string;
  badge: string;
  headline: string;
  body: string;
  meta: string;
}

const SOCIAL_PACKS: SocialChannelPack[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    format: "6-Slide Carousel + Post",
    badge: "1080×1350",
    headline: "Why 90% of AI blog posts get skipped by Google AI Overviews",
    body: "Most teams prompt a blank chat box and hope it ranks.\n\nHere is the 4-step workflow we use instead:\n1. Pull live SERP gaps + sitemap internal links first\n2. Lead every H2 with a 40-word direct answer\n3. Pair sections with branded inline infographics\n4. Validate pixel width + JSON-LD before publishing\n\nSave this checklist for your next pillar guide.",
    meta: "Carousel Slide 1/6 · Brand DNA Active",
  },
  {
    id: "x",
    name: "X (Twitter)",
    format: "5-Post Thread",
    badge: "Thread",
    headline: "1/ Stop counting meta description characters. Google truncates by PIXELS.",
    body: "Desktop cuts off at ~920px. Mobile cuts off at ~680px.\n\nIf your value prop sits past character 115, mobile searchers never see it.\n\nHere's the exact 3-part formula to lift organic CTR without clickbait 🧵👇",
    meta: "Tweet 1 of 5 · 238/280 chars",
  },
  {
    id: "instagram",
    name: "Instagram",
    format: "Visual Carousel Pack",
    badge: "4:5 Visual",
    headline: "Meta Description Formula That Doubles Organic Clicks",
    body: "Swipe through the exact 3-line framework:\n• Hook with the concrete outcome\n• Mirror the reader's exact query\n• End with a friction-free proof point\n\n#SEO #ContentMarketing #AISEO #DigitalMarketing",
    meta: "5 Visual Slides Ready · WCAG Alt Included",
  },
  {
    id: "youtube",
    name: "YouTube",
    format: "60s Short Script",
    badge: "Shorts Script",
    headline: "[0:00–0:05 HOOK] Your blog post is ranking #4 — here's why nobody is clicking.",
    body: "[0:05–0:25] Google rewrites 60%+ of lazy meta descriptions because they don't match search intent or overflow 680px on mobile.\n[0:25–0:50] Fix it in 30 seconds: put your target keyword in the first 70 characters and test pixel width before hitting publish.",
    meta: "Est. Duration: 54s · Visual Cue Sheet Ready",
  },
  {
    id: "email",
    name: "Email",
    format: "Newsletter Brief",
    badge: "HTML Ready",
    headline: "Subject: The 150-character fix lifting organic CTR this quarter",
    body: "Hi there,\n\nWe just published a step-by-step teardown on writing meta descriptions that survive Google's mobile truncation and earn AI Overview citations.\n\nInside the guide: live pixel limits, before/after rewrites, and a copyable QA checklist.",
    meta: "Preview text: 78 chars · Ready to export",
  },
];

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: "editor", label: "Editor", icon: FileText },
  { id: "score", label: "Content Score & NLP", icon: Gauge },
  { id: "meta", label: "Meta & SERP", icon: Search },
  { id: "readability", label: "Readability", icon: BookOpen },
  { id: "keywords", label: "Keyword Planner", icon: KeyRound },
  { id: "article-ai", label: "Article AI", icon: Sparkles },
  { id: "social", label: "Social Studio", icon: Share2 },
];

export default function FlagshipStudioSimulatorV2() {
  const [activeTab, setActiveTab] = useState<TabId>("editor");

  // Tab 1: Pure Rich-Text Editor State
  const [blocks, setBlocks] = useState<EditorBlock[]>(INITIAL_BLOCKS);
  const [selectedBlockId, setSelectedBlockId] = useState<string>("b2");

  // Tab 2: Content Score & NLP State
  const [nlpTerms, setNlpTerms] = useState<NlpTerm[]>(INITIAL_NLP_TERMS);
  const [benchmarking, setBenchmarking] = useState(false);
  const [benchmarked, setBenchmarked] = useState(false);

  // Tab 3: Meta & SERP State
  const [metaTitle, setMetaTitle] = useState(
    "How to Write Perfect Meta Descriptions with AI (2026 Guide)",
  );
  const [metaDesc, setMetaDesc] = useState(
    "Learn how to write pixel-perfect meta descriptions with AI, avoid mobile truncation, and earn Google AI Overview citations with real examples.",
  );
  const [metaSlug, setMetaSlug] = useState("/guides/ai-meta-descriptions-tutorial");
  const [serpMode, setSerpMode] = useState<"desktop" | "mobile" | "ai">("desktop");
  const [aiEngine, setAiEngine] = useState<"aio" | "perplexity" | "chatgpt">("aio");

  // Tab 4: Readability State
  const [sentences, setSentences] = useState<ReadabilitySentence[]>(INITIAL_READABILITY_SENTENCES);
  const [audience, setAudience] = useState("General web readers (grade 9)");
  const [clarityApplied, setClarityApplied] = useState(false);
  const [activeFilter, setActiveFilter] = useState<"all" | "very-hard" | "hard" | "wordy">("all");

  // Tab 5: Keyword Planner State
  const [kwFilter, setKwFilter] = useState<"all" | "high" | "Commercial" | "Informational">("all");
  const [queuedKeywords, setQueuedKeywords] = useState<string[]>([]);

  // Tab 6: Article AI State
  const [aiScenarioIdx, setAiScenarioIdx] = useState(0);
  const [aiPhase, setAiPhase] = useState<"idle" | "thinking" | "proposed" | "applied">("proposed");
  const [customAiPrompt, setCustomAiPrompt] = useState("");
  const [shimmerActive, setShimmerActive] = useState(false);
  const aiTimerRef = useRef<number | null>(null);

  // Tab 7: Social Studio State
  const [activeSocialId, setActiveSocialId] = useState("linkedin");
  const [copiedSocial, setCopiedSocial] = useState(false);

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) ?? blocks[0];

  const editorWordCount = useMemo(() => {
    const raw = blocks.map((b) => b.text).join(" ").trim();
    return raw ? raw.split(/\s+/).length : 0;
  }, [blocks]);

  const nlpCoveredCount = useMemo(
    () => nlpTerms.filter((t) => t.used >= t.target).length,
    [nlpTerms],
  );

  const contentScore = useMemo(() => {
    const base = 68;
    const bonus = Math.round((nlpCoveredCount / nlpTerms.length) * 26);
    return Math.min(98, base + bonus + (benchmarked ? 2 : 0));
  }, [nlpCoveredCount, nlpTerms.length, benchmarked]);

  const readabilityMetrics = useMemo(() => {
    const veryHard = sentences.filter((s) => s.severity === "very-hard").length;
    const hard = sentences.filter((s) => s.severity === "hard").length;
    const wordy = sentences.filter((s) => s.severity === "wordy").length;
    const clarity = clarityApplied ? 96 : Math.max(76, 94 - veryHard * 4 - hard * 3 - wordy * 2);
    const grade = clarityApplied ? "Grade 8" : veryHard > 0 ? "Grade 13" : "Grade 10";
    const flesch = clarityApplied ? "68.4" : veryHard > 0 ? "41.2" : "58.6";
    return { veryHard, hard, wordy, clarity, grade, flesch };
  }, [sentences, clarityApplied]);

  const filteredKeywords = useMemo(() => {
    if (kwFilter === "all") return KEYWORD_ROWS;
    if (kwFilter === "high") return KEYWORD_ROWS.filter((k) => k.highOpp);
    return KEYWORD_ROWS.filter((k) => k.intent === kwFilter);
  }, [kwFilter]);

  const currentScenario = ARTICLE_AI_SCENARIOS[aiScenarioIdx];
  const currentSocial = SOCIAL_PACKS.find((p) => p.id === activeSocialId) ?? SOCIAL_PACKS[0];

  useEffect(() => {
    return () => {
      if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
    };
  }, []);

  function updateBlock(id: string, patch: Partial<EditorBlock>) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  function addParagraphAfterSelected() {
    const newId = `b-${Date.now()}`;
    const newBlock: EditorBlock = {
      id: newId,
      kind: "p",
      text: "New paragraph — click here to type or use the toolbar above to convert to H1, H2, H3, or a bullet list.",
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

  function toggleNlpTerm(termName: string) {
    setNlpTerms((prev) =>
      prev.map((item) =>
        item.term === termName
          ? { ...item, used: item.used >= item.target ? 0 : item.target }
          : item,
      ),
    );
  }

  function fixAllMissingNlp() {
    setNlpTerms((prev) =>
      prev.map((item) => ({ ...item, used: Math.max(item.used, item.target) })),
    );
  }

  function runLiveBenchmark() {
    if (benchmarking) return;
    setBenchmarking(true);
    window.setTimeout(() => {
      setBenchmarking(false);
      setBenchmarked(true);
    }, 650);
  }

  function applyClarityEdits() {
    setSentences((prev) =>
      prev.map((s) => ({
        ...s,
        severity: "clean",
        original: s.simplified,
      })),
    );
    setClarityApplied(true);
  }

  function resetReadability() {
    setSentences(INITIAL_READABILITY_SENTENCES);
    setClarityApplied(false);
  }

  function triggerAiScenario(index: number) {
    if (aiTimerRef.current) window.clearTimeout(aiTimerRef.current);
    setAiScenarioIdx(index);
    setAiPhase("thinking");
    setShimmerActive(false);
    aiTimerRef.current = window.setTimeout(() => {
      setAiPhase("proposed");
    }, 1100);
  }

  function applyAiRevision() {
    setAiPhase("applied");
    setShimmerActive(true);
    window.setTimeout(() => setShimmerActive(false), 1200);
  }

  function handleCustomAiSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!customAiPrompt.trim()) return;
    setCustomAiPrompt("");
    triggerAiScenario((aiScenarioIdx + 1) % ARTICLE_AI_SCENARIOS.length);
  }

  function handleCopySocial() {
    try {
      void navigator.clipboard?.writeText(`${currentSocial.headline}\n\n${currentSocial.body}`);
    } catch {
      // Ignore clipboard restrictions
    }
    setCopiedSocial(true);
    window.setTimeout(() => setCopiedSocial(false), 1800);
  }

  const titlePx = Math.round(metaTitle.length * 9.2);
  const descPx = Math.round(metaDesc.length * 5.9);

  // Rainbow speedometer arc math (180 deg semi-circle)
  const arcCircumference = Math.PI * 66;
  const arcOffset = arcCircumference * (1 - contentScore / 100);

  return (
    <section
      aria-label="Interactive DoIt With AI Studio Workspace"
      className="mx-auto mt-10 w-full max-w-[1220px] px-4 sm:px-6"
    >
      <div className="overflow-hidden rounded-[22px] border border-slate-200/90 bg-white shadow-[0_24px_70px_-24px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-[#0B1222] dark:shadow-[0_30px_90px_-20px_rgba(0,0,0,0.65)]">
        {/* Top Studio Window Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/90 bg-slate-50/90 px-4 py-3 dark:border-slate-800/90 dark:bg-[#0F172A]/95">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </div>
            <span className="text-xs font-bold tracking-tight text-slate-900 dark:text-white">
              DoIt With AI · Studio
            </span>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Brand DNA · 142 URLs synced
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-2.5 py-1 text-[#4A6CF7] dark:text-[#93B4FF]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#5271FF]" />
              Live Interactive Workspace
            </span>
          </div>
        </div>

        {/* Workspace Layout: Left Rail Tabs + Main Interactive Canvas */}
        <div className="grid min-h-[610px] grid-cols-1 lg:grid-cols-[224px_1fr]">
          {/* Left Rail */}
          <aside className="flex flex-row gap-1 overflow-x-auto border-b border-slate-200/90 bg-slate-50/60 p-2.5 dark:border-slate-800/90 dark:bg-[#0D1526]/90 lg:flex-col lg:overflow-x-visible lg:border-b-0 lg:border-r lg:p-3">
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
                      : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
                  }`}
                >
                  <Icon size={15} />
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}

            <div className="mt-auto hidden rounded-xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/60 lg:block">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>Live Score</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {contentScore}/100
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-[#5271FF] transition-all duration-300"
                  style={{ width: `${contentScore}%` }}
                />
              </div>
              <p className="mt-2 text-[10.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                Click any tab to test the exact editing, scoring, and publishing flow.
              </p>
            </div>
          </aside>

          {/* Main Interactive Area */}
          <div className="flex min-w-0 flex-col bg-white dark:bg-[#0B1222]">
            {/* ==============================================================
                TAB 1: PURE RICH-TEXT EDITOR (NO ARTICLE AI CLUTTER)
               ============================================================== */}
            {activeTab === "editor" && (
              <div className="flex h-full flex-col">
                {/* Real Formatting Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/90 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0F172A]/80">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      aria-label="Block format"
                      value={selectedBlock.kind}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, { kind: e.target.value as BlockKind })
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      <option value="p">Paragraph</option>
                      <option value="h1">Heading 1</option>
                      <option value="h2">Heading 2</option>
                      <option value="h3">Heading 3</option>
                      <option value="ul">Bullet List</option>
                    </select>

                    <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

                    <button
                      type="button"
                      title="Toggle Bold"
                      onClick={() =>
                        updateBlock(selectedBlock.id, { bold: !selectedBlock.bold })
                      }
                      className={`rounded-lg p-1.5 transition ${
                        selectedBlock.bold
                          ? "bg-[#5271FF] text-white"
                          : "text-slate-600 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Bold size={14} />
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
                          : "text-slate-600 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Italic size={14} />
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
                          : "text-slate-600 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Underline size={14} />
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
                          : "text-slate-600 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      <List size={14} />
                    </button>

                    <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

                    <button
                      type="button"
                      onClick={addParagraphAfterSelected}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <Plus size={12} /> Add Block
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBlocks(INITIAL_BLOCKS);
                        setSelectedBlockId("b2");
                      }}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <RotateCcw size={12} /> Reset
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>{editorWordCount} words · Editable Canvas</span>
                  </div>
                </div>

                {/* Scrollable Full Short-Form Article Canvas */}
                <div className="max-h-[555px] space-y-5 overflow-y-auto px-5 py-6 sm:px-8">
                  {/* Featured 1200x630 Banner Inside Article */}
                  <div className="relative overflow-hidden rounded-2xl border border-[#5271FF]/30 bg-gradient-to-br from-[#1D3CE0] via-[#2B52F5] to-[#0F1F5C] p-6 text-center text-white shadow-lg sm:p-8">
                    <div
                      className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-[#5271FF]/30 blur-2xl"
                      aria-hidden="true"
                    />
                    <div className="relative mx-auto max-w-xl">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-blue-100">
                        Featured Image · 1200×630 · WCAG Alt 100/100
                      </span>
                      <p className="mt-3 text-lg font-extrabold leading-tight tracking-tight sm:text-2xl">
                        Master AI-Powered Meta Descriptions: A Step-by-Step Tutorial
                      </p>
                      <p className="mt-2 text-xs text-blue-100/90 sm:text-sm">
                        Learn how to set up, generate, and fine-tune click-worthy search snippets with live pixel validation.
                      </p>
                      <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-blue-200/80">
                        Do It With AI Tools · Complete Guide
                      </p>
                    </div>
                  </div>

                  {/* Editable Article Blocks */}
                  <div className="space-y-2.5">
                    {blocks.map((block) => {
                      const isSelected = block.id === selectedBlockId;
                      const styleClasses = [
                        block.bold ? "font-bold" : "",
                        block.italic ? "italic" : "",
                        block.underline ? "underline underline-offset-4" : "",
                      ].join(" ");

                      const kindClasses =
                        block.kind === "h1"
                          ? "text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
                          : block.kind === "h2"
                            ? "text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white pt-1"
                            : block.kind === "h3"
                              ? "text-sm sm:text-base font-bold text-[#4A6CF7] dark:text-[#93B4FF]"
                              : "text-sm leading-relaxed text-slate-700 dark:text-slate-300";

                      return (
                        <div
                          key={block.id}
                          onClick={() => setSelectedBlockId(block.id)}
                          className={`group relative rounded-xl border px-3.5 py-2.5 transition ${
                            isSelected
                              ? "border-[#5271FF]/60 bg-[#5271FF]/[0.04] ring-2 ring-[#5271FF]/15 dark:bg-[#5271FF]/[0.08]"
                              : "border-transparent hover:border-slate-200 dark:hover:border-slate-800"
                          }`}
                        >
                          <span className="mb-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            {block.kind === "ul" ? "Bullet List" : block.kind.toUpperCase()}
                          </span>
                          {block.kind === "ul" ? (
                            <textarea
                              aria-label="Editable bullet list"
                              rows={Math.max(2, block.text.split("\n").length)}
                              value={block.text}
                              onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                              className={`w-full resize-none bg-transparent text-sm leading-relaxed text-slate-700 focus:outline-none dark:text-slate-300 ${styleClasses}`}
                            />
                          ) : (
                            <textarea
                              aria-label={`Editable ${block.kind}`}
                              rows={block.kind === "p" ? 3 : 1}
                              value={block.text}
                              onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                              className={`w-full resize-none bg-transparent focus:outline-none ${kindClasses} ${styleClasses}`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Embedded Comparison Table inside Article */}
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200">
                      Quick Reference: Snippet Pixel Thresholds
                    </div>
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/70 text-[11px] text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-2 font-semibold">Viewport</th>
                          <th className="px-4 py-2 font-semibold">Meta Title Limit</th>
                          <th className="px-4 py-2 font-semibold">Description Limit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                        <tr>
                          <td className="px-4 py-2 font-semibold">Desktop SERP</td>
                          <td className="px-4 py-2">580–600px (~58 chars)</td>
                          <td className="px-4 py-2">920px (~155 chars)</td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 font-semibold">Mobile SERP</td>
                          <td className="px-4 py-2">550px (~54 chars)</td>
                          <td className="px-4 py-2">680px (~118 chars)</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Embedded FAQ Block inside Article */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
                      Frequently Asked Questions (FAQPage Schema Ready)
                    </p>
                    <div className="mt-3 space-y-2.5 text-xs">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          Does Google always display my custom meta description?
                        </p>
                        <p className="mt-0.5 text-slate-600 dark:text-slate-400">
                          Google uses your snippet when it directly answers the query within pixel bounds and aligns with on-page H1/H2 terminology.
                        </p>
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          How does Studio prevent AI Overview drift?
                        </p>
                        <p className="mt-0.5 text-slate-600 dark:text-slate-400">
                          Every H2 starts with a concise 40-word answer grounded in verified sitemap URLs and live SERP entities.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==============================================================
                TAB 2: CONTENT SCORE & NLP BENCHMARK
               ============================================================== */}
            {activeTab === "score" && (
              <div className="grid h-full grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 md:grid-cols-[1fr_360px] md:divide-x md:divide-y-0">
                {/* Left: Clickable NLP Terms & Section Readiness */}
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Live NLP Entity Coverage
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Click any missing term below to insert it into the draft and watch your Content Score climb.
                      </p>
                    </div>
                    <span className="rounded-full bg-[#5271FF]/12 px-2.5 py-1 text-xs font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                      {nlpCoveredCount}/{nlpTerms.length} Covered
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {nlpTerms.map((item) => {
                      const done = item.used >= item.target;
                      return (
                        <button
                          key={item.term}
                          type="button"
                          onClick={() => toggleNlpTerm(item.term)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                            done
                              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                          }`}
                        >
                          {done ? <Check size={12} /> : <Plus size={12} />}
                          <span>{item.term}</span>
                          <span className="opacity-70">
                            {item.used}/{item.target}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Action Commands Strip */}
                  <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      1-Click Studio Optimization Commands
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={runLiveBenchmark}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-sm transition hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
                      >
                        <RefreshCw size={13} className={benchmarking ? "animate-spin" : ""} />
                        {benchmarking
                          ? "Scanning Top 10 SERP..."
                          : benchmarked
                            ? "Benchmarked vs. Top 10 ✓"
                            : "Benchmark against live competitors"}
                      </button>
                      <button
                        type="button"
                        onClick={fixAllMissingNlp}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-3.5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:bg-[#4361EE]"
                      >
                        <Wand2 size={13} />
                        Fix Missing NLP Terms (1-Click)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right: Rainbow Content Score Gauge + SERP Competitor Benchmark */}
                <div className="bg-slate-50/50 p-5 dark:bg-[#0D1526]/80">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                      Content Score
                    </span>
                    <span className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      Target 75+
                    </span>
                  </div>

                  {/* Rainbow Semi-Circle Gauge */}
                  <div className="mt-3 flex flex-col items-center">
                    <svg viewBox="0 0 180 105" className="h-28 w-44" aria-hidden="true">
                      <defs>
                        <linearGradient id="studioScoreArc" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#ef4444" />
                          <stop offset="50%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#22c55e" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 24 88 A 66 66 0 0 1 156 88"
                        fill="none"
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-800"
                        strokeWidth="11"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 24 88 A 66 66 0 0 1 156 88"
                        fill="none"
                        stroke="url(#studioScoreArc)"
                        strokeWidth="11"
                        strokeLinecap="round"
                        strokeDasharray={arcCircumference}
                        strokeDashoffset={arcOffset}
                        style={{ transition: "stroke-dashoffset 450ms ease" }}
                      />
                    </svg>
                    <div className="-mt-11 text-center">
                      <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                        {contentScore}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">/100</span>
                      <div className="mt-1">
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                          {contentScore >= 85 ? "Publish-Ready" : "Optimizing"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 4 Key Counters */}
                  <div className="mt-5 grid grid-cols-4 gap-2 border-y border-slate-200 py-3 text-center dark:border-slate-800">
                    <div>
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white">2,658</p>
                      <p className="text-[10px] text-slate-500">Words</p>
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white">8</p>
                      <p className="text-[10px] text-slate-500">Headings</p>
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {nlpCoveredCount}/{nlpTerms.length}
                      </p>
                      <p className="text-[10px] text-slate-500">NLP Terms</p>
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white">6</p>
                      <p className="text-[10px] text-slate-500">Visuals</p>
                    </div>
                  </div>

                  {/* SERP Competitor Benchmark Bars */}
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        SERP Competitor Benchmark
                      </span>
                      <span className="rounded bg-[#5271FF]/15 px-2 py-0.5 text-[10.5px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                        {Math.min(99, contentScore + 4)}% match
                      </span>
                    </div>

                    {[
                      { label: "Word Count", val: "2,658 / 2,475", pct: 96, color: "bg-emerald-500" },
                      { label: "Headings (H2–H3)", val: "8 / 9", pct: 86, color: "bg-amber-500" },
                      {
                        label: "NLP Term Coverage",
                        val: `${Math.round((nlpCoveredCount / nlpTerms.length) * 100)}% / 78%`,
                        pct: Math.round((nlpCoveredCount / nlpTerms.length) * 100),
                        color: "bg-[#5271FF]",
                      },
                      { label: "Visuals & Infographics", val: "6 / 4", pct: 100, color: "bg-emerald-500" },
                    ].map((row) => (
                      <div key={row.label}>
                        <div className="flex justify-between text-[11px] font-semibold">
                          <span className="text-slate-600 dark:text-slate-300">{row.label}</span>
                          <span className="text-slate-900 dark:text-white">{row.val}</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${row.color}`}
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ==============================================================
                TAB 3: META & SERP (DESKTOP GOOGLE + MOBILE DEVICE + AI CITATION)
               ============================================================== */}
            {activeTab === "meta" && (
              <div className="grid h-full grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 md:grid-cols-[340px_1fr] md:divide-x md:divide-y-0">
                {/* Left: Editable Metadata Controls */}
                <div className="space-y-4 p-5">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      <label htmlFor="sim-meta-title">META TITLE</label>
                      <span
                        className={
                          titlePx <= 600
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-amber-600 dark:text-amber-400"
                        }
                      >
                        {metaTitle.length}/60 chars · {titlePx}px
                      </span>
                    </div>
                    <input
                      id="sim-meta-title"
                      type="text"
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      <label htmlFor="sim-meta-desc">META DESCRIPTION</label>
                      <span
                        className={
                          descPx <= 960
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-amber-600 dark:text-amber-400"
                        }
                      >
                        {metaDesc.length}/158 chars · {descPx}px
                      </span>
                    </div>
                    <textarea
                      id="sim-meta-desc"
                      rows={4}
                      value={metaDesc}
                      onChange={(e) => setMetaDesc(e.target.value)}
                      className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="sim-meta-slug"
                      className="block text-[11px] font-bold text-slate-600 dark:text-slate-300"
                    >
                      CANONICAL URL SLUG
                    </label>
                    <input
                      id="sim-meta-slug"
                      type="text"
                      value={metaSlug}
                      onChange={(e) => setMetaSlug(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700 focus:border-[#5271FF] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {["Article Schema ✓", "FAQPage Schema ✓", "BreadcrumbList ✓"].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right: Desktop Google SERP / Mobile Device Frame / AI Citations */}
                <div className="bg-slate-50/50 p-5 dark:bg-[#0D1526]/70">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Live Search &amp; AI Citation Preview
                    </span>
                    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
                      {[
                        { id: "desktop", label: "Desktop", icon: Monitor },
                        { id: "mobile", label: "Mobile", icon: Smartphone },
                        { id: "ai", label: "AI Citations", icon: Sparkles },
                      ].map((mode) => {
                        const Icon = mode.icon;
                        const active = serpMode === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setSerpMode(mode.id as "desktop" | "mobile" | "ai")}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                              active
                                ? "bg-[#5271FF] text-white"
                                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                            }`}
                          >
                            <Icon size={12} />
                            {mode.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* DESKTOP GOOGLE SEARCH PREVIEW */}
                  {serpMode === "desktop" && (
                    <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#11192C]">
                      <div className="flex items-center gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                        <span className="text-base font-extrabold tracking-tight">
                          <span className="text-[#4285F4]">G</span>
                          <span className="text-[#EA4335]">o</span>
                          <span className="text-[#FBBC05]">o</span>
                          <span className="text-[#4285F4]">g</span>
                          <span className="text-[#34A853]">l</span>
                          <span className="text-[#EA4335]">e</span>
                        </span>
                        <div className="flex flex-1 items-center justify-between rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                          <span>how to write meta descriptions with ai</span>
                          <Search size={13} className="text-[#5271FF]" />
                        </div>
                      </div>
                      <div className="mt-2.5 flex gap-4 border-b border-slate-100 pb-2 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <span className="border-b-2 border-[#5271FF] pb-1 text-[#4A6CF7] dark:text-[#93B4FF]">
                          All
                        </span>
                        <span>Images</span>
                        <span>Videos</span>
                        <span>News</span>
                      </div>

                      {/* Top Organic Result */}
                      <div className="mt-4 rounded-xl border border-[#5271FF]/35 bg-[#5271FF]/[0.03] p-3.5 dark:bg-[#5271FF]/[0.06]">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5271FF] text-[10px] font-bold text-white">
                            YB
                          </span>
                          <div className="text-[11px] leading-tight">
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              YourBrand
                            </p>
                            <p className="text-slate-500 dark:text-slate-400">
                              https://yourbrand.com{metaSlug}
                            </p>
                          </div>
                        </div>
                        <p className="mt-2 text-base font-semibold leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
                          {metaTitle}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {metaDesc}
                        </p>
                      </div>

                      {/* Muted Competitor Skeletons Below */}
                      <div className="mt-4 space-y-3 opacity-55" aria-hidden="true">
                        {[1, 2].map((idx) => (
                          <div key={idx} className="space-y-1.5 px-2">
                            <div className="h-2.5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
                            <div className="h-3.5 w-72 rounded bg-[#5271FF]/25" />
                            <div className="h-2.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* MOBILE DEVICE MOCKUP PREVIEW */}
                  {serpMode === "mobile" && (
                    <div className="mt-4 flex justify-center">
                      <div className="w-[300px] rounded-[34px] border-[6px] border-slate-800 bg-white p-3.5 shadow-xl dark:border-slate-700 dark:bg-[#0F172A]">
                        {/* Phone Notch & Status Bar */}
                        <div className="flex items-center justify-between px-2 pb-2 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          <span>9:41</span>
                          <span className="h-3.5 w-16 rounded-full bg-slate-800 dark:bg-slate-950" />
                          <span>5G · 100%</span>
                        </div>

                        {/* Mobile Google Bar */}
                        <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                          <span className="font-bold text-[#4285F4]">G</span>{" "}
                          ai meta descriptions guide
                        </div>

                        {/* Mobile SERP Card */}
                        <div className="mt-3 rounded-2xl border border-[#5271FF]/35 bg-[#5271FF]/[0.04] p-3 dark:bg-[#5271FF]/[0.08]">
                          <div className="flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5271FF] text-[9px] font-bold text-white">
                              YB
                            </span>
                            <div className="min-w-0 text-[10px]">
                              <p className="truncate font-bold text-slate-800 dark:text-slate-100">
                                yourbrand.com
                              </p>
                              <p className="truncate text-slate-500">{metaSlug}</p>
                            </div>
                          </div>
                          <p className="mt-1.5 text-sm font-semibold leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
                            {metaTitle.slice(0, 56)}
                            {metaTitle.length > 56 ? "…" : ""}
                          </p>
                          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                            {metaDesc.slice(0, 122)}
                            {metaDesc.length > 122 ? "…" : ""}
                          </p>
                          <p className="mt-2 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                            Mobile pixel width: {Math.min(680, Math.round(descPx * 0.72))}px / 680px ✓
                          </p>
                        </div>

                        <div className="mt-3 space-y-1.5 px-1 opacity-50" aria-hidden="true">
                          <div className="h-2.5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                          <div className="h-3 w-48 rounded bg-[#5271FF]/25" />
                          <div className="h-2.5 w-full rounded bg-slate-200 dark:bg-slate-800" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* AI CITATION PREVIEW */}
                  {serpMode === "ai" && (
                    <div className="mt-4 space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: "aio", label: "Google AI Overview" },
                          { id: "perplexity", label: "Perplexity" },
                          { id: "chatgpt", label: "ChatGPT Search" },
                        ].map((eng) => (
                          <button
                            key={eng.id}
                            type="button"
                            onClick={() =>
                              setAiEngine(eng.id as "aio" | "perplexity" | "chatgpt")
                            }
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                              aiEngine === eng.id
                                ? "bg-[#5271FF] text-white"
                                : "border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                            }`}
                          >
                            {eng.label}
                          </button>
                        ))}
                      </div>

                      <div className="rounded-2xl border border-[#5271FF]/35 bg-white p-4 shadow-sm dark:bg-[#11192C]">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                          <span className="inline-flex items-center gap-1.5">
                            <Sparkles size={13} />
                            {aiEngine === "aio"
                              ? "AI Overview · Grounded Summary"
                              : aiEngine === "perplexity"
                                ? "Perplexity · Source Verified [1]"
                                : "ChatGPT Search · Direct Citation Match"}
                          </span>
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-300">
                            Primary Citation
                          </span>
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                          To write high-converting meta descriptions in 2026, keep desktop copy under{" "}
                          <strong>920px</strong> and mobile under <strong>680px</strong>, front-load
                          the core search intent, and pair every H2 with a direct 40-word answer{" "}
                          <span className="inline-flex items-center gap-1 rounded bg-[#5271FF]/15 px-1.5 py-0.5 text-[10.5px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                            yourbrand.com
                          </span>
                          .
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ==============================================================
                TAB 4: READABILITY & INLINE SENTENCE HIGHLIGHTS
               ============================================================== */}
            {activeTab === "readability" && (
              <div className="grid h-full grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 md:grid-cols-[1fr_340px] md:divide-x md:divide-y-0">
                {/* Left: Editable Article Canvas with Inline Color-Coded Highlights */}
                <div className="max-h-[555px] overflow-y-auto p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Conclusion &amp; Key Takeaways
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Highlighted sentences below mirror Studio&apos;s live Readability overlay. Click any sentence to edit or apply 1-click clarity fixes.
                      </p>
                    </div>
                    {clarityApplied && (
                      <button
                        type="button"
                        onClick={resetReadability}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300"
                      >
                        <RotateCcw size={12} /> Reset highlights
                      </button>
                    )}
                  </div>

                  <div className="mt-2 space-y-3">
                    {sentences.map((item) => {
                      const dimmed =
                        activeFilter !== "all" && item.severity !== activeFilter;
                      const highlightClasses =
                        item.severity === "very-hard"
                          ? "border-rose-500/40 bg-rose-500/12 text-slate-900 underline decoration-rose-500/80 decoration-2 underline-offset-4 dark:bg-rose-500/18 dark:text-rose-50"
                          : item.severity === "hard"
                            ? "border-amber-500/40 bg-amber-500/15 text-slate-900 underline decoration-amber-500/80 decoration-2 underline-offset-4 dark:bg-amber-500/18 dark:text-amber-50"
                            : item.severity === "wordy"
                              ? "border-[#5271FF]/40 bg-[#5271FF]/12 text-slate-900 underline decoration-[#5271FF]/80 decoration-2 underline-offset-4 dark:bg-[#5271FF]/18 dark:text-blue-50"
                              : "border-emerald-500/25 bg-emerald-500/[0.06] text-slate-800 dark:text-slate-200";

                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border p-3 transition ${highlightClasses} ${
                            dimmed ? "opacity-35" : "opacity-100"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                            <span>
                              {item.severity === "very-hard"
                                ? "Very hard sentence — split or simplify"
                                : item.severity === "hard"
                                  ? "Hard-to-read (22+ words)"
                                  : item.severity === "wordy"
                                    ? "Wordy phrase & weak qualifier"
                                    : "Clear · Grade 8 ✓"}
                            </span>
                          </div>
                          <textarea
                            aria-label="Editable readability sentence"
                            rows={item.original.length > 120 ? 3 : 2}
                            value={item.original}
                            onChange={(e) =>
                              setSentences((prev) =>
                                prev.map((s) =>
                                  s.id === item.id ? { ...s, original: e.target.value } : s,
                                ),
                              )
                            }
                            className="w-full resize-none bg-transparent text-xs leading-relaxed focus:outline-none sm:text-[13px]"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Studio Readability & Human Burstiness Panel */}
                <div className="bg-slate-50/60 p-5 dark:bg-[#0D1526]/80">
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900/70">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">Grade</p>
                      <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                        {readabilityMetrics.grade}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">Flesch</p>
                      <p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">
                        {readabilityMetrics.flesch}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400">Clarity</p>
                      <p className="mt-0.5 text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                        {readabilityMetrics.clarity}%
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
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      <option>General web readers (grade 9)</option>
                      <option>Executive brief (grade 11)</option>
                      <option>Conversational blog (grade 7)</option>
                    </select>
                  </div>

                  <div className="mt-4 space-y-2">
                    <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      Inline Highlight Overlays in Editor
                    </p>
                    {[
                      {
                        key: "very-hard" as const,
                        label: "Very hard sentences",
                        count: readabilityMetrics.veryHard,
                        badge: "bg-rose-500 text-white",
                      },
                      {
                        key: "hard" as const,
                        label: "Hard-to-read (22+ words)",
                        count: readabilityMetrics.hard,
                        badge: "bg-amber-500 text-slate-950",
                      },
                      {
                        key: "wordy" as const,
                        label: "Wordy phrases & qualifiers",
                        count: readabilityMetrics.wordy,
                        badge: "bg-[#5271FF] text-white",
                      },
                    ].map((row) => (
                      <button
                        key={row.key}
                        type="button"
                        onClick={() =>
                          setActiveFilter((prev) => (prev === row.key ? "all" : row.key))
                        }
                        className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                          activeFilter === row.key
                            ? "border-[#5271FF] bg-[#5271FF]/10 text-[#4A6CF7] dark:text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
                        }`}
                      >
                        <span>{row.label}</span>
                        <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold ${row.badge}`}>
                          {row.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Human Burstiness Rhythm Bar */}
                  <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/70">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-700 dark:text-slate-200">
                        Human Burstiness &amp; Rhythm
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {clarityApplied ? "92/100" : "64/100"}
                      </span>
                    </div>
                    <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div className="w-[30%] bg-emerald-500" />
                      <div className="w-[42%] bg-[#5271FF]" />
                      <div className="w-[28%] bg-amber-400" />
                    </div>
                    <p className="mt-1.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                      Zero AI clichés detected · Varied sentence cadence
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={applyClarityEdits}
                    disabled={clarityApplied}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:bg-[#4361EE] disabled:opacity-60"
                  >
                    <Sparkles size={14} />
                    {clarityApplied
                      ? "Clarity Edits Applied ✓"
                      : "Suggest Clarity Edits (Apply 1-Click)"}
                  </button>
                </div>
              </div>
            )}

            {/* ==============================================================
                TAB 5: KEYWORD PLANNER TABLE
               ============================================================== */}
            {activeTab === "keywords" && (
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Keyword Opportunities
                    </h3>
                    <span className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                      1,420 Topic Clusters
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(["all", "high", "Commercial", "Informational"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setKwFilter(f)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          kwFilter === f
                            ? "bg-[#5271FF] text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        }`}
                      >
                        {f === "all" ? "All" : f === "high" ? "High Opportunity" : f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-[10.5px] uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-bold">Keyword Query</th>
                        <th className="px-4 py-3 font-bold">Volume</th>
                        <th className="px-4 py-3 font-bold">Intent</th>
                        <th className="px-4 py-3 font-bold">KD</th>
                        <th className="px-4 py-3 text-right font-bold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {filteredKeywords.map((row) => {
                        const queued = queuedKeywords.includes(row.query);
                        return (
                          <tr
                            key={row.query}
                            className="transition hover:bg-slate-50/80 dark:hover:bg-slate-900/50"
                          >
                            <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                              <div className="flex flex-wrap items-center gap-2">
                                <span>{row.query}</span>
                                {row.highOpp && (
                                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                    High Opportunity
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-mono font-semibold text-slate-700 dark:text-slate-300">
                              {row.volume}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`rounded-md px-2 py-0.5 text-[10.5px] font-bold ${
                                  row.intent === "Commercial"
                                    ? "bg-[#5271FF]/12 text-[#4A6CF7] dark:text-[#93B4FF]"
                                    : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                                }`}
                              >
                                {row.intent}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">
                              <span className="inline-flex items-center gap-1.5">
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    row.kd <= 20 ? "bg-emerald-500" : "bg-[#5271FF]"
                                  }`}
                                />
                                {row.kd}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  if (!queued) {
                                    setQueuedKeywords((prev) => [...prev, row.query]);
                                  } else {
                                    setActiveTab("editor");
                                  }
                                }}
                                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                                  queued
                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : "bg-[#5271FF] text-white hover:bg-[#4361EE]"
                                }`}
                              >
                                {queued ? "Open Draft →" : "Write →"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ==============================================================
                TAB 6: DEDICATED ARTICLE AI (SPLIT CANVAS + SHIMMER APPLY)
               ============================================================== */}
            {activeTab === "article-ai" && (
              <div className="grid h-full grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 md:grid-cols-[1fr_360px] md:divide-x md:divide-y-0">
                {/* Left: Live Article Canvas with Shimmer Replacement */}
                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Live Article Draft
                    </span>
                    {aiPhase === "applied" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={12} />
                        {currentScenario.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                    How to Build a Complete Topical Map Using AI
                  </h3>

                  {/* Target Section with Brand Blue Shimmer Sweep */}
                  <div
                    className={`relative mt-3 overflow-hidden rounded-xl border p-4 transition-all duration-500 ${
                      aiPhase === "applied"
                        ? "border-[#5271FF]/50 bg-[#5271FF]/[0.07] dark:bg-[#5271FF]/[0.12]"
                        : "border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/50"
                    }`}
                  >
                    {shimmerActive && (
                      <div
                        className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-[#5271FF]/25 to-transparent"
                        aria-hidden="true"
                      />
                    )}
                    <p className="relative text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                      {aiPhase === "applied"
                        ? currentScenario.afterText
                        : currentScenario.beforeText}
                    </p>
                  </div>

                  <div className="mt-5 space-y-2.5 opacity-80">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Topical Authority and Semantic Search: Why Structure Beats Keywords
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Every cluster node requires a distinct intent profile so pages reinforce each other instead of competing in rankings. Combine primary entity hubs with concise internal anchor text before writing a single paragraph.
                    </p>
                  </div>
                </div>

                {/* Right: Spotlighted Article AI Copilot Panel */}
                <div className="flex flex-col bg-slate-50/70 p-5 ring-1 ring-inset ring-[#5271FF]/25 dark:bg-[#0D1526]">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5271FF] text-white">
                        <Sparkles size={14} />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          Article AI
                        </p>
                        <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                          Context-aware section editor
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#5271FF]/12 px-2 py-0.5 text-[10px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                      Active
                    </span>
                  </div>

                  {/* Quick Prompt Chips */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ARTICLE_AI_SCENARIOS.map((sc, idx) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => triggerAiScenario(idx)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          aiScenarioIdx === idx
                            ? "bg-[#5271FF] text-white"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-[#5271FF]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        }`}
                      >
                        {sc.prompt}
                      </button>
                    ))}
                  </div>

                  {/* Chat Flow */}
                  <div className="mt-4 flex-1 space-y-3">
                    {/* User Bubble */}
                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#5271FF] px-3.5 py-2 text-xs font-semibold text-white">
                      {currentScenario.prompt}
                    </div>

                    {/* AI Thinking or Revision Card */}
                    {aiPhase === "thinking" ? (
                      <div className="rounded-2xl border border-[#5271FF]/30 bg-white p-3.5 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        <span className="inline-flex items-center gap-2 font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                          <span className="h-2 w-2 animate-ping rounded-full bg-[#5271FF]" />
                          {currentScenario.thinkingLabel}
                        </span>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          Entire Revision Proposed
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                          {currentScenario.summary}
                        </p>
                        <button
                          type="button"
                          onClick={applyAiRevision}
                          disabled={aiPhase === "applied"}
                          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5271FF] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#4361EE] disabled:bg-emerald-600"
                        >
                          {aiPhase === "applied" ? (
                            <>
                              <Check size={13} /> Applied to Draft
                            </>
                          ) : (
                            <>
                              <Wand2 size={13} /> Apply Revision to Draft
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Prompt Input */}
                  <form onSubmit={handleCustomAiSubmit} className="mt-4 flex gap-2">
                    <input
                      type="text"
                      value={customAiPrompt}
                      onChange={(e) => setCustomAiPrompt(e.target.value)}
                      placeholder="Ask Article AI to rewrite a section..."
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <button
                      type="submit"
                      aria-label="Send prompt to Article AI"
                      className="inline-flex items-center justify-center rounded-xl bg-[#5271FF] px-3 text-white hover:bg-[#4361EE]"
                    >
                      <Send size={13} />
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* ==============================================================
                TAB 7: DEDICATED SOCIAL STUDIO
               ============================================================== */}
            {activeTab === "social" && (
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Social &amp; Email Repurposing Studio
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Turn your finished article into platform-native threads, carousels, scripts, and newsletters in one click.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopySocial}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {copiedSocial ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                    {copiedSocial ? "Copied!" : "Copy Pack"}
                  </button>
                </div>

                {/* Channel Pills */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {SOCIAL_PACKS.map((pack) => {
                    const active = pack.id === activeSocialId;
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => setActiveSocialId(pack.id)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                          active
                            ? "bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                            : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                        }`}
                      >
                        {pack.name}
                      </button>
                    );
                  })}
                </div>

                {/* Active Channel Preview Card */}
                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_280px]">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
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
                    <p className="mt-4 border-t border-slate-200 pt-3 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      {currentSocial.meta}
                    </p>
                  </div>

                  {/* Branded Social Visual Card */}
                  <div className="flex flex-col justify-between rounded-2xl border border-[#5271FF]/35 bg-gradient-to-br from-[#1E3FE0] via-[#2B52F5] to-[#111D4A] p-5 text-white shadow-lg">
                    <div>
                      <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-100">
                        {currentSocial.name} Visual Card
                      </span>
                      <p className="mt-4 text-base font-extrabold leading-snug">
                        {currentSocial.headline}
                      </p>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-3 text-[10.5px] font-semibold text-blue-100/90">
                      <span className="inline-flex items-center gap-1.5">
                        <Globe size={12} /> yourbrand.com
                      </span>
                      <span className="inline-flex items-center gap-1">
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
