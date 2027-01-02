"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clapperboard,
  Copy,
  FileCheck2,
  Layers,
  Pause,
  Play,
  PlugZap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";

type StageIndex = 0 | 1 | 2;

interface ChannelSpec {
  id: string;
  label: string;
  directOAuth: boolean;
  mediaGate: "Visual Required" | "Video Required" | "Text + Visual" | "Long-Form Editorial";
  format: string;
  dnaRules: string[];
  ideas: Array<{
    source: "Brand DNA" | "Studio Article" | "Grit Miner";
    title: string;
    angle: string;
    effortTarget: string;
  }>;
  composerHeadline: string;
  composerBody: string;
  blueprintTitle: string;
  blueprintSpecs: string;
  blueprintSteps: Array<{ code: string; label: string; detail: string }>;
  effortScore: number;
  proofChecks: [string, string, string];
}

const ALL_PLATFORM_TILES: Array<{ id: string; label: string; directOAuth: boolean }> = [
  { id: "LinkedIn", label: "LinkedIn", directOAuth: true },
  { id: "Pinterest", label: "Pinterest", directOAuth: true },
  { id: "YouTube", label: "YouTube", directOAuth: true },
  { id: "TikTok", label: "TikTok", directOAuth: true },
  { id: "Instagram", label: "Instagram", directOAuth: true },
  { id: "Threads", label: "Threads", directOAuth: true },
  { id: "Facebook", label: "Facebook", directOAuth: true },
  { id: "Bluesky", label: "Bluesky", directOAuth: true },
  { id: "Substack", label: "Substack", directOAuth: false },
  { id: "Medium", label: "Medium", directOAuth: false },
  { id: "X", label: "X", directOAuth: false },
  { id: "Reddit", label: "Reddit", directOAuth: false },
  { id: "Quora", label: "Quora", directOAuth: false },
  { id: "Email", label: "Email", directOAuth: false },
];

const CHANNEL_SPECS: Record<string, ChannelSpec> = {
  LinkedIn: {
    id: "LinkedIn",
    label: "LinkedIn",
    directOAuth: true,
    mediaGate: "Visual Required",
    format: "6-Slide Authority Carousel",
    dnaRules: [
      "Dwell-time pacing: 1 sharp claim per slide, verified data point on Slide 3, zero link decay in post body.",
      "Hook must fit inside the 210-character mobile fold with concrete operator contrast.",
      "Close with a practitioner discussion question instead of generic engagement bait.",
    ],
    ideas: [
      {
        source: "Studio Article",
        title: "Why 90% of AI SEO drafts stall on Page 2 (and our 4-step sitemap fix)",
        angle: "6-slide teardown with verified Search Console deltas",
        effortTarget: "94/100",
      },
      {
        source: "Brand DNA",
        title: "We audited 1,129 domains for AI search readiness—here are the 3 real gaps",
        angle: "Original benchmark visual + executive takeaway",
        effortTarget: "92/100",
      },
      {
        source: "Grit Miner",
        title: "Stop blasting 1-click social copies: how platform-native proof lifted saves 3.1×",
        angle: "Contrarian operator thread grounded in real workflow metrics",
        effortTarget: "91/100",
      },
    ],
    composerHeadline:
      "We retired 1-click AI social blasts and built a 3-stage authority workflow. Saves jumped 3.1×.",
    composerBody:
      "Most B2B teams treat LinkedIn as an article dump—pasting one link and wondering why impressions die at 180.\n\nInstead, ground Slide 1 in a concrete benchmark, put one real screenshot on Slide 3, and keep the external URL in the first comment.",
    blueprintTitle: "Vector PDF Carousel Blueprint",
    blueprintSpecs: "4:5 Portrait · 6 Slides · Brand Palette Locked",
    blueprintSteps: [
      { code: "S01", label: "Pattern-Interrupt Cover", detail: "High-contrast stat headline (<= 9 words) with subtle grid depth." },
      { code: "S03", label: "Verified Proof Frame", detail: "Embed real Search Console delta from Brand Knowledge Vault." },
      { code: "S06", label: "Zero-Friction Closer", detail: "Saveable checklist recap + natural comment trigger." },
    ],
    effortScore: 94,
    proofChecks: [
      "Real benchmark metric cited",
      "60s Authority Proof Gate 3/3",
      "Visual PDF carousel attached",
    ],
  },
  Pinterest: {
    id: "Pinterest",
    label: "Pinterest",
    directOAuth: true,
    mediaGate: "Visual Required",
    format: "2:3 Evergreen Search Pin",
    dnaRules: [
      "4-Way Keyword Alignment: exact primary query in OCR Poster Headline, Pin Title (<100c), Description (250–450c), and Board name.",
      "Rotate heavy high-contrast Pinterest-native poster archetypes—never washed-out pale UI cards.",
      "Enforce strict 7–14 day destination URL cooldown across boards.",
    ],
    ideas: [
      {
        source: "Studio Article",
        title: "2027 Technical SEO Audit Checklist (7 Signals Google & AI Overviews Cite)",
        angle: "High-contrast 2:3 vertical checklist poster mapped to SEO Board",
        effortTarget: "93/100",
      },
      {
        source: "Brand DNA",
        title: "Keyword Clustering Map: How to Structure Zero-Cannibalization Hubs",
        angle: "Clean visual flow diagram for evergreen search saves",
        effortTarget: "90/100",
      },
      {
        source: "Grit Miner",
        title: "On-Page E-E-A-T Scorecard: What Actually Moves Page-2 URLs",
        angle: "Dark-ink editorial infographic with crisp OCR headline",
        effortTarget: "92/100",
      },
    ],
    composerHeadline: "2027 Technical SEO Audit Checklist: 7 Signals Google & AI Search Cite",
    composerBody:
      "Save this step-by-step technical SEO audit checklist before publishing your next pillar guide. Covers XML sitemap hygiene, Core Web Vitals INP targets, JSON-LD @graph validation, and contextual internal links.",
    blueprintTitle: "Pinterest 2:3 High-Contrast Visual Brief",
    blueprintSpecs: "1000×1500 · 4-Way Keyword OCR · 14d URL Cooldown Safe",
    blueprintSteps: [
      { code: "OCR", label: "Bold Top-Third Headline", detail: "6-word primary keyword in 72pt bold typography over deep indigo canvas." },
      { code: "MID", label: "3 Scannable Proof Steps", detail: "Numbered visual pills legible at mobile feed thumbnail size." },
      { code: "BRD", label: "Board & URL Cooldown", detail: "Matched to 'AI SEO Checklists' board · 0 duplicate URL conflicts." },
    ],
    effortScore: 93,
    proofChecks: [
      "4-way keyword alignment verified",
      "High-contrast 2:3 visual ready",
      "URL cooldown check passed",
    ],
  },
  YouTube: {
    id: "YouTube",
    label: "YouTube Shorts",
    directOAuth: true,
    mediaGate: "Video Required",
    format: "9:16 Vertical Short (42s)",
    dnaRules: [
      "0–3s visual & verbal pattern interrupt—zero slow logo intros or throat-clearing.",
      "Every 6–8 seconds needs a concrete visual cut, metric callout, or live screen proof.",
      "Direct OAuth vertical MP4 upload ready with pinned comment keyword funnel.",
    ],
    ideas: [
      {
        source: "Studio Article",
        title: "The 3-Minute Striking-Distance Audit That Lifted Organic Clicks 31%",
        angle: "42s screen-proof Short with rapid before/after GSC curve",
        effortTarget: "95/100",
      },
      {
        source: "Grit Miner",
        title: "Why Generic AI Prompts Get Filtered Out of Google AI Overviews",
        angle: "Visual side-by-side breakdown with 3-second hook",
        effortTarget: "91/100",
      },
      {
        source: "Brand DNA",
        title: "How One Brand Knowledge Vault Eliminates AI Hallucinations",
        angle: "Fast live-Studio walkthrough with scene cues",
        effortTarget: "92/100",
      },
    ],
    composerHeadline: "The 3-Minute Search Console Fix Most SEO Teams Skip",
    composerBody:
      "Stop writing random net-new posts while 12 pages sit at Positions #7 to #14. Here is the exact 3-step internal link + AEO opening upgrade that pushes striking-distance pages onto Page 1.",
    blueprintTitle: "AI Video Production Blueprint",
    blueprintSpecs: "9:16 Vertical · 42s · 4 Scenes · Veo / Runway / CapCut Ready",
    blueprintSteps: [
      { code: "S01", label: "HOOK (0–3s)", detail: "\"Before you publish another blog post, check these 3 pages sitting on Page 2.\"" },
      { code: "S02", label: "PROOF CUT (3–16s)", detail: "Tight screen zoom on live GSC striking-distance delta (+1,420 impressions)." },
      { code: "S04", label: "LOOP + CTA (36–42s)", detail: "Direct pinned-comment checklist handoff with clean end-frame hold." },
    ],
    effortScore: 95,
    proofChecks: [
      "0–3s retention hook locked",
      "4-scene production blueprint ready",
      "Direct YouTube MP4 upload slot",
    ],
  },
  TikTok: {
    id: "TikTok",
    label: "TikTok",
    directOAuth: true,
    mediaGate: "Video Required",
    format: "9:16 Creator Breakdown (38s)",
    dnaRules: [
      "Open on a tactile real-world pain point in the first 2.5 seconds with on-screen caption hook.",
      "Keep spoken cadence natural and punchy (~155 WPM) with zero corporate jargon.",
      "Video MP4 gate enforced before direct OAuth publish or inbox draft sync.",
    ],
    ideas: [
      {
        source: "Grit Miner",
        title: "POV: You stopped pasting brand guidelines into 6 different AI tabs",
        angle: "Fast tactile comparison of disconnected prompts vs. connected Brand DNA",
        effortTarget: "92/100",
      },
      {
        source: "Studio Article",
        title: "3 subtle on-page mistakes killing your organic CTR in 2027",
        angle: "Visual checklist with quick green/red overlays",
        effortTarget: "90/100",
      },
      {
        source: "Brand DNA",
        title: "How our 22-agent AI team flags traffic drops before we even open GSC",
        angle: "Live Team Feed scroll demo + crisp voiceover",
        effortTarget: "93/100",
      },
    ],
    composerHeadline: "Why your SEO traffic stalls even when you publish every week",
    composerBody:
      "Publishing isolated articles without internal links or first-hand proof is why traffic flatlines. Connect your sitemap once, run a 60-second expert proof pass, and track every daily gain and drop.",
    blueprintTitle: "TikTok 9:16 Scene & Caption Blueprint",
    blueprintSpecs: "9:16 · 38s · 4 Cuts · Direct Inbox Draft or Live MP4",
    blueprintSteps: [
      { code: "S01", label: "COLD OPEN (0–2.5s)", detail: "Bold on-screen caption over live dashboard: \"This 1 metric explains flat SEO.\"" },
      { code: "S02", label: "FAST DEMO (3–22s)", detail: "Show 1 real before/after claim verification & sitemap link insertion." },
      { code: "S04", label: "SAVE PROMPT (32–38s)", detail: "Concise checklist overlay encouraging saves & comments." },
    ],
    effortScore: 92,
    proofChecks: [
      "2.5s cold-open caption ready",
      "Natural creator pacing verified",
      "Direct TikTok OAuth MP4 ready",
    ],
  },
  Substack: {
    id: "Substack",
    label: "Substack",
    directOAuth: false,
    mediaGate: "Long-Form Editorial",
    format: "Authority Note & Restack Hook",
    dnaRules: [
      "Write like a thoughtful human practitioner—first-person specificity beats listicle hype.",
      "Zero link-spam openings: earn the restack with an observation readers want on their own profile.",
      "Copy-native workflow logs effort directly to your Content Authority Ledger without brittle API workarounds.",
    ],
    ideas: [
      {
        source: "Brand DNA",
        title: "A quiet pattern from auditing 200+ search-first sites this quarter",
        angle: "Reflective practitioner Note built for organic restacks",
        effortTarget: "94/100",
      },
      {
        source: "Studio Article",
        title: "What changes when every article starts with a 60-second human voice interview",
        angle: "Behind-the-scenes editorial dispatch with real quote",
        effortTarget: "91/100",
      },
      {
        source: "Grit Miner",
        title: "Why we deleted 1-click social repurposing from our own workflow",
        angle: "Candid founder perspective that sparks subscriber replies",
        effortTarget: "93/100",
      },
    ],
    composerHeadline: "A quiet pattern from auditing 200+ search-first websites this quarter:",
    composerBody:
      "The sites winning Google AI Overviews aren't publishing 5× faster. They're publishing fewer pieces packed with lived benchmarks, clean internal link paths, and zero filler.\n\nConsistency paired with real proof compounds slower in week one—and wins decisively by month six.",
    blueprintTitle: "Copy-Native Editorial & Proof Card",
    blueprintSpecs: "Substack Notes · Restack-Optimized · CA Receipt Logged",
    blueprintSteps: [
      { code: "VOICE", label: "Human First-Person Tone", detail: "Strips AI clichés and keeps sentence rhythm conversational." },
      { code: "PROOF", label: "Single Grounded Anchor", detail: "Pulls 1 verified study figure from Brand Knowledge Vault." },
      { code: "LOG", label: "Effort & CA Ledger Sync", detail: "1-click copy logs your verified draft receipt to Growth Tracker." },
    ],
    effortScore: 94,
    proofChecks: [
      "Zero AI cliché phrasing",
      "First-person proof verified",
      "Copy-native CA ledger ready",
    ],
  },
  Instagram: {
    id: "Instagram",
    label: "Instagram",
    directOAuth: true,
    mediaGate: "Visual Required",
    format: "4:5 Editorial Carousel (7 Slides)",
    dnaRules: [
      "Optimize for Sends-per-Reach and Saves: Slide 1 promises one unmistakable takeaway.",
      "4:5 vertical frame discipline with clean breathing room—never dense paragraph walls.",
      "Direct Instagram Business OAuth publishing with visual gate enforced before scheduling.",
    ],
    ideas: [
      {
        source: "Studio Article",
        title: "5 Signals Google AI Overviews Actually Cite in 2027",
        angle: "Crisp 7-slide visual guide built for bookmarking",
        effortTarget: "93/100",
      },
      {
        source: "Brand DNA",
        title: "Generic AI Chat vs. Connected Brand Studio (Side-by-Side)",
        angle: "High-share comparison cards with clear typography",
        effortTarget: "91/100",
      },
      {
        source: "Grit Miner",
        title: "The 10-Minute Weekly Routine Behind Compounding Organic Reach",
        angle: "Actionable carousel ending on a saveable recap frame",
        effortTarget: "90/100",
      },
    ],
    composerHeadline: "5 signals Google & AI Overviews actually cite (save this before your next publish).",
    composerBody:
      "Most blogs miss citations because the opening paragraph buries the answer. Swipe through the 5 structural habits we check on every draft—and drop 'CHECKLIST' if you want the full rubric.",
    blueprintTitle: "4:5 Carousel Visual Direction",
    blueprintSpecs: "1080×1350 · 7 Frames · Direct Instagram Business OAuth",
    blueprintSteps: [
      { code: "F01", label: "High-Contrast Cover", detail: "Crisp typographic promise with 40% clean negative space." },
      { code: "F02-6", label: "1 Idea Per Frame", detail: "Large readable type + single focal callout metric per slide." },
      { code: "F07", label: "Save & Send Closer", detail: "Summary card engineered for DM shares and saves." },
    ],
    effortScore: 93,
    proofChecks: [
      "4:5 visual frames attached",
      "Sends & saves hook validated",
      "Direct IG Business OAuth linked",
    ],
  },
};

function getSpecForPlatform(id: string): ChannelSpec {
  if (CHANNEL_SPECS[id]) return CHANNEL_SPECS[id];
  const tile = ALL_PLATFORM_TILES.find((t) => t.id === id);
  const directOAuth = tile?.directOAuth ?? false;
  return {
    id,
    label: tile?.label ?? id,
    directOAuth,
    mediaGate: directOAuth ? "Text + Visual" : "Long-Form Editorial",
    format: directOAuth ? `${id} Native Authority Post` : `${id} Copy-Native Playbook`,
    dnaRules: [
      `2027 ${id} algorithm playbook pre-loaded inside Platform DNA (hook discipline, cadence & native structure).`,
      "Grounded strictly in your connected website Brand DNA, Knowledge Vault facts, and live articles.",
      directOAuth
        ? `Direct OAuth publishing connected for ${id} alongside Effort & Content Authority tracking.`
        : `Clean copy-native workflow for ${id}—zero brittle third-party workarounds, full CA Ledger tracking.`,
    ],
    ideas: [
      {
        source: "Brand DNA",
        title: `High-authority ${id} angle built around your verified domain benchmarks`,
        angle: `Tailored to 2027 ${id} reader behavior and zero-fluff formatting`,
        effortTarget: "92/100",
      },
      {
        source: "Studio Article",
        title: `Key practitioner takeaway distilled from your latest pillar guide`,
        angle: `Native ${id} opening hook with clean source attribution`,
        effortTarget: "91/100",
      },
      {
        source: "Grit Miner",
        title: `Contrarian industry myth teardown grounded in your Knowledge Vault`,
        angle: `Built to spark saves, replies, and real organic profile clicks`,
        effortTarget: "93/100",
      },
    ],
    composerHeadline: `Platform-native ${id} authority draft grounded in your real website proof.`,
    composerBody: `Drafted strictly to 2027 ${id} standards—opening with a verified insight from your connected Brand DNA instead of recycled generic phrasing, then scored against the 60-Second Authority Proof Gate before you publish.`,
    blueprintTitle: `${id} Visual & Proof Readiness`,
    blueprintSpecs: directOAuth
      ? `Direct ${id} OAuth · Effort Score Logged`
      : `Copy-Native ${id} · CA Receipt Logged`,
    blueprintSteps: [
      { code: "DNA", label: "Platform Playbook Enforced", detail: `Applies live ${id} length, hook, and link-placement rules automatically.` },
      { code: "GATE", label: "Authority Proof Check", detail: "Verifies concrete claims against your Brand Knowledge Vault." },
      { code: "SHIP", label: directOAuth ? "Direct OAuth Publish" : "Copy & Log Proof", detail: directOAuth ? `Publishes directly to your linked ${id} account.` : `Copies cleanly formatted text and records daily effort in Growth Tracker.` },
    ],
    effortScore: 92,
    proofChecks: [
      `2027 ${id} rules verified`,
      "Brand DNA voice matched",
      directOAuth ? "Direct OAuth ready" : "Copy-native CA logged",
    ],
  };
}

const STAGES: Array<{ id: StageIndex; step: string; label: string; sub: string }> = [
  { id: 0, step: "01", label: "Platform DNA & Audit", sub: "2027 rules baked in" },
  { id: 1, step: "02", label: "Post Idea Cards", sub: "Brand DNA · Article · Grit" },
  { id: 2, step: "03", label: "Authority Composer", sub: "Media gate & OAuth ship" },
];

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function HomeGuidedSocialStudio() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { amount: 0.2 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [selectedPlatform, setSelectedPlatform] = useState<string>("LinkedIn");
  const [activeStage, setActiveStage] = useState<StageIndex>(2);
  const [selectedIdeaIdx, setSelectedIdeaIdx] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const spec = getSpecForPlatform(selectedPlatform);

  // Subtle auto-step across the 3 real Studio stages unless paused, hovered, or reduced-motion
  useEffect(() => {
    if (prefersReducedMotion || isPaused || isHovered || !isInView) return;
    const timer = window.setTimeout(() => {
      setActiveStage((prev) => ((prev + 1) % 3) as StageIndex);
    }, 6200);
    return () => window.clearTimeout(timer);
  }, [activeStage, isHovered, isInView, isPaused, prefersReducedMotion]);

  const handleSelectPlatform = (id: string) => {
    setSelectedPlatform(id);
    setSelectedIdeaIdx(0);
  };

  return (
    <section
      ref={sectionRef}
      id="guided-social-studio"
      aria-labelledby="guided-social-heading"
      className="relative"
    >
      {/* Editorial Section Header */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#4361EE] dark:text-[#93B4FF]">
          Guided Social &amp; Video Studio · 14+ Platforms
        </p>
        <h2
          id="guided-social-heading"
          className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Platform-native posts built step by step —{" "}
          <span className="text-[#5271FF] dark:text-[#7C9AFF]">never generic 1-click blasts</span>
        </h2>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Every channel gets its own 2027 algorithm playbook, grounded post ideas from your Brand
          DNA or articles, media-gated visual/video blueprints, direct OAuth publishing, and effort
          tracking.
        </p>
      </div>

      {/* Main Authentic Studio Shell */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="mt-10 overflow-hidden rounded-[26px] border border-slate-300/90 bg-white shadow-[0_24px_64px_-24px_rgba(15,23,42,0.18),0_2px_8px_rgba(15,23,42,0.05)] dark:border-white/[0.1] dark:bg-[#0D1426] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.05)]"
      >
        {/* Top Bar: 14+ Official Buffer-Style Platform Rail */}
        <div className="border-b border-slate-200/90 bg-[#F7F9FC] px-4 py-4 sm:px-6 dark:border-white/[0.08] dark:bg-[#111829]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                14+ Supported Channels &amp; Integrations
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                8 Direct OAuth + 6 Copy-Native
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? "Resume walkthrough" : "Pause walkthrough"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-white/15 dark:bg-[#161F35] dark:text-slate-200 dark:hover:border-[#6E8BFF]"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>

          {/* Clickable Official Platform Tiles */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {ALL_PLATFORM_TILES.map((ch) => {
              const active = selectedPlatform === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleSelectPlatform(ch.id)}
                  className={`group relative inline-flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all duration-150 ${
                    active
                      ? "border-[#5271FF] bg-white text-slate-900 shadow-[0_6px_18px_-8px_rgba(82,113,255,0.45)] ring-1 ring-[#5271FF]/25 dark:border-[#6E8BFF] dark:bg-[#1A2540] dark:text-white"
                      : "border-slate-200/90 bg-white/85 text-slate-700 hover:-translate-y-[1px] hover:border-slate-300 hover:bg-white dark:border-white/[0.08] dark:bg-[#141C30] dark:text-slate-300 dark:hover:border-white/20 dark:hover:bg-[#19233B]"
                  }`}
                >
                  <SocialBrandIcon channel={ch.id} size={22} />
                  <span>{ch.label}</span>
                  {ch.directOAuth && (
                    <span
                      title="Direct OAuth Publishing Supported"
                      className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                    />
                  )}
                </button>
              );
            })}
            <span className="inline-flex items-center rounded-xl border border-dashed border-slate-300 bg-slate-100/80 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
              + More
            </span>
          </div>
        </div>

        {/* Authentic Studio Header Row (Matches Live SocialStrategistWorkbench) */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/85 bg-white px-5 py-4 sm:px-7 dark:border-white/[0.08] dark:bg-[#0D1426]">
          <div className="flex items-center gap-3.5">
            <SocialBrandIcon channel={spec.id} size={38} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                  {spec.label} Studio
                </h3>
                <span className="rounded-full border border-amber-500/35 bg-amber-500/12 px-2.5 py-0.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                  {spec.mediaGate}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    spec.directOAuth
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-slate-300 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/[0.06] dark:text-slate-300"
                  }`}
                >
                  {spec.directOAuth ? (
                    <>
                      <PlugZap className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Direct OAuth Connected</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy-Native Playbook</span>
                    </>
                  )}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Active format: <strong className="text-slate-800 dark:text-slate-200">{spec.format}</strong> · Effort &amp; CA Ledger armed
              </p>
            </div>
          </div>

          {/* Real 3-Stage Stepper Tabs */}
          <div
            role="tablist"
            aria-label="Guided Social Studio workflow stages"
            className="flex flex-wrap items-center gap-2"
          >
            {STAGES.map((stage) => {
              const active = activeStage === stage.id;
              return (
                <button
                  key={stage.step}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveStage(stage.id)}
                  className={`relative flex cursor-pointer items-center gap-2 overflow-hidden rounded-xl border px-3.5 py-2 text-left transition-all ${
                    active
                      ? "border-[#5271FF] bg-[#5271FF] text-white shadow-md shadow-[#5271FF]/25"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-[#141D33] dark:text-slate-300 dark:hover:border-white/20"
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-extrabold ${
                      active ? "text-blue-100" : "text-[#4361EE] dark:text-[#93B4FF]"
                    }`}
                  >
                    {stage.step}
                  </span>
                  <span className="text-xs font-bold">{stage.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Stage Interactive Body */}
        <div className="min-h-[370px] bg-[#FAFBFD] p-5 sm:p-7 dark:bg-[#0A101E]">
          <AnimatePresence mode="wait" initial={false}>
            {activeStage === 0 && (
              <motion.div
                key={`stage-0-${spec.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 gap-5 lg:grid-cols-12"
              >
                <div className="rounded-2xl border border-slate-200/95 bg-white p-5 shadow-[0_6px_22px_-12px_rgba(15,23,42,0.12)] lg:col-span-7 dark:border-white/[0.08] dark:bg-[#11192D] dark:shadow-none">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
                      2027 {spec.label} Algorithm Playbook Built In
                    </h4>
                    <span className="rounded-full bg-[#5271FF]/12 px-2.5 py-0.5 text-xs font-bold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                      Auto-Enforced
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                    Every idea card and composer draft automatically checks these live {spec.label}{" "}
                    ranking rules—no manual prompt engineering required.
                  </p>
                  <ul className="mt-4 space-y-3">
                    {spec.dnaRules.map((rule) => (
                      <li
                        key={rule}
                        className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-[13px] leading-relaxed text-slate-700 dark:border-white/[0.06] dark:bg-[#0D1527] dark:text-slate-200"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#5271FF] dark:text-[#8CA3FF]"
                          aria-hidden="true"
                        />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/95 bg-white p-5 shadow-[0_6px_22px_-12px_rgba(15,23,42,0.12)] lg:col-span-5 dark:border-white/[0.08] dark:bg-[#11192D] dark:shadow-none">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#4361EE] dark:text-[#93B4FF]">
                      Connected Brand DNA Sync
                    </p>
                    <h4 className="mt-1.5 text-base font-extrabold text-slate-900 dark:text-white">
                      Profile &amp; Channel Audit
                    </h4>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                      Studio learns your brand tone, offers, and Knowledge Vault proof once—then
                      adapts your {spec.label} cadence, hook style, and media format automatically.
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-white/[0.08] dark:bg-[#0D1527]">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Media Requirement
                        </p>
                        <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                          {spec.mediaGate}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-white/[0.08] dark:bg-[#0D1527]">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Publishing Path
                        </p>
                        <p className="mt-1 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                          {spec.directOAuth ? "Direct OAuth" : "Copy-Native"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveStage(1)}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#415FE8]"
                  >
                    <span>Next: View Grounded Post Ideas</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {activeStage === 1 && (
              <motion.div
                key={`stage-1-${spec.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
                      Grounded {spec.label} Post Idea Cards
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Generated from 3 real workspace sources—click any card to load it into the
                      Media-Gated Composer.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[#4361EE] dark:text-[#93B4FF]">
                      Brand DNA
                    </span>
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-700 dark:text-emerald-300">
                      Studio Article
                    </span>
                    <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-violet-700 dark:text-violet-300">
                      Grit Miner
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {spec.ideas.map((idea, idx) => {
                    const chosen = selectedIdeaIdx === idx;
                    return (
                      <button
                        key={idea.title}
                        type="button"
                        onClick={() => {
                          setSelectedIdeaIdx(idx);
                          setActiveStage(2);
                        }}
                        className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                          chosen
                            ? "border-[#5271FF] bg-white shadow-[0_14px_34px_-16px_rgba(82,113,255,0.38)] ring-1 ring-[#5271FF]/25 dark:border-[#6E8BFF] dark:bg-[#131D36]"
                            : "border-slate-200/95 bg-white shadow-[0_6px_18px_-12px_rgba(15,23,42,0.12)] hover:border-[#5271FF]/60 dark:border-white/[0.08] dark:bg-[#11192D] dark:shadow-none dark:hover:border-[#6E8BFF]/60"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-white/[0.08] dark:text-slate-200">
                              {idea.source}
                            </span>
                            <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                              Target {idea.effortTarget}
                            </span>
                          </div>
                          <h5 className="mt-3.5 text-[15px] font-bold leading-snug text-slate-900 dark:text-white">
                            {idea.title}
                          </h5>
                          <p className="mt-2 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                            {idea.angle}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-3.5 text-xs font-bold text-[#4361EE] dark:border-white/[0.08] dark:text-[#93B4FF]">
                          <span>Open in Authority Composer</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {activeStage === 2 && (
              <motion.div
                key={`stage-2-${spec.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                className="grid grid-cols-1 gap-5 lg:grid-cols-12"
              >
                {/* Left 7 cols: Real Composer Post & Proof Gate */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200/95 bg-white p-5 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] lg:col-span-7 dark:border-white/[0.08] dark:bg-[#11192D] dark:shadow-none">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3.5 dark:border-white/[0.08]">
                      <div className="flex items-center gap-2.5">
                        <SocialBrandIcon channel={spec.id} size={24} />
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {spec.label} Authority Composer
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Effort &amp; CA Score {spec.effortScore}/100
                      </span>
                    </div>

                    <div className="mt-4 space-y-3">
                      <p className="text-[15px] font-extrabold leading-snug text-slate-900 sm:text-base dark:text-white">
                        {spec.composerHeadline}
                      </p>
                      <p className="whitespace-pre-line text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                        {spec.composerBody}
                      </p>
                    </div>

                    {/* Authentic 60-Second Authority Proof Gate Panel (Matches Live Studio) */}
                    <div className="mt-5 rounded-xl border border-slate-200/90 bg-slate-50/90 p-3.5 dark:border-white/[0.08] dark:bg-[#0C1324]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                          60-Second Authority Proof Gate
                        </span>
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                          3/3 Verified
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        Grounded with real brand benchmarks, lived trade-offs, and your{" "}
                        <strong className="text-slate-800 dark:text-slate-200">
                          {spec.mediaGate}
                        </strong>{" "}
                        asset check before unlocking{" "}
                        {spec.directOAuth ? "direct OAuth publish" : "copy-native CA receipt"}.
                      </p>
                    </div>
                  </div>

                  {/* Verified Proof Checks Strip */}
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-4 dark:border-white/[0.08]">
                    {spec.proofChecks.map((check) => (
                      <span
                        key={check}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-[#0C1324] dark:text-slate-200"
                      >
                        <FileCheck2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span>{check}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right 5 cols: Visual / Video Production Blueprint & Publish Gate */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200/95 bg-white p-5 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.14)] lg:col-span-5 dark:border-white/[0.08] dark:bg-[#11192D] dark:shadow-none">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#5271FF]/12 text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
                          {spec.mediaGate === "Video Required" ? (
                            <Clapperboard className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Layers className="h-4 w-4" aria-hidden="true" />
                          )}
                        </span>
                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {spec.blueprintTitle}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {spec.blueprintSpecs}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {spec.blueprintSteps.map((step) => (
                        <div
                          key={step.code}
                          className="rounded-xl border border-slate-200/85 bg-slate-50/90 px-3.5 py-2.5 dark:border-white/[0.07] dark:bg-[#0C1324]"
                        >
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-[#5271FF]/15 px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-[#4361EE] dark:text-[#93B4FF]">
                              {step.code}
                            </span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {step.label}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {step.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-white/[0.08]">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                      <Sparkles className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                      Logged to Effort Ledger
                    </span>
                    <Link
                      href="/studio/social"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#415FE8]"
                    >
                      <span>Open Social Studio</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
