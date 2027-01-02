"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Database,
  FileText,
  Filter,
  Globe,
  Image as ImageIcon,
  Mic,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Youtube,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type TabId = "vault" | "interview" | "audit";

interface EngineTab {
  id: TabId;
  step: string;
  label: string;
  shortLabel: string;
  summary: string;
  icon: LucideIcon;
}

const TABS: EngineTab[] = [
  {
    id: "vault",
    step: "01",
    label: "Brand Knowledge Vault & Selective RAG",
    shortLabel: "Brand Knowledge Vault",
    summary:
      "Upload PDFs, DOCX, URLs, YouTube transcripts, and brand rules once. Selective Hybrid RAG pulls only the exact facts matching each H2/H3.",
    icon: Database,
  },
  {
    id: "interview",
    step: "02",
    label: "60-Second Expert Interview",
    shortLabel: "60-Sec Expert Interview",
    summary:
      "Before drafting, Studio asks keyword-specific practitioner questions—type or speak in 60 seconds to weave first-hand E-E-A-T proof into your article.",
    icon: Mic,
  },
  {
    id: "audit",
    step: "03",
    label: "Vision Proof & Claim Verification Audit",
    shortLabel: "Vision Proof & Claim Audit",
    summary:
      "Real screenshots and charts are analyzed by Vision AI and placed once in the matching section, while every statistic is cross-checked before publishing.",
    icon: ShieldCheck,
  },
];

interface VaultAssetItem {
  id: string;
  name: string;
  kind: string;
  detail: string;
  status: "always" | "matched" | "skipped";
  score: string;
  icon: LucideIcon;
}

const VAULT_ASSETS: VaultAssetItem[] = [
  {
    id: "rules",
    name: "Editorial & Brand Rules",
    kind: "Always-On Rules",
    detail: "No generic fluff, active voice, cite internal studies first",
    status: "always",
    score: "Always On",
    icon: BookOpenCheck,
  },
  {
    id: "pdf",
    name: "Q4-Client-Retention-Study.pdf",
    kind: "PDF · 14 chunks",
    detail: "18 B2B SaaS audits · 41% crawl-waste reduction in 28 days",
    status: "matched",
    score: "Match 0.94",
    icon: FileText,
  },
  {
    id: "youtube",
    name: "Founder Technical SEO Walkthrough",
    kind: "YouTube Transcript",
    detail: "Log-file & canonical migration lessons from live client builds",
    status: "matched",
    score: "Match 0.89",
    icon: Youtube,
  },
  {
    id: "image",
    name: "GSC-NonBrand-CTR-Lift.png",
    kind: "Proof Image · Vision AI",
    detail: "Extracted chart: +34% non-brand clicks across 14 sites",
    status: "matched",
    score: "Match 0.87",
    icon: ImageIcon,
  },
  {
    id: "url",
    name: "2024 Podcast Guest Bios",
    kind: "Reference URL",
    detail: "Unrelated topic — automatically excluded from writer prompt",
    status: "skipped",
    score: "Skipped · 0.14",
    icon: Globe,
  },
];

interface ClaimRow {
  claim: string;
  status: "verified" | "flagged";
  source: string;
}

const CLAIM_AUDIT_ROWS: ClaimRow[] = [
  {
    claim: "41% drop in wasted Googlebot crawl hits across 18 audits",
    status: "verified",
    source: "Brand Vault · PDF",
  },
  {
    claim: "+34% non-brand click growth within 60 days of cluster migration",
    status: "verified",
    source: "Expert Interview",
  },
  {
    claim: "Median LCP improved from 3.4s to 1.8s on Core Web Vitals",
    status: "verified",
    source: "Research Ledger",
  },
  {
    claim: "68% of enterprise teams doubled rankings in 14 days",
    status: "flagged",
    source: "Needs Verification",
  },
];

export function AuthorityProofEngineSection() {
  const [activeTab, setActiveTab] = useState<TabId>("vault");
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setReducedMotion(true);
      setAutoPlay(false);
    }
    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setAutoPlay(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!autoPlay || reducedMotion) return;
    const order: TabId[] = ["vault", "interview", "audit"];
    const timer = window.setInterval(() => {
      setActiveTab((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [autoPlay, reducedMotion]);

  const currentTab = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <section
      aria-labelledby="authority-proof-engine-heading"
      className="rounded-[26px] border border-slate-300/85 bg-white p-6 shadow-[0_20px_54px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] sm:p-8 lg:p-10 dark:border-white/[0.09] dark:bg-[#0F172A] dark:shadow-[0_26px_68px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#4361EE] dark:text-[#93B4FF]">
            Authority-First Architecture · Built for 2027 Search
          </p>
          <h2
            id="authority-proof-engine-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            Grounded in your{" "}
            <span className="text-[#5271FF] dark:text-[#93B4FF]">
              real knowledge, human insight, and verified proof
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Generic AI writers recycle the same web summaries. Studio pairs a per-site Brand
            Knowledge Vault with Selective Hybrid RAG, a 60-second voice-ready Expert Interview,
            single-placement Vision proof images, and deterministic claim verification.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-300 dark:hover:border-[#6E8BFF] dark:hover:text-[#93B4FF]"
          aria-pressed={!autoPlay}
        >
          {autoPlay ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pause tour</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Play tour</span>
            </>
          )}
        </button>
      </div>

      {/* Interactive 3-Tab Switcher */}
      <div
        role="tablist"
        aria-label="Authority-First Engine pillars"
        className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`authority-panel-${tab.id}`}
              id={`authority-tab-${tab.id}`}
              onClick={() => {
                setActiveTab(tab.id);
                setAutoPlay(false);
              }}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                isActive
                  ? "border-[#5271FF] bg-[#5271FF]/[0.06] shadow-xs dark:border-[#6E8BFF] dark:bg-[#5271FF]/15"
                  : "border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B1222]/70 dark:hover:border-slate-700"
              }`}
            >
              <span
                className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${
                  isActive
                    ? "border-[#5271FF]/40 bg-[#5271FF] text-white"
                    : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-300"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[11.5px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  Layer {tab.step}
                </p>
                <p
                  className={`mt-0.5 text-sm font-bold leading-snug ${
                    isActive
                      ? "text-slate-900 dark:text-white"
                      : "text-slate-700 dark:text-slate-200"
                  }`}
                >
                  {tab.shortLabel}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Stage Panel */}
      <div
        role="tabpanel"
        id={`authority-panel-${currentTab.id}`}
        aria-labelledby={`authority-tab-${currentTab.id}`}
        className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B1222]/90 sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {currentTab.summary}
          </p>
          <span className="inline-flex shrink-0 items-center rounded-full border border-slate-200/90 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500 dark:border-slate-700/80 dark:bg-[#0F172A] dark:text-slate-400">
            Sample workflow preview
          </span>
        </div>

        {/* TAB 1: BRAND KNOWLEDGE VAULT & SELECTIVE HYBRID RAG */}
        {activeTab === "vault" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Multi-Format Vault Assets */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0E1629] lg:col-span-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <Database className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
                  Connected Site Vault · acmecloud.io
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-0.5 font-mono text-[11.5px] font-semibold text-[#3B5BDB] dark:text-[#93B4FF]">
                  <Filter className="h-3 w-3" aria-hidden="true" />
                  Selective Hybrid RAG
                </span>
              </div>

              <div className="space-y-2">
                {VAULT_ASSETS.map((asset) => {
                  const Icon = asset.icon;
                  const isSkipped = asset.status === "skipped";
                  return (
                    <div
                      key={asset.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition ${
                        isSkipped
                          ? "border-slate-200/80 bg-slate-50/70 opacity-65 dark:border-slate-800/80 dark:bg-[#0B1222]/60"
                          : "border-slate-200 bg-white dark:border-slate-700/80 dark:bg-[#111B33]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border ${
                            isSkipped
                              ? "border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500"
                              : "border-[#5271FF]/25 bg-[#5271FF]/10 text-[#4361EE] dark:text-[#93B4FF]"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                            {asset.name}
                          </p>
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {asset.kind} · {asset.detail}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[11.5px] font-semibold ${
                          asset.status === "always"
                            ? "border-[#5271FF]/35 bg-[#5271FF]/10 text-[#3B5BDB] dark:text-[#93B4FF]"
                            : asset.status === "matched"
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                              : "border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-400"
                        }`}
                      >
                        {asset.score}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Relevance-Gated Output */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0E1629] lg:col-span-5">
              <div>
                <p className="font-mono text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#4361EE] dark:text-[#93B4FF]">
                  Active Section Prompt · Zero Bloat
                </p>
                <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  H2: Why Crawl-Budget Audits Lift SaaS Non-Brand Traffic
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Only the 3 highest-relevance chunks (PDF retention study, YouTube migration clip,
                  and Vision-indexed CTR chart) enter this section&apos;s writer context. Unrelated
                  files stay completely out so drafts stay crisp and on-topic.
                </p>

                <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#0B1222]">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      Retrieval Engine
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      pgvector + Postgres FTS
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      Site Isolation
                    </span>
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                      Strict per-domain vault
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      Per-Article Attachments
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      1-click save to Brand Vault
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/[0.06] px-3.5 py-2.5 text-xs text-slate-700 dark:border-[#6E8BFF]/30 dark:bg-[#5271FF]/15 dark:text-slate-200">
                <strong className="font-semibold text-slate-900 dark:text-white">
                  Cross-Studio Sync (Pro &amp; Agency):
                </strong>{" "}
                The same Brand Knowledge Vault also powers Social &amp; Video packs, Newsletters,
                and Studio Copilot.
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 60-SECOND EXPERT INTERVIEW */}
        {activeTab === "interview" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Voice-Ready Interview Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0E1629] lg:col-span-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <Sparkles className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
                  60-Second Expert Interview
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/35 bg-[#5271FF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#3B5BDB] dark:text-[#93B4FF]">
                  <Mic className="h-3 w-3" aria-hidden="true" />
                  Voice-to-Text Ready
                </span>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-[#5271FF]/40 bg-[#5271FF]/[0.05] p-3.5 dark:border-[#6E8BFF]/40 dark:bg-[#5271FF]/10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] font-bold uppercase tracking-wider text-[#4361EE] dark:text-[#93B4FF]">
                      Question 1 · First-Hand Result
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11.5px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200">
                      <span
                        className={`h-1.5 w-1.5 rounded-full bg-rose-500 ${reducedMotion ? "" : "animate-pulse"}`}
                      />
                      Dictated · 18 sec
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                    What measurable shift did you see after moving clients to entity-first clusters?
                  </p>
                  <p className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200">
                    &ldquo;Across 14 client blogs we consolidated overlapping posts into entity-first
                    hubs and saw non-brand clicks grow +34% in 60 days without adding backlinks.&rdquo;
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0B1222]">
                  <p className="font-mono text-[11.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Per-Article Proof Attached
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      <FileText className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                      Q4-GSC-Migration-Export.pdf
                    </span>
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Saved to Brand Vault
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Resulting Information Gain Draft */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0E1629] lg:col-span-6">
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11.5px] font-bold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-300">
                    Information Gain Gap Matrix · Applied
                  </span>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11.5px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-300">
                    Original E-E-A-T Angle
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B1222]">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Drafted Section Excerpt (Grounded in Your Answer)
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    Most 2027 SEO posts repeat generic advice to &ldquo;write longer guides.&rdquo;
                    In our own migration across 14 client blogs, consolidating overlapping posts
                    into entity-first topic hubs lifted non-brand search clicks by{" "}
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      34% inside 60 days
                    </strong>
                    —without building a single new backlink.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0B1222]">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    SERP Consensus
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    &ldquo;Publish more AI posts&rdquo;
                  </p>
                </div>
                <div className="rounded-xl border border-[#5271FF]/35 bg-[#5271FF]/[0.06] p-3 dark:border-[#6E8BFF]/35 dark:bg-[#5271FF]/15">
                  <p className="text-[11px] font-medium text-[#4361EE] dark:text-[#93B4FF]">
                    Your Missing Angle
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white">
                    Real 14-site migration data
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: VISION PROOF & DETERMINISTIC CLAIM VERIFICATION */}
        {activeTab === "audit" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Single-Placement Vision Proof Image */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0E1629] lg:col-span-5">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <ImageIcon className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
                    Real Visual Proof · Vision AI
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Placed 1x · H3 #2
                  </span>
                </div>

                {/* Stylized Chart Preview */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#0B1222]">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      gsc-nonbrand-ctr-lift.png
                    </span>
                    <span>60-day window</span>
                  </div>
                  <div className="mt-3 flex h-24 items-end gap-2 px-1" aria-hidden="true">
                    {[32, 38, 41, 49, 58, 67, 79, 92].map((height, i) => (
                      <div key={i} className="flex flex-1 flex-col items-center gap-1">
                        <div
                          className={`w-full rounded-t-md ${
                            i >= 5 ? "bg-[#5271FF]" : "bg-slate-300 dark:bg-slate-700"
                          }`}
                          style={{ height: `${height}%` }}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="mt-2.5 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      Vision AI Caption:
                    </strong>{" "}
                    &ldquo;Search Console clicks across 14 entity-consolidated blogs (+34%
                    non-brand lift).&rdquo;
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Strict single-placement guard ensures uploaded screenshots and charts are embedded
                once in the exact matching section—never duplicated across your article.
              </p>
            </div>

            {/* Right: Deterministic Claim Verification Audit */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0E1629] lg:col-span-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Deterministic Exact-Number Claim Audit
                </span>
                <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  3 Verified · 1 Flagged
                </span>
              </div>

              <div className="space-y-2">
                {CLAIM_AUDIT_ROWS.map((row) => (
                  <div
                    key={row.claim}
                    className={`flex flex-col justify-between gap-2 rounded-xl border px-3.5 py-2.5 sm:flex-row sm:items-center ${
                      row.status === "verified"
                        ? "border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-[#0B1222]"
                        : "border-amber-400/50 bg-amber-50/70 dark:border-amber-500/40 dark:bg-amber-950/25"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {row.status === "verified" ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                          aria-hidden="true"
                        />
                      )}
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {row.claim}
                      </p>
                    </div>
                    <span
                      className={`w-fit shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11.5px] font-semibold ${
                        row.status === "verified"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      }`}
                    >
                      {row.source}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Summary Bar */}
      <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
            Strict per-site vault isolation
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
            Single-placement Vision proof images
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
            Deterministic claim audit on every plan
          </span>
        </div>

        <Link
          href="/studio/writer"
          prefetch={false}
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#4361EE] transition hover:text-[#3B5BDB] dark:text-[#93B4FF] dark:hover:text-white"
        >
          <span>Try the Authority Engine free</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
