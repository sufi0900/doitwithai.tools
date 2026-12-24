"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Image as ImageIcon, ShieldCheck, SlidersHorizontal, Sparkles, Wand2 } from "lucide-react";
import { brandColors } from "@/lib/blog-infographic-studio/appearance";
import { loadStudioState, subscribeStudioState } from "@/lib/studio/store";
import { useNormalizedBrandLogo } from "@/lib/studio/logo-normalizer";
import { HybridAiVisualRenderer } from "./ai-images/HybridAiVisualRenderer";
import {
  DEFAULT_BANNER_CUSTOMIZATION,
  FeaturedBannerCustomizer,
  FeaturedBannerPreviewCanvas,
  formatBannerSubtitleComplete,
  type FeaturedBannerCustomization,
} from "./FeaturedBannerCustomizer";
import {
  defaultFeaturedBanner,
  evaluateAltText,
  workspace,
} from "./model";
import type { FeaturedBannerState, Project } from "./types";
import s from "./workspace.module.css";

function bannerStorageKey(projectId?: string): string {
  return `diwa:featured-banner-v2:${projectId || "default"}`;
}

export function FeaturedBannerArtwork({
  project,
  onUpdateBanner,
  onOptimizeAllAltTexts,
  compact = false,
  onReplaceWithAi,
  onRestoreOriginalAi,
}: {
  project: Project;
  onUpdateBanner?: (patch: Partial<FeaturedBannerState>) => void;
  onOptimizeAllAltTexts?: () => void;
  compact?: boolean;
  onReplaceWithAi?: () => void;
  onRestoreOriginalAi?: () => void;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [editingAlt, setEditingAlt] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const w = workspace(project);
  const featuredAi = w.featuredAiImage || null;
  const banner = useMemo(() => defaultFeaturedBanner(project), [project]);

  const [studioRevision, setStudioRevision] = useState(0);
  useEffect(() => subscribeStudioState(() => setStudioRevision((v) => v + 1)), []);

  // Resolve live brand color & logo from the connected Studio site (so Brand DNA updates reflect immediately)
  const liveSiteBrand = useMemo(() => {
    if (typeof window === "undefined") {
      return { color: undefined as string | undefined, logo: undefined as string | undefined, name: undefined as string | undefined };
    }
    try {
      const state = loadStudioState();
      const targetUrl = (project.brandSiteUrl || "").trim().toLowerCase().replace(/\/+$/, "");
      const matched =
        (targetUrl
          ? state.sites.find((site) => (site.url || "").trim().toLowerCase().replace(/\/+$/, "") === targetUrl)
          : undefined) ||
        state.sites.find((site) => site.id === state.activeSiteId) ||
        state.sites[0];
      if (!matched) return { color: undefined, logo: undefined, name: undefined };
      const verifiedHex =
        matched.brandProfileV2?.visualIdentity?.palette?.primary?.hex ||
        matched.brandColorHex;
      return {
        color: verifiedHex && /^#[0-9a-f]{6}$/i.test(verifiedHex) ? verifiedHex.toUpperCase() : undefined,
        logo: matched.logoDataUrl || matched.logoUrl || undefined,
        name: matched.name || undefined,
      };
    } catch {
      return { color: undefined, logo: undefined, name: undefined };
    }
  }, [project.brandSiteUrl, studioRevision]);

  const DEFAULT_PLACEHOLDER_HEXES = new Set(["#4F6BFF", "#5271FF"]);
  const rawThemeHex = (banner.theme || "").trim().toUpperCase();
  const effectiveBrandHex =
    (rawThemeHex && !DEFAULT_PLACEHOLDER_HEXES.has(rawThemeHex) && /^#[0-9A-F]{6}$/.test(rawThemeHex)
      ? rawThemeHex
      : undefined) ||
    liveSiteBrand.color ||
    (w.brand.color && /^#[0-9a-f]{6}$/i.test(w.brand.color) ? w.brand.color.toUpperCase() : undefined) ||
    banner.theme ||
    "#4F6BFF";
  const palette = brandColors(effectiveBrandHex);
  const accent = palette[0] || effectiveBrandHex || "#4F6BFF";
  const rawEffectiveLogo = w.brand.logo || liveSiteBrand.logo || undefined;
  const normalizedLogo = useNormalizedBrandLogo(rawEffectiveLogo);
  const effectiveLogo = normalizedLogo?.dataUrl || rawEffectiveLogo;

  let hostLabel = w.brand.name || liveSiteBrand.name || "";
  if (!hostLabel && project.brandSiteUrl) {
    try {
      hostLabel = new URL(
        /^https?:\/\//i.test(project.brandSiteUrl)
          ? project.brandSiteUrl
          : `https://${project.brandSiteUrl}`,
      ).hostname;
    } catch {}
  }

  const buildDefaultConfig = (): FeaturedBannerCustomization =>
    DEFAULT_BANNER_CUSTOMIZATION(banner.headline, accent, {
      eyebrow: banner.badge || "FEATURED GUIDE",
      subtitle: formatBannerSubtitleComplete(banner.subheadline || "", 124),
      footerText: hostLabel ? `${hostLabel} · Complete Guide` : "",
      logoDataUrl: effectiveLogo,
    });

  const [customConfig, setCustomConfig] = useState<FeaturedBannerCustomization>(() => {
    const base = buildDefaultConfig();
    if (typeof window === "undefined") return base;
    try {
      const saved = window.localStorage.getItem(bannerStorageKey(project.projectId));
      if (!saved) return base;
      const parsed = JSON.parse(saved) as Partial<FeaturedBannerCustomization>;
      const savedHex = (parsed.accentHex || "").trim().toUpperCase();
      const shouldUpgradeHex =
        (!savedHex || DEFAULT_PLACEHOLDER_HEXES.has(savedHex)) &&
        !DEFAULT_PLACEHOLDER_HEXES.has(accent.toUpperCase());
      return {
        ...base,
        ...parsed,
        headline: parsed.headline || base.headline,
        eyebrow: parsed.eyebrow ?? base.eyebrow,
        subtitle: parsed.subtitle ?? base.subtitle,
        accentHex: shouldUpgradeHex ? accent : parsed.accentHex || base.accentHex,
        logoDataUrl: parsed.logoDataUrl || base.logoDataUrl,
      };
    } catch {
      return base;
    }
  });

  // Keep headline, badge, subheadline, brand color, and cleaned transparent brand logo in sync
  useEffect(() => {
    setCustomConfig((prev) => {
      const prevHex = (prev.accentHex || "").trim().toUpperCase();
      const nextHex =
        (!prevHex || DEFAULT_PLACEHOLDER_HEXES.has(prevHex)) &&
        !DEFAULT_PLACEHOLDER_HEXES.has(accent.toUpperCase())
          ? accent
          : prev.accentHex;
      const nextLogo =
        normalizedLogo?.dataUrl &&
        (!prev.logoDataUrl || prev.logoDataUrl === rawEffectiveLogo)
          ? normalizedLogo.dataUrl
          : prev.logoDataUrl || effectiveLogo;
      if (
        prev.headline === banner.headline &&
        prev.eyebrow === (banner.badge || prev.eyebrow) &&
        prev.subtitle === (banner.subheadline ?? prev.subtitle) &&
        prev.accentHex === nextHex &&
        prev.logoDataUrl === nextLogo
      ) {
        return prev;
      }
      return {
        ...prev,
        headline: banner.headline || prev.headline,
        eyebrow: banner.badge || prev.eyebrow,
        subtitle: banner.subheadline ?? prev.subtitle,
        accentHex: nextHex,
        logoDataUrl: nextLogo,
      };
    });
  }, [banner.headline, banner.badge, banner.subheadline, accent, effectiveLogo, normalizedLogo?.dataUrl, rawEffectiveLogo]);

  const persistConfig = (next: FeaturedBannerCustomization) => {
    setCustomConfig(next);
    try {
      window.localStorage.setItem(bannerStorageKey(project.projectId), JSON.stringify(next));
    } catch {}
    onUpdateBanner?.({
      headline: next.headline,
      badge: next.eyebrow,
      subheadline: next.subtitle,
      theme: next.accentHex,
    });
  };

  const handleResetDefault = () => {
    const fresh = buildDefaultConfig();
    try {
      window.localStorage.removeItem(bannerStorageKey(project.projectId));
    } catch {}
    setCustomConfig(fresh);
    onUpdateBanner?.({
      headline: fresh.headline,
      badge: fresh.eyebrow,
      subheadline: fresh.subtitle,
      theme: fresh.accentHex,
    });
  };

  const altEval = useMemo(
    () => evaluateAltText(banner.altText, customConfig.headline || banner.headline),
    [banner.altText, customConfig.headline, banner.headline],
  );

  const downloadPng = async () => {
    if (!svgRef.current) return;
    const svgText = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.width = 1200;
      img.height = 630;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Could not load banner SVG"));
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 630;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 1200, 630);
      const pngUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `${(project.metaPack.urlSlug || "featured-banner").replace(/[^a-z0-9-]+/gi, "-")}-1200x630.png`;
      a.click();
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  if (featuredAi) {
    return (
      <div className={s.featuredBannerCard}>
        {!compact ? (
          <div className={s.featuredBannerBar}>
            <div className={s.featuredBannerTitleGroup}>
              <ImageIcon className="w-4 h-4" aria-hidden />
              <strong>Featured Image (AI Hybrid)</strong>
              <span className={s.dimBadge}>1200 × 630 px</span>
              <span className={s.altScoreGood}>
                <ShieldCheck className="w-3.5 h-3.5 inline mr-1" aria-hidden />
                {featuredAi.mode}
              </span>
            </div>
          </div>
        ) : null}

        <HybridAiVisualRenderer
          record={featuredAi}
          onReplaceClick={onReplaceWithAi}
          onRevertClick={onRestoreOriginalAi}
        />

        {!compact && featuredAi.overlay?.altText ? (
          <div className={s.altAgentStrip}>
            <div className={s.altAgentRow}>
              <strong>WCAG Alt Text:</strong>
              <span>{featuredAi.overlay.altText}</span>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className={s.featuredBannerCard}>
      <div className={s.featuredBannerBar}>
        <div className={s.featuredBannerTitleGroup}>
          <ImageIcon className="w-4 h-4" aria-hidden />
          <strong>Featured Image</strong>
          <span className={s.dimBadge}>1200 × 630 px</span>
          {!compact ? (
            <span
              className={altEval.score >= 80 ? s.altScoreGood : s.altScoreWarn}
              title={altEval.verdict}
            >
              <ShieldCheck className="w-3.5 h-3.5 inline mr-1" aria-hidden />
              Alt Score {altEval.score}/100
            </span>
          ) : null}
        </div>

        <div className={s.featuredBannerActions}>
          {onReplaceWithAi ? (
            <button
              type="button"
              className={s.inlineToggleBtn}
              onClick={onReplaceWithAi}
            >
              <Wand2 className="w-3.5 h-3.5" aria-hidden />
              Replace with AI Image
            </button>
          ) : null}
          {!compact && onOptimizeAllAltTexts ? (
            <button
              type="button"
              className={s.inlineToggleBtn}
              onClick={onOptimizeAllAltTexts}
              title="Auto-optimize Featured Banner and all H2 Section Infographic alt texts for WCAG 2.2 (<125 chars) and Multimodal SEO"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden />
              Auto-Optimize All Alt Texts
            </button>
          ) : null}
          {!compact ? (
            <button
              type="button"
              className={s.inlineToggleBtn}
              onClick={() => setCustomizing((v) => !v)}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden />
              {customizing ? "Done Customizing" : "Customize Banner"}
            </button>
          ) : null}
          {!compact && onUpdateBanner ? (
            <button
              type="button"
              className={s.inlineToggleBtn}
              onClick={() => setEditingAlt((v) => !v)}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden />
              {editingAlt ? "Hide Alt Settings" : "Edit Headline & Alt Text"}
            </button>
          ) : null}
          <button
            type="button"
            className={s.inlineToggleBtn}
            onClick={() => void downloadPng()}
          >
            <Download className="w-3.5 h-3.5" aria-hidden /> Download 1200×630 PNG
          </button>
        </div>
      </div>

      <div className={s.featuredSvgFrame}>
        <FeaturedBannerPreviewCanvas
          svgRef={svgRef}
          config={customConfig}
          brandName={hostLabel}
          altText={banner.altText}
        />
      </div>

      {!compact && customizing ? (
        <FeaturedBannerCustomizer
          value={customConfig}
          onChange={persistConfig}
          onReset={handleResetDefault}
          brandSwatches={[
            palette[0],
            palette[1],
            "#4F6BFF",
            "#0EA5E9",
            "#10B981",
            "#F59E0B",
            "#E11D48",
          ].filter((c, i, arr): c is string => Boolean(c) && arr.indexOf(c) === i)}
          onClose={() => setCustomizing(false)}
        />
      ) : null}

      {!compact ? (
        <div className={s.altAgentStrip}>
          <div className={s.altAgentRow}>
            <strong>WCAG Alt Text:</strong>
            <span>{banner.altText}</span>
          </div>
          <div className={s.altAgentVerdict}>
            {altEval.verdict} · {altEval.count} chars ({altEval.words} words)
          </div>
        </div>
      ) : null}

      {!compact && onUpdateBanner && editingAlt ? (
        <div className={s.bannerEditDrawer}>
          <div className={s.onboardingGrid2}>
            <div>
              <label className={s.label} htmlFor="banner-headline-input">
                Banner Headline
              </label>
              <input
                id="banner-headline-input"
                className={s.input}
                value={banner.headline}
                onChange={(e) => onUpdateBanner({ headline: e.target.value })}
              />
            </div>
            <div>
              <label className={s.label} htmlFor="banner-badge-input">
                Top Pill Badge
              </label>
              <input
                id="banner-badge-input"
                className={s.input}
                value={banner.badge || ""}
                onChange={(e) => onUpdateBanner({ badge: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className={s.label} htmlFor="banner-alt-input">
              Image Alt Text (Recommended: clear description under 125 chars, avoid &ldquo;image of&rdquo;)
            </label>
            <input
              id="banner-alt-input"
              className={s.input}
              value={banner.altText}
              onChange={(e) => {
                const val = e.target.value;
                const check = evaluateAltText(val, banner.headline);
                onUpdateBanner({
                  altText: val,
                  altScore: check.score,
                  altVerdict: check.verdict,
                });
              }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
