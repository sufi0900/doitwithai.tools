"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  LayoutGrid,
  Loader2,
  ShoppingBag,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  PRO_INDUSTRY_BLUEPRINTS_V4,
  type MultiPageIndustryBlueprint,
} from "../blueprints/pro-industry-blueprints-v4";
import { ComposableStudioV4Orchestrator } from "../studio/ComposableStudioV4Orchestrator";
import {
  ARCHITECT_PIPELINE_STEPS_V5,
  runHybridAiArchitectV5,
  type HybridArchitectResultV5,
} from "./smart-prompt-architect-v5";

const PROMPT_EXAMPLES = [
  "I want to create an eCommerce website for minimalist watches",
  "B2B SaaS workflow automation platform for engineering teams",
  "Curated AI multi-tool directory and benchmark hub",
  "Independent product design studio in London",
];

export interface UnifiedWebsiteOnboardingV5Props {
  initialPrompt?: string;
  autoStart?: boolean;
}

/**
 * Unified Dual-Entry Website Builder Onboarding (V5 Phase 3):
 * 1. Prompt-First: Describe any site -> 16:9 shimmer stage + live pipeline progress -> Unified Studio.
 * 2. Blueprint-First: Pick any curated blueprint (including E-Commerce) -> exact same Unified Studio.
 * Never hijacks prompts into a secondary Multi-Tool Directory screen.
 */
export function UnifiedWebsiteOnboardingV5({
  initialPrompt = "",
  autoStart = false,
}: UnifiedWebsiteOnboardingV5Props) {
  const autoStartedRef = useRef(false);
  const [prompt, setPrompt] = useState(initialPrompt);
  const [brandName, setBrandName] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [assembledSite, setAssembledSite] =
    useState<HybridArchitectResultV5 | null>(null);
  const [selectedBlueprintId, setSelectedBlueprintId] = useState<string | null>(
    null,
  );

  const handleGenerateFromPrompt = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || isGenerating) return;

    // Immediately clear any previous studio/preview state per UX Loading Standard
    setAssembledSite(null);
    setSelectedBlueprintId(null);
    setIsGenerating(true);
    setActiveStepIndex(0);

    for (let i = 0; i < ARCHITECT_PIPELINE_STEPS_V5.length; i++) {
      setActiveStepIndex(i);
      await new Promise((resolve) => setTimeout(resolve, 260));
    }

    const result = runHybridAiArchitectV5({
      prompt: trimmed,
      brandName: brandName.trim() || undefined,
    });
    setAssembledSite(result);
    setIsGenerating(false);
  };

  useEffect(() => {
    if (autoStart && initialPrompt.trim() && !autoStartedRef.current) {
      autoStartedRef.current = true;
      void handleGenerateFromPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, initialPrompt]);

  const handleOpenBlueprint = (bp: MultiPageIndustryBlueprint) => {
    setAssembledSite(null);
    setSelectedBlueprintId(bp.id);
  };

  const handleOpenEcommerceBlueprint = () => {
    const ecom = runHybridAiArchitectV5({
      prompt: "Modern eCommerce online store for curated everyday goods",
      brandName: "Atelier Goods",
    });
    setAssembledSite(ecom);
    setSelectedBlueprintId(null);
  };

  // Once a site is assembled or a blueprint is chosen, land directly in the Calm Unified Studio
  if (assembledSite || selectedBlueprintId) {
    return (
      <div className="flex h-full min-h-[720px] flex-col bg-[#0B0E14]">
        <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0B0E14] px-4 py-1.5 text-[11px] text-slate-400">
          <button
            type="button"
            onClick={() => {
              setAssembledSite(null);
              setSelectedBlueprintId(null);
            }}
            className="font-semibold text-sky-400 hover:text-sky-300"
          >
            ← Back to Prompt &amp; Blueprints
          </button>
          <span>
            Unified Studio V5 ·{" "}
            {assembledSite
              ? `${assembledSite.siteName} (${assembledSite.intent.category})`
              : selectedBlueprintId}
          </span>
        </div>

        <div className="min-h-0 flex-1">
          <ComposableStudioV4Orchestrator
            initialBlueprintId={selectedBlueprintId || undefined}
            initialAssembledSite={
              assembledSite
                ? {
                    siteName: assembledSite.siteName,
                    presetId: assembledSite.presetId,
                    mode: assembledSite.mode,
                    pages: assembledSite.pages,
                  }
                : undefined
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="v5-unified-onboarding"
      className="mx-auto max-w-5xl px-4 py-10 text-slate-100 md:py-14"
    >
      {/* Header */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
          <Sparkles className="h-3.5 w-3.5" />
          Unified AI Website Builder
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Describe any website — or start from a blueprint
        </h1>
        <p className="mx-auto mt-2.5 max-w-2xl text-sm text-slate-400">
          E-Commerce stores, SaaS platforms, agencies, or directories open in one calm
          responsive studio with live light/dark themes and instant code export.
        </p>
      </div>

      {/* Path 1: Prompt-First Builder */}
      <form
        onSubmit={handleGenerateFromPrompt}
        className="mt-8 rounded-2xl border border-white/10 bg-[#10141D] p-5 shadow-2xl"
      >
        <div className="flex flex-col gap-3">
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the website you want to build (e.g., I want to create an eCommerce website for minimalist watches)..."
            className="w-full resize-none rounded-xl border border-white/10 bg-[#0B0E14] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Optional brand name (e.g. Atelier Goods)"
              className="h-10 rounded-xl border border-white/10 bg-[#0B0E14] px-3.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none sm:w-64"
            />
            <button
              type="submit"
              disabled={!prompt.trim() || isGenerating}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#3B5BDB] px-5 text-xs font-bold text-white transition hover:bg-[#324EC2] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Building Website...</span>
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  <span>Generate Website</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PROMPT_EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setPrompt(ex)}
              className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-sky-500/40 hover:text-white"
            >
              {ex}
            </button>
          ))}
        </div>
      </form>

      {/* 16:9 Shimmer Canvas Stage + Live Pipeline Progress (UX Loading Standard) */}
      {isGenerating && (
        <div
          data-testid="v5-shimmer-loading-stage"
          className="mt-6 overflow-hidden rounded-2xl border border-sky-500/30 bg-[#10141D] p-5 shadow-2xl"
        >
          <div className="aspect-video w-full animate-pulse rounded-xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-800/80 to-slate-900 p-6">
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="h-4 w-32 rounded bg-white/10" />
                <div className="flex gap-2">
                  <div className="h-4 w-14 rounded bg-white/10" />
                  <div className="h-4 w-14 rounded bg-white/10" />
                  <div className="h-4 w-20 rounded bg-sky-500/25" />
                </div>
              </div>
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-7 space-y-3">
                  <div className="h-3 w-28 rounded bg-sky-500/25" />
                  <div className="h-8 w-5/6 rounded bg-white/15" />
                  <div className="h-4 w-4/6 rounded bg-white/10" />
                </div>
                <div className="col-span-5 h-32 rounded-xl bg-white/[0.07]" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="h-14 rounded-xl bg-white/[0.06]" />
                <div className="h-14 rounded-xl bg-white/[0.06]" />
                <div className="h-14 rounded-xl bg-white/[0.06]" />
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ARCHITECT_PIPELINE_STEPS_V5.map((step, idx) => {
              const done = idx < activeStepIndex;
              const current = idx === activeStepIndex;
              return (
                <div
                  key={step.id}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs ${
                    current
                      ? "border-sky-500/40 bg-sky-500/10 text-sky-200"
                      : done
                        ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                        : "border-white/5 bg-white/[0.02] text-slate-500"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : current ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-sky-400" />
                  ) : (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-slate-600" />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold">{step.label}</div>
                    <div className="truncate text-[10px] opacity-80">
                      {step.detail}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Path 2: Start From a Blueprint */}
      <div className="mt-10">
        <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          <LayoutGrid className="h-4 w-4 text-sky-400" />
          <span>Or Start From a Blueprint</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Dedicated E-Commerce Storefront Entry */}
          <button
            type="button"
            onClick={handleOpenEcommerceBlueprint}
            className="flex flex-col justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4 text-left transition hover:border-emerald-400"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  <ShoppingBag className="h-3 w-3" />
                  E-Commerce
                </span>
                <span className="font-mono text-[10px] text-slate-400">4 Pages</span>
              </div>
              <h3 className="mt-2.5 text-sm font-bold text-white">
                E-Commerce Storefront
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Storefront home, shop catalog, product spotlight, and brand story with live cart preview.
              </p>
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
              Open in Studio <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          {PRO_INDUSTRY_BLUEPRINTS_V4.map((bp) => (
            <button
              key={bp.id}
              type="button"
              onClick={() => handleOpenBlueprint(bp)}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#10141D] p-4 text-left transition hover:border-sky-500/50"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-300">
                    {bp.category}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">
                    {bp.pages.length} Pages
                  </span>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-white">{bp.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                  {bp.tagline}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-400">
                Open in Studio <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
