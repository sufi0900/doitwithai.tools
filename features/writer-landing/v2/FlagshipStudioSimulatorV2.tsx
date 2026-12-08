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
  Heart,
  Italic,
  KeyRound,
  List,
  Loader2,
  type LucideIcon,
  MessageCircle,
  Monitor,
  MousePointer2,
  Plus,
  RefreshCw,
  Repeat2,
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

type BlockKind = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "ul";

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
  lead: string;
  severity: "very-hard" | "hard" | "wordy" | "clean";
  original: string;
  simplified: string;
}

const INITIAL_READABILITY_SENTENCES: ReadabilitySentence[] = [
  {
    id: "r1",
    lead: "Collect",
    severity: "clean",
    original: "page-level data: URL, headline, primary keyword, and a brief outline of the page's core value.",
    simplified: "page-level data: URL, headline, primary keyword, and a brief outline of the page's core value.",
  },
  {
    id: "r2",
    lead: "Generate",
    severity: "very-hard",
    original:
      "the snippet by feeding structured page-level metadata, primary keywords, and competing SERP signals into the generator while simultaneously enforcing pixel-width thresholds and brand-voice constraints.",
    simplified:
      "the snippet by feeding your URL, keyword, and outline into Studio. Keep length between 150–160 characters so Google shows the full message.",
  },
  {
    id: "r3",
    lead: "Validate",
    severity: "very-hard",
    original:
      "quality systematically by benchmarking the draft against top-ranking competitor snippets, eliminating repetitive phrasing, and confirming alignment with your H1 headline before publishing.",
    simplified:
      "quality against top search results. Remove filler words and confirm alignment with your H1 headline.",
  },
  {
    id: "r4",
    lead: "Deploy",
    severity: "hard",
    original:
      "and test: insert the snippet into your CMS, run a Google Search Console preview, and watch click-through rate over the next 30 days.",
    simplified:
      "and test in your CMS. Track click-through rate in Google Search Console over the next 30 days.",
  },
  {
    id: "r5",
    lead: "Refresh",
    severity: "wordy",
    original:
      "underperforming pages in order to achieve significantly better organic visibility by basically reviewing CTR drops on a monthly cadence.",
    simplified:
      "underperforming pages every month to lift organic click-through rate.",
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
    prompt: "Improve the intro hook for AI Overviews",
    thinkingLabel: "Rewriting intro hook for Google & AI Overviews",
    summary: "Sharpened the opening paragraph to connect entity structure directly with AI answer-engine citations.",
    beforeText:
      "Many websites publish isolated blog articles targeting disconnected keywords. Without a structured topical map, search engines struggle to recognize subject depth and authority across your domain.",
    afterText:
      "Publishing isolated keyword posts no longer earns reliable organic visibility. Modern search engines and AI Overviews cite domains that connect every core entity, intent stage, and internal link into one coherent topical architecture.",
    badge: "Intro Hook Updated in Draft",
  },
  {
    id: "aeo",
    prompt: "Tighten lead answer to 40 words",
    thinkingLabel: "Structuring 40-word answer block with entity signals",
    summary: "Condensed the lead answer to 38 words with explicit entity framing so Google AI Overviews extract it cleanly.",
    beforeText:
      "When you optimize content for search, you should think about how both traditional search algorithms and newer AI systems read your headings and paragraphs to decide what to show.",
    afterText:
      "An AI-ready article pairs every H2 with a direct 40-word answer, grounded competitor NLP terms, and valid FAQPage schema—giving Google Search and AI Overviews a clean, citable passage.",
    badge: "AI Overview Answer Block Applied",
  },
  {
    id: "cta",
    prompt: "Add a crisp takeaway summary",
    thinkingLabel: "Drafting scannable key takeaway callout",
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
  handle: string;
  brandBg: string;
  format: string;
  badge: string;
  headline: string;
  body: string;
  slideBullets: string[];
  stats: { likes: string; comments: string; shares: string };
  meta: string;
}

const SOCIAL_PACKS: SocialChannelPack[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    handle: "YourBrand · Growth & SEO",
    brandBg: "#0A66C2",
    format: "6-Slide Carousel + Post",
    badge: "1080×1350",
    headline: "Why 90% of AI blog posts get skipped by Google AI Overviews",
    body: "Most teams prompt a blank chat box and hope it ranks.\n\nHere is the 4-step workflow we use instead:\n1. Pull live SERP gaps + sitemap internal links first\n2. Lead every H2 with a 40-word direct answer\n3. Pair sections with branded inline infographics\n4. Validate pixel width + JSON-LD before publishing\n\nSave this checklist for your next pillar guide.",
    slideBullets: [
      "01 · Ground in live SERP + sitemap URLs",
      "02 · Lead every H2 with a 40-word answer",
      "03 · Ship valid FAQPage JSON-LD + visuals",
    ],
    stats: { likes: "418", comments: "47", shares: "89" },
    meta: "Carousel Slide 1/6 · Brand DNA Active",
  },
  {
    id: "x",
    name: "X (Twitter)",
    handle: "@yourbrand",
    brandBg: "#0F172A",
    format: "5-Post Thread",
    badge: "Thread",
    headline: "1/ Stop counting meta description characters. Google truncates by PIXELS.",
    body: "Desktop cuts off at ~920px. Mobile cuts off at ~680px.\n\nIf your value prop sits past character 115, mobile searchers never see it.\n\nHere's the exact 3-part formula to lift organic CTR without clickbait 🧵👇",
    slideBullets: [
      "Desktop safe limit: 920px (~155 chars)",
      "Mobile safe limit: 680px (~118 chars)",
      "Front-load primary keyword in first 70 chars",
    ],
    stats: { likes: "1.2K", comments: "64", shares: "312" },
    meta: "Tweet 1 of 5 · 238/280 chars",
  },
  {
    id: "instagram",
    name: "Instagram",
    handle: "@yourbrand.hq",
    brandBg: "#E1306C",
    format: "Visual Carousel Pack",
    badge: "4:5 Visual",
    headline: "Meta Description Formula That Doubles Organic Clicks",
    body: "Swipe through the exact 3-line framework:\n• Hook with the concrete outcome\n• Mirror the reader's exact query\n• End with a friction-free proof point\n\n#SEO #ContentMarketing #AISEO #DigitalMarketing",
    slideBullets: [
      "Slide 1 · Hook with the concrete outcome",
      "Slide 2 · Match exact searcher intent",
      "Slide 3 · Test 680px mobile wrap live",
    ],
    stats: { likes: "892", comments: "34", shares: "156" },
    meta: "5 Visual Slides Ready · WCAG Alt Included",
  },
  {
    id: "youtube",
    name: "YouTube",
    handle: "YourBrand Studio",
    brandBg: "#FF0000",
    format: "60s Short Script",
    badge: "Shorts Script",
    headline: "[0:00–0:05 HOOK] Your blog post is ranking #4 — here's why nobody is clicking.",
    body: "[0:05–0:25] Google rewrites 60%+ of lazy meta descriptions because they don't match search intent or overflow 680px on mobile.\n[0:25–0:50] Fix it in 30 seconds: put your target keyword in the first 70 characters and test pixel width before hitting publish.",
    slideBullets: [
      "0:00 · Pattern-interrupt CTR hook",
      "0:12 · Live desktop vs mobile SERP split",
      "0:45 · 30-second pixel-check CTA",
    ],
    stats: { likes: "2.4K", comments: "118", shares: "410" },
    meta: "Est. Duration: 54s · Visual Cue Sheet Ready",
  },
  {
    id: "email",
    name: "Email",
    handle: "Weekly Growth Brief",
    brandBg: "#10B981",
    format: "Newsletter Brief",
    badge: "HTML Ready",
    headline: "Subject: The 150-character fix lifting organic CTR this quarter",
    body: "Hi there,\n\nWe just published a step-by-step teardown on writing meta descriptions that survive Google's mobile truncation and earn AI Overview citations.\n\nInside the guide: live pixel limits, before/after rewrites, and a copyable QA checklist.",
    slideBullets: [
      "Open rate benchmark: 44.2% (+8.1%)",
      "1-click clean HTML + Markdown export",
      "Direct CTA linked to your new pillar guide",
    ],
    stats: { likes: "44% Open", comments: "6.8% CTR", shares: "Ready" },
    meta: "Preview text: 78 chars · Ready to export",
  },
];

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
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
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
  { id: "article-ai", label: "Article AI", icon: Sparkles },
  { id: "social", label: "Social Studio", icon: Share2 },
];

export default function FlagshipStudioSimulatorV2() {
  const [activeTab, setActiveTab] = useState<TabId>("editor");
  const [dotCount, setDotCount] = useState(1);

  // Tab 1: Pure Plain-Paper Rich-Text Editor
  const [blocks, setBlocks] = useState<EditorBlock[]>(INITIAL_BLOCKS);
  const [selectedBlockId, setSelectedBlockId] = useState<string>("b2");

  // Tab 2: Content Score & NLP
  const [nlpTerms, setNlpTerms] = useState<NlpTerm[]>(INITIAL_NLP_TERMS);
  const [benchmarking, setBenchmarking] = useState(false);
  const [benchmarked, setBenchmarked] = useState(false);

  // Tab 3: Meta & SERP
  const [metaTitle, setMetaTitle] = useState(
    "How to Write Perfect Meta Descriptions with AI (2026 Guide)",
  );
  const [metaDesc, setMetaDesc] = useState(
    "Learn how to write pixel-perfect meta descriptions with AI, avoid mobile truncation, and earn Google AI Overview citations with real examples.",
  );
  const [metaSlug, setMetaSlug] = useState("/guides/ai-meta-descriptions-tutorial");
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

  // Tab 6: Motion-Graphic Article AI (typing -> spinner -> proposed -> cursor-click -> flying transfer -> shimmer -> loop)
  const [aiScenarioIdx, setAiScenarioIdx] = useState(0);
  const [aiPhase, setAiPhase] = useState<
    "typing" | "thinking" | "proposed" | "cursor-click" | "flying" | "applied"
  >("typing");
  const [typedPromptLen, setTypedPromptLen] = useState(0);
  const [customAiPrompt, setCustomAiPrompt] = useState("");
  const [shimmerActive, setShimmerActive] = useState(false);
  const shimmerTimerRef = useRef<number | null>(null);

  // Tab 7: Social Studio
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
    const dotTimer = window.setInterval(() => {
      setDotCount((prev) => (prev % 3) + 1);
    }, 340);
    return () => window.clearInterval(dotTimer);
  }, []);

  // Full Motion-Graphic Article AI Sequence
  useEffect(() => {
    if (activeTab !== "article-ai") return;

    if (aiPhase === "typing") {
      const targetLen = currentScenario.prompt.length;
      if (typedPromptLen < targetLen) {
        const t = window.setTimeout(() => {
          setTypedPromptLen((prev) => Math.min(targetLen, prev + 2));
        }, 40);
        return () => window.clearTimeout(t);
      }
      const sendTimer = window.setTimeout(() => setAiPhase("thinking"), 420);
      return () => window.clearTimeout(sendTimer);
    }

    if (aiPhase === "thinking") {
      const thinkTimer = window.setTimeout(() => setAiPhase("proposed"), 1550);
      return () => window.clearTimeout(thinkTimer);
    }

    if (aiPhase === "proposed") {
      const cursorTimer = window.setTimeout(() => setAiPhase("cursor-click"), 950);
      return () => window.clearTimeout(cursorTimer);
    }

    if (aiPhase === "cursor-click") {
      const flyTimer = window.setTimeout(() => setAiPhase("flying"), 700);
      return () => window.clearTimeout(flyTimer);
    }

    if (aiPhase === "flying") {
      const applyTimer = window.setTimeout(() => {
        setAiPhase("applied");
        setShimmerActive(true);
        shimmerTimerRef.current = window.setTimeout(() => setShimmerActive(false), 1400);
      }, 720);
      return () => window.clearTimeout(applyTimer);
    }

    const nextTimer = window.setTimeout(() => {
      setAiScenarioIdx((prev) => (prev + 1) % ARTICLE_AI_SCENARIOS.length);
      setTypedPromptLen(0);
      setAiPhase("typing");
    }, 3600);
    return () => window.clearTimeout(nextTimer);
  }, [activeTab, aiPhase, typedPromptLen, aiScenarioIdx, currentScenario.prompt.length]);

  useEffect(() => {
    return () => {
      if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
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
    setAiScenarioIdx(index);
    setTypedPromptLen(0);
    setAiPhase("typing");
    setShimmerActive(false);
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
  const arcCircumference = Math.PI * 66;
  const arcOffset = arcCircumference * (1 - contentScore / 100);
  const dots = ".".repeat(dotCount);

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
        @keyframes diwaFlyToDraft {
          0% { transform: translate(220px, 60px) scale(0.95); opacity: 0.95; }
          65% { transform: translate(-24px, -10px) scale(1.04); opacity: 1; }
          100% { transform: translate(-110px, -18px) scale(0.86); opacity: 0; }
        }
        @keyframes diwaShimmerSweep {
          0% { transform: translateX(-110%); }
          100% { transform: translateX(130%); }
        }
        @keyframes diwaCursorClick {
          0% { transform: translate(28px, 24px) scale(1); opacity: 0; }
          45% { transform: translate(0px, 0px) scale(1); opacity: 1; }
          70% { transform: translate(0px, 0px) scale(0.85); opacity: 1; }
          100% { transform: translate(0px, 0px) scale(1); opacity: 1; }
        }
      `}</style>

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
              <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" />
              Live Interactive Workspace
            </span>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[224px_1fr]">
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
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === "article-ai") {
                      setTypedPromptLen(0);
                      setAiPhase("typing");
                    }
                  }}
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
                TAB 1: SEAMLESS PLAIN-PAPER EDITOR (H1-H6, ZERO SEPARATION BOXES)
               ============================================================== */}
            {activeTab === "editor" && (
              <div className="flex h-full flex-col">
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
                      <option value="h4">Heading 4</option>
                      <option value="h5">Heading 5</option>
                      <option value="h6">Heading 6</option>
                      <option value="ul">Bullet List</option>
                    </select>

                    <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

                    <button
                      type="button"
                      title="Toggle Bold"
                      onClick={() => updateBlock(selectedBlock.id, { bold: !selectedBlock.bold })}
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
                      onClick={() => updateBlock(selectedBlock.id, { italic: !selectedBlock.italic })}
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
                      <Plus size={12} /> Add Paragraph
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
                    <span>{editorWordCount} words · Editable Document</span>
                  </div>
                </div>

                {/* Seamless Plain-Paper Article Sheet */}
                <div className="max-h-[560px] space-y-5 overflow-y-auto px-6 py-6 sm:px-10">
                  <div className="relative overflow-hidden rounded-2xl border border-[#5271FF]/30 bg-gradient-to-br from-[#1D3CE0] via-[#2B52F5] to-[#0F1F5C] p-6 text-center text-white shadow-lg sm:p-8">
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

                  {/* Seamless Document Blocks — Zero Borders or Box Separations */}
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
                              ? Math.max(2, block.text.split("\n").length)
                              : block.kind === "p"
                                ? Math.max(2, Math.ceil(block.text.length / 95))
                                : 1
                          }
                          value={block.text}
                          onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                          className={`block w-full resize-none rounded-md bg-transparent px-1 py-0.5 transition focus:bg-[#5271FF]/[0.04] focus:outline-none dark:focus:bg-[#5271FF]/[0.08] ${kindClasses[block.kind]} ${styleClasses}`}
                        />
                      );
                    })}
                  </div>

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

                  <div className="pt-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Frequently Asked Questions
                    </h3>
                    <div className="mt-2.5 space-y-2.5 text-xs leading-relaxed">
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

            {activeTab === "score" && (
              <div className="grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 md:grid-cols-[1fr_360px] md:divide-x md:divide-y-0">
                <div className="flex flex-col justify-between p-5 sm:p-6">
                  <div>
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
                          <RefreshCw
                            size={13}
                            style={
                              benchmarking
                                ? { animation: "diwaStudioSpin 0.85s linear infinite" }
                                : undefined
                            }
                          />
                          {benchmarking
                            ? `Scanning Top 10 SERP${dots}`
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

                  <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      On-Page &amp; AI Citation Checks
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {[
                        "H1 matches primary search intent",
                        "Every H2 opens with a 40-word lead",
                        "6 verified sitemap internal anchors",
                        "FAQPage + Article JSON-LD valid",
                      ].map((check) => (
                        <div
                          key={check}
                          className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.06] px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200"
                        >
                          <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                          <span>{check}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50/50 p-5 dark:bg-[#0D1526]/80">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                      Content Score
                    </span>
                    <span className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      Target 75+
                    </span>
                  </div>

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

            {activeTab === "meta" && (
              <div className="grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 md:grid-cols-[340px_1fr] md:divide-x md:divide-y-0">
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

                  {serpMode === "mobile" && (
                    <div className="mt-4 flex justify-center">
                      <div className="w-[300px] rounded-[34px] border-[6px] border-slate-800 bg-white p-3.5 shadow-xl dark:border-slate-700 dark:bg-[#0F172A]">
                        <div className="flex items-center justify-between px-2 pb-2 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          <span>9:41</span>
                          <span className="h-3.5 w-16 rounded-full bg-slate-800 dark:bg-slate-950" />
                          <span>5G · 100%</span>
                        </div>

                        <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                          <span className="font-bold text-[#4285F4]">G</span>{" "}
                          ai meta descriptions guide
                        </div>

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
                TAB 4: SEAMLESS PLAIN-PAPER READABILITY (NO SEPARATE BOXES)
               ============================================================== */}
            {activeTab === "readability" && (
              <div className="grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 md:grid-cols-[1fr_340px] md:divide-x md:divide-y-0">
                {/* Left: Natural Continuous Article Sheet with Inline Color Underlines */}
                <div className="max-h-[555px] overflow-y-auto px-6 py-6 sm:px-9">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      Conclusion &amp; Key Takeaways
                    </h3>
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

                  <h4 className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-100">
                    Summary of the AI Meta Description Workflow
                  </h4>
                  <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                    The final step is to embed the AI-crafted snippet into your CMS and monitor
                    performance. The workflow folds into five core actions:
                  </p>

                  <ul className="mt-4 space-y-3 pl-5 list-disc text-sm leading-7 text-slate-800 dark:text-slate-200">
                    {sentences.map((item) => {
                      const dimmed =
                        activeFilter !== "all" && item.severity !== activeFilter;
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
                TAB 6: MOTION-GRAPHIC ARTICLE AI (CURSOR + FLYING PASTE + SHIMMER)
               ============================================================== */}
            {activeTab === "article-ai" && (
              <div className="relative grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-800 md:grid-cols-[1fr_360px] md:divide-x md:divide-y-0">
                {/* Flying Revision Card Gliding From Right Panel Onto Left Intro */}
                {aiPhase === "flying" && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-28 z-40 hidden w-64 rounded-xl border border-[#5271FF] bg-[#5271FF] px-3.5 py-2.5 text-[11px] font-bold text-white shadow-2xl shadow-[#5271FF]/50 md:block"
                    style={{ animation: "diwaFlyToDraft 0.72s cubic-bezier(0.22, 1, 0.36, 1) forwards" }}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Wand2 size={13} /> Applying revision to intro...
                    </span>
                  </div>
                )}

                {/* Left: Full Dense Article Canvas */}
                <div className="space-y-4 p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Live Article Draft · 2,394 words
                    </span>
                    {aiPhase === "applied" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={12} />
                        {currentScenario.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                    How to Build a Complete Topical Map Using AI: Step-by-Step Architecture Guide
                  </h3>

                  {/* Target Intro Paragraph with Sweeping Shimmer Shine */}
                  <div
                    className={`relative overflow-hidden rounded-xl border p-4 transition-all duration-500 ${
                      aiPhase === "applied"
                        ? "border-emerald-500/50 bg-emerald-500/[0.08] shadow-sm shadow-emerald-500/10 dark:bg-emerald-500/[0.12]"
                        : "border-[#5271FF]/35 bg-[#5271FF]/[0.04] dark:bg-[#5271FF]/[0.08]"
                    }`}
                  >
                    {shimmerActive && (
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#5271FF]/40 to-transparent"
                        style={{ animation: "diwaShimmerSweep 1.1s ease-in-out" }}
                        aria-hidden="true"
                      />
                    )}
                    <p className="relative text-xs leading-relaxed text-slate-800 dark:text-slate-100 sm:text-sm">
                      {aiPhase === "applied"
                        ? currentScenario.afterText
                        : currentScenario.beforeText}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Topical Authority and Semantic Search: Why Structure Beats Keywords
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      Every cluster node requires a distinct intent profile so pages reinforce each
                      other instead of competing in rankings. Combine primary entity hubs with
                      concise internal anchor text before drafting a single paragraph.
                    </p>
                    <ul className="space-y-1.5 pl-4 text-xs text-slate-700 list-disc dark:text-slate-300">
                      <li>
                        <strong>Map parent, child &amp; sibling topics</strong> chronologically across the buyer journey.
                      </li>
                      <li>
                        <strong>Lead each H2 with a 40-word answer block</strong> tailored for Google AI Overviews and LLMs.
                      </li>
                      <li>
                        <strong>Cross-link verified guides &amp; tools</strong> without repeating generic anchor text.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/[0.05] p-3.5 dark:bg-[#5271FF]/10">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#4A6CF7] dark:text-[#93B4FF]">
                      Key Takeaway · Entity Integrity
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      Targeted AI revisions edit the exact section in context while preserving every
                      verified statistic, citation, and internal link across your draft.
                    </p>
                  </div>
                </div>

                {/* Right: Animated Spotlighted Article AI Panel */}
                <div className="flex flex-col justify-between bg-slate-50/70 p-5 ring-1 ring-inset ring-[#5271FF]/25 dark:bg-[#0D1526]">
                  <div>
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
                            Live context-aware section editor
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF]/12 px-2 py-0.5 text-[10px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                        Live Demo
                      </span>
                    </div>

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

                    {/* Conversation Stream */}
                    <div className="mt-4 space-y-3">
                      {aiPhase === "typing" ? (
                        <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-sm border border-[#5271FF]/40 bg-[#5271FF]/10 px-3.5 py-2 text-xs font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                          {currentScenario.prompt.slice(0, typedPromptLen)}
                          <span className="ml-0.5 inline-block h-3.5 w-1 bg-[#5271FF] align-middle" />
                        </div>
                      ) : (
                        <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-sm bg-[#5271FF] px-3.5 py-2 text-xs font-semibold text-white shadow-sm">
                          {currentScenario.prompt}
                        </div>
                      )}

                      {aiPhase === "thinking" && (
                        <div className="rounded-2xl border border-[#5271FF]/35 bg-white p-3.5 text-xs text-slate-700 shadow-xs dark:bg-slate-900 dark:text-slate-200">
                          <span className="inline-flex items-center gap-2 font-semibold text-[#4A6CF7] dark:text-[#93B4FF]">
                            <Loader2
                              size={14}
                              className="shrink-0 text-[#5271FF]"
                              style={{ animation: "diwaStudioSpin 0.85s linear infinite" }}
                            />
                            <span>
                              {currentScenario.thinkingLabel}
                              {dots}
                            </span>
                          </span>
                        </div>
                      )}

                      {(aiPhase === "proposed" ||
                        aiPhase === "cursor-click" ||
                        aiPhase === "flying" ||
                        aiPhase === "applied") && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                            Entire Revision Proposed
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                            {currentScenario.summary}
                          </p>

                          <div className="relative mt-3">
                            <button
                              type="button"
                              onClick={() => setAiPhase("flying")}
                              disabled={aiPhase === "applied"}
                              className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white transition ${
                                aiPhase === "applied"
                                  ? "bg-emerald-600"
                                  : aiPhase === "cursor-click"
                                    ? "scale-[0.97] bg-[#3B5BE8] ring-4 ring-[#5271FF]/35"
                                    : "bg-[#5271FF] hover:bg-[#4361EE]"
                              }`}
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

                            {aiPhase === "cursor-click" && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute -bottom-3 right-8 z-30 text-slate-900 drop-shadow-md dark:text-white"
                                style={{ animation: "diwaCursorClick 0.65s ease-out forwards" }}
                              >
                                <MousePointer2 size={20} className="fill-white text-slate-900" />
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <form onSubmit={handleCustomAiSubmit} className="mt-5 flex gap-2">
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

                <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr]">
                  <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/60">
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
