"use client";

import React, { useState } from "react";
import { Loader2, Sparkles, Wand2, X } from "lucide-react";
import {
  HybridAiVisualRenderer,
} from "./HybridAiVisualRenderer";
import type {
  WriterAiImageGenerateResponse,
  WriterAiImageMode,
  WriterAiImageRecord,
  WriterAiImageTarget,
} from "./types";

const MODE_OPTIONS: Array<{
  value: WriterAiImageMode;
  label: string;
  hint: string;
}> = [
  {
    value: "featured-banner",
    label: "AI Featured Banner",
    hint: "AI editorial photo + crisp typo-free headline overlay",
  },
  {
    value: "hybrid-infographic",
    label: "Hybrid AI Infographic",
    hint: "AI visual backdrop + crisp Gemini-structured key points",
  },
  {
    value: "editorial-photo",
    label: "Editorial Photo",
    hint: "Clean full-bleed AI photo with zero text overlay",
  },
];

export function WriterAiImageModal({
  open,
  articleTitle,
  sectionHeading,
  sectionSummary,
  target,
  sectionKey,
  initialMode = "featured-banner",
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
  onClose: () => void;
  onApply: (record: WriterAiImageRecord) => void;
}) {
  const [mode, setMode] = useState<WriterAiImageMode>(initialMode);
  const [userPrompt, setUserPrompt] = useState("");
  const [model, setModel] = useState<"lucid-origin" | "flux-1-schnell">("lucid-origin");
  const [loading, setLoading] = useState(false);
  const [directing, setDirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewRecord, setPreviewRecord] = useState<WriterAiImageRecord | null>(null);

  if (!open) return null;

  const callApi = async (previewPromptOnly: boolean) => {
    setError(null);
    if (previewPromptOnly) setDirecting(true);
    else setLoading(true);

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
          userPrompt: userPrompt.trim() || undefined,
          previewPromptOnly,
          preferredModel: model,
        }),
      });

      const payload = (await response.json()) as Partial<WriterAiImageGenerateResponse> & {
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setError(payload.error || "Image generation failed.");
        return;
      }

      if (previewPromptOnly && payload.artDirection?.imagePrompt) {
        setUserPrompt(payload.artDirection.imagePrompt);
      } else if (payload.image) {
        setPreviewRecord(payload.image);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error generating AI visual.",
      );
    } finally {
      setDirecting(false);
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#14171D] dark:text-slate-100"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
              <h2 className="text-base font-bold tracking-tight">
                Replace with AI Image (Free Hybrid Engine)
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Free Gemini Art Director + Cloudflare Workers AI (10,000 free Neurons/day) + crisp typo-free overlay.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI image modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {MODE_OPTIONS.map((opt) => {
            const active = mode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMode(opt.value)}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-[#3B5BDB] bg-[#3B5BDB]/10 dark:border-[#7892FF]"
                    : "border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/[0.04]"
                }`}
              >
                <div className="text-xs font-bold">{opt.label}</div>
                <div className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {opt.hint}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold">
              Visual Prompt (Optional — leave blank to auto-direct from article)
            </label>
            <button
              type="button"
              disabled={directing || loading}
              onClick={() => void callApi(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B5BDB] hover:underline disabled:opacity-40 dark:text-[#7892FF]"
            >
              <Wand2 className="h-3 w-3" aria-hidden />
              <span>{directing ? "Directing..." : "Auto-Write Prompt (Gemini)"}</span>
            </button>
          </div>
          <textarea
            rows={3}
            value={userPrompt}
            onChange={(e) => setUserPrompt(e.target.value)}
            placeholder={`e.g. Comparison of Traditional SEO vs AI SEO, 3 workflow steps, or warm minimalist studio desk for "${sectionHeading || articleTitle}"...`}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#11141B] dark:text-white"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Model:</span>
            <select
              value={model}
              onChange={(e) =>
                setModel(e.target.value as "lucid-origin" | "flux-1-schnell")
              }
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs leading-normal text-slate-900 dark:border-white/15 dark:bg-[#11141B] dark:text-slate-100"
            >
              <option value="lucid-origin">Leonardo Lucid Origin (1152×640)</option>
              <option value="flux-1-schnell">FLUX.1 Schnell (1024×1024)</option>
            </select>
          </div>

          <button
            type="button"
            disabled={loading || directing}
            onClick={() => void callApi(false)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-xs font-semibold text-white transition hover:bg-[#324EC2] disabled:opacity-40"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                <span>Generate AI Visual</span>
              </>
            )}
          </button>
        </div>

        {error ? (
          <p role="alert" className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        ) : null}

        {previewRecord ? (
          <div className="mt-5 space-y-3">
            <HybridAiVisualRenderer record={previewRecord} showToolbar={false} />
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
                className="inline-flex h-9 items-center rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                Apply to Article
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
