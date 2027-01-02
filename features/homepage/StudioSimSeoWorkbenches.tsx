"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileCode2,
  Gauge,
  Globe,
  Link2,
  Mail,
  Monitor,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import {
  OFFPAGE_PROSPECTS,
  ONPAGE_HEADING_TREE,
  ONPAGE_NLP_ENTITIES,
  SEO_AUDIT_ITEMS,
  TECHNICAL_CRAWL_CHECKS,
  type OffPageProspect,
  type SeoWorkbenchKey,
} from "./studioSimulatorData";

interface SharedSeoWorkbenchProps {
  displayDomain: string;
  siteHealthScore: number;
  fixedIssueIds: string[];
  onToggleFixIssue: (id: string) => void;
  onFixAll: (workbench: SeoWorkbenchKey) => void;
}

// ─── 1. ON-PAGE SEO WORKBENCH ─────────────────────────────────────────────────

export function StudioOnPageSeoTab({
  displayDomain,
  siteHealthScore,
  fixedIssueIds,
  onToggleFixIssue,
  onFixAll,
}: SharedSeoWorkbenchProps) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [titleInput, setTitleInput] = useState(
    "How to Build Topical Authority for Google & AI Overviews (2027 Playbook)",
  );
  const [metaInput, setMetaInput] = useState(
    "Learn the complete step-by-step system for building topical authority across Google Search and AI Overviews using connected Search Console data, internal link clusters, and verified E-E-A-T signals.",
  );

  const onpageIssues = useMemo(
    () => SEO_AUDIT_ITEMS.filter((item) => item.workbench === "onpage"),
    [],
  );
  const metaFixed = fixedIssueIds.includes("op-1");
  const answerFixed = fixedIssueIds.includes("op-2");

  const activeTitle = metaFixed
    ? "Topical Authority for Google & AI Overviews (2027 Playbook)"
    : titleInput;
  const activeMeta = metaFixed
    ? "Build topical authority for Google Search & AI Overviews with connected Search Console clusters, real internal links, and verified E-E-A-T."
    : metaInput;

  const titlePx = Math.round(activeTitle.length * 8.6);
  const titleMaxPx = device === "desktop" ? 580 : 540;
  const titleOver = titlePx > titleMaxPx;

  const metaPx = Math.round(activeMeta.length * 5.8);
  const metaMaxPx = device === "desktop" ? 920 : 680;
  const metaOver = metaPx > metaMaxPx;

  function handleOptimizeSnippet() {
    setTitleInput("Topical Authority for Google & AI Overviews (2027 Playbook)");
    setMetaInput(
      "Build topical authority for Google Search & AI Overviews with connected Search Console clusters, real internal links, and verified E-E-A-T.",
    );
    if (!metaFixed) {
      onToggleFixIssue("op-1");
    }
  }

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-y-auto p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF]/12 px-2 py-0.5 text-[11.5px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
              <Search className="h-3 w-3" aria-hidden="true" />
              On-Page &amp; AI Search Audit
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {displayDomain}/guides/topical-authority
            </span>
          </div>
          <h3 className="mt-1 text-sm font-extrabold tracking-tight text-slate-900 sm:text-base dark:text-white">
            Live SERP Pixel Preview, Heading Hierarchy &amp; NLP Coverage
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            Site Health: {siteHealthScore}/100
          </span>
          <button
            type="button"
            onClick={() => onFixAll("onpage")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#415FE8]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Fix All On-Page</span>
          </button>
        </div>
      </div>

      {/* Live Google SERP Preview + Pixel Editor */}
      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-[1.15fr_0.85fr]">
        {/* SERP Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/75 p-4 dark:border-slate-800 dark:bg-[#0F172A]/75">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Google SERP Pixel Preview
            </p>
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-[#0B1222]">
              <button
                type="button"
                onClick={() => setDevice("desktop")}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                  device === "desktop"
                    ? "bg-[#5271FF] text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Monitor className="h-3 w-3" aria-hidden="true" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setDevice("mobile")}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                  device === "mobile"
                    ? "bg-[#5271FF] text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Smartphone className="h-3 w-3" aria-hidden="true" />
                <span>Mobile</span>
              </button>
            </div>
          </div>

          {/* Authentic SERP Result Box */}
          <div
            className={`rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition-all dark:border-slate-700/80 dark:bg-[#0B1222] ${
              device === "mobile" ? "mx-auto max-w-[340px]" : "w-full"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5271FF]/12 text-[11.5px] font-extrabold text-[#4A6CF7] dark:bg-[#5271FF]/25 dark:text-[#93B4FF]">
                {displayDomain.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                  {displayDomain}
                </p>
                <p className="truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                  https://{displayDomain} &rsaquo; guides &rsaquo; topical-authority
                </p>
              </div>
            </div>
            <p className="mt-2 line-clamp-1 text-sm font-semibold text-[#1a0dab] dark:text-[#8ab4f8]">
              {activeTitle}
            </p>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {activeMeta}
            </p>
          </div>

          {/* Pixel Width Meters */}
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Title Width</span>
                <span
                  className={`font-mono font-bold ${
                    titleOver
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {titlePx}px / {titleMaxPx}px
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all ${
                    titleOver ? "bg-amber-500" : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.min(100, Math.round((titlePx / titleMaxPx) * 100))}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Meta Width</span>
                <span
                  className={`font-mono font-bold ${
                    metaOver
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {metaPx}px / {metaMaxPx}px
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all ${
                    metaOver ? "bg-rose-500" : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.min(100, Math.round((metaPx / metaMaxPx) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Editable Snippet Inputs */}
        <div className="flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-200/90 bg-slate-50/75 p-4 dark:border-slate-800 dark:bg-[#0F172A]/75">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="sim-serp-title"
                className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                SEO Title ({activeTitle.length} chars)
              </label>
              <button
                type="button"
                onClick={handleOptimizeSnippet}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-[#4A6CF7] hover:underline dark:text-[#93B4FF]"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>AI Optimize</span>
              </button>
            </div>
            <input
              id="sim-serp-title"
              type="text"
              value={activeTitle}
              onChange={(e) => {
                if (metaFixed) onToggleFixIssue("op-1");
                setTitleInput(e.target.value);
              }}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-[#0B1222] dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="sim-serp-meta"
              className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Meta Description ({activeMeta.length} chars)
            </label>
            <textarea
              id="sim-serp-meta"
              rows={3}
              value={activeMeta}
              onChange={(e) => {
                if (metaFixed) onToggleFixIssue("op-1");
                setMetaInput(e.target.value);
              }}
              className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-[#0B1222] dark:text-white"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ONPAGE_NLP_ENTITIES.map((item) => {
              const upgraded = item.status === "partial" && answerFixed;
              const isCovered = item.status === "covered" || upgraded;
              return (
                <span
                  key={item.entity}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${
                    isCovered
                      ? "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                      : "bg-amber-500/12 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                  }`}
                >
                  <span>{item.entity}</span>
                  <span className="font-mono opacity-80">{upgraded ? "3/3" : item.count}</span>
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Split: Heading Hierarchy + 1-Click AI Fixes */}
      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-2">
        {/* Heading Tree & GEO Readiness */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0F172A]/60">
          <div className="flex items-center justify-between pb-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Heading Tree &amp; AI Overview Answer Blocks
            </p>
            <span className="text-[11.5px] font-semibold text-emerald-600 dark:text-emerald-400">
              {answerFixed ? "5/5 GEO Ready" : "4/5 GEO Ready"}
            </span>
          </div>
          <div className="space-y-1.5">
            {ONPAGE_HEADING_TREE.map((node) => {
              const ready = node.hasDirectAnswer || (node.linkedIssueId ? fixedIssueIds.includes(node.linkedIssueId) : false);
              return (
                <div
                  key={node.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/80 px-2.5 py-1.5 text-xs dark:border-slate-800/80 dark:bg-[#0B1222]/80 ${
                    node.tag === "H3" ? "ml-4" : node.tag === "H2" ? "ml-2" : ""
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 rounded bg-[#5271FF]/12 px-1.5 py-0.5 font-mono text-[11.5px] font-bold text-[#4A6CF7] dark:bg-[#5271FF]/25 dark:text-[#93B4FF]">
                      {node.tag}
                    </span>
                    <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                      {node.text}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11.5px] font-bold ${
                      ready
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                        : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    {ready ? "40w Answer ✓" : "Missing Answer"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actionable On-Page AI Fixes */}
        <div className="space-y-2">
          {onpageIssues.map((item) => {
            const fixed = fixedIssueIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                  fixed
                    ? "border-emerald-500/35 bg-emerald-500/[0.06] dark:border-emerald-400/30 dark:bg-emerald-500/10"
                    : "border-slate-200/90 bg-slate-50/75 dark:border-slate-800 dark:bg-[#0F172A]/75"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11.5px] font-bold uppercase ${
                        fixed
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : item.impact === "High"
                            ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                            : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      }`}
                    >
                      {fixed ? "Fixed" : item.impact}
                    </span>
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {fixed ? item.fixResult : item.detail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFixIssue(item.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    fixed
                      ? "border border-emerald-500/30 bg-white text-emerald-700 dark:bg-[#0B1222] dark:text-emerald-300"
                      : "bg-[#5271FF] text-white hover:bg-[#415FE8]"
                  }`}
                >
                  {fixed ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>+{item.scoreBoost}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      <span>Fix</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── 2. TECHNICAL SEO WORKBENCH ───────────────────────────────────────────────

export function StudioTechnicalSeoTab({
  displayDomain,
  siteHealthScore,
  fixedIssueIds,
  onToggleFixIssue,
  onFixAll,
}: SharedSeoWorkbenchProps) {
  const [copiedSchema, setCopiedSchema] = useState(false);

  const techIssues = useMemo(
    () => SEO_AUDIT_ITEMS.filter((item) => item.workbench === "technical"),
    [],
  );

  const schemaFixed = fixedIssueIds.includes("tech-1");
  const lcpFixed = fixedIssueIds.includes("tech-2");

  const schemaJson = useMemo(() => {
    if (schemaFixed) {
      return JSON.stringify(
        {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `https://${displayDomain}/#org`,
              name: displayDomain,
              url: `https://${displayDomain}`,
            },
            {
              "@type": "SoftwareApplication",
              "@id": `https://${displayDomain}/#app`,
              name: "AI SEO Content Studio",
              publisher: { "@id": `https://${displayDomain}/#org` },
            },
            {
              "@type": "FAQPage",
              "@id": `https://${displayDomain}/#faq`,
              about: { "@id": `https://${displayDomain}/#app` },
            },
          ],
        },
        null,
        2,
      );
    }
    return JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How does topical authority improve AI Overview citations?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Warning: disconnected entity — missing @graph @id reference to Organization & SoftwareApplication.",
            },
          },
        ],
      },
      null,
      2,
    );
  }, [displayDomain, schemaFixed]);

  function handleCopySchema() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(schemaJson).catch(() => {});
    }
    setCopiedSchema(true);
    window.setTimeout(() => setCopiedSchema(false), 1600);
  }

  const cwvMetrics = [
    {
      code: "LCP",
      label: "Largest Contentful Paint",
      value: lcpFixed ? "1.8s" : "2.9s",
      target: "< 2.5s",
      pct: lcpFixed ? 64 : 88,
      good: lcpFixed,
    },
    {
      code: "INP",
      label: "Interaction to Next Paint",
      value: "118ms",
      target: "< 200ms",
      pct: 52,
      good: true,
    },
    {
      code: "CLS",
      label: "Cumulative Layout Shift",
      value: "0.04",
      target: "< 0.10",
      pct: 36,
      good: true,
    },
  ];

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-y-auto p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF]/12 px-2 py-0.5 text-[11.5px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
              <Gauge className="h-3 w-3" aria-hidden="true" />
              Technical SEO &amp; Core Web Vitals
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Mobile Crawl · {displayDomain}
            </span>
          </div>
          <h3 className="mt-1 text-sm font-extrabold tracking-tight text-slate-900 sm:text-base dark:text-white">
            Core Web Vitals, Crawl Hygiene &amp; Unified JSON-LD @graph
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            Site Health: {siteHealthScore}/100
          </span>
          <button
            type="button"
            onClick={() => onFixAll("technical")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#415FE8]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Fix All Technical</span>
          </button>
        </div>
      </div>

      {/* Core Web Vitals Telemetry Strip */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {cwvMetrics.map((m) => (
          <div
            key={m.code}
            className="rounded-2xl border border-slate-200/90 bg-slate-50/75 p-3.5 dark:border-slate-800 dark:bg-[#0F172A]/75"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-extrabold text-slate-900 dark:text-white">
                {m.code}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11.5px] font-bold ${
                  m.good
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                }`}
              >
                {m.good ? "Good" : "Needs Work"}
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <span
                className={`text-xl font-extrabold tracking-tight ${
                  m.good
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400"
                }`}
              >
                {m.value}
              </span>
              <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                Target {m.target}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  m.good ? "bg-emerald-500" : "bg-amber-500"
                }`}
                style={{ width: `${m.pct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11.5px] text-slate-500 dark:text-slate-400">{m.label}</p>
          </div>
        ))}
      </div>

      {/* Main Split: Crawl Checks & Fixes vs Live JSON-LD @graph */}
      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-[1.05fr_0.95fr]">
        {/* Left: Crawl Hygiene + Technical Issues */}
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0F172A]/60">
            <p className="pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Crawlability &amp; Canonical Checks
            </p>
            <div className="space-y-1.5">
              {TECHNICAL_CRAWL_CHECKS.map((chk) => {
                const isPass =
                  chk.status === "pass" ||
                  (chk.fixedByIssueId ? fixedIssueIds.includes(chk.fixedByIssueId) : false);
                return (
                  <div
                    key={chk.id}
                    className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/80 px-2.5 py-2 dark:border-slate-800/80 dark:bg-[#0B1222]/80"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {isPass ? (
                          <ShieldCheck
                            className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                            aria-hidden="true"
                          />
                        ) : (
                          <AlertTriangle
                            className="h-3.5 w-3.5 shrink-0 text-amber-500"
                            aria-hidden="true"
                          />
                        )}
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {chk.label}
                        </span>
                        <span className="font-mono text-[11.5px] text-slate-400">{chk.path}</span>
                      </div>
                      <p className="mt-0.5 pl-5 text-[11px] text-slate-600 dark:text-slate-400">
                        {isPass ? chk.passDetail : chk.warnDetail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            {techIssues.map((item) => {
              const fixed = fixedIssueIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-2.5 transition ${
                    fixed
                      ? "border-emerald-500/35 bg-emerald-500/[0.06] dark:border-emerald-400/30 dark:bg-emerald-500/10"
                      : "border-slate-200/90 bg-slate-50/75 dark:border-slate-800 dark:bg-[#0F172A]/75"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-600 dark:text-slate-400">
                      {fixed ? item.fixResult : item.detail}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFixIssue(item.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      fixed
                        ? "border border-emerald-500/30 bg-white text-emerald-700 dark:bg-[#0B1222] dark:text-emerald-300"
                        : "bg-[#5271FF] text-white hover:bg-[#415FE8]"
                    }`}
                  >
                    {fixed ? (
                      <>
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>+{item.scoreBoost}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>Fix</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Live JSON-LD @graph Preview */}
        <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-slate-900 text-slate-100 dark:border-slate-800 dark:bg-[#070C18]">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-2.5">
            <div className="flex items-center gap-2">
              <FileCode2 className="h-3.5 w-3.5 text-[#7C9AFF]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-bold text-white">
                application/ld+json
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11.5px] font-bold ${
                  schemaFixed
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-amber-500/20 text-amber-300"
                }`}
              >
                {schemaFixed ? "Unified @graph ✓" : "Disconnected"}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopySchema}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-[11.5px] font-semibold text-slate-200 transition hover:border-[#5271FF]"
            >
              {copiedSchema ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <pre className="flex-1 overflow-auto p-3.5 font-mono text-[11px] leading-relaxed text-slate-300">
            <code>{schemaJson}</code>
          </pre>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 px-3.5 py-2.5">
            <div className="flex flex-wrap gap-1.5">
              {["Organization", "SoftwareApplication", "FAQPage"].map((entity) => (
                <span
                  key={entity}
                  className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[11.5px] text-[#93B4FF]"
                >
                  @{entity}
                </span>
              ))}
            </div>
            {!schemaFixed && (
              <button
                type="button"
                onClick={() => onToggleFixIssue("tech-1")}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#5271FF] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#415FE8]"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Unify @graph</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 3. OFF-PAGE SEO WORKBENCH ────────────────────────────────────────────────

export function StudioOffPageSeoTab({
  displayDomain,
  siteHealthScore,
  fixedIssueIds,
  onToggleFixIssue,
  onFixAll,
}: SharedSeoWorkbenchProps) {
  const [filterType, setFilterType] = useState<"all" | "Unlinked Mention" | "Competitor Gap">(
    "all",
  );
  const [selectedProspectId, setSelectedProspectId] = useState<string>(OFFPAGE_PROSPECTS[0].id);
  const [queuedProspectIds, setQueuedProspectIds] = useState<string[]>([OFFPAGE_PROSPECTS[0].id]);
  const [copiedPitch, setCopiedPitch] = useState(false);

  const offpageIssues = useMemo(
    () => SEO_AUDIT_ITEMS.filter((item) => item.workbench === "offpage"),
    [],
  );

  const filteredProspects = useMemo(() => {
    if (filterType === "all") return OFFPAGE_PROSPECTS;
    return OFFPAGE_PROSPECTS.filter((p) => p.type === filterType);
  }, [filterType]);

  const activeProspect: OffPageProspect =
    OFFPAGE_PROSPECTS.find((p) => p.id === selectedProspectId) ?? OFFPAGE_PROSPECTS[0];

  const renderedBody = activeProspect.pitchBody.replaceAll("{{domain}}", displayDomain);
  const isProspectQueued = queuedProspectIds.includes(activeProspect.id);

  function handleCopyPitch() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(`Subject: ${activeProspect.pitchSubject}\n\n${renderedBody}`)
        .catch(() => {});
    }
    setCopiedPitch(true);
    window.setTimeout(() => setCopiedPitch(false), 1600);
  }

  function toggleQueueProspect(id: string) {
    setQueuedProspectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-y-auto p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#5271FF]/12 px-2 py-0.5 text-[11.5px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
              <Link2 className="h-3 w-3" aria-hidden="true" />
              Off-Page Authority &amp; Outreach
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              White-Hat Link Reclamation · {displayDomain}
            </span>
          </div>
          <h3 className="mt-1 text-sm font-extrabold tracking-tight text-slate-900 sm:text-base dark:text-white">
            Unlinked Brand Mentions, Competitor Backlink Gap &amp; Pitch Composer
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            Site Health: {siteHealthScore}/100
          </span>
          <button
            type="button"
            onClick={() => onFixAll("offpage")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#415FE8]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Draft All Pitches</span>
          </button>
        </div>
      </div>

      {/* Authority Telemetry Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: "Domain Rating", value: "DR 54", sub: "+4 last 90d" },
          { label: "Referring Domains", value: "412", sub: "92% dofollow" },
          { label: "Unlinked Mentions", value: "14", sub: "Avg DR 67" },
          { label: "Outreach Queued", value: `${queuedProspectIds.length}`, sub: "Ready to send" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200/90 bg-slate-50/75 px-3 py-2.5 dark:border-slate-800 dark:bg-[#0F172A]/75"
          >
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {kpi.label}
            </p>
            <p className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
              {kpi.value}
            </p>
            <p className="text-[11.5px] font-medium text-emerald-600 dark:text-emerald-400">
              {kpi.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Main Split: Prospect Table vs Pitch Composer */}
      <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-[1.1fr_0.9fr]">
        {/* Left: Filterable Opportunities Table */}
        <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0F172A]/60">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-3.5 py-2.5 dark:border-slate-800">
            <div className="flex items-center gap-1">
              {(["all", "Unlinked Mention", "Competitor Gap"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterType(tab)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    filterType === tab
                      ? "bg-[#5271FF] text-white"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {tab === "all" ? "All (6)" : tab === "Unlinked Mention" ? "Unlinked (3)" : "Gap (3)"}
                </button>
              ))}
            </div>
            <span className="text-[11.5px] font-medium text-slate-400">Click row to compose</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredProspects.map((prospect) => {
              const selected = prospect.id === activeProspect.id;
              const queued = queuedProspectIds.includes(prospect.id);
              return (
                <button
                  key={prospect.id}
                  type="button"
                  onClick={() => setSelectedProspectId(prospect.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition ${
                    selected
                      ? "bg-[#5271FF]/[0.08] dark:bg-[#5271FF]/15"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 shrink-0 text-[#5271FF]" aria-hidden="true" />
                      <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {prospect.domain}
                      </span>
                      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11.5px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        DR {prospect.dr}
                      </span>
                      <span className="hidden shrink-0 text-[11.5px] text-slate-400 sm:inline">
                        {prospect.traffic}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-slate-400">
                      {prospect.pageTitle}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11.5px] font-bold ${
                        prospect.type === "Unlinked Mention"
                          ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                          : "bg-[#5271FF]/12 text-[#4A6CF7] dark:bg-[#5271FF]/20 dark:text-[#93B4FF]"
                      }`}
                    >
                      {prospect.type === "Unlinked Mention" ? "Mention" : "Gap"}
                    </span>
                    {queued && (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-emerald-500"
                        aria-label="Queued"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: 1-Click Outreach Pitch Composer + Quick Fixes */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-1 flex-col rounded-2xl border border-slate-200/90 bg-slate-50/75 p-3.5 dark:border-slate-800 dark:bg-[#0F172A]/75">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Pitch to {activeProspect.domain}
                </span>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11.5px] font-semibold text-slate-500 dark:bg-[#0B1222] dark:text-slate-400">
                {activeProspect.contactRole}
              </span>
            </div>

            <p className="mt-2.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Subject:{" "}
              <span className="text-slate-900 dark:text-white">{activeProspect.pitchSubject}</span>
            </p>

            <div className="mt-2 flex-1 rounded-xl border border-slate-200/90 bg-white p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300">
              {renderedBody}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyPitch}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-200"
              >
                {copiedPitch ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleQueueProspect(activeProspect.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold text-white transition ${
                  isProspectQueued
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-[#5271FF] hover:bg-[#415FE8]"
                }`}
              >
                <Send className="h-3 w-3" aria-hidden="true" />
                <span>{isProspectQueued ? "Queued for Outreach ✓" : "Queue Outreach"}</span>
              </button>
            </div>
          </div>

          {/* Compact Off-Page Audit Quick Fixes */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {offpageIssues.map((item) => {
              const fixed = fixedIssueIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleFixIssue(item.id)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                    fixed
                      ? "border-emerald-500/35 bg-emerald-500/[0.06] dark:border-emerald-400/30 dark:bg-emerald-500/10"
                      : "border-slate-200/90 bg-white hover:border-[#5271FF]/50 dark:border-slate-800 dark:bg-[#0F172A]/75"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                      {fixed ? `Applied (+${item.scoreBoost} health)` : `Click to apply (+${item.scoreBoost})`}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11.5px] font-bold ${
                      fixed
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-[#5271FF]/12 text-[#4A6CF7] dark:bg-[#5271FF]/25 dark:text-[#93B4FF]"
                    }`}
                  >
                    {fixed ? "Done ✓" : "Apply"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
