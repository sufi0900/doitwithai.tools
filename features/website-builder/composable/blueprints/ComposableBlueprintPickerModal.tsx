"use client";

import React, { useState, useMemo } from "react";
import {
  Layers,
  Check,
  Sparkles,
  ArrowRight,
  FileText,
  Sun,
  Moon,
  LayoutGrid,
  X
} from "lucide-react";
import {
  PRO_INDUSTRY_BLUEPRINTS_V4,
  type MultiPageIndustryBlueprint,
  type IndustryBlueprintCategory
} from "./pro-industry-blueprints-v4";

export interface ComposableBlueprintPickerModalProps {
  isOpen: boolean;
  activeBlueprintId?: string;
  onClose: () => void;
  onSelectBlueprint: (blueprint: MultiPageIndustryBlueprint) => void;
}

const CATEGORY_LABELS: Array<{ id: "all" | IndustryBlueprintCategory; label: string }> = [
  { id: "all", label: "All Blueprints (5)" },
  { id: "b2b-saas", label: "B2B SaaS" },
  { id: "creative-agency", label: "Creative Agency" },
  { id: "ai-tool-hub", label: "AI Tool Hub" },
  { id: "consultant-portfolio", label: "Advisory & Consulting" },
  { id: "product-launch", label: "Product Launch" }
];

export function ComposableBlueprintPickerModal({
  isOpen,
  activeBlueprintId,
  onClose,
  onSelectBlueprint
}: ComposableBlueprintPickerModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | IndustryBlueprintCategory>("all");
  const [previewId, setPreviewId] = useState<string>(
    activeBlueprintId || PRO_INDUSTRY_BLUEPRINTS_V4[0]?.id || "b2b-saas-enterprise-v4"
  );

  const filteredBlueprints = useMemo(() => {
    if (selectedCategory === "all") return PRO_INDUSTRY_BLUEPRINTS_V4;
    return PRO_INDUSTRY_BLUEPRINTS_V4.filter((bp) => bp.category === selectedCategory);
  }, [selectedCategory]);

  const activePreview = useMemo(() => {
    return (
      filteredBlueprints.find((bp) => bp.id === previewId) ||
      filteredBlueprints[0] ||
      PRO_INDUSTRY_BLUEPRINTS_V4[0]
    );
  }, [filteredBlueprints, previewId]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="blueprint-picker-title"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <LayoutGrid className="h-5 w-5" />
            </span>
            <div>
              <h2 id="blueprint-picker-title" className="text-lg font-semibold text-white">
                Multi-Page Industry Website Blueprints
              </h2>
              <p className="text-xs text-slate-400">
                Load a complete 3-to-4 page architecture pre-wired with WCAG AA Light/Dark surface cadence
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-800 bg-slate-800/60 p-2 text-slate-400 transition hover:border-slate-700 hover:text-white"
            aria-label="Close blueprint picker"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/80 bg-slate-950/40 px-6 py-3">
          {CATEGORY_LABELS.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Main Split Body */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Left Blueprint Selector List */}
          <div className="border-b border-slate-800 p-5 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="space-y-3">
              {filteredBlueprints.map((bp) => {
                const isSelected = activePreview?.id === bp.id;
                const totalBlocks = bp.pages.reduce((acc, p) => acc + p.blocks.length, 0);
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => setPreviewId(bp.id)}
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? "border-emerald-500/70 bg-emerald-500/10"
                        : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{bp.name}</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                        {bp.defaultMode === "dark" ? (
                          <Moon className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Sun className="h-3 w-3 text-amber-400" />
                        )}
                        {bp.pages.length} Pages · {totalBlocks} Blocks
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{bp.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Detailed Architecture Inspector */}
          {activePreview && (
            <div className="flex flex-col justify-between p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Preset: {activePreview.recommendedPresetId} ({activePreview.defaultMode.toUpperCase()} default)
                    </span>
                    <h3 className="mt-2 text-xl font-bold text-white">{activePreview.name}</h3>
                  </div>
                </div>

                <p className="mt-2 text-sm text-slate-300">{activePreview.tagline}</p>

                <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 sm:grid-cols-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Target Audience
                    </span>
                    <p className="mt-1 text-xs text-slate-200">{activePreview.targetAudience}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Primary Conversion Path
                    </span>
                    <p className="mt-1 text-xs text-slate-200">{activePreview.conversionGoal}</p>
                  </div>
                </div>

                {/* Highlights */}
                <ul className="mt-4 space-y-1.5">
                  {activePreview.keyHighlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Multi-Page Breakdown */}
                <div className="mt-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Included Pages & Block Stack ({activePreview.pages.length} Pages)
                  </h4>
                  <div className="mt-2.5 space-y-2.5">
                    {activePreview.pages.map((page) => (
                      <div
                        key={page.id}
                        className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-emerald-400" />
                            <span className="text-xs font-semibold text-white">{page.title}</span>
                            <code className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] text-emerald-300">
                              {page.slug}
                            </code>
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {page.blocks.length} sections
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Cadence: {page.surfaceCadenceSummary}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {page.blocks.map((b) => (
                            <span
                              key={b.id}
                              className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                            >
                              {b.type}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer Action Bar */}
              <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectBlueprint(activePreview);
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-400"
                >
                  <Layers className="h-4 w-4" />
                  Load {activePreview.pages.length}-Page Blueprint
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
