"use client";

import React, { useState } from "react";
import {
  Camera,
  ChartNoAxesColumn,
  PanelsTopLeft,
  CheckCircle2,
  Cpu,
  Filter,
  GitCompare,
  LayoutGrid,
  LayoutTemplate,
  Loader2,
  Milestone,
  Network,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import type { CompositionFormat } from "./composition";
import { HybridAiVisualRenderer } from "./HybridAiVisualRenderer";
import type {
  RequestedOverlayLayout,
  WriterAiImageGenerateResponse,
  WriterAiImageMode,
  WriterAiImageRecord,
  WriterAiImageTarget,
} from "./types";

const MODE_OPTIONS: Array<{
  value: WriterAiImageMode;
  label: string;
  badge: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "hybrid-infographic",
    label: "AI Infographic & Diagram",
    badge: "Charts & diagrams",
    hint: "Build sourced charts, diagrams, or a mix in one visual.",
    icon: Network,
  },
  {
    value: "featured-banner",
    label: "Blog Hero Banner",
    badge: "Title + AI Backdrop",
    hint: "Cinematic AI backdrop with a crisp, typo-free article headline & category eyebrow.",
    icon: LayoutTemplate,
  },
  {
    value: "editorial-photo",
    label: "Realistic AI Photo (No Text)",
    badge: "100% Text-Free Photo",
    hint: "Photorealistic studio or real-world photography with zero text or graphics overlay.",
    icon: Camera,
  },
];

const INFOGRAPHIC_LAYOUT_OPTIONS: Array<{
  value: RequestedOverlayLayout;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "auto",
    label: "Auto-Detect",
    sublabel: "Matches prompt",
    icon: Sparkles,
  },
  { value: "mixed", label: "Mixed", sublabel: "Combine blocks", icon: PanelsTopLeft },
  { value: "statistical", label: "Statistical", sublabel: "Charts & metrics", icon: ChartNoAxesColumn },
  { value: "flowchart", label: "Flowchart", sublabel: "Branching paths", icon: Network },
  {
    value: "funnel",
    label: "Funnel",
    sublabel: "Narrowing stages",
    icon: Filter,
  },
  {
    value: "timeline",
    label: "Timeline Roadmap",
    sublabel: "Dated events",
    icon: Milestone,
  },
  {
    value: "comparison",
    label: "Comparison",
    sublabel: "Table",
    icon: GitCompare,
  },
  {
    value: "steps",
    label: "Steps",
    sublabel: "Linear process",
    icon: LayoutGrid,
  },
];

export function WriterAiImageModal({
  open,
  articleTitle,
  sectionHeading,
  sectionSummary,
  target,
  sectionKey,
  initialMode = "hybrid-infographic",
  initialPrompt = "",
  previousComposition = false,
  onClose,
  onApply,
}: {
  open: boolean;
  articleTitle: string;
  sectionHeading?: string;
  sectionSummary?: string;
  target: WriterAiImageTarget;
  sectionKey?: string;
  initialMode?: WriterAiImageMode;
  initialPrompt?: string;
  previousComposition?: boolean;
  onClose: () => void;
  onApply: (record: WriterAiImageRecord) => void;
}) {
  const [mode, setMode] = useState<WriterAiImageMode>(initialMode);
  const [requestedLayout, setRequestedLayout] =
    useState<RequestedOverlayLayout>("auto");
  const [userPrompt, setUserPrompt] = useState(() => initialPrompt.slice(0, 800));
  const [compositionFormat, setCompositionFormat] = useState<CompositionFormat>("portrait");
  const [includeArtwork, setIncludeArtwork] = useState(false);
  const [sourceUrl, setSourceUrl] = useState("");
  const [previewMessage, setPreviewMessage] = useState("");
  const [notice, setNotice] = useState("");
  const hybrid = mode === "hybrid-infographic";
  const [model, setModel] = useState<"lucid-origin" | "flux-1-schnell">(
    "lucid-origin",
  );
  const [loading, setLoading] = useState(false);
  const [directing, setDirecting] = useState(false);
  const [error, setError] = useState<{ message: string; canMakeOverview?: boolean } | null>(null);
  const [previewRecord, setPreviewRecord] =
    useState<WriterAiImageRecord | null>(null);

  if (!open) return null;

  const callApi = async (previewPromptOnly: boolean, conceptualOnly = false) => {
    setError(null);
    setPreviewMessage("");
    setNotice("");
    if (previewPromptOnly) setDirecting(true);
    else {
      setPreviewRecord(null);
      setLoading(true);
    }

    try {
      const response = await fetch("/api/writer-workspace/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleTitle,
          sectionHeading,
          sectionSummary,
          target,
          sectionKey,
          mode,
          requestedLayout: hybrid ? requestedLayout : undefined,
          compositionFormat: hybrid ? compositionFormat : undefined,
          includeArtwork: hybrid ? includeArtwork : undefined,
          conceptualOnly: hybrid && conceptualOnly ? true : undefined,
          sourceUrl: hybrid ? sourceUrl.trim() || undefined : undefined,
          userPrompt: userPrompt.trim() || undefined,
          previewPromptOnly,
          preferredModel: model,
        }),
      });

      const payload =
        (await response.json()) as Partial<WriterAiImageGenerateResponse> & {
          error?: string;
          code?: string;
        };

      if (!response.ok || !payload.ok) {
        setError({ message: payload.error || "Image generation failed.", canMakeOverview: payload.code === "evidence_unavailable" });
        return;
      }

      if (previewPromptOnly) {
        const label = INFOGRAPHIC_LAYOUT_OPTIONS.find((option) => option.value === payload.plan?.layout)?.label;
        setPreviewMessage(payload.plan
          ? `${label || "Infographic"} · ${payload.plan.research ? "Publisher research planned" : "Prompt and article context"}`
          : payload.artDirection?.imagePrompt || "");
      } else if (payload.image) {
        setPreviewRecord(payload.image);
        setNotice(payload.notice || "");
      }
    } catch (err) {
      setError({ message: err instanceof Error ? err.message : "Network error generating AI visual." });
    } finally {
      setDirecting(false);
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/75 px-4 pb-8 pt-14 backdrop-blur-xs sm:pt-16"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="AI Infographic & Visual Studio"
        className="relative flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#121620] dark:text-slate-100"
      >
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#121620]/95">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#3B5BDB]/15 text-[#3B5BDB] dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
                <Sparkles className="h-4 w-4" aria-hidden />
              </span>
              <h2 className="text-base font-extrabold tracking-tight">
                AI Visual &amp; Infographic Co-Pilot
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Create a sourced infographic, a diagram, or artwork for your article.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI image modal"
            title="Close modal (Esc)"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 text-slate-700 shadow-xs transition hover:border-rose-400 hover:bg-rose-50 hover:text-rose-600 dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:border-rose-400/60 dark:hover:bg-rose-500/20 dark:hover:text-rose-200"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {previousComposition && (
            <p className="rounded-lg border border-slate-200 p-3 text-xs dark:border-white/15">
              This infographic was saved in an earlier format. Generate an editable version from its original prompt.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            {MODE_OPTIONS.map((opt) => {
              const active = mode === opt.value;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { setMode(opt.value); setPreviewRecord(null); setPreviewMessage(""); setNotice(""); }}
                  aria-pressed={active}
                  disabled={loading || directing}
                  className={`group relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                    active
                      ? "border-[#3B5BDB] bg-[#3B5BDB]/12 shadow-sm ring-1 ring-[#3B5BDB]/40 dark:border-[#7892FF] dark:bg-[#3B5BDB]/20"
                      : "border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-slate-100/70 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/20 dark:hover:bg-white/[0.05]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                          active
                            ? "border-[#3B5BDB]/40 bg-[#3B5BDB] text-white dark:border-[#7892FF]/50"
                            : "border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          active
                            ? "bg-[#3B5BDB]/20 text-[#3B5BDB] dark:bg-[#7892FF]/20 dark:text-[#93C5FD]"
                            : "bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-slate-400"
                        }`}
                      >
                        {opt.badge}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center gap-1.5 text-xs font-extrabold">
                      <span>{opt.label}</span>
                      {active ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-[#3B5BDB] dark:text-[#7892FF]"
                          aria-hidden
                        />
                      ) : null}
                    </div>

                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {opt.hint}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {mode === "hybrid-infographic" ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-[#0D111A]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Visual format
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Choose a format or let the prompt guide it.
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {INFOGRAPHIC_LAYOUT_OPTIONS.map((lay) => {
                  const isSelected = requestedLayout === lay.value;
                  const LayIcon = lay.icon;
                  return (
                    <button
                      key={lay.value}
                      type="button"
                      onClick={() => { setRequestedLayout(lay.value); setPreviewMessage(""); }}
                      aria-pressed={isSelected}
                      disabled={loading || directing}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                        isSelected
                          ? "border-sky-400 bg-sky-500/15 text-sky-900 dark:text-white"
                          : "border-slate-200 bg-white/60 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.07]"
                      }`}
                    >
                      <LayIcon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isSelected ? "text-sky-400" : "text-slate-400"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-[11px] font-bold">
                          {lay.label}
                        </div>
                        <div className="truncate text-[9px] text-slate-500 dark:text-slate-400">
                          {lay.sublabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="writer-visual-prompt" className="text-xs font-bold">
                {mode === "hybrid-infographic"
                  ? "What should the infographic show?"
                  : mode === "editorial-photo"
                    ? "Photo Scene Direction (Leave blank for auto-directed studio photography)"
                    : "Banner Topic or Visual Prompt (Optional)"}
              </label>
              <button
                type="button"
                disabled={directing || loading}
                onClick={() => void callApi(true)}
                className="inline-flex items-center gap-1 rounded-md border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2.5 py-1 text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB]/20 disabled:opacity-40 dark:border-[#7892FF]/30 dark:text-[#93C5FD]"
              >
                <Wand2 className="h-3 w-3" aria-hidden />
                <span>
                  {directing
                    ? "Planning…"
                    : hybrid ? "Preview plan" : "Preview backdrop prompt"}
                </span>
              </button>
            </div>
            <textarea
              id="writer-visual-prompt"
              rows={3}
              maxLength={800}
              disabled={loading || directing}
              dir="auto"
              value={userPrompt}
              onChange={(e) => { setUserPrompt(e.target.value); setPreviewMessage(""); }}
              placeholder={
                mode === "hybrid-infographic"
                  ? "e.g. Compare click-through rates from a published study, then add a timeline of key changes."
                  : mode === "editorial-photo"
                    ? "e.g. Editorial photograph of a content strategist analyzing search analytics on a modern studio desk with natural morning light..."
                    : `e.g. Modern editorial workspace representing "${sectionHeading || articleTitle}"...`
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#0D1017] dark:text-white"
            />
          </div>

          {hybrid && (
            <fieldset className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]" disabled={loading || directing}>
              <label className="block min-w-0 text-xs">
                <span className="font-semibold">Source URL <span className="font-normal text-slate-500 dark:text-slate-400">(optional)</span></span>
                <input
                  type="url"
                  value={sourceUrl}
                  maxLength={2048}
                  onChange={(event) => { setSourceUrl(event.target.value); setPreviewMessage(""); }}
                  placeholder="https://publisher.com/study"
                  className="mt-1 block h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 dark:border-white/15 dark:bg-[#0D1017]"
                />
              </label>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="flex items-center gap-2">
                  Orientation
                  <select
                    value={compositionFormat}
                    onChange={(event) => setCompositionFormat(event.target.value as CompositionFormat)}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2 dark:border-white/15 dark:bg-[#0D1017]"
                  >
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={includeArtwork} onChange={(event) => setIncludeArtwork(event.target.checked)} />
                  Add artwork
                </label>
              </div>
            </fieldset>
          )}

          {previewMessage && <p role="status" className="rounded-lg border border-slate-200 p-3 text-xs dark:border-white/15">{previewMessage}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.02]">
            {(!hybrid || includeArtwork) && (
            <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
              <Cpu className="h-3.5 w-3.5 text-sky-400" aria-hidden />
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Artwork model
              </span>
              <select
                aria-label="Artwork model"
                disabled={loading || directing}
                value={model}
                onChange={(e) =>
                  setModel(e.target.value as "lucid-origin" | "flux-1-schnell")
                }
                className="h-9 min-w-0 max-w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs leading-normal text-slate-900 dark:border-white/15 dark:bg-[#11141B] dark:text-slate-100"
              >
                <option value="lucid-origin">
                  Leonardo Lucid Origin
                </option>
                <option value="flux-1-schnell">
                  FLUX.1 Schnell
                </option>
              </select>
            </div>
            )}

            <button
              type="button"
              disabled={loading || directing}
              onClick={() => void callApi(false)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#324EC2] disabled:opacity-40"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  <span>
                    {mode === "hybrid-infographic"
                      ? "Preparing infographic…"
                      : "Generating AI Visual..."}
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" aria-hidden />
                  <span>
                    {mode === "hybrid-infographic"
                      ? "Generate AI Infographic"
                      : mode === "editorial-photo"
                        ? "Generate Realistic Photo"
                        : "Generate Hero Banner"}
                  </span>
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
              <p role="alert">{error.message}</p>
              {hybrid && error.canMakeOverview && (
                <button
                  type="button"
                  disabled={loading || directing}
                  onClick={() => void callApi(false, true)}
                  className="mt-2 rounded-lg border border-current px-3 py-1.5 font-semibold"
                >
                  Create a visual overview
                </button>
              )}
            </div>
          )}

          {notice && <p role="status" className="text-xs text-slate-600 dark:text-slate-300">{notice}</p>}

          {previewRecord ? (
            <div className="space-y-3 pt-2">
              <HybridAiVisualRenderer
                record={previewRecord}
                showToolbar={Boolean(previewRecord.composition)}
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApply(previewRecord);
                    onClose();
                  }}
                  className="inline-flex h-9 items-center rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white transition hover:bg-emerald-700"
                >
                  Apply to Article
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
