"use client";

/**
 * Platform-Native AI Email Newsletter Pack Panel (Phase 7)
 * File: features/studio/StudioEmailStructuredPanel.tsx
 *
 * Adds 2026 email copywriting best practices to /studio/email:
 *   - 3 mobile-first A/B Subject Lines (6-10 words, <= 41 chars target meter)
 *   - Preview Text (40-90 chars extending, never repeating, the subject line)
 *   - 3 AI Newsletter Angles (Story / Insight, Tactical Digest, Quick Checklist)
 *   - Opening Hook, Mobile-Scannable Body, CTA Button Copy, and P.S. Line
 *   - 1-Click "Apply to Newsletter Editor" syncing subjectText + bodyText
 */

import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { invalidateStudioQuotaCache } from "@/lib/billing/use-studio-quota";
import React, { useEffect, useState } from "react";
import { Check, Copy, Loader2, RefreshCw, Sparkles } from "lucide-react";
import {
  PLATFORM_RULE_SPECS,
  type EmailPlatformPayload,
  type StructuredSocialPayload,
} from "@/lib/studio/social-prompts";
import {
  loadStructuredSocialRecord,
  saveStructuredSocialRecord,
} from "@/lib/studio/structured-social-store";
import type { StudioSocialCampaignSource } from "@/lib/studio/social-infographic-bridge";
import { STUDIO_TOKENS } from "./ui";

export interface StudioEmailStructuredPanelProps {
  source: StudioSocialCampaignSource;
  brandName?: string;
  onApplyToEditor: (params: {
    subject: string;
    previewText: string;
    body: string;
  }) => void;
}

export default function StudioEmailStructuredPanel({
  source,
  brandName,
  onApplyToEditor,
}: StudioEmailStructuredPanelProps) {
  const [payload, setPayload] = useState<EmailPlatformPayload | null>(null);
  const [dataSource, setDataSource] = useState<
    "ai" | "deterministic-fallback" | "manual" | null
  >(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [angleNote, setAngleNote] = useState("");
  const [activeVarIdx, setActiveVarIdx] = useState(0);
  const [selectedSubjectIdx, setSelectedSubjectIdx] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const ruleSpec = PLATFORM_RULE_SPECS.Email;

  useEffect(() => {
    setActiveVarIdx(0);
    setSelectedSubjectIdx(0);
    setError("");
    const saved = loadStructuredSocialRecord(source.id, "Email", source.siteId);
    if (saved && saved.payload.platform === "Email") {
      setPayload(saved.payload);
      setDataSource(saved.source);
    } else {
      setPayload(null);
      setDataSource(null);
    }
  }, [source.id]);

  const copyText = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(
        () => setCopiedKey((prev) => (prev === key ? null : prev)),
        1800,
      );
    }
  };

  const updatePayload = (next: EmailPlatformPayload) => {
    setPayload(next);
    setDataSource("manual");
    saveStructuredSocialRecord(source.id, "Email", next, "manual", source.siteId);
  };

  const buildCompiledEmailBody = (
    data: EmailPlatformPayload,
    varIdx: number,
  ): string => {
    const v = data.variations[varIdx] || data.variations[0];
    if (!v) return "";
    return [
      v.openingHook,
      "",
      v.body,
      "",
      `[${v.ctaLabel}]`,
      "",
      v.psLine,
    ]
      .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
      .join("\n");
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    try {
      const sectionHeadings = (source.project.sections || [])
        .map((s) => s.h2Text?.trim())
        .filter((h): h is string => Boolean(h))
        .slice(0, 10);

      const summary =
        source.project.metaPack?.aeoDirectAnswer50Words?.trim() ||
        source.project.metaPack?.metaDescription?.trim() ||
        source.project.sections?.[0]?.bodyMarkdown?.slice(0, 500) ||
        "";

      const keyTakeaways = (source.project.metaPack?.tldrBullets || []).slice(
        0,
        6,
      );

      const res = await authorizedWebsiteFetch("/api/studio/social-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "Email",
          title: source.title,
          primaryKeyword: source.primaryKeyword || undefined,
          summary: summary || undefined,
          keyTakeaways: keyTakeaways.length > 0 ? keyTakeaways : undefined,
          sectionHeadings:
            sectionHeadings.length > 0 ? sectionHeadings : undefined,
          canonicalUrl:
            source.project.metaPack?.canonicalUrl || source.siteUrl || undefined,
          brandName: brandName || source.project.authorName || undefined,
          angleNote: angleNote.trim() || undefined,
        }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        source?: "ai" | "deterministic-fallback";
        payload?: StructuredSocialPayload;
      };

      if (!res.ok || !json.payload || json.payload.platform !== "Email") {
        invalidateStudioQuotaCache();
        throw new Error(
          json.error || "Failed to generate AI email newsletter pack.",
        );
      }
      invalidateStudioQuotaCache();

      setPayload(json.payload);
      setDataSource(json.source || "ai");
      setActiveVarIdx(0);
      setSelectedSubjectIdx(0);
      saveStructuredSocialRecord(
        source.id,
        "Email",
        json.payload,
        json.source || "ai",
        source.siteId,
      );

      onApplyToEditor({
        subject: json.payload.abSubjectLines[0] || source.title,
        previewText: json.payload.previewText,
        body: buildCompiledEmailBody(json.payload, 0),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate email newsletter pack.",
      );
    } finally {
      setGenerating(false);
    }
  };

  const activeVariation =
    payload?.variations[activeVarIdx] || payload?.variations[0] || null;

  return (
    <div className={`space-y-4 p-4 ${STUDIO_TOKENS.card}`}>
      <div className="space-y-2.5 border-b border-slate-200 pb-3.5 dark:border-white/[0.08]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                AI Newsletter Pack (2026 Deliverability &amp; CTR)
              </h3>
              {dataSource && (
                <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
                  {dataSource === "ai"
                    ? "AI 2026 Pack"
                    : dataSource === "deterministic-fallback"
                      ? "Quick Draft"
                      : "Edited"}
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {ruleSpec.summaryRule}
            </p>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={() => void handleGenerate()}
            className={`${STUDIO_TOKENS.primaryBtn} shrink-0 disabled:opacity-60`}
          >
            {generating ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Generating Email Pack...</span>
              </>
            ) : payload ? (
              <>
                <RefreshCw size={13} />
                <span>Regenerate AI Pack</span>
              </>
            ) : (
              <>
                <Sparkles size={13} />
                <span>Generate AI Email Pack</span>
              </>
            )}
          </button>
        </div>

        <input
          type="text"
          value={angleNote}
          onChange={(e) => setAngleNote(e.target.value)}
          placeholder='Optional angle instruction (e.g. "founder story opening", "ultra-short 3-bullet digest")...'
          className={STUDIO_TOKENS.input}
        />

        {error && (
          <p className="text-xs font-medium text-rose-500" role="alert">
            {error}
          </p>
        )}
      </div>

      {payload && activeVariation ? (
        <div className="space-y-4">
          {/* 3 A/B Subject Lines with Mobile <= 41 Char Meter */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              3 A/B Subject Lines (Mobile-First ≤41 chars ideal)
            </span>
            {payload.abSubjectLines.map((subj, idx) => {
              const active = idx === selectedSubjectIdx;
              const mobileSafe = subj.length <= 45;
              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition ${
                    active
                      ? "border-[#3B5BDB] bg-[#3B5BDB]/10 dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15"
                      : "border-slate-200 bg-slate-50/70 dark:border-white/[0.08] dark:bg-[#14171D]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSubjectIdx(idx);
                      onApplyToEditor({
                        subject: subj,
                        previewText: payload.previewText,
                        body: buildCompiledEmailBody(payload, activeVarIdx),
                      });
                    }}
                    className="min-w-0 flex-1 text-left font-medium text-slate-900 dark:text-white"
                  >
                    #{idx + 1} {subj}
                  </button>
                  <span
                    className={`shrink-0 tabular-nums font-mono text-[10px] ${
                      mobileSafe ? "text-emerald-500" : "text-amber-500"
                    }`}
                  >
                    {subj.length}c
                  </span>
                </div>
              );
            })}
          </div>

          {/* Preview Text (40-90 chars) */}
          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Inbox Preview Text (40–90 chars · Extends Subject)
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`tabular-nums text-[11px] ${
                    payload.previewText.length >= 35 &&
                    payload.previewText.length <= 95
                      ? "text-emerald-500"
                      : "text-amber-500"
                  }`}
                >
                  {payload.previewText.length}/90
                </span>
                <button
                  type="button"
                  onClick={() => copyText("email-preview", payload.previewText)}
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  {copiedKey === "email-preview" ? (
                    <>
                      <Check size={11} /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={11} /> Copy
                    </>
                  )}
                </button>
              </div>
            </div>
            <input
              type="text"
              value={payload.previewText}
              onChange={(e) =>
                updatePayload({ ...payload, previewText: e.target.value })
              }
              className={STUDIO_TOKENS.input}
            />
          </div>

          {/* 3 Newsletter Angle Switcher */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {payload.variations.map((v, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveVarIdx(idx);
                      onApplyToEditor({
                        subject:
                          payload.abSubjectLines[selectedSubjectIdx] ||
                          source.title,
                        previewText: payload.previewText,
                        body: buildCompiledEmailBody(payload, idx),
                      });
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      idx === activeVarIdx
                        ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15 dark:text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300"
                    }`}
                  >
                    Angle {idx + 1}: {v.angleLabel}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  onApplyToEditor({
                    subject:
                      payload.abSubjectLines[selectedSubjectIdx] || source.title,
                    previewText: payload.previewText,
                    body: buildCompiledEmailBody(payload, activeVarIdx),
                  })
                }
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <Check size={12} />
                <span>Apply to Editor</span>
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-xs dark:border-white/[0.08] dark:bg-[#14171D]">
                <span className="text-[10px] font-semibold uppercase text-slate-500">
                  Primary CTA Button Copy
                </span>
                <p className="mt-0.5 font-semibold text-[#3B5BDB] dark:text-[#8CA3FF]">
                  {activeVariation.ctaLabel}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-xs dark:border-white/[0.08] dark:bg-[#14171D]">
                <span className="text-[10px] font-semibold uppercase text-slate-500">
                  P.S. Line
                </span>
                <p className="mt-0.5 text-slate-700 dark:text-slate-300">
                  {activeVariation.psLine}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Click <strong>Generate AI Email Pack</strong> above to build 3
          mobile-first A/B subject lines, inbox preview text, 3 newsletter
          angles, CTA copy, and a P.S. line from this article.
        </p>
      )}
    </div>
  );
}
