"use client";

import React, { useState } from "react";
import {
  Wand2,
  RotateCcw,
  Check,
  Sparkles,
  ShieldAlert,
  History,
  X
} from "lucide-react";
import type { SurfaceVariantV4 } from "../theme/theme-surface-contrast-v4";

export type BrandVoicePresetIdV4 =
  | "technical-deterministic"
  | "editorial-authority"
  | "direct-conversion"
  | "concise-executive"
  | "developer-first";

export interface BrandVoicePresetSpecV4 {
  id: BrandVoicePresetIdV4;
  label: string;
  description: string;
  eyebrowPrefix: string;
  ctaVerb: string;
  recommendedSurface: SurfaceVariantV4;
}

export const BRAND_VOICE_PRESETS_V4: BrandVoicePresetSpecV4[] = [
  {
    id: "technical-deterministic",
    label: "Technical & Deterministic",
    description: "Concrete system mechanisms, schema guarantees, and zero fluff.",
    eyebrowPrefix: "SYSTEM ARCHITECTURE",
    ctaVerb: "Inspect Architecture",
    recommendedSurface: "midnight-dark"
  },
  {
    id: "editorial-authority",
    label: "Editorial Studio Authority",
    description: "Composed, senior-practitioner perspective for agencies and advisors.",
    eyebrowPrefix: "PRACTICE PERSPECTIVE",
    ctaVerb: "Explore Case Breakdown",
    recommendedSurface: "warm-paper"
  },
  {
    id: "direct-conversion",
    label: "Direct Outcome & PLG",
    description: "Action-oriented value proposition focused on immediate self-serve trial.",
    eyebrowPrefix: "WORKFLOW VELOCITY",
    ctaVerb: "Launch Free Workspace",
    recommendedSurface: "crisp-light"
  },
  {
    id: "concise-executive",
    label: "Concise Executive Brief",
    description: "Compressed sentences focused on governance, ROI, and operational clarity.",
    eyebrowPrefix: "EXECUTIVE OVERVIEW",
    ctaVerb: "Calculate Team ROI",
    recommendedSurface: "brand-tint"
  },
  {
    id: "developer-first",
    label: "Developer & SDK First",
    description: "Typed contracts, edge latency, and CLI/API ergonomics.",
    eyebrowPrefix: "DEVELOPER PRIMITIVES",
    ctaVerb: "Read SDK Quickstart",
    recommendedSurface: "slate-dark"
  }
];

export const FORBIDDEN_BUZZWORDS_V4 = [
  "synergistic",
  "synergy",
  "paradigm",
  "holistic",
  "game-changer",
  "game changer",
  "revolutionary",
  "unrivaled",
  "undisputed gold standard",
  "100% guaranteed"
];

/**
 * Deterministically strips empty marketing superlatives and forbidden corporate buzzwords.
 */
export function stripForbiddenBuzzwordsV4(
  text: string,
  customExcludedTerms: string[] = []
): { cleaned: string; removedTerms: string[] } {
  let output = text || "";
  const removedTerms: string[] = [];
  const allExcluded = [...FORBIDDEN_BUZZWORDS_V4, ...customExcludedTerms]
    .map((t) => t.trim())
    .filter(Boolean);

  for (const term of allExcluded) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "gi");
    if (regex.test(output)) {
      removedTerms.push(term);
      output = output.replace(regex, "").replace(/\s{2,}/g, " ").trim();
    }
  }

  return { cleaned: output, removedTerms };
}

export interface SectionRefinementSnapshotV4 {
  revisionId: string;
  createdAt: string;
  voicePresetId: BrandVoicePresetIdV4;
  promptNote: string;
  props: Record<string, unknown>;
}

/**
 * Zero-token deterministic section restyler that adapts a block's copy and surface token
 * to the selected Brand Voice DNA preset while preserving core topic nouns.
 */
export function refineSectionCopyDeterministicV4(
  currentProps: Record<string, unknown>,
  voicePresetId: BrandVoicePresetIdV4,
  userDirective: string = "",
  customExcludedTerms: string[] = []
): {
  updatedProps: Record<string, unknown>;
  removedBuzzwords: string[];
} {
  const preset =
    BRAND_VOICE_PRESETS_V4.find((p) => p.id === voicePresetId) ||
    BRAND_VOICE_PRESETS_V4[0];

  const rawHeading =
    typeof currentProps.heading === "string" && currentProps.heading.trim()
      ? currentProps.heading.trim()
      : "Structured workflows built for modern teams";
  const rawSubheading =
    typeof currentProps.subheading === "string" && currentProps.subheading.trim()
      ? currentProps.subheading.trim()
      : "Configure validated components, verify WCAG contrast, and ship without developer bottlenecks.";

  const cleanedHeadingRes = stripForbiddenBuzzwordsV4(
    userDirective.trim() ? `${rawHeading} — ${userDirective.trim()}` : rawHeading,
    customExcludedTerms
  );
  const cleanedSubRes = stripForbiddenBuzzwordsV4(
    rawSubheading,
    customExcludedTerms
  );

  const removedBuzzwords = Array.from(
    new Set([...cleanedHeadingRes.removedTerms, ...cleanedSubRes.removedTerms])
  );

  let tailoredHeading = cleanedHeadingRes.cleaned;
  if (
    voicePresetId === "concise-executive" &&
    tailoredHeading.length > 78
  ) {
    tailoredHeading = `${tailoredHeading.slice(0, 75).trim()}.`;
  }

  const updatedProps: Record<string, unknown> = {
    ...currentProps,
    eyebrow: preset.eyebrowPrefix,
    heading: tailoredHeading,
    subheading: cleanedSubRes.cleaned,
    primaryCtaLabel:
      typeof currentProps.primaryCtaLabel === "string"
        ? preset.ctaVerb
        : currentProps.primaryCtaLabel,
    surface: preset.recommendedSurface
  };

  return {
    updatedProps,
    removedBuzzwords
  };
}

export interface AiSectionRefinerDrawerProps {
  isOpen: boolean;
  blockId: string;
  blockType: string;
  currentProps: Record<string, unknown>;
  onClose: () => void;
  onApplyProps: (blockId: string, nextProps: Record<string, unknown>) => void;
}

export function AiSectionRefinerDrawer({
  isOpen,
  blockId,
  blockType,
  currentProps,
  onClose,
  onApplyProps
}: AiSectionRefinerDrawerProps) {
  const [selectedVoice, setSelectedVoice] = useState<BrandVoicePresetIdV4>(
    "technical-deterministic"
  );
  const [userDirective, setUserDirective] = useState("");
  const [excludedTermsInput, setExcludedTermsInput] = useState(
    "synergy, game-changer, revolutionary"
  );
  const [revisions, setRevisions] = useState<SectionRefinementSnapshotV4[]>([]);
  const [lastRemovedTerms, setLastRemovedTerms] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleRefineNow = () => {
    const snapshot: SectionRefinementSnapshotV4 = {
      revisionId: `rev-${Date.now().toString(36)}`,
      createdAt: new Date().toLocaleTimeString(),
      voicePresetId: selectedVoice,
      promptNote: userDirective.trim() || `Restyled to ${selectedVoice}`,
      props: { ...currentProps }
    };
    setRevisions((prev) => [snapshot, ...prev.slice(0, 9)]);

    const customExcluded = excludedTermsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const { updatedProps, removedBuzzwords } = refineSectionCopyDeterministicV4(
      currentProps,
      selectedVoice,
      userDirective,
      customExcluded
    );

    setLastRemovedTerms(removedBuzzwords);
    onApplyProps(blockId, updatedProps);
  };

  const handleRollback = (snapshot: SectionRefinementSnapshotV4) => {
    onApplyProps(blockId, snapshot.props);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-section-refiner-title"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Wand2 className="h-4 w-4" />
            </span>
            <div>
              <h2 id="ai-section-refiner-title" className="text-sm font-semibold text-white">
                Section Copy & Surface Refiner
              </h2>
              <p className="text-[11px] text-slate-400">
                Target: <code className="text-emerald-300">{blockType}</code> · 1-click revision rollback
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white"
            aria-label="Close section refiner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* 1. Brand Voice DNA Selector */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              1. Brand Voice DNA & Surface Pairing
            </label>
            <div className="mt-2.5 space-y-2">
              {BRAND_VOICE_PRESETS_V4.map((preset) => {
                const active = preset.id === selectedVoice;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedVoice(preset.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-emerald-500 bg-emerald-500/10"
                        : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        {preset.label}
                      </span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                        {preset.recommendedSurface}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Section-Specific Refinement Directive */}
          <div>
            <label
              htmlFor="section-directive-input"
              className="text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              2. Focus Directive (Optional)
            </label>
            <input
              id="section-directive-input"
              type="text"
              value={userDirective}
              onChange={(e) => setUserDirective(e.target.value)}
              placeholder="e.g. Emphasize zero-latency edge execution"
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* 3. Excluded Buzzwords Guardrail */}
          <div>
            <div className="flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-emerald-400" />
              <label
                htmlFor="excluded-terms-input"
                className="text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                3. Excluded Corporate Buzzwords
              </label>
            </div>
            <input
              id="excluded-terms-input"
              type="text"
              value={excludedTermsInput}
              onChange={(e) => setExcludedTermsInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
            />
            {lastRemovedTerms.length > 0 && (
              <p className="mt-1.5 text-[11px] text-emerald-400">
                Stripped forbidden terms: {lastRemovedTerms.join(", ")}
              </p>
            )}
          </div>

          {/* Action CTA */}
          <button
            type="button"
            onClick={handleRefineNow}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-md transition hover:bg-emerald-400"
          >
            <Sparkles className="h-4 w-4" />
            Restyle Section & Save Revision Snapshot
          </button>

          {/* 4. Stacked Revision History & 1-Click Rollback */}
          <div className="border-t border-slate-800 pt-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <History className="h-3.5 w-3.5 text-emerald-400" />
              <span>Section Revision Stack ({revisions.length})</span>
            </div>
            {revisions.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                Every refinement automatically saves a snapshot here so you can roll back in one click.
              </p>
            ) : (
              <div className="mt-2.5 space-y-2">
                {revisions.map((rev) => (
                  <div
                    key={rev.revisionId}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">
                        {rev.promptNote}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Snapshot at {rev.createdAt} · Heading:{" "}
                        {String(rev.props.heading || "").slice(0, 32)}…
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRollback(rev)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:border-emerald-500"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
