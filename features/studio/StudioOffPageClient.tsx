"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
  StudioQuickToolsDropdown,
  StudioStatusBadge,
  StudioTableShell,
} from "./ui";
import {
  createDefaultStudioState,
  dispatchStudioDrawer,
  loadStudioState,
  subscribeStudioState,
} from "@/lib/studio/store";
import type { StudioWorkspaceState } from "@/lib/studio/types";

interface VerifiedBacklinkRow {
  referringUrl: string;
  httpStatus: number;
  found: boolean;
  anchorText: string;
  relType: string;
  targetHref: string;
}

interface OffPageStrategy {
  linkableAssets: Array<{
    title: string;
    assetFormat: string;
    whyJournalistsAndBlogsLink: string;
    targetLinkerPersona: string;
  }>;
  competitorGapAngles: string[];
  outreachTemplates: Array<{
    scenario: string;
    subjectLine: string;
    bodyTemplate: string;
  }>;
}

const OFFPAGE_DRAWER_TOOLS = [
  { slug: "competitor-backlink-gap-analyzer", label: "Competitor Backlink Gap" },
  { slug: "backlink-verification-tool", label: "Backlink Verifier" },
  { slug: "unlinked-brand-mention-checker", label: "Brand Mentions" },
  { slug: "digital-pr-linkable-asset-planner", label: "Digital PR Planner" },
  { slug: "outreach-email-builder", label: "Outreach Email Builder" },
  { slug: "anchor-text-analyzer", label: "Anchor Text Analyzer" },
];

export default function StudioOffPageClient() {
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [activeTab, setActiveTab] = useState<"strategy" | "verifier">("strategy");
  const [competitorInput, setCompetitorInput] = useState("");
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [strategy, setStrategy] = useState<OffPageStrategy | null>(null);

  const [referringInput, setReferringInput] = useState("");
  const [verifyingLinks, setVerifyingLinks] = useState(false);
  const [backlinkRows, setBacklinkRows] = useState<VerifiedBacklinkRow[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    setStudio(loadStudioState());
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  const cleanDomain = activeSite
    ? activeSite.url.replace(/^https?:\/\//, "").replace(/\/.*$/, "")
    : "yourdomain.com";
  const brandName = activeSite?.name || "Your Brand";

  const handleGenerateStrategy = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratingPlan(true);
    try {
      const competitors = competitorInput
        .split(/[\n,;]+/)
        .map((d) => d.trim())
        .filter(Boolean);
      const res = await fetch("/api/studio/seo-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "off-page",
          siteUrl: activeSite?.url || "",
          siteName: brandName,
          niche: activeSite?.coreOfferSummary || activeSite?.niche || "SEO & SaaS",
          competitorDomains: competitors,
          generateStrategy: true,
        }),
      });
      const payload = (await res.json()) as { strategy?: OffPageStrategy };
      if (res.ok && payload.strategy) {
        setStrategy(payload.strategy);
      }
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleVerifyBacklinks = async (e: React.FormEvent) => {
    e.preventDefault();
    const urls = referringInput
      .split(/\r?\n/)
      .map((u) => u.trim())
      .filter(Boolean)
      .slice(0, 10);
    if (urls.length === 0) return;

    setVerifyingLinks(true);
    try {
      const res = await fetch("/api/studio/seo-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "off-page",
          siteUrl: activeSite?.url || `https://${cleanDomain}`,
          verifyUrls: urls,
          generateStrategy: false,
        }),
      });
      const payload = (await res.json()) as {
        verifiedBacklinks?: VerifiedBacklinkRow[];
      };
      if (res.ok && Array.isArray(payload.verifiedBacklinks)) {
        setBacklinkRows(payload.verifiedBacklinks);
      }
    } finally {
      setVerifyingLinks(false);
    }
  };

  const copyOutreach = (idx: number, subject: string, body: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    }
  };

  const searchOperators = [
    {
      label: "Unlinked Brand Mentions",
      query: `"${brandName}" -site:${cleanDomain}`,
    },
    {
      label: "Niche Resource & Roundup Pages",
      query: `${activeSite?.niche || "seo tools"} (intitle:"resources" OR intitle:"best tools") -site:${cleanDomain}`,
    },
    {
      label: "Guest Editorial & Comparison Opportunities",
      query: `"${activeSite?.niche || "marketing"}" ("vs" OR "alternatives") -site:${cleanDomain}`,
    },
  ];

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Off-Page SEO, Backlinks & Digital PR Workbench"
        subtitle="Build niche linkable assets, uncover unlinked brand mentions, draft outreach pitches, and verify live dofollow backlinks & anchors."
        actions={
          <StudioQuickToolsDropdown
            items={OFFPAGE_DRAWER_TOOLS.map((tool) => ({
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

      <StudioFilterBar
        tabs={[
          { id: "strategy", label: "Digital PR & Outreach Plan" },
          { id: "verifier", label: "Live Backlink & Anchor Verifier" },
        ]}
        activeTabId={activeTab}
        onTabChange={(id) => setActiveTab(id as "strategy" | "verifier")}
      />

      {activeTab === "strategy" ? (
        <div className="space-y-5">
          {/* AI Linkable Asset & Competitor Gap Generator */}
          <div className={`${STUDIO_TOKENS.card} p-5`}>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Generate Niche Linkable Assets &amp; Outreach Playbook
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Enter 1–3 competitor domains (optional) to tailor linkable
              micro-tool, benchmark data, and outreach email angles for{" "}
              {brandName}.
            </p>
            <form
              onSubmit={handleGenerateStrategy}
              className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                value={competitorInput}
                onChange={(e) => setCompetitorInput(e.target.value)}
                placeholder="Optional competitor domains (e.g., competitor1.com, competitor2.io)..."
                className={`${STUDIO_TOKENS.input} flex-1`}
              />
              <button
                type="submit"
                disabled={generatingPlan}
                className={`${STUDIO_TOKENS.primaryBtn} shrink-0`}
              >
                {generatingPlan ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    <span>Generate Plan</span>
                  </>
                )}
              </button>
            </form>

            {/* 1-Click Live Search Prospecting Queries */}
            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {searchOperators.map((op) => (
                <a
                  key={op.label}
                  href={`https://www.google.com/search?q=${encodeURIComponent(
                    op.query,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-900 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-300 dark:hover:border-white/20 dark:hover:text-white"
                >
                  <span className="truncate">{op.label}</span>
                  <ExternalLink size={12} className="shrink-0 opacity-60" />
                </a>
              ))}
            </div>
          </div>

          {strategy && (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className={`${STUDIO_TOKENS.card} overflow-hidden lg:col-span-6`}>
                <div className="border-b border-slate-200/80 p-5 dark:border-white/[0.06]">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Recommended Linkable Assets
                  </h3>
                </div>
                <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                  {strategy.linkableAssets.map((asset, i) => (
                    <div key={i} className="p-5">
                      <StudioStatusBadge
                        tone="info"
                        label={asset.assetFormat}
                      />
                      <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                        {asset.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {asset.whyJournalistsAndBlogsLink}
                      </p>
                      <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Target linkers: {asset.targetLinkerPersona}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`${STUDIO_TOKENS.card} overflow-hidden lg:col-span-6`}>
                <div className="border-b border-slate-200/80 p-5 dark:border-white/[0.06]">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Personalized Outreach Email Templates
                  </h3>
                </div>
                <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                  {strategy.outreachTemplates.map((tpl, idx) => (
                    <div key={idx} className="p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 dark:text-white">
                          {tpl.scenario}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyOutreach(
                              idx,
                              tpl.subjectLine,
                              tpl.bodyTemplate,
                            )
                          }
                          className={STUDIO_TOKENS.secondaryBtn}
                        >
                          {copiedIdx === idx ? (
                            <>
                              <Check size={11} className="text-emerald-500" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy size={11} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-2 text-xs font-medium text-[#3B5BDB] dark:text-[#8DA2FF]">
                        Subject: {tpl.subjectLine}
                      </p>
                      <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {tpl.bodyTemplate}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: LIVE BACKLINK & DOFOLLOW ANCHOR VERIFIER */
        <div className="space-y-4">
          <div className={`${STUDIO_TOKENS.card} p-5`}>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Live Backlink, Anchor Text &amp; Dofollow Verifier
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Paste up to 10 partner or referring page URLs (one per line) to
              verify live links pointing to <strong>{cleanDomain}</strong>,
              exact anchor text, and <code>dofollow</code> vs.{" "}
              <code>nofollow</code> status.
            </p>

            <form onSubmit={handleVerifyBacklinks} className="mt-4 space-y-3">
              <textarea
                rows={4}
                value={referringInput}
                onChange={(e) => setReferringInput(e.target.value)}
                placeholder={
                  "https://partnerblog.com/seo-guide\nhttps://example.org/resources"
                }
                className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3B5BDB] focus:outline-none dark:border-white/[0.1] dark:bg-[#0D1017] dark:text-white dark:focus:border-[#4F6BFF]"
              />
              <button
                type="submit"
                disabled={verifyingLinks}
                className={STUDIO_TOKENS.primaryBtn}
              >
                {verifyingLinks ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <Link2 size={13} />
                    <span>Verify Live Backlinks</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {backlinkRows.length > 0 && (
            <StudioTableShell>
              <table className="w-full min-w-[640px] lg:min-w-0 divide-y divide-slate-200/80 text-left text-xs dark:divide-white/[0.06]">
                <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-white/[0.02] dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Referring Page</th>
                    <th className="px-3 py-2.5">Link Status</th>
                    <th className="px-3 py-2.5">Rel Attribute</th>
                    <th className="px-4 py-2.5">Anchor Text</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                  {backlinkRows.map((row) => (
                    <tr
                      key={row.referringUrl}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                    >
                      <td className="max-w-xs truncate px-4 py-3 text-slate-700 dark:text-slate-300">
                        {row.referringUrl}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        {row.found ? (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 size={13} /> Active Link
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                            <XCircle size={13} /> Not Found (HTTP{" "}
                            {row.httpStatus || "Err"})
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 uppercase">
                        <StudioStatusBadge
                          tone={
                            row.relType === "dofollow" ? "success" : "warning"
                          }
                          label={row.relType}
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                        {row.anchorText || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </StudioTableShell>
          )}
        </div>
      )}
    </StudioPageCanvas>
  );
}
