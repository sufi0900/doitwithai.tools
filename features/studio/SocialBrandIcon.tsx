"use client";

import React, { useId } from "react";

export interface SocialBrandStyleMeta {
  color: string;
  tintBg: string;
  borderTint: string;
  gradientCss?: string;
}

export const SOCIAL_BRAND_META: Record<string, SocialBrandStyleMeta> = {
  Instagram: {
    color: "#E1306C",
    tintBg: "rgba(225, 48, 108, 0.14)",
    borderTint: "rgba(225, 48, 108, 0.38)",
    gradientCss:
      "linear-gradient(135deg, #FEDA75 0%, #FA7E1E 28%, #D62976 62%, #962FBF 85%, #4F5BD5 100%)",
  },
  Facebook: {
    color: "#1877F2",
    tintBg: "rgba(24, 119, 242, 0.14)",
    borderTint: "rgba(24, 119, 242, 0.38)",
  },
  LinkedIn: {
    color: "#0A66C2",
    tintBg: "rgba(10, 102, 194, 0.16)",
    borderTint: "rgba(10, 102, 194, 0.42)",
  },
  X: {
    color: "#0F1419",
    tintBg: "rgba(15, 20, 25, 0.14)",
    borderTint: "rgba(148, 163, 184, 0.35)",
  },
  Pinterest: {
    color: "#E60023",
    tintBg: "rgba(230, 0, 35, 0.14)",
    borderTint: "rgba(230, 0, 35, 0.38)",
  },
  YouTube: {
    color: "#FF0000",
    tintBg: "rgba(255, 0, 0, 0.14)",
    borderTint: "rgba(255, 0, 0, 0.38)",
  },
  TikTok: {
    color: "#111116",
    tintBg: "rgba(254, 44, 85, 0.14)",
    borderTint: "rgba(254, 44, 85, 0.38)",
  },
  Threads: {
    color: "#111116",
    tintBg: "rgba(148, 163, 184, 0.16)",
    borderTint: "rgba(148, 163, 184, 0.38)",
  },
  Reddit: {
    color: "#FF4500",
    tintBg: "rgba(255, 69, 0, 0.14)",
    borderTint: "rgba(255, 69, 0, 0.38)",
  },
  Quora: {
    color: "#B92B27",
    tintBg: "rgba(185, 43, 39, 0.14)",
    borderTint: "rgba(185, 43, 39, 0.38)",
  },
  Email: {
    color: "#10B981",
    tintBg: "rgba(16, 185, 129, 0.14)",
    borderTint: "rgba(16, 185, 129, 0.38)",
  },
  Bluesky: {
    color: "#0085FF",
    tintBg: "rgba(0, 133, 255, 0.14)",
    borderTint: "rgba(0, 133, 255, 0.38)",
  },
  Substack: {
    color: "#FF6719",
    tintBg: "rgba(255, 103, 25, 0.14)",
    borderTint: "rgba(255, 103, 25, 0.38)",
  },
  Medium: {
    color: "#121212",
    tintBg: "rgba(148, 163, 184, 0.16)",
    borderTint: "rgba(148, 163, 184, 0.35)",
  },
  All: {
    color: "#3B5BDB",
    tintBg: "rgba(59, 91, 219, 0.14)",
    borderTint: "rgba(59, 91, 219, 0.38)",
  },
};

export function getSocialBrandMeta(channel: string): SocialBrandStyleMeta {
  return SOCIAL_BRAND_META[channel] || SOCIAL_BRAND_META.All!;
}

/**
 * Official Full-Color Filled Brand Icons (Buffer / Ahrefs / Linear grade).
 * Every platform renders its authentic filled brand container + crisp vector mark
 * so Pinterest, LinkedIn, Instagram, YouTube, TikTok, Facebook, Substack, Bluesky,
 * Threads, X, Medium, Reddit, and Quora are immediately recognizable at any size.
 */
export function SocialBrandIcon({
  channel,
  size = 18,
  className = "",
  withBadge = false,
  solidColor,
}: {
  channel: string;
  size?: number;
  className?: string;
  withBadge?: boolean;
  solidColor?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const meta = getSocialBrandMeta(channel);
  const effectiveSize = withBadge ? Math.max(size + 14, 34) : Math.max(size, 16);
  const mono = Boolean(solidColor);

  const renderBrandSvg = (px: number) => {
    switch (channel) {
      case "Instagram": {
        const gradId = `ig-grad-${uid}`;
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            {!mono && (
              <defs>
                <linearGradient id={gradId} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FEDA75" />
                  <stop offset="28%" stopColor="#FA7E1E" />
                  <stop offset="60%" stopColor="#D62976" />
                  <stop offset="85%" stopColor="#962FBF" />
                  <stop offset="100%" stopColor="#4F5BD5" />
                </linearGradient>
              </defs>
            )}
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="6"
              fill={mono ? solidColor : `url(#${gradId})`}
            />
            <rect
              x="5.3"
              y="5.3"
              width="13.4"
              height="13.4"
              rx="4"
              stroke="#FFFFFF"
              strokeWidth="1.8"
            />
            <circle cx="12" cy="12" r="3.2" stroke="#FFFFFF" strokeWidth="1.8" />
            <circle cx="16.1" cy="7.9" r="1.05" fill="#FFFFFF" />
          </svg>
        );
      }

      case "Facebook":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <circle cx="12" cy="12" r="11" fill={mono ? solidColor : "#1877F2"} />
            <path
              d="M15.15 15.25l.47-3.07h-2.95v-2c0-.84.41-1.66 1.73-1.66h1.34V5.9s-1.22-.21-2.38-.21c-2.43 0-4.01 1.47-4.01 4.14v2.35H6.65v3.07h2.7v7.42c.54.09 1.1.13 1.67.13s1.13-.04 1.65-.13v-7.42h2.48Z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case "LinkedIn":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="5"
              fill={mono ? solidColor : "#0A66C2"}
            />
            <circle cx="7.2" cy="7.3" r="1.65" fill="#FFFFFF" />
            <rect x="5.75" y="10.2" width="2.9" height="8.5" rx="0.5" fill="#FFFFFF" />
            <path
              d="M10.8 10.2h2.75v1.18h.04c.38-.72 1.32-1.48 2.72-1.48 2.91 0 3.45 1.91 3.45 4.4v4.4h-2.88v-3.9c0-.93-.02-2.13-1.3-2.13-1.3 0-1.5 1.02-1.5 2.06v3.97H10.8v-8.5Z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case "Pinterest":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <circle cx="12" cy="12" r="11" fill={mono ? solidColor : "#E60023"} />
            <path
              d="M12.22 5.2c-3.75 0-5.82 2.48-5.82 5.18 0 1.25.67 2.81 1.75 3.31.16.08.25.04.29-.12.03-.12.18-.74.25-1.02.02-.09.01-.17-.06-.26-.36-.43-.64-1.22-.64-1.96 0-1.89 1.44-3.72 3.89-3.72 2.12 0 3.6 1.44 3.6 3.51 0 2.34-1.18 3.96-2.72 3.96-.85 0-1.49-.7-1.28-1.56.24-1.03.72-2.14.72-2.88 0-.66-.36-1.22-1.09-1.22-.86 0-1.56.89-1.56 2.09 0 .76.26 1.28.26 1.28l-1.04 4.4c-.27 1.15-.02 2.57.01 2.71.02.09.11.11.17.04.09-.11 1.19-1.56 1.56-2.99.11-.42.63-2.46.63-2.46.32.6 1.24 1.12 2.22 1.12 2.92 0 4.91-2.66 4.91-6.22 0-2.69-2.29-5.19-5.85-5.19Z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case "YouTube":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="3.5"
              width="22"
              height="17"
              rx="5"
              fill={mono ? solidColor : "#FF0000"}
            />
            <path d="M9.8 8.6L16.2 12L9.8 15.4V8.6Z" fill="#FFFFFF" />
          </svg>
        );

      case "TikTok":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="5.5"
              fill={mono ? solidColor : "#111116"}
              stroke={mono ? "none" : "rgba(255,255,255,0.14)"}
              strokeWidth="0.8"
            />
            {!mono && (
              <>
                <path
                  d="M14.3 5.2v8.4a3.1 3.1 0 1 1-2.2-2.96V8.4a5.3 5.3 0 1 0 4.4 5.22V9.3a5.5 5.5 0 0 0 3 .86V7.95a3.5 3.5 0 0 1-3-2.75h-2.2Z"
                  fill="#25F4EE"
                  transform="translate(-0.7,-0.55)"
                />
                <path
                  d="M14.3 5.2v8.4a3.1 3.1 0 1 1-2.2-2.96V8.4a5.3 5.3 0 1 0 4.4 5.22V9.3a5.5 5.5 0 0 0 3 .86V7.95a3.5 3.5 0 0 1-3-2.75h-2.2Z"
                  fill="#FE2C55"
                  transform="translate(0.65,0.55)"
                />
              </>
            )}
            <path
              d="M14.3 5.2v8.4a3.1 3.1 0 1 1-2.2-2.96V8.4a5.3 5.3 0 1 0 4.4 5.22V9.3a5.5 5.5 0 0 0 3 .86V7.95a3.5 3.5 0 0 1-3-2.75h-2.2Z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case "X":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="5.5"
              fill={mono ? solidColor : "#0F1419"}
              stroke={mono ? "none" : "rgba(255,255,255,0.16)"}
              strokeWidth="0.8"
            />
            <path
              d="M16.6 5.6h2.25l-4.92 5.62 5.79 7.18h-4.53l-3.55-4.64-4.06 4.64H5.33l5.26-6.01-5.56-6.79h4.65l3.21 4.24 3.71-4.24Zm-.79 11.49h1.25L8.96 6.84H7.62l8.19 10.25Z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case "Threads":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="5.5"
              fill={mono ? solidColor : "#121218"}
              stroke={mono ? "none" : "rgba(255,255,255,0.16)"}
              strokeWidth="0.8"
            />
            <path
              d="M16.25 11.05c-.12-.06-.25-.11-.38-.16-.22-2.22-1.45-3.49-3.67-3.5-1.48-.01-2.66.62-3.28 1.66l1.36.93c.42-.64 1.15-.97 1.92-.96 1.12.01 1.85.56 2.02 1.65-.63-.11-1.3-.14-2-.1-2.01.11-3.3 1.27-3.22 2.89.04.86.45 1.61 1.14 2.11.6.44 1.38.65 2.19.6 1.07-.06 1.92-.47 2.51-1.22.46-.58.75-1.34.86-2.29.53.32.92.75 1.14 1.27.38.9.4 2.38-.78 3.55-1.05 1.04-2.32 1.49-4.22 1.51-2.12-.02-3.72-.7-4.76-2.03-.98-1.25-1.49-3.04-1.51-5.32.02-2.28.53-4.07 1.51-5.32 1.04-1.33 2.64-2.01 4.76-2.03 2.13.02 3.76.7 4.84 2.04.52.65.91 1.43 1.16 2.33l1.52-.4c-.31-1.15-.8-2.14-1.48-2.98-1.37-1.69-3.39-2.56-6.03-2.58h-.02c-2.63.02-4.63.89-5.95 2.58C5.67 6.99 5.02 9.1 5 11.65v.02c.02 2.55.67 4.66 1.92 6.27 1.32 1.69 3.32 2.56 5.95 2.58h.02c2.33-.02 4-.63 5.36-1.97 1.78-1.76 1.72-3.97 1.13-5.33-.41-.96-1.21-1.73-2.13-2.17Zm-3.98 3.53c-.9.05-1.83-.35-1.87-1.21-.03-.64.46-1.34 1.94-1.43.17-.01.34-.02.51-.02.54 0 1.05.05 1.51.16-.17 2.12-1.18 2.44-2.09 2.5Z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case "Substack":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="5.5"
              fill={mono ? solidColor : "#FF6719"}
            />
            <path
              d="M6.2 5.7h11.6v1.9H6.2V5.7Zm0 3.2h11.6v1.9H6.2V8.9Zm0 3.2h11.6v6.5L12 15.35 6.2 18.6v-6.5Z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case "Medium":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="5.5"
              fill={mono ? solidColor : "#121216"}
              stroke={mono ? "none" : "rgba(255,255,255,0.16)"}
              strokeWidth="0.8"
            />
            <ellipse cx="7.4" cy="12" rx="3.9" ry="4.1" fill="#FFFFFF" />
            <ellipse cx="14.1" cy="12" rx="2.0" ry="3.85" fill="#FFFFFF" />
            <ellipse cx="18.3" cy="12" rx="0.95" ry="3.45" fill="#FFFFFF" />
          </svg>
        );

      case "Bluesky":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="5.5"
              fill={mono ? solidColor : "#0085FF"}
            />
            <path
              d="M7.2 6.5c1.85 1.38 3.85 4.18 4.8 5.95.95-1.77 2.95-4.57 4.8-5.95 1.32-.98 3.2-1.72 3.2.62 0 .46-.25 3.9-.4 4.46-.53 1.85-2.38 2.33-4.05 2.02 2.9.48 3.65 2.13 2.05 3.76-3.05 3.1-4.38-.78-4.72-1.85-.06-.2-.1-.29-.12-.22-.02-.07-.06.02-.12.22-.34 1.07-1.67 4.95-4.72 1.85-1.6-1.63-.85-3.28 2.05-3.76-1.67.31-3.52-.17-4.05-2.02-.15-.56-.4-4-.4-4.46 0-2.34 1.88-1.6 3.2-.62Z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case "Reddit":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <circle cx="12" cy="12" r="11" fill={mono ? solidColor : "#FF4500"} />
            <path
              d="M17.8 12.1a1.55 1.55 0 0 0-2.6-1.13 7.6 7.6 0 0 0-3.1-.88l.53-2.5 1.74.37a1.1 1.1 0 1 0 .14-.64l-1.95-.41a.32.32 0 0 0-.38.25l-.59 2.78a7.6 7.6 0 0 0-3.13.88 1.55 1.55 0 1 0-1.7 2.53 3.1 3.1 0 0 0-.04.47c0 2.38 2.76 4.3 6.18 4.3 3.42 0 6.18-1.92 6.18-4.3 0-.16-.01-.32-.04-.47a1.55 1.55 0 0 0 .86-1.25Z"
              fill="#FFFFFF"
            />
            <circle cx="9.7" cy="13.2" r="0.95" fill={mono ? "#111" : "#FF4500"} />
            <circle cx="14.3" cy="13.2" r="0.95" fill={mono ? "#111" : "#FF4500"} />
            <path
              d="M9.7 15.5c.65.5 1.45.75 2.3.75s1.65-.25 2.3-.75"
              stroke={mono ? "#111" : "#FF4500"}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        );

      case "Quora":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="5.5"
              fill={mono ? solidColor : "#B92B27"}
            />
            <path
              d="M12.1 5.6c-3.45 0-6.1 2.48-6.1 5.85 0 3.32 2.62 5.75 6.02 5.75.7 0 1.38-.1 2.01-.32.56.78 1.24 1.52 2.35 1.52.8 0 1.42-.38 1.72-.94l-.68-.86c-.2.22-.42.34-.7.34-.5 0-.86-.44-1.24-1.08 1.62-1.06 2.67-2.77 2.67-4.41 0-3.37-2.62-5.85-6.05-5.85Zm0 9.65c-1.88 0-3.22-1.56-3.22-3.8 0-2.25 1.34-3.85 3.22-3.85 1.88 0 3.2 1.6 3.2 3.85 0 1.18-.38 2.2-1.01 2.9-.53-.67-1.18-1.14-2.06-1.14-.72 0-1.32.34-1.7.82l.68.82c.25-.22.52-.32.8-.32.42 0 .74.26 1.07.72h-.98Z"
              fill="#FFFFFF"
            />
          </svg>
        );

      case "Email":
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="5.5"
              fill={mono ? solidColor : "#10B981"}
            />
            <rect x="5" y="7" width="14" height="10" rx="2" stroke="#FFFFFF" strokeWidth="1.8" />
            <path d="M5.8 8.3L12 12.8l6.2-4.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      default:
        return (
          <svg
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 ${className}`}
          >
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="5.5"
              fill={mono ? solidColor : meta.color}
            />
            <circle cx="16.2" cy="7.2" r="2" fill="#FFFFFF" />
            <circle cx="7.8" cy="12" r="2" fill="#FFFFFF" />
            <circle cx="16.2" cy="16.8" r="2" fill="#FFFFFF" />
            <path
              d="M9.6 11l4.8-2.8m-4.8 4.8 4.8 2.8"
              stroke="#FFFFFF"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        );
    }
  };

  if (!withBadge) {
    return renderBrandSvg(effectiveSize);
  }

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-xl shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)]"
      style={{
        width: effectiveSize,
        height: effectiveSize,
      }}
    >
      {renderBrandSvg(effectiveSize)}
    </span>
  );
}
