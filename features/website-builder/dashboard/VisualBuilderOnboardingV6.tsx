"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Layers,
  Loader2,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  ARCHITECT_PIPELINE_STEPS_V5,
  runHybridAiArchitectV5,
} from "../composable/onboarding/smart-prompt-architect-v5";
import { createVisualDraftV6 } from "./website-projects-store-v6";

export interface VisualBuilderOnboardingV6Props {
  initialPrompt?: string;
}

const STARTER_PROMPTS = [
  "Minimalist titanium watches eCommerce online store",
  "B2B SaaS workflow automation platform",
  "Independent product design studio portfolio",
  "Curated AI tools & SEO directory",
];

/**
 * Pathway 2 Onboarding (V6 Phase 5):
 * Lives inside /studio/website-builder/new/visual.
 * Captures Site Title (for clean Dashboard Draft saving) + Optional AI Prompt,
 * runs the 16:9 shimmer stage when a prompt is given, creates a Draft, and opens
 * /studio/website-builder/visual/[draftId].
 */
export function VisualBuilderOnboardingV6({
  initialPrompt = "",
}: VisualBuilderOnboardingV6Props) {
  const router = useRouter();
  const [siteTitle, setSiteTitle] = useState("");
  const [prompt, setPrompt] = useState(initialPrompt);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const handleCreateVisualDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = siteTitle.trim();
    if (!cleanTitle || isGenerating) return;

    const trimmedPrompt = prompt.trim();
    setIsGenerating(true);
    setActiveStepIndex(0);

    if (trimmedPrompt) {
      for (let i = 0; i < ARCHITECT_PIPELINE_STEPS_V5.length; i++) {
        setActiveStepIndex(i);
        await new Promise((resolve) => setTimeout(resolve, 220));
      }
      const assembled = runHybridAiArchitectV5({
        prompt: trimmedPrompt,
        brandName: cleanTitle,
      });
      const draft = createVisualDraftV6({
        title: cleanTitle,
        prompt: trimmedPrompt,
        themePresetId: assembled.presetId,
        themeMode: assembled.mode,
        documentJson: {
          siteName: cleanTitle,
          pages: assembled.pages,
        },
      });
      router.push(`/studio/website-builder/visual/${draft.id}`);
      return;
    }

    // Blank / starter visual canvas
    const draft = createVisualDraftV6({
      title: cleanTitle,
      themePresetId: "cobalt-slate",
      themeMode: "dark",
      documentJson: {
        siteName: cleanTitle,
        pages: [
          {
            id: "home",
            slug: "/",
            title: `${cleanTitle} — Home`,
            navLabel: "Home",
            seoTitle: cleanTitle,
            seoDescription: `${cleanTitle} built with DoItWithAI Visual Studio.`,
            surfaceCadenceSummary: "Header -> Split Media Hero -> Footer",
            blocks: [
              {
                id: `hdr-${Date.now().toString(36)}`,
                type: "MegaHeaderBlock",
                props: {
                  brandName: cleanTitle,
                  brandBadge: "STUDIO",
                  surface: "midnight-dark",
                  stickyBlur: true,
                  showThemeToggle: true,
                  primaryCtaLabel: "Get Started",
                  primaryCtaHref: "#hero",
                },
              },
              {
                id: `hero-${Date.now().toString(36)}`,
                type: "HeroSplitMediaBlock",
                props: {
                  eyebrow: "WELCOME",
                  heading: `${cleanTitle} — Built Visually`,
                  subheading:
                    "Drag any section from the left block library, swap images locally, and publish when ready.",
                  primaryCtaLabel: "Explore",
                  secondaryCtaLabel: "Learn More",
                },
              },
              {
                id: `ftr-${Date.now().toString(36)}`,
                type: "RichMultiColumnFooterBlock",
                props: {
                  brandName: cleanTitle,
                  tagline: `Built with DoItWithAI Visual Website Builder.`,
                  surface: "midnight-dark",
                },
              },
            ],
          },
        ],
      },
    });
    router.push(`/studio/website-builder/visual/${draft.id}`);
  };

  return (
    <div
      data-testid="v6-visual-onboarding"
      className="mx-auto max-w-3xl px-4 py-10 text-slate-100 sm:px-6"
    >
      <Link
        href="/studio/website-builder"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to My Websites</span>
      </Link>

      <div className="mt-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
          <Layers className="h-3.5 w-3.5" />
          Pathway 2 · Visual Drag &amp; Drop Builder
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Name your website &amp; launch the visual canvas
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Your site saves automatically as a Draft in My Websites. Add an optional prompt to generate starter sections, or leave it blank to drag and drop from scratch.
        </p>
      </div>

      <form
        onSubmit={handleCreateVisualDraft}
        className="mt-7 space-y-5 rounded-2xl border border-white/10 bg-[#10141D] p-6 shadow-2xl"
      >
        <div>
          <label
            htmlFor="v6-visual-site-title"
            className="block text-xs font-bold text-slate-200"
          >
            1. Website Title <span className="text-rose-400">*</span>
          </label>
          <input
            id="v6-visual-site-title"
            type="text"
            required
            value={siteTitle}
            onChange={(e) => setSiteTitle(e.target.value)}
            placeholder="e.g. Atelier Watch Store or Northstar Agency"
            className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0B0E14] px-4 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-slate-500">
            Used to save this draft cleanly in your dashboard and suggest your public URL when you publish.
          </p>
        </div>

        <div>
          <label
            htmlFor="v6-visual-site-prompt"
            className="block text-xs font-bold text-slate-200"
          >
            2. Describe Your Website{" "}
            <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <textarea
            id="v6-visual-site-prompt"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Optional: Describe your business or leave blank to start with a clean canvas..."
            className="mt-1.5 w-full resize-none rounded-xl border border-white/10 bg-[#0B0E14] p-3.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {STARTER_PROMPTS.map((ex) => (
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
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
          <Link
            href="/studio/website-builder"
            className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            Cancel
          </Link>
          <button
            type="submit"
            data-testid="v6-launch-visual-studio-btn"
            disabled={!siteTitle.trim() || isGenerating}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3B5BDB] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#324EC2] disabled:opacity-45"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Preparing Visual Draft...</span>
              </>
            ) : (
              <>
                {prompt.trim() ? (
                  <Wand2 className="h-4 w-4" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>
                  {prompt.trim()
                    ? "Generate & Open Visual Builder"
                    : "Open Blank Visual Builder"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* 16:9 Shimmer Canvas + Live Step Progress (UX Loading Standard) */}
      {isGenerating && (
        <div
          data-testid="v6-visual-shimmer-stage"
          className="mt-6 overflow-hidden rounded-2xl border border-sky-500/30 bg-[#10141D] p-5 shadow-2xl"
        >
          <div className="aspect-video w-full animate-pulse rounded-xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-800/80 to-slate-900 p-6">
            <div className="flex h-full flex-col justify-between">
              <div className="h-4 w-36 rounded bg-white/10" />
              <div className="space-y-3">
                <div className="h-8 w-2/3 rounded bg-white/15" />
                <div className="h-4 w-1/2 rounded bg-white/10" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="h-16 rounded-xl bg-white/[0.06]" />
                <div className="h-16 rounded-xl bg-white/[0.06]" />
                <div className="h-16 rounded-xl bg-white/[0.06]" />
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
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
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
                  <span className="truncate font-semibold">{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
