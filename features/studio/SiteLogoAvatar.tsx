"use client";

import React, { useEffect, useState } from "react";

export interface SiteLogoAvatarProps {
  name: string;
  logoUrl?: string | null;
  logoDataUrl?: string | null;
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
 * Displays a connected website's real extracted or uploaded brand logo inside a crisp
 * rounded badge, automatically falling back to a 2-letter brand-colored monogram if
 * no logo is available or if the remote URL fails to load.
 */
export function SiteLogoAvatar({
  name,
  logoUrl,
  logoDataUrl,
  brandColorHex,
  size = "md",
  className = "",
}: SiteLogoAvatarProps) {
  const primarySrc = (logoDataUrl || "").trim() || (logoUrl || "").trim() || "";
  const fallbackSrc =
    logoDataUrl && logoUrl && logoUrl.trim() !== primarySrc ? logoUrl.trim() : "";

  const [activeSrc, setActiveSrc] = useState(primarySrc);
  const [failed, setFailed] = useState(!primarySrc);

  useEffect(() => {
    setActiveSrc(primarySrc);
    setFailed(!primarySrc);
  }, [primarySrc]);

  const initials = (name || "WS").trim().slice(0, 2).toUpperCase() || "WS";
  const sizeClass = SIZE_CLASSES[size];

  if (!failed && activeSrc) {
    return (
      <span
        className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-slate-200/80 bg-white p-1 shadow-xs dark:border-white/15 dark:bg-white/95 ${sizeClass} ${className}`}
        title={name}
      >
        <img
          src={activeSrc}
          alt={`${name} logo`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
          onError={() => {
            if (fallbackSrc && activeSrc !== fallbackSrc) {
              setActiveSrc(fallbackSrc);
            } else {
              setFailed(true);
            }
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
