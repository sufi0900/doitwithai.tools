"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Plus,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { STUDIO_TOKENS } from "./StudioPrimitives";

export interface RawCsvKeywordRow {
  keyword: string;
  searchVolume?: number | null;
  kdEstimate?: number | null;
  intent?: string | null;
  url?: string | null;
  clicks?: number | null;
  impressions?: number | null;
  ctr?: number | null;
  position?: number | null;
}

export interface AnalyzedKeywordIdeaClient {
  keyword: string;
  secondaryKeywords: string[];
  clusterName: string;
  intent: "informational" | "commercial" | "transactional" | "navigational";
  funnelStage: "TOFU" | "MOFU" | "BOFU";
  brandFitScore: number;
  reason: string;
  suggestedTitle: string;
  suggestedSlug: string;
  searchVolume: number | null;
  kdEstimate: number | null;
  actionType: "new_opportunity" | "existing_optimize" | "cannibalized" | "already_won";
  overlapUrl: string | null;
  source: "csv_import" | "gsc" | "ai";
}

export interface FilteredKeywordItemClient {
  keyword: string;
  brandFitScore: number;
  reason: string;
  searchVolume: number | null;
}

interface ImportCsvApiResponse {
  ok?: boolean;
  error?: string;
  summary?: {
    uploadedRows: number;
    processedRows: number;
    maxRowsForPlan: number;
    truncatedByPlanLimit: boolean;
    duplicatesSkipped: number;
    acceptedNewIdeasCount: number;
    routedToExistingPagesCount: number;
    filteredOutCount: number;
    savedCount?: number;
  };
  acceptedNewIdeas?: AnalyzedKeywordIdeaClient[];
  routedToExistingPages?: AnalyzedKeywordIdeaClient[];
  filteredOut?: FilteredKeywordItemClient[];
}

function splitDelimitedLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  out.push(current.trim());
  return out;
}

function parseNumberSafe(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[,%\s]/g, "").trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function parseKeywordCsvText(text: string): RawCsvKeywordRow[] {
  const cleanText = text.replace(/^\uFEFF/, "").trim();
  if (!cleanText) return [];
  const lines = cleanText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];

  const firstLine = lines[0]!;
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const delimiter = tabCount >= commaCount && tabCount > 0 ? "\t" : ",";

  const headers = splitDelimitedLine(firstLine, delimiter).map((h) =>
    h.toLowerCase().replace(/["'`]/g, "").trim(),
  );

  const findCol = (patterns: string[]) =>
    headers.findIndex((h) => patterns.some((p) => h === p || h.includes(p)));

  const kwIdx = findCol(["keyword", "query", "top queries", "search term"]);
  const hasHeader = kwIdx !== -1;
  const resolvedKwIdx = hasHeader ? kwIdx : 0;
  const volIdx = hasHeader
    ? findCol(["search volume", "volume", "avg. monthly searches"])
    : -1;
  const kdIdx = hasHeader
    ? findCol(["keyword difficulty", "difficulty", "kd"])
    : -1;
  const intentIdx = hasHeader ? findCol(["intent"]) : -1;
  const urlIdx = hasHeader
    ? findCol(["url", "landing page", "top pages", "page"])
    : -1;
  const clicksIdx = hasHeader ? findCol(["clicks"]) : -1;
  const impIdx = hasHeader ? findCol(["impressions"]) : -1;
  const ctrIdx = hasHeader ? findCol(["ctr"]) : -1;
  const posIdx = hasHeader ? findCol(["position", "pos"]) : -1;

  const startRow = hasHeader ? 1 : 0;
  const rows: RawCsvKeywordRow[] = [];

  for (let i = startRow; i < lines.length; i += 1) {
    const cols = splitDelimitedLine(lines[i]!, delimiter);
    const kw = (cols[resolvedKwIdx] || "").replace(/^"|"$/g, "").trim();
    if (kw.length < 2 || kw.length > 180) continue;

    const rawVol = volIdx >= 0 ? parseNumberSafe(cols[volIdx]) : null;
    const rawKd = kdIdx >= 0 ? parseNumberSafe(cols[kdIdx]) : null;
    const rawClicks = clicksIdx >= 0 ? parseNumberSafe(cols[clicksIdx]) : null;
    const rawImp = impIdx >= 0 ? parseNumberSafe(cols[impIdx]) : null;
    const rawCtrRaw = ctrIdx >= 0 ? cols[ctrIdx] : undefined;
    let rawCtr = parseNumberSafe(rawCtrRaw);
    if (rawCtr !== null && (rawCtrRaw?.includes("%") || rawCtr > 1)) {
      rawCtr = Math.min(1, Math.max(0, rawCtr / 100));
    }
    const rawPos = posIdx >= 0 ? parseNumberSafe(cols[posIdx]) : null;

    rows.push({
      keyword: kw,
      searchVolume:
        rawVol !== null ? Math.min(50_000_000, Math.max(0, Math.round(rawVol))) : null,
      kdEstimate: rawKd !== null ? Math.min(100, Math.max(0, rawKd)) : null,
      intent: intentIdx >= 0 && cols[intentIdx] ? cols[intentIdx]!.slice(0, 40) : null,
      url: urlIdx >= 0 && cols[urlIdx] ? cols[urlIdx]!.slice(0, 600) : null,
      clicks: rawClicks !== null ? Math.max(0, Math.round(rawClicks)) : null,
      impressions: rawImp !== null ? Math.max(0, Math.round(rawImp)) : null,
      ctr: rawCtr,
      position: rawPos !== null ? Math.min(1000, Math.max(0, rawPos)) : null,
    });
  }

  return rows;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function StudioCsvImportModal({
  open,
  onClose,
  siteId,
  siteName,
  onSaveIdeas,
}: {
  open: boolean;
  onClose: () => void;
  siteId?: string;
  siteName?: string;
  onSaveIdeas: (ideas: AnalyzedKeywordIdeaClient[]) => Promise<void> | void;
}) {
  const [fileName, setFileName] = useState("");
  const [parsedRows, setParsedRows] = useState<RawCsvKeywordRow[]>([]);
  const [brandFitCutoff, setBrandFitCutoff] = useState(65);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ImportCsvApiResponse | null>(null);
  const [keptIdeas, setKeptIdeas] = useState<AnalyzedKeywordIdeaClient[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [expandedVariants, setExpandedVariants] = useState<Set<string>>(new Set());
  const [showFilteredDrawer, setShowFilteredDrawer] = useState(false);

  const selectedList = useMemo(
    () => keptIdeas.filter((idea) => selectedKeys.has(idea.keyword.toLowerCase())),
    [keptIdeas, selectedKeys],
  );

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setResult(null);
    setFileName(file.name);
    const text = await file.text();
    const rows = parseKeywordCsvText(text);
    if (rows.length === 0) {
      setParsedRows([]);
      setError("No valid keyword rows found. Make sure your CSV/TSV has a Keyword or Query column.");
      return;
    }
    setParsedRows(rows);
  };

  const handleAnalyze = async () => {
    if (!siteId || !UUID_RE.test(siteId)) {
      setError("Save or select a cloud-synced Studio site before importing CSV keywords.");
      return;
    }
    if (parsedRows.length === 0) {
      setError("Upload a CSV or TSV file first.");
      return;
    }
    setAnalyzing(true);
    setError("");
    try {
      const res = await authorizedWebsiteFetch("/api/studio/keywords/import-csv", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          rows: parsedRows.slice(0, 10_000),
          brandFitCutoff,
          saveImmediately: false,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as ImportCsvApiResponse;
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not analyze CSV keywords right now.");
        return;
      }
      const accepted = data.acceptedNewIdeas ?? [];
      setResult(data);
      setKeptIdeas(accepted);
      setSelectedKeys(new Set(accepted.map((a) => a.keyword.toLowerCase())));
    } catch {
      setError("Network error while analyzing CSV keywords.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRescueFiltered = (item: FilteredKeywordItemClient) => {
    const key = item.keyword.toLowerCase();
    const cleanSlug = item.keyword
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80);
    const rescued: AnalyzedKeywordIdeaClient = {
      keyword: item.keyword,
      secondaryKeywords: [],
      clusterName: "Manual Rescue",
      intent: "informational",
      funnelStage: "TOFU",
      brandFitScore: item.brandFitScore,
      reason: `Rescued from filtered bucket (${item.reason})`,
      suggestedTitle: item.keyword.replace(/\b\w/g, (c) => c.toUpperCase()),
      suggestedSlug: cleanSlug || "keyword-guide",
      searchVolume: item.searchVolume,
      kdEstimate: null,
      actionType: "new_opportunity",
      overlapUrl: null,
      source: "csv_import",
    };
    setKeptIdeas((prev) =>
      prev.some((p) => p.keyword.toLowerCase() === key) ? prev : [rescued, ...prev],
    );
    setSelectedKeys((prev) => new Set([...prev, key]));
    setResult((prev) =>
      prev
        ? {
            ...prev,
            filteredOut: (prev.filteredOut ?? []).filter(
              (f) => f.keyword.toLowerCase() !== key,
            ),
          }
        : prev,
    );
  };

  const handleSaveSelected = async () => {
    if (selectedList.length === 0 || saving) return;
    setSaving(true);
    setError("");
    try {
      await onSaveIdeas(selectedList);
      onClose();
    } catch {
      setError("Could not save selected keyword ideas.");
    } finally {
      setSaving(false);
    }
  };

  const routed = result?.routedToExistingPages ?? [];
  const filtered = result?.filteredOut ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      onClick={() => !analyzing && !saving && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Import Keywords CSV or Semrush or Ahrefs export"
    >
      <div
        className={`${STUDIO_TOKENS.card} flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-white/[0.08]">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <FileSpreadsheet size={16} className="text-[#4F6BFF]" />
              <span>Smart CSV / Semrush / Ahrefs Import</span>
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Cluster duplicates, route existing sitemap matches to On-Page SEO, and filter out off-brand rows
              {siteName ? ` for ${siteName}` : ""}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div className="grid gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-white/[0.08] dark:bg-white/[0.02]">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Upload CSV or TSV Export
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 transition hover:border-[#4F6BFF] dark:border-white/15 dark:bg-[#131720] dark:text-slate-200">
                <Upload size={14} className="text-[#4F6BFF]" />
                <span className="truncate">
                  {fileName
                    ? `${fileName} (${parsedRows.length} rows)`
                    : "Choose .csv or .tsv file"}
                </span>
                <input
                  type="file"
                  accept=".csv,.tsv,.txt"
                  onChange={(e) => void handleFileChange(e)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <span>Brand-Fit Cutoff</span>
                  <span className="font-mono text-[#3B5BDB] dark:text-[#9CB0FF]">
                    {brandFitCutoff}/100
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={90}
                  step={5}
                  value={brandFitCutoff}
                  onChange={(e) => setBrandFitCutoff(Number(e.target.value))}
                  className="mt-2 w-full accent-[#4F6BFF]"
                />
              </div>
              <button
                type="button"
                disabled={analyzing || parsedRows.length === 0}
                onClick={() => void handleAnalyze()}
                className={STUDIO_TOKENS.primaryBtn}
              >
                {analyzing ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Sparkles size={13} />
                )}
                <span>
                  {analyzing ? "Clustering & Scoring..." : "Analyze & Filter with Brand DNA"}
                </span>
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </p>
          )}

          {result && (
            <div className="space-y-4">
              {result.summary?.truncatedByPlanLimit && (
                <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
                  Processed first {result.summary.processedRows} of {result.summary.uploadedRows} rows (current plan limit: {result.summary.maxRowsForPlan} rows).
                </p>
              )}

              {/* Bucket 1: Kept New Ideas */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                    Kept New Ideas ({keptIdeas.length})
                  </h4>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {selectedList.length} selected to save
                  </span>
                </div>
                {keptIdeas.length === 0 ? (
                  <p className="rounded-xl border border-slate-200/80 px-3 py-3 text-xs text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                    No net-new ideas passed the {brandFitCutoff} Brand-Fit threshold. Lower the cutoff slider or rescue keywords below.
                  </p>
                ) : (
                  <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                    {keptIdeas.map((idea) => {
                      const key = idea.keyword.toLowerCase();
                      const checked = selectedKeys.has(key);
                      const expanded = expandedVariants.has(key);
                      return (
                        <div
                          key={idea.keyword}
                          className="rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-white/[0.08] dark:bg-[#131720]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedKeys((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(key)) next.delete(key);
                                  else next.add(key);
                                  return next;
                                })
                              }
                              className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                            >
                              <span
                                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                  checked
                                    ? "border-[#4F6BFF] bg-[#4F6BFF] text-white"
                                    : "border-slate-300 dark:border-white/20"
                                }`}
                              >
                                {checked && <Check size={11} />}
                              </span>
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  {idea.keyword}
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                  {idea.clusterName} · {idea.intent}
                                  {idea.searchVolume != null
                                    ? ` · ${idea.searchVolume.toLocaleString("en-US")}/mo`
                                    : ""}
                                </p>
                              </div>
                            </button>

                            <div className="flex shrink-0 items-center gap-1.5">
                              {idea.secondaryKeywords.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedVariants((prev) => {
                                      const next = new Set(prev);
                                      if (next.has(key)) next.delete(key);
                                      else next.add(key);
                                      return next;
                                    })
                                  }
                                  className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:border-[#4F6BFF] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                                >
                                  +{idea.secondaryKeywords.length} variants
                                </button>
                              )}
                              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                Fit {idea.brandFitScore}
                              </span>
                            </div>
                          </div>

                          {expanded && idea.secondaryKeywords.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1 border-t border-slate-100 pt-2 dark:border-white/[0.06]">
                              {idea.secondaryKeywords.map((sec) => (
                                <span
                                  key={sec}
                                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300"
                                >
                                  {sec}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bucket 2: Already Covered on Site */}
              {routed.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                    Already Covered on Site ({routed.length})
                  </h4>
                  <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                    {routed.map((item) => (
                      <div
                        key={item.keyword}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-white/[0.08] dark:bg-white/[0.02]"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-slate-900 dark:text-white">
                            {item.keyword}
                          </p>
                          {item.overlapUrl && (
                            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                              Matches {item.overlapUrl}
                            </p>
                          )}
                        </div>
                        {item.overlapUrl && (
                          <Link
                            href={`/studio/on-page?url=${encodeURIComponent(item.overlapUrl)}&keyword=${encodeURIComponent(item.keyword)}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#4F6BFF]/30 bg-[#4F6BFF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#3B5BDB] hover:bg-[#4F6BFF]/20 dark:text-[#9CB0FF]"
                          >
                            <span>Optimize in On-Page SEO</span>
                            <ExternalLink size={11} />
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bucket 3: Filtered Out (Irrelevant) */}
              {filtered.length > 0 && (
                <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setShowFilteredDrawer((prev) => !prev)}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.02]"
                  >
                    <span>Filtered Out (Irrelevant) · {filtered.length} rows</span>
                    {showFilteredDrawer ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                  {showFilteredDrawer && (
                    <div className="max-h-44 space-y-1.5 overflow-y-auto border-t border-slate-200/80 p-3 dark:border-white/[0.08]">
                      {filtered.map((item) => (
                        <div
                          key={item.keyword}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/70 bg-white px-2.5 py-2 text-xs dark:border-white/[0.06] dark:bg-[#131720]"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-slate-900 dark:text-white">
                              {item.keyword}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Brand Fit {item.brandFitScore} · {item.reason}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRescueFiltered(item)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#4F6BFF] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                          >
                            <Plus size={11} />
                            <span>Add Anyway</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3.5 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={onClose}
            className={STUDIO_TOKENS.secondaryBtn}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || selectedList.length === 0}
            onClick={() => void handleSaveSelected()}
            className={STUDIO_TOKENS.primaryBtn}
          >
            {saving && <Loader2 size={13} className="animate-spin" />}
            <span>
              {saving
                ? "Saving..."
                : `Save Selected to New Ideas (${selectedList.length})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
