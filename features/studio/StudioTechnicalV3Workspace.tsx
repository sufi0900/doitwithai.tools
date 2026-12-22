"use client";

import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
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
  Download,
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
import type {
  CoreWebVitalsSnapshot,
  TechnicalAuditReportV2,
} from "@/lib/studio/technical-audit.server";
import {
  StudioErrorAlert,
  StudioPipelineProgressCard,
  StudioUpgradeBlurOverlay,
  type StudioPipelineStep,
} from "./ui";

export interface TechnicalSitemapUrlOption {
  url: string;
  title: string;
}

export interface StudioTechnicalV3WorkspaceProps {
  connectedSiteUrl: string;
  siteId?: string;
  sitemapUrls: TechnicalSitemapUrlOption[];
  initialAuditUrl?: string;
  userTier?: StudioTierKey;
  /** Exact live plan tier (free | starter | pro | agency | unlimited) */
  currentPlanTier?: string;
  /** Strictly true on Free & Starter: locks Pro+ async Google PSI, 15-URL sitemap health & fix snippets */
  proTechnicalLocked?: boolean;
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

const TECHNICAL_PIPELINE_STEPS: StudioPipelineStep[] = [
  {
    id: "http",
    label: "Tracing HTTP redirects, canonicals & security headers",
    detail: "Checking status chain, HTTPS/HSTS, X-Robots-Tag, viewport & caching",
  },
  {
    id: "cwv",
    label: "Measuring Core Web Vitals & 4-category Lighthouse diagnostics",
    detail: "Computing Mobile & Desktop LCP, INP, CLS, FCP, TBT & affected resource URLs",
  },
  {
    id: "bots-links",
    label: "Auditing robots.txt AI bots, JSON-LD schema & live links",
    detail: "Inspecting AI crawler permissions, structured entities & broken link status",
  },
];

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

type SemanticTone = "good" | "warn" | "poor" | "na";

function evaluateMetricTone(
  metric: "lcp" | "inp" | "cls" | "fcp" | "tbt" | "si" | "score",
  val: number | null | undefined,
): SemanticTone {
  if (val === null || val === undefined) return "na";
  if (metric === "score") return val >= 90 ? "good" : val >= 50 ? "warn" : "poor";
  if (metric === "lcp") return val <= 2500 ? "good" : val <= 4000 ? "warn" : "poor";
  if (metric === "inp") return val <= 200 ? "good" : val <= 500 ? "warn" : "poor";
  if (metric === "cls") return val <= 0.1 ? "good" : val <= 0.25 ? "warn" : "poor";
  if (metric === "fcp") return val <= 1800 ? "good" : val <= 3000 ? "warn" : "poor";
  if (metric === "tbt") return val <= 200 ? "good" : val <= 600 ? "warn" : "poor";
  return val <= 3400 ? "good" : val <= 5800 ? "warn" : "poor";
}

function semanticCardClasses(tone: SemanticTone) {
  if (tone === "good") {
    return {
      card: "border-emerald-500/30 bg-emerald-500/[0.06] dark:border-emerald-400/25 dark:bg-emerald-500/[0.07]",
      badge: "border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
      value: "text-emerald-600 dark:text-emerald-400",
      label: "Good",
    };
  }
  if (tone === "warn") {
    return {
      card: "border-amber-500/35 bg-amber-500/[0.06] dark:border-amber-400/25 dark:bg-amber-500/[0.08]",
      badge: "border border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
      value: "text-amber-600 dark:text-amber-400",
      label: "Needs Improvement",
    };
  }
  if (tone === "poor") {
    return {
      card: "border-rose-500/35 bg-rose-500/[0.06] dark:border-rose-400/25 dark:bg-rose-500/[0.08]",
      badge: "border border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-300",
      value: "text-rose-600 dark:text-rose-400",
      label: "Poor",
    };
  }
  return {
    card: "border-slate-200 bg-slate-50/70 dark:border-white/[0.08] dark:bg-[#14171D]",
    badge: "border border-slate-200 bg-slate-100 text-slate-500 dark:border-white/10 dark:bg-white/10 dark:text-slate-400",
    value: "text-slate-400",
    label: "Not available",
  };
}

function scoreColorClass(score: number | null | undefined): string {
  return semanticCardClasses(evaluateMetricTone("score", score)).value;
}

/**
 * Pillar #2 — Technical SEO & AI Crawlability V3.5 (Flagship Visual Craft + Shimmer Pipeline Loading).
 */
export function StudioTechnicalV3Workspace({
  connectedSiteUrl,
  siteId,
  sitemapUrls,
  initialAuditUrl = "",
  userTier = "free",
  currentPlanTier = "free",
  proTechnicalLocked = false,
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
  const [psiLoading, setPsiLoading] = useState<boolean>(false);
  const [copiedFixKey, setCopiedFixKey] = useState<string | null>(null);
  const handledDeepLinkRef = useRef<string>("");
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [pickerSearch, setPickerSearch] = useState<string>("");
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const [apiError, setApiError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [cachedFlag, setCachedFlag] = useState<boolean>(false);
  const [report, setReport] = useState<TechnicalAuditReportV2 | null>(null);
  const [history, setHistory] = useState<
    StudioAuditHistoryEntry<TechnicalAuditReportV2>[]
  >(() => readLocalAuditHistory("technical", connectedSiteUrl, siteId));

  const [cwvStrategy, setCwvStrategy] = useState<"mobile" | "desktop">("mobile");
  const [linkFilter, setLinkFilter] = useState<"all" | "broken" | "internal" | "external">("all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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

  useEffect(() => {
    if (!connectedSiteUrl) return;
    const localHistory = readLocalAuditHistory<TechnicalAuditReportV2>(
      "technical",
      connectedSiteUrl,
      siteId,
    );
    if (localHistory.length > 0) {
      setHistory(localHistory);
      setSelectedUrl(localHistory[0]!.pageUrl);
    } else if (selectableUrls.length > 0) {
      setSelectedUrl(selectableUrls[0]!.url);
    }
  }, [connectedSiteUrl, siteId, selectableUrls]);

  useEffect(() => {
    if (report?.schema.generatedGraphJsonLd && !schemaPasteInput) {
      setSchemaPasteInput(report.schema.generatedGraphJsonLd);
    }
  }, [report?.schema.generatedGraphJsonLd, schemaPasteInput]);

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
        const res = await authorizedWebsiteFetch("/api/studio/technical-v2", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: check.normalizedUrl,
            connectedSiteUrl,
            syncedSitemapCount: sitemapUrls.length,
            sitemapSampleUrls: proTechnicalLocked
              ? []
              : sitemapUrls.slice(0, 15).map((s) => s.url),
            linkSampleLimit: isFreeGated ? 10 : 25,
            includeCwv: false,
            forceRefresh: Boolean(opts?.forceRefresh),
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          cached?: boolean;
          auditedPlanTier?: string;
          planTier?: string;
          technical?: TechnicalAuditReportV2;
          error?: string | { message?: string };
        };

        if (!res.ok || !data.ok || !data.technical) {
          invalidateStudioQuotaCache();
          const errText =
            typeof data?.error === "string" ? data.error : data?.error?.message;
          setApiError(
            errText ||
              "Could not complete Technical SEO inspection. Retry shortly.",
          );
          return;
        }
        invalidateStudioQuotaCache();

        const resolvedTier = data.auditedPlanTier || data.planTier || currentPlanTier;
        setReport(data.technical);
        setCachedFlag(Boolean(data.cached));
        setSelectedUrl(check.normalizedUrl);

        const saved = saveLocalAuditSnapshot<TechnicalAuditReportV2>({
          pillar: "technical",
          connectedSiteUrl,
          siteId,
          pageUrl: check.normalizedUrl,
          pageTitle:
            data.technical.pageTitle || formatShortUrlPath(check.normalizedUrl),
          overallScore: data.technical.overallScore,
          schemaCount: data.technical.schema.types.length,
          pageType: `HTTP ${data.technical.httpStatus || "Err"}`,
          summaryLabel: `${data.technical.prioritizedIssues.length} issue(s)`,
          auditedPlanTier: resolvedTier,
          payload: data.technical,
        });
        setHistory(saved.history);

        // Pro, Agency & Unlimited ONLY: Stream live Google Lighthouse + 28-Day CrUX asynchronously
        if (!proTechnicalLocked) {
          setPsiLoading(true);
          void authorizedWebsiteFetch("/api/studio/technical-v2/pagespeed", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              url: check.normalizedUrl,
              connectedSiteUrl,
              forceRefresh: Boolean(opts?.forceRefresh),
            }),
          })
            .then((r) => r.json())
            .then((psiData: { ok?: boolean; coreWebVitals?: CoreWebVitalsSnapshot | null }) => {
              if (psiData?.ok && psiData.coreWebVitals) {
                setReport((prev) => {
                  if (!prev || normalizeHistoryUrl(prev.inspectedUrl) !== normalizeHistoryUrl(check.normalizedUrl)) {
                    return prev;
                  }
                  const updated = { ...prev, coreWebVitals: psiData.coreWebVitals! };
                  const resaved = saveLocalAuditSnapshot<TechnicalAuditReportV2>({
                    pillar: "technical",
                    connectedSiteUrl,
                    siteId,
                    pageUrl: check.normalizedUrl,
                    pageTitle: updated.pageTitle || formatShortUrlPath(check.normalizedUrl),
                    overallScore: updated.overallScore,
                    schemaCount: updated.schema.types.length,
                    pageType: `HTTP ${updated.httpStatus || "Err"}`,
                    summaryLabel: `${updated.prioritizedIssues.length} issue(s)`,
                    auditedPlanTier: resolvedTier,
                    payload: updated,
                  });
                  setHistory(resaved.history);
                  return updated;
                });
              }
            })
            .catch(() => {})
            .finally(() => setPsiLoading(false));
        }
      } catch {
        setApiError("Network error while running Technical SEO inspection.");
      } finally {
        setLoading(false);
      }
    },
    [
      selectedUrl,
      connectedSiteUrl,
      sitemapUrls,
      isFreeGated,
      proTechnicalLocked,
      currentPlanTier,
      siteId,
    ],
  );

  // Support deep-linking from /studio/on-page?url=... -> /studio/technical?url=...
  useEffect(() => {
    if (!connectedSiteUrl || !initialAuditUrl) return;
    const key = `${connectedSiteUrl}|${initialAuditUrl}`;
    if (handledDeepLinkRef.current === key) return;
    const check = assertUrlMatchesConnectedSite(initialAuditUrl, connectedSiteUrl);
    if ("reason" in check) return;
    handledDeepLinkRef.current = key;
    setSelectedUrl(check.normalizedUrl);
    const existing = history.find(
      (h) => normalizeHistoryUrl(h.pageUrl) === normalizeHistoryUrl(check.normalizedUrl),
    );
    if (existing) {
      setReport(existing.payload);
      setCachedFlag(true);
      setViewMode("detail");
    } else {
      void runTechnicalInspection({ urlOverride: check.normalizedUrl, forceRefresh: false });
    }
  }, [connectedSiteUrl, initialAuditUrl, history, runTechnicalInspection]);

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
      siteId,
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

  const handleDownloadText = (filename: string, content: string, mime = "text/plain") => {
    if (typeof window === "undefined") return;
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 800);
  };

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

  const cwvNeedsAttention = Boolean(
    activeCwv &&
      ((activeCwv.lcpMs !== null && activeCwv.lcpMs > 2500) ||
        (activeCwv.inpMs !== null && activeCwv.inpMs > 200) ||
        (activeCwv.cls !== null && activeCwv.cls > 0.1)),
  );

  return (
    <div
      data-testid="studio-technical-v3-workspace"
      className="space-y-5 text-slate-900 dark:text-slate-100"
    >
      {viewMode === "list" ? (
        <>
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
                <Gauge size={24} className="mx-auto text-[#3B5BDB] dark:text-[#4F6BFF]" />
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
                  Upgrade to Pro
                </a>
              </div>
            ) : null}
          </section>
        </>
      ) : (
        <div data-testid="technical-detail-view" className="space-y-4">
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
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadText(
                      `technical-audit-${apexHost || "site"}.json`,
                      JSON.stringify(report, null, 2),
                      "application/json",
                    )
                  }
                  className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 sm:inline-flex"
                >
                  <Download size={12} />
                  <span>Export JSON</span>
                </button>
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

          {(() => {
            const activeHist = history.find(
              (h) => normalizeHistoryUrl(h.pageUrl) === normalizeHistoryUrl(selectedUrl),
            );
            const snapTier = activeHist?.auditedPlanTier;
            const isOutdatedLowerTier =
              !proTechnicalLocked &&
              Boolean(report) &&
              !loading &&
              (snapTier === "free" ||
                snapTier === "starter" ||
                !report?.developerFixes);
            if (!isOutdatedLowerTier) return null;
            return (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-400/35 bg-indigo-500/[0.08] px-4 py-3 text-xs text-indigo-900 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                <span>
                  This technical snapshot was saved on{" "}
                  <strong className="capitalize">{snapTier || "a previous"} plan</strong>{" "}
                  and does not include Pro Live Google Lighthouse/CrUX, the 15-URL Sitemap Health Sampler, or copy-paste developer fix configs.
                </span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void runTechnicalInspection({ forceRefresh: true })}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                >
                  <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
                  <span>Re-Analyze with Pro</span>
                </button>
              </div>
            );
          })()}

          {psiLoading ? (
            <div className="flex items-center gap-2 rounded-xl border border-sky-400/30 bg-sky-500/[0.07] px-4 py-2.5 text-xs text-sky-700 dark:text-sky-300">
              <Loader2 size={13} className="animate-spin" />
              <span>Fetching live Google Lighthouse &amp; 28-day CrUX Core Web Vitals in background…</span>
            </div>
          ) : null}

          {apiError ? (
            <StudioErrorAlert
              code="UPSTREAM_UNAVAILABLE"
              message={apiError}
              retryable
              onRetry={() => void runTechnicalInspection({ forceRefresh: true })}
            />
          ) : null}

          {/* RICH SHIMMER & STEP-BY-STEP PIPELINE LOADING STATE (On Inspect Page & Re-Audit Live!) */}
          {loading ? (
            <StudioPipelineProgressCard
              title="Running Technical SEO, Core Web Vitals & AI Crawlability Audit"
              subtitle={`Inspecting ${formatShortUrlPath(selectedUrl || connectedSiteUrl)}`}
              steps={TECHNICAL_PIPELINE_STEPS}
              skeletonRows={5}
            />
          ) : (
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
                            ? "bg-[#3B5BDB] text-white shadow-sm dark:bg-[#4F6BFF]"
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
                {activeView === "overview" && report ? (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className={`rounded-xl border p-4 ${semanticCardClasses(evaluateMetricTone("score", report.overallScore)).card}`}>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Technical Score
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <AhrefsTechnicalArc score={report.overallScore} />
                          <span className="text-2xl font-bold tabular-nums">{report.overallScore}</span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          HTTP {report.httpStatus} · {cachedFlag ? "Cached ($0)" : `${report.ttfbMs}ms`}
                        </p>
                      </div>

                      <div className={`rounded-xl border p-4 ${semanticCardClasses(evaluateMetricTone("score", report.coreWebVitals.performanceScore)).card}`}>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Performance / SEO
                        </p>
                        <p className="mt-2 text-2xl font-bold tabular-nums">
                          <span className={scoreColorClass(report.coreWebVitals.performanceScore)}>
                            {report.coreWebVitals.performanceScore ?? "—"}
                          </span>
                          <span className="mx-1 text-xs font-normal text-slate-400">/</span>
                          <span className={scoreColorClass(report.coreWebVitals.seoScore)}>
                            {report.coreWebVitals.seoScore ?? "—"}
                          </span>
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          LCP {report.coreWebVitals.lcpMs ? `${(report.coreWebVitals.lcpMs / 1000).toFixed(2)}s` : "—"} · CLS {report.coreWebVitals.cls ?? "—"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#181C24]">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          HTML &amp; DOM Size
                        </p>
                        <p className="mt-2 text-2xl font-bold tabular-nums">
                          {Math.round(report.htmlBytes / 1024)} <span className="text-xs font-medium text-slate-400">KB</span>
                        </p>
                        <p className="mt-1 text-[11px] tabular-nums text-slate-500">
                          {report.domNodes?.toLocaleString() ?? "—"} DOM nodes · 2 MB cap
                        </p>
                      </div>

                      <div className={`rounded-xl border p-4 ${semanticCardClasses(report.isIndexable ? "good" : "poor").card}`}>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Indexability
                        </p>
                        <p className={`mt-2 text-xl font-bold ${report.isIndexable ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"}`}>
                          {report.isIndexable ? "Indexable" : "Blocked"}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {report.canonicalMatchesSelf ? "Self-canonical OK" : "Check canonical"}
                        </p>
                      </div>
                    </div>

                    {/* V4: DNS, Email Auth & Protocol Integrity ($0 All Plans) */}
                    {report.dnsAndProtocol ? (
                      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            DNS, Email Trust &amp; Protocol Integrity
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Live DNS-over-HTTPS (SPF, DMARC, CAA), HTTP→HTTPS canonical redirect, www normalization &amp; mixed-content asset scan.
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-3 p-5 text-xs sm:grid-cols-3 lg:grid-cols-6">
                          {[
                            {
                              label: "HTTP → HTTPS",
                              ok: report.dnsAndProtocol.httpRedirectsToHttps === true,
                              val:
                                report.dnsAndProtocol.httpRedirectsToHttps === true
                                  ? "301 OK"
                                  : report.dnsAndProtocol.httpRedirectsToHttps === false
                                    ? "Not enforced"
                                    : "Checked",
                            },
                            {
                              label: "WWW Canonical",
                              ok: report.dnsAndProtocol.wwwCanonicalized !== false,
                              val:
                                report.dnsAndProtocol.wwwCanonicalized === true
                                  ? "Unified"
                                  : report.dnsAndProtocol.wwwCanonicalized === false
                                    ? "Duplicate risk"
                                    : "Checked",
                            },
                            {
                              label: "Mixed Content",
                              ok: report.dnsAndProtocol.mixedContentUrls.length === 0,
                              val:
                                report.dnsAndProtocol.mixedContentUrls.length === 0
                                  ? "Clean"
                                  : `${report.dnsAndProtocol.mixedContentUrls.length} HTTP asset(s)`,
                            },
                            {
                              label: "SPF Record",
                              ok: report.dnsAndProtocol.dns.spfFound,
                              val: report.dnsAndProtocol.dns.spfFound ? "Present" : "Missing",
                            },
                            {
                              label: "DMARC Policy",
                              ok: report.dnsAndProtocol.dns.dmarcFound,
                              val: report.dnsAndProtocol.dns.dmarcFound ? "Present" : "Missing",
                            },
                            {
                              label: "CAA SSL Lock",
                              ok: report.dnsAndProtocol.dns.caaFound,
                              val: report.dnsAndProtocol.dns.caaFound ? "Configured" : "Not set",
                            },
                          ].map((cell) => (
                            <div
                              key={cell.label}
                              className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-white/[0.02]"
                            >
                              <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                                {cell.label}
                              </p>
                              <p
                                className={`mt-1 text-xs font-bold ${
                                  cell.ok
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-amber-600 dark:text-amber-400"
                                }`}
                              >
                                {cell.val}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null}

                    {/* V4: Pro+ 15-URL Sitemap Health Sampler */}
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                              Multi-Page Sitemap Health Sampler
                            </h3>
                            <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                              Pro+
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Samples up to 15 sitemap URLs in parallel to catch broken 404s, 301 redirect pollution, accidental noindex &amp; slow TTFB outliers.
                          </p>
                        </div>
                      </div>
                      {proTechnicalLocked ? (
                        <div className="p-5">
                          <StudioUpgradeBlurOverlay
                            title="Unlock Multi-Page Sitemap Health & Live Cloud Lighthouse"
                            description="Upgrade to Pro to sample up to 15 sitemap URLs for 404s/301s/noindex, run live cloud Google Lighthouse + 28-day CrUX, and copy ready-to-deploy security headers & robots.txt."
                            badgeText="Pro"
                          />
                        </div>
                      ) : report.sitemapHealthSample ? (
                        <div className="space-y-3 p-5 text-xs">
                          <div className="flex flex-wrap gap-2">
                            <span className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                              {report.sitemapHealthSample.healthyCount}/{report.sitemapHealthSample.sampledCount} Healthy (200 OK)
                            </span>
                            {report.sitemapHealthSample.brokenCount > 0 ? (
                              <span className="rounded-md border border-rose-400/30 bg-rose-500/10 px-2.5 py-1 font-semibold text-rose-700 dark:text-rose-300">
                                {report.sitemapHealthSample.brokenCount} Broken (4xx/5xx)
                              </span>
                            ) : null}
                            {report.sitemapHealthSample.redirectCount > 0 ? (
                              <span className="rounded-md border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-700 dark:text-amber-300">
                                {report.sitemapHealthSample.redirectCount} Redirecting (3xx)
                              </span>
                            ) : null}
                            {report.sitemapHealthSample.slowCount > 0 ? (
                              <span className="rounded-md border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-700 dark:text-amber-300">
                                {report.sitemapHealthSample.slowCount} Slow (&gt;1.2s TTFB)
                              </span>
                            ) : null}
                          </div>
                          <div className="max-h-56 divide-y divide-slate-100 overflow-auto rounded-lg border border-slate-200/80 dark:divide-white/[0.06] dark:border-white/[0.08]">
                            {report.sitemapHealthSample.rows.map((row) => (
                              <div
                                key={row.url}
                                className="flex items-center justify-between gap-3 px-3 py-2"
                              >
                                <span className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-300">
                                  {formatShortUrlPath(row.url)}
                                </span>
                                <div className="flex shrink-0 items-center gap-2 tabular-nums">
                                  <span className="text-[11px] text-slate-500">
                                    {row.ttfbMs}ms
                                  </span>
                                  <span
                                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                      row.healthy
                                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                        : row.isRedirect
                                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                          : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                    }`}
                                  >
                                    {row.status || "ERR"}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="px-5 py-4 text-xs text-slate-500">
                          Click Re-Audit Live to sample up to 15 URLs from your connected sitemap.
                        </p>
                      )}
                    </section>

                    {/* V4: Pro+ 1-Click Copy-Paste Developer Fix Snippets */}
                    {!proTechnicalLocked && report.developerFixes ? (
                      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                        <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            1-Click Copy-Paste Developer Fix Configs
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Ready-to-deploy AI-search robots.txt &amp; HTTP security header blocks for Cloudflare Pages, Netlify, or Nginx.
                          </p>
                        </div>
                        <div className="grid gap-3 p-5 md:grid-cols-3">
                          {[
                            {
                              key: "robots",
                              title: "AI-Ready robots.txt",
                              code: report.developerFixes.robotsTxtDraft,
                            },
                            {
                              key: "cf-headers",
                              title: "Cloudflare / Netlify _headers",
                              code: report.developerFixes.cloudflareHeadersSnippet,
                            },
                            {
                              key: "nginx-headers",
                              title: "Nginx Security Headers",
                              code: report.developerFixes.nginxHeadersSnippet,
                            },
                          ].map((fix) => (
                            <div
                              key={fix.key}
                              className="flex flex-col overflow-hidden rounded-lg border border-slate-200/80 dark:border-white/[0.08]"
                            >
                              <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50 px-3 py-2 dark:border-white/[0.08] dark:bg-[#11151E]">
                                <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                                  {fix.title}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                                      void navigator.clipboard.writeText(fix.code);
                                      setCopiedFixKey(fix.key);
                                      window.setTimeout(() => setCopiedFixKey(null), 1600);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-200"
                                >
                                  {copiedFixKey === fix.key ? (
                                    <>
                                      <Check size={10} className="text-emerald-500" />
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={10} />
                                      Copy
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="max-h-36 flex-1 overflow-auto bg-slate-950 p-3 font-mono text-[10px] leading-relaxed text-slate-200">
                                {fix.code}
                              </pre>
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null}

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <h3 className="text-sm font-semibold">Technical Pillar Breakdown</h3>
                        <p className="text-xs text-slate-500">
                          Click any pillar to jump straight into full diagnostics and copy-ready fixes.
                        </p>
                      </div>
                      <div className="grid divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x dark:divide-white/[0.08]">
                        {[
                          {
                            id: "cwv" as TechnicalSubView,
                            title: "Core Web Vitals & Speed",
                            metric: `Perf ${report.coreWebVitals.performanceScore ?? "—"} · ${report.coreWebVitals.opportunities?.length ?? 0} opportunity item(s)`,
                            tone: evaluateMetricTone("score", report.coreWebVitals.performanceScore),
                          },
                          {
                            id: "crawlability" as TechnicalSubView,
                            title: "Crawlability & AI Bots",
                            metric: `robots.txt ${report.robotsTxt.found ? "OK" : "Missing"} · Sitemap ${report.sitemap.found ? "OK" : "Missing"} · llms.txt ${report.llmsTxt.found ? "OK" : "Not set"}`,
                            tone: (report.robotsTxt.found && report.sitemap.found ? "good" : "warn") as SemanticTone,
                          },
                          {
                            id: "redirects" as TechnicalSubView,
                            title: "HTTP, Redirects & Security",
                            metric: `HTTP ${report.httpStatus} · ${Math.max(0, report.redirectChain.length - 1)} redirect(s) · HSTS ${report.securityHeaders.hsts ? "Active" : "Missing"}`,
                            tone: (report.httpStatus === 200 && report.httpsEnabled ? "good" : "poor") as SemanticTone,
                          },
                          {
                            id: "schema" as TechnicalSubView,
                            title: "Structured Data & Entities",
                            metric: `${report.schema.types.length} Schema.org type(s) · ${report.schema.invalidCount} syntax error(s)`,
                            tone: (report.schema.invalidCount > 0 ? "poor" : report.schema.types.length > 0 ? "good" : "warn") as SemanticTone,
                          },
                          {
                            id: "links-hreflang" as TechnicalSubView,
                            title: "Live Link Health",
                            metric: `${report.linkChecks.filter((l) => !l.ok).length} broken out of ${report.linkChecks.length} checked links`,
                            tone: (report.linkChecks.some((l) => !l.ok) ? "poor" : "good") as SemanticTone,
                          },
                          {
                            id: "links-hreflang" as TechnicalSubView,
                            title: "International Hreflang & Lang",
                            metric: `html lang="${report.htmlLang || "unset"}" · ${report.hreflangCount} hreflang tag(s)`,
                            tone: (report.htmlLang ? "good" : "warn") as SemanticTone,
                          },
                        ].map((pillar) => {
                          const style = semanticCardClasses(pillar.tone);
                          return (
                            <button
                              key={pillar.title}
                              type="button"
                              onClick={() => setActiveView(pillar.id)}
                              className="flex items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-slate-50/70 dark:hover:bg-white/[0.03]"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                                    {pillar.title}
                                  </span>
                                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${style.badge}`}>
                                    {style.label}
                                  </span>
                                </div>
                                <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                  {pillar.metric}
                                </p>
                              </div>
                              <ArrowRight size={14} className="shrink-0 text-slate-400" />
                            </button>
                          );
                        })}
                      </div>
                    </section>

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
                            <div key={idx} className="flex items-start justify-between gap-3 px-5 py-3.5 text-xs">
                              <div className="flex items-start gap-2.5">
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
                              <span
                                className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  issue.severity === "high"
                                    ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                                    : issue.severity === "medium"
                                      ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                                      : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                                }`}
                              >
                                {issue.severity}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </section>
                  </div>
                ) : null}

                {activeView === "cwv" && report && activeCwv ? (
                  <div className="space-y-5">
                    <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                            {cwvStrategy === "mobile"
                              ? "Mobile performance report"
                              : "Desktop performance report"}
                          </h3>
                          <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                            {report.finalUrl}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {report.coreWebVitals.note}
                          </p>
                        </div>

                        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-white/10 dark:bg-[#14171D]">
                          <button
                            type="button"
                            onClick={() => setCwvStrategy("mobile")}
                            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                              cwvStrategy === "mobile"
                                ? "bg-[#3B5BDB] text-white shadow-sm dark:bg-[#4F6BFF]"
                                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                            }`}
                          >
                            <Smartphone size={12} />
                            Mobile
                          </button>
                          <button
                            type="button"
                            onClick={() => setCwvStrategy("desktop")}
                            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                              cwvStrategy === "desktop"
                                ? "bg-[#3B5BDB] text-white shadow-sm dark:bg-[#4F6BFF]"
                                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                            }`}
                          >
                            <Monitor size={12} />
                            Desktop
                          </button>
                        </div>
                      </div>
                    </section>

                    {cwvStrategy === "desktop" && isFreeGated ? (
                      <StudioUpgradeBlurOverlay
                        title="Unlock Desktop Core Web Vitals & Side-by-Side Comparison"
                        description="Compare Mobile and Desktop Lighthouse scores, LCP/INP/CLS, and script bottlenecks side by side."
                        badgeText="Pro"
                      />
                    ) : (
                      <>
                        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            Understand your Core Web Vitals
                          </h4>

                          <div
                            className={`mt-3 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
                              cwvNeedsAttention
                                ? "border-rose-500/30 bg-rose-500/[0.08] text-rose-700 dark:text-rose-300"
                                : "border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-700 dark:text-emerald-300"
                            }`}
                          >
                            {cwvNeedsAttention
                              ? "One or more Core Web Vitals metrics need attention. Prioritize the render-blocking and layout-shift opportunities below."
                              : "All core loading, responsiveness, and visual stability thresholds are in the healthy range."}
                          </div>

                          <div className="mt-4 grid gap-3.5 sm:grid-cols-3">
                            {[
                              {
                                key: "lcp" as const,
                                title: "Loading (LCP)",
                                threshold: "Good at 2.5 seconds or less",
                                desc: "How quickly the main content becomes visible.",
                                val: activeCwv.lcpMs,
                                display:
                                  activeCwv.lcpMs !== null
                                    ? `${(activeCwv.lcpMs / 1000).toFixed(2)} s`
                                    : "N/A",
                              },
                              {
                                key: "inp" as const,
                                title: "Responsiveness (INP)",
                                threshold: "Good at 200 milliseconds or less",
                                desc: "How quickly the page responds to visitor interactions.",
                                val: activeCwv.inpMs,
                                display:
                                  activeCwv.inpMs !== null
                                    ? `${activeCwv.inpMs} ms`
                                    : "N/A",
                              },
                              {
                                key: "cls" as const,
                                title: "Visual stability (CLS)",
                                threshold: "Good at 0.1 or less",
                                desc: "Whether visible content shifts unexpectedly.",
                                val: activeCwv.cls,
                                display:
                                  activeCwv.cls !== null
                                    ? String(activeCwv.cls)
                                    : "N/A",
                              },
                            ].map((m) => {
                              const style = semanticCardClasses(
                                evaluateMetricTone(m.key, m.val),
                              );
                              return (
                                <div
                                  key={m.key}
                                  className={`flex flex-col justify-between rounded-xl border p-4 ${style.card}`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                                      {m.title}
                                    </span>
                                    <span
                                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${style.badge}`}
                                    >
                                      {style.label}
                                    </span>
                                  </div>
                                  <p
                                    className={`mt-3 text-2xl font-extrabold tracking-tight tabular-nums ${style.value}`}
                                  >
                                    {m.display}
                                  </p>
                                  <div className="mt-2.5 space-y-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                                    <p className="font-semibold text-slate-700 dark:text-slate-300">
                                      {m.threshold}
                                    </p>
                                    <p>{m.desc}</p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </section>

                        {report.coreWebVitals.desktop ? (
                          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                Compare mobile and desktop
                              </h4>
                              <button
                                type="button"
                                onClick={() =>
                                  setCwvStrategy((s) =>
                                    s === "mobile" ? "desktop" : "mobile",
                                  )
                                }
                                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200"
                              >
                                View {cwvStrategy === "mobile" ? "desktop" : "mobile"}
                              </button>
                            </div>

                            <div className="overflow-x-auto">
                              <table className="w-full min-w-[540px] divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.06]">
                                <thead className="bg-slate-50/70 text-[11px] font-semibold text-slate-500 dark:bg-[#14171D] dark:text-slate-400">
                                  <tr>
                                    <th className="px-5 py-2.5">Measurement</th>
                                    <th className="px-4 py-2.5">Mobile</th>
                                    <th className="px-5 py-2.5">Desktop</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-white/[0.05]">
                                  {[
                                    {
                                      label: "Diagnostic source",
                                      mText: report.coreWebVitals.source,
                                      dText: report.coreWebVitals.source,
                                      mTone: "na" as SemanticTone,
                                      dTone: "na" as SemanticTone,
                                    },
                                    {
                                      label: "Performance score",
                                      mText: String(report.coreWebVitals.performanceScore ?? "—"),
                                      dText: String(report.coreWebVitals.desktop.performanceScore ?? "—"),
                                      mTone: evaluateMetricTone("score", report.coreWebVitals.performanceScore),
                                      dTone: evaluateMetricTone("score", report.coreWebVitals.desktop.performanceScore),
                                    },
                                    {
                                      label: "Loading (LCP)",
                                      mText: report.coreWebVitals.lcpMs ? `${(report.coreWebVitals.lcpMs / 1000).toFixed(2)} s` : "—",
                                      dText: report.coreWebVitals.desktop.lcpMs ? `${(report.coreWebVitals.desktop.lcpMs / 1000).toFixed(2)} s` : "—",
                                      mTone: evaluateMetricTone("lcp", report.coreWebVitals.lcpMs),
                                      dTone: evaluateMetricTone("lcp", report.coreWebVitals.desktop.lcpMs),
                                    },
                                    {
                                      label: "Responsiveness (INP)",
                                      mText: report.coreWebVitals.inpMs !== null ? `${report.coreWebVitals.inpMs} ms` : "—",
                                      dText: report.coreWebVitals.desktop.inpMs !== null ? `${report.coreWebVitals.desktop.inpMs} ms` : "—",
                                      mTone: evaluateMetricTone("inp", report.coreWebVitals.inpMs),
                                      dTone: evaluateMetricTone("inp", report.coreWebVitals.desktop.inpMs),
                                    },
                                    {
                                      label: "Visual stability (CLS)",
                                      mText: report.coreWebVitals.cls !== null ? String(report.coreWebVitals.cls) : "—",
                                      dText: report.coreWebVitals.desktop.cls !== null ? String(report.coreWebVitals.desktop.cls) : "—",
                                      mTone: evaluateMetricTone("cls", report.coreWebVitals.cls),
                                      dTone: evaluateMetricTone("cls", report.coreWebVitals.desktop.cls),
                                    },
                                    {
                                      label: "Total Blocking Time (TBT)",
                                      mText: report.coreWebVitals.tbtMs !== undefined && report.coreWebVitals.tbtMs !== null ? `${report.coreWebVitals.tbtMs} ms` : "—",
                                      dText: report.coreWebVitals.desktop.tbtMs !== null ? `${report.coreWebVitals.desktop.tbtMs} ms` : "—",
                                      mTone: evaluateMetricTone("tbt", report.coreWebVitals.tbtMs),
                                      dTone: evaluateMetricTone("tbt", report.coreWebVitals.desktop.tbtMs),
                                    },
                                    {
                                      label: "First Contentful Paint (FCP)",
                                      mText: report.coreWebVitals.fcpMs ? `${(report.coreWebVitals.fcpMs / 1000).toFixed(2)} s` : "—",
                                      dText: report.coreWebVitals.desktop.fcpMs ? `${(report.coreWebVitals.desktop.fcpMs / 1000).toFixed(2)} s` : "—",
                                      mTone: evaluateMetricTone("fcp", report.coreWebVitals.fcpMs),
                                      dTone: evaluateMetricTone("fcp", report.coreWebVitals.desktop.fcpMs),
                                    },
                                    {
                                      label: "Speed Index",
                                      mText: report.coreWebVitals.speedIndexMs ? `${(report.coreWebVitals.speedIndexMs / 1000).toFixed(2)} s` : "—",
                                      dText: report.coreWebVitals.desktop.speedIndexMs ? `${(report.coreWebVitals.desktop.speedIndexMs / 1000).toFixed(2)} s` : "—",
                                      mTone: evaluateMetricTone("si", report.coreWebVitals.speedIndexMs),
                                      dTone: evaluateMetricTone("si", report.coreWebVitals.desktop.speedIndexMs),
                                    },
                                  ].map((row) => (
                                    <tr key={row.label} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02]">
                                      <td className="px-5 py-2.5 font-medium text-slate-700 dark:text-slate-200">
                                        {row.label}
                                      </td>
                                      <td
                                        className={`px-4 py-2.5 font-semibold ${
                                          row.mTone === "na"
                                            ? "capitalize text-slate-500"
                                            : semanticCardClasses(row.mTone).value
                                        }`}
                                      >
                                        {row.mText}
                                      </td>
                                      <td
                                        className={`px-5 py-2.5 font-semibold ${
                                          row.dTone === "na"
                                            ? "capitalize text-slate-500"
                                            : semanticCardClasses(row.dTone).value
                                        }`}
                                      >
                                        {row.dText}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </section>
                        ) : null}

                        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            What to improve next
                          </h4>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Start with the highest-impact performance opportunities below.
                          </p>

                          <div className="mt-4 space-y-3.5">
                            {cwvOpportunitiesPartition.visible.length === 0 ? (
                              <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                                No major render-blocking scripts, unsized images, or TTFB bottlenecks detected.
                              </p>
                            ) : (
                              cwvOpportunitiesPartition.visible.map((opp, idx) => (
                                <div
                                  key={opp.id}
                                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-white/[0.08] dark:bg-[#14171D]/80"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                                        {idx + 1}. {opp.title}
                                      </p>
                                      {opp.displayValue ? (
                                        <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                          {opp.displayValue}
                                        </p>
                                      ) : null}
                                    </div>
                                    <span className="rounded border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3B5BDB] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#8BA3FF]">
                                      {opp.category || "PERFORMANCE"}
                                    </span>
                                  </div>

                                  {opp.suggestedStep ? (
                                    <div className="mt-3 rounded-lg border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs text-slate-700 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-200">
                                      <span className="font-semibold text-slate-900 dark:text-white">
                                        Suggested next step:{" "}
                                      </span>
                                      {opp.suggestedStep}
                                    </div>
                                  ) : null}

                                  {opp.topResources.length > 0 ? (
                                    <div className="mt-3">
                                      <p className="text-[11px] font-semibold text-[#3B5BDB] dark:text-[#8BA3FF]">
                                        Affected resources ({opp.topResources.length})
                                      </p>
                                      <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                        {opp.topResources.map((u) => (
                                          <li key={u} className="truncate">
                                            • {u}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  ) : null}
                                </div>
                              ))
                            )}
                          </div>

                          {cwvOpportunitiesPartition.lockedCount > 0 ? (
                            <div className="mt-4">
                              <StudioUpgradeBlurOverlay
                                title="Unlock All Prioritized Speed Fix Opportunities"
                                description="Reveal every render-blocking script, unsized image, and asset URL impacting Core Web Vitals."
                                badgeText="Pro"
                                lockedCount={cwvOpportunitiesPartition.lockedCount}
                              />
                            </div>
                          ) : null}
                        </section>

                        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {[
                              { label: "PERFORMANCE", score: activeCwv.performanceScore },
                              { label: "ACCESSIBILITY", score: activeCwv.accessibilityScore },
                              { label: "BEST PRACTICES", score: activeCwv.bestPracticesScore },
                              { label: "SEO", score: activeCwv.seoScore },
                            ].map((cat) => {
                              const style = semanticCardClasses(
                                evaluateMetricTone("score", cat.score),
                              );
                              return (
                                <div
                                  key={cat.label}
                                  className={`rounded-xl border p-4 text-center ${style.card}`}
                                >
                                  <p className={`text-2xl font-extrabold tabular-nums ${style.value}`}>
                                    {cat.score ?? "—"}
                                  </p>
                                  <p className="mt-1 text-[10px] font-bold tracking-wider text-slate-700 dark:text-slate-200">
                                    {cat.label}
                                  </p>
                                  <p className={`mt-0.5 text-[11px] font-semibold ${style.value}`}>
                                    {style.label}
                                  </p>
                                </div>
                              );
                            })}
                          </div>

                          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.08]">
                            <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300">
                              Lab Data ({cwvStrategy} Diagnostic Run)
                            </div>
                            <div className="divide-y divide-slate-100 text-xs dark:divide-white/[0.06]">
                              {[
                                {
                                  label: "Largest Contentful Paint (LCP)",
                                  valText: activeCwv.lcpMs ? `${(activeCwv.lcpMs / 1000).toFixed(2)} s` : "—",
                                  tone: evaluateMetricTone("lcp", activeCwv.lcpMs),
                                },
                                {
                                  label: "Cumulative Layout Shift (CLS)",
                                  valText: activeCwv.cls !== null ? String(activeCwv.cls) : "—",
                                  tone: evaluateMetricTone("cls", activeCwv.cls),
                                },
                                {
                                  label: "Total Blocking Time (TBT)",
                                  valText: activeCwv.tbtMs !== null ? `${activeCwv.tbtMs} ms` : "—",
                                  tone: evaluateMetricTone("tbt", activeCwv.tbtMs),
                                },
                                {
                                  label: "First Contentful Paint (FCP)",
                                  valText: activeCwv.fcpMs ? `${(activeCwv.fcpMs / 1000).toFixed(2)} s` : "—",
                                  tone: evaluateMetricTone("fcp", activeCwv.fcpMs),
                                },
                                {
                                  label: "Speed Index",
                                  valText: activeCwv.speedIndexMs ? `${(activeCwv.speedIndexMs / 1000).toFixed(2)} s` : "—",
                                  tone: evaluateMetricTone("si", activeCwv.speedIndexMs),
                                },
                              ].map((row) => {
                                const st = semanticCardClasses(row.tone);
                                return (
                                  <div
                                    key={row.label}
                                    className="flex items-center justify-between gap-3 px-4 py-3"
                                  >
                                    <span className="font-medium text-slate-800 dark:text-slate-200">
                                      {row.label}
                                    </span>
                                    <div className="flex items-center gap-2.5">
                                      <span className="font-mono font-semibold tabular-nums">
                                        {row.valText}
                                      </span>
                                      <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${st.badge}`}>
                                        {st.label}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </section>
                      </>
                    )}
                  </div>
                ) : null}

                {activeView === "crawlability" && report ? (
                  <div className="space-y-5">
                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        {
                          label: "robots.txt",
                          ok: report.robotsTxt.found,
                          detail: report.robotsTxt.found
                            ? `${report.robotsTxt.declaredSitemaps.length} sitemap(s) declared`
                            : "No robots.txt found at root",
                        },
                        {
                          label: "XML Sitemap",
                          ok: report.sitemap.found,
                          detail: report.sitemap.detectedUrl || "Not detected",
                        },
                        {
                          label: "llms.txt (AI Guide)",
                          ok: report.llmsTxt.found,
                          detail: report.llmsTxt.found
                            ? "Active at /llms.txt"
                            : "Optional — not published yet",
                        },
                      ].map((file) => {
                        const st = semanticCardClasses(file.ok ? "good" : "warn");
                        return (
                          <div key={file.label} className={`rounded-xl border p-4 ${st.card}`}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold">{file.label}</span>
                              <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${st.badge}`}>
                                {file.ok ? "Found" : "Missing"}
                              </span>
                            </div>
                            <p className="mt-1.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {file.detail}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <h3 className="text-sm font-bold">
                          AI Crawler &amp; Search Bot Policy Matrix
                        </h3>
                        <p className="text-xs text-slate-500">
                          Parsed directly from your live robots.txt directives.
                        </p>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[540px] divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.06]">
                          <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#14171D] dark:text-slate-400">
                            <tr>
                              <th className="px-5 py-2.5">User-Agent</th>
                              <th className="px-4 py-2.5">Vendor</th>
                              <th className="px-4 py-2.5">Purpose</th>
                              <th className="px-5 py-2.5 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                            {report.robotsTxt.aiBotPolicies.map((row) => (
                              <tr key={row.bot} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.02]">
                                <td className="px-5 py-3 font-mono font-semibold text-slate-900 dark:text-white">
                                  {row.bot}
                                </td>
                                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                  {row.vendor}
                                </td>
                                <td className="px-4 py-3">
                                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">
                                    {row.purpose}
                                  </span>
                                </td>
                                <td className="px-5 py-3 text-right">
                                  <span
                                    className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${
                                      row.status === "allowed"
                                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                        : row.status === "blocked"
                                          ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                                          : "bg-slate-100 text-slate-600 dark:bg-white/[0.08] dark:text-slate-300"
                                    }`}
                                  >
                                    {row.status === "allowed"
                                      ? "Allowed"
                                      : row.status === "blocked"
                                        ? "Disallowed"
                                        : "Default (Open)"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>

                    {generatorLocked ? (
                      <StudioUpgradeBlurOverlay
                        title="Unlock Unlimited Technical Code Generators"
                        description="Generate tailored robots.txt AI policies, XML Sitemaps, Redirect rules, @graph Schema, and Hreflang tags."
                        badgeText="Pro"
                      />
                    ) : (
                      <div className="grid gap-5 lg:grid-cols-2">
                        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                            <span className="font-mono text-xs font-bold">robots.txt</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopy("robots", generatedRobotsTxt)}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                              >
                                {copiedKey === "robots" ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                                {copiedKey === "robots" ? "Copied" : "Copy"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadText("robots.txt", generatedRobotsTxt)}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                              >
                                <Download size={11} />
                                .txt
                              </button>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 border-b border-slate-200 px-4 py-2.5 text-[11px] dark:border-white/[0.08]">
                            <button
                              type="button"
                              onClick={() => setAllowAiSearchBots((v) => !v)}
                              className={`rounded-md border px-2.5 py-1 font-semibold transition ${
                                allowAiSearchBots
                                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                  : "border-slate-200 text-slate-500 dark:border-white/10"
                              }`}
                            >
                              AI Search Bots: {allowAiSearchBots ? "Allowed" : "Blocked"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setAllowAiTrainingBots((v) => !v)}
                              className={`rounded-md border px-2.5 py-1 font-semibold transition ${
                                allowAiTrainingBots
                                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                  : "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                              }`}
                            >
                              AI Training Bots: {allowAiTrainingBots ? "Allowed" : "Blocked"}
                            </button>
                          </div>
                          <pre className="max-h-60 overflow-auto p-4 font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                            {generatedRobotsTxt}
                          </pre>
                        </section>

                        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                            <span className="font-mono text-xs font-bold">sitemap.xml</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopy("sitemap", generatedSitemapXml)}
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                              >
                                {copiedKey === "sitemap" ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                                {copiedKey === "sitemap" ? "Copied" : "Copy"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDownloadText("sitemap.xml", generatedSitemapXml, "application/xml")
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                              >
                                <Download size={11} />
                                .xml
                              </button>
                            </div>
                          </div>
                          <pre className="max-h-[290px] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                            {generatedSitemapXml}
                          </pre>
                        </section>
                      </div>
                    )}
                  </div>
                ) : null}

                {activeView === "redirects" && report ? (
                  <div className="space-y-5">
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <h3 className="text-sm font-bold">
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
                            label: "Security Headers",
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

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <h3 className="text-sm font-bold">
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
                            <span className="shrink-0 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                              HTTP {hop.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                        <h3 className="text-xs font-bold uppercase tracking-wider">
                          Redirect Rule Generator
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleCopy("redirect", generatedRedirectRule)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                        >
                          {copiedKey === "redirect" ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                          {copiedKey === "redirect" ? "Copied" : "Copy"}
                        </button>
                      </div>
                      <div className="space-y-3 p-5">
                        <div className="grid gap-2.5 sm:grid-cols-3">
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
                        <pre className="overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                          {generatedRedirectRule}
                        </pre>
                      </div>
                    </section>
                  </div>
                ) : null}

                {activeView === "schema" && report ? (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          Detected Schema.org Entities ({report.schema.types.length})
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {report.schema.types.length === 0 ? (
                            <span className="text-xs text-slate-500">None detected on page</span>
                          ) : (
                            report.schema.types.map((t) => (
                              <span
                                key={t}
                                className="rounded-md border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#3B5BDB] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#8BA3FF]"
                              >
                                {t}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          report.schema.invalidCount === 0
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                        }`}
                      >
                        {report.schema.invalidCount === 0
                          ? "0 syntax errors"
                          : `${report.schema.invalidCount} invalid block(s)`}
                      </span>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-2">
                      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                          <span className="text-xs font-bold">Structured Data Validator</span>
                          <button
                            type="button"
                            onClick={handleValidateSchema}
                            className="rounded-md bg-[#3B5BDB] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#364FC7] dark:bg-[#4F6BFF]"
                          >
                            Validate JSON-LD
                          </button>
                        </div>
                        <div className="p-4">
                          <textarea
                            rows={10}
                            value={schemaPasteInput}
                            onChange={(e) => setSchemaPasteInput(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed dark:border-white/10 dark:bg-[#14171D]"
                          />
                          {schemaValidationResult ? (
                            <p
                              className={`mt-2.5 rounded-lg border px-3 py-2 text-xs font-medium ${
                                schemaValidationResult.valid
                                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                  : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                              }`}
                            >
                              {schemaValidationResult.message}
                            </p>
                          ) : null}
                        </div>
                      </section>

                      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                          <span className="font-mono text-xs font-bold">@graph JSON-LD Generator</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy("schema", report.schema.generatedGraphJsonLd)
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                          >
                            {copiedKey === "schema" ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                            {copiedKey === "schema" ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <pre className="max-h-[300px] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                          {report.schema.generatedGraphJsonLd}
                        </pre>
                      </section>
                    </div>
                  </div>
                ) : null}

                {activeView === "links-hreflang" && report ? (
                  <div className="space-y-5">
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
                        <h3 className="text-sm font-bold">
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
                              className="flex items-center justify-between gap-3 px-5 py-2.5 text-xs hover:bg-slate-50/50 dark:hover:bg-white/[0.02]"
                            >
                              <span className="truncate font-mono text-[11px]">
                                {link.url}
                              </span>
                              <span
                                className={`shrink-0 rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                                  link.ok
                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                    : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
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
                            badgeText="Pro"
                            lockedCount={linksPartition.lockedCount}
                          />
                        </div>
                      ) : null}
                    </section>

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#181C24]">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3 dark:border-white/[0.08] dark:bg-[#14171D]">
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Hreflang Tag Generator
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy("hreflang", generatedHreflangTags)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24]"
                        >
                          {copiedKey === "hreflang" ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                          {copiedKey === "hreflang" ? "Copied" : "Copy"}
                        </button>
                      </div>
                      <div className="space-y-3 p-5">
                        <textarea
                          rows={4}
                          value={hreflangPairs}
                          onChange={(e) => setHreflangPairs(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-[11px] dark:border-white/10 dark:bg-[#14171D]"
                        />
                        <pre className="overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-[11px] dark:border-white/[0.06] dark:bg-[#14171D]">
                          {generatedHreflangTags}
                        </pre>
                      </div>
                    </section>
                  </div>
                ) : null}
              </main>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
