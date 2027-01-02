"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Image as ImageIcon,
  Layers,
  Loader2,
  MousePointer2,
  Palette,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { buildInfographicScene } from "@/lib/blog-infographic-studio/canvas-renderer";
import { createLayoutSample } from "@/lib/blog-infographic-studio/samples";
import type { PrismLayout } from "@/lib/blog-infographic-studio/layout-registry";
import type { BlogInfographicConfig } from "@/lib/blog-writer/canonical-state";
import {
  DEFAULT_BANNER_CUSTOMIZATION,
  FeaturedBannerPreviewCanvas,
  type FeaturedBannerStyleId,
} from "@/features/writer-workspace/FeaturedBannerCustomizer";

type ShowcaseMode =
  | "ai-photo"
  | "pipeline-flow"
  | "funnel-stages"
  | "comparison"
  | "checklist"
  | "banner";

type SimPhase =
  | "top_read"
  | "scrolling"
  | "hover_click"
  | "modal_type"
  | "modal_shimmer"
  | "modal_ready"
  | "applied";

const MODE_OPTIONS: Array<{ id: ShowcaseMode; label: string; tag: string }> = [
  { id: "ai-photo", label: "AI Generated Photo", tag: "Workers AI · In-Article Photo Studio" },
  { id: "pipeline-flow", label: "Process Flow", tag: "Inline SVG · Step Workflow" },
  { id: "funnel-stages", label: "Funnel Stages", tag: "Inline SVG · Tutorial Funnel" },
  { id: "comparison", label: "Comparison Grid", tag: "Inline SVG · Side-by-Side" },
  { id: "checklist", label: "Best Practices", tag: "Inline SVG · Pitfalls & QA" },
  { id: "banner", label: "1200×630 Banner", tag: "Featured Cover · Discover PNG" },
];

const SIM_PROMPT =
  "Minimalist dark-mode developer workstation with ultrawide code monitor, warm tungsten desk lamp, shallow depth of field, 35mm editorial photography";

const REALISTIC_PHOTO_SRC =
  "https://assets.doitwithai.tools/images/writer-landing/ai-photo-studio-result.jpeg";

const CURSOR_COORDS: Record<SimPhase, { left: string; top: string; clicking?: boolean }> = {
  top_read: { left: "68%", top: "24%" },
  scrolling: { left: "62%", top: "43%" },
  hover_click: { left: "53%", top: "47%", clicking: true },
  modal_type: { left: "61%", top: "34%" },
  modal_shimmer: { left: "70%", top: "58%" },
  modal_ready: { left: "69%", top: "82%", clicking: true },
  applied: { left: "76%", top: "64%" },
};

const PALETTE_PRESETS: Array<{
  id: BlogInfographicConfig["paletteId"];
  name: string;
  hex: string;
}> = [
  { id: "blue-trust", name: "Brand Blue", hex: "#5271FF" },
  { id: "indigo-cyber", name: "Deep Indigo", hex: "#3B5BE8" },
  { id: "emerald-growth", name: "Emerald", hex: "#10B981" },
  { id: "slate-minimal", name: "Slate Pro", hex: "#334155" },
];

function FallbackStudioPhotoSvg() {
  return (
    <svg
      viewBox="0 0 1152 640"
      className="h-full w-full object-cover"
      role="img"
      aria-label="AI generated developer workstation photo"
    >
      <defs>
        <linearGradient id="studioSimBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#090E1A" />
          <stop offset="55%" stopColor="#121C30" />
          <stop offset="100%" stopColor="#080C14" />
        </linearGradient>
        <radialGradient id="studioSimLamp" cx="74%" cy="46%" r="36%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1152" height="640" fill="url(#studioSimBg)" />
      <rect width="1152" height="640" fill="url(#studioSimLamp)" />
      <polygon points="0,505 1152,478 1152,640 0,640" fill="#1C2331" />
      <rect x="256" y="138" width="590" height="296" rx="14" fill="#060911" stroke="#334155" strokeWidth="4" />
      <rect x="272" y="154" width="558" height="264" rx="6" fill="#0B1324" />
    </svg>
  );
}

export function VisualsAndBannerStudioSection() {
  const [mode, setMode] = useState<ShowcaseMode>("ai-photo");
  const [paletteId, setPaletteId] = useState<BlogInfographicConfig["paletteId"]>("blue-trust");
  const [headline, setHeadline] = useState("Setting Up Your AI Meta Description Workflow");
  const [subtitle, setSubtitle] = useState(
    "Structured page context, live SERP pixel limits, and verifiable citations in one pass",
  );
  const [bannerStyle, setBannerStyle] = useState<FeaturedBannerStyleId>("signature-mesh");

  // Full-width unified AI Generated Photo simulation state
  const [simPhase, setSimPhase] = useState<SimPhase>("top_read");
  const [typedChars, setTypedChars] = useState(0);
  const [genProgress, setGenProgress] = useState(0);
  const [simCycle, setSimCycle] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (mode !== "ai-photo") return;
    let cancelled = false;
    const timers: number[] = [];

    const run = () => {
      if (cancelled) return;
      setSimPhase("top_read");
      setTypedChars(0);
      setGenProgress(0);

      // 1. Pause briefly at the top of the article (0.9s), then begin smooth camera scroll down
      timers.push(
        window.setTimeout(() => {
          if (cancelled) return;
          setSimPhase("scrolling");

          // 2. Scroll finishes with Section 2 image centered (1.9s later), hover image & reveal "Replace with AI"
          timers.push(
            window.setTimeout(() => {
              if (cancelled) return;
              setSimPhase("hover_click");

              // 3. Click "Replace with AI" -> open AI Photo Studio modal & type prompt (1.45s later)
              timers.push(
                window.setTimeout(() => {
                  if (cancelled) return;
                  setSimPhase("modal_type");
                  const charMs = 19;
                  for (let i = 1; i <= SIM_PROMPT.length; i++) {
                    timers.push(
                      window.setTimeout(() => {
                        if (!cancelled) setTypedChars(i);
                      }, i * charMs),
                    );
                  }

                  // 4. Start animated AI generation & live progress sequence (0% -> 100% over 2.4s)
                  const afterType = SIM_PROMPT.length * charMs + 380;
                  timers.push(
                    window.setTimeout(() => {
                      if (cancelled) return;
                      setSimPhase("modal_shimmer");
                      setGenProgress(6);

                      const progressSteps = [18, 34, 52, 68, 84, 96, 100];
                      progressSteps.forEach((pct, idx) => {
                        timers.push(
                          window.setTimeout(() => {
                            if (!cancelled) setGenProgress(pct);
                          }, (idx + 1) * 320),
                        );
                      });

                      // 5. Reveal generated photo in modal & highlight "Apply to Article"
                      timers.push(
                        window.setTimeout(() => {
                          if (cancelled) return;
                          setSimPhase("modal_ready");

                          // 6. Click "Apply to Article" -> close modal & display centered replaced photo in article
                          timers.push(
                            window.setTimeout(() => {
                              if (cancelled) return;
                              setSimPhase("applied");

                              // 7. Hold replaced centered article view for 4.4s, then loop cleanly
                              timers.push(
                                window.setTimeout(() => {
                                  if (!cancelled) setSimCycle((c) => c + 1);
                                }, 4400),
                              );
                            }, 1550),
                          );
                        }, 2450),
                      );
                    }, afterType),
                  );
                }, 1450),
              );
            }, 1900),
          );
        }, 900),
      );
    };

    run();
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [mode, simCycle]);

  const activePalette =
    PALETTE_PRESETS.find((p) => p.id === paletteId) ?? PALETTE_PRESETS[0];
  const activeModeMeta =
    MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[0];

  const infographicSvg = useMemo(() => {
    if (mode === "banner" || mode === "ai-photo") return null;
    try {
      const sample = createLayoutSample(mode as PrismLayout);
      sample.paletteId = paletteId;
      sample.headline = headline.trim() || sample.headline;
      sample.subheadline = subtitle.trim() || sample.subheadline;
      sample.footerSourceLabel = "Do It With AI Tools · Infographic Studio";
      const scene = buildInfographicScene(sample);
      return scene.svg;
    } catch {
      return null;
    }
  }, [mode, paletteId, headline, subtitle]);

  const bannerConfig = useMemo(() => {
    const cfg = DEFAULT_BANNER_CUSTOMIZATION(
      headline.trim() || "Master AI-Powered Meta Descriptions: A Step-by-Step Tutorial",
      activePalette.hex,
      {
        eyebrow: "TUTORIAL",
        subtitle:
          subtitle.trim() ||
          "Learn how to set up, generate, and fine-tune click-worthy search snippets with live pixel validation.",
        footerText: "Do It With AI Tools · Complete Guide",
      },
    );
    return {
      ...cfg,
      styleId: bannerStyle,
      alignment: bannerStyle === "signature-mesh" ? ("center" as const) : ("left" as const),
    };
  }, [headline, subtitle, activePalette.hex, bannerStyle]);

  const modalOpen =
    simPhase === "modal_type" ||
    simPhase === "modal_shimmer" ||
    simPhase === "modal_ready";

  const isScrolledDown = simPhase !== "top_read";
  const cursor = CURSOR_COORDS[simPhase];

  const genStageLabel =
    genProgress < 35
      ? "Encoding visual prompt & composition…"
      : genProgress < 75
        ? "Diffusing 1152×640 widescreen frame…"
        : "Refining 35mm lighting & depth of field…";

  const photoImg = !imgFailed ? (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={REALISTIC_PHOTO_SRC}
      alt="AI generated minimalist developer workstation photo"
      onError={() => setImgFailed(true)}
      className="h-full w-full object-cover"
    />
  ) : (
    <FallbackStudioPhotoSvg />
  );

  return (
    <section
      aria-labelledby="visuals-studio-heading"
      className="rounded-[26px] border border-slate-300/85 bg-white p-6 shadow-[0_20px_54px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] sm:p-8 lg:p-10 dark:border-white/[0.09] dark:bg-[#0F172A] dark:shadow-[0_26px_68px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      <style>{`
        @keyframes aiPhotoShimmerSweep {
          0% { transform: translateX(-120%) skewX(-16deg); }
          100% { transform: translateX(220%) skewX(-16deg); }
        }
        @keyframes aiPhotoScanLine {
          0% { top: 0%; opacity: 0.25; }
          50% { top: 96%; opacity: 0.85; }
          100% { top: 0%; opacity: 0.25; }
        }
        @keyframes aiPhotoReveal {
          0% { opacity: 0; transform: scale(1.04); filter: blur(6px); }
          100% { opacity: 1; transform: scale(1); filter: blur(0px); }
        }
        .aiphoto-shimmer-sweep {
          animation: aiPhotoShimmerSweep 1.65s ease-in-out infinite;
        }
        .aiphoto-scan-line {
          animation: aiPhotoScanLine 2.1s ease-in-out infinite;
        }
        .aiphoto-reveal {
          animation: aiPhotoReveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .aiphoto-shimmer-sweep,
          .aiphoto-scan-line,
          .aiphoto-reveal {
            animation: none !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-3xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#4361EE] dark:text-[#93B4FF]">
          AI Visual, Photo &amp; Infographic Studio
        </p>
        <h2
          id="visuals-studio-heading"
          className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
        >
          AI generated photography, editable vector infographics &amp; 1200×630 covers
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Hover any image inside your blog draft to replace it with bespoke AI
          photography via Cloudflare Workers AI (Leonardo Lucid Origin)—or
          switch tabs to customize live SVG infographics and 1200×630 covers.
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-1.5">
          {MODE_OPTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                mode === item.id
                  ? "bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* MODE 1: UNIFIED FULL-WIDTH ANIMATED ARTICLE + AI PHOTO STUDIO POP-UP */}
      {mode === "ai-photo" ? (
        <div className="relative mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-lg dark:border-slate-800 dark:bg-[#0A101D]">
          {/* Unified Editor Top Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 text-xs dark:border-slate-800 dark:bg-[#0D1424] sm:px-6">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                Content Studio Editor · How to Build a Modern Developer SEO Workflow
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300 sm:inline-flex">
                {simPhase === "applied"
                  ? "Applied to Article · Alt Score 100/100"
                  : simPhase === "modal_shimmer"
                    ? `Generating Photo · ${genProgress}%`
                    : modalOpen
                      ? "AI Photo Studio Open"
                      : simPhase === "scrolling"
                        ? "Scrolling to Section 2…"
                        : "Live Interactive Simulation"}
              </span>
              <button
                type="button"
                onClick={() => setSimCycle((c) => c + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RotateCcw className="h-3 w-3" />
                Replay
              </button>
            </div>
          </div>

          {/* Full-Width Scrolling Article Viewport */}
          <div className="relative h-[530px] overflow-hidden bg-white dark:bg-[#0B1120] sm:h-[570px]">
            {/* Continuous Animated Cursor — Always Visible From Start to Finish */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-30 transition-all duration-700 ease-in-out"
              style={{ left: cursor.left, top: cursor.top }}
            >
              <div className="relative">
                {cursor.clicking && (
                  <span className="absolute -top-2 -left-2 h-6 w-6 animate-ping rounded-full bg-[#5271FF]/55" />
                )}
                <MousePointer2
                  className={`h-6 w-6 fill-white text-slate-950 drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)] transition-transform duration-200 ${
                    cursor.clicking ? "scale-90" : "scale-100"
                  }`}
                />
              </div>
            </div>

            {/* Subtle Animated Right-Edge Scrollbar Track */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 right-2 bottom-3 z-10 w-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800/80"
            >
              <div
                className="w-full rounded-full bg-[#5271FF]/70 transition-all duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  height: "36%",
                  transform: isScrolledDown ? "translateY(118%)" : "translateY(0%)",
                }}
              />
            </div>

            <div
              className="mx-auto max-w-3xl px-5 py-6 transition-transform duration-[1800ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-10"
              style={{
                transform: isScrolledDown ? "translateY(-248px)" : "translateY(0px)",
              }}
            >
              {/* Article Top Header + Section 1 (Visible at start before scrolling down) */}
              <div className="border-b border-slate-100 pb-5 dark:border-slate-800/80">
                <span className="font-mono text-[11.5px] font-semibold uppercase tracking-wider text-[#5271FF] dark:text-[#93B4FF]">
                  Published Draft · 2,140 words · E-E-A-T 10/10
                </span>
                <h3 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white sm:text-xl">
                  1. Why First-Hand Visual Proof Beats Generic Stock Photos
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  Modern readers spot repetitive stock photography in milliseconds.
                  Pairing each core H2 section with realistic, context-matched editorial
                  visuals lifts scroll depth, strengthens topical trust, and keeps your
                  brand voice consistent across every channel.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      SERP Signal:
                    </span>{" "}
                    16:9 widescreen photos qualify for Google Discover cards.
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Zero Tool-Switching:
                    </span>{" "}
                    Generate and swap visuals without leaving your draft.
                  </div>
                </div>
              </div>

              {/* Section 2: Scrolls cleanly into dead-center with text visible BOTH above and below the image */}
              <div className="mt-6">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
                  2. Setting Up a Distraction-Free Editorial Workstation
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  Pair structured SERP research and live NLP coverage with bespoke
                  widescreen photography generated directly inside your blog section.
                </p>

                {/* Centered, Fully Unclipped 16:9 Image Slot */}
                <div
                  className={`relative mx-auto mt-4 aspect-[16/9] w-full max-w-[540px] overflow-hidden rounded-xl border-2 transition-all duration-500 ${
                    simPhase === "hover_click"
                      ? "border-[#5271FF] ring-4 ring-[#5271FF]/20"
                      : simPhase === "applied"
                        ? "border-emerald-500/60 shadow-lg"
                        : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  {simPhase === "applied" ? (
                    <div className="aiphoto-reveal h-full w-full">
                      {photoImg}
                      <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-1 text-[11px] font-bold text-emerald-300 backdrop-blur-xs">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Applied to Article · 1152×640</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 text-slate-400 dark:bg-[#10182B] dark:text-slate-500">
                      <ImageIcon className="h-10 w-10 opacity-50" />
                      <p className="mt-2 text-xs font-semibold">
                        Section 2 Draft Image Placeholder
                      </p>
                      <p className="text-[11px] opacity-75">
                        Hover to replace with AI Generated Photo
                      </p>
                    </div>
                  )}

                  {/* Hover Action Overlay */}
                  {simPhase === "hover_click" && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35 backdrop-blur-[1px] transition">
                      <span className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-xl shadow-[#5271FF]/40 ring-2 ring-white/30">
                        <Sparkles className="h-3.5 w-3.5" />
                        Replace with AI
                      </span>
                    </div>
                  )}
                </div>

                {/* Below-Image Editorial Copy + Section 3 Continuation (Zero Empty Bottom Space) */}
                <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  Once applied, Studio automatically writes descriptive WCAG alt text,
                  optimizes compression, and preserves clean 16:9 framing for Google
                  Discover and WordPress exports.
                </p>

                <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                    3. Publishing Clean Semantic HTML &amp; JSON-LD Schema
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                    Run a final E-E-A-T and internal sitemap link check before exporting
                    production-ready HTML, Markdown, or WordPress blocks—complete with
                    author attribution and verified external citations.
                  </p>
                </div>
              </div>
            </div>

            {/* POP-UP MODAL: AI Visual & Photo Studio (Opens on "Replace with AI" click) */}
            {modalOpen && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/68 p-4 backdrop-blur-xs">
                <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0D1424] text-white shadow-2xl">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-[#93B4FF]" />
                        <span className="text-sm font-bold">
                          AI Visual &amp; Photo Studio
                        </span>
                        <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11.5px] font-bold uppercase tracking-wider text-emerald-300">
                          Workers AI
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Engine: Leonardo Lucid Origin (1152×640 Widescreen)
                      </p>
                    </div>
                    <span className="grid h-7 w-7 place-items-center rounded-lg border border-slate-700 text-slate-400">
                      <X className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {/* Modal Body: Prompt Box + Animated Generation Canvas */}
                  <div className="space-y-3.5 p-5">
                    <div className="rounded-xl border border-[#5271FF]/45 bg-[#080D1A] p-3">
                      <div className="flex items-center justify-between text-[11.5px] font-semibold text-slate-400">
                        <span>AI Photo Prompt</span>
                        <span className="font-mono text-[#93B4FF]">
                          {simPhase === "modal_type"
                            ? "Typing prompt…"
                            : simPhase === "modal_shimmer"
                              ? `Generating ${genProgress}%`
                              : "Ready ✓"}
                        </span>
                      </div>
                      <p className="mt-1.5 min-h-[34px] font-mono text-[11.5px] leading-relaxed text-slate-100">
                        {SIM_PROMPT.slice(
                          0,
                          simPhase === "modal_type" ? typedChars : SIM_PROMPT.length,
                        )}
                        {simPhase === "modal_type" && (
                          <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#5271FF] align-middle" />
                        )}
                      </p>
                    </div>

                    {/* Modal Image Preview Box with Cinematic Loading Motion */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-800 bg-[#080D1A]">
                      {simPhase === "modal_ready" ? (
                        <div className="aiphoto-reveal h-full w-full">{photoImg}</div>
                      ) : simPhase === "modal_shimmer" ? (
                        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0A1020] via-[#132042] to-[#090F1E] px-6">
                          {/* Sweeping Diagonal Shimmer Wave */}
                          <div
                            aria-hidden="true"
                            className="aiphoto-shimmer-sweep pointer-events-none absolute -inset-y-6 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#7C9AFF]/25 to-transparent"
                          />
                          {/* Animated Horizontal Scanline */}
                          <div
                            aria-hidden="true"
                            className="aiphoto-scan-line pointer-events-none absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#7C9AFF]/80 to-transparent shadow-[0_0_12px_rgba(124,154,255,0.8)]"
                          />

                          {/* Center Spinning Loader + Live Progress Meter */}
                          <div className="relative z-10 flex flex-col items-center text-center">
                            <div className="relative grid h-12 w-12 place-items-center rounded-full border border-[#5271FF]/40 bg-[#5271FF]/15 shadow-[0_0_24px_rgba(82,113,255,0.35)]">
                              <Loader2 className="h-6 w-6 animate-spin text-[#93B4FF]" />
                            </div>
                            <p className="mt-3 text-xs font-semibold text-white">
                              {genStageLabel}
                            </p>
                            <div className="mt-2.5 flex w-56 items-center gap-2.5">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-[#5271FF] via-sky-400 to-emerald-400 transition-all duration-300 ease-out"
                                  style={{ width: `${genProgress}%` }}
                                />
                              </div>
                              <span className="w-8 text-right font-mono text-[11.5px] font-bold text-[#93B4FF]">
                                {genProgress}%
                              </span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                          Enter prompt to generate custom widescreen photo…
                        </div>
                      )}
                    </div>

                    {/* Modal Footer Actions */}
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <span className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300">
                        Cancel
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                          simPhase === "modal_ready"
                            ? "bg-[#5271FF] text-white shadow-lg shadow-[#5271FF]/40 ring-2 ring-white/30"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        Apply to Article
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ALL OTHER TABS (Process Flow, Funnel Stages, Comparison Grid, Best Practices, 1200x630 Banner) — UNTOUCHED 2-COLUMN STUDIO */
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.38fr)] lg:items-start">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B101D] sm:p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <Palette className="h-3.5 w-3.5 text-[#5271FF]" />
                Live Brand &amp; Copy Controls
              </span>
              <span className="rounded-md bg-[#5271FF]/12 px-2 py-0.5 text-[11.5px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
                SVG + PNG
              </span>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Brand Palette
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {PALETTE_PRESETS.map((preset) => {
                  const active = preset.id === paletteId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setPaletteId(preset.id)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? "border-[#5271FF] bg-[#5271FF]/10 text-[#4A6CF7] dark:text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/10"
                          style={{ backgroundColor: preset.hex }}
                        />
                        {preset.name}
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-[#5271FF]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="visual-studio-headline"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Live Graphic Headline
              </label>
              <input
                id="visual-studio-headline"
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="visual-studio-subtitle"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Subheadline / Context
              </label>
              <textarea
                id="visual-studio-subtitle"
                rows={2}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="mt-1.5 w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              />
            </div>

            {mode === "banner" && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Banner Layout Style
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      ["signature-mesh", "Centered Hero"],
                      ["split-showcase", "Split Editorial"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setBannerStyle(id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        bannerStyle === id
                          ? "border-[#5271FF] bg-[#5271FF] text-white"
                          : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
              <p className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#5271FF]" />
                25+ Infographic Studio Layouts Included
              </p>
              <p className="leading-relaxed">
                Auto-generates WCAG alt text, crisp vector SVG, and 1200×630 Google Discover PNGs ready for any CMS.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100/80 p-4 dark:border-slate-800 dark:bg-[#080D1A] sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200">
                <Layers className="h-3.5 w-3.5 text-[#5271FF]" />
                {activeModeMeta.tag}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-bold text-emerald-700 dark:text-emerald-300">
                <Sparkles className="h-3 w-3" />
                Alt Score 100/100
              </span>
            </div>

            {mode === "banner" ? (
              <div className="overflow-hidden rounded-xl border border-slate-200 shadow-lg dark:border-slate-800">
                <FeaturedBannerPreviewCanvas
                  config={bannerConfig}
                  brandName="Do It With AI Tools"
                  altText={`Featured banner: ${headline}`}
                />
              </div>
            ) : infographicSvg ? (
              <div
                className="flex max-h-[540px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-800 dark:bg-[#0E1628] [&_svg]:h-auto [&_svg]:max-h-[510px] [&_svg]:w-full"
                dangerouslySetInnerHTML={{ __html: infographicSvg }}
              />
            ) : (
              <div className="flex h-72 items-center justify-center rounded-xl border border-slate-200 bg-white text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                Loading infographic studio canvas...
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
