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
  ArrowUpRight,
  Code2,
  FileText,
  Fingerprint,
  FolderTree,
  GitBranch,
  Globe,
  Image as ImageIcon,
  Layers,
  Link2,
  Mail,
  Pause,
  Play,
  Quote,
  Search,
  Send,
  Share2,
  Sparkles,
  Target,
  UploadCloud,
  Users,
  Video,
  Wrench,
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
    pillarDetail: "Brand voice, buyer profile, author entity & 42 sitemap URLs",
    durationMs: 6500,
    icon: Globe,
  },
  {
    step: "02",
    shortLabel: "Find Gaps & Audit SEO",
    pillarTitle: "Search Intelligence",
    pillarDetail: "Live Google SERP gaps, GSC data & technical site checks",
    durationMs: 6800,
    icon: Search,
  },
  {
    step: "03",
    shortLabel: "Create Authority Content",
    pillarTitle: "Authority Layer",
    pillarDetail: "Operator proof, primary citations, visuals & JSON-LD schema",
    durationMs: 7400,
    icon: Sparkles,
  },
  {
    step: "04",
    shortLabel: "Publish & Distribute",
    pillarTitle: "Distribution Engine",
    pillarDetail: "1-click WordPress publish + 10-channel brand repurposing",
    durationMs: 7200,
    icon: Send,
  },
];

const SITE_METRICS = [
  { label: "Sitemap URLs", value: "42", icon: FolderTree },
  { label: "Topic Clusters", value: "18", icon: Layers },
  { label: "Author Profiles", value: "3", icon: Users },
];

const BRAND_TRAITS = [
  {
    icon: Fingerprint,
    label: "Editorial voice",
    value: "Direct, operator-first B2B SaaS engineering tone",
  },
  {
    icon: FolderTree,
    label: "Internal link graph",
    value: "42 live pages indexed for contextual anchor insertion",
  },
  {
    icon: Users,
    label: "Target reader & entities",
    value: "SaaS founders, technical SEOs & growth teams",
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

const AUDIT_METRICS = [
  { label: "Missing SERP subtopics", value: "6 gaps", icon: Target },
  { label: "On-page & schema fixes", value: "3 issues", icon: Wrench },
  { label: "URL cannibalization", value: "0 conflicts", icon: GitBranch },
];

const DISTRIBUTION_CHANNELS = [
  {
    name: "LinkedIn Carousel",
    detail: "Slide-by-slide breakdown in your founder voice",
    meta: "7 slides",
    icon: Layers,
    iconBg: "bg-[#0A66C2] text-white",
  },
  {
    name: "X Thread",
    detail: "Punchy operator takeaways with data hook",
    meta: "6 posts",
    icon: Share2,
    iconBg: "bg-slate-900 text-white dark:bg-slate-700",
  },
  {
    name: "Newsletter Issue",
    detail: "Scannable digest with direct article link",
    meta: "1 email",
    icon: Mail,
    iconBg: "bg-emerald-600 text-white",
  },
  {
    name: "YouTube Short",
    detail: "Hook-first vertical script with visual cues",
    meta: "45s script",
    icon: Video,
    iconBg: "bg-rose-600 text-white",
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
    const t = window.setTimeout(() => setSynced(true), 950);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <div className="flex flex-col gap-4">
      {/* Connected Domain Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 dark:border-slate-800 dark:bg-[#0D162B]">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#5271FF]/15 text-[#4361EE] dark:text-[#93B4FF]">
            <Globe className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Connected domain &amp; Search Console
            </p>
            <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
              https://acmecloud.io
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span
            className={`h-2 w-2 rounded-full ${
              synced ? "bg-[#5271FF]" : "animate-pulse bg-amber-500"
            }`}
          />
          {synced ? "Profile active" : "Reading sitemap..."}
        </span>
      </div>

      {/* Compact 3-Column Site Memory Metrics */}
      <div className="grid grid-cols-3 gap-3">
        {SITE_METRICS.map((m, idx) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.label}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={synced ? { opacity: 1, y: 0 } : { opacity: 0.45, y: 3 }}
              transition={{ duration: 0.3, delay: reduced ? 0 : idx * 0.08 }}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 dark:border-slate-800 dark:bg-[#0E1629]"
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs font-medium">{m.label}</span>
                <Icon className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
              </div>
              <p className="mt-1.5 font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                {m.value}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Extracted Brand Memory Details */}
      <div className="divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0E1629]">
        {BRAND_TRAITS.map((trait, idx) => {
          const Icon = trait.icon;
          return (
            <motion.div
              key={trait.label}
              initial={reduced ? false : { opacity: 0, x: -6 }}
              animate={synced ? { opacity: 1, x: 0 } : { opacity: 0.4, x: -3 }}
              transition={{ duration: 0.3, delay: reduced ? 0 : idx * 0.1 }}
              className="flex items-start gap-3 px-4 py-3"
            >
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-[#4361EE] dark:border-slate-700 dark:bg-[#0B1224] dark:text-[#93B4FF]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-slate-900 dark:text-white">
                  {trait.label}
                </p>
                <p className="mt-0.5 text-[13px] text-slate-600 dark:text-slate-300">
                  {trait.value}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Shared Across Studio Strip */}
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
        Shared automatically with <strong className="text-slate-700 dark:text-slate-200">AI Writer</strong>,{" "}
        <strong className="text-slate-700 dark:text-slate-200">SEO Workbenches</strong>,{" "}
        <strong className="text-slate-700 dark:text-slate-200">Social Hub</strong>, and{" "}
        <strong className="text-slate-700 dark:text-slate-200">Studio Copilot</strong>.
      </p>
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
    const t = window.setTimeout(() => setLocked(true), 950);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <div className="flex flex-col gap-4">
      {/* 3 Audit & SERP Discovery Tiles */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {AUDIT_METRICS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-3 dark:border-slate-800 dark:bg-[#0D162B]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </span>
                <Icon className="h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Live SERP + GSC Opportunity Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0E1629]">
        <div className="grid grid-cols-12 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-[#0D162B] dark:text-slate-400">
          <span className="col-span-6">Target opportunity</span>
          <span className="col-span-3">Intent</span>
          <span className="col-span-3 text-right">Volume · KD</span>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
          {KEYWORD_OPPORTUNITIES.map((kw) => {
            const isHighlighted = kw.selected && locked;
            return (
              <div
                key={kw.term}
                className={`grid grid-cols-12 items-center border-l-2 px-4 py-3 text-[13px] transition-colors ${
                  isHighlighted
                    ? "border-l-[#5271FF] bg-[#5271FF]/10 dark:bg-[#5271FF]/15"
                    : "border-l-transparent bg-transparent"
                }`}
              >
                <div className="col-span-6 pr-2">
                  <p className="truncate font-semibold text-slate-900 dark:text-white">
                    {kw.term}
                  </p>
                </div>
                <div className="col-span-3">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {kw.intent}
                  </span>
                </div>
                <div className="col-span-3 text-right font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {kw.vol} · KD {kw.kd}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Direct Handoff Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-2.5 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-[#0D162B] dark:text-slate-300">
        <span>Selected brief &amp; 4 internal link targets queued into the Writer</span>
        <span className="inline-flex items-center gap-1 font-semibold text-[#4361EE] dark:text-[#93B4FF]">
          Live Google SERP
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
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
    const t = window.setTimeout(() => setReady(true), 850);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <div className="flex flex-col gap-4">
      {/* Compact First-Hand Proof Callout (Editorial Left-Border Quote, No Generic Checkmarks) */}
      <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#5271FF] bg-slate-50/90 px-4 py-3 dark:border-slate-800 dark:border-l-[#5271FF] dark:bg-[#0D162B]">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <Quote className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
            First-hand insight woven into the draft
          </span>
          <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Operator note
          </span>
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
          &ldquo;Across 18 SaaS audits, blocking faceted URLs cut wasted Googlebot hits by 41% in
          28 days.&rdquo;
        </p>
      </div>

      {/* Rich Editorial Draft & Visual Preview Card */}
      <motion.div
        initial={reduced ? false : { opacity: 0.6, y: 6 }}
        animate={ready ? { opacity: 1, y: 0 } : { opacity: 0.7, y: 3 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0E1629]"
      >
        <div className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            {/* 1200x630 Cover Thumbnail */}
            <div className="relative flex h-24 w-full shrink-0 flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br from-[#1E3A8A] via-[#3B5BDB] to-[#0F766E] p-3 text-white sm:w-36">
              <span className="inline-flex w-fit items-center gap-1 rounded bg-slate-950/40 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                <ImageIcon className="h-3 w-3" aria-hidden="true" />
                1200×630
              </span>
              <div>
                <p className="text-[11px] font-bold leading-tight">SaaS Technical SEO</p>
                <p className="text-[10px] text-white/80">Discover cover</p>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-extrabold leading-snug text-slate-900 dark:text-white">
                Technical SEO Audit Checklist for SaaS Teams (2026)
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                Start with crawl-budget diagnostics on faceted URLs, validate canonical chains, and
                connect{" "}
                <span className="font-semibold text-[#4361EE] underline decoration-[#5271FF]/40 underline-offset-2 dark:text-[#93B4FF]">
                  log file analysis
                </span>{" "}
                before scaling programmatic pages.
              </p>
            </div>
          </div>

          {/* Structured Sections Inside the Draft */}
          <div className="mt-4 grid grid-cols-1 gap-2 border-t border-slate-200/80 pt-3.5 sm:grid-cols-3 dark:border-slate-800">
            {[
              { tag: "H2", text: "Crawl-budget triage" },
              { tag: "Table", text: "18-site audit metrics" },
              { tag: "Schema", text: "Article + FAQ JSON-LD" },
            ].map((block) => (
              <div
                key={block.text}
                className="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-2 text-xs dark:bg-[#0B1224]"
              >
                <span className="rounded bg-[#5271FF]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                  {block.tag}
                </span>
                <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                  {block.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Clean Metadata Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/90 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0D162B] dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Link2 className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
            4 sitemap internal links
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
            3 primary citations
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Code2 className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
            45-word GEO answer block
          </span>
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
    const t = window.setTimeout(() => setPublished(true), 800);
    return () => window.clearTimeout(t);
  }, [reduced]);

  return (
    <div className="flex flex-col gap-4">
      {/* 1-Click CMS Publish Row (Relevant UploadCloud Icon, No Generic Checkmark Box) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 dark:border-slate-800 dark:bg-[#0D162B]">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#5271FF] text-white shadow-xs">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[14px] font-bold text-slate-900 dark:text-white">
              Published directly to WordPress
            </p>
            <p className="font-mono text-xs text-slate-600 dark:text-slate-300">
              acmecloud.io/blog/technical-seo-audit-saas
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
          Schema verified
        </span>
      </div>

      {/* Multi-Channel Brand-Voiced Repurposing Grid (No Generic Ready Pills) */}
      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Repurposed in your brand voice
          </p>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            +6 more channels in Social Hub
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {DISTRIBUTION_CHANNELS.map((ch, idx) => {
            const Icon = ch.icon;
            return (
              <motion.div
                key={ch.name}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={published ? { opacity: 1, y: 0 } : { opacity: 0.45, y: 3 }}
                transition={{ duration: 0.28, delay: reduced ? 0 : idx * 0.08 }}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0E1629]"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${ch.iconBg}`}
                  >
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
                <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {ch.meta}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Compounding Growth Loop Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0D162B] dark:text-slate-300">
        <span>New URL added to Site Memory for future internal linking</span>
        <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          43 pages tracked
        </span>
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
        <p className="text-xs font-semibold tracking-wide text-[#4361EE] dark:text-[#93B4FF]">
          4-Stage Studio Growth Loop
        </p>
        <h2
          id="studio-growth-loop-heading"
          className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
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
              const Icon = beat.icon;
              const isActive = idx === activeBeat;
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
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg ${
                      isActive
                        ? "bg-[#5271FF] text-white"
                        : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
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

        {/* Two-Column Body: Balanced Height, Zero Empty Voids */}
        <div className="grid grid-cols-1 items-start lg:grid-cols-12">
          {/* Left 7 Columns: Active Stage Visual */}
          <div className="border-b border-slate-200 p-5 sm:p-7 lg:col-span-7 lg:border-r lg:border-b-0 dark:border-slate-800">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeBeat}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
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

          {/* Right 5 Columns: Clean Studio Workflow Stack (Zero Pill Spam, Zero Checkmark Spam) */}
          <div className="flex h-full flex-col justify-between bg-slate-50/60 p-5 sm:p-7 lg:col-span-5 dark:bg-[#090F1E]/75">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Studio workflow stack
                </h3>
                <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {currentBeat.step} / 04
                </span>
              </div>

              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                Every stage builds on the same site memory—so research, drafts, visuals, and
                distribution stay consistent.
              </p>

              {/* 4 Connected Pillars with Real Icons & Left Accent Bar */}
              <ul className="mt-5 divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0B1224]">
                {BEATS.map((beat, idx) => {
                  const Icon = beat.icon;
                  const isActive = idx === activeBeat;

                  return (
                    <li key={beat.pillarTitle}>
                      <button
                        type="button"
                        onClick={() => handleSelectBeat(idx as BeatIndex)}
                        className={`flex w-full items-start gap-3 border-l-2 px-4 py-3 text-left transition-colors ${
                          isActive
                            ? "border-l-[#5271FF] bg-[#5271FF]/5 dark:bg-[#5271FF]/10"
                            : "border-l-transparent hover:bg-slate-50 dark:hover:bg-[#0E1629]"
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                            isActive
                              ? "bg-[#5271FF] text-white"
                              : "bg-slate-100 text-slate-500 dark:bg-slate-800/90 dark:text-slate-400"
                          }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={`text-[13.5px] font-bold ${
                                isActive
                                  ? "text-slate-900 dark:text-white"
                                  : "text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {beat.pillarTitle}
                            </p>
                            <span
                              className={`font-mono text-[11px] font-semibold ${
                                isActive
                                  ? "text-[#4361EE] dark:text-[#93B4FF]"
                                  : "text-slate-400 dark:text-slate-500"
                              }`}
                            >
                              {beat.step}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-snug text-slate-600 dark:text-slate-400">
                            {beat.pillarDetail}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Clean Bottom CTA */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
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
