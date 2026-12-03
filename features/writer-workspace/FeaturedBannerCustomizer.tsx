"use client";

import React, { useRef } from "react";
import {
  BookOpen,
  Briefcase,
  Globe,
  HeartPulse,
  Home,
  Image as ImageIcon,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Upload,
  Wrench,
  X,
} from "lucide-react";

export type FeaturedBannerStyleId =
  | "editorial-clean"
  | "matte-slate"
  | "warm-paper"
  | "split-accent"
  | "photo-overlay";

export type FeaturedBannerIconId =
  | "none"
  | "sparkles"
  | "book"
  | "wrench"
  | "briefcase"
  | "home"
  | "health"
  | "trending"
  | "shield"
  | "globe";

export interface FeaturedBannerCustomization {
  styleId: FeaturedBannerStyleId;
  iconId: FeaturedBannerIconId;
  accentHex: string;
  eyebrow: string;
  headline: string;
  subtitle: string;
  customImageDataUrl?: string;
}

export const FEATURED_BANNER_STYLES: Array<{
  id: FeaturedBannerStyleId;
  label: string;
  hint: string;
}> = [
  { id: "matte-slate", label: "Matte Charcoal", hint: "SaaS, Tech & B2B" },
  { id: "editorial-clean", label: "Crisp Editorial", hint: "Blogs, News & Guides" },
  { id: "warm-paper", label: "Warm Paper", hint: "Home, Craft & Lifestyle" },
  { id: "split-accent", label: "Split Brand Bar", hint: "Local Services & Agencies" },
  { id: "photo-overlay", label: "Photo Backdrop", hint: "Custom or AI Photo" },
];

export const FEATURED_BANNER_ICONS: Array<{
  id: FeaturedBannerIconId;
  label: string;
}> = [
  { id: "none", label: "No Icon" },
  { id: "book", label: "Guide" },
  { id: "wrench", label: "Service / Tool" },
  { id: "briefcase", label: "Business" },
  { id: "home", label: "Home / Local" },
  { id: "trending", label: "Growth / Finance" },
  { id: "health", label: "Health / Care" },
  { id: "shield", label: "Security / Audit" },
  { id: "globe", label: "Web / SEO" },
  { id: "sparkles", label: "AI / Creative" },
];

export function DEFAULT_BANNER_CUSTOMIZATION(
  headline: string,
  accentHex = "#4F6BFF",
): FeaturedBannerCustomization {
  return {
    styleId: "matte-slate",
    iconId: "none",
    accentHex: accentHex || "#4F6BFF",
    eyebrow: "FEATURED GUIDE",
    headline: headline || "Article Title",
    subtitle: "",
  };
}

function BannerIconGlyph({
  iconId,
  color,
}: {
  iconId: FeaturedBannerIconId;
  color: string;
}) {
  const props = { size: 15, style: { color }, "aria-hidden": true as const };
  switch (iconId) {
    case "book":
      return <BookOpen {...props} />;
    case "wrench":
      return <Wrench {...props} />;
    case "briefcase":
      return <Briefcase {...props} />;
    case "home":
      return <Home {...props} />;
    case "health":
      return <HeartPulse {...props} />;
    case "trending":
      return <TrendingUp {...props} />;
    case "shield":
      return <ShieldCheck {...props} />;
    case "globe":
      return <Globe {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    default:
      return null;
  }
}

/**
 * Clean, non-overlapping Featured Banner Renderer.
 * Guarantees strict vertical flow (eyebrow/icon row -> headline -> subtitle)
 * so icons NEVER collide with or float on top of headings at any viewport size.
 */
export function FeaturedBannerPreviewCanvas({
  config,
  brandName,
}: {
  config: FeaturedBannerCustomization;
  brandName?: string;
}) {
  const isLight =
    config.styleId === "editorial-clean" || config.styleId === "warm-paper";
  const isPhoto =
    config.styleId === "photo-overlay" && Boolean(config.customImageDataUrl);

  const surfaceStyle: React.CSSProperties = isPhoto
    ? {
        backgroundImage: `linear-gradient(180deg, rgba(15,17,22,0.35) 0%, rgba(15,17,22,0.86) 100%), url(${config.customImageDataUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : config.styleId === "warm-paper"
      ? { backgroundColor: "#FAF8F4" }
      : config.styleId === "editorial-clean"
        ? { backgroundColor: "#FFFFFF" }
        : { backgroundColor: "#14171D" };

  return (
    <div
      data-testid="featured-banner-clean-canvas"
      className="relative flex min-h-[220px] w-full flex-col justify-between overflow-hidden rounded-xl border border-slate-200 p-6 sm:min-h-[260px] sm:p-8 dark:border-white/[0.08]"
      style={surfaceStyle}
    >
      {/* Optional left brand accent bar for split-accent style */}
      {config.styleId === "split-accent" && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1.5"
          style={{ backgroundColor: config.accentHex }}
        />
      )}

      {/* Row 1: Dedicated Eyebrow + Optional Icon (strictly separated from headline) */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {config.iconId !== "none" && (
            <span
              data-testid="featured-banner-icon-slot"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border"
              style={{
                borderColor: `${config.accentHex}44`,
                backgroundColor: `${config.accentHex}18`,
              }}
            >
              <BannerIconGlyph iconId={config.iconId} color={config.accentHex} />
            </span>
          )}
          {config.eyebrow.trim() && (
            <span
              className="truncate text-[11px] font-semibold uppercase tracking-[0.12em]"
              style={{ color: isPhoto ? "#E2E8F0" : config.accentHex }}
            >
              {config.eyebrow}
            </span>
          )}
        </div>

        {brandName && (
          <span
            className={`shrink-0 text-[11px] font-medium ${
              isLight ? "text-slate-500" : "text-slate-400"
            }`}
          >
            {brandName}
          </span>
        )}
      </div>

      {/* Row 2: Dedicated Headline & Subtitle Block (zero overlapping elements) */}
      <div className="relative z-10 mt-6 space-y-2.5">
        <h2
          className={`max-w-3xl text-xl font-bold leading-snug tracking-[-0.02em] sm:text-2xl ${
            isLight ? "text-slate-900" : "text-white"
          }`}
        >
          {config.headline || "Untitled Article"}
        </h2>
        {config.subtitle.trim() && (
          <p
            className={`max-w-2xl text-xs leading-relaxed sm:text-sm ${
              isLight ? "text-slate-600" : "text-slate-300"
            }`}
          >
            {config.subtitle}
          </p>
        )}
      </div>

      {/* Row 3: Subtle bottom accent rule */}
      <div className="relative z-10 mt-6 flex items-center gap-2">
        <span
          className="h-1 w-10 rounded-full"
          style={{ backgroundColor: config.accentHex }}
        />
      </div>
    </div>
  );
}

/**
 * Compact Multi-Niche Customizer Panel for Featured Images.
 */
export function FeaturedBannerCustomizer({
  value,
  onChange,
  brandSwatches = ["#4F6BFF", "#0EA5E9", "#10B981", "#F59E0B", "#E11D48"],
  onClose,
}: {
  value: FeaturedBannerCustomization;
  onChange: (next: FeaturedBannerCustomization) => void;
  brandSwatches?: string[];
  onClose?: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({
          ...value,
          styleId: "photo-overlay",
          customImageDataUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      data-testid="featured-banner-customizer"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/[0.08] dark:bg-[#181C24]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-[#4F6BFF]" />
          <span className="text-xs font-semibold text-slate-900 dark:text-white">
            Customize Featured Image
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close banner customizer"
            className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/[0.06] dark:hover:text-white"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="mt-3.5 grid gap-3.5 sm:grid-cols-2">
        {/* Style preset selector */}
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Visual Style (Multi-Niche)
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {FEATURED_BANNER_STYLES.map((style) => {
              const active = value.styleId === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onChange({ ...value, styleId: style.id })}
                  className={`rounded-lg border px-2.5 py-2 text-left transition ${
                    active
                      ? "border-[#4F6BFF] bg-[#4F6BFF]/10 text-slate-900 dark:text-white"
                      : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300"
                  }`}
                >
                  <span className="block text-xs font-semibold">
                    {style.label}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {style.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Headline & Eyebrow */}
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Banner Headline
          </label>
          <input
            type="text"
            value={value.headline}
            onChange={(e) => onChange({ ...value, headline: e.target.value })}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#4F6BFF] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Eyebrow Label
          </label>
          <input
            type="text"
            value={value.eyebrow}
            onChange={(e) => onChange({ ...value, eyebrow: e.target.value })}
            placeholder="e.g. RUG CARE GUIDE"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-[#4F6BFF] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
          />
        </div>

        {/* Icon Picker (including None) */}
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Niche Icon
          </label>
          <select
            value={value.iconId}
            onChange={(e) =>
              onChange({
                ...value,
                iconId: e.target.value as FeaturedBannerIconId,
              })
            }
            className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-[#4F6BFF] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200"
          >
            {FEATURED_BANNER_ICONS.map((ic) => (
              <option key={ic.id} value={ic.id}>
                {ic.label}
              </option>
            ))}
          </select>
        </div>

        {/* Brand Color + Custom Photo Upload */}
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Brand Accent
            </span>
            <div className="flex items-center gap-1.5">
              {brandSwatches.slice(0, 5).map((hex) => (
                <button
                  key={hex}
                  type="button"
                  title={hex}
                  onClick={() => onChange({ ...value, accentHex: hex })}
                  className={`h-6 w-6 rounded-md border transition ${
                    value.accentHex.toLowerCase() === hex.toLowerCase()
                      ? "ring-2 ring-[#4F6BFF] ring-offset-1 dark:ring-offset-[#181C24]"
                      : "border-slate-300/60 dark:border-white/20"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              {value.customImageDataUrl ? (
                <ImageIcon size={13} />
              ) : (
                <Upload size={13} />
              )}
              <span>
                {value.customImageDataUrl ? "Change Photo" : "Upload Image"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
