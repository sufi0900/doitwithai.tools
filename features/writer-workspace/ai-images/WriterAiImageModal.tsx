"use client";

import React, { useEffect, useRef, useState } from "react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
import {
  ArrowRight,
  BarChart3,
  Camera,
  Check,
  CheckCircle2,
  Columns3,
  Cpu,
  Edit3,
  GitCompare,
  Globe,
  LayoutTemplate,
  ListChecks,
  Loader2,
  Milestone,
  Network,
  Palette,
  Shapes,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { HybridAiVisualRenderer, SURFACE_THEMES } from "./HybridAiVisualRenderer";
import type {
  HeroStylePreset,
  InfographicSurfacePreset,
  RequestedOverlayLayout,
  WriterAiImageEngine,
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
  allowedTargets: WriterAiImageTarget[];
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "featured-banner",
    label: "Blog Hero Banner",
    badge: "5 Styles · Brand Palette",
    hint: "High-impact featured hero with 5 flexible styles — AI illustrated, photo + headline, split magazine, or clean brand gradient.",
    allowedTargets: ["featured"],
    icon: LayoutTemplate,
  },
  {
    value: "ai-poster",
    label: "AI Text Infographic (Pure AI)",
    badge: "Direct AI · No Overlay",
    hint: "Independent AI-generated visual infographic/poster with embedded text — zero HTML overlay and zero no-text restrictions.",
    allowedTargets: ["section"],
    icon: Wand2,
  },
  {
    value: "ai-infographic",
    label: "AI Backdrop + Text Overlay",
    badge: "AI Art + Crisp Cards",
    hint: "Generates a bespoke AI editorial background and composites crisp, live-editable brand headline & cards on top.",
    allowedTargets: ["section"],
    icon: Sparkles,
  },
  {
    value: "hybrid-infographic",
    label: "Clean Vector Infographic",
    badge: "Editable Vector · $0",
    hint: "Crisp, live-editable brand vector charts, 3-pillar guides, checklists, roadmaps, or SVG diagrams.",
    allowedTargets: ["section"],
    icon: Network,
  },
  {
    value: "editorial-photo",
    label: "Realistic AI Photo (No Text)",
    badge: "Nano Banana · Nova · CF",
    hint: "Dedicated photorealistic editorial or studio photography with zero text overlays.",
    allowedTargets: ["featured", "section"],
    icon: Camera,
  },
];

const HERO_STYLE_OPTIONS: Array<{
  value: HeroStylePreset;
  label: string;
  sublabel: string;
  usesAiEngine: boolean;
}> = [
  {
    value: "ai-illustrated-hero",
    label: "AI Illustrated Hero",
    sublabel: "Full AI art + title",
    usesAiEngine: true,
  },
  {
    value: "editorial-photo-overlay",
    label: "Editorial Photo + Title",
    sublabel: "AI photo + brand overlay",
    usesAiEngine: true,
  },
  {
    value: "executive-split",
    label: "Executive Split",
    sublabel: "Magazine 2-column hero",
    usesAiEngine: true,
  },
  {
    value: "brand-gradient-typography",
    label: "Brand Gradient",
    sublabel: "Instant vector · $0",
    usesAiEngine: false,
  },
  {
    value: "minimal-accent-banner",
    label: "Minimal Accent",
    sublabel: "Clean editorial · $0",
    usesAiEngine: false,
  },
];

const ENGINE_OPTIONS: Array<{
  value: string;
  engine: WriterAiImageEngine;
  cfModel?: "lucid-origin" | "flux-1-schnell";
  label: string;
}> = [
  {
    value: "auto",
    engine: "auto",
    cfModel: "lucid-origin",
    label: "Auto Best (AWS Bedrock Stability AI → Nano Banana → Cloudflare)",
  },
  {
    value: "nano-banana",
    engine: "nano-banana",
    cfModel: "lucid-origin",
    label: "Nano Banana (Google Gemini Image — Paid Key)",
  },
  {
    value: "nova-canvas",
    engine: "nova-canvas",
    cfModel: "lucid-origin",
    label: "AWS Bedrock — Stability AI (Ultra / SD 3.5 / Core)",
  },
  {
    value: "cloudflare-lucid",
    engine: "cloudflare-ai",
    cfModel: "lucid-origin",
    label: "Cloudflare AI — Leonardo Lucid Origin",
  },
  {
    value: "cloudflare-flux",
    engine: "cloudflare-ai",
    cfModel: "flux-1-schnell",
    label: "Cloudflare AI — FLUX.1 Schnell",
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
    label: "Auto-Decide",
    sublabel: "Best form",
    icon: Sparkles,
  },
  {
    value: "stats-dashboard",
    label: "Stats & Charts",
    sublabel: "2×2 Data Grid",
    icon: BarChart3,
  },
  {
    value: "pillar-anatomy",
    label: "3-Pillar Guide",
    sublabel: "Deep Anatomy",
    icon: Columns3,
  },
  {
    value: "process-flow",
    label: "Process Flow",
    sublabel: "4 Connected",
    icon: ArrowRight,
  },
  {
    value: "checklist",
    label: "Checklist",
    sublabel: "6 Action Items",
    icon: ListChecks,
  },
  {
    value: "comparison",
    label: "Comparison",
    sublabel: "Side-by-Side",
    icon: GitCompare,
  },
  {
    value: "timeline",
    label: "Roadmap",
    sublabel: "5 Milestones",
    icon: Milestone,
  },
  {
    value: "custom-svg",
    label: "Custom SVG",
    sublabel: "Venn / SWOT",
    icon: Shapes,
  },
];

const BRAND_ACCENT_SWATCHES = [
  { name: "Sky", hex: "#38BDF8" },
  { name: "Cobalt", hex: "#3B5BDB" },
  { name: "Emerald", hex: "#10B981" },
  { name: "Amber", hex: "#F59E0B" },
  { name: "Rose", hex: "#F43F5E" },
  { name: "Violet", hex: "#8B5CF6" },
];

interface GenerationProgressStep {
  id: string;
  label: string;
  detail: string;
}

function getPipelineStepsForMode(
  mode: WriterAiImageMode,
  useAiBackdrop: boolean,
  topicPreview: string,
): GenerationProgressStep[] {
  const shortTopic = topicPreview.trim()
    ? `"${topicPreview.trim().slice(0, 44)}${topicPreview.trim().length > 44 ? "…" : ""}"`
    : "your article topic";

  if (mode === "editorial-photo") {
    return [
      {
        id: "direct",
        label: "Directing photorealistic scene",
        detail: `Framing camera lens, lighting & zero-text composition for ${shortTopic}`,
      },
      {
        id: "render",
        label: "Generating high-resolution photo",
        detail: "Running Cloudflare Workers AI diffusion model",
      },
      {
        id: "polish",
        label: "Finalizing editorial frame",
        detail: "Optimizing resolution and color balance for your article",
      },
    ];
  }

  if (mode === "featured-banner" && useAiBackdrop) {
    return [
      {
        id: "copy",
        label: "Structuring banner typography",
        detail: `Crafting eyebrow & headline hierarchy for ${shortTopic}`,
      },
      {
        id: "backdrop",
        label: "Generating AI photo backdrop",
        detail: "Rendering uncluttered negative-space scene via Cloudflare Workers AI",
      },
      {
        id: "compose",
        label: "Compositing 1200×675 banner",
        detail: "Aligning brand contrast and typography layers",
      },
    ];
  }

  return [
    {
      id: "classify",
      label: "Analyzing prompt & selecting visual form",
      detail: `Choosing the optimal chart, pillar, checklist, or diagram structure for ${shortTopic}`,
    },
    {
      id: "research",
      label: "Researching live web data & insights",
      detail: "Querying Gemini search grounding for accurate figures and domain facts",
    },
    {
      id: "validate",
      label: "Validating layout & chart math",
      detail: "Checking metric lengths, donut rings, and 100% stacked-bar balance",
    },
    {
      id: "render",
      label: "Building crisp brand-surface canvas",
      detail: "Preparing editable 1200×675 vector infographic preview",
    },
  ];
}

/**
 * Gemini-grade Full-Size 16:9 Shimmer Canvas + Live Backend Pipeline Progress Stage.
 * Renders directly in the visual preview slot whenever generation is running (both on
 * first run and immediately replacing any previous preview when regenerating).
 */
function VisualGenerationShimmerStage({
  mode,
  useAiBackdrop,
  surfacePreset,
  accentHex,
  topicPreview,
}: {
  mode: WriterAiImageMode;
  useAiBackdrop: boolean;
  surfacePreset: InfographicSurfacePreset;
  accentHex: string;
  topicPreview: string;
}) {
  const steps = getPipelineStepsForMode(mode, useAiBackdrop, topicPreview);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [dotCount, setDotCount] = useState(1);

  useEffect(() => {
    setActiveStepIndex(0);
    setElapsedMs(0);

    const start = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      setElapsedMs(elapsed);
      setDotCount((d) => (d % 3) + 1);

      const stepDuration = mode === "hybrid-infographic" ? 1900 : 2400;
      const nextIdx = Math.min(
        steps.length - 1,
        Math.floor(elapsed / stepDuration),
      );
      setActiveStepIndex(nextIdx);
    }, 350);

    return () => window.clearInterval(timer);
  }, [mode, useAiBackdrop, topicPreview, steps.length]);

  const tokens = SURFACE_THEMES[surfacePreset] || SURFACE_THEMES["obsidian-dark"];
  const currentStep = steps[activeStepIndex] || steps[0];
  const dots = ".".repeat(dotCount);
  const secondsLabel = `${(elapsedMs / 1000).toFixed(1)}s`;

  return (
    <div
      data-testid="visual-generation-shimmer-stage"
      aria-live="polite"
      aria-busy="true"
      className="relative overflow-hidden rounded-2xl border shadow-sm"
      style={{
        borderColor: tokens.cardBorder,
        backgroundColor: tokens.bgHex,
      }}
    >
      <style>{`
        @keyframes v4ShimmerSweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>

      <div
        className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{
          borderColor: tokens.cardBorder,
          backgroundColor: tokens.footerBg,
        }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: `${accentHex}22` }}
          >
            {mode === "hybrid-infographic" || mode === "ai-infographic" ? (
              <Globe
                className="h-3 w-3 animate-spin"
                style={{ color: accentHex, animationDuration: "2.4s" }}
                aria-hidden
              />
            ) : (
              <Loader2
                className="h-3 w-3 animate-spin"
                style={{ color: accentHex }}
                aria-hidden
              />
            )}
          </span>
          <span
            className="truncate text-xs font-bold"
            style={{ color: tokens.titleColor }}
          >
            {currentStep.label}
            <span className="inline-block w-4 text-left" style={{ color: accentHex }}>
              {dots}
            </span>
          </span>
        </div>

        <span
          className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
          style={{
            backgroundColor: tokens.pillBg,
            color: tokens.pillText,
          }}
        >
          Step {activeStepIndex + 1}/{steps.length} · {secondsLabel}
        </span>
      </div>

      <div
        className="relative flex min-h-[360px] flex-col justify-between p-5 sm:min-h-[400px] sm:p-6"
        style={{
          backgroundImage: `radial-gradient(${tokens.dotColor} 1px, transparent 1px), linear-gradient(135deg, ${tokens.bgHex} 0%, ${tokens.bgGradEndHex} 100%)`,
          backgroundSize: "24px 24px, 100% 100%",
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background: tokens.isLight
              ? "linear-gradient(105deg, transparent 25%, rgba(56,189,248,0.12) 48%, rgba(255,255,255,0.65) 52%, transparent 75%)"
              : "linear-gradient(105deg, transparent 25%, rgba(56,189,248,0.08) 46%, rgba(255,255,255,0.09) 50%, rgba(56,189,248,0.06) 54%, transparent 75%)",
            animation: "v4ShimmerSweep 1.85s ease-in-out infinite",
          }}
        />

        <div className="relative z-10 space-y-2.5">
          <div
            className="h-4 w-36 animate-pulse rounded-full"
            style={{ backgroundColor: `${accentHex}33` }}
          />
          <div
            className="h-7 w-2/3 animate-pulse rounded-lg"
            style={{ backgroundColor: tokens.barTrackBg }}
          />
          <div
            className="h-3.5 w-1/2 animate-pulse rounded-md opacity-75"
            style={{ backgroundColor: tokens.barTrackBg }}
          />
        </div>

        <div
          className="relative z-20 mx-auto my-5 w-full max-w-lg rounded-2xl border p-4 shadow-md backdrop-blur-md"
          style={{
            backgroundColor: tokens.isLight
              ? "rgba(255,255,255,0.92)"
              : "rgba(15,23,42,0.88)",
            borderColor: `${accentHex}44`,
          }}
        >
          <div className="flex items-center justify-between gap-2 pb-2.5">
            <span
              className="text-[11px] font-extrabold uppercase tracking-wider"
              style={{ color: accentHex }}
            >
              {mode === "editorial-photo"
                ? "Generating Photorealistic Image"
                : "Designing Your Visual"}
            </span>
            <span className="text-[11px]" style={{ color: tokens.mutedColor }}>
              {currentStep.detail}
            </span>
          </div>

          <div
            className="space-y-2 border-t pt-2.5"
            style={{ borderColor: tokens.cardBorder }}
          >
            {steps.map((step, idx) => {
              const isDone = idx < activeStepIndex;
              const isActive = idx === activeStepIndex;
              return (
                <div
                  key={step.id}
                  className="flex items-center gap-2.5 text-xs transition-opacity"
                  style={{
                    opacity: isDone ? 0.72 : isActive ? 1 : 0.4,
                  }}
                >
                  {isDone ? (
                    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-500">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  ) : isActive ? (
                    <Loader2
                      className="h-4 w-4 shrink-0 animate-spin"
                      style={{ color: accentHex }}
                    />
                  ) : (
                    <span
                      className="inline-block h-4 w-4 shrink-0 rounded-full border"
                      style={{ borderColor: tokens.cardBorder }}
                    />
                  )}
                  <span
                    className={isActive ? "font-bold" : "font-medium"}
                    style={{
                      color: isActive ? tokens.titleColor : tokens.bodyColor,
                    }}
                  >
                    {step.label}
                    {isActive ? dots : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={`skel-card-${i}`}
              className={`h-20 animate-pulse rounded-xl border p-3 ${i === 2 ? "hidden sm:block" : ""}`}
              style={{
                backgroundColor: tokens.cardBg,
                borderColor: tokens.cardBorder,
                opacity: 0.65,
              }}
            >
              <div
                className="h-2.5 w-1/2 rounded"
                style={{ backgroundColor: tokens.barTrackBg }}
              />
              <div
                className="mt-2.5 h-2 w-5/6 rounded"
                style={{ backgroundColor: tokens.barTrackBg }}
              />
              <div
                className="mt-1.5 h-2 w-2/3 rounded"
                style={{ backgroundColor: tokens.barTrackBg }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WriterAiImageModal({
  open,
  articleTitle,
  sectionHeading,
  sectionSummary,
  target,
  sectionKey,
  initialMode = "hybrid-infographic",
  initialBrandAccent,
  brandSecondaryAccent,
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
  /** Verified primary brand hex from connected site BrandProfileV2 / workspace.brand.color */
  initialBrandAccent?: string;
  brandSecondaryAccent?: string;
  onClose: () => void;
  onApply: (record: WriterAiImageRecord) => void;
}) {
  const resolvedDefaultAccent =
    initialBrandAccent && /^#[0-9a-f]{6}$/i.test(initialBrandAccent.trim())
      ? initialBrandAccent.trim().toUpperCase()
      : "#38BDF8";
  const visibleModeOptions = MODE_OPTIONS.filter((opt) =>
    opt.allowedTargets.includes(target),
  );
  const resolvedInitialMode: WriterAiImageMode = visibleModeOptions.some(
    (opt) => opt.value === initialMode,
  )
    ? initialMode
    : target === "featured"
      ? "featured-banner"
      : "ai-infographic";
  const [mode, setMode] = useState<WriterAiImageMode>(resolvedInitialMode);
  const [heroStylePreset, setHeroStylePreset] = useState<HeroStylePreset>(
    "ai-illustrated-hero",
  );
  const [requestedLayout, setRequestedLayout] =
    useState<RequestedOverlayLayout>("auto");
  const [surfacePreset, setSurfacePreset] =
    useState<InfographicSurfacePreset>("obsidian-dark");
  const [brandAccent, setBrandAccent] = useState<string>(resolvedDefaultAccent);

  // Keep modal accent & context-allowed mode synchronized when target/site changes
  useEffect(() => {
    setBrandAccent(resolvedDefaultAccent);
  }, [resolvedDefaultAccent]);

  useEffect(() => {
    if (!visibleModeOptions.some((opt) => opt.value === mode)) {
      setMode(target === "featured" ? "featured-banner" : "ai-infographic");
    }
  }, [target, mode, visibleModeOptions]);

  const [engineChoice, setEngineChoice] = useState<string>("auto");
  const selectedEngineMeta =
    ENGINE_OPTIONS.find((e) => e.value === engineChoice) || ENGINE_OPTIONS[0];
  const activeHeroStyleMeta =
    HERO_STYLE_OPTIONS.find((h) => h.value === heroStylePreset) ||
    HERO_STYLE_OPTIONS[0];
  const useAiBackdrop =
    mode === "featured-banner" ? activeHeroStyleMeta.usesAiEngine : true;
  const [inlineEditMode, setInlineEditMode] = useState<boolean>(false);
  const [userPrompt, setUserPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [directing, setDirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewRecord, setPreviewRecord] =
    useState<WriterAiImageRecord | null>(null);

  const previewStageRef = useRef<HTMLDivElement | null>(null);

  if (!open) return null;

  const updatePreviewOverlay = (
    patch: Partial<NonNullable<WriterAiImageRecord["overlay"]>>,
  ) => {
    setPreviewRecord((prev) =>
      prev && prev.overlay
        ? {
            ...prev,
            overlay: {
              ...prev.overlay,
              ...patch,
            },
          }
        : prev,
    );
  };

  const handleSurfaceChange = (nextSurface: InfographicSurfacePreset) => {
    setSurfacePreset(nextSurface);
    updatePreviewOverlay({
      surfacePreset: nextSurface,
      theme:
        nextSurface === "editorial-white" || nextSurface === "warm-paper"
          ? "light"
          : "dark",
    });
  };

  const handleAccentChange = (nextHex: string) => {
    setBrandAccent(nextHex);
    updatePreviewOverlay({ brandAccentHex: nextHex });
  };

  const callApi = async (previewPromptOnly: boolean) => {
    setError(null);
    if (previewPromptOnly) {
      setDirecting(true);
    } else {
      // Permanent UX Rule: Immediately remove any previous preview so the user clearly
      // sees the old visual is gone and the fresh 16:9 shimmer stage is actively building.
      setPreviewRecord(null);
      setInlineEditMode(false);
      setLoading(true);
      window.setTimeout(() => {
        previewStageRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }, 40);
    }

    try {
      const response = await authorizedWebsiteFetch("/api/writer-workspace/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleTitle,
          sectionHeading,
          sectionSummary,
          brandAccent,
          surfacePreset,
          heroStylePreset:
            mode === "featured-banner" ? heroStylePreset : undefined,
          useAiBackdrop:
            mode === "editorial-photo" || mode === "ai-infographic" || mode === "ai-poster"
              ? true
              : mode === "featured-banner"
                ? useAiBackdrop
                : false,
          target,
          sectionKey,
          mode,
          requestedLayout:
            mode === "hybrid-infographic" || mode === "ai-infographic"
              ? requestedLayout
              : undefined,
          userPrompt: userPrompt.trim() || undefined,
          previewPromptOnly,
          preferredEngine: selectedEngineMeta.engine,
          preferredModel: selectedEngineMeta.cfModel || "lucid-origin",
        }),
      });

      const payload =
        (await response.json()) as Partial<WriterAiImageGenerateResponse> & {
          error?: string;
        };

      if (!response.ok || !payload.ok) {
        setError(payload.error || "Visual generation failed.");
        return;
      }
      if (!previewPromptOnly) invalidateStudioQuotaCache();

      if (previewPromptOnly && payload.artDirection?.imagePrompt) {
        setUserPrompt(payload.artDirection.imagePrompt);
      } else if (payload.image) {
        setPreviewRecord(payload.image);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error generating AI visual.",
      );
    } finally {
      setDirecting(false);
      setLoading(false);
    }
  };

  const showAiEnginePicker =
    mode === "editorial-photo" ||
    mode === "ai-poster" ||
    mode === "ai-infographic" ||
    (mode === "featured-banner" && useAiBackdrop);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/75 px-4 pb-8 pt-12 backdrop-blur-xs sm:pt-14"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Clean Vector Infographic & AI Photo Studio"
        className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#121620] dark:text-slate-100"
      >
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-6 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#121620]/95">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#3B5BDB]/15 text-[#3B5BDB] dark:bg-[#7892FF]/15 dark:text-[#7892FF]">
                <Sparkles className="h-4 w-4" aria-hidden />
              </span>
              <h2 className="text-base font-extrabold tracking-tight">
                AI Visual &amp; Infographic Studio
              </h2>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                Infographic Studio
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {target === "featured"
                ? "Generate a brand-aligned Featured Hero Banner (5 styles) or Realistic Photo powered by Nano Banana → Amazon Nova Canvas → Cloudflare AI."
                : "Create an AI Visual Infographic, Editable Vector Infographic, or Realistic Photo for this section using Nano Banana → Amazon Nova Canvas → Cloudflare AI."}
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
          <div
            className={`grid gap-3 ${
              visibleModeOptions.length === 2
                ? "sm:grid-cols-2"
                : visibleModeOptions.length === 4
                  ? "sm:grid-cols-2 lg:grid-cols-4"
                  : "sm:grid-cols-3"
            }`}
          >
            {visibleModeOptions.map((opt) => {
              const active = mode === opt.value;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMode(opt.value)}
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

          {mode === "featured-banner" && target === "featured" ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-[#0D111A]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Featured Hero Style (5 Flexible Options)
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Adapts automatically to your article topic &amp; brand color
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {HERO_STYLE_OPTIONS.map((opt) => {
                  const active = heroStylePreset === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setHeroStylePreset(opt.value)}
                      className={`rounded-lg border px-2.5 py-2 text-left transition ${
                        active
                          ? "border-[#3B5BDB] bg-[#3B5BDB]/15 text-slate-900 dark:border-[#7892FF] dark:text-white"
                          : "border-slate-200 bg-white/70 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.07]"
                      }`}
                    >
                      <div className="truncate text-[11px] font-bold">
                        {opt.label}
                      </div>
                      <div className="truncate text-[9.5px] text-slate-500 dark:text-slate-400">
                        {opt.sublabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {mode === "hybrid-infographic" || mode === "ai-infographic" ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-[#0D111A]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Infographic Archetype (8 Pixel-Perfect Layouts)
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Auto-Decide picks the best format for your prompt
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
                      onClick={() => setRequestedLayout(lay.value)}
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

          {mode !== "editorial-photo" ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 dark:border-white/10 dark:bg-[#0D111A]">
              <div className="flex flex-wrap items-center gap-2">
                <Palette className="h-3.5 w-3.5 text-sky-400" aria-hidden />
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Surface:
                </span>
                {(
                  Object.keys(SURFACE_THEMES) as InfographicSurfacePreset[]
                ).map((presetKey) => {
                  const active = surfacePreset === presetKey;
                  const t = SURFACE_THEMES[presetKey];
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => handleSurfaceChange(presetKey)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[10px] font-semibold transition ${
                        active
                          ? "border-sky-400 bg-sky-500/15 text-sky-900 dark:text-white"
                          : "border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-slate-400/50"
                        style={{ backgroundColor: t.bgHex }}
                      />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Brand:
                </span>
                {(() => {
                  const swatches = [
                    ...(initialBrandAccent && /^#[0-9a-f]{6}$/i.test(initialBrandAccent.trim())
                      ? [{ name: `Site Brand (${initialBrandAccent.toUpperCase()})`, hex: initialBrandAccent.toUpperCase() }]
                      : []),
                    ...(brandSecondaryAccent &&
                    /^#[0-9a-f]{6}$/i.test(brandSecondaryAccent.trim()) &&
                    brandSecondaryAccent.toUpperCase() !== initialBrandAccent?.toUpperCase()
                      ? [{ name: `Site Secondary (${brandSecondaryAccent.toUpperCase()})`, hex: brandSecondaryAccent.toUpperCase() }]
                      : []),
                    ...BRAND_ACCENT_SWATCHES.filter(
                      (sw) =>
                        sw.hex.toUpperCase() !== initialBrandAccent?.toUpperCase() &&
                        sw.hex.toUpperCase() !== brandSecondaryAccent?.toUpperCase(),
                    ),
                  ];
                  return swatches.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      title={sw.name}
                      aria-label={`Set brand accent to ${sw.name}`}
                      onClick={() => handleAccentChange(sw.hex)}
                      className={`h-5 w-5 rounded-full border-2 transition ${
                        brandAccent.toLowerCase() === sw.hex.toLowerCase()
                          ? "scale-110 border-white ring-2 ring-sky-400"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  ));
                })()}
              </div>
            </div>
          ) : null}

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold">
                {mode === "hybrid-infographic"
                  ? "Infographic Topic or Prompt (AI researches live web facts & designs a clean vector layout)"
                  : mode === "editorial-photo"
                    ? "Realistic Photo Scene Description (Cloudflare Workers AI generates 100% text-free photo)"
                    : "Banner Topic or Visual Direction"}
              </label>
              {mode === "editorial-photo" ? (
                <button
                  type="button"
                  disabled={directing || loading}
                  onClick={() => void callApi(true)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2.5 py-1 text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB]/20 disabled:opacity-40 dark:border-[#7892FF]/30 dark:text-[#93C5FD]"
                >
                  <Wand2 className="h-3 w-3" aria-hidden />
                  <span>
                    {directing ? "Directing..." : "Auto-Write Photo Prompt"}
                  </span>
                </button>
              ) : null}
            </div>
            <textarea
              rows={3}
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              placeholder={
                mode === "hybrid-infographic"
                  ? "e.g. Statistical data about AI impact on Google rankings, informational guide explaining AI on-page SEO, or SEO audit checklist..."
                  : mode === "editorial-photo"
                    ? "e.g. Editorial photograph of a content strategist analyzing search analytics on a modern studio desk with natural morning light..."
                    : `e.g. Modern editorial workspace representing "${sectionHeading || articleTitle}"...`
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#0D1017] dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.02]">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {showAiEnginePicker ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Cpu className="h-3.5 w-3.5 text-sky-400" aria-hidden />
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    AI Image Engine:
                  </span>
                  <select
                    aria-label="AI image generation engine"
                    value={engineChoice}
                    onChange={(e) => setEngineChoice(e.target.value)}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs leading-normal text-slate-900 dark:border-white/15 dark:bg-[#11141B] dark:text-slate-100"
                  >
                    {ENGINE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                  <span>Instant Vector Brand Surface · Editable &amp; Zero Diffusion Cost</span>
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={loading || directing}
              onClick={() => void callApi(false)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#324EC2] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  <span>Building Below…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" aria-hidden />
                  <span>
                    {mode === "ai-poster"
                      ? previewRecord
                        ? "Regenerate AI Text Infographic"
                        : "Generate AI Text Infographic"
                      : mode === "ai-infographic"
                        ? previewRecord
                          ? "Regenerate AI Backdrop + Cards"
                          : "Generate AI Backdrop + Cards"
                        : mode === "hybrid-infographic"
                        ? previewRecord
                          ? "Regenerate Vector Infographic"
                          : "Generate Vector Infographic"
                        : mode === "editorial-photo"
                          ? previewRecord
                            ? "Regenerate Realistic Photo"
                            : "Generate Realistic Photo"
                          : previewRecord
                            ? "Regenerate Hero Banner"
                            : "Generate Hero Banner"}
                  </span>
                </>
              )}
            </button>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300"
            >
              {error}
            </p>
          ) : null}

          <div ref={previewStageRef} className="pt-1">
            {loading ? (
              <VisualGenerationShimmerStage
                mode={mode}
                useAiBackdrop={useAiBackdrop}
                surfacePreset={surfacePreset}
                accentHex={brandAccent}
                topicPreview={userPrompt || sectionHeading || articleTitle}
              />
            ) : previewRecord ? (
              <div className="space-y-3 transition-all duration-300">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-indigo-700 dark:text-indigo-300">
                      <Cpu className="h-3 w-3" aria-hidden />
                      <span>
                        Rendered by {previewRecord.engineLabel || previewRecord.modelUsed}
                      </span>
                    </span>
                    {previewRecord.fallbackUsed ? (
                      <span
                        title={previewRecord.fallbackReason || "Primary engine fell back"}
                        className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300"
                      >
                        Fallback used
                        {previewRecord.fallbackReason
                          ? `: ${previewRecord.fallbackReason.slice(0, 120)}`
                          : ""}
                      </span>
                    ) : null}
                  </div>
                  {previewRecord.overlay ? (
                    <button
                      type="button"
                      onClick={() => setInlineEditMode((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                        inlineEditMode
                          ? "border-sky-400 bg-sky-500/15 text-sky-500"
                          : "border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/5"
                      }`}
                    >
                      <Edit3 className="h-3 w-3" aria-hidden />
                      <span>
                        {inlineEditMode
                          ? "Done Editing Headline"
                          : "Edit Headline Inline"}
                      </span>
                    </button>
                  ) : null}
                </div>

                <HybridAiVisualRenderer
                  record={previewRecord}
                  editable={inlineEditMode}
                  onHeadlineEdit={(newHeadline) => {
                    if (newHeadline.trim()) {
                      updatePreviewOverlay({ headline: newHeadline.trim() });
                    }
                  }}
                  showToolbar={false}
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
    </div>
  );
}
