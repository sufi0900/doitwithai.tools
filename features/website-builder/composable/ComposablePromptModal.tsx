"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, Sparkles, Wand2, X } from "lucide-react";
import type { GenerateSiteArchetype } from "./ai/ast-validator";
import type { ComposablePlanTier } from "./ai/credit-policy";
import { getComposableRequestHeaders } from "./local-composable-store";
import type { ComposableSiteDocument } from "./schema";

const STARTER_PRESETS: Array<{ label: string; prompt: string }> = [
  {
    label: "Multi-Tool AI SEO Hub",
    prompt:
      "Build a dark multi-tool AI SEO website hub called RankForge with interactive SEO tools, feature bento, pricing comparison, and FAQ.",
  },
  {
    label: "SaaS Analytics Dashboard",
    prompt:
      "Create a SaaS analytics dashboard product site with KPI metrics, comparison bar charts, sortable customer data grid, and onboarding form.",
  },
  {
    label: "Agency Portfolio & Pricing",
    prompt:
      "Design a modern digital agency portfolio with proof metrics, client testimonials, interactive FAQ accordion, and discovery call form.",
  },
];

const ARCHETYPES: Array<{ value: GenerateSiteArchetype; label: string }> = [
  { value: "auto", label: "Auto-detect layout" },
  { value: "multi-tool-hub", label: "Multi-Tool Directory Hub" },
  { value: "single-tool-app", label: "Single Focused Tool App" },
  { value: "saas-product", label: "SaaS Product Showcase" },
  { value: "analytics-dashboard", label: "Analytics & Data Dashboard" },
  { value: "agency-portfolio", label: "Agency / Studio Portfolio" },
  { value: "editorial-landing", label: "Editorial Landing Site" },
];

export function ComposablePromptModal({
  open,
  currentSite,
  planTier,
  creditsUsedThisMonth,
  freeInitialDraftsUsed,
  onClose,
  onSiteGenerated,
  onRequestConfirmation,
}: {
  open: boolean;
  currentSite: ComposableSiteDocument;
  planTier: ComposablePlanTier;
  creditsUsedThisMonth: number;
  freeInitialDraftsUsed: number;
  onClose: () => void;
  onSiteGenerated: (
    nextSite: ComposableSiteDocument,
    meta: { creditsCost: number; summary: string },
  ) => void;
  onRequestConfirmation: (req: {
    title: string;
    message: string;
    creditsRequired: number;
    onConfirm: () => void;
  }) => void;
}) {
  const [prompt, setPrompt] = useState(STARTER_PRESETS[0].prompt);
  const [archetype, setArchetype] = useState<GenerateSiteArchetype>("auto");
  const [themeMode, setThemeMode] = useState<"auto" | "light" | "dark">("auto");
  const [pageCount, setPageCount] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upgradeRecommended, setUpgradeRecommended] = useState(false);

  if (!open) return null;

  const submitGenerate = async (confirmedByUser = false) => {
    const trimmed = prompt.trim();
    if (trimmed.length < 6 || loading) {
      setError("Describe your website in at least 6 characters.");
      return;
    }

    setLoading(true);
    setError(null);
    setUpgradeRecommended(false);

    try {
      const headers = await getComposableRequestHeaders();
      const response = await fetch("/api/website-builder/composable/generate", {
        method: "POST",
        headers,
        body: JSON.stringify({
          prompt: trimmed,
          projectId: currentSite.projectId,
          preferredArchetype: archetype,
          preferredThemeMode: themeMode === "auto" ? undefined : themeMode,
          pageCount,
          planTier,
          creditsUsedThisMonth,
          freeInitialDraftsUsed,
          confirmedByUser,
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        requiresConfirmation?: boolean;
        confirmationMessage?: string;
        creditsRequired?: number;
        upgradeRecommended?: boolean;
        site?: ComposableSiteDocument;
        meta?: {
          source?: string;
          archetype?: string;
          creditsCost?: number;
        };
      };

      if (response.status === 409 && payload.requiresConfirmation) {
        onRequestConfirmation({
          title: "Confirm Site Generation Credits",
          message:
            payload.confirmationMessage ||
            payload.error ||
            "Confirm AI credit usage to generate this multi-page website.",
          creditsRequired: payload.creditsRequired ?? 3,
          onConfirm: () => {
            void submitGenerate(true);
          },
        });
        return;
      }

      if (!response.ok || !payload.ok || !payload.site) {
        setUpgradeRecommended(Boolean(payload.upgradeRecommended));
        setError(payload.error || "Could not generate composable site.");
        return;
      }

      onSiteGenerated(payload.site, {
        creditsCost: payload.meta?.creditsCost ?? 0,
        summary: `Generated ${payload.site.pages.length}-page ${
          payload.meta?.archetype || "composable"
        } site`,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error generating composable website.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="composable-prompt-modal-title"
        className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#14171D] dark:text-slate-100"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#3B5BDB]/12 text-[#3B5BDB] dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
              <Wand2 className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <h2
                id="composable-prompt-modal-title"
                className="text-base font-bold tracking-tight"
              >
                Generate Website from Prompt
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Composes validated multi-page layouts across 44 interactive blocks.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close generator dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-40 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {STARTER_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={loading}
                onClick={() => setPrompt(preset.prompt)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-[#7892FF] dark:hover:text-[#7892FF]"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <label
            htmlFor="composable-prompt-textarea"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Describe the website you want to build
          </label>
          <textarea
            id="composable-prompt-textarea"
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
            placeholder="Describe your brand, niche tools, sections, aesthetic, and target pages..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#0F1116] dark:text-white"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label
              htmlFor="composable-archetype-select"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Archetype
            </label>
            <select
              id="composable-archetype-select"
              value={archetype}
              onChange={(e) => setArchetype(e.target.value as GenerateSiteArchetype)}
              disabled={loading}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#0F1116] dark:text-white"
            >
              {ARCHETYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="composable-theme-select"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Theme
            </label>
            <select
              id="composable-theme-select"
              value={themeMode}
              onChange={(e) =>
                setThemeMode(e.target.value as "auto" | "light" | "dark")
              }
              disabled={loading}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#0F1116] dark:text-white"
            >
              <option value="auto">Auto from prompt</option>
              <option value="light">Crisp Light</option>
              <option value="dark">Matte Dark</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="composable-pagecount-select"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Pages
            </label>
            <select
              id="composable-pagecount-select"
              value={pageCount}
              onChange={(e) => setPageCount(Number(e.target.value))}
              disabled={loading}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#0F1116] dark:text-white"
            >
              {[1, 2, 3, 4, 5].map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? "page" : "pages"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300"
          >
            <span>{error}</span>
            {upgradeRecommended ? (
              <Link
                href="/pricing"
                className="rounded-md bg-[#3B5BDB] px-2.5 py-1 font-semibold text-white hover:bg-[#324EC2]"
              >
                Upgrade Plan
              </Link>
            ) : null}
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-white/10">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {planTier === "free" && freeInitialDraftsUsed === 0
              ? "1st AI site draft is free on Free tier · Reversible via Undo"
              : "Up to 3 credits per full AI generation · Reversible via Undo"}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void submitGenerate(false)}
              disabled={loading || prompt.trim().length < 6}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-xs font-semibold text-white transition hover:bg-[#324EC2] disabled:opacity-40"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  <span>Generating…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" aria-hidden />
                  <span>Generate Website</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
