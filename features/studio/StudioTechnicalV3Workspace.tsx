"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Bot,
  Braces,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Gauge,
  Globe,
  History,
  Link2,
  Lock,
  Monitor,
  RefreshCw,
  Route,
  Search,
  ShieldCheck,
  Smartphone,
  TrendingDown,
  TrendingUp,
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
  formatRelativeAuditTime,
  formatShortUrlPath,
  normalizeHistoryUrl,
  partitionVisibleHistory,
  readLastAuditedUrl,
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

function cwvTone(
  metric: "lcp" | "inp" | "cls",
  val: number | null,
): "good" | "warn" | "poor" | "na" {
  if (val === null) return "na";
  if (metric === "lcp") return val <= 2500 ? "good" : val <= 4000 ? "warn" : "poor";
  if (metric === "inp") return val <= 200 ? "good" : val <= 500 ? "warn" : "poor";
  return val <= 0.1 ? "good" : val <= 0.25 ? "warn" : "poor";
}

function scoreColorClass(score: number | null): string {
  if (score === null) return "text-slate-400";
  if (score >= 90) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

/**
 * Pillar #2 — Technical SEO & AI Crawlability V3 Workspace (/studio/technical).
 *
 * Unifies all 7 existing Technical SEO tools into a crisp 6-view Left Sub-Nav Command Center:
 *  1. Overview & History (Auto-Restore Last Audited URL + Clickable History Cards, never blank!)
 *  2. Core Web Vitals & Speed (CrUX + 4 Lighthouse rings + Mobile/Desktop + exact fix URLs)
 *  3. Crawlability & AI Bots (Live AI Bot Policy Matrix + Robots.txt Generator + Sitemap XML Generator)
 *  4. HTTP, Redirects & Indexability (Redirect Chain + Canonical + Redirect Rule Generator)
 *  5. Structured Data & Schema (Structured Data Validator + @graph Schema Markup Generator)
 *  6. Links & International Hreflang (Live Broken Link Verifier + Hreflang Tag Generator)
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

  const [activeView, setActiveView] = useState<TechnicalSubView>("overview");
  const [selectedUrl, setSelectedUrl] = useState<string>("");
  const [urlFilter, setUrlFilter] = useState<string>("");
  const [domainError, setDomainError] = useState<string>("");
  const [apiError, setApiError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [cachedFlag, setCachedFlag] = useState<boolean>(false);
  const [report, setReport] = useState<TechnicalAuditReportV2 | null>(null);
  const [history, setHistory] = useState<
    StudioAuditHistoryEntry<TechnicalAuditReportV2>[]
  >([]);
  const [cwvStrategy, setCwvStrategy] = useState<"mobile" | "desktop">("mobile");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Interactive Tool States (unifying all 7 Technical SEO tools)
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

  // 1. Auto-Restore Last Audited URL + History Cards on mount (never blank!)
  useEffect(() => {
    if (!connectedSiteUrl) return;
    const localHistory = readLocalAuditHistory<TechnicalAuditReportV2>(
      "technical",
      connectedSiteUrl,
    );
    const lastUrl = readLastAuditedUrl("technical", connectedSiteUrl);

    if (localHistory.length > 0) {
      setHistory(localHistory);
      const matched =
        (lastUrl &&
          localHistory.find(
            (h) => normalizeHistoryUrl(h.pageUrl) === normalizeHistoryUrl(lastUrl),
          )) ||
        localHistory[0];
      if (matched) {
        setSelectedUrl(matched.pageUrl);
        setReport(matched.payload);
        setCachedFlag(true);
        return;
      }
    }

    if (lastUrl) {
      setSelectedUrl(lastUrl);
    } else if (sitemapUrls.length > 0) {
      setSelectedUrl(sitemapUrls[0]!.url);
    } else {
      setSelectedUrl(connectedSiteUrl);
    }
  }, [connectedSiteUrl, sitemapUrls]);

  const filteredSitemapUrls = useMemo(() => {
    const q = urlFilter.trim().toLowerCase();
    if (!q) return sitemapUrls.slice(0, 150);
    return sitemapUrls
      .filter(
        (u) =>
          u.url.toLowerCase().includes(q) || u.title.toLowerCase().includes(q),
      )
      .slice(0, 150);
  }, [sitemapUrls, urlFilter]);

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

  const linksPartition = useMemo(() => {
    const links = report?.linkChecks ?? [];
    if (!isFreeGated) return { visible: links, lockedCount: 0 };
    return partitionVisibleAndLocked(links, FREE_VISIBLE_LINKS);
  }, [report, isFreeGated]);

  const runTechnicalInspection = useCallback(
    async (opts?: { urlOverride?: string; forceRefresh?: boolean }) => {
      const candidate = (opts?.urlOverride ?? selectedUrl).trim();
      const check = assertUrlMatchesConnectedSite(candidate, connectedSiteUrl);
      if ("reason" in check) {
        setDomainError(check.reason);
        return;
      }
      setDomainError("");
      setApiError("");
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
          overallScore: data.technical.overallScore,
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

  const handleSelectHistoryCard = (
    entry: StudioAuditHistoryEntry<TechnicalAuditReportV2>,
  ) => {
    setDomainError("");
    setApiError("");
    setSelectedUrl(entry.pageUrl);
    setReport(entry.payload);
    setCachedFlag(true);
  };

  const handleUrlChange = (next: string) => {
    setSelectedUrl(next);
    if (!next.trim()) {
      setDomainError("");
      return;
    }
    const check = assertUrlMatchesConnectedSite(next, connectedSiteUrl);
    setDomainError("reason" in check ? check.reason : "");
  };

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (isFreeGated) setFreeGeneratorsUsed((n) => n + 1);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  // Generated outputs for the unified 7 Technical SEO tools
  const generatedRobotsTxt = useMemo(() => {
    const lines = [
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
      `# AI Model Training Crawlers (${allowAiTrainingBots ? "Allowed" : "Disallowed"})`,
      "User-agent: GPTBot",
      allowAiTrainingBots ? "Allow: /" : "Disallow: /",
      "User-agent: Google-Extended",
      allowAiTrainingBots ? "Allow: /" : "Disallow: /",
      "",
      `Sitemap: ${report?.sitemap.detectedUrl || `${originUrl}/sitemap.xml`}`,
    ];
    return lines.join("\n");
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
            ? `Valid JSON-LD syntax with ${foundTypes.size} Schema.org entity type(s).`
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
      label: "Overview & History",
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
      {/* 1. Connected-Domain Sitemap Command Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#181C24] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5 dark:border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck size={13} aria-hidden="true" />
              <span>Domain Locked: {apexHost || "Not connected"}</span>
            </span>
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-300">
              7 Technical SEO Tools Unified
            </span>
          </div>
          {report ? (
            <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {cachedFlag ? "Instant cached snapshot ($0)" : "Fresh live inspection"} ·{" "}
              {formatRelativeAuditTime(report.auditedAtIso)}
            </span>
          ) : null}
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Inspect URL from Connected Sitemap
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              {sitemapUrls.length > 0 ? (
                <select
                  aria-label="Connected sitemap URL for technical audit"
                  value={
                    sitemapUrls.some((s) => s.url === selectedUrl) ? selectedUrl : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) handleUrlChange(e.target.value);
                  }}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white dark:focus:border-[#4F6BFF]"
                >
                  <option value="">Choose from {sitemapUrls.length} synced URLs…</option>
                  {filteredSitemapUrls.map((entry) => (
                    <option key={entry.url} value={entry.url}>
                      {formatShortUrlPath(entry.url)}
                      {entry.title ? ` — ${entry.title.slice(0, 50)}` : ""}
                    </option>
                  ))}
                </select>
              ) : null}
              <input
                type="text"
                value={selectedUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder={`https://${apexHost || "yourdomain.com"}/`}
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white dark:focus:border-[#4F6BFF]"
              />
            </div>
            {sitemapUrls.length > 20 ? (
              <div className="relative mt-2">
                <Search
                  size={12}
                  className="pointer-events-none absolute left-2.5 top-2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={urlFilter}
                  onChange={(e) => setUrlFilter(e.target.value)}
                  placeholder="Filter sitemap dropdown…"
                  className="w-full rounded-md border border-slate-200/80 bg-slate-50/70 py-1 pl-7 pr-2.5 text-[11px] text-slate-700 focus:border-[#3B5BDB] focus:outline-none dark:border-white/[0.08] dark:bg-[#14171D]/80 dark:text-slate-200"
                />
              </div>
            ) : null}
          </div>

          <div className="flex items-end gap-2 lg:col-span-4">
            <button
              type="button"
              disabled={loading || Boolean(domainError) || !selectedUrl}
              onClick={() => void runTechnicalInspection({ forceRefresh: false })}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#4F6BFF] dark:hover:bg-[#3B5BDB]"
            >
              <Gauge size={13} aria-hidden="true" />
              <span>{loading ? "Inspecting…" : "Inspect URL"}</span>
            </button>
            <button
              type="button"
              disabled={loading || Boolean(domainError) || !selectedUrl}
              onClick={() => void runTechnicalInspection({ forceRefresh: true })}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-50 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:hover:border-[#4F6BFF]"
            >
              <RefreshCw
                size={13}
                className={loading ? "motion-safe:animate-spin" : ""}
                aria-hidden="true"
              />
              <span>Re-Audit Live</span>
            </button>
          </div>
        </div>

        {domainError ? (
          <p
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            <AlertTriangle size={14} className="shrink-0" aria-hidden="true" />
            <span>{domainError}</span>
          </p>
        ) : null}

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

        {loading ? (
          <div
            role="status"
            className="mt-3 flex items-center gap-2.5 rounded-lg border border-[#3B5BDB]/25 bg-[#3B5BDB]/5 px-3.5 py-2.5 text-xs text-slate-700 dark:border-[#4F6BFF]/30 dark:bg-[#4F6BFF]/10 dark:text-slate-200"
          >
            <RefreshCw
              size={14}
              className="shrink-0 text-[#3B5BDB] motion-safe:animate-spin dark:text-[#4F6BFF]"
              aria-hidden="true"
            />
            <span>
              Checking HTTP redirect hops, Core Web Vitals (CrUX &amp; Lighthouse),
              robots.txt AI bots, JSON-LD schema, and live link health…
            </span>
          </div>
        ) : null}
      </section>

      {/* 2. Auto-Restore + Clickable Technical Audit History Strip */}
      <section
        aria-label="Recent Technical SEO History"
        className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History
              size={15}
              className="text-[#3B5BDB] dark:text-[#4F6BFF]"
              aria-hidden="true"
            />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Technical Audit History &amp; Instant Restore
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Auto-restores last audited URL ($0 cached reload)
          </span>
        </div>

        {visibleHistory.length === 0 ? (
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            Run your first technical inspection above — saved snapshots appear here
            for instant reload without re-fetching.
          </p>
        ) : (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {visibleHistory.map((item) => {
              const isSelected =
                normalizeHistoryUrl(item.pageUrl) ===
                normalizeHistoryUrl(selectedUrl);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectHistoryCard(item)}
                  className={`flex flex-col justify-between rounded-lg border p-3 text-left transition ${
                    isSelected
                      ? "border-[#3B5BDB] bg-[#3B5BDB]/[0.04] ring-1 ring-[#3B5BDB]/25 dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/10"
                      : "border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#14171D] dark:hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-bold tabular-nums ${scoreColorClass(item.overallScore)}`}
                    >
                      {item.overallScore}
                      <span className="text-[10px] font-normal text-slate-400">
                        /100
                      </span>
                    </span>
                    {typeof item.scoreDelta === "number" && item.scoreDelta !== 0 ? (
                      <span
                        className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                          item.scoreDelta > 0
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {item.scoreDelta > 0 ? (
                          <TrendingUp size={10} />
                        ) : (
                          <TrendingDown size={10} />
                        )}
                        {item.scoreDelta > 0 ? `+${item.scoreDelta}` : item.scoreDelta}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 truncate font-mono text-[11px] font-medium text-slate-800 dark:text-slate-100">
                    {formatShortUrlPath(item.pageUrl)}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                    <span className="truncate">{item.pageType || "HTTP 200"}</span>
                    <span className="inline-flex shrink-0 items-center gap-1">
                      <Clock size={10} />
                      {formatRelativeAuditTime(item.auditedAtIso)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {lockedHistoryCount > 0 ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Lock size={13} />+{lockedHistoryCount} older technical snapshots
              locked on Free plan
            </span>
            <a
              href="/pricing"
              className="rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400"
            >
              Upgrade to Pro Creator
            </a>
          </div>
        ) : null}
      </section>

      {/* 3. 6-View Left Sub-Nav Command Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        <aside
          aria-label="Technical SEO views"
          className="lg:col-span-3"
        >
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
          {/* VIEW 1: OVERVIEW & DIAGNOSTICS */}
          {activeView === "overview" && (
            <div className="space-y-5">
              {!report ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-white/15 dark:bg-[#181C24]">
                  <Gauge
                    size={24}
                    className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]"
                  />
                  <h3 className="mt-3 text-sm font-semibold">
                    Inspect Any URL on {apexHost || "Your Connected Site"}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Click Inspect URL above to run Core Web Vitals, AI Bot Matrix,
                    Redirect Chain, Structured Data, and Broken Link diagnostics.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Technical Score
                      </p>
                      <p
                        className={`mt-1 text-2xl font-bold tabular-nums ${scoreColorClass(report.overallScore)}`}
                      >
                        {report.overallScore}
                        <span className="text-xs font-normal text-slate-400">
                          /100
                        </span>
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        HTTP {report.httpStatus || "Err"} · {report.ttfbMs}ms TTFB
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Indexability
                      </p>
                      <p className="mt-1 text-base font-semibold">
                        {report.isIndexable ? "Indexable" : "Blocked (noindex)"}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {report.canonicalMatchesSelf
                          ? "Self-canonical OK"
                          : "Check canonical"}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        HTML Budget
                      </p>
                      <p className="mt-1 text-base font-semibold tabular-nums">
                        {Math.round(report.htmlBytes / 1024)} KB
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Googlebot 2,048 KB cap
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Schema &amp; Links
                      </p>
                      <p className="mt-1 text-base font-semibold tabular-nums">
                        {report.schema.types.length} Schema ·{" "}
                        {report.linkChecks.filter((l) => !l.ok).length} Broken
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {report.linkChecks.length} links checked
                      </p>
                    </div>
                  </div>

                  {/* Prioritized Technical Actions */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                    <h3 className="text-sm font-semibold">
                      Prioritized Technical Issues
                    </h3>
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
                            className="flex items-start gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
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
                              <p className="font-semibold">{issue.title}</p>
                              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                {issue.detail}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Security Headers */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                    <h3 className="text-sm font-semibold">HTTP Security Headers</h3>
                    <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {[
                        { label: "HSTS", ok: report.securityHeaders.hsts },
                        {
                          label: "X-Content-Type",
                          ok: report.securityHeaders.xContentTypeOptions,
                        },
                        {
                          label: "X-Frame-Options",
                          ok: report.securityHeaders.xFrameOptions,
                        },
                        { label: "CSP", ok: report.securityHeaders.csp },
                      ].map((h) => (
                        <div
                          key={h.label}
                          className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                        >
                          <span className="font-medium">{h.label}</span>
                          <span
                            className={
                              h.ok
                                ? "font-semibold text-emerald-600 dark:text-emerald-400"
                                : "text-slate-400"
                            }
                          >
                            {h.ok ? "Active" : "Missing"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* VIEW 2: CORE WEB VITALS & SPEED */}
          {activeView === "cwv" && (
            <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">
                    Core Web Vitals &amp; 4-Category Lighthouse Audit
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {report?.coreWebVitals.note ||
                      "Run an inspection to fetch real CrUX p75 field data and Lighthouse diagnostics."}
                  </p>
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-[#14171D]">
                  <button
                    type="button"
                    onClick={() => setCwvStrategy("mobile")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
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
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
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
                <StudioUpgradeBlurOverlay
                  title="Unlock Desktop Core Web Vitals & Side-by-Side Comparison"
                  description="Compare Mobile vs. Desktop Lighthouse rings, CrUX field metrics, and exact script bottlenecks on every URL."
                  badgeText="Pro Creator"
                />
              ) : (
                <>
                  {/* 4 Lighthouse Rings */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      {
                        label: "Performance",
                        score: report?.coreWebVitals.performanceScore ?? null,
                      },
                      {
                        label: "Accessibility",
                        score: report?.coreWebVitals.accessibilityScore ?? null,
                      },
                      {
                        label: "Best Practices",
                        score: report?.coreWebVitals.bestPracticesScore ?? null,
                      },
                      {
                        label: "SEO",
                        score: report?.coreWebVitals.seoScore ?? null,
                      },
                    ].map((ring) => (
                      <div
                        key={ring.label}
                        className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 text-center dark:border-white/[0.06] dark:bg-[#14171D]"
                      >
                        <p className="text-[11px] font-medium text-slate-500">
                          {ring.label}
                        </p>
                        <p
                          className={`mt-1 text-2xl font-bold tabular-nums ${scoreColorClass(ring.score)}`}
                        >
                          {ring.score !== null ? ring.score : "—"}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* LCP, INP, CLS Cards */}
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      {
                        key: "lcp" as const,
                        label: "LCP (Largest Contentful Paint)",
                        target: "Good <= 2.5s",
                        val: report?.coreWebVitals.lcpMs ?? null,
                        display:
                          report?.coreWebVitals.lcpMs !== null &&
                          report?.coreWebVitals.lcpMs !== undefined
                            ? `${(report.coreWebVitals.lcpMs / 1000).toFixed(2)}s`
                            : "N/A",
                      },
                      {
                        key: "inp" as const,
                        label: "INP / TBT",
                        target: "Good <= 200ms",
                        val: report?.coreWebVitals.inpMs ?? null,
                        display:
                          report?.coreWebVitals.inpMs !== null &&
                          report?.coreWebVitals.inpMs !== undefined
                            ? `${report.coreWebVitals.inpMs}ms`
                            : "N/A",
                      },
                      {
                        key: "cls" as const,
                        label: "CLS (Layout Shift)",
                        target: "Good <= 0.10",
                        val: report?.coreWebVitals.cls ?? null,
                        display:
                          report?.coreWebVitals.cls !== null &&
                          report?.coreWebVitals.cls !== undefined
                            ? String(report.coreWebVitals.cls)
                            : "N/A",
                      },
                    ].map((m) => {
                      const tone = cwvTone(m.key, m.val);
                      return (
                        <div
                          key={m.key}
                          className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.06] dark:bg-[#14171D]"
                        >
                          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                            {m.label}
                          </p>
                          <p
                            className={`mt-1 text-2xl font-bold tabular-nums ${
                              tone === "good"
                                ? "text-emerald-600 dark:text-emerald-400"
                                : tone === "warn"
                                  ? "text-amber-600 dark:text-amber-400"
                                  : tone === "poor"
                                    ? "text-rose-600 dark:text-rose-400"
                                    : "text-slate-400"
                            }`}
                          >
                            {m.display}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {m.target}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Prioritized Speed Opportunities & Script/Image URLs */}
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Prioritized Speed Fix Opportunities
                    </h4>
                    <div className="mt-2.5 space-y-2.5">
                      {cwvOpportunitiesPartition.visible.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No major render-blocking or unused asset bottlenecks reported.
                        </p>
                      ) : (
                        cwvOpportunitiesPartition.visible.map((opp) => (
                          <div
                            key={opp.id}
                            className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold">{opp.title}</span>
                              {opp.displayValue ? (
                                <span className="rounded bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                                  {opp.displayValue}
                                </span>
                              ) : null}
                            </div>
                            {opp.topResources.length > 0 ? (
                              <ul className="mt-2 space-y-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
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

                      {cwvOpportunitiesPartition.lockedCount > 0 ? (
                        <StudioUpgradeBlurOverlay
                          title="Unlock All Speed Fix Opportunities & Asset URLs"
                          description="Inspect every render-blocking script, unused CSS file, and unoptimized hero image."
                          badgeText="Pro Creator"
                          lockedCount={cwvOpportunitiesPartition.lockedCount}
                        />
                      ) : null}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* VIEW 3: CRAWLABILITY, AI BOTS, ROBOTS.TXT & SITEMAP XML GENERATORS */}
          {activeView === "crawlability" && (
            <div className="space-y-5">
              {/* Live AI Bot Matrix */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <h3 className="text-sm font-semibold">
                  AI Crawler &amp; Search Bot Policy Matrix (Live robots.txt)
                </h3>
                <div className="mt-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {(report?.robotsTxt.aiBotPolicies ?? []).map((row) => (
                    <div
                      key={row.bot}
                      className="flex items-center justify-between gap-3 py-2.5 text-xs"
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
              </div>

              {/* Robots.txt Generator & Sitemap XML Generator */}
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
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium hover:border-[#3B5BDB] dark:border-white/10"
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
                        Allow AI Search (OAI/Claude/Perplexity)
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={allowAiTrainingBots}
                          onChange={(e) => setAllowAiTrainingBots(e.target.checked)}
                        />
                        Allow AI Training (GPTBot)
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
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium hover:border-[#3B5BDB] dark:border-white/10"
                      >
                        {copiedKey === "sitemap" ? <Check size={11} /> : <Copy size={11} />}
                        {copiedKey === "sitemap" ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Built automatically from your synced sitemap URLs.
                    </p>
                    <pre className="mt-3 max-h-56 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                      {generatedSitemapXml}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 4: HTTP, REDIRECT CHAIN & REDIRECT RULE GENERATOR */}
          {activeView === "redirects" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <h3 className="text-sm font-semibold">
                  HTTP Redirect Chain &amp; Canonical Inspector
                </h3>
                <div className="mt-3 space-y-2">
                  {(report?.redirectChain ?? []).length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Run an inspection to trace hop-by-hop HTTP redirects.
                    </p>
                  ) : (
                    report!.redirectChain.map((hop, idx) => (
                      <div
                        key={`${hop.url}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                      >
                        <span className="truncate font-mono text-[11px]">
                          Hop {idx + 1}: {hop.url}
                        </span>
                        <span className="shrink-0 rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                          HTTP {hop.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">Redirect Rule Generator</h3>
                  <button
                    type="button"
                    onClick={() => handleCopy("redirect", generatedRedirectRule)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium hover:border-[#3B5BDB] dark:border-white/10"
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
                    placeholder="/old-path"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-white/10 dark:bg-[#14171D]"
                  />
                  <input
                    type="text"
                    value={redirectTo}
                    onChange={(e) => setRedirectTo(e.target.value)}
                    placeholder="/new-path"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-white/10 dark:bg-[#14171D]"
                  />
                </div>
                <pre className="mt-3 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                  {generatedRedirectRule}
                </pre>
              </div>
            </div>
          )}

          {/* VIEW 5: STRUCTURED DATA VALIDATOR & SCHEMA MARKUP GENERATOR */}
          {activeView === "schema" && (
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <h3 className="text-sm font-semibold">Structured Data Validator</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Detected on page:{" "}
                  {report?.schema.types.length
                    ? report.schema.types.join(", ")
                    : "None yet"}
                </p>
                <textarea
                  rows={8}
                  value={schemaPasteInput}
                  onChange={(e) => setSchemaPasteInput(e.target.value)}
                  placeholder="Paste JSON-LD here to validate syntax and Schema.org @type entities (or leave blank to validate generated @graph)…"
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
                    disabled={!report?.schema.generatedGraphJsonLd}
                    onClick={() =>
                      handleCopy(
                        "schema",
                        report?.schema.generatedGraphJsonLd || "",
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium hover:border-[#3B5BDB] disabled:opacity-50 dark:border-white/10"
                  >
                    {copiedKey === "schema" ? <Check size={11} /> : <Copy size={11} />}
                    {copiedKey === "schema" ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="mt-3 max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                  {report?.schema.generatedGraphJsonLd ||
                    "Run a URL inspection to generate connected Organization + WebSite + WebPage JSON-LD."}
                </pre>
              </div>
            </div>
          )}

          {/* VIEW 6: LINKS & INTERNATIONAL HREFLANG GENERATOR */}
          {activeView === "links-hreflang" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <h3 className="text-sm font-semibold">
                  Live Link Health Verifier ({linksPartition.visible.length} shown)
                </h3>
                <div className="mt-3 max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.06]">
                  {linksPartition.visible.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Run an inspection to check live HTTP status of page links.
                    </p>
                  ) : (
                    linksPartition.visible.map((link) => (
                      <div
                        key={link.url}
                        className="flex items-center justify-between gap-3 py-2 text-xs"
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
                  <div className="mt-3">
                    <StudioUpgradeBlurOverlay
                      title="Unlock Full 25-Link Live Health Scan"
                      description="Verify up to 25 internal and external links per page for 4xx/5xx errors."
                      badgeText="Pro Creator"
                      lockedCount={linksPartition.lockedCount}
                    />
                  </div>
                ) : null}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Globe size={15} className="text-[#3B5BDB] dark:text-[#4F6BFF]" />
                    <h3 className="text-sm font-semibold">Hreflang Generator</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("hreflang", generatedHreflangTags)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-medium hover:border-[#3B5BDB] dark:border-white/10"
                  >
                    {copiedKey === "hreflang" ? <Check size={11} /> : <Copy size={11} />}
                    {copiedKey === "hreflang" ? "Copied" : "Copy"}
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  One `locale,url` pair per line (e.g. `en-US,https://yourdomain.com/`).
                </p>
                <textarea
                  rows={4}
                  value={hreflangPairs}
                  onChange={(e) => setHreflangPairs(e.target.value)}
                  className="mt-2.5 w-full rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-[11px] dark:border-white/10 dark:bg-[#14171D]"
                />
                <pre className="mt-2.5 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                  {generatedHreflangTags}
                </pre>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
