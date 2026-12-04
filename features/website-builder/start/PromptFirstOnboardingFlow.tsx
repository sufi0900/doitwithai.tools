"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
} from "lucide-react";
import {
  PromptHydrationResult,
  WEBSITE_TYPE_CATALOG,
  WebsiteTypeCategory,
} from "../domain/prompt-hydration-contract";

const GENERATION_PHASES = [
  "Analyzing your brief & goals",
  "Selecting layout & theme tokens",
  "Mapping details into template sections",
  "Validating slot bounds & holding unsupported items",
  "Hydrating your Live Studio prototype",
] as const;

export interface PromptFirstOnboardingFlowProps {
  /** Optional pre-filled prompt passed from /ai-website-builder hero */
  initialPrompt?: string;
  initialWebsiteType?: WebsiteTypeCategory;
  initialTemplateId?: string;
  /** Called once schema-validated hydration finishes so parent creates project & routes to Studio */
  onHydrationComplete: (result: PromptHydrationResult) => Promise<void> | void;
}

/**
 * Phase W4 — 3-Stage Prompt-First Onboarding V2.
 * Replaces the 3 hackathon-era voice/template cards with:
 * 1. Choose Website Type & Template (auto-selected when 1 flagship exists)
 * 2. Plain-English Brief + clickable starter samples
 * 3. Animated AI Research, Thinking & Schema Slot-Mapping Progress
 */
export function PromptFirstOnboardingFlow({
  initialPrompt = "",
  initialWebsiteType = "multi-tool",
  initialTemplateId = "auto",
  onHydrationComplete,
}: PromptFirstOnboardingFlowProps) {
  const [websiteType, setWebsiteType] =
    useState<WebsiteTypeCategory>(initialWebsiteType);
  const [selectedTemplateId, setSelectedTemplateId] =
    useState<string>(initialTemplateId);
  const [prompt, setPrompt] = useState<string>(initialPrompt);
  const [showPreferences, setShowPreferences] = useState(false);
  const [websiteName, setWebsiteName] = useState("");
  const [preferredMode, setPreferredMode] = useState<"auto" | "dark" | "light">(
    "auto"
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeTypeMeta =
    WEBSITE_TYPE_CATALOG.find((t) => t.id === websiteType) ??
    WEBSITE_TYPE_CATALOG[0];

  // Auto-select single flagship template when switching website types
  useEffect(() => {
    if (activeTypeMeta.autoSelectTemplateId) {
      setSelectedTemplateId(activeTypeMeta.autoSelectTemplateId);
    } else if (
      selectedTemplateId !== "auto" &&
      !activeTypeMeta.templates.some((t) => t.id === selectedTemplateId)
    ) {
      setSelectedTemplateId("auto");
    }
  }, [activeTypeMeta, selectedTemplateId]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setErrorMsg(null);
    setIsGenerating(true);
    setActivePhaseIndex(0);

    // Advance transparent progress pills smoothly while API hydrates
    const timer = window.setInterval(() => {
      setActivePhaseIndex((prev) =>
        prev < GENERATION_PHASES.length - 2 ? prev + 1 : prev
      );
    }, 650);

    try {
      const response = await fetch("/api/website-builder/generate-from-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          websiteType,
          preferredTemplateId: selectedTemplateId,
          websiteName: websiteName.trim() || undefined,
          preferredMode: preferredMode === "auto" ? undefined : preferredMode,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        result?: PromptHydrationResult;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.result) {
        throw new Error(data.error || "Could not generate your prototype.");
      }

      window.clearInterval(timer);
      setActivePhaseIndex(GENERATION_PHASES.length - 1);
      await onHydrationComplete(data.result);
    } catch (err) {
      window.clearInterval(timer);
      setIsGenerating(false);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong while generating your website."
      );
    }
  };

  if (isGenerating) {
    return (
      <section
        aria-live="polite"
        role="status"
        className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/[0.08] dark:bg-[#181C24] sm:p-8"
      >
        <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <Loader2 className="h-4 w-4 animate-spin text-[#3B5BDB] dark:text-[#4F6BFF]" />
          <span>Building your first prototype</span>
        </div>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Mapping your details strictly into your selected template&apos;s
          structure. Unsupported items are held safely instead of breaking the
          layout.
        </p>

        <ol className="mt-6 space-y-3">
          {GENERATION_PHASES.map((label, idx) => {
            const done = idx < activePhaseIndex;
            const current = idx === activePhaseIndex;
            return (
              <li
                key={label}
                className={`flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-xs transition-opacity duration-200 ${
                  current
                    ? "border-[#3B5BDB]/40 bg-[#3B5BDB]/[0.06] font-medium text-slate-900 dark:border-[#4F6BFF]/40 dark:bg-[#4F6BFF]/10 dark:text-white"
                    : done
                      ? "border-slate-200 bg-slate-50/70 text-slate-600 dark:border-white/[0.06] dark:bg-[#14171D] dark:text-slate-300"
                      : "border-transparent text-slate-400 opacity-55 dark:text-slate-500"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : current ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#3B5BDB] dark:text-[#4F6BFF]" />
                ) : (
                  <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300 dark:border-white/15" />
                )}
                <span>{label}</span>
              </li>
            );
          })}
        </ol>
      </section>
    );
  }

  return (
    <form onSubmit={handleGenerate} className="mx-auto max-w-3xl space-y-8">
      {/* Stage 1: Website Type & Template Picker */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            1. Choose website type
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Schema-safe templates
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {WEBSITE_TYPE_CATALOG.map((item) => {
            const active = websiteType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setWebsiteType(item.id)}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? "border-[#3B5BDB] bg-[#3B5BDB]/[0.05] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/10"
                    : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#181C24] dark:hover:border-white/20"
                }`}
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {item.label}
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Sub-template selector only when multiple templates exist */}
        {!activeTypeMeta.autoSelectTemplateId &&
        activeTypeMeta.templates.length > 1 ? (
          <div className="pt-2">
            <p className="mb-2 text-[11px] font-medium text-slate-600 dark:text-slate-400">
              Template style (optional)
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedTemplateId("auto")}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedTemplateId === "auto"
                    ? "border-[#3B5BDB] bg-[#3B5BDB] text-white dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-300"
                }`}
              >
                Auto-pick best match
              </button>
              {activeTypeMeta.templates.map((tpl) => {
                const active = selectedTemplateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-[#3B5BDB] bg-[#3B5BDB] text-white dark:border-[#4F6BFF] dark:bg-[#4F6BFF]"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-[#181C24] dark:text-slate-300"
                    }`}
                  >
                    {tpl.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      {/* Stage 2: Plain-English Website Brief */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor="website-brief-prompt"
            className="text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            2. Describe your website in plain English
          </label>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Include your niche, experience, tools, or links
          </span>
        </div>

        <textarea
          id="website-brief-prompt"
          rows={5}
          required
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Example: I'm Alex, an SEO strategist building a free tools hub for SaaS writers. Include meta title, readability, and schema tools, plus my email alex@example.com and LinkedIn/Reddit links..."
          className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#4F6BFF]"
        />

        {/* Clickable starter prompts tailored to selected type */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Try a sample:
          </span>
          {activeTypeMeta.samplePrompts.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPrompt(sample)}
              className="max-w-full truncate rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700 transition-colors hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-300 dark:hover:border-[#4F6BFF] dark:hover:text-[#8BA3FF]"
            >
              {sample.slice(0, 68)}…
            </button>
          ))}
        </div>

        {/* Collapsible Optional Preferences */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowPreferences((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <span>Optional preferences</span>
            {showPreferences ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          {showPreferences ? (
            <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-[#14171D] sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="optional-site-name"
                  className="text-[11px] font-medium text-slate-600 dark:text-slate-300"
                >
                  Website / Brand Name
                </label>
                <input
                  id="optional-site-name"
                  type="text"
                  value={websiteName}
                  onChange={(e) => setWebsiteName(e.target.value)}
                  placeholder="e.g. RankKit Studio"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="optional-theme-mode"
                  className="text-[11px] font-medium text-slate-600 dark:text-slate-300"
                >
                  Theme Mode
                </label>
                <select
                  id="optional-theme-mode"
                  value={preferredMode}
                  onChange={(e) =>
                    setPreferredMode(
                      e.target.value as "auto" | "dark" | "light"
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100"
                >
                  <option value="auto">Auto (match template)</option>
                  <option value="dark">Matte Charcoal (Dark)</option>
                  <option value="light">Crisp Editorial (Light)</option>
                </select>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {errorMsg ? (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {errorMsg}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-white/[0.08]">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Details without a matching section are safely held in Studio notes.
        </p>
        <button
          type="submit"
          disabled={!prompt.trim()}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#3B5BDB] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#324EC2] disabled:opacity-50 dark:bg-[#4F6BFF] dark:hover:bg-[#3F5AEF]"
        >
          <Sparkles className="h-4 w-4" />
          <span>Build My First Prototype</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
