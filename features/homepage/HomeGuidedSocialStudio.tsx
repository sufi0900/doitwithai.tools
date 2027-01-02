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

type WorkbenchTab = "playbook" | "ideas" | "ship";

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
  ideas: Array<{ source: string; title: string; format: string }>;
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
        format: "6-Slide Carousel",
      },
      {
        source: "Brand DNA",
        title: "We audited 1,129 domains for AI search readiness—here are the 3 real gaps",
        format: "Benchmark Teardown",
      },
      {
        source: "Grit Miner",
        title: "Stop blasting 1-click social copies: how native proof lifted saves 3.1×",
        format: "Operator Post",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Direct OAuth (Personal & Company)" },
      { label: "Media Gate", value: "Vector PDF Carousel attached" },
      { label: "Authority Proof", value: "94 / 100 · Logged to Effort Ledger" },
    ],
  },
  Pinterest: {
    id: "Pinterest",
    label: "Pinterest",
    directOAuth: true,
    previewKind: "pinterest",
    format: "2:3 Evergreen Search Pin",
    mediaGate: "High-Contrast 2:3 Visual",
    effortScore: 93,
    authorHandle: "Board · AI SEO Checklists",
    headline: "2027 Technical SEO Audit Checklist: 7 Signals Google & AI Cite",
    body: "Save this technical SEO checklist before publishing your next pillar guide. Covers XML sitemap hygiene, Core Web Vitals INP targets, JSON-LD @graph validation, and internal anchor mapping.",
    accentCardTitle: "2027 Technical SEO Audit Checklist",
    accentCardMeta: "1000 × 1500 · 4-Way Keyword OCR",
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
        title: "Heavy high-contrast poster art",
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
        format: "2:3 Checklist Pin",
      },
      {
        source: "Brand DNA",
        title: "Keyword Clustering Map: Structure Zero-Cannibalization Topic Hubs",
        format: "2:3 Visual Flow",
      },
      {
        source: "Grit Miner",
        title: "On-Page E-E-A-T Scorecard: What Actually Moves Page-2 URLs",
        format: "2:3 Dark Editorial Pin",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Direct Pinterest OAuth API" },
      { label: "URL Cooldown", value: "Clear · 0 conflicts in last 14 days" },
      { label: "Authority Proof", value: "93 / 100 · Logged to Effort Ledger" },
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
        format: "42s Screen-Proof Short",
      },
      {
        source: "Grit Miner",
        title: "Why Generic AI Drafts Get Filtered Out of Google AI Overviews",
        format: "38s Split Comparison",
      },
      {
        source: "Brand DNA",
        title: "How One Brand Knowledge Vault Eliminates AI Hallucinations",
        format: "45s Live Walkthrough",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Direct YouTube OAuth MP4 Upload" },
      { label: "Production Brief", value: "4-Scene 9:16 Blueprint (.md ready)" },
      { label: "Authority Proof", value: "95 / 100 · Logged to Effort Ledger" },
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
        format: "35s Creator Demo",
      },
      {
        source: "Studio Article",
        title: "3 subtle on-page mistakes quietly cutting your organic CTR",
        format: "40s Checklist Cut",
      },
      {
        source: "Brand DNA",
        title: "How our 22-agent AI team flags ranking drops before we check GSC",
        format: "38s Feed Demo",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Direct TikTok OAuth / Inbox Draft" },
      { label: "Production Brief", value: "4-Cut 9:16 Script + Caption Overlay" },
      { label: "Authority Proof", value: "92 / 100 · Logged to Effort Ledger" },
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
        format: "5-Post Thread",
      },
      {
        source: "Studio Article",
        title: "Stop counting meta description characters—Google truncates by pixels",
        format: "4-Post Teardown",
      },
      {
        source: "Brand DNA",
        title: "The exact 4-step loop that replaced 5 separate SEO tools for us",
        format: "Single Punchy Post",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Copy-Native Workflow" },
      { label: "Format Guard", value: "Every post checked <= 260 chars" },
      { label: "Authority Proof", value: "91 / 100 · Logged to Effort Ledger" },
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
        format: "Authority Note",
      },
      {
        source: "Studio Article",
        title: "What changes when every guide begins with a 60-second voice interview",
        format: "Editorial Dispatch",
      },
      {
        source: "Grit Miner",
        title: "Why we deleted 1-click social blasts from our own product",
        format: "Founder Note",
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: "Copy-Native Substack Workflow" },
      { label: "Voice Integrity", value: "0 cliché triggers · Brand DNA matched" },
      { label: "Authority Proof", value: "94 / 100 · Logged to Effort Ledger" },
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
        format: `${id} Native Post`,
      },
      {
        source: "Studio Article",
        title: `Key field takeaway distilled from your newest pillar guide`,
        format: `${id} Summary`,
      },
      {
        source: "Grit Miner",
        title: `Contrarian myth teardown written strictly in your brand voice`,
        format: `${id} Authority Angle`,
      },
    ],
    shipMeta: [
      { label: "Publishing Method", value: directOAuth ? `Direct ${id} OAuth` : "Copy-Native Playbook" },
      { label: "Playbook Check", value: `2027 ${id} rules verified` },
      { label: "Authority Proof", value: "92 / 100 · Logged to Effort Ledger" },
    ],
  };
}

export default function HomeGuidedSocialStudio() {
  const [selectedId, setSelectedId] = useState<string>("LinkedIn");
  const [tab, setTab] = useState<WorkbenchTab>("playbook");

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
        {/* Clean, Spacious 14+ Official Platform Dock (Large 32px Icons — Zero Cramped Pill Borders) */}
        <div className="border-b border-slate-200/90 bg-[#F8FAFD] px-5 py-5 sm:px-8 dark:border-white/[0.08] dark:bg-[#11192B]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Select any platform to preview its native format &amp; 2027 playbook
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
                  onClick={() => setSelectedId(ch.id)}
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

        {/* Main 2-Column Split: Realistic Native Platform Preview (Left) + Clean Editorial Workbench (Right) */}
        <div className="grid min-h-[470px] grid-cols-1 lg:grid-cols-12">
          {/* LEFT 7 COLUMNS: Realistic Native Platform Preview */}
          <div className="flex flex-col justify-between border-b border-slate-200/85 bg-[#F4F7FC]/70 p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0 dark:border-white/[0.08] dark:bg-[#0A101D]">
            {/* Channel Context Line */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5">
              <div className="flex items-center gap-3">
                <SocialBrandIcon channel={demo.id} size={32} />
                <div>
                  <h3 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {demo.label} Preview
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {demo.format} · {demo.mediaGate}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {demo.directOAuth ? (
                  <PlugZap className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                )}
                <span>{demo.directOAuth ? "Direct OAuth" : "Copy-Native"}</span>
              </span>
            </div>

            {/* NATIVE PREVIEW A: LinkedIn / Instagram Social Feed Frame */}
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
                  <p className="mt-4 text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                    {demo.headline}
                  </p>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {demo.body}
                  </p>
                </div>

                {/* Embedded Editorial Carousel Slide Visual */}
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

            {/* NATIVE PREVIEW B: Pinterest 2:3 Search Pin Frame */}
            {demo.previewKind === "pinterest" && (
              <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200/95 bg-white shadow-[0_12px_32px_-16px_rgba(15,23,42,0.14)] sm:grid-cols-12 dark:border-white/[0.09] dark:bg-[#131B2E] dark:shadow-none">
                <div className="flex flex-col justify-between bg-gradient-to-br from-[#1B2440] via-[#2A1D4A] to-[#6B1D3B] p-6 text-white sm:col-span-5">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-200">
                    {demo.accentCardMeta}
                  </span>
                  <div className="my-6">
                    <p className="text-xl font-black leading-tight tracking-tight">
                      {demo.accentCardTitle}
                    </p>
                    <div className="mt-4 space-y-2 border-t border-white/20 pt-3 text-xs text-white/90">
                      {demo.accentCardPoints.map((pt) => (
                        <p key={pt}>{pt}</p>
                      ))}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-white/75">yourbrand.com</span>
                </div>
                <div className="flex flex-col justify-between p-5 sm:col-span-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {demo.authorHandle}
                      </span>
                      <span className="rounded-full bg-[#E60023] px-3.5 py-1 text-xs font-bold text-white">
                        Save
                      </span>
                    </div>
                    <h4 className="mt-4 text-base font-extrabold leading-snug text-slate-900 dark:text-white">
                      {demo.headline}
                    </h4>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {demo.body}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-3.5 text-xs text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                    <span>4-way keyword alignment</span>
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                      14d URL cooldown
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* NATIVE PREVIEW C: Vertical 9:16 Video Short / TikTok Frame */}
            {demo.previewKind === "video" && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#0E1629] via-[#14203C] to-[#080C17] p-5 text-white shadow-lg sm:col-span-5">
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
                    <p className="mt-2 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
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

            {/* NATIVE PREVIEW D: Authentic X Thread with Continuous Vertical Connector Line */}
            {demo.previewKind === "x" && (
              <div className="rounded-2xl border border-slate-200/95 bg-white p-5 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.14)] dark:border-white/[0.09] dark:bg-[#131B2E] dark:shadow-none">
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
                        <span className="font-mono text-[11px] text-slate-400">
                          {tweet.length}/280
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-200">
                        {tweet}
                      </p>
                      {idx === arr.length - 1 && (
                        <div className="mt-3.5 flex items-center gap-6 text-xs text-slate-400">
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

            {/* NATIVE PREVIEW E: Clean Editorial Note (Substack / Medium / Reddit / Quora / Email) */}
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

          {/* RIGHT 5 COLUMNS: Calm, Uncluttered 3-Stage Studio Workbench (Zero Pill Spam) */}
          <div className="flex flex-col justify-between bg-white p-6 sm:p-8 lg:col-span-5 dark:bg-[#0E1525]">
            <div>
              {/* Clean Underline Stage Tabs */}
              <div
                role="tablist"
                aria-label="Guided Social Studio stages"
                className="flex items-center gap-5 border-b border-slate-200/90 dark:border-white/[0.08]"
              >
                {[
                  { id: "playbook" as const, label: "01 Playbook" },
                  { id: "ideas" as const, label: "02 Ideas" },
                  { id: "ship" as const, label: "03 Proof & Ship" },
                ].map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(item.id)}
                      className={`relative cursor-pointer pb-3 text-xs font-bold transition ${
                        active
                          ? "text-[#4361EE] dark:text-[#93B4FF]"
                          : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      {item.label}
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#5271FF]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tab 01: 2027 Algorithm Playbook */}
              {tab === "playbook" && (
                <div className="mt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <Compass className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                    <span>2027 {demo.label} rules enforced automatically</span>
                  </div>
                  <div className="mt-4 divide-y divide-slate-200/80 dark:divide-white/[0.08]">
                    {demo.playbookRules.map((rule) => (
                      <div key={rule.num} className="flex items-start gap-3.5 py-4 first:pt-1">
                        <span className="font-mono text-xs font-bold text-[#4361EE] dark:text-[#93B4FF]">
                          {rule.num}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {rule.title}
                          </p>
                          <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                            {rule.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 02: Grounded Post Idea Cards */}
              {tab === "ideas" && (
                <div className="mt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <Layers className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
                    <span>Sourced from Brand DNA, Studio Articles &amp; Grit Miner</span>
                  </div>
                  <div className="mt-4 divide-y divide-slate-200/80 dark:divide-white/[0.08]">
                    {demo.ideas.map((idea) => (
                      <div key={idea.title} className="py-4 first:pt-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                            {idea.source}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">{idea.format}</span>
                        </div>
                        <p className="mt-1.5 text-sm font-bold leading-snug text-slate-900 dark:text-white">
                          {idea.title}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 03: Proof Gate & Publishing */}
              {tab === "ship" && (
                <div className="mt-5">
                  <div className="flex items-baseline justify-between border-b border-slate-200/80 pb-4 dark:border-white/[0.08]">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Content Authority &amp; Effort Score
                      </p>
                      <p className="mt-1 text-3xl font-black tracking-tight tabular-nums text-slate-900 dark:text-white">
                        {demo.effortScore}
                        <span className="text-base font-semibold text-slate-400"> / 100</span>
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                      Proof Gate Passed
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
              )}
            </div>

            {/* Clean Bottom CTA */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/85 pt-5 dark:border-white/[0.08]">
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
                Manage 8 OAuth integrations →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
