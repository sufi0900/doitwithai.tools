"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Code2,
  FileCheck2,
  Globe,
  Image as ImageIcon,
  Layers,
  Link2,
  Mail,
  Pause,
  Play,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";

type BeatIndex = 0 | 1 | 2 | 3;

interface BeatConfig {
  step: string;
  shortLabel: string;
  pillarTitle: string;
  pillarDetail: string;
  durationMs: number;
  icon: React.ComponentType<{ className?: string }>;
}

const BEATS: BeatConfig[] = [
  {
    step: "01",
    shortLabel: "Sync Site & Brand DNA",
    pillarTitle: "Site Memory",
    pillarDetail: "Brand voice, ICP, author entity & 42 sitemap URLs",
    durationMs: 6400,
    icon: Globe,
  },
  {
    step: "02",
    shortLabel: "Find Gaps & Audit SEO",
    pillarTitle: "Search Intelligence",
    pillarDetail: "Live Google SERP gaps, GSC data & technical audits",
    durationMs: 6800,
    icon: Search,
  },
  {
    step: "03",
    shortLabel: "Create Authority Content",
    pillarTitle: "Authority Layer",
    pillarDetail: "First-hand proof, verified citations, visuals & schema",
    durationMs: 7400,
    icon: Sparkles,
  },
  {
    step: "04",
    shortLabel: "Publish & Distribute",
    pillarTitle: "Distribution Engine",
    pillarDetail: "1-click WordPress publish + 10-channel repurposing",
    durationMs: 7200,
    icon: Send,
  },
];

const SYNCED_DNA_ITEMS = [
  {
    title: "Brand Voice & Positioning",
    detail: "Direct, operator-first B2B SaaS engineering tone",
    badge: "Voice Synced",
  },
  {
    title: "42 Indexed Sitemap URLs",
    detail: "Mapped automatically for contextual internal links",
    badge: "42 URLs",
  },
  {
    title: "Author Entity & ICP Graph",
    detail: "Verified author bio, SameAs links & SaaS buyer profile",
    badge: "Verified",
  },
];

const KEYWORD_OPPORTUNITIES = [
  {
    term: "technical seo audit checklist for saas",
    intent: "Commercial",
    vol: "1,900/mo",
    kd: 34,
    selected: true,
  },
  {
    term: "fix faceted navigation crawl waste",
    intent: "Informational",
    vol: "640/mo",
    kd: 24,
    selected: false,
  },
  {
    term: "b2b saas log file analysis guide",
    intent: "Informational",
    vol: "880/mo",
    kd: 29,
    selected: false,
  },
  {
    term: "screaming frog vs sitebulb for saas",
    intent: "Comparison",
    vol: "1,100/mo",
    kd: 36,
    selected: false,
  },
];

const AUDIT_CHECKS = [
  { label: "Live SERP Gap", value: "6 missing subtopics", tone: "blue" },
  { label: "On-Page & Schema", value: "3 quick fixes queued", tone: "amber" },
  { label: "Cannibalization", value: "0 URL conflicts", tone: "emerald" },
] as const;

const DISTRIBUTION_CHANNELS = [
  {
    name: "LinkedIn Carousel",
    detail: "7-slide visual breakdown in your founder voice",
    tag: "Ready",
    icon: Layers,
  },
  {
    name: "X / Twitter Thread",
    detail: "6 punchy operator takeaways with data hook",
    tag: "Ready",
    icon: Share2,
  },
  {
    name: "Newsletter Digest",
    detail: "Scannable email issue with direct CTA link",
    tag: "Ready",
    icon: Mail,
  },
  {
    name: "Short-Form Video Script",
    detail: "45-sec YouTube Short & Reels hook script",
    tag: "Ready",
    icon: Video,
  },
];

function SyncSiteStage({ reduced }: { reduced: boolean }) {
  const [synced, setSynced] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setSynced(true);
      return;
    }
    setSynced(false);
    const t = window.setTimeout(() => setSynced(true), 1200);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Domain Connection Bar */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-[#0D162B]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 text-[#4361EE] dark:text-[#93B4FF]">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Connected Property
              </p>
              <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                https://acmecloud.io
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              synced
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-[#5271FF]/35 bg-[#5271FF]/10 text-[#4361EE] dark:text-[#93B4FF]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                synced ? "bg-emerald-500" : "animate-pulse bg-[#5271FF]"
              }`}
            />
            {synced ? "Brand DNA & GSC Synced" : "Scanning sitemap & voice..."}
          </span>
        </div>
      </div>

      {/* Extracted Brand DNA Cards */}
      <div className="space-y-2.5">
        {SYNCED_DNA_ITEMS.map((item, idx) => (
          <motion.div
            key={item.title}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={synced ? { opacity: 1, y: 0 } : { opacity: 0.35, y: 4 }}
            transition={{ duration: 0.35, delay: reduced ? 0 : idx * 0.14 }}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs dark:border-slate-800 dark:bg-[#0B1224]"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className={`mt-0.5 h-4 w-4 shrink-0 transition-colors ${
                  synced
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-slate-300 dark:text-slate-700"
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="text-[14px] font-bold text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[13px] text-slate-600 dark:text-slate-300">
                  {item.detail}
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-md border border-[#5271FF]/25 bg-[#5271FF]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
              {item.badge}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Studio-Wide Memory Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/10 px-4 py-2.5 text-xs font-semibold text-[#3B5BDB] dark:border-[#5271FF]/30 dark:bg-[#5271FF]/15 dark:text-[#93B4FF]">
        <span>Shared automatically across Writer, SEO Audits, Social &amp; Copilot</span>
        <span className="font-mono text-[11px]">1-Time Setup</span>
      </div>
    </div>
  );
}

function FindGapsAndAuditStage({ reduced }: { reduced: boolean }) {
  const [locked, setLocked] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setLocked(true);
      return;
    }
    setLocked(false);
    const t = window.setTimeout(() => setLocked(true), 1100);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Live Audit Signals Row */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {AUDIT_CHECKS.map((check) => {
          const badgeTone =
            check.tone === "emerald"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : check.tone === "amber"
                ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                : "border-[#5271FF]/30 bg-[#5271FF]/10 text-[#4361EE] dark:text-[#93B4FF]";

          return (
            <div
              key={check.label}
              className="rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#0D162B]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {check.label}
              </p>
              <p className={`mt-1 inline-flex rounded-md border px-2 py-0.5 text-xs font-bold ${badgeTone}`}>
                {check.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Prioritized Keyword & Gap Queue */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B1224]">
        <div className="grid grid-cols-12 border-b border-slate-200 bg-slate-50 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-[#0D162B] dark:text-slate-400">
          <span className="col-span-6">Opportunity (Live SERP + GSC)</span>
          <span className="col-span-3">Intent</span>
          <span className="col-span-3 text-right">Volume · KD</span>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
          {KEYWORD_OPPORTUNITIES.map((kw) => {
            const isHighlighted = kw.selected && locked;
            return (
              <div
                key={kw.term}
                className={`grid grid-cols-12 items-center px-4 py-2.5 text-[13px] transition-colors ${
                  isHighlighted
                    ? "bg-[#5271FF]/10 dark:bg-[#5271FF]/15"
                    : "bg-transparent"
                }`}
              >
                <div className="col-span-6 flex items-center gap-2 pr-2">
                  <span
                    className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                      isHighlighted
                        ? "border-[#5271FF] bg-[#5271FF] text-white"
                        : "border-slate-300 dark:border-slate-700"
                    }`}
                  >
                    {isHighlighted && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                  </span>
                  <span className="truncate font-semibold text-slate-900 dark:text-white">
                    {kw.term}
                  </span>
                </div>
                <div className="col-span-3">
                  <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {kw.intent}
                  </span>
                </div>
                <div className="col-span-3 text-right font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {kw.vol} · <span className="text-emerald-600 dark:text-emerald-400">KD {kw.kd}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Action Context */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-[#0D162B] dark:text-slate-300">
        <span className="inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <BarChart3 className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
          Brief &amp; internal link targets queued straight to Writer
        </span>
        <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
          Zero guesswork
        </span>
      </div>
    </div>
  );
}

function CreateAuthorityContentStage({ reduced }: { reduced: boolean }) {
  const [ready, setReady] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setReady(true);
      return;
    }
    setReady(false);
    const t = window.setTimeout(() => setReady(true), 1000);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <div className="flex h-full flex-col justify-between gap-3.5">
      {/* First-Hand Proof & Grounding Strip */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 dark:border-emerald-500/25 dark:bg-emerald-950/30">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Your First-Hand Proof Injected
          </span>
          <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            E-E-A-T Verified
          </span>
        </div>
        <p className="mt-1.5 text-[13px] font-medium leading-snug text-slate-800 dark:text-slate-200">
          &ldquo;Across 18 SaaS audits, blocking faceted URLs cut wasted Googlebot hits by 41% in
          28 days.&rdquo;
        </p>
      </div>

      {/* Grounded Article + Visual Output Preview */}
      <motion.div
        initial={reduced ? false : { opacity: 0.5, y: 8 }}
        animate={ready ? { opacity: 1, y: 0 } : { opacity: 0.6, y: 4 }}
        transition={{ duration: 0.35 }}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0B1224]"
      >
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start">
          {/* 1200x630 Cover Preview */}
          <div className="relative flex h-24 w-full shrink-0 flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br from-[#1E3A8A] via-[#3B5BDB] to-[#0F766E] p-3 text-white sm:w-36">
            <span className="inline-flex w-fit items-center gap-1 rounded bg-slate-950/40 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
              <ImageIcon className="h-3 w-3" aria-hidden="true" />
              1200×630
            </span>
            <div>
              <p className="text-[11px] font-bold leading-tight">SaaS Technical SEO Audit</p>
              <p className="text-[10px] text-white/80">Discover Cover</p>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-extrabold leading-snug text-slate-900 dark:text-white">
              Technical SEO Audit Checklist for SaaS Teams (2026)
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
              Start with crawl-budget diagnostics on faceted URLs, validate canonical chains, and
              map{" "}
              <span className="font-semibold text-[#4361EE] underline decoration-[#5271FF]/40 underline-offset-2 dark:text-[#93B4FF]">
                log file analysis
              </span>{" "}
              before scaling programmatic landing pages.
            </p>
          </div>
        </div>

        {/* Built-In Authority Layer Chips */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
          {[
            { icon: Link2, label: "4 Sitemap Internal Links" },
            { icon: ShieldCheck, label: "3 Primary Citations" },
            { icon: Code2, label: "Article + FAQ JSON-LD" },
            { icon: FileCheck2, label: "45-Word GEO Answer" },
          ].map((chip) => {
            const Icon = chip.icon;
            return (
              <span
                key={chip.label}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-[#0D162B] dark:text-slate-200"
              >
                <Icon className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
                {chip.label}
              </span>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

function PublishAndDistributeStage({ reduced }: { reduced: boolean }) {
  const [published, setPublished] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setPublished(true);
      return;
    }
    setPublished(false);
    const t = window.setTimeout(() => setPublished(true), 900);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* 1-Click CMS Publish Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3.5 dark:border-emerald-500/25 dark:bg-emerald-950/30">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <Check className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[14px] font-bold text-slate-900 dark:text-white">
              Published to WordPress in 1 Click
            </p>
            <p className="font-mono text-xs text-slate-600 dark:text-slate-300">
              acmecloud.io/blog/technical-seo-audit-saas
            </p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-600/15 px-3 py-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
          Added to Site Memory
        </span>
      </div>

      {/* 10-Channel Brand-Voiced Repurposing Grid */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Auto-Repurposed in Your Exact Brand Voice
          </p>
          <span className="font-mono text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
            +6 more channels ready
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {DISTRIBUTION_CHANNELS.map((ch, idx) => {
            const Icon = ch.icon;
            return (
              <motion.div
                key={ch.name}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={published ? { opacity: 1, y: 0 } : { opacity: 0.4, y: 4 }}
                transition={{ duration: 0.3, delay: reduced ? 0 : idx * 0.1 }}
                className="flex items-start justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0B1224]"
              >
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#5271FF]/25 bg-[#5271FF]/10 text-[#4361EE] dark:text-[#93B4FF]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                      {ch.name}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-slate-600 dark:text-slate-300">
                      {ch.detail}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {ch.tag}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function HomeContentStudioOverview() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { amount: 0.25 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeBeat, setActiveBeat] = useState<BeatIndex>(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentBeat = BEATS[activeBeat];

  const handleSelectBeat = useCallback((idx: BeatIndex) => {
    setActiveBeat(idx);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || !isInView) return;
    const timer = window.setTimeout(() => {
      setActiveBeat((prev) => ((prev + 1) % BEATS.length) as BeatIndex);
    }, currentBeat.durationMs);
    return () => window.clearTimeout(timer);
  }, [activeBeat, currentBeat.durationMs, isInView, isPaused, prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="studio-growth-loop-heading"
      className="relative"
    >
      {/* Section Header */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#4361EE] dark:text-[#93B4FF]">
          The 4-Stage Studio Growth Loop
        </p>
        <h2
          id="studio-growth-loop-heading"
          className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
        >
          How Do It With AI Studio turns your site into{" "}
          <span className="text-[#5271FF] dark:text-[#7C9AFF]">compounding organic growth</span>
        </h2>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          One connected workspace—every stage grounded in your Brand DNA, live search data, and
          first-hand proof.
        </p>
      </div>

      {/* Main Unified Showcase Container */}
      <div className="mt-10 overflow-hidden rounded-3xl border border-slate-300/90 bg-white shadow-[0_24px_60px_-24px_rgba(15,23,42,0.18)] dark:border-slate-800 dark:bg-[#0B1224] dark:shadow-[0_28px_70px_-24px_rgba(0,0,0,0.75)]">
        {/* Top Interactive 4-Step Bar + Play/Pause Control */}
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-[#0E1629]">
          <div
            role="tablist"
            aria-label="Studio workflow stages"
            className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-1 lg:items-center"
          >
            {BEATS.map((beat, idx) => {
              const isActive = idx === activeBeat;
              const isCompleted = idx < activeBeat;
              return (
                <button
                  key={beat.step}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectBeat(idx as BeatIndex)}
                  className={`relative flex items-center gap-2.5 overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-all lg:flex-1 ${
                    isActive
                      ? "border-[#5271FF] bg-white text-slate-900 shadow-xs dark:border-[#5271FF]/70 dark:bg-[#131F3A] dark:text-white"
                      : "border-transparent bg-transparent text-slate-600 hover:border-slate-200 hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-800 dark:hover:bg-slate-900/50 dark:hover:text-slate-200"
                  }`}
                >
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold ${
                      isActive
                        ? "bg-[#5271FF] text-white"
                        : isCompleted
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : beat.step}
                  </span>
                  <span className="truncate text-xs font-bold sm:text-[13px]">
                    {beat.shortLabel}
                  </span>

                  {isActive && !prefersReducedMotion && !isPaused && isInView && (
                    <motion.span
                      key={`progress-${activeBeat}`}
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: currentBeat.durationMs / 1000,
                        ease: "linear",
                      }}
                      style={{ transformOrigin: "0% 50%" }}
                      className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#5271FF]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? "Play stage walkthrough" : "Pause stage walkthrough"}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300/90 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0B1224] dark:text-slate-200 dark:hover:border-[#5271FF]"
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

        {/* Two-Column Body: Left Interactive Stage Canvas + Right Live Studio Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 Columns: Active Stage Visual */}
          <div className="min-h-[370px] border-b border-slate-200 p-5 sm:p-7 lg:col-span-7 lg:border-r lg:border-b-0 dark:border-slate-800">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeBeat}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="h-full"
              >
                {activeBeat === 0 && <SyncSiteStage reduced={prefersReducedMotion} />}
                {activeBeat === 1 && <FindGapsAndAuditStage reduced={prefersReducedMotion} />}
                {activeBeat === 2 && (
                  <CreateAuthorityContentStage reduced={prefersReducedMotion} />
                )}
                {activeBeat === 3 && <PublishAndDistributeStage reduced={prefersReducedMotion} />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right 5 Columns: Live Studio Stack (Whole-Studio Authority Pillars) */}
          <div className="flex flex-col justify-between bg-slate-50/70 p-5 sm:p-7 lg:col-span-5 dark:bg-[#090F1E]/80">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#4361EE] dark:text-[#93B4FF]">
                  Live Studio Stack
                </p>
                <span className="rounded-full border border-slate-300/90 bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-[#0E1629] dark:text-slate-300">
                  Stage {currentBeat.step} of 04
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Every stage builds on the same site memory—so your SEO research, articles, visuals,
                and social posts stay consistent and authoritative.
              </p>

              {/* 4 Connected Pillars Lighting Up Sequentially */}
              <ul className="mt-5 space-y-2.5">
                {BEATS.map((beat, idx) => {
                  const Icon = beat.icon;
                  const isActive = idx === activeBeat;
                  const isDone = idx < activeBeat;
                  const isUnlocked = idx <= activeBeat;

                  return (
                    <li key={beat.pillarTitle}>
                      <button
                        type="button"
                        onClick={() => handleSelectBeat(idx as BeatIndex)}
                        className={`flex w-full items-start justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all ${
                          isActive
                            ? "border-[#5271FF] bg-white shadow-sm dark:border-[#5271FF]/70 dark:bg-[#0E1629]"
                            : isDone
                              ? "border-emerald-500/30 bg-white/80 dark:border-emerald-500/25 dark:bg-[#0B1224]"
                              : "border-slate-200/80 bg-white/40 opacity-70 hover:opacity-100 dark:border-slate-800/80 dark:bg-[#0B1224]/50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${
                              isActive
                                ? "border-[#5271FF]/30 bg-[#5271FF] text-white"
                                : isDone
                                  ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                  : "border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                            }`}
                          >
                            {isDone ? (
                              <Check className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                          <div>
                            <p className="text-[14px] font-bold text-slate-900 dark:text-white">
                              {beat.pillarTitle}
                            </p>
                            <p className="mt-0.5 text-xs leading-snug text-slate-600 dark:text-slate-300">
                              {beat.pillarDetail}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`mt-0.5 shrink-0 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                            isActive
                              ? "bg-[#5271FF]/15 text-[#4361EE] dark:text-[#93B4FF]"
                              : isDone
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : "bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {isActive ? "Active" : isUnlocked ? "Synced" : "Next"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Clean Bottom CTA */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#415FE8]"
              >
                <span>Open Studio Free</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                No credit card required
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
