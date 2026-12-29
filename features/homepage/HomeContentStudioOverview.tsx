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
  BarChart3,
  Code2,
  Compass,
  Database,
  FileSearch,
  FileText,
  Globe,
  Image as ImageIcon,
  Link2,
  Mail,
  Network,
  Pause,
  PenTool,
  Play,
  ScanSearch,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  UploadCloud,
  type LucideIcon,
} from "lucide-react";

type BeatIndex = 0 | 1 | 2 | 3;

interface BeatConfig {
  step: string;
  shortLabel: string;
  pillarTitle: string;
  pillarDetail: string;
  durationMs: number;
  icon: LucideIcon;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

const BEATS: BeatConfig[] = [
  {
    step: "01",
    shortLabel: "Sync Site & Knowledge Vault",
    pillarTitle: "Site Memory & Vault",
    pillarDetail: "Brand DNA, Knowledge Vault (PDFs, URLs, YouTube, images) & 42 sitemap URLs",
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
    pillarDetail: "60-sec Expert Interview, Selective RAG proof, claim audit & built-in CTAs",
    durationMs: 7400,
    icon: PenTool,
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
  { label: "Sitemap URLs", value: "42" },
  { label: "Vault Assets", value: "14" },
  { label: "Topic Clusters", value: "18" },
];

const BRAND_TRAITS = [
  {
    icon: SlidersHorizontal,
    label: "Editorial voice & rules",
    value: "Direct, operator-first B2B SaaS tone with always-on Brand Rules",
  },
  {
    icon: Database,
    label: "Brand Knowledge Vault (Selective RAG)",
    value: "PDFs, DOCX, URLs, YouTube transcripts & proof charts isolated per site",
  },
  {
    icon: Network,
    label: "Internal link graph",
    value: "42 live pages indexed for contextual anchor insertion",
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
  { label: "Missing SERP subtopics", value: "6 gaps", icon: BarChart3 },
  { label: "On-page & schema fixes", value: "3 issues", icon: FileSearch },
  { label: "URL cannibalization", value: "0 conflicts", icon: ScanSearch },
];

type ChannelBrandId = "linkedin" | "x" | "email" | "youtube";

const DISTRIBUTION_CHANNELS: {
  id: ChannelBrandId;
  name: string;
  detail: string;
  meta: string;
  iconBg: string;
}[] = [
  {
    id: "linkedin",
    name: "LinkedIn Carousel",
    detail: "Slide-by-slide breakdown in your founder voice",
    meta: "7 slides",
    iconBg: "bg-[#0A66C2] text-white",
  },
  {
    id: "x",
    name: "X Thread",
    detail: "Punchy operator takeaways with data hook",
    meta: "6 posts",
    iconBg: "bg-slate-900 text-white dark:bg-slate-700",
  },
  {
    id: "email",
    name: "Newsletter Issue",
    detail: "Scannable digest with direct article link",
    meta: "1 email",
    iconBg: "bg-emerald-600 text-white",
  },
  {
    id: "youtube",
    name: "YouTube Short",
    detail: "Hook-first vertical script with visual cues",
    meta: "45s script",
    iconBg: "bg-[#FF0000] text-white",
  },
];

function ChannelBrandIcon({ id, className = "h-4 w-4" }: { id: ChannelBrandId; className?: string }) {
  switch (id) {
    case "linkedin":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      );
    case "x":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case "email":
      return <Mail className={className} strokeWidth={1.85} aria-hidden="true" />;
  }
}

function SyncSiteStage({ reduced }: { reduced: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      {/* Connected Domain Header with Smooth GPU Scan Bar */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 dark:border-slate-800 dark:bg-[#0D162B]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF]/15 text-[#4361EE] dark:text-[#93B4FF]">
              <Globe className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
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
            <span className="h-2 w-2 rounded-full bg-[#5271FF]" />
            Profile active
          </span>
        </div>

        {!reduced && (
          <motion.span
            aria-hidden="true"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] w-1/2 bg-gradient-to-r from-transparent via-[#5271FF] to-transparent"
          />
        )}
      </div>

      {/* Compact 3-Column Site Memory Metrics (Immediate 60fps Stagger) */}
      <div className="grid grid-cols-3 gap-3">
        {SITE_METRICS.map((m, idx) => (
          <motion.div
            key={m.label}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: reduced ? 0 : idx * 0.06, ease: EASE_SMOOTH }}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 dark:border-slate-800 dark:bg-[#0E1629]"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{m.label}</p>
            <p className="mt-1 font-mono text-xl font-extrabold text-slate-900 dark:text-white">
              {m.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Extracted Brand Memory Details */}
      <div className="divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0E1629]">
        {BRAND_TRAITS.map((trait, idx) => {
          const Icon = trait.icon;
          return (
            <motion.div
              key={trait.label}
              initial={reduced ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.28,
                delay: reduced ? 0 : 0.1 + idx * 0.06,
                ease: EASE_SMOOTH,
              }}
              className="flex items-start gap-3 px-4 py-3"
            >
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-[#4361EE] dark:border-slate-700 dark:bg-[#0B1224] dark:text-[#93B4FF]">
                <Icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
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
        Shared automatically with{" "}
        <strong className="text-slate-700 dark:text-slate-200">AI Writer</strong>,{" "}
        <strong className="text-slate-700 dark:text-slate-200">SEO Workbenches</strong>,{" "}
        <strong className="text-slate-700 dark:text-slate-200">Social Hub</strong>, and{" "}
        <strong className="text-slate-700 dark:text-slate-200">Studio Copilot</strong>.
      </p>
    </div>
  );
}

function FindGapsAndAuditStage({ reduced }: { reduced: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      {/* 3 Audit & SERP Discovery Tiles (Unified Icon Style, Immediate 60fps Stagger) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {AUDIT_METRICS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.26, delay: reduced ? 0 : idx * 0.05, ease: EASE_SMOOTH }}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-3 dark:border-slate-800 dark:bg-[#0D162B]"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#5271FF]/15 text-[#4361EE] dark:text-[#93B4FF]">
                <Icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{item.value}</p>
              </div>
            </motion.div>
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
          {KEYWORD_OPPORTUNITIES.map((kw, idx) => (
            <motion.div
              key={kw.term}
              initial={reduced ? false : { opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.25,
                delay: reduced ? 0 : 0.08 + idx * 0.05,
                ease: EASE_SMOOTH,
              }}
              className={`grid grid-cols-12 items-center border-l-2 px-4 py-3 text-[13px] ${
                kw.selected
                  ? "border-l-[#5271FF] bg-[#5271FF]/10 dark:bg-[#5271FF]/15"
                  : "border-l-transparent bg-transparent"
              }`}
            >
              <div className="col-span-6 pr-2">
                <p className="truncate font-semibold text-slate-900 dark:text-white">{kw.term}</p>
              </div>
              <div className="col-span-3">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {kw.intent}
                </span>
              </div>
              <div className="col-span-3 text-right font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                {kw.vol} · KD {kw.kd}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Direct Handoff Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-2.5 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-[#0D162B] dark:text-slate-300">
        <span>Selected brief &amp; 4 internal link targets queued into the Writer</span>
        <span className="inline-flex items-center gap-1 font-semibold text-[#4361EE] dark:text-[#93B4FF]">
          Live Google SERP
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function CreateAuthorityContentStage({ reduced }: { reduced: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1528]">
      {/* Authentic Editorial Document Top Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/90 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0B1222]">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <FileText className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" strokeWidth={1.85} aria-hidden="true" />
          <span className="font-mono text-[11.5px]">technical-seo-audit-saas.mdx</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-[#4361EE] dark:text-[#93B4FF]">
            <span className={`h-1.5 w-1.5 rounded-full bg-[#5271FF] ${reduced ? "" : "animate-pulse"}`} />
            Selective RAG + 60s Interview
          </span>
          <span className="font-mono">2,420 words</span>
        </div>
      </div>

      {/* Single Cohesive Article Canvas with Smooth 60fps Progressive Writing Reveal */}
      <article className="space-y-4 px-5 py-5 sm:px-6">
        {/* H1 Headline + Author Byline */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: EASE_SMOOTH }}
        >
          <h3 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl dark:text-white">
            Technical SEO Audit Checklist for SaaS Teams
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Alex Rivera · Technical SEO Lead
            </span>
            <span>·</span>
            <span>8 min read</span>
            <span>·</span>
            <span>45-word GEO direct answer</span>
          </div>
        </motion.div>

        {/* Lead Paragraph with Contextual Internal Link */}
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: reduced ? 0 : 0.14, ease: EASE_SMOOTH }}
          className="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300"
        >
          High-growth SaaS sites rarely lose organic traffic from missing keywords—they lose it
          when faceted parameters dilute crawl budget. Start every quarterly audit by reviewing
          server{" "}
          <span className="font-semibold text-[#4361EE] underline decoration-[#5271FF]/45 underline-offset-2 dark:text-[#93B4FF]">
            log file analysis
          </span>{" "}
          alongside canonical chains before scaling programmatic landing pages.
        </motion.p>

        {/* Woven First-Hand Operator Proof Blockquote Inside the Article */}
        <motion.blockquote
          initial={reduced ? false : { opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: reduced ? 0 : 0.3, ease: EASE_SMOOTH }}
          className="border-l-2 border-[#5271FF] bg-slate-50/90 py-2.5 pr-4 pl-4 dark:bg-[#111C36]/80"
        >
          <p className="text-[13px] italic leading-relaxed text-slate-800 dark:text-slate-200">
            &ldquo;Across 18 B2B SaaS audits, blocking parameterized filter URLs cut wasted
            Googlebot hits by 41% in 28 days—lifting non-brand impressions on core product
            pages.&rdquo;
          </p>
        </motion.blockquote>

        {/* Live H2 Section Being Drafted with Smooth Caret */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: reduced ? 0 : 0.46, ease: EASE_SMOOTH }}
          className="space-y-1.5"
        >
          <h4 className="text-[14px] font-bold text-slate-900 dark:text-white">
            1. Audit crawl budget &amp; indexation bloat
          </h4>
          <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
            Compare indexed URLs in Search Console against your XML sitemap, flag duplicate
            pagination paths, and consolidate thin comparison pages with 301 redirects
            {!reduced && (
              <motion.span
                aria-hidden="true"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] bg-[#5271FF]"
              />
            )}
          </p>
        </motion.div>
      </article>

      {/* Clean Single-Line Article Assets Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/90 px-5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={1.85} aria-hidden="true" />
          12/12 claims verified
        </span>
        <span className="inline-flex items-center gap-1.5">
          <ImageIcon className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" strokeWidth={1.85} aria-hidden="true" />
          Vision proof 1x · 1200×630 cover
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Link2 className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" strokeWidth={1.85} aria-hidden="true" />
          4 sitemap links · Business CTA
        </span>
      </div>
    </div>
  );
}

function PublishAndDistributeStage({ reduced }: { reduced: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      {/* 1-Click CMS Publish Row */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_SMOOTH }}
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 dark:border-slate-800 dark:bg-[#0D162B]"
      >
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF] text-white shadow-xs">
            <UploadCloud className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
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
      </motion.div>

      {/* Multi-Channel Brand-Voiced Repurposing Grid with Official Brand Icons */}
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
          {DISTRIBUTION_CHANNELS.map((ch, idx) => (
            <motion.div
              key={ch.name}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.26,
                delay: reduced ? 0 : 0.06 + idx * 0.05,
                ease: EASE_SMOOTH,
              }}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0E1629]"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${ch.iconBg}`}
                >
                  <ChannelBrandIcon id={ch.id} className="h-4 w-4" />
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
          ))}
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
                  className={`relative flex items-center gap-2.5 overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 lg:flex-1 ${
                    isActive
                      ? "border-[#5271FF] bg-white text-slate-900 shadow-xs dark:border-[#5271FF]/70 dark:bg-[#131F3A] dark:text-white"
                      : "border-transparent bg-transparent text-slate-600 hover:border-slate-200 hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-800 dark:hover:bg-slate-900/50 dark:hover:text-slate-200"
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
                      isActive
                        ? "bg-[#5271FF] text-white"
                        : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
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
                      className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#5271FF] will-change-transform"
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
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300/90 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#5271FF] hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0B1224] dark:text-slate-200 dark:hover:border-[#5271FF]"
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

        {/* Two-Column Body: Instant 60fps Stage Transitions, Zero Artificial Delay */}
        <div className="grid grid-cols-1 items-start lg:grid-cols-12">
          {/* Left 7 Columns: Active Stage Visual */}
          <div className="border-b border-slate-200 p-5 sm:p-7 lg:col-span-7 lg:border-r lg:border-b-0 dark:border-slate-800">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={activeBeat}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.16, ease: EASE_SMOOTH }}
                className="will-change-transform"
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

          {/* Right 5 Columns: Clean Studio Workflow Stack */}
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

              {/* 4 Connected Pillars with Unified Icons & Left Accent Bar */}
              <ul className="mt-5 divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0B1224]">
                {BEATS.map((beat, idx) => {
                  const Icon = beat.icon;
                  const isActive = idx === activeBeat;

                  return (
                    <li key={beat.pillarTitle}>
                      <button
                        type="button"
                        onClick={() => handleSelectBeat(idx as BeatIndex)}
                        className={`flex w-full items-start gap-3 border-l-2 px-4 py-3 text-left transition-colors duration-150 ${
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
                          <Icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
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
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#415FE8]"
                >
                  <span>Open Studio Free</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/ai-content-writer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-[#5271FF]/40 hover:text-[#5271FF] dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 dark:hover:border-[#6E8BFF]/50 dark:hover:text-[#93B4FF]"
                >
                  <span>Explore AI Content Writer</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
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
