"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Gauge,
  Link2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { TechnicalAuditReportV2 } from "@/lib/studio/technical-audit.server";
import { StudioUpgradeBlurOverlay } from "./ui";

export interface TechnicalAuditDashboardProps {
  report: TechnicalAuditReportV2;
  cached?: boolean;
  aiFixesLocked?: boolean;
}

function cwvTone(
  metric: "lcp" | "inp" | "cls",
  value: number | null,
): "good" | "needs-improvement" | "poor" | "na" {
  if (value === null) return "na";
  if (metric === "lcp") {
    return value <= 2500 ? "good" : value <= 4000 ? "needs-improvement" : "poor";
  }
  if (metric === "inp") {
    return value <= 200 ? "good" : value <= 500 ? "needs-improvement" : "poor";
  }
  return value <= 0.1 ? "good" : value <= 0.25 ? "needs-improvement" : "poor";
}

function toneClass(tone: "good" | "needs-improvement" | "poor" | "na"): string {
  if (tone === "good") return "text-emerald-600 dark:text-emerald-400";
  if (tone === "needs-improvement") return "text-amber-600 dark:text-amber-400";
  if (tone === "poor") return "text-rose-600 dark:text-rose-400";
  return "text-slate-400";
}

function barClass(tone: "good" | "needs-improvement" | "poor" | "na"): string {
  if (tone === "good") return "bg-emerald-500";
  if (tone === "needs-improvement") return "bg-amber-500";
  if (tone === "poor") return "bg-rose-500";
  return "bg-slate-400/40";
}

/**
 * Technical SEO & AI Crawlability Visual Dashboard:
 * - Core Web Vitals gauges (LCP, INP, CLS + TTFB & HTML budget)
 * - AI Bot & Search Crawler Policy Matrix (robots.txt)
 * - Multi-path Sitemap, llms.txt & Security Headers diagnostics
 * - Live Link Health table + Copy-ready @graph JSON-LD / llms.txt recipes
 */
export function TechnicalAuditDashboard({
  report,
  cached = false,
  aiFixesLocked = false,
}: TechnicalAuditDashboardProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [codeTab, setCodeTab] = useState<"schema" | "llms">("schema");

  const copyText = (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    }
  };

  const lcpTone = cwvTone("lcp", report.coreWebVitals.lcpMs);
  const inpTone = cwvTone("inp", report.coreWebVitals.inpMs);
  const clsTone = cwvTone("cls", report.coreWebVitals.cls);
  const htmlKb = Math.round(report.htmlBytes / 1024);

  return (
    <div data-testid="technical-audit-dashboard-v2" className="space-y-6">
      {/* Top 4 Technical Health KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Technical Score
          </p>
          <p
            className={`mt-1.5 text-2xl font-semibold tabular-nums ${
              report.overallScore >= 85
                ? "text-emerald-600 dark:text-emerald-400"
                : report.overallScore >= 65
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {report.overallScore}
            <span className="text-sm font-normal text-slate-400">/100</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            HTTP {report.httpStatus || "Err"} ·{" "}
            {report.isIndexable ? "Indexable" : "Blocked (noindex)"} ·{" "}
            {cached ? "Cached" : `${report.ttfbMs}ms`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Canonical &amp; Redirects
          </p>
          <p className="mt-1.5 text-base font-semibold text-slate-900 dark:text-white">
            {report.canonicalUrl
              ? report.canonicalMatchesSelf
                ? "Self-Canonical OK"
                : "Canonical Differs"
              : "Missing Canonical"}
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {Math.max(0, report.redirectChain.length - 1)} redirect hop(s) ·{" "}
            {report.httpsEnabled ? "HTTPS" : "HTTP"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Sitemap, robots &amp; llms.txt
          </p>
          <p className="mt-1.5 text-base font-semibold text-slate-900 dark:text-white">
            {report.sitemap.found
              ? `Sitemap OK (${report.sitemap.syncedUrlCount || "Live"})`
              : "No Sitemap"}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            robots.txt: {report.robotsTxt.found ? "Found" : "Missing"} ·
            llms.txt: {report.llmsTxt.found ? "Found" : "Not set"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Schema &amp; HTML Budget
          </p>
          <p className="mt-1.5 text-base font-semibold tabular-nums text-slate-900 dark:text-white">
            {report.schema.types.length} Entity Type(s)
          </p>
          <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {htmlKb} KB / 2,048 KB Googlebot cap
          </p>
        </div>
      </div>

      {/* Core Web Vitals Visual Gauges */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gauge
              size={16}
              className="text-[#3B5BDB] dark:text-[#4F6BFF]"
              aria-hidden="true"
            />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Core Web Vitals &amp; Mobile Experience
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {report.coreWebVitals.note}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {
              label: "LCP (Largest Contentful Paint)",
              target: "Good <= 2.5s",
              display:
                report.coreWebVitals.lcpMs !== null
                  ? `${(report.coreWebVitals.lcpMs / 1000).toFixed(2)}s`
                  : "N/A",
              tone: lcpTone,
              pct:
                report.coreWebVitals.lcpMs !== null
                  ? Math.min(100, Math.round((report.coreWebVitals.lcpMs / 4500) * 100))
                  : 0,
            },
            {
              label: "INP (Interaction to Next Paint)",
              target: "Good <= 200ms",
              display:
                report.coreWebVitals.inpMs !== null
                  ? `${report.coreWebVitals.inpMs}ms`
                  : "N/A",
              tone: inpTone,
              pct:
                report.coreWebVitals.inpMs !== null
                  ? Math.min(100, Math.round((report.coreWebVitals.inpMs / 600) * 100))
                  : 0,
            },
            {
              label: "CLS (Cumulative Layout Shift)",
              target: "Good <= 0.10",
              display:
                report.coreWebVitals.cls !== null
                  ? String(report.coreWebVitals.cls)
                  : "N/A",
              tone: clsTone,
              pct:
                report.coreWebVitals.cls !== null
                  ? Math.min(100, Math.round((report.coreWebVitals.cls / 0.35) * 100))
                  : 0,
            },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.06] dark:bg-[#14171D]"
            >
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {m.label}
              </p>
              <p className={`mt-1.5 text-2xl font-semibold tabular-nums ${toneClass(m.tone)}`}>
                {m.display}
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                <div
                  className={`h-full rounded-full ${barClass(m.tone)}`}
                  style={{ width: `${m.pct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                {m.target}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Bot & Search Crawler Policy Matrix + Security Headers */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="flex items-center gap-2">
            <Bot
              size={15}
              className="text-[#3B5BDB] dark:text-[#4F6BFF]"
              aria-hidden="true"
            />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              AI Crawler &amp; Search Bot Policy (robots.txt)
            </h3>
          </div>
          <div className="mt-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
            {report.robotsTxt.aiBotPolicies.map((row) => (
              <div
                key={row.bot}
                className="flex items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {row.bot}
                  </span>
                  <span className="ml-2 text-[11px] text-slate-500 dark:text-slate-400">
                    {row.vendor} · {row.purpose}
                  </span>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    row.status === "allowed"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : row.status === "blocked"
                        ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                        : "bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
                  }`}
                >
                  {row.status === "allowed"
                    ? "Allowed"
                    : row.status === "blocked"
                      ? "Disallowed"
                      : "Default (Open)"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Prioritized Issues & Security Headers */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
            <div className="flex items-center gap-2">
              <ShieldCheck
                size={15}
                className="text-[#3B5BDB] dark:text-[#4F6BFF]"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Prioritized Technical Actions
              </h3>
            </div>
            <div className="mt-3 space-y-2">
              {report.prioritizedIssues.length === 0 ? (
                <p className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 size={14} />
                  <span>No critical technical crawl blockers detected.</span>
                </p>
              ) : (
                report.prioritizedIssues.map((issue, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                  >
                    {issue.severity === "high" ? (
                      <XCircle size={14} className="mt-0.5 shrink-0 text-rose-500" />
                    ) : (
                      <AlertTriangle
                        size={14}
                        className="mt-0.5 shrink-0 text-amber-500"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {issue.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {issue.detail}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Split: Link Health Table & Copy-Ready Schema / llms.txt Recipes */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6 dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Link2 size={15} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Live Link Health ({report.linkChecks.length} URLs Checked)
              </h3>
            </div>
          </div>
          <div className="mt-3 max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.06]">
            {report.linkChecks.map((link) => (
              <div
                key={link.url}
                className="flex items-center justify-between gap-3 py-2 text-xs"
              >
                <span className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  {link.url}
                </span>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    link.ok
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                  }`}
                >
                  HTTP {link.status || "Err"}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          {aiFixesLocked ? (
            <StudioUpgradeBlurOverlay
              title="Unlock Copy-Ready @graph Schema & llms.txt Fix Recipes"
              description="Generate validated JSON-LD graphs, tailored llms.txt files, and full 25-link health scans across every URL in your connected sitemap."
              badgeText="Pro Creator"
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-white/10 dark:bg-[#14171D]">
                  <button
                    type="button"
                    onClick={() => setCodeTab("schema")}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      codeTab === "schema"
                        ? "bg-white text-slate-900 dark:bg-white/10 dark:text-white"
                        : "text-slate-500"
                    }`}
                  >
                    @graph JSON-LD
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeTab("llms")}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      codeTab === "llms"
                        ? "bg-white text-slate-900 dark:bg-white/10 dark:text-white"
                        : "text-slate-500"
                    }`}
                  >
                    Suggested llms.txt
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      codeTab,
                      codeTab === "schema"
                        ? report.schema.generatedGraphJsonLd
                        : report.llmsTxt.suggestedDraft,
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200"
                >
                  {copiedId === codeTab ? (
                    <>
                      <Check size={12} className="text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="mt-3 max-h-64 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-800 dark:border-white/[0.06] dark:bg-[#14171D] dark:text-slate-200">
                {codeTab === "schema"
                  ? report.schema.generatedGraphJsonLd
                  : report.llmsTxt.suggestedDraft}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
