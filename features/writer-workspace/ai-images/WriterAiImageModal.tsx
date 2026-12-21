"use client";

import React, { useEffect, useRef, useState } from "react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
import {
  ArrowRight,
  BarChart3,
  Camera,
  Check,
  Columns3,
  Edit3,
  GitCompare,
  LayoutTemplate,
  ListChecks,
  Loader2,
  Milestone,
  Network,
  Palette,
  RefreshCw,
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
  WriterAiImageGenerateResponse,
  WriterAiImageMode,
  WriterAiImageRecord,
  WriterAiImageTarget,
} from "./types";

const MODE_OPTIONS: Array<{
  value: WriterAiImageMode;
  label: string;
  hint: string;
  allowedTargets: WriterAiImageTarget[];
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "featured-banner",
    label: "Featured Banner",
    hint: "Editorial header banner styled with your brand colors.",
    allowedTargets: ["featured"],
    icon: LayoutTemplate,
  },
  {
    value: "ai-poster",
    label: "AI Infographic",
    hint: "Standalone AI-designed visual with embedded typography.",
    allowedTargets: ["section"],
    icon: Wand2,
  },
  {
    value: "ai-infographic",
    label: "AI Backdrop + Cards",
    hint: "Custom editorial artwork paired with editable text cards.",
    allowedTargets: ["section"],
    icon: Sparkles,
  },
  {
    value: "hybrid-infographic",
    label: "Vector Diagram",
    hint: "Crisp, editable charts, workflows, and structured frameworks.",
    allowedTargets: ["section"],
    icon: Network,
  },
  {
    value: "editorial-photo",
    label: "Editorial Photo",
    hint: "Clean, photorealistic photography with no text.",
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
    label: "Illustrated",
    sublabel: "Full artwork + title",
    usesAiEngine: true,
  },
  {
    value: "editorial-photo-overlay",
    label: "Photo + Title",
    sublabel: "Photo with brand card",
    usesAiEngine: true,
  },
  {
    value: "executive-split",
    label: "Split Magazine",
    sublabel: "2-column editorial",
    usesAiEngine: true,
  },
  {
    value: "brand-gradient-typography",
    label: "Brand Gradient",
    sublabel: "Clean typography",
    usesAiEngine: false,
  },
  {
    value: "minimal-accent-banner",
    label: "Minimal Accent",
    sublabel: "Subtle editorial",
    usesAiEngine: false,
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
    label: "Auto",
    sublabel: "Best fit",
    icon: Sparkles,
  },
  {
    value: "stats-dashboard",
    label: "Stats & Charts",
    sublabel: "2×2 grid",
    icon: BarChart3,
  },
  {
    value: "pillar-anatomy",
    label: "3-Pillar Guide",
    sublabel: "Core breakdown",
    icon: Columns3,
  },
  {
    value: "process-flow",
    label: "Process Flow",
    sublabel: "4 steps",
    icon: ArrowRight,
  },
  {
    value: "checklist",
    label: "Checklist",
    sublabel: "Action items",
    icon: ListChecks,
  },
  {
    value: "comparison",
    label: "Comparison",
    sublabel: "Side-by-side",
    icon: GitCompare,
  },
  {
    value: "timeline",
    label: "Roadmap",
    sublabel: "Milestones",
    icon: Milestone,
  },
  {
    value: "custom-svg",
    label: "Custom Diagram",
    sublabel: "Venn / matrix",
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
    : "this section";

  if (mode === "editorial-photo") {
    return [
      {
        id: "direct",
        label: "Composing scene",
        detail: `Framing lighting and editorial composition for ${shortTopic}`,
      },
      {
        id: "render",
        label: "Rendering photograph",
        detail: "Generating high-resolution, text-free imagery",
      },
      {
        id: "polish",
        label: "Finalizing preview",
        detail: "Balancing color tone and sharpness for your article",
      },
    ];
  }

  if (mode === "ai-poster") {
    return [
      {
        id: "plan",
        label: "Structuring visual hierarchy",
        detail: `Organizing key points and typography for ${shortTopic}`,
      },
      {
        id: "render",
        label: "Generating visual infographic",
        detail: "Designing layout, icons, and brand accents",
      },
      {
        id: "polish",
        label: "Finalizing preview",
        detail: "Preparing full-resolution canvas",
      },
    ];
  }

  if (mode === "featured-banner" && useAiBackdrop) {
    return [
      {
        id: "copy",
        label: "Structuring headline hierarchy",
        detail: `Aligning title and contrast for ${shortTopic}`,
      },
      {
        id: "backdrop",
        label: "Creating editorial artwork",
        detail: "Generating brand-matched background composition",
      },
      {
        id: "compose",
        label: "Assembling featured banner",
        detail: "Preparing final 16:9 preview",
      },
    ];
  }

  return [
    {
      id: "classify",
      label: "Selecting visual structure",
      detail: `Matching layout and hierarchy to ${shortTopic}`,
    },
    {
      id: "research",
      label: "Refining key takeaways",
      detail: "Organizing concise points and structured data",
    },
    {
      id: "render",
      label: "Building editable canvas",
      detail: "Applying your brand palette and typography",
    },
  ];
}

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

  useEffect(() => {
    setActiveStepIndex(0);
    setElapsedMs(0);

    const start = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      setElapsedMs(elapsed);

      const stepDuration = mode === "hybrid-infographic" ? 1800 : 2400;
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
  const secondsLabel = `${(elapsedMs / 1000).toFixed(1)}s`;

  return (
    <div
      data-testid="visual-generation-shimmer-stage"
      aria-live="polite"
      aria-busy="true"
      className="relative overflow-hidden rounded-xl border"
      style={{
        borderColor: tokens.cardBorder,
        backgroundColor: tokens.bgHex,
      }}
    >
      <style>{`
        @keyframes visualStageSweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>

      <div
        className="relative flex min-h-[290px] flex-col items-center justify-center p-6 sm:min-h-[330px]"
        style={{
          backgroundImage: `radial-gradient(${tokens.dotColor} 1px, transparent 1px), linear-gradient(135deg, ${tokens.bgHex} 0%, ${tokens.bgGradEndHex} 100%)`,
          backgroundSize: "24px 24px, 100% 100%",
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: tokens.isLight
              ? "linear-gradient(105deg, transparent 28%, rgba(56,189,248,0.08) 48%, rgba(255,255,255,0.55) 52%, transparent 72%)"
              : "linear-gradient(105deg, transparent 28%, rgba(56,189,248,0.06) 46%, rgba(255,255,255,0.07) 50%, transparent 72%)",
            animation: "visualStageSweep 2s ease-in-out infinite",
          }}
        />

        <div
          className="relative z-10 w-full max-w-md rounded-xl border p-4 shadow-sm backdrop-blur-md"
          style={{
            backgroundColor: tokens.isLight
              ? "rgba(255,255,255,0.94)"
              : "rgba(15,23,42,0.88)",
            borderColor: tokens.cardBorder,
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Loader2
                className="h-4 w-4 shrink-0 animate-spin"
                style={{ color: accentHex }}
                aria-hidden
              />
              <span
                className="truncate text-xs font-semibold"
                style={{ color: tokens.titleColor }}
              >
                {currentStep.label}…
              </span>
            </div>
            <span
              className="shrink-0 font-mono text-[11px]"
              style={{ color: tokens.mutedColor }}
            >
              {secondsLabel}
            </span>
          </div>

          <p
            className="mt-1.5 text-[11px] leading-relaxed"
            style={{ color: tokens.mutedColor }}
          >
            {currentStep.detail}
          </p>

          <div
            className="mt-3 space-y-1.5 border-t pt-3"
            style={{ borderColor: tokens.cardBorder }}
          >
            {steps.map((step, idx) => {
              const isDone = idx < activeStepIndex;
              const isActive = idx === activeStepIndex;
              return (
                <div
                  key={step.id}
                  className="flex items-center gap-2 text-[11.5px] transition-opacity"
                  style={{ opacity: isDone ? 0.65 : isActive ? 1 : 0.35 }}
                >
                  {isDone ? (
                    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  ) : isActive ? (
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: accentHex, marginLeft: 4, marginRight: 4 }}
                    />
                  ) : (
                    <span
                      className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: tokens.cardBorder, marginLeft: 5, marginRight: 5 }}
                    />
                  )}
                  <span
                    className={isActive ? "font-semibold" : "font-normal"}
                    style={{
                      color: isActive ? tokens.titleColor : tokens.bodyColor,
                    }}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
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
      : "ai-poster";
  const [mode, setMode] = useState<WriterAiImageMode>(resolvedInitialMode);
  const [heroStylePreset, setHeroStylePreset] = useState<HeroStylePreset>(
    "ai-illustrated-hero",
  );
  const [requestedLayout, setRequestedLayout] =
    useState<RequestedOverlayLayout>("auto");
  const [surfacePreset, setSurfacePreset] =
    useState<InfographicSurfacePreset>("obsidian-dark");
  const [brandAccent, setBrandAccent] = useState<string>(resolvedDefaultAccent);

  useEffect(() => {
    setBrandAccent(resolvedDefaultAccent);
  }, [resolvedDefaultAccent]);

  useEffect(() => {
    if (!visibleModeOptions.some((opt) => opt.value === mode)) {
      setMode(target === "featured" ? "featured-banner" : "ai-poster");
    }
  }, [target, mode, visibleModeOptions]);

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
      const response = await authorizedWebsiteFetch(
        "/api/writer-workspace/generate-image",
        {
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
              mode === "editorial-photo" ||
              mode === "ai-infographic" ||
              mode === "ai-poster"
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
            preferredEngine: "auto",
            preferredModel: "lucid-origin",
          }),
        },
      );

      const payload =
        (await response.json()) as Partial<WriterAiImageGenerateResponse> & {
          error?: string;
        };

      if (!response.ok || !payload.ok) {
        setError(payload.error || "Could not generate visual. Please try again.");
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
          : "Network error while generating visual.",
      );
    } finally {
      setDirecting(false);
      setLoading(false);
    }
  };

  const primaryCtaLabel = previewRecord ? "Regenerate" : "Generate Visual";

  const brandSwatches = [
    ...(initialBrandAccent && /^#[0-9a-f]{6}$/i.test(initialBrandAccent.trim())
      ? [
          {
            name: `Site Brand (${initialBrandAccent.toUpperCase()})`,
            hex: initialBrandAccent.toUpperCase(),
          },
        ]
      : []),
    ...(brandSecondaryAccent &&
    /^#[0-9a-f]{6}$/i.test(brandSecondaryAccent.trim()) &&
    brandSecondaryAccent.toUpperCase() !== initialBrandAccent?.toUpperCase()
      ? [
          {
            name: `Site Secondary (${brandSecondaryAccent.toUpperCase()})`,
            hex: brandSecondaryAccent.toUpperCase(),
          },
        ]
      : []),
    ...BRAND_ACCENT_SWATCHES.filter(
      (sw) =>
        sw.hex.toUpperCase() !== initialBrandAccent?.toUpperCase() &&
        sw.hex.toUpperCase() !== brandSecondaryAccent?.toUpperCase(),
    ),
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={target === "featured" ? "Featured Visual" : "Section Visual"}
        className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-2xl dark:border-white/10 dark:bg-[#0E1117] dark:text-slate-100"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-4 dark:border-white/[0.08]">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white">
              {target === "featured" ? "Featured Visual" : "Section Visual"}
            </h2>
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {sectionHeading
                ? sectionHeading
                : target === "featured"
                  ? "Choose a banner style or editorial photo for your article header."
                  : "Pick a visual format tailored to this section."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close visual studio"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Format Selector */}
          <div className="space-y-2">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Format
            </div>
            <div
              className={`grid gap-2.5 ${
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
                    className={`group flex flex-col items-start rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-indigo-500/80 bg-indigo-50/70 ring-1 ring-indigo-500/25 dark:border-indigo-400/70 dark:bg-indigo-500/[0.12] dark:ring-indigo-400/20"
                        : "border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50 dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:border-white/15 dark:hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition ${
                          active
                            ? "bg-indigo-600 text-white dark:bg-indigo-500"
                            : "bg-white text-slate-500 shadow-2xs ring-1 ring-slate-200/80 dark:bg-white/[0.06] dark:text-slate-300 dark:ring-white/10"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      {active ? (
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-white dark:bg-indigo-500">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-2.5 text-xs font-semibold text-slate-900 dark:text-white">
                      {opt.label}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Featured Banner Style Picker */}
          {mode === "featured-banner" && target === "featured" ? (
            <div className="space-y-2">
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Banner Style
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {HERO_STYLE_OPTIONS.map((opt) => {
                  const active = heroStylePreset === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setHeroStylePreset(opt.value)}
                      className={`rounded-lg border px-2.5 py-2 text-left transition ${
                        active
                          ? "border-indigo-500/80 bg-indigo-50/70 text-slate-900 dark:border-indigo-400/70 dark:bg-indigo-500/[0.14] dark:text-white"
                          : "border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-300 dark:hover:border-white/15"
                      }`}
                    >
                      <div className="truncate text-[11.5px] font-semibold">
                        {opt.label}
                      </div>
                      <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                        {opt.sublabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Layout Picker (Vector & Backdrop+Cards) */}
          {mode === "hybrid-infographic" || mode === "ai-infographic" ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Layout
                </span>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Auto selects the best structure for your content
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
                          ? "border-indigo-500/80 bg-indigo-50/70 text-slate-900 dark:border-indigo-400/70 dark:bg-indigo-500/[0.14] dark:text-white"
                          : "border-slate-200/80 bg-white text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-300 dark:hover:border-white/15"
                      }`}
                    >
                      <LayIcon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isSelected
                            ? "text-indigo-600 dark:text-indigo-400"
                            : "text-slate-400"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-[11.5px] font-medium">
                          {lay.label}
                        </div>
                        <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                          {lay.sublabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Theme & Brand Accent Bar */}
          {mode !== "editorial-photo" ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 dark:border-white/[0.08] dark:bg-white/[0.02]">
              <div className="flex flex-wrap items-center gap-1.5">
                <Palette
                  className="mr-0.5 h-3.5 w-3.5 text-slate-400"
                  aria-hidden
                />
                <span className="mr-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Theme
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
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                        active
                          ? "border-indigo-500/70 bg-white text-slate-900 shadow-2xs dark:border-indigo-400/70 dark:bg-white/10 dark:text-white"
                          : "border-transparent bg-transparent text-slate-600 hover:bg-white/80 dark:text-slate-400 dark:hover:bg-white/[0.05]"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-slate-400/40"
                        style={{ backgroundColor: t.bgHex }}
                      />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="mr-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Accent
                </span>
                {brandSwatches.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.name}
                    aria-label={`Set brand accent to ${sw.name}`}
                    onClick={() => handleAccentChange(sw.hex)}
                    className={`h-4.5 w-4.5 rounded-full transition ${
                      brandAccent.toLowerCase() === sw.hex.toLowerCase()
                        ? "scale-110 ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-indigo-400 dark:ring-offset-[#0E1117]"
                        : "opacity-85 hover:scale-105 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {/* Prompt Composer */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="writer-visual-prompt"
                className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {mode === "editorial-photo"
                  ? "Scene Description"
                  : "Custom Direction (Optional)"}
              </label>
              {mode === "editorial-photo" ? (
                <button
                  type="button"
                  disabled={directing || loading}
                  onClick={() => void callApi(true)}
                  className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-indigo-600 transition hover:bg-indigo-50 disabled:opacity-40 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
                >
                  <Wand2 className="h-3 w-3" aria-hidden />
                  <span>{directing ? "Writing…" : "Suggest prompt"}</span>
                </button>
              ) : null}
            </div>

            <textarea
              id="writer-visual-prompt"
              rows={2}
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              placeholder={
                mode === "ai-poster"
                  ? "Leave blank to design automatically from this section, or describe the exact infographic you want…"
                  : mode === "hybrid-infographic" || mode === "ai-infographic"
                    ? "Leave blank to pull key points from this section, or specify a focus (e.g. 3-step workflow, comparison)…"
                    : mode === "editorial-photo"
                      ? "Describe the scene, lighting, and subject (e.g. sunlit modern workspace, clean editorial photography)…"
                      : `Optional visual direction for "${sectionHeading || articleTitle}"…`
              }
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-white/[0.05] dark:focus:ring-indigo-400/15"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {mode === "hybrid-infographic"
                  ? "Text and colors remain editable after generation."
                  : mode === "ai-infographic"
                    ? "Generates custom artwork with editable text cards on top."
                    : mode === "editorial-photo"
                      ? "Generates a clean, text-free photograph."
                      : "Leave the prompt blank to auto-design from this section."}
              </span>

              <button
                type="button"
                disabled={loading || directing}
                onClick={() => void callApi(false)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-500 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                    <span>Generating…</span>
                  </>
                ) : (
                  <>
                    {previewRecord ? (
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" aria-hidden />
                    )}
                    <span>{primaryCtaLabel}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-300"
            >
              {error}
            </p>
          ) : null}

          {/* Preview Stage */}
          <div ref={previewStageRef}>
            {loading ? (
              <VisualGenerationShimmerStage
                mode={mode}
                useAiBackdrop={useAiBackdrop}
                surfacePreset={surfacePreset}
                accentHex={brandAccent}
                topicPreview={userPrompt || sectionHeading || articleTitle}
              />
            ) : previewRecord ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Preview
                  </span>
                  {previewRecord.overlay ? (
                    <button
                      type="button"
                      onClick={() => setInlineEditMode((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                        inlineEditMode
                          ? "border-indigo-500/70 bg-indigo-50 text-indigo-700 dark:border-indigo-400/70 dark:bg-indigo-500/15 dark:text-indigo-300"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.05]"
                      }`}
                    >
                      <Edit3 className="h-3 w-3" aria-hidden />
                      <span>
                        {inlineEditMode ? "Done editing" : "Edit headline"}
                      </span>
                    </button>
                  ) : null}
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-slate-950/5 dark:border-white/10 dark:bg-black/20">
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
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-200/80 bg-slate-50/70 px-6 py-3.5 dark:border-white/[0.08] dark:bg-[#0B0E14]">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!previewRecord || loading}
            onClick={() => {
              if (!previewRecord) return;
              onApply(previewRecord);
              onClose();
            }}
            className="inline-flex h-9 items-center rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Apply to Article
          </button>
        </div>
      </div>
    </div>
  );
}
