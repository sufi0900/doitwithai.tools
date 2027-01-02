"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Clapperboard,
  Compass,
  Copy,
  Heart,
  Layers,
  MessageCircle,
  Play,
  PlugZap,
  Repeat2,
  Send,
  ThumbsUp,
} from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
import { TeammateAvatar } from "@/features/studio/ui/TeammateAvatar";

type StudioStageId = 0 | 1 | 2;

interface PlatformDemo {
  id: string;
  label: string;
  directOAuth: boolean;
  previewKind: "linkedin" | "pinterest" | "video" | "x" | "editorial";
  format: string;
  mediaGate: string;
  effortScore: number;
  authorHandle: string;
  headline: string;
  body: string;
  accentCardTitle: string;
  accentCardMeta: string;
  accentCardPoints: [string, string, string];
  playbookRules: Array<{ num: string; title: string; detail: string }>;
  ideas: Array<{ source: string; title: string; angle: string; format: string }>;
  shipMeta: Array<{ label: string; value: string }>;
}

const PLATFORM_DOCK: Array<{ id: string; label: string; directOAuth: boolean }> = [
  { id: "LinkedIn", label: "LinkedIn", directOAuth: true },
  { id: "Pinterest", label: "Pinterest", directOAuth: true },
  { id: "YouTube", label: "YouTube", directOAuth: true },
  { id: "TikTok", label: "TikTok", directOAuth: true },
  { id: "Instagram", label: "Instagram", directOAuth: true },
  { id: "Substack", label: "Substack", directOAuth: false },
  { id: "X", label: "X", directOAuth: false },
  { id: "Threads", label: "Threads", directOAuth: true },
  { id: "Facebook", label: "Facebook", directOAuth: true },
  { id: "Bluesky", label: "Bluesky", directOAuth: true },
  { id: "Medium", label: "Medium", directOAuth: false },
  { id: "Reddit", label: "Reddit", directOAuth: false },
  { id: "Quora", label: "Quora", directOAuth: false },
  { id: "Email", label: "Email", directOAuth: false },
];

const PLATFORM_DEMOS: Record<string, PlatformDemo> = {
  LinkedIn: {
    id: "LinkedIn",
    label: "LinkedIn",
    directOAuth: true,
    previewKind: "linkedin",
    format: "6-Slide Authority Carousel",
    mediaGate: "Visual PDF Required",
    effortScore: 94,
    authorHandle: "Founder & SEO Lead · 1st",
    headline:
      "We retired 1-click AI social blasts and switched to a 3-stage editorial workflow. Saves jumped 3.1×.",
    body: "Most B2B teams dump an article link onto LinkedIn and wonder why reach stalls at 180 impressions. Ground Slide 1 in a concrete benchmark, place real proof on Slide 3, and keep the external URL in the first comment.",
    accentCardTitle: "Why 90% of AI SEO Drafts Stall on Page 2",
    accentCardMeta: "Slide 01 / 06 · Dwell-Time Layout",
    accentCardPoints: [
      "01 · Sync live XML sitemap before drafting",
      "02 · Lead every H2 with a 40-word answer",
      "03 · Verify every number against your Vault",
    ],
    playbookRules: [
      {
        num: "01",
        title: "210-character mobile hook fold",
        detail: "Opens with concrete practitioner contrast before the 'See more' cut.",
      },
      {
        num: "02",
        title: "Zero external-link decay",
        detail: "Keeps external URLs out of the main post body so native dwell time compounds.",
      },
      {
        num: "03",
        title: "Slide 3 proof anchor",
        detail: "Pulls a real verified metric from your Brand Knowledge Vault or GSC snapshot.",
      },
    ],
    ideas: [
      {
        source: "Studio Article",
        title: "Why 90% of AI SEO drafts stall on Page 2 (and our 4-step sitemap fix)",
        angle: "6-slide teardown backed by live Search Console impression deltas.",
        format: "6-Slide Carousel",
      },
      {
        source: "Brand DNA",
        title: "We audited 1,129 domains for AI search readiness—here are the 3 real gaps",
        angle: "Original benchmark visual + executive takeaway for B2B leaders.",
        format: "Benchmark Teardown",
      },
      {
        source: "Grit Miner",
        title: "Stop blasting 1-click social copies: how native proof lifted saves 3.1×",
        angle: "Contrarian operator post grounded in real workflow metrics.",
        format: "Operator Post",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Direct OAuth (Personal & Company)" },
      { label: "Media Gate", value: "Vector PDF Carousel attached" },
      { label: "60s Proof Gate", value: "3/3 verified against Brand Vault" },
      { label: "Authority Score", value: "94 / 100 · Logged to Effort Ledger" },
    ],
  },
  Pinterest: {
    id: "Pinterest",
    label: "Pinterest",
    directOAuth: true,
    previewKind: "pinterest",
    format: "2:3 Vertical Search Pin",
    mediaGate: "High-Contrast 2:3 Visual",
    effortScore: 93,
    authorHandle: "Board · AI SEO Checklists",
    headline: "2027 Technical SEO Audit Checklist: 7 Signals Google & AI Cite",
    body: "Save this technical SEO checklist before publishing your next pillar guide. Covers XML sitemap hygiene, Core Web Vitals INP targets, JSON-LD @graph validation, and internal anchor mapping.",
    accentCardTitle: "2027 Technical SEO Audit Checklist",
    accentCardMeta: "1000 × 1500 · 2:3 Vertical OCR",
    accentCardPoints: [
      "XML Sitemap & Canonical Hygiene",
      "Core Web Vitals INP Under 100ms",
      "JSON-LD @graph & AI Bot Access",
    ],
    playbookRules: [
      {
        num: "01",
        title: "4-way keyword alignment",
        detail: "Exact primary search query aligned across OCR poster, Pin title, description, and board.",
      },
      {
        num: "02",
        title: "Heavy vertical 2:3 visual contrast",
        detail: "Avoids pale washed-out SaaS screenshots that disappear in Pinterest's white feed.",
      },
      {
        num: "03",
        title: "7–14 day URL cooldown",
        detail: "Enforces destination URL spacing so boards stay healthy and evergreen.",
      },
    ],
    ideas: [
      {
        source: "Studio Article",
        title: "2027 Technical SEO Audit Checklist (7 Signals Google & AI Cite)",
        angle: "Vertical 2:3 checklist poster mapped to your primary SEO board.",
        format: "2:3 Checklist Pin",
      },
      {
        source: "Brand DNA",
        title: "Keyword Clustering Map: Structure Zero-Cannibalization Topic Hubs",
        angle: "Clean vertical visual flow diagram built for evergreen saves.",
        format: "2:3 Visual Flow",
      },
      {
        source: "Grit Miner",
        title: "On-Page E-E-A-T Scorecard: What Actually Moves Page-2 URLs",
        angle: "Dark-ink editorial vertical Pin with bold 6-word OCR headline.",
        format: "2:3 Editorial Pin",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Direct Pinterest OAuth API" },
      { label: "Visual Spec", value: "1000 × 1500 Vertical 2:3 Ready" },
      { label: "URL Cooldown", value: "Clear · 0 conflicts in last 14 days" },
      { label: "Authority Score", value: "93 / 100 · Logged to Effort Ledger" },
    ],
  },
  YouTube: {
    id: "YouTube",
    label: "YouTube Shorts",
    directOAuth: true,
    previewKind: "video",
    format: "9:16 Vertical Short (42s)",
    mediaGate: "MP4 Video Required",
    effortScore: 95,
    authorHandle: "@yourbrand · Shorts",
    headline: "The 3-Minute Search Console Fix Most SEO Teams Skip",
    body: "Stop publishing random net-new posts while 12 pages sit at Positions #7 to #14. Here is the exact 3-step internal link + AEO opening upgrade that pushes striking-distance pages onto Page 1.",
    accentCardTitle: "Before you publish another post, check these 3 Page-2 URLs.",
    accentCardMeta: "00:03 / 00:42 · Scene 01 Hook",
    accentCardPoints: [
      "0:00–0:03 · Cold visual hook (no intro)",
      "0:03–0:18 · Live GSC +1,420 imp proof",
      "0:34–0:42 · Pinned checklist CTA loop",
    ],
    playbookRules: [
      {
        num: "01",
        title: "0–3 second pattern interrupt",
        detail: "Opens directly on the problem and live screen proof—zero slow logo intros.",
      },
      {
        num: "02",
        title: "Scene-by-scene visual pacing",
        detail: "Generates a ready-to-shoot blueprint for Veo, Runway, CapCut, or camera.",
      },
      {
        num: "03",
        title: "Direct vertical MP4 upload",
        detail: "Enforces video upload gate before shipping straight to YouTube Shorts via OAuth.",
      },
    ],
    ideas: [
      {
        source: "Studio Article",
        title: "The 3-Minute Striking-Distance Audit That Lifted Clicks 31%",
        angle: "42s screen-proof Short with rapid before/after Search Console curve.",
        format: "42s Screen-Proof Short",
      },
      {
        source: "Grit Miner",
        title: "Why Generic AI Drafts Get Filtered Out of Google AI Overviews",
        angle: "Split-screen comparison with 3-second verbal hook.",
        format: "38s Split Comparison",
      },
      {
        source: "Brand DNA",
        title: "How One Brand Knowledge Vault Eliminates AI Hallucinations",
        angle: "Fast live-Studio walkthrough with scene cues and captions.",
        format: "45s Live Walkthrough",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Direct YouTube OAuth MP4 Upload" },
      { label: "Production Brief", value: "4-Scene 9:16 Blueprint (.md ready)" },
      { label: "Retention Check", value: "0–3s hook locked · 4 cuts timed" },
      { label: "Authority Score", value: "95 / 100 · Logged to Effort Ledger" },
    ],
  },
  TikTok: {
    id: "TikTok",
    label: "TikTok",
    directOAuth: true,
    previewKind: "video",
    format: "9:16 Creator Breakdown (38s)",
    mediaGate: "MP4 Video Required",
    effortScore: 92,
    authorHandle: "@yourbrand · 38s",
    headline: "Why SEO traffic stays flat even when you publish every week",
    body: "Publishing isolated blog posts without sitemap links or verified proof is why impressions plateau. Connect your site once, run a 60-second expert pass, and track every daily gain and drop.",
    accentCardTitle: "This 1 metric explains why weekly blog posts stay flat.",
    accentCardMeta: "00:02 / 00:38 · Cold Open Caption",
    accentCardPoints: [
      "0:00–0:02 · Bold on-screen caption hook",
      "0:03–0:22 · Side-by-side Claim Audit",
      "0:32–0:38 · Saveable checklist outro",
    ],
    playbookRules: [
      {
        num: "01",
        title: "2.5-second caption hook",
        detail: "Lands the core tension visually before sound even turns on.",
      },
      {
        num: "02",
        title: "Natural spoken cadence (~155 WPM)",
        detail: "Strips corporate phrasing so scripts sound human on camera.",
      },
      {
        num: "03",
        title: "Direct publish or Inbox Draft",
        detail: "Ship vertical MP4 directly via TikTok OAuth or queue to creator inbox.",
      },
    ],
    ideas: [
      {
        source: "Grit Miner",
        title: "POV: You stopped pasting brand guidelines into 6 AI chat tabs",
        angle: "Fast tactile comparison of blank prompts vs. connected Brand DNA.",
        format: "35s Creator Demo",
      },
      {
        source: "Studio Article",
        title: "3 subtle on-page mistakes quietly cutting your organic CTR",
        angle: "Visual checklist with quick before/after overlays.",
        format: "40s Checklist Cut",
      },
      {
        source: "Brand DNA",
        title: "How our 22-agent AI team flags ranking drops before we check GSC",
        angle: "Live Team Feed scroll demo + crisp natural voiceover.",
        format: "38s Feed Demo",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Direct TikTok OAuth / Inbox Draft" },
      { label: "Production Brief", value: "4-Cut 9:16 Script + Caption Overlay" },
      { label: "Voice Pacing", value: "Natural 155 WPM · Zero corporate jargon" },
      { label: "Authority Score", value: "92 / 100 · Logged to Effort Ledger" },
    ],
  },
  X: {
    id: "X",
    label: "X",
    directOAuth: false,
    previewKind: "x",
    format: "5-Post Operator Thread",
    mediaGate: "Text + Optional Chart",
    effortScore: 91,
    authorHandle: "@yourbrand",
    headline: "1/ Why 90% of AI social posts die at 40 impressions (and the 3-line hook fix):",
    body: "2/ Generic AI writes summaries nobody wants to reply to. Lead with a concrete contrast, keep each post self-contained under 260 characters, and place your source link only in the final reply.",
    accentCardTitle: "3/ After auditing 168 pages, the top 10% shared one habit: real first-hand numbers in paragraph one.",
    accentCardMeta: "Copy-Native Thread · Zero API Bloat",
    accentCardPoints: [
      "Post 1 · Sharp contrast hook (148/280)",
      "Post 2 · Mechanism & data (214/280)",
      "Post 5 · Soft link in final reply",
    ],
    playbookRules: [
      {
        num: "01",
        title: "Reply-first opening hook",
        detail: "Structured to spark practitioner replies instead of passive scrolling.",
      },
      {
        num: "02",
        title: "Final-reply link placement",
        detail: "Protects thread reach by keeping external links out of Post 1.",
      },
      {
        num: "03",
        title: "Copy-native CA logging",
        detail: "One-click copy logs your verified thread directly to your daily effort ledger.",
      },
    ],
    ideas: [
      {
        source: "Grit Miner",
        title: "Why 90% of AI social posts die at 40 impressions (3-line fix)",
        angle: "Sharp contrast opener built for practitioner bookmarks & replies.",
        format: "5-Post Thread",
      },
      {
        source: "Studio Article",
        title: "Stop counting meta description characters—Google truncates by pixels",
        angle: "Compact 4-post breakdown with desktop 920px vs mobile 680px limits.",
        format: "4-Post Teardown",
      },
      {
        source: "Brand DNA",
        title: "The exact 4-step loop that replaced 5 separate SEO tools for us",
        angle: "Single punchy post anchored in real monthly savings.",
        format: "Single Post",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Copy-Native Workflow" },
      { label: "Format Guard", value: "Every post checked <= 260 chars" },
      { label: "Link Hygiene", value: "External link placed in final reply" },
      { label: "Authority Score", value: "91 / 100 · Logged to Effort Ledger" },
    ],
  },
  Substack: {
    id: "Substack",
    label: "Substack",
    directOAuth: false,
    previewKind: "editorial",
    format: "Restack-Ready Authority Note",
    mediaGate: "Long-Form Editorial Voice",
    effortScore: 94,
    authorHandle: "Founder Dispatch · Substack Notes",
    headline: "A quiet pattern from auditing 200+ search-first websites this quarter:",
    body: "The sites winning Google AI Overviews aren't publishing 5× faster. They're publishing fewer pieces packed with lived benchmarks, clean internal link paths, and zero filler. Consistency paired with real proof compounds slower in week one—and wins decisively by month six.",
    accentCardTitle: "Restack-Ready Human Prose",
    accentCardMeta: "Zero AI Clichés · First-Person Voice",
    accentCardPoints: [
      "Natural first-person observation",
      "Single verified figure from Vault",
      "Zero hard pitch or link spam",
    ],
    playbookRules: [
      {
        num: "01",
        title: "Human practitioner cadence",
        detail: "Strips AI buzzwords and hype adjectives so readers naturally restack.",
      },
      {
        num: "02",
        title: "Single grounded insight",
        detail: "Anchors each Note to one real lesson from your Brand Knowledge Vault.",
      },
      {
        num: "03",
        title: "Copy-native proof tracking",
        detail: "Clean copy flow records daily Substack consistency without brittle API hacks.",
      },
    ],
    ideas: [
      {
        source: "Brand DNA",
        title: "A quiet pattern from auditing 200+ search-first websites this quarter",
        angle: "Reflective practitioner Note written for subscriber restacks.",
        format: "Authority Note",
      },
      {
        source: "Studio Article",
        title: "What changes when every guide begins with a 60-second voice interview",
        angle: "Behind-the-scenes editorial dispatch with a real quoted takeaway.",
        format: "Editorial Dispatch",
      },
      {
        source: "Grit Miner",
        title: "Why we deleted 1-click social blasts from our own product",
        angle: "Candid founder perspective that earns authentic comments.",
        format: "Founder Note",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Copy-Native Substack Workflow" },
      { label: "Voice Integrity", value: "0 cliché triggers · Brand DNA matched" },
      { label: "Proof Source", value: "Brand Knowledge Vault study cited" },
      { label: "Authority Score", value: "94 / 100 · Logged to Effort Ledger" },
    ],
  },
};

function getPlatformDemo(id: string): PlatformDemo {
  if (PLATFORM_DEMOS[id]) return PLATFORM_DEMOS[id];
  const entry = PLATFORM_DOCK.find((p) => p.id === id);
  const directOAuth = entry?.directOAuth ?? false;
  return {
    id,
    label: entry?.label ?? id,
    directOAuth,
    previewKind: id === "Instagram" ? "linkedin" : "editorial",
    format: directOAuth ? `${id} Native Authority Post` : `${id} Editorial Playbook`,
    mediaGate: directOAuth ? "Visual + Proof Check" : "Copy-Native Editorial",
    effortScore: 92,
    authorHandle: `YourBrand · ${id}`,
    headline: `Platform-native ${id} authority post grounded in your connected website proof.`,
    body: `Drafted strictly to 2027 ${id} audience and ranking norms—opening with a verified insight from your Brand Knowledge Vault instead of recycled generic phrasing, then logged straight into your daily Effort Ledger.`,
    accentCardTitle: `2027 ${id} Native Structure`,
    accentCardMeta: directOAuth ? `Direct ${id} OAuth Ready` : `Copy-Native ${id} Flow`,
    accentCardPoints: [
      `Tailored to 2027 ${id} format limits`,
      "Grounded in Brand DNA & live articles",
      "Effort score tracked automatically",
    ],
    playbookRules: [
      {
        num: "01",
        title: `2027 ${id} native structure`,
        detail: `Pre-loads live ${id} hook length, pacing, and formatting conventions automatically.`,
      },
      {
        num: "02",
        title: "Grounded in Brand Knowledge Vault",
        detail: "Cites your real case studies, benchmarks, and product nuances—zero generic filler.",
      },
      {
        num: "03",
        title: directOAuth ? "Direct OAuth publishing" : "Clean copy-native handoff",
        detail: directOAuth
          ? `Connect ${id} once in Integrations to publish straight from the Authority Composer.`
          : `Copy formatted ${id} drafts in one click and record daily proof in Growth Tracker.`,
      },
    ],
    ideas: [
      {
        source: "Brand DNA",
        title: `Practitioner ${id} breakdown anchored in your latest domain benchmark`,
        angle: `Tailored to 2027 ${id} reader habits and zero-fluff formatting.`,
        format: `${id} Native Post`,
      },
      {
        source: "Studio Article",
        title: `Key field takeaway distilled from your newest pillar guide`,
        angle: `Native ${id} opening hook with clean canonical attribution.`,
        format: `${id} Summary`,
      },
      {
        source: "Grit Miner",
        title: `Contrarian myth teardown written strictly in your brand voice`,
        angle: `Built to earn saves, replies, and genuine profile clicks.`,
        format: `${id} Authority Angle`,
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: directOAuth ? `Direct ${id} OAuth` : "Copy-Native Playbook" },
      { label: "Playbook Check", value: `2027 ${id} rules verified` },
      { label: "Brand Voice", value: "Synced with Brand Knowledge Vault" },
      { label: "Authority Score", value: "92 / 100 · Logged to Effort Ledger" },
    ],
  };
}

const STUDIO_STAGES: Array<{ id: StudioStageId; step: string; label: string }> = [
  { id: 0, step: "01", label: "Platform DNA & Audit" },
  { id: 1, step: "02", label: "Post Idea Cards" },
  { id: 2, step: "03", label: "Authority Composer" },
];

export default function HomeGuidedSocialStudio() {
  const [selectedId, setSelectedId] = useState<string>("LinkedIn");
  const [activeStage, setActiveStage] = useState<StudioStageId>(2);
  const [selectedIdeaIdx, setSelectedIdeaIdx] = useState<number>(0);

  const demo = getPlatformDemo(selectedId);

  return (
    <section
      id="guided-social-studio"
      aria-labelledby="guided-social-heading"
      className="relative"
    >
      {/* Calm, Spacious Editorial Header */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#4361EE] dark:text-[#93B4FF]">
          Guided Social &amp; Video Studio · 14+ Platforms
        </p>
        <h2
          id="guided-social-heading"
          className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Platform-native posts crafted step by step —{" "}
          <span className="text-[#5271FF] dark:text-[#8CA3FF]">never generic 1-click blasts</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Every platform gets its own 2027 playbook, grounded post ideas from your website and
          articles, realistic visual or video blueprints, and direct publishing where APIs support
          it.
        </p>
      </div>

      {/* Main Architectural Studio Container */}
      <div className="mt-12 overflow-hidden rounded-[26px] border border-slate-300/85 bg-white shadow-[0_24px_64px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] dark:border-white/[0.09] dark:bg-[#0E1525] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.05)]">
        {/* 1. Spacious 14+ Official Platform Dock (Large 30px Icons) */}
        <div className="border-b border-slate-200/90 bg-[#F8FAFD] px-5 py-5 sm:px-8 dark:border-white/[0.08] dark:bg-[#11192B]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Select any platform to inspect its 2027 playbook, idea cards &amp; native preview
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              8 Direct OAuth · 6 Copy-Native · + More
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 sm:grid-cols-7 lg:grid-cols-[repeat(15,minmax(0,1fr))]">
            {PLATFORM_DOCK.map((ch) => {
              const active = selectedId === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(ch.id);
                    setSelectedIdeaIdx(0);
                  }}
                  className={`group relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl px-1.5 py-2.5 transition-all duration-150 ${
                    active
                      ? "bg-white text-slate-900 shadow-[0_6px_18px_-8px_rgba(15,23,42,0.18)] ring-1 ring-[#5271FF]/60 dark:bg-[#1B2640] dark:text-white dark:ring-[#6E8BFF]/70"
                      : "text-slate-500 hover:bg-white/75 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
                  }`}
                >
                  <SocialBrandIcon channel={ch.id} size={30} />
                  <span className="w-full truncate text-center text-[11px] font-semibold">
                    {ch.label}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-[#5271FF]"
                    />
                  )}
                </button>
              );
            })}
            <div className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300/90 px-1.5 py-2.5 text-slate-500 dark:border-white/15 dark:text-slate-400">
              <span className="grid h-[30px] w-[30px] place-items-center rounded-lg bg-slate-100 font-mono text-xs font-bold text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">
                +
              </span>
              <span className="text-[11px] font-semibold">More</span>
            </div>
          </div>
        </div>

        {/* 2. Restored Authentic Studio Header + 3-Stage Stepper Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/85 bg-white px-5 py-4 sm:px-8 dark:border-white/[0.08] dark:bg-[#0E1525]">
          <div className="flex items-center gap-3.5">
            <SocialBrandIcon channel={demo.id} size={36} />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                  {demo.label} Studio
                </h3>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {demo.format} · {demo.mediaGate}
                </span>
              </div>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                {demo.directOAuth ? (
                  <PlugZap className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                )}
                <span>
                  {demo.directOAuth ? "Direct OAuth Publishing Connected" : "Copy-Native Playbook Mode"}
                </span>
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Guided Social Studio workflow stages"
            className="flex flex-wrap items-center gap-2"
          >
            {STUDIO_STAGES.map((stage) => {
              const active = activeStage === stage.id;
              return (
                <button
                  key={stage.step}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveStage(stage.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                    active
                      ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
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
                  <span>{stage.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Active Stage Workspace Body (Fixed Comfortable Min-Height — Zero Jumps) */}
        <div className="min-h-[450px] bg-[#F8FAFD]/70 p-6 sm:p-8 dark:bg-[#0A101D]">
          {/* STAGE 01: PLATFORM DNA & 2027 ALGORITHM AUDIT */}
          {activeStage === 0 && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 lg:col-span-7 dark:border-white/[0.08] dark:bg-[#11192D]">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Compass className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                  <span>2027 {demo.label} Algorithm Playbook Enforced Automatically</span>
                </div>
                <div className="mt-4 divide-y divide-slate-200/80 dark:divide-white/[0.08]">
                  {demo.playbookRules.map((rule) => (
                    <div key={rule.num} className="flex items-start gap-4 py-4 first:pt-1">
                      <span className="font-mono text-xs font-bold text-[#4361EE] dark:text-[#93B4FF]">
                        {rule.num}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {rule.title}
                        </p>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {rule.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 lg:col-span-5 dark:border-white/[0.08] dark:bg-[#11192D]">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#4361EE] dark:text-[#93B4FF]">
                    Brand DNA &amp; Channel Audit
                  </p>
                  <h4 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                    Calibrated once per website
                  </h4>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                    Studio syncs your domain voice, Knowledge Vault facts, and active offers so
                    every {demo.label} post sounds unmistakably like your brand—never generic AI.
                  </p>

                  <dl className="mt-5 divide-y divide-slate-200/80 border-t border-slate-200/80 text-xs dark:divide-white/[0.08] dark:border-white/[0.08]">
                    {demo.shipMeta.slice(0, 3).map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-3 py-3">
                        <dt className="text-slate-500 dark:text-slate-400">{row.label}</dt>
                        <dd className="text-right font-semibold text-slate-900 dark:text-white">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveStage(1)}
                  className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#415FE8]"
                >
                  <span>Next: Inspect Grounded Post Ideas</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 02: GROUNDED POST IDEA CARDS */}
          {activeStage === 1 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Layers className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                  <span>
                    Grounded {demo.label} ideas pulled from Brand DNA, Studio Articles &amp; Grit
                    Miner — click any card to compose
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {demo.ideas.map((idea, idx) => {
                  const chosen = selectedIdeaIdx === idx;
                  return (
                    <button
                      key={idea.title}
                      type="button"
                      onClick={() => {
                        setSelectedIdeaIdx(idx);
                        setActiveStage(2);
                      }}
                      className={`group flex cursor-pointer flex-col justify-between rounded-2xl border bg-white p-6 text-left transition-all duration-200 hover:-translate-y-0.5 dark:bg-[#11192D] ${
                        chosen
                          ? "border-[#5271FF] ring-1 ring-[#5271FF]/30"
                          : "border-slate-200/90 hover:border-[#5271FF]/60 dark:border-white/[0.08] dark:hover:border-[#6E8BFF]/60"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-[#4361EE] dark:text-[#93B4FF]">
                            {idea.source}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">{idea.format}</span>
                        </div>
                        <h4 className="mt-3.5 text-base font-extrabold leading-snug text-slate-900 dark:text-white">
                          {idea.title}
                        </h4>
                        <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {idea.angle}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-3.5 text-xs font-bold text-[#4361EE] dark:border-white/[0.08] dark:text-[#93B4FF]">
                        <span>Open in Authority Composer</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STAGE 03: AUTHORITY COMPOSER (REALISTIC NATIVE PREVIEW + CLEAN PROOF RAIL) */}
          {activeStage === 2 && (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Left 7 Cols: Authentic Native Platform Preview */}
              <div className="lg:col-span-7">
                {demo.previewKind === "linkedin" && (
                  <div className="overflow-hidden rounded-2xl border border-slate-200/95 bg-white shadow-[0_12px_32px_-16px_rgba(15,23,42,0.14)] dark:border-white/[0.09] dark:bg-[#131B2E] dark:shadow-none">
                    <div className="p-5">
                      <div className="flex items-center gap-3">
                        <TeammateAvatar avatarKey="chief" name="Founder" size="md" />
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            Alex Rivera
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {demo.authorHandle} · 2m
                          </p>
                        </div>
                      </div>
                      <p className="mt-4 text-[15px] font-bold leading-snug text-slate-900 dark:text-white">
                        {demo.headline}
                      </p>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                        {demo.body}
                      </p>
                    </div>

                    <div className="mx-5 mb-4 rounded-xl bg-gradient-to-br from-[#131D38] via-[#1C2C54] to-[#26428A] p-5 text-white">
                      <div className="flex items-center justify-between text-xs font-medium text-blue-200/90">
                        <span>yourbrand.com</span>
                        <span className="font-mono">{demo.accentCardMeta}</span>
                      </div>
                      <p className="mt-3 text-lg font-extrabold leading-snug tracking-tight">
                        {demo.accentCardTitle}
                      </p>
                      <div className="mt-4 space-y-2 border-t border-white/15 pt-3.5 text-xs text-blue-100/95">
                        {demo.accentCardPoints.map((pt) => (
                          <p key={pt} className="font-medium">
                            {pt}
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-200/80 px-5 py-3 text-xs font-medium text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                      <div className="flex items-center gap-5">
                        <span className="inline-flex items-center gap-1.5">
                          <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" /> Like
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Comment
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" /> Repost
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5">
                        <Send className="h-3.5 w-3.5" aria-hidden="true" /> Send
                      </span>
                    </div>
                  </div>
                )}

                {/* TRUE VERTICAL 2:3 PINTEREST PIN CARD */}
                {demo.previewKind === "pinterest" && (
                  <div className="mx-auto max-w-[360px] overflow-hidden rounded-[24px] border border-slate-200/95 bg-white shadow-[0_18px_42px_-18px_rgba(15,23,42,0.2)] dark:border-white/[0.09] dark:bg-[#131B2E] dark:shadow-none">
                    <div className="relative flex aspect-[2/3] flex-col justify-between bg-gradient-to-br from-[#1B2440] via-[#341948] to-[#7A183B] p-6 text-white">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-200">
                          {demo.accentCardMeta}
                        </span>
                        <span className="rounded-full bg-[#E60023] px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                          Save
                        </span>
                      </div>
                      <div className="my-auto py-4">
                        <p className="text-2xl font-black leading-tight tracking-tight">
                          {demo.accentCardTitle}
                        </p>
                        <div className="mt-5 space-y-2.5 border-t border-white/20 pt-4 text-[13px] font-medium text-white/95">
                          {demo.accentCardPoints.map((pt, i) => (
                            <p key={pt}>
                              <span className="mr-2 font-mono text-rose-200">0{i + 1}</span>
                              {pt}
                            </p>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/80">
                        <span>yourbrand.com</span>
                        <span>{demo.authorHandle}</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h4 className="text-sm font-extrabold leading-snug text-slate-900 dark:text-white">
                        {demo.headline}
                      </h4>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {demo.body}
                      </p>
                    </div>
                  </div>
                )}

                {demo.previewKind === "video" && (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                    <div className="relative flex aspect-[9/15] max-h-[420px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#0E1629] via-[#14203C] to-[#080C17] p-5 text-white shadow-lg sm:col-span-5">
                      <div className="flex items-center justify-between text-xs text-white/75">
                        <span className="font-semibold">{demo.authorHandle}</span>
                        <span className="font-mono">{demo.accentCardMeta.split("·")[0]}</span>
                      </div>
                      <div className="my-auto text-center">
                        <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-white/15 backdrop-blur-md">
                          <Play className="h-5 w-5 fill-current text-white" aria-hidden="true" />
                        </span>
                        <p className="text-base font-extrabold leading-snug">
                          &ldquo;{demo.accentCardTitle}&rdquo;
                        </p>
                      </div>
                      <div>
                        <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                          <div className="h-full w-1/3 rounded-full bg-[#5271FF]" />
                        </div>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-white/70">
                          <span>9:16 Vertical MP4</span>
                          <span>Hook Locked</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/95 bg-white p-5 sm:col-span-7 dark:border-white/[0.09] dark:bg-[#131B2E]">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <Clapperboard className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                          <span>Scene Production Blueprint</span>
                        </div>
                        <h4 className="mt-3 text-base font-extrabold leading-snug text-slate-900 dark:text-white">
                          {demo.headline}
                        </h4>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                          {demo.body}
                        </p>
                        <div className="mt-4 divide-y divide-slate-200/80 border-t border-slate-200/80 dark:divide-white/[0.08] dark:border-white/[0.08]">
                          {demo.accentCardPoints.map((pt) => (
                            <p
                              key={pt}
                              className="py-2.5 font-mono text-xs text-slate-700 dark:text-slate-200"
                            >
                              {pt}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {demo.previewKind === "x" && (
                  <div className="rounded-2xl border border-slate-200/95 bg-white p-6 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.14)] dark:border-white/[0.09] dark:bg-[#131B2E] dark:shadow-none">
                    {[demo.headline, demo.body, demo.accentCardTitle].map((tweet, idx, arr) => (
                      <div key={tweet} className="flex gap-3.5">
                        <div className="flex flex-col items-center">
                          <TeammateAvatar avatarKey="chief" name="Alex" size="sm" />
                          {idx < arr.length - 1 && (
                            <div className="my-1.5 w-[2px] flex-1 rounded-full bg-slate-200 dark:bg-slate-700" />
                          )}
                        </div>
                        <div className={idx < arr.length - 1 ? "flex-1 pb-5" : "flex-1"}>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white">
                                Alex Rivera
                              </span>{" "}
                              <span className="text-slate-500 dark:text-slate-400">
                                {demo.authorHandle} · 1m
                              </span>
                            </div>
                            <span className="font-mono text-xs text-slate-400">
                              {tweet.length}/280
                            </span>
                          </div>
                          <p className="mt-1.5 text-[14px] leading-relaxed text-slate-700 dark:text-slate-200">
                            {tweet}
                          </p>
                          {idx === arr.length - 1 && (
                            <div className="mt-4 flex items-center gap-6 text-xs text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> 24
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" /> 89
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Heart className="h-3.5 w-3.5" aria-hidden="true" /> 418
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" /> 142
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {demo.previewKind === "editorial" && (
                  <div className="rounded-2xl border border-slate-200/95 bg-white p-6 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.14)] dark:border-white/[0.09] dark:bg-[#131B2E] dark:shadow-none">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-white/[0.08]">
                      <div className="flex items-center gap-3">
                        <TeammateAvatar avatarKey="quill" name="Editor" size="md" />
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            Alex Rivera
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {demo.authorHandle}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {demo.accentCardMeta}
                      </span>
                    </div>

                    <h4 className="mt-5 text-lg font-extrabold leading-snug tracking-tight text-slate-900 dark:text-white">
                      {demo.headline}
                    </h4>
                    <p className="mt-3 text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
                      {demo.body}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-3.5 text-xs text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                      <div className="flex items-center gap-5">
                        <span className="inline-flex items-center gap-1.5">
                          <Heart className="h-3.5 w-3.5" aria-hidden="true" /> 64
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> 18
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" /> 29 Restacks
                        </span>
                      </div>
                      <span>Human voice verified</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Right 5 Cols: Clean Proof Gate, Score & Publishing Rail */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200/95 bg-white p-6 lg:col-span-5 dark:border-white/[0.09] dark:bg-[#11192D]">
                <div>
                  <div className="flex items-baseline justify-between border-b border-slate-200/80 pb-4 dark:border-white/[0.08]">
                    <div>
                      <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                        Content Authority Score
                      </p>
                      <p className="mt-1 text-3xl font-black tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400">
                        {demo.effortScore}
                        <span className="text-base font-semibold text-slate-400"> / 100</span>
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Ready to Ship
                    </span>
                  </div>

                  <dl className="mt-2 divide-y divide-slate-200/80 dark:divide-white/[0.08]">
                    {demo.shipMeta.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-4 py-3.5 text-xs"
                      >
                        <dt className="text-slate-500 dark:text-slate-400">{row.label}</dt>
                        <dd className="text-right font-semibold text-slate-900 dark:text-white">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5 dark:border-white/[0.08]">
                  <Link
                    href="/studio/social"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#415FE8]"
                  >
                    <span>Open {demo.label} Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/studio/integrations"
                    className="text-xs font-semibold text-slate-600 transition hover:text-[#4361EE] dark:text-slate-400 dark:hover:text-[#93B4FF]"
                  >
                    8 OAuth Integrations →
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
