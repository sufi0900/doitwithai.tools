"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FilePenLine,
  Upload,
  XCircle,
} from "lucide-react";
import type {
  AnchorDiversitySummary,
  DomainAuthorityBenchmarkRow,
  ProspectingOperatorItem,
  VerifiedBacklinkV2,
} from "@/lib/studio/off-page-audit.server";
import type { OffPagePrOutreachPack } from "@/app/api/studio/off-page-v2/route";
import { StudioUpgradeBlurOverlay } from "./ui";

export interface OffPageAuthorityDashboardProps {
  authorityRows: DomainAuthorityBenchmarkRow[];
  prospectingQueries: ProspectingOperatorItem[];
  verifiedBacklinks: VerifiedBacklinkV2[];
  anchorSummary: AnchorDiversitySummary | null;
  prPack: OffPagePrOutreachPack | null;
  aiOutreachLocked?: boolean;
  onCsvFileLoaded?: (csvText: string) => void;
  onDraftAssetInWriter?: (title: string, angle: string) => void;
}

/**
 * High-craft Off-Page SEO, Digital PR & GSC CSV Backlink Verification UI.
 * Matches matte-charcoal (#14171D / #181C24) & crisp light (#FFFFFF) Studio tokens.
 */
export function OffPageAuthorityDashboard({
  authorityRows,
  prospectingQueries,
  verifiedBacklinks,
  anchorSummary,
  prPack,
  aiOutreachLocked = false,
  onCsvFileLoaded,
  onDraftAssetInWriter,
}: OffPageAuthorityDashboardProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onCsvFileLoaded) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onCsvFileLoaded(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div data-testid="offpage-authority-dashboard-v2" className="space-y-6">
      {/* Authority Benchmark + Smart Prospecting Queries */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Domain Authority Benchmark (Open PageRank)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Real 0–10 domain authority comparison (zero fabricated scores).
          </p>
          <div className="mt-3 space-y-2.5">
            {authorityRows.length === 0 ? (
              <p className="text-xs text-slate-400">
                Run an authority check to compare your domain with competitors.
              </p>
            ) : (
              authorityRows.map((row) => (
                <div
                  key={row.domain}
                  className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {row.domain}{" "}
                      {row.isOwnSite && (
                        <span className="ml-1 rounded bg-[#3B5BDB]/10 px-1.5 py-0.5 text-[10px] text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#4F6BFF]">
                          Your Site
                        </span>
                      )}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                      {row.pageRankDecimal !== null
                        ? `${row.pageRankDecimal} / 10`
                        : "N/A"}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-[#3B5BDB] dark:bg-[#4F6BFF]"
                      style={{
                        width: `${row.pageRankDecimal !== null ? Math.min(100, row.pageRankDecimal * 10) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-white/[0.08] dark:bg-[#181C24]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            1-Click Prospecting &amp; Brand Mention Operators
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Uncover unlinked brand mentions, guest-post targets, and AI-cited
            comparison listicles.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {prospectingQueries.map((op) => (
              <a
                key={op.id}
                href={op.searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-200 dark:hover:border-[#4F6BFF]"
              >
                <span className="truncate">{op.label}</span>
                <ExternalLink size={13} className="shrink-0 opacity-70" />
              </a>
            ))}
          </div>

          {onCsvFileLoaded && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/50 px-4 py-3 dark:border-white/15 dark:bg-[#14171D]/60">
              <div className="text-xs">
                <p className="font-semibold text-slate-900 dark:text-white">
                  Import Google Search Console External Links CSV
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Export from GSC → Links → External Links and drop the CSV to
                  verify live links &amp; anchor diversity.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-200">
                <Upload size={13} />
                <span>Upload GSC CSV</span>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Anchor Diversity + Live Verified Backlinks */}
      {verifiedBacklinks.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-white/[0.08]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Live Backlink &amp; Anchor Diversity Audit (
              {verifiedBacklinks.length} Checked)
            </h3>
            {anchorSummary && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums">
                <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                  {anchorSummary.dofollowCount} Dofollow
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                  Branded: {anchorSummary.brandedCount} · Descriptive:{" "}
                  {anchorSummary.descriptiveCount} · Generic:{" "}
                  {anchorSummary.genericCount}
                </span>
              </div>
            )}
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[680px] divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.06]">
              <thead className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2 pr-3">Referring URL</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Rel</th>
                  <th className="px-3 py-2">Anchor Text</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {verifiedBacklinks.map((row) => (
                  <tr key={row.referringUrl}>
                    <td className="max-w-xs truncate py-2.5 pr-3 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                      {row.referringUrl}
                    </td>
                    <td className="px-3 py-2.5">
                      {row.isLive ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 size={13} /> Live ({row.httpStatus})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                          <XCircle size={13} /> Missing ({row.httpStatus || "Err"})
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 uppercase font-semibold">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] text-slate-700 dark:bg-white/[0.06] dark:text-slate-300">
                        {row.relType}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-800 dark:text-slate-200">
                      {row.anchorText || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AI Digital PR, Guest Post Pitches & Outreach Templates */}
      {aiOutreachLocked ? (
        <StudioUpgradeBlurOverlay
          title="Unlock AI Digital PR Blueprints, Guest Post Pitches & Outreach Pack"
          description="Generate tailored linkable asset ideas, high-acceptance guest post pitches, and human outreach templates connected to your site's Brand DNA."
          badgeText="Pro Creator"
        />
      ) : prPack ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Recommended Linkable Assets
              </h3>
              <div className="mt-3 space-y-3">
                {prPack.linkableAssets.map((asset, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#4F6BFF]">
                        {asset.assetFormat}
                      </span>
                      {onDraftAssetInWriter && (
                        <button
                          type="button"
                          onClick={() =>
                            onDraftAssetInWriter(
                              asset.title,
                              asset.whyPublishersLink,
                            )
                          }
                          className="inline-flex items-center gap-1 font-semibold text-[#3B5BDB] hover:underline dark:text-[#4F6BFF]"
                        >
                          <FilePenLine size={11} />
                          <span>Draft in Writer</span>
                        </button>
                      )}
                    </div>
                    <p className="mt-2 font-semibold text-slate-900 dark:text-white">
                      {asset.title}
                    </p>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">
                      {asset.whyPublishersLink}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C24]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Personalized Outreach Templates
              </h3>
              <div className="mt-3 space-y-3">
                {prPack.outreachTemplates.map((tpl, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs dark:border-white/[0.06] dark:bg-[#14171D]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {tpl.scenario}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            `tpl-${idx}`,
                            `Subject: ${tpl.subjectLine}\n\n${tpl.bodyTemplate}`,
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-200"
                      >
                        {copiedId === `tpl-${idx}` ? (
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
                    <p className="mt-1.5 font-medium text-[#3B5BDB] dark:text-[#4F6BFF]">
                      Subject: {tpl.subjectLine}
                    </p>
                    <pre className="mt-1.5 whitespace-pre-wrap font-sans leading-relaxed text-slate-600 dark:text-slate-300">
                      {tpl.bodyTemplate}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
