"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioPageCanvas,
  StudioPageHeader,
  StudioQuickToolsDropdown,
  StudioStatusBadge,
} from "./ui";
import {
  createDefaultStudioState,
  dispatchStudioDrawer,
  loadStudioState,
  subscribeStudioState,
} from "@/lib/studio/store";
import type { StudioWorkspaceState } from "@/lib/studio/types";
import ToolUrlInput from "@/features/tool-ui/ToolUrlInput";

interface TechnicalInspectionResult {
  inspectedUrl: string;
  httpStatus: number;
  httpsEnabled: boolean;
  metaRobots: string;
  isIndexable: boolean;
  canonical: string;
  viewportConfigured: boolean;
  htmlLang: string;
  openGraphComplete: boolean;
  hasRobotsTxt: boolean;
  robotsTxtPreview: string;
  hasLlmsTxt: boolean;
  llmsTxtPreview: string;
  hasSitemapXml: boolean;
  schemaTypes: string[];
  rawJsonLdCount: number;
  generatedGraphSchema: string;
  linkChecks: Array<{ url: string; status: number; ok: boolean }>;
  checkedAtIso: string;
}

const TECHNICAL_DRAWER_TOOLS = [
  { slug: "schema-markup-generator", label: "@graph Schema Builder" },
  { slug: "robots-txt-generator", label: "robots.txt Generator" },
  { slug: "llms-txt-generator", label: "llms.txt AI Crawler Builder" },
  { slug: "sitemap-xml-generator", label: "XML Sitemap Builder" },
  { slug: "core-web-vitals-checker", label: "Core Web Vitals Checker" },
  { slug: "faq-schema-validator", label: "FAQ Schema Validator" },
];

export default function StudioTechnicalClient() {
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [urlInput, setUrlInput] = useState("");
  const [inspecting, setInspecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [report, setReport] = useState<TechnicalInspectionResult | null>(null);
  const [copiedSchema, setCopiedSchema] = useState(false);

  useEffect(() => {
    const initial = loadStudioState();
    setStudio(initial);
    const active =
      initial.sites.find((s) => s.id === initial.activeSiteId) ||
      initial.sites[0];
    if (active?.url) setUrlInput(active.url);
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const handleRunTechnicalAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!urlInput.trim()) {
      setErrorMsg("Enter a domain or page URL to inspect.");
      return;
    }

    setInspecting(true);
    try {
      const res = await fetch("/api/studio/seo-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "technical",
          url: urlInput.trim(),
        }),
      });
      const payload = (await res.json()) as {
        error?: string;
        technical?: TechnicalInspectionResult;
      };
      if (!res.ok || payload.error || !payload.technical) {
        throw new Error(payload.error || "Technical inspection failed.");
      }
      setReport(payload.technical);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Technical inspection failed.",
      );
    } finally {
      setInspecting(false);
    }
  };

  const handleCopySchema = () => {
    if (!report?.generatedGraphSchema) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(
        `<script type="application/ld+json">\n${report.generatedGraphSchema}\n</script>`,
      );
      setCopiedSchema(true);
      setTimeout(() => setCopiedSchema(false), 1800);
    }
  };

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Technical SEO, Crawlability & Schema Workbench"
        subtitle="Inspect live HTTP status, indexability, canonicals, robots.txt, llms.txt, XML sitemap, link health, and @graph JSON-LD schema."
        actions={
          <StudioQuickToolsDropdown
            items={TECHNICAL_DRAWER_TOOLS.map((tool) => ({
              label: tool.label,
              onClick: () =>
                dispatchStudioDrawer({
                  type: "open-tool",
                  slug: tool.slug,
                  title: tool.label,
                }),
            }))}
          />
        }
      />

      <div className={`${STUDIO_TOKENS.card} p-4`}>
        <form
          onSubmit={handleRunTechnicalAudit}
          className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <ToolUrlInput
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            urlKind="domain"
            placeholder="https://yourdomain.com"
            className={`${STUDIO_TOKENS.input} flex-1`}
          />
          <button
            type="submit"
            disabled={inspecting}
            className={`${STUDIO_TOKENS.primaryBtn} shrink-0`}
          >
            {inspecting ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Inspecting...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={13} />
                <span>Inspect Health</span>
              </>
            )}
          </button>
        </form>

        {errorMsg && (
          <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
            {errorMsg}
          </p>
        )}
      </div>

      {report && (
        <div className="space-y-5">
          {/* Core Crawlability & Protocol Matrix */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "HTTP & Indexability",
                ok: report.httpStatus === 200 && report.isIndexable,
                value: `HTTP ${report.httpStatus} · ${report.isIndexable ? "Indexable" : "NOINDEX"}`,
                detail: `meta robots: ${report.metaRobots}`,
              },
              {
                label: "Canonical & HTTPS",
                ok: Boolean(report.canonical) && report.httpsEnabled,
                value: report.canonical
                  ? "Canonical Present"
                  : "Missing Canonical",
                detail: report.canonical || "Add <link rel='canonical'>",
              },
              {
                label: "robots.txt & XML Sitemap",
                ok: report.hasRobotsTxt && report.hasSitemapXml,
                value: `${report.hasRobotsTxt ? "robots.txt OK" : "No robots.txt"} · ${report.hasSitemapXml ? "Sitemap OK" : "No Sitemap"}`,
                detail: report.hasLlmsTxt
                  ? "llms.txt AI crawler manifest active"
                  : "Optional: add /llms.txt for AI crawlers",
              },
              {
                label: "@graph JSON-LD Schema",
                ok: report.schemaTypes.length > 0,
                value:
                  report.schemaTypes.length > 0
                    ? `${report.schemaTypes.length} Entity Types`
                    : "No JSON-LD Found",
                detail:
                  report.schemaTypes.join(", ") ||
                  "Copy generated @graph schema below",
              },
            ].map((card) => (
              <div key={card.label} className={`${STUDIO_TOKENS.card} p-4`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {card.label}
                  </span>
                  {card.ok ? (
                    <CheckCircle2 size={14} className="text-emerald-500" />
                  ) : (
                    <XCircle size={14} className="text-amber-500" />
                  )}
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {card.value}
                </p>
                <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                  {card.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Sampled Link HTTP Status Check */}
            <div className={`${STUDIO_TOKENS.card} overflow-hidden lg:col-span-6`}>
              <div className="border-b border-slate-200/80 p-5 dark:border-white/[0.06]">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Live Link Status Sample ({report.linkChecks.length} URLs
                  Checked)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Verifies live HTTP status codes across sampled internal and
                  outbound links on the inspected URL.
                </p>
              </div>

              <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                {report.linkChecks.map((lnk) => (
                  <div
                    key={lnk.url}
                    className="flex items-center justify-between gap-2 px-5 py-2.5 text-xs"
                  >
                    <span className="truncate text-slate-700 dark:text-slate-300">
                      {lnk.url}
                    </span>
                    <StudioStatusBadge
                      tone={lnk.ok ? "success" : "warning"}
                      label={lnk.status ? `HTTP ${lnk.status}` : "Timeout"}
                    />
                  </div>
                ))}
              </div>

              {report.robotsTxtPreview && (
                <div className="border-t border-slate-200/80 p-5 dark:border-white/[0.06]">
                  <p className="mb-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Live <code>/robots.txt</code> Preview
                  </p>
                  <pre className="max-h-40 overflow-auto rounded-lg border border-slate-200/80 bg-slate-50 p-3 text-[11px] text-slate-700 dark:border-white/[0.06] dark:bg-[#0D1017] dark:text-slate-300">
                    {report.robotsTxtPreview}
                  </pre>
                </div>
              )}
            </div>

            {/* Ready-to-Paste @graph JSON-LD Schema */}
            <div className={`${STUDIO_TOKENS.card} p-5 lg:col-span-6`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Ready-to-Deploy <code>@graph</code> JSON-LD Schema
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Connects Organization, WebSite, and WebPage entities
                    cleanly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopySchema}
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  {copiedSchema ? (
                    <>
                      <Check size={12} className="text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy &lt;script&gt;</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="mt-4 max-h-80 overflow-auto rounded-lg border border-slate-200/80 bg-slate-50 p-4 text-[11px] leading-relaxed text-slate-800 dark:border-white/[0.06] dark:bg-[#0D1017] dark:text-slate-200">
                {report.generatedGraphSchema}
              </pre>
            </div>
          </div>
        </div>
      )}
    </StudioPageCanvas>
  );
}
