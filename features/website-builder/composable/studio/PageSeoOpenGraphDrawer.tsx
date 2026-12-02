"use client";

import React, { useState, useMemo } from "react";
import {
  Globe,
  Share2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  X,
  Search
} from "lucide-react";

export interface PageSeoMetadataV4 {
  title: string;
  description: string;
  slug: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  noIndex?: boolean;
}

export interface SeoAuditResultV4 {
  titleLength: number;
  titlePixelEstimate: number;
  titleStatus: "optimal" | "too-short" | "truncated";
  descriptionLength: number;
  descriptionStatus: "optimal" | "too-short" | "truncated";
  hasValidOgImage: boolean;
  warnings: string[];
}

/**
 * Evaluates page SEO & OpenGraph metadata against 2026 Google SERP (~60 chars / ~580px)
 * and 1200x630 social card limits.
 */
export function evaluatePageSeoMetadata(meta: PageSeoMetadataV4): SeoAuditResultV4 {
  const title = (meta.title || "").trim();
  const description = (meta.description || "").trim();
  const titleLength = title.length;
  // Approximate rendered pixel width (~9.5px average character width in Google SERP)
  const titlePixelEstimate = Math.round(titleLength * 9.5);

  let titleStatus: SeoAuditResultV4["titleStatus"] = "optimal";
  if (titleLength < 25) titleStatus = "too-short";
  else if (titleLength > 60 || titlePixelEstimate > 580) titleStatus = "truncated";

  const descriptionLength = description.length;
  let descriptionStatus: SeoAuditResultV4["descriptionStatus"] = "optimal";
  if (descriptionLength < 110) descriptionStatus = "too-short";
  else if (descriptionLength > 160) descriptionStatus = "truncated";

  const ogImg = (meta.ogImageUrl || "").trim();
  const hasValidOgImage =
    ogImg.startsWith("https://") || ogImg.startsWith("/");

  const warnings: string[] = [];
  if (titleStatus === "too-short") {
    warnings.push("Title is under 25 characters; lead with your primary topic keyword.");
  } else if (titleStatus === "truncated") {
    warnings.push("Title exceeds ~60 chars (~580px) and may truncate in Google SERPs.");
  }

  if (descriptionStatus === "too-short") {
    warnings.push("Meta description is under 110 characters; aim for 120–160 characters.");
  } else if (descriptionStatus === "truncated") {
    warnings.push("Meta description exceeds 160 characters and will truncate in search snippets.");
  }

  if (!hasValidOgImage) {
    warnings.push("Add a 1200×630 OpenGraph image URL (https:// or /...) for rich social cards.");
  }

  return {
    titleLength,
    titlePixelEstimate,
    titleStatus,
    descriptionLength,
    descriptionStatus,
    hasValidOgImage,
    warnings
  };
}

/**
 * Zero-token deterministic SEO synthesizer from a page's Composable blocks.
 */
export function synthesizeSeoFromBlocks(
  pageTitle: string,
  slug: string,
  brandName: string,
  blocks: Array<{ type: string; props?: Record<string, unknown> }>
): PageSeoMetadataV4 {
  let extractedHeading = "";
  let extractedSubheading = "";

  for (const b of blocks) {
    const p = b.props || {};
    if (!extractedHeading && typeof p.heading === "string" && p.heading.trim()) {
      extractedHeading = p.heading.trim();
    }
    if (!extractedSubheading && typeof p.subheading === "string" && p.subheading.trim()) {
      extractedSubheading = p.subheading.trim();
    }
  }

  const baseTitle = extractedHeading || pageTitle || "Overview";
  const suffix = brandName ? ` | ${brandName}` : "";
  const maxBaseLen = Math.max(20, 60 - suffix.length);
  const trimmedBase =
    baseTitle.length > maxBaseLen
      ? `${baseTitle.slice(0, maxBaseLen - 1).trim()}…`
      : baseTitle;
  const finalTitle = `${trimmedBase}${suffix}`;

  const rawDesc =
    extractedSubheading ||
    `Explore ${pageTitle || "our platform"} featuring structured workflows, high-contrast components, and instant deployment.`;
  const finalDesc =
    rawDesc.length > 158 ? `${rawDesc.slice(0, 155).trim()}...` : rawDesc;

  return {
    title: finalTitle,
    description: finalDesc,
    slug: slug || "/",
    ogTitle: finalTitle,
    ogDescription: finalDesc,
    ogImageUrl: "/og/default-1200x630.png",
    noIndex: false
  };
}

export interface PageSeoOpenGraphDrawerProps {
  isOpen: boolean;
  siteDomain?: string;
  brandName?: string;
  pageTitle: string;
  metadata: PageSeoMetadataV4;
  pageBlocks?: Array<{ type: string; props?: Record<string, unknown> }>;
  onClose: () => void;
  onChangeMetadata: (updated: PageSeoMetadataV4) => void;
}

export function PageSeoOpenGraphDrawer({
  isOpen,
  siteDomain = "doitwithai.tools",
  brandName = "DoItWithAI",
  pageTitle,
  metadata,
  pageBlocks = [],
  onClose,
  onChangeMetadata
}: PageSeoOpenGraphDrawerProps) {
  const [previewTab, setPreviewTab] = useState<"serp" | "social">("serp");

  const audit = useMemo(() => evaluatePageSeoMetadata(metadata), [metadata]);

  if (!isOpen) return null;

  const handleAutoSynthesize = () => {
    const generated = synthesizeSeoFromBlocks(
      pageTitle,
      metadata.slug,
      brandName,
      pageBlocks
    );
    onChangeMetadata({
      ...metadata,
      ...generated
    });
  };

  const fullUrl = `https://${siteDomain}${
    metadata.slug.startsWith("/") ? metadata.slug : `/${metadata.slug}`
  }`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="seo-og-drawer-title"
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-slate-800 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Globe className="h-4 w-4" />
            </span>
            <div>
              <h2 id="seo-og-drawer-title" className="text-sm font-semibold text-white">
                Page SEO & OpenGraph Inspector
              </h2>
              <p className="text-[11px] text-slate-400">
                Real-time SERP pixel budget & 1200×630 social card preview
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white"
            aria-label="Close SEO drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* 0-Token Auto-Synthesize Button */}
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
            <div className="text-xs text-emerald-200">
              Extract optimal SEO title & meta description from current page blocks (0 tokens)
            </div>
            <button
              type="button"
              onClick={handleAutoSynthesize}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Auto-Fill SEO
            </button>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            {/* Title Tag */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="seo-title-input" className="font-semibold text-slate-200">
                  Meta Title Tag
                </label>
                <span
                  className={`font-mono text-[11px] ${
                    audit.titleStatus === "optimal"
                      ? "text-emerald-400"
                      : "text-amber-400"
                  }`}
                >
                  {audit.titleLength}/60 chars (~{audit.titlePixelEstimate}/580px)
                </span>
              </div>
              <input
                id="seo-title-input"
                type="text"
                value={metadata.title}
                onChange={(e) =>
                  onChangeMetadata({ ...metadata, title: e.target.value })
                }
                placeholder="Primary Keyword — Clear Value Proposition | Brand"
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Meta Description */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="seo-desc-input" className="font-semibold text-slate-200">
                  Meta Description
                </label>
                <span
                  className={`font-mono text-[11px] ${
                    audit.descriptionStatus === "optimal"
                      ? "text-emerald-400"
                      : "text-amber-400"
                  }`}
                >
                  {audit.descriptionLength}/160 chars (target 120–160)
                </span>
              </div>
              <textarea
                id="seo-desc-input"
                rows={3}
                value={metadata.description}
                onChange={(e) =>
                  onChangeMetadata({ ...metadata, description: e.target.value })
                }
                placeholder="Summarize the page value proposition and primary CTA between 120 and 160 characters..."
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Canonical Slug & OpenGraph 1200x630 Image */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="seo-slug-input" className="text-xs font-semibold text-slate-200">
                  Page Route Slug
                </label>
                <input
                  id="seo-slug-input"
                  type="text"
                  value={metadata.slug}
                  onChange={(e) =>
                    onChangeMetadata({ ...metadata, slug: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-emerald-300 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="seo-og-image-input" className="text-xs font-semibold text-slate-200">
                  OpenGraph Image (1200×630)
                </label>
                <input
                  id="seo-og-image-input"
                  type="text"
                  value={metadata.ogImageUrl || ""}
                  onChange={(e) =>
                    onChangeMetadata({ ...metadata, ogImageUrl: e.target.value })
                  }
                  placeholder="/og/page-card-1200x630.png"
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Live SERP & Social Card Switcher */}
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Live Discovery Preview
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewTab("serp")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
                    previewTab === "serp"
                      ? "bg-emerald-500 text-slate-950"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  <Search className="h-3 w-3" />
                  Google SERP
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab("social")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
                    previewTab === "social"
                      ? "bg-emerald-500 text-slate-950"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  <Share2 className="h-3 w-3" />
                  1200×630 Social Card
                </button>
              </div>
            </div>

            {previewTab === "serp" ? (
              <div className="mt-3 rounded-xl border border-slate-800 bg-white p-4 text-slate-900 shadow-inner">
                <div className="text-xs text-slate-600">{fullUrl}</div>
                <div className="mt-1 line-clamp-1 text-base font-medium text-[#1a0dab]">
                  {metadata.title || "Untitled Page"}
                </div>
                <div className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4d5156]">
                  {metadata.description ||
                    "Add a meta description between 120 and 160 characters to control how your page appears in search results."}
                </div>
              </div>
            ) : (
              <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <div className="flex aspect-[1200/630] w-full flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 p-5">
                  <span className="inline-flex w-fit rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                    1200 × 630 OG CARD · {siteDomain}
                  </span>
                  <div>
                    <h4 className="line-clamp-2 text-base font-bold text-white">
                      {metadata.ogTitle || metadata.title || "Untitled Page"}
                    </h4>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-300">
                      {metadata.ogDescription || metadata.description}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Audit Diagnostic Alerts */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
            <div className="text-xs font-semibold text-slate-300">
              Technical SEO & OpenGraph Health
            </div>
            {audit.warnings.length === 0 ? (
              <div className="mt-2 flex items-center gap-2 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>All title, description, and 1200×630 OpenGraph checks pass!</span>
              </div>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {audit.warnings.map((w, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-amber-300">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
