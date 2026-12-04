"use client";

import React, { useMemo } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  X,
  ArrowRight,
  Palette,
  Globe,
  Link2,
  Layers
} from "lucide-react";
import type { BlueprintPageSpec } from "../blueprints/pro-industry-blueprints-v4";
import {
  THEME_PRESETS_V4,
  type ThemeModeV4
} from "../theme/theme-surface-contrast-v4";
import { contrastRatioHex } from "../theme/wcag-contrast-audit";

export interface SiteAuditFindingV4 {
  id: string;
  category: "wcag-contrast" | "seo-metadata" | "navigation-links" | "surface-cadence";
  severity: "pass" | "warning" | "blocker";
  pageSlug?: string;
  pageId?: string;
  title: string;
  detail: string;
}

export interface SiteAuditReportV4 {
  score: number;
  passedCount: number;
  warningCount: number;
  blockerCount: number;
  minContrastRatio: number;
  findings: SiteAuditFindingV4[];
}

/**
 * Deterministic 0-token pre-publish site auditor across all pages in a multi-page site.
 */
export function runPrePublishSiteAuditV4(
  pages: BlueprintPageSpec[],
  presetId: string = "obsidian-emerald",
  mode: ThemeModeV4 = "dark"
): SiteAuditReportV4 {
  const findings: SiteAuditFindingV4[] = [];
  const preset = THEME_PRESETS_V4[presetId] || THEME_PRESETS_V4["obsidian-emerald"];
  const palette = preset.modes[mode];

  // 1. WCAG AA Theme Contrast Check
  const bodyContrast = contrastRatioHex(palette.textPrimary, palette.bgCanvas);
  const mutedContrast = contrastRatioHex(palette.textMuted, palette.bgCanvas);
  const minContrastRatio = Math.min(bodyContrast, mutedContrast);

  if (minContrastRatio >= 4.5) {
    findings.push({
      id: "wcag-palette-pass",
      category: "wcag-contrast",
      severity: "pass",
      title: `WCAG AA Contrast Verified (${minContrastRatio.toFixed(2)}:1 minimum)`,
      detail: `Active preset "${preset.label}" (${mode} mode) passes >= 4.5:1 across primary and muted typography.`
    });
  } else {
    findings.push({
      id: "wcag-palette-warn",
      category: "wcag-contrast",
      severity: "blocker",
      title: `Contrast Ratio Below 4.5:1 (${minContrastRatio.toFixed(2)}:1)`,
      detail: "Switch to one of the 5 WCAG AA verified presets before publishing."
    });
  }

  // 2. Duplicate SEO Title & Slug Detection
  const seenTitles = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const page of pages) {
    const normTitle = (page.seoTitle || page.title || "").trim().toLowerCase();
    const normSlug = (page.slug || "/").trim().toLowerCase();

    if (seenSlugs.has(normSlug)) {
      findings.push({
        id: `dup-slug-${page.id}`,
        category: "navigation-links",
        severity: "blocker",
        pageSlug: page.slug,
        pageId: page.id,
        title: `Duplicate route slug "${page.slug}"`,
        detail: "Each page in your site must have a unique route path."
      });
    }
    seenSlugs.add(normSlug);

    if (normTitle && seenTitles.has(normTitle)) {
      findings.push({
        id: `dup-title-${page.id}`,
        category: "seo-metadata",
        severity: "warning",
        pageSlug: page.slug,
        pageId: page.id,
        title: `Duplicate SEO title on ${page.slug}`,
        detail: "Search engines rank pages better when every route has a distinct <title>."
      });
    }
    seenTitles.add(normTitle);

    // Title & Description bounds
    const titleLen = (page.seoTitle || "").trim().length;
    const descLen = (page.seoDescription || "").trim().length;
    if (titleLen >= 20 && titleLen <= 65 && descLen >= 60 && descLen <= 165) {
      findings.push({
        id: `seo-pass-${page.id}`,
        category: "seo-metadata",
        severity: "pass",
        pageSlug: page.slug,
        pageId: page.id,
        title: `${page.slug} SEO Metadata Ready`,
        detail: `Title (${titleLen} chars) and description (${descLen} chars) fit SERP display budgets.`
      });
    } else {
      findings.push({
        id: `seo-warn-${page.id}`,
        category: "seo-metadata",
        severity: "warning",
        pageSlug: page.slug,
        pageId: page.id,
        title: `${page.slug} SEO Metadata Needs Tuning`,
        detail: `Current title is ${titleLen} chars (aim for 25–60) and description is ${descLen} chars (aim for 110–160).`
      });
    }

    // 3. Surface Cadence & Header/Footer Structure Audit
    const types = page.blocks.map((b) => b.type);
    const hasHeader = types.some((t) =>
      t.toLowerCase().includes("header") || t.toLowerCase().includes("nav")
    );
    const hasFooter = types.some((t) => t.toLowerCase().includes("footer"));

    if (hasHeader && hasFooter) {
      findings.push({
        id: `nav-struct-pass-${page.id}`,
        category: "navigation-links",
        severity: "pass",
        pageSlug: page.slug,
        pageId: page.id,
        title: `${page.slug} Navigation & Footer Frame Complete`,
        detail: `Includes both top navigation and footer across ${page.blocks.length} sections.`
      });
    } else {
      findings.push({
        id: `nav-struct-warn-${page.id}`,
        category: "navigation-links",
        severity: "warning",
        pageSlug: page.slug,
        pageId: page.id,
        title: `${page.slug} Missing Header or Footer Block`,
        detail: "Add MegaHeaderBlock and RichMultiColumnFooterBlock for consistent multi-page navigation."
      });
    }

    // Check for 3+ consecutive identical surface tokens
    let streak = 1;
    let maxStreak = 1;
    for (let i = 1; i < page.blocks.length; i++) {
      const prevSurf = String(page.blocks[i - 1].props?.surface || "crisp-light");
      const currSurf = String(page.blocks[i].props?.surface || "crisp-light");
      if (prevSurf === currSurf) {
        streak++;
        if (streak > maxStreak) maxStreak = streak;
      } else {
        streak = 1;
      }
    }

    if (maxStreak >= 3) {
      findings.push({
        id: `cadence-warn-${page.id}`,
        category: "surface-cadence",
        severity: "warning",
        pageSlug: page.slug,
        pageId: page.id,
        title: `${page.slug} Has ${maxStreak} Consecutive Identical Surfaces`,
        detail: "Use the section quick-actions toolbar to alternate Crisp Light, Warm Paper, or Midnight Dark for visual rhythm."
      });
    } else {
      findings.push({
        id: `cadence-pass-${page.id}`,
        category: "surface-cadence",
        severity: "pass",
        pageSlug: page.slug,
        pageId: page.id,
        title: `${page.slug} Surface Contrast Rhythm Verified`,
        detail: "Sections alternate Light/Dark/Warm surfaces cleanly without visual monotony."
      });
    }
  }

  const passedCount = findings.filter((f) => f.severity === "pass").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;
  const blockerCount = findings.filter((f) => f.severity === "blocker").length;

  const rawScore = 100 - blockerCount * 25 - warningCount * 6;
  const score = Math.max(0, Math.min(100, rawScore));

  return {
    score,
    passedCount,
    warningCount,
    blockerCount,
    minContrastRatio,
    findings
  };
}

export interface PrePublishSiteAuditorDrawerProps {
  isOpen: boolean;
  pages: BlueprintPageSpec[];
  presetId: string;
  mode: ThemeModeV4;
  onClose: () => void;
  onJumpToPage: (pageId: string) => void;
}

export function PrePublishSiteAuditorDrawer({
  isOpen,
  pages,
  presetId,
  mode,
  onClose,
  onJumpToPage
}: PrePublishSiteAuditorDrawerProps) {
  const report = useMemo(
    () => runPrePublishSiteAuditV4(pages, presetId, mode),
    [pages, presetId, mode]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prepublish-auditor-title"
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <h2 id="prepublish-auditor-title" className="text-sm font-semibold text-white">
                Pre-Publish Site Readiness Auditor
              </h2>
              <p className="text-[11px] text-slate-400">
                WCAG AA contrast, multi-page SEO, route integrity & surface cadence
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white"
            aria-label="Close site auditor"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary Score Banner */}
        <div className="border-b border-slate-800 bg-slate-950/60 px-5 py-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Launch Readiness Score
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-emerald-400">
                  {report.score}
                </span>
                <span className="text-xs text-slate-400">/ 100</span>
              </div>
            </div>
            <div className="flex gap-2 text-xs">
              <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                {report.passedCount} Passed
              </span>
              <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-amber-300">
                {report.warningCount} Warnings
              </span>
              {report.blockerCount > 0 && (
                <span className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-300">
                  {report.blockerCount} Blockers
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Findings List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-5">
          {report.findings.map((item) => {
            const isPass = item.severity === "pass";
            const isWarn = item.severity === "warning";
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3.5 ${
                  isPass
                    ? "border-slate-800 bg-slate-950/50"
                    : isWarn
                      ? "border-amber-500/40 bg-amber-500/10"
                      : "border-rose-500/50 bg-rose-500/10"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    {isPass ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    )}
                    <div>
                      <div className="text-xs font-semibold text-white">
                        {item.title}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                  {item.pageId && (
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToPage(item.pageId!);
                        onClose();
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-emerald-300 hover:border-emerald-500"
                    >
                      <span>Inspect</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
