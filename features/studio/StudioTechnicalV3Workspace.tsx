"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Braces,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Gauge,
  Globe,
  History,
  Link2,
  Loader2,
  Lock,
  Monitor,
  RefreshCw,
  Route,
  Search,
  ShieldCheck,
  Smartphone,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  assertUrlMatchesConnectedSite,
  normalizeApexHost,
} from "@/lib/studio/domain-lock";
import {
  partitionVisibleAndLocked,
  type StudioTierKey,
} from "@/lib/studio/entitlements";
import {
  deleteLocalAuditSnapshot,
  formatRelativeAuditTime,
  formatShortUrlPath,
  normalizeHistoryUrl,
  partitionVisibleHistory,
  readLocalAuditHistory,
  saveLocalAuditSnapshot,
  type StudioAuditHistoryEntry,
} from "@/lib/studio/seo-audit-history";
import type { TechnicalAuditReportV2 } from "@/lib/studio/technical-audit.server";
import { StudioErrorAlert, StudioUpgradeBlurOverlay } from "./ui";

export interface TechnicalSitemapUrlOption {
  url: string;
  title: string;
}

export interface StudioTechnicalV3WorkspaceProps {
  connectedSiteUrl: string;
  sitemapUrls: TechnicalSitemapUrlOption[];
  userTier?: StudioTierKey;
  billingEnforced?: boolean;
}

type TechnicalSubView =
  | "overview"
  | "cwv"
  | "crawlability"
  | "redirects"
  | "schema"
  | "links-hreflang";

const FREE_VISIBLE_CWV_OPPORTUNITIES = 2;
const FREE_VISIBLE_LINKS = 10;

function AhrefsTechnicalArc({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const strokeColor =
    clamped >= 85 ? "#10B981" : clamped >= 65 ? "#F59E0B" : "#F43F5E";
  const radius = 16;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <svg width="40" height="24" viewBox="0 0 40 24" className="shrink-0" aria-hidden="true">
      <path
        d="M 4 20 A 16 16 0 0 1 36 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        className="text-slate-200 dark:text-white/10"
      />
      <path
        d="M 4 20 A 16 16 0 0 1 36 20"
        fill="none"
        stroke={strokeColor}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
      />
    </svg>
  );
}

function cwvStatusBadge(metric: "lcp" | "inp" | "cls" | "fcp" | "tbt", val: number | null) {
  if (val === null) {
    return { label: "N/A", cls: "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400", text: "text-slate-400" };
  }
  const good =
    metric === "lcp"
      ? val <= 2500
      : metric === "inp"
        ? val <= 200
        : metric === "cls"
          ? val <= 0.1
          : metric === "fcp"
            ? val <= 1800
            : val <= 200;
  const warn =
    metric === "lcp"
      ? val <= 4000
      : metric === "inp"
        ? val <= 500
        : metric === "cls"
          ? val <= 0.25
          : metric === "fcp"
            ? val <= 3000
            : val <= 600;

  if (good) {
    return {
      label: "Good",
      cls: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
      text: "text-emerald-600 dark:text-emerald-400",
    };
  }
  if (warn) {
    return {
      label: "Needs Improvement",
      cls: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
      text: "text-amber-600 dark:text-amber-400",
    };
  }
  return {
    label: "Poor",
    cls: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
    text: "text-rose-600 dark:text-rose-400",
  };
}

function scoreColorClass(score: number | null | undefined): string {
  if (score === null || score === undefined) return "text-slate-400";
  if (score >= 90) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

/**
 * Pillar #2 — Technical SEO & AI Crawlability V3.3 (Ahrefs Master-Detail + Flagship CWV).
 *
 *  VIEW 1 — AUDITED PAGES LIST:
 *   - Single Ahrefs segmented top search bar (strictly domain-locked sitemap combobox + `Inspect Page`).
 *   - Full vertical listing of ALL technically audited pages as wide horizontal Ahrefs cards
 *     (Health Score arc, Core Web Vitals LCP/INP/CLS, Lighthouse Perf/SEO, AI Bots, HTML/TTFB, Schema/Links).
 *
 *  VIEW 2 — FULL TECHNICAL AUDIT DETAIL (Single Scroll):
 *   - Clean header bar: `← All Audited Pages (N)` · Active Page Title & URL · `Re-Audit Live`.
 *   - 6-View Left Sub-Nav unifying all 7 Technical SEO tools, with full Flagship Core Web Vitals
 *     (4 Lighthouse scores, Mobile vs Desktop comparison table, LCP/INP/CLS + FCP/TBT/Speed Index,
 *     and prioritized "What to Improve Next" opportunities with exact affected script/image URLs!).
 */
export function StudioTechnicalV3Workspace({
  connectedSiteUrl,
  sitemapUrls,
  userTier = "free",
  billingEnforced = false,
}: StudioTechnicalV3WorkspaceProps) {
  const apexHost = useMemo(
    () => normalizeApexHost(connectedSiteUrl),
    [connectedSiteUrl],
  );
  const originUrl = useMemo(() => {
    try {
      const withProto = /^https?:\/\//i.test(connectedSiteUrl)
        ? connectedSiteUrl
        : `https://${connectedSiteUrl}`;
      return new URL(withProto).origin;
    } catch {
      return apexHost ? `https://${apexHost}` : "https://example.com";
    }
  }, [connectedSiteUrl, apexHost]);

  const selectableUrls = useMemo<TechnicalSitemapUrlOption[]>(() => {
    if (sitemapUrls.length > 0) return sitemapUrls;
    if (connectedSiteUrl) return [{ url: connectedSiteUrl, title: apexHost || "Homepage" }];
    return [];
  }, [sitemapUrls, connectedSiteUrl, apexHost]);

  const [viewMode, setViewMode] = useState<"list" | "detail">("list");
  const [activeView, setActiveView] = useState<TechnicalSubView>("overview");
  const [selectedUrl, setSelectedUrl] = useState<string>("");
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [pickerSearch, setPickerSearch] = useState<string>("");
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const [apiError, setApiError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [cachedFlag, setCachedFlag] = useState<boolean>(false);
  const [report, setReport] = useState<TechnicalAuditReportV2 | null>(null);
  const [history, setHistory] = useState<
    StudioAuditHistoryEntry<TechnicalAuditReportV2>[]
  >([]);

  const [cwvStrategy, setCwvStrategy] = useState<"mobile" | "desktop">("mobile");
  const [linkFilter, setLinkFilter] = useState<"all" | "broken" | "internal" | "external">("all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Interactive generators (unifying all 7 Technical SEO tools)
  const [allowAiSearchBots, setAllowAiSearchBots] = useState<boolean>(true);
  const [allowAiTrainingBots, setAllowAiTrainingBots] = useState<boolean>(false);
  const [redirectFormat, setRedirectFormat] = useState<
    "cloudflare" | "nginx" | "apache" | "vercel"
  >("cloudflare");
  const [redirectFrom, setRedirectFrom] = useState<string>("/old-page");
  const [redirectTo, setRedirectTo] = useState<string>("/new-page");
  const [hreflangPairs, setHreflangPairs] = useState<string>(
    `en-US,${originUrl}/\nen-GB,${originUrl}/uk/\nx-default,${originUrl}/`,
  );
  const [schemaPasteInput, setSchemaPasteInput] = useState<string>("");
  const [schemaValidationResult, setSchemaValidationResult] = useState<{
    valid: boolean;
    message: string;
    types: string[];
  } | null>(null);
  const [freeGeneratorsUsed, setFreeGeneratorsUsed] = useState<number>(0);

  useEffect(() => {
    if (!pickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [pickerOpen]);

  // Hydrate Technical History List on mount
  useEffect(() => {
    if (!connectedSiteUrl) return;
    const localHistory = readLocalAuditHistory<TechnicalAuditReportV2>(
      "technical",
      connectedSiteUrl,
    );
    if (localHistory.length > 0) {
      setHistory(localHistory);
      setSelectedUrl(localHistory[0]!.pageUrl);
    } else if (selectableUrls.length > 0) {
      setSelectedUrl(selectableUrls[0]!.url);
    }
  }, [connectedSiteUrl, selectableUrls]);

  const filteredSitemapOptions = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return selectableUrls.slice(0, 120);
    return selectableUrls
      .filter(
        (u) =>
          u.url.toLowerCase().includes(q) || u.title.toLowerCase().includes(q),
      )
      .slice(0, 120);
  }, [selectableUrls, pickerSearch]);

  const isFreeGated = billingEnforced && userTier === "free";

  const { visible: visibleHistory, lockedCount: lockedHistoryCount } = useMemo(
    () => partitionVisibleHistory(history, userTier, billingEnforced),
    [history, userTier, billingEnforced],
  );

  const cwvOpportunitiesPartition = useMemo(() => {
    const items = report?.coreWebVitals.opportunities ?? [];
    if (!isFreeGated) return { visible: items, lockedCount: 0 };
    return partitionVisibleAndLocked(items, FREE_VISIBLE_CWV_OPPORTUNITIES);
  }, [report, isFreeGated]);

  const filteredLinks = useMemo(() => {
    const all = report?.linkChecks ?? [];
    if (linkFilter === "broken") return all.filter((l) => !l.ok);
    if (linkFilter === "internal") return all.filter((l) => l.isInternal);
    if (linkFilter === "external") return all.filter((l) => !l.isInternal);
    return all;
  }, [report, linkFilter]);

  const linksPartition = useMemo(() => {
    if (!isFreeGated) return { visible: filteredLinks, lockedCount: 0 };
    return partitionVisibleAndLocked(filteredLinks, FREE_VISIBLE_LINKS);
  }, [filteredLinks, isFreeGated]);

  const runTechnicalInspection = useCallback(
    async (opts?: { urlOverride?: string; forceRefresh?: boolean }) => {
      const candidate = (opts?.urlOverride ?? selectedUrl).trim();
      const check = assertUrlMatchesConnectedSite(candidate, connectedSiteUrl);
      if ("reason" in check) {
        setApiError(check.reason);
        return;
      }
      setApiError("");
      setSelectedUrl(check.normalizedUrl);
      setViewMode("detail");
      setLoading(true);

      try {
        const res = await fetch("/api/studio/technical-v2", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: check.normalizedUrl,
            connectedSiteUrl,
            syncedSitemapCount: sitemapUrls.length,
            linkSampleLimit: isFreeGated ? 10 : 25,
            includeCwv: true,
            forceRefresh: Boolean(opts?.forceRefresh),
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          cached?: boolean;
          technical?: TechnicalAuditReportV2;
          error?: { message?: string };
        };

        if (!res.ok || !data.ok || !data.technical) {
          setApiError(
            data?.error?.message ||
              "Could not complete Technical SEO inspection. Retry shortly.",
          );
          return;
        }

        setReport(data.technical);
        setCachedFlag(Boolean(data.cached));
        setSelectedUrl(check.normalizedUrl);

        const saved = saveLocalAuditSnapshot<TechnicalAuditReportV2>({
          pillar: "technical",
          connectedSiteUrl,
          pageUrl: check.normalizedUrl,
          pageTitle:
            data.technical.pageTitle || formatShortUrlPath(check.normalizedUrl),
          overallScore: data.technical.overallScore,
          schemaCount: data.technical.schema.types.length,
          pageType: `HTTP ${data.technical.httpStatus || "Err"}`,
          summaryLabel: `${data.technical.prioritizedIssues.length} issue(s)`,
          payload: data.technical,
        });
        setHistory(saved.history);
      } catch {
        setApiError("Network error while running Technical SEO inspection.");
      } finally {
        setLoading(false);
      }
    },
    [selectedUrl, connectedSiteUrl, sitemapUrls.length, isFreeGated],
  );

  const handleOpenHistoryCard = (
    entry: StudioAuditHistoryEntry<TechnicalAuditReportV2>,
  ) => {
    setApiError("");
    setSelectedUrl(entry.pageUrl);
    setReport(entry.payload);
    setCachedFlag(true);
    setViewMode("detail");
  };

  const handleRemoveHistoryCard = (e: React.MouseEvent, pageUrl: string) => {
    e.stopPropagation();
    const remaining = deleteLocalAuditSnapshot<TechnicalAuditReportV2>(
      "technical",
      connectedSiteUrl,
      pageUrl,
    );
    setHistory(remaining);
    if (normalizeHistoryUrl(pageUrl) === normalizeHistoryUrl(selectedUrl)) {
      setReport(null);
      setViewMode("list");
    }
  };

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (isFreeGated) setFreeGeneratorsUsed((n) => n + 1);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  // Active CWV profile (Mobile vs Desktop)
  const activeCwv = useMemo(() => {
    const cwv = report?.coreWebVitals;
    if (!cwv) return null;
    if (cwvStrategy === "desktop" && cwv.desktop) {
      return cwv.desktop;
    }
    return {
      lcpMs: cwv.lcpMs,
      inpMs: cwv.inpMs,
      cls: cwv.cls,
      fcpMs: cwv.fcpMs ?? null,
      tbtMs: cwv.tbtMs ?? null,
      speedIndexMs: cwv.speedIndexMs ?? null,
      performanceScore: cwv.performanceScore,
      accessibilityScore: cwv.accessibilityScore,
      bestPracticesScore: cwv.bestPracticesScore ?? null,
      seoScore: cwv.seoScore,
    };
  }, [report, cwvStrategy]);

  const generatedRobotsTxt = useMemo(() => {
    return [
      "# Generated by DoItWithAI Studio Technical SEO",
      "User-agent: *",
      "Allow: /",
      "",
      `# AI Search Crawlers (${allowAiSearchBots ? "Allowed" : "Disallowed"})`,
      "User-agent: OAI-SearchBot",
      allowAiSearchBots ? "Allow: /" : "Disallow: /",
      "User-agent: Claude-SearchBot",
      allowAiSearchBots ? "Allow: /" : "Disallow: /",
      "User-agent: PerplexityBot",
      allowAiSearchBots ? "Allow: /" : "Disallow: /",
      "",
      `# AI Training Crawlers (${allowAiTrainingBots ? "Allowed" : "Disallowed"})`,
      "User-agent: GPTBot",
      allowAiTrainingBots ? "Allow: /" : "Disallow: /",
      "User-agent: Google-Extended",
      allowAiTrainingBots ? "Allow: /" : "Disallow: /",
      "",
      `Sitemap: ${report?.sitemap.detectedUrl || `${originUrl}/sitemap.xml`}`,
    ].join("\n");
  }, [allowAiSearchBots, allowAiTrainingBots, report, originUrl]);

  const generatedSitemapXml = useMemo(() => {
    const urls = (sitemapUrls.length > 0
      ? sitemapUrls.slice(0, 25).map((u) => u.url)
      : [selectedUrl || originUrl]
    ).filter(Boolean);
    const today = new Date().toISOString().slice(0, 10);
    const body = urls
      .map(
        (u) =>
          `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`,
      )
      .join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
  }, [sitemapUrls, selectedUrl, originUrl]);

  const generatedRedirectRule = useMemo(() => {
    const src = redirectFrom.trim() || "/old-page";
    const dst = redirectTo.trim() || "/new-page";
    if (redirectFormat === "cloudflare") return `${src} ${dst} 301`;
    if (redirectFormat === "nginx") return `rewrite ^${src}$ ${dst} permanent;`;
    if (redirectFormat === "apache") return `Redirect 301 ${src} ${dst}`;
    return JSON.stringify(
      { redirects: [{ source: src, destination: dst, permanent: true }] },
      null,
      2,
    );
  }, [redirectFormat, redirectFrom, redirectTo]);

  const generatedHreflangTags = useMemo(() => {
    return hreflangPairs
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [lang, href] = line.split(",").map((s) => s.trim());
        if (!lang || !href) return "";
        return `<link rel="alternate" hreflang="${lang}" href="${href}" />`;
      })
      .filter(Boolean)
      .join("\n");
  }, [hreflangPairs]);

  const handleValidateSchema = () => {
    const raw = (schemaPasteInput || report?.schema.generatedGraphJsonLd || "").trim();
    if (!raw) {
      setSchemaValidationResult({
        valid: false,
        message: "Paste a JSON-LD snippet or run an inspection first.",
        types: [],
      });
      return;
    }
    try {
      const parsed = JSON.parse(raw) as unknown;
      const foundTypes = new Set<string>();
      const walk = (node: unknown) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) {
          node.forEach(walk);
          return;
        }
        const rec = node as Record<string, unknown>;
        if (typeof rec["@type"] === "string") foundTypes.add(rec["@type"]);
        if (Array.isArray(rec["@graph"])) rec["@graph"].forEach(walk);
      };
      walk(parsed);
      setSchemaValidationResult({
        valid: true,
        message:
          foundTypes.size > 0
            ? `Valid JSON-LD syntax with ${foundTypes.size} Schema.org entity type(s): ${Array.from(foundTypes).join(", ")}.`
            : "Valid JSON syntax, but no @type property was detected.",
        types: Array.from(foundTypes),
      });
    } catch (err) {
      setSchemaValidationResult({
        valid: false,
        message:
          err instanceof Error ? `Invalid JSON-LD: ${err.message}` : "Invalid JSON-LD syntax.",
        types: [],
      });
    }
  };

  const navItems: Array<{
    id: TechnicalSubView;
    label: string;
    icon: React.ComponentType<{ size?: string | number; className?: string }>;
    badge?: string;
  }> = [
    {
      id: "overview",
      label: "Overview",
      icon: Activity,
      badge: report ? `${report.overallScore}` : undefined,
    },
    {
      id: "cwv",
      label: "Core Web Vitals",
      icon: Gauge,
      badge:
        report?.coreWebVitals.performanceScore !== null &&
        report?.coreWebVitals.performanceScore !== undefined
          ? `${report.coreWebVitals.performanceScore}`
          : undefined,
    },
    {
      id: "crawlability",
      label: "Crawlability & AI Bots",
      icon: Bot,
    },
    {
      id: "redirects",
      label: "HTTP & Redirects",
      icon: Route,
      badge: report ? `${report.httpStatus || "Err"}` : undefined,
    },
    {
      id: "schema",
      label: "Structured Data",
      icon: Braces,
      badge: report ? `${report.schema.types.length}` : undefined,
    },
    {
      id: "links-hreflang",
      label: "Links & Hreflang",
      icon: Link2,
      badge: report ? `${report.linkChecks.length}` : undefined,
    },
  ];

  const generatorLocked = isFreeGated && freeGeneratorsUsed >= 1;

  return (
    <div
      data-testid="studio-technical-v3-workspace"
      className="space-y-5 text-slate-900 dark:text-slate-100"
    >
      {/* =====================================================================
          VIEW 1: AHREFS-STYLE AUDITED TECHNICAL PAGES LIST
          ===================================================================== */}
      {viewMode === "list" ? (
        <>
          {/* Single Segmented Ahrefs Top Bar */}
          <section aria-label="Technical inspection selector">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runTechnicalInspection({ forceRefresh: false });
              }}
              className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-sm dark:border-white/[0.1] dark:bg-[#181C24] lg:flex-row lg:items-stretch lg:divide-x lg:divide-slate-200 dark:lg:divide-white/[0.08]"
            >
              <div className="flex items-center gap-2 border-b border-slate-200 px-3.5 py-2.5 text-xs dark:border-white/[0.08] lg:border-b-0">
                <ShieldCheck size={14} className="shrink-0 text-emerald-500" />
                <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {apexHost || "Not connected"}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-slate-500 dark:bg-white/[0.07] dark:text-slate-400">
                  {selectableUrls.length}
                </span>
              </div>

              <div
                ref={pickerRef}
                className="relative min-w-0 flex-1 border-b border-slate-200 dark:border-white/[0.08] lg:border-b-0"
              >
                <button
                  type="button"
                  aria-expanded={pickerOpen}
                  aria-haspopup="listbox"
                  onClick={() => setPickerOpen((open) => !open)}
                  className="flex h-11 w-full items-center justify-between gap-2 px-3.5 text-left text-xs font-medium text-slate-900 transition hover:bg-slate-50/70 focus:outline-none dark:text-white dark:hover:bg-white/[0.03]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Globe size={13} className="shrink-0 text-slate-400" />
                    <span className="truncate font-mono">
                      {selectedUrl
                        ? formatShortUrlPath(selectedUrl)
                        : "Choose a page from your connected sitemap…"}
                    </span>
                  </span>
                  <ChevronDown
                    size={14}
                    className={`shrink-0 text-slate-400 transition ${pickerOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {pickerOpen ? (
                  <div className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-white/15 dark:bg-[#181C24]">
                    <div className="relative border-b border-slate-200 p-2 dark:border-white/[0.08]">
                      <Search
                        size={13}
                        className="pointer-events-none absolute left-4 top-4 text-slate-400"
                      />
                      <input
                        type="text"
                        autoFocus
                        value={pickerSearch}
                        onChange={(e) => setPickerSearch(e.target.value)}
                        placeholder={`Filter ${selectableUrls.length} synced URLs on ${apexHost}…`}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
                      />
                    </div>
                    <ul
                      role="listbox"
                      className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.05]"
                    >
                      {filteredSitemapOptions.length === 0 ? (
                        <li className="px-4 py-4 text-center text-xs text-slate-500">
                          No matching pages in sitemap.
                        </li>
                      ) : (
                        filteredSitemapOptions.map((opt) => (
                          <li key={opt.url}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUrl(opt.url);
                                setPickerOpen(false);
                                setPickerSearch("");
                              }}
                              className="flex w-full flex-col px-3.5 py-2 text-left transition hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                            >
                              <span className="truncate font-mono text-xs font-semibold">
                                {formatShortUrlPath(opt.url)}
                              </span>
                              {opt.title ? (
                                <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                  {opt.title}
                                </span>
                              ) : null}
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                ) : null}
              </div>

              <div className="p-1.5">
                <button
                  type="submit"
                  disabled={loading || !selectedUrl}
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#3B5BDB] px-5 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF] dark:hover:bg-[#3B5BDB] lg:h-full"
                >
                  {loading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Inspecting…</span>
                    </>
                  ) : (
                    <>
                      <Gauge size={14} />
                      <span>Inspect Page</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {apiError ? (
              <div className="mt-3">
                <StudioErrorAlert
                  code="UPSTREAM_UNAVAILABLE"
                  message={apiError}
                  retryable
                  onRetry={() => void runTechnicalInspection({ forceRefresh: true })}
                />
              </div>
            ) : null}
          </section>

          {/* ALL Technically Audited Pages — Full-Width Ahrefs Horizontal Cards */}
          <section
            data-testid="technical-history-list"
            aria-label="Technical Audit History"
            className="space-y-3"
          >
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <History size={15} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Inspected Pages ({history.length})
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Click any card to open Core Web Vitals, AI Bots, Redirects &amp; Schema ($0)
              </span>
            </div>

            {visibleHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-white/15 dark:bg-[#181C24]">
                <Gauge
                  size={24}
                  className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]"
                />
                <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                  No Technical Audits Yet
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                  Pick any URL from your connected sitemap above and click{" "}
                  <strong>Inspect Page</strong> to run Core Web Vitals, AI Bot
                  Crawlability, HTTP Redirects, Schema, and Broken Link checks.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleHistory.map((item) => {
                  const rep = item.payload;
                  const cwv = rep?.coreWebVitals;
                  const brokenCount =
                    rep?.linkChecks?.filter((l) => !l.ok).length ?? 0;
                  const allowedBots =
                    rep?.robotsTxt?.aiBotPolicies?.filter(
                      (b) => b.status !== "blocked",
                    ).length ?? 0;
                  const totalBots = rep?.robotsTxt?.aiBotPolicies?.length ?? 7;

                  return (
                    <article
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpenHistoryCard(item)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleOpenHistoryCard(item);
                        }
                      }}
                      className="group cursor-pointer rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-[#3B5BDB]/60 dark:border-white/[0.1] dark:bg-[#181C24] dark:hover:border-[#4F6BFF]/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-semibold tracking-tight text-slate-900 group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#8BA3FF]">
                              {item.pageTitle ||
                                rep?.pageTitle ||
                                formatShortUrlPath(item.pageUrl)}
                            </h3>
                            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                              HTTP {rep?.httpStatus || 200}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {item.pageUrl}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <Clock size={11} />
                            {formatRelativeAuditTime(item.auditedAtIso)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition group-hover:border-[#3B5BDB] group-hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:group-hover:border-[#4F6BFF] dark:group-hover:text-[#8BA3FF]">
                            <span>Open Audit</span>
                            <ArrowRight size={12} />
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${formatShortUrlPath(item.pageUrl)}`}
                            onClick={(e) => handleRemoveHistoryCard(e, item.pageUrl)}
                            className="rounded-md p-1.5 text-slate-400 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* 6-Column Ahrefs Horizontal Technical Strip */}
                      <div className="grid grid-cols-2 divide-y divide-slate-200 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0 dark:divide-white/[0.08]">
                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Technical Score
                          </p>
                          <div className="mt-1.5 flex items-center gap-2">
                            <AhrefsTechnicalArc score={item.overallScore} />
                            <span className="text-xl font-bold tabular-nums">
                              {item.overallScore}
                            </span>
                          </div>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Core Web Vitals
                          </p>
                          <p className="mt-1.5 text-xs font-semibold tabular-nums">
                            LCP{" "}
                            {cwv?.lcpMs !== null && cwv?.lcpMs !== undefined
                              ? `${(cwv.lcpMs / 1000).toFixed(2)}s`
                              : "—"}
                          </p>
                          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
                            INP {cwv?.inpMs ?? "—"}ms · CLS {cwv?.cls ?? "—"}
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Lighthouse Perf / SEO
                          </p>
                          <p className="mt-1.5 text-lg font-bold tabular-nums">
                            <span className={scoreColorClass(cwv?.performanceScore)}>
                              {cwv?.performanceScore ?? "—"}
                            </span>
                            <span className="mx-1 text-xs font-normal text-slate-400">
                              /
                            </span>
                            <span className={scoreColorClass(cwv?.seoScore)}>
                              {cwv?.seoScore ?? "—"}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {cwv?.source === "crux"
                              ? "CrUX + PSI"
                              : cwv?.source === "pagespeed"
                                ? "Lighthouse Lab"
                                : "Synthetic DOM"}
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Crawl &amp; AI Bots
                          </p>
                          <p className="mt-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            {rep?.isIndexable ? "Indexable" : "Blocked"}
                          </p>
                          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
                            {allowedBots}/{totalBots} bots open
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            HTML &amp; TTFB
                          </p>
                          <p className="mt-1.5 text-sm font-bold tabular-nums">
                            {rep ? `${Math.round(rep.htmlBytes / 1024)} KB` : "—"}
                          </p>
                          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">
                            {rep ? `${rep.ttfbMs}ms TTFB` : "—"}
                          </p>
                        </div>

                        <div className="px-4 py-3.5">
                          <p className="text-[11px] font-medium text-slate-500">
                            Schema &amp; Links
                          </p>
                          <p className="mt-1.5 text-sm font-bold tabular-nums">
                            {rep?.schema?.types?.length ?? 0} schema
                          </p>
                          <p
                            className={`mt-0.5 text-[11px] font-medium tabular-nums ${
                              brokenCount > 0 ? "text-rose-500" : "text-emerald-500"
                            }`}
                          >
                            {brokenCount} broken link{brokenCount === 1 ? "" : "s"}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {lockedHistoryCount > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Lock size={13} />+{lockedHistoryCount} older technical snapshots
                  locked on Free plan
                </span>
                <a
                  href="/pricing"
                  className="rounded-md bg-amber-500 px-3 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400"
                >
                  Upgrade to Pro Creator
                </a>
              </div>
            ) : null}
          </section>
        </>
      ) : (
        /* =====================================================================
           VIEW 2: FULL TECHNICAL AUDIT DETAIL (6-VIEW LEFT SUB-NAV, SINGLE SCROLL)
           ===================================================================== */
        <div data-testid="technical-detail-view" className="space-y-4">
          {/* Breadcrumb + Re-Audit Live Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-white/[0.08] dark:bg-[#181C24]">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:hover:border-[#4F6BFF]"
              >
                <ArrowLeft size={13} />
                <span>All Inspected Pages ({history.length})</span>
              </button>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {report?.pageTitle || formatShortUrlPath(selectedUrl)}
                </p>
                <a
                  href={selectedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-full items-center gap-1 truncate font-mono text-[11px] text-slate-500 hover:text-[#3B5BDB]"
                >
                  <span className="truncate">{selectedUrl}</span>
                  <ArrowUpRight size={10} className="shrink-0" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {report ? (
                <span className="hidden text-[11px] text-slate-500 sm:inline-flex sm:items-center sm:gap-1">
                  <Clock size={11} />
                  {cachedFlag ? "Restored ($0)" : "Fresh crawl"} ·{" "}
                  {formatRelativeAuditTime(report.auditedAtIso)}
                </span>
              ) : null}
              <button
                type="button"
                disabled={loading}
                onClick={() => void runTechnicalInspection({ forceRefresh: true })}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#3B5BDB] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#4F6BFF]"
              >
                <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
                <span>{loading ? "Inspecting…" : "Re-Audit Live"}</span>
              </button>
            </div>
          </div>

          {apiError ? (
            <StudioErrorAlert
              code="UPSTREAM_UNAVAILABLE"
              message={apiError}
              retryable
              onRetry={() => void runTechnicalInspection({ forceRefresh: true })}
            />
          ) : null}

          {loading && !report ? (
            <div className="flex items-center gap-3 rounded-xl border border-[#3B5BDB]/30 bg-white p-6 text-xs dark:bg-[#181C24]">
              <Loader2 size={18} className="animate-spin text-[#3B5BDB]" />
              <span>
                Running Core Web Vitals, 4-category Lighthouse diagnostics,
                robots.txt AI Bot Matrix, HTTP redirects, JSON-LD schema, and live
                link checks…
              </span>
            </div>
          ) : null}

          {/* 6-View Left Sub-Nav + Right Content Surface */}
          <div className="grid gap-5 lg:grid-cols-12">
            <aside aria-label="Technical SEO sections" className="lg:col-span-3">
              <nav className="sticky top-4 space-y-1 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-white/[0.08] dark:bg-[#181C24]">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveView(item.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition ${
                        active
                          ? "bg-[#3B5BDB] text-white dark:bg-[#4F6BFF]"
                          : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.05]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 truncate">
                        <Icon size={14} className="shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge ? (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </nav>
            </aside>

            <main className="min-w-0 space-y-5 lg:col-span-9">
              {/* VIEW 1: OVERVIEW */}
              {activeView === "overview" && report ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-white/[0.08] dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="p-4">
                      <p className="text-[11px] font-medium text-slate-500">Technical Score</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <AhrefsTechnicalArc score={report.overallScore} />
                        <span className="text-2xl font-bold tabular-nums">{report.overallScore}</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] font-medium text-slate-500">Performance / SEO</p>
                      <p className="mt-1.5 text-xl font-bold tabular-nums">
                        <span className={scoreColorClass(report.coreWebVitals.performanceScore)}>
                          {report.coreWebVitals.performanceScore ?? "—"}
                        </span>
                        <span className="mx-1 text-xs font-normal text-slate-400">/</span>
                        <span className={scoreColorClass(report.coreWebVitals.seoScore)}>
                          {report.coreWebVitals.seoScore ?? "—"}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveView("cwv")}
                        className="mt-0.5 text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
                      >
                        Open Core Web Vitals →
                      </button>
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] font-medium text-slate-500">HTML &amp; TTFB</p>
                      <p className="mt-1.5 text-lg font-bold tabular-nums">
                        {Math.round(report.htmlBytes / 1024)} KB
                      </p>
                      <p className="text-[11px] tabular-nums text-slate-500">
                        {report.ttfbMs}ms TTFB · {report.domNodes?.toLocaleString() ?? "—"} DOM
                      </p>
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] font-medium text-slate-500">Indexability</p>
                      <p className="mt-1.5 text-base font-bold text-emerald-600 dark:text-emerald-400">
                        {report.isIndexable ? "Indexable" : "Blocked"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        HTTP {report.httpStatus} · {report.canonicalMatchesSelf ? "Canonical OK" : "Check canonical"}
                      </p>
                    </div>
                  </div>

                  {/* Prioritized Issues Table */}
                  <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                      <h3 className="text-sm font-semibold">Prioritized Technical Issues</h3>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {report.prioritizedIssues.length === 0 ? (
                        <p className="flex items-center gap-2 px-5 py-4 text-xs text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={14} />
                          <span>No critical technical crawl blockers detected.</span>
                        </p>
                      ) : (
                        report.prioritizedIssues.map((issue, idx) => (
                          <div key={idx} className="flex items-start gap-3 px-5 py-3.5 text-xs">
                            {issue.severity === "high" ? (
                              <XCircle size={15} className="mt-0.5 shrink-0 text-rose-500" />
                            ) : (
                              <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-500" />
                            )}
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">
                                {issue.title}
                              </p>
                              <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                                {issue.detail}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                </div>
              ) : null}

              {/* VIEW 2: FLAGSHIP CORE WEB VITALS & SPEED (Matches Public Tool Depth!) */}
              {activeView === "cwv" && report && activeCwv ? (
                <div className="space-y-5">
                  <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                      <div>
                        <h3 className="text-sm font-semibold">
                          Core Web Vitals &amp; 4-Category Lighthouse Diagnostics
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {report.coreWebVitals.note}
                        </p>
                      </div>
                      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-[#14171D]">
                        <button
                          type="button"
                          onClick={() => setCwvStrategy("mobile")}
                          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold ${
                            cwvStrategy === "mobile"
                              ? "bg-[#3B5BDB] text-white dark:bg-[#4F6BFF]"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          <Smartphone size={12} />
                          Mobile
                        </button>
                        <button
                          type="button"
                          onClick={() => setCwvStrategy("desktop")}
                          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold ${
                            cwvStrategy === "desktop"
                              ? "bg-[#3B5BDB] text-white dark:bg-[#4F6BFF]"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          <Monitor size={12} />
                          Desktop
                        </button>
                      </div>
                    </div>

                    {cwvStrategy === "desktop" && isFreeGated ? (
                      <div className="p-5">
                        <StudioUpgradeBlurOverlay
                          title="Unlock Desktop Core Web Vitals & Mobile vs. Desktop Comparison"
                          description="Compare Mobile and Desktop Lighthouse scores, LCP/INP/CLS, and script bottlenecks side by side."
                          badgeText="Pro Creator"
                        />
                      </div>
                    ) : (
                      <div className="space-y-6 p-5">
                        {/* 4 Lighthouse Category Score Cards */}
                        <div className="grid grid-cols-2 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-white/[0.08] dark:border-white/[0.08]">
                          {[
                            { label: "Performance", score: activeCwv.performanceScore },
                            { label: "Accessibility", score: activeCwv.accessibilityScore },
                            { label: "Best Practices", score: activeCwv.bestPracticesScore },
                            { label: "SEO", score: activeCwv.seoScore },
                          ].map((cat) => (
                            <div key={cat.label} className="p-4 text-center">
                              <p className={`text-2xl font-bold tabular-nums ${scoreColorClass(cat.score)}`}>
                                {cat.score ?? "—"}
                              </p>
                              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                {cat.label}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Core Web Vitals Trio (LCP, INP, CLS) */}
                        <div className="grid gap-3 sm:grid-cols-3">
                          {[
                            {
                              key: "lcp" as const,
                              title: "Loading (LCP)",
                              target: "Good <= 2.5s",
                              val: activeCwv.lcpMs,
                              display:
                                activeCwv.lcpMs !== null
                                  ? `${(activeCwv.lcpMs / 1000).toFixed(2)} s`
                                  : "N/A",
                            },
                            {
                              key: "inp" as const,
                              title: "Responsiveness (INP)",
                              target: "Good <= 200ms",
                              val: activeCwv.inpMs,
                              display:
                                activeCwv.inpMs !== null ? `${activeCwv.inpMs} ms` : "N/A",
                            },
                            {
                              key: "cls" as const,
                              title: "Visual Stability (CLS)",
                              target: "Good <= 0.10",
                              val: activeCwv.cls,
                              display:
                                activeCwv.cls !== null ? String(activeCwv.cls) : "N/A",
                            },
                          ].map((m) => {
                            const badge = cwvStatusBadge(m.key, m.val);
                            return (
                              <div
                                key={m.key}
                                className="rounded-xl border border-slate-200 p-4 dark:border-white/[0.08] dark:bg-[#14171D]/60"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold">{m.title}</span>
                                  <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                                    {badge.label}
                                  </span>
                                </div>
                                <p className={`mt-2 text-2xl font-bold tabular-nums ${badge.text}`}>
                                  {m.display}
                                </p>
                                <p className="mt-1 text-[11px] text-slate-500">{m.target}</p>
                              </div>
                            );
                          })}
                        </div>

                        {/* Mobile vs Desktop Comparison Table */}
                        {report.coreWebVitals.desktop ? (
                          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08]">
                            <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs font-semibold dark:border-white/[0.08] dark:bg-[#14171D]">
                              Compare Mobile &amp; Desktop Diagnostics
                            </div>
                            <table className="w-full divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.06]">
                              <thead className="text-[11px] uppercase tracking-wider text-slate-500">
                                <tr>
                                  <th className="px-4 py-2">Measurement</th>
                                  <th className="px-4 py-2">Mobile</th>
                                  <th className="px-4 py-2">Desktop</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-white/[0.05]">
                                {[
                                  {
                                    label: "Performance Score",
                                    m: report.coreWebVitals.performanceScore ?? "—",
                                    d: report.coreWebVitals.desktop.performanceScore ?? "—",
                                  },
                                  {
                                    label: "Largest Contentful Paint (LCP)",
                                    m: report.coreWebVitals.lcpMs ? `${(report.coreWebVitals.lcpMs / 1000).toFixed(2)} s` : "—",
                                    d: report.coreWebVitals.desktop.lcpMs ? `${(report.coreWebVitals.desktop.lcpMs / 1000).toFixed(2)} s` : "—",
                                  },
                                  {
                                    label: "First Contentful Paint (FCP)",
                                    m: report.coreWebVitals.fcpMs ? `${(report.coreWebVitals.fcpMs / 1000).toFixed(2)} s` : "—",
                                    d: report.coreWebVitals.desktop.fcpMs ? `${(report.coreWebVitals.desktop.fcpMs / 1000).toFixed(2)} s` : "—",
                                  },
                                  {
                                    label: "Total Blocking Time (TBT)",
                                    m: report.coreWebVitals.tbtMs !== undefined && report.coreWebVitals.tbtMs !== null ? `${report.coreWebVitals.tbtMs} ms` : "—",
                                    d: report.coreWebVitals.desktop.tbtMs !== null ? `${report.coreWebVitals.desktop.tbtMs} ms` : "—",
                                  },
                                  {
                                    label: "Speed Index",
                                    m: report.coreWebVitals.speedIndexMs ? `${(report.coreWebVitals.speedIndexMs / 1000).toFixed(2)} s` : "—",
                                    d: report.coreWebVitals.desktop.speedIndexMs ? `${(report.coreWebVitals.desktop.speedIndexMs / 1000).toFixed(2)} s` : "—",
                                  },
                                ].map((row) => (
                                  <tr key={row.label}>
                                    <td className="px-4 py-2.5 font-medium">{row.label}</td>
                                    <td className="px-4 py-2.5 font-semibold">{row.m}</td>
                                    <td className="px-4 py-2.5 font-semibold">{row.d}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : null}

                        {/* What to Improve Next (With Exact Affected Script & Image URLs!) */}
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            What to Improve Next (Prioritized Opportunities)
                          </h4>
                          <div className="mt-2.5 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 dark:divide-white/[0.08] dark:border-white/[0.08]">
                            {cwvOpportunitiesPartition.visible.length === 0 ? (
                              <p className="px-4 py-4 text-xs text-emerald-600 dark:text-emerald-400">
                                No major render-blocking scripts, unsized images, or TTFB bottlenecks detected.
                              </p>
                            ) : (
                              cwvOpportunitiesPartition.visible.map((opp, idx) => (
                                <div key={opp.id} className="p-4 text-xs">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="font-semibold text-slate-900 dark:text-white">
                                      {idx + 1}. {opp.title}
                                    </p>
                                    {opp.displayValue ? (
                                      <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                                        {opp.displayValue}
                                      </span>
                                    ) : null}
                                  </div>
                                  {opp.suggestedStep ? (
                                    <p className="mt-1.5 text-slate-600 dark:text-slate-300">
                                      <strong className="text-slate-900 dark:text-white">
                                        Suggested next step:
                                      </strong>{" "}
                                      {opp.suggestedStep}
                                    </p>
                                  ) : null}
                                  {opp.topResources.length > 0 ? (
                                    <ul className="mt-2 space-y-1 rounded-lg bg-slate-50 p-2.5 font-mono text-[11px] text-slate-600 dark:bg-[#14171D] dark:text-slate-400">
                                      {opp.topResources.map((u) => (
                                        <li key={u} className="truncate">
                                          • {u}
                                        </li>
                                      ))}
                                    </ul>
                                  ) : null}
                                </div>
                              ))
                            )}
                          </div>

                          {cwvOpportunitiesPartition.lockedCount > 0 ? (
                            <div className="mt-3">
                              <StudioUpgradeBlurOverlay
                                title="Unlock All Prioritized Speed Fix Opportunities"
                                description="Reveal every render-blocking script, unsized image, and asset URL impacting Core Web Vitals."
                                badgeText="Pro Creator"
                                lockedCount={cwvOpportunitiesPartition.lockedCount}
                              />
                            </div>
                          ) : null}
                        </div>
                      </div>
                    )}
                  </section>
                </div>
              ) : null}

              {/* VIEW 3: CRAWLABILITY, AI BOTS, ROBOTS.TXT & SITEMAP XML */}
              {activeView === "crawlability" && report ? (
                <div className="space-y-5">
                  <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                      <h3 className="text-sm font-semibold">
                        AI Crawler &amp; Search Bot Policy Matrix (Live robots.txt)
                      </h3>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {report.robotsTxt.aiBotPolicies.map((row) => (
                        <div
                          key={row.bot}
                          className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                        >
                          <div>
                            <span className="font-mono font-semibold">{row.bot}</span>
                            <span className="ml-2 text-[11px] text-slate-500">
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
                  </section>

                  {generatorLocked ? (
                    <StudioUpgradeBlurOverlay
                      title="Unlock Unlimited Technical Code Generators"
                      description="Generate tailored robots.txt AI policies, XML Sitemaps, Redirect rules, @graph Schema, and Hreflang tags."
                      badgeText="Pro Creator"
                    />
                  ) : (
                    <div className="grid gap-5 lg:grid-cols-2">
                      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold">Robots.txt Generator</h3>
                          <button
                            type="button"
                            onClick={() => handleCopy("robots", generatedRobotsTxt)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10"
                          >
                            {copiedKey === "robots" ? <Check size={11} /> : <Copy size={11} />}
                            {copiedKey === "robots" ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-3 text-xs">
                          <label className="inline-flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={allowAiSearchBots}
                              onChange={(e) => setAllowAiSearchBots(e.target.checked)}
                            />
                            Allow AI Search
                          </label>
                          <label className="inline-flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={allowAiTrainingBots}
                              onChange={(e) => setAllowAiTrainingBots(e.target.checked)}
                            />
                            Allow AI Training
                          </label>
                        </div>
                        <pre className="mt-3 max-h-56 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                          {generatedRobotsTxt}
                        </pre>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold">Sitemap XML Generator</h3>
                          <button
                            type="button"
                            onClick={() => handleCopy("sitemap", generatedSitemapXml)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10"
                          >
                            {copiedKey === "sitemap" ? <Check size={11} /> : <Copy size={11} />}
                            {copiedKey === "sitemap" ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <pre className="mt-3 max-h-56 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                          {generatedSitemapXml}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}

              {/* VIEW 4: ENRICHED HTTP, INDEXABILITY, HEADERS & REDIRECTS */}
              {activeView === "redirects" && report ? (
                <div className="space-y-5">
                  {/* Indexability & Canonical Diagnostics Table */}
                  <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                      <h3 className="text-sm font-semibold">
                        Indexability, Canonical &amp; HTTP Header Diagnostics
                      </h3>
                    </div>
                    <div className="divide-y divide-slate-100 text-xs dark:divide-white/[0.06]">
                      {[
                        {
                          label: "Final Status & Protocol",
                          value: `HTTP ${report.httpStatus} · ${report.httpsEnabled ? "HTTPS" : "HTTP"} · ${report.ttfbMs}ms TTFB`,
                          ok: report.httpStatus === 200 && report.httpsEnabled,
                        },
                        {
                          label: "Canonical URL",
                          value: report.canonicalUrl || "Missing <link rel='canonical'>",
                          ok: Boolean(report.canonicalUrl && report.canonicalMatchesSelf),
                        },
                        {
                          label: "Meta Robots & X-Robots-Tag",
                          value: `${report.metaRobots}${report.xRobotsTag ? ` · Header: ${report.xRobotsTag}` : ""}`,
                          ok: report.isIndexable,
                        },
                        {
                          label: "Mobile Viewport & HTML Lang",
                          value: `${report.viewportConfigured ? "Viewport OK" : "Missing viewport"} · lang="${report.htmlLang || "unset"}" · ${report.hreflangCount} hreflang`,
                          ok: report.viewportConfigured && Boolean(report.htmlLang),
                        },
                        {
                          label: "Security Headers (HSTS / X-Content-Type / X-Frame / CSP)",
                          value: `${report.securityHeaders.hsts ? "HSTS ✓" : "HSTS ✗"} · ${report.securityHeaders.xContentTypeOptions ? "NoSniff ✓" : "NoSniff ✗"} · ${report.securityHeaders.xFrameOptions ? "X-Frame ✓" : "X-Frame ✗"} · ${report.securityHeaders.csp ? "CSP ✓" : "CSP ✗"}`,
                          ok: report.securityHeaders.hsts && report.securityHeaders.xContentTypeOptions,
                        },
                        {
                          label: "Caching & Compression",
                          value: `Cache-Control: ${report.securityHeaders.cacheControl || "not set"} · Encoding: ${report.securityHeaders.contentEncoding || "default"}`,
                          ok: Boolean(report.securityHeaders.cacheControl),
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                        >
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {row.label}
                          </span>
                          <span
                            className={`max-w-lg truncate font-mono text-[11px] ${
                              row.ok
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-amber-600 dark:text-amber-400"
                            }`}
                          >
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Redirect Chain */}
                  <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                      <h3 className="text-sm font-semibold">
                        Hop-by-Hop Redirect Chain ({report.redirectChain.length} hop
                        {report.redirectChain.length === 1 ? "" : "s"})
                      </h3>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {report.redirectChain.map((hop, idx) => (
                        <div
                          key={`${hop.url}-${idx}`}
                          className="flex items-center justify-between gap-2 px-5 py-3 text-xs"
                        >
                          <span className="truncate font-mono text-[11px]">
                            Hop {idx + 1}: {hop.url}
                          </span>
                          <span className="shrink-0 rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                            HTTP {hop.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Redirect Rule Generator */}
                  <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">Redirect Rule Generator</h3>
                      <button
                        type="button"
                        onClick={() => handleCopy("redirect", generatedRedirectRule)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10"
                      >
                        {copiedKey === "redirect" ? <Check size={11} /> : <Copy size={11} />}
                        {copiedKey === "redirect" ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                      <select
                        value={redirectFormat}
                        onChange={(e) =>
                          setRedirectFormat(
                            e.target.value as "cloudflare" | "nginx" | "apache" | "vercel",
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-[#14171D]"
                      >
                        <option value="cloudflare">Cloudflare _redirects</option>
                        <option value="nginx">Nginx rewrite</option>
                        <option value="apache">Apache .htaccess</option>
                        <option value="vercel">Vercel vercel.json</option>
                      </select>
                      <input
                        type="text"
                        value={redirectFrom}
                        onChange={(e) => setRedirectFrom(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-white/10 dark:bg-[#14171D]"
                      />
                      <input
                        type="text"
                        value={redirectTo}
                        onChange={(e) => setRedirectTo(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-white/10 dark:bg-[#14171D]"
                      />
                    </div>
                    <pre className="mt-3 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                      {generatedRedirectRule}
                    </pre>
                  </section>
                </div>
              ) : null}

              {/* VIEW 5: STRUCTURED DATA & SCHEMA */}
              {activeView === "schema" && report ? (
                <div className="grid gap-5 lg:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                    <h3 className="text-sm font-semibold">Structured Data Validator</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Detected entities:{" "}
                      {report.schema.types.length > 0
                        ? report.schema.types.join(", ")
                        : "None detected"}
                    </p>
                    <textarea
                      rows={8}
                      value={schemaPasteInput}
                      onChange={(e) => setSchemaPasteInput(e.target.value)}
                      placeholder="Paste JSON-LD to validate (or click Validate to check the generated @graph)…"
                      className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/10 dark:bg-[#14171D]"
                    />
                    <button
                      type="button"
                      onClick={handleValidateSchema}
                      className="mt-2.5 rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
                    >
                      Validate JSON-LD
                    </button>
                    {schemaValidationResult ? (
                      <p
                        className={`mt-2.5 rounded-lg border px-3 py-2 text-xs ${
                          schemaValidationResult.valid
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                        }`}
                      >
                        {schemaValidationResult.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">
                        Schema Markup Generator (@graph)
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy("schema", report.schema.generatedGraphJsonLd)
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10"
                      >
                        {copiedKey === "schema" ? <Check size={11} /> : <Copy size={11} />}
                        {copiedKey === "schema" ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <pre className="mt-3 max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                      {report.schema.generatedGraphJsonLd}
                    </pre>
                  </div>
                </div>
              ) : null}

              {/* VIEW 6: LINKS & HREFLANG */}
              {activeView === "links-hreflang" && report ? (
                <div className="space-y-5">
                  <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                      <h3 className="text-sm font-semibold">
                        Live Link Health Verifier ({linksPartition.visible.length} shown)
                      </h3>
                      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] dark:border-white/10 dark:bg-[#14171D]">
                        {(["all", "broken", "internal", "external"] as const).map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setLinkFilter(f)}
                            className={`rounded-md px-2.5 py-1 font-semibold capitalize ${
                              linkFilter === f
                                ? "bg-[#3B5BDB] text-white dark:bg-[#4F6BFF]"
                                : "text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {linksPartition.visible.length === 0 ? (
                        <p className="px-5 py-4 text-xs text-slate-500">
                          No links match this filter.
                        </p>
                      ) : (
                        linksPartition.visible.map((link) => (
                          <div
                            key={link.url}
                            className="flex items-center justify-between gap-3 px-5 py-2.5 text-xs"
                          >
                            <span className="truncate font-mono text-[11px]">
                              {link.url}
                            </span>
                            <span
                              className={`shrink-0 rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                                link.ok
                                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                  : "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                              }`}
                            >
                              HTTP {link.status || "Err"}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                    {linksPartition.lockedCount > 0 ? (
                      <div className="border-t border-slate-200 p-5 dark:border-white/[0.08]">
                        <StudioUpgradeBlurOverlay
                          title="Unlock Full 25-Link Live Health Scan"
                          description="Verify up to 25 internal and external links per page for 4xx/5xx errors."
                          badgeText="Pro Creator"
                          lockedCount={linksPartition.lockedCount}
                        />
                      </div>
                    ) : null}
                  </section>

                  <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">Hreflang Generator</h3>
                      <button
                        type="button"
                        onClick={() => handleCopy("hreflang", generatedHreflangTags)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10"
                      >
                        {copiedKey === "hreflang" ? <Check size={11} /> : <Copy size={11} />}
                        {copiedKey === "hreflang" ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      value={hreflangPairs}
                      onChange={(e) => setHreflangPairs(e.target.value)}
                      className="mt-2.5 w-full rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-[11px] dark:border-white/10 dark:bg-[#14171D]"
                    />
                    <pre className="mt-2.5 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                      {generatedHreflangTags}
                    </pre>
                  </section>
                </div>
              ) : null}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
