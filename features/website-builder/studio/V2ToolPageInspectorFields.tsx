"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  INSPECTOR_INPUT_CLASS,
  INSPECTOR_TEXTAREA_CLASS,
  InspectorFieldGroup,
} from "./WebsiteStudioInspectorShell";

export interface V2ToolFaqItem {
  question: string;
  answer: string;
}

/**
 * Strictly V2 Ahrefs-style ToolLandingHero fields.
 * Retires V1 AI-slop fields (Hero Eyebrow / Kicker, Feature Badges,
 * Right Hero Card Heading/Highlights, and Theme & Gradient pickers).
 */
export interface V2ToolPageConfig {
  h1Title: string;
  subtitle: string;
  slug: string;
  seoMetaTitle: string;
  seoMetaDescription: string;
  primaryCtaLabel: string;
  defaultInputPlaceholder: string;
  samplePresets: string[];
  privacyNote: string;
  faqs: V2ToolFaqItem[];
}

export interface V2ToolPageInspectorFieldsProps {
  value: V2ToolPageConfig;
  onChange: (next: V2ToolPageConfig) => void;
}

type ToolInspectorTab = "copy_seo" | "inputs" | "faqs";

export function V2ToolPageInspectorFields({
  value,
  onChange,
}: V2ToolPageInspectorFieldsProps) {
  const [activeTab, setActiveTab] = useState<ToolInspectorTab>("copy_seo");

  const update = <K extends keyof V2ToolPageConfig>(
    key: K,
    nextVal: V2ToolPageConfig[K]
  ) => {
    onChange({ ...value, [key]: nextVal });
  };

  const updateSample = (idx: number, text: string) => {
    const next = [...value.samplePresets];
    next[idx] = text;
    update("samplePresets", next);
  };

  const addSample = () => {
    if (value.samplePresets.length >= 3) return;
    update("samplePresets", [...value.samplePresets, ""]);
  };

  const removeSample = (idx: number) => {
    update(
      "samplePresets",
      value.samplePresets.filter((_, i) => i !== idx)
    );
  };

  const updateFaq = (idx: number, patch: Partial<V2ToolFaqItem>) => {
    const next = value.faqs.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    update("faqs", next);
  };

  const addFaq = () => {
    update("faqs", [...value.faqs, { question: "", answer: "" }]);
  };

  const removeFaq = (idx: number) => {
    update(
      "faqs",
      value.faqs.filter((_, i) => i !== idx)
    );
  };

  return (
    <div className="space-y-5">
      {/* Clean 3-tab segmented switcher */}
      <div
        role="tablist"
        aria-label="Tool landing page settings"
        className="grid grid-cols-3 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-white/10 dark:bg-[#0F1116]"
      >
        {(
          [
            { id: "copy_seo", label: "Copy & SEO" },
            { id: "inputs", label: "Widget" },
            { id: "faqs", label: `FAQs (${value.faqs.length})` },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                active
                  ? "bg-white text-slate-900 shadow-xs dark:bg-[#1E232E] dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Copy & SEO (V2 ToolLandingHero single-string H1 + SERP metadata) */}
      {activeTab === "copy_seo" ? (
        <div className="space-y-4">
          <InspectorFieldGroup
            label="Landing Page H1 Title"
            hint="Rendered as a single plain string in the matte charcoal hero."
          >
            <input
              type="text"
              value={value.h1Title}
              onChange={(e) => update("h1Title", e.target.value)}
              placeholder="AI Meta Title & Description Generator"
              className={INSPECTOR_INPUT_CLASS}
            />
          </InspectorFieldGroup>

          <InspectorFieldGroup
            label="Hero Subtitle"
            hint="Keep concise (1–2 lines) so the interactive widget overlaps above the fold."
          >
            <textarea
              rows={2}
              value={value.subtitle}
              onChange={(e) => update("subtitle", e.target.value)}
              placeholder="Generate pixel-safe SEO titles and meta descriptions in seconds."
              className={INSPECTOR_TEXTAREA_CLASS}
            />
          </InspectorFieldGroup>

          <InspectorFieldGroup label="URL Slug">
            <input
              type="text"
              value={value.slug}
              onChange={(e) => update("slug", e.target.value)}
              placeholder="meta-title-generator"
              className={`${INSPECTOR_INPUT_CLASS} font-mono`}
            />
          </InspectorFieldGroup>

          <InspectorFieldGroup
            label="SEO Meta Title"
            counter={`${value.seoMetaTitle.length}/60`}
          >
            <input
              type="text"
              value={value.seoMetaTitle}
              onChange={(e) => update("seoMetaTitle", e.target.value)}
              placeholder="Free AI Meta Title Generator (Pixel-Safe)"
              className={INSPECTOR_INPUT_CLASS}
            />
          </InspectorFieldGroup>

          <InspectorFieldGroup
            label="SEO Meta Description"
            counter={`${value.seoMetaDescription.length}/158`}
          >
            <textarea
              rows={3}
              value={value.seoMetaDescription}
              onChange={(e) => update("seoMetaDescription", e.target.value)}
              placeholder="Craft click-worthy meta titles and descriptions with live desktop and mobile pixel checks."
              className={INSPECTOR_TEXTAREA_CLASS}
            />
          </InspectorFieldGroup>
        </div>
      ) : null}

      {/* Tab 2: Widget Inputs & 0-Second TTFV Sample Presets */}
      {activeTab === "inputs" ? (
        <div className="space-y-4">
          <InspectorFieldGroup label="Primary Action Button Label">
            <input
              type="text"
              value={value.primaryCtaLabel}
              onChange={(e) => update("primaryCtaLabel", e.target.value)}
              placeholder="Generate Titles"
              className={INSPECTOR_INPUT_CLASS}
            />
          </InspectorFieldGroup>

          <InspectorFieldGroup label="Default Input Placeholder">
            <input
              type="text"
              value={value.defaultInputPlaceholder}
              onChange={(e) => update("defaultInputPlaceholder", e.target.value)}
              placeholder="Enter your target keyword or page URL..."
              className={INSPECTOR_INPUT_CLASS}
            />
          </InspectorFieldGroup>

          <InspectorFieldGroup
            label="Clickable Sample Presets (Max 3)"
            hint="Lets first-time visitors test the tool in 1 click without typing."
          >
            <div className="space-y-2">
              {value.samplePresets.map((preset, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={preset}
                    onChange={(e) => updateSample(idx, e.target.value)}
                    placeholder={`Sample preset ${idx + 1}`}
                    className={INSPECTOR_INPUT_CLASS}
                  />
                  <button
                    type="button"
                    onClick={() => removeSample(idx)}
                    aria-label="Remove sample preset"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-white/[0.06]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {value.samplePresets.length < 3 ? (
                <button
                  type="button"
                  onClick={addSample}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
                >
                  <Plus className="h-3 w-3" />
                  Add sample preset
                </button>
              ) : null}
            </div>
          </InspectorFieldGroup>

          <InspectorFieldGroup
            label="Inline Privacy / Trust Note"
            hint="Shown quietly beside the primary button."
          >
            <input
              type="text"
              value={value.privacyNote}
              onChange={(e) => update("privacyNote", e.target.value)}
              placeholder="Runs instantly in your browser · No signup required"
              className={INSPECTOR_INPUT_CLASS}
            />
          </InspectorFieldGroup>
        </div>
      ) : null}

      {/* Tab 3: FAQPage Accordion Items */}
      {activeTab === "faqs" ? (
        <div className="space-y-4">
          {value.faqs.map((faq, idx) => (
            <div
              key={idx}
              className="space-y-2 border-b border-slate-200 pb-4 last:border-b-0 dark:border-white/[0.08]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  FAQ {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeFaq(idx)}
                  aria-label={`Remove FAQ ${idx + 1}`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={faq.question}
                onChange={(e) => updateFaq(idx, { question: e.target.value })}
                placeholder="Question"
                className={INSPECTOR_INPUT_CLASS}
              />
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                placeholder="Concise direct answer..."
                className={INSPECTOR_TEXTAREA_CLASS}
              />
            </div>
          ))}

          <button
            type="button"
            onClick={addFaq}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/15 dark:text-slate-300 dark:hover:border-[#4F6BFF] dark:hover:text-[#8BA3FF]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add FAQ Item
          </button>
        </div>
      ) : null}
    </div>
  );
}
