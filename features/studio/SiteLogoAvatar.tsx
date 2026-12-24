"use client";

import React, { useEffect, useState } from "react";
import { useNormalizedBrandLogo } from "@/lib/studio/logo-normalizer";

export interface SiteLogoAvatarProps {
  name: string;
  logoUrl?: string | null;
  logoDataUrl?: string | null;
  brandIconUrl?: string | null;
  brandIconDataUrl?: string | null;
  brandColorHex?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SiteLogoAvatarProps["size"]>, string> = {
  xs: "h-6 w-6 rounded-md text-[10px]",
  sm: "h-7 w-7 rounded-md text-[11px]",
  md: "h-10 w-10 rounded-lg text-sm",
  lg: "h-12 w-12 rounded-xl text-base",
};

/**
 * Displays a connected website's real brand icon/logo inside a crisp rounded badge.
 * - Prefers square brand icon (`brandIconDataUrl` / `brandIconUrl`) for square UI slots,
 *   falling back to full `logoDataUrl` / `logoUrl`, then a 2-letter brand-colored monogram.
 * - Automatically strips solid white edge backgrounds and trims empty padding via Canvas
 *   (`useNormalizedBrandLogo`), while preserving full-bleed colored icons edge-to-edge.
 */
export function SiteLogoAvatar({
  name,
  logoUrl,
  logoDataUrl,
  brandIconUrl,
  brandIconDataUrl,
  brandColorHex,
  size = "md",
  className = "",
}: SiteLogoAvatarProps) {
  const candidates = Array.from(
    new Set(
      [brandIconDataUrl, logoDataUrl, brandIconUrl, logoUrl]
        .map((s) => (s || "").trim())
        .filter(Boolean),
    ),
  );

  const [candidateIdx, setCandidateIdx] = useState(0);
  const rawSrc = candidates[candidateIdx] || "";
  const normalized = useNormalizedBrandLogo(rawSrc);

  useEffect(() => {
    setCandidateIdx(0);
  }, [brandIconDataUrl, logoDataUrl, brandIconUrl, logoUrl]);

  const initials = (name || "WS").trim().slice(0, 2).toUpperCase() || "WS";
  const sizeClass = SIZE_CLASSES[size];

  if (rawSrc) {
    const displaySrc = normalized?.dataUrl || rawSrc;
    const isFullBleed = Boolean(normalized?.isFullBleedIcon);
    const isDarkArt = Boolean(normalized?.isDarkArtwork);

    // Full-bleed colored square icons (e.g. Ahrefs) render edge-to-edge with zero white border.
    // Dark transparent logos get a clean frosted light pill so they remain sharp in dark mode.
    // Colorful transparent logos sit on a subtle neutral glass surface.
    const surfaceClass = isFullBleed
      ? "border-transparent bg-transparent p-0"
      : isDarkArt
        ? "border-slate-200/80 bg-white/95 p-1 dark:border-white/15 dark:bg-white/95"
        : "border-slate-200/80 bg-slate-100/75 p-1 dark:border-white/[0.10] dark:bg-white/[0.08]";

    return (
      <span
        className={`relative flex shrink-0 items-center justify-center overflow-hidden border shadow-xs ${surfaceClass} ${sizeClass} ${className}`}
        title={name}
      >
        <img
          src={displaySrc}
          alt={`${name} logo`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={isFullBleed ? "h-full w-full object-cover" : "h-full w-full object-contain"}
          onError={() => {
            setCandidateIdx((prev) => prev + 1);
          }}
        />
      </span>
    );
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center font-semibold text-white shadow-xs ${sizeClass} ${className}`}
      style={{ backgroundColor: brandColorHex || "#4F6BFF" }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
