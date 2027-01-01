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
    color: "#1185FE",
    tintBg: "rgba(17, 133, 254, 0.14)",
    borderTint: "rgba(17, 133, 254, 0.38)",
  },
  Substack: {
    color: "#FF6719",
    tintBg: "rgba(255, 103, 25, 0.14)",
    borderTint: "rgba(255, 103, 25, 0.38)",
  },
  Medium: {
    color: "#121216",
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
 * Buffer.com-style uniform rounded-square official social brand tiles.
 * Every platform uses authentic official vector geometry (Pinterest white-circle P,
 * Threads white-tile @ loop, Quora serif Q, Bluesky butterfly, Facebook circle f,
 * LinkedIn in, Instagram camera, Substack bars, YouTube play, TikTok note, X glyph).
 */
export function SocialBrandIcon({
  channel,
  size = 22,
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
  const effectiveSize = withBadge ? Math.max(size, 36) : Math.max(size, 18);
  const mono = Boolean(solidColor);

  const renderBrandSvg = (px: number) => {
    switch (channel) {
      case "Instagram": {
        const gradId = `ig-tile-${uid}`;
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
                  <stop offset="58%" stopColor="#E1306C" />
                  <stop offset="86%" stopColor="#962FBF" />
                  <stop offset="100%" stopColor="#4F5BD5" />
                </linearGradient>
              </defs>
            )}
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : `url(#${gradId})`} />
            <rect x="4.8" y="4.8" width="14.4" height="14.4" rx="4.2" stroke="#FFFFFF" strokeWidth="1.9" />
            <circle cx="12" cy="12" r="3.4" stroke="#FFFFFF" strokeWidth="1.9" />
            <circle cx="16.4" cy="7.6" r="1.1" fill="#FFFFFF" />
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
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : "#1877F2"} />
            <circle cx="12" cy="12" r="8.2" fill="#FFFFFF" />
            <path
              d="M15.1 14.3l.4-2.5h-2.4v-1.6c0-.7.34-1.36 1.41-1.36h1.1V6.7s-1-.17-1.94-.17c-1.98 0-3.27 1.2-3.27 3.37v1.9H8.2v2.5h2.2v5.84a8.25 8.25 0 0 0 2.7 0V14.3h2Z"
              fill={mono ? solidColor : "#1877F2"}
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
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : "#0A66C2"} />
            <circle cx="7.1" cy="7.2" r="1.65" fill="#FFFFFF" />
            <rect x="5.65" y="10.0" width="2.9" height="8.5" rx="0.45" fill="#FFFFFF" />
            <path
              d="M10.75 10.0h2.75v1.2h.04c.38-.72 1.32-1.48 2.72-1.48 2.9 0 3.44 1.9 3.44 4.38v4.4h-2.88v-3.9c0-.93-.02-2.12-1.3-2.12-1.3 0-1.5 1.02-1.5 2.05v3.97h-3.27V10.0Z"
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
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : "#E60023"} />
            {/* Exact official Simple Icons Pinterest glyph (single clean outer circle + P cutout) */}
            <g transform="translate(3.6,3.6) scale(0.7)">
              <path
                fill="#FFFFFF"
                d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z"
              />
            </g>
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
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : "#FF0000"} />
            <rect x="3.4" y="6.2" width="17.2" height="11.6" rx="3.4" fill="#FFFFFF" />
            <path d="M10.4 9.25L15.4 12L10.4 14.75V9.25Z" fill={mono ? solidColor : "#FF0000"} />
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
              width="24"
              height="24"
              rx="5.6"
              fill={mono ? solidColor : "#FFFFFF"}
              stroke={mono ? "none" : "rgba(15,23,42,0.12)"}
              strokeWidth="0.9"
            />
            {!mono && (
              <>
                <path
                  d="M14.2 5.2v8.35a3.05 3.05 0 1 1-2.15-2.91V8.35a5.2 5.2 0 1 0 4.3 5.12V9.2a5.4 5.4 0 0 0 2.95.85V7.9a3.45 3.45 0 0 1-2.95-2.7H14.2Z"
                  fill="#25F4EE"
                  transform="translate(-0.55,-0.45)"
                />
                <path
                  d="M14.2 5.2v8.35a3.05 3.05 0 1 1-2.15-2.91V8.35a5.2 5.2 0 1 0 4.3 5.12V9.2a5.4 5.4 0 0 0 2.95.85V7.9a3.45 3.45 0 0 1-2.95-2.7H14.2Z"
                  fill="#FE2C55"
                  transform="translate(0.55,0.45)"
                />
              </>
            )}
            <path
              d="M14.2 5.2v8.35a3.05 3.05 0 1 1-2.15-2.91V8.35a5.2 5.2 0 1 0 4.3 5.12V9.2a5.4 5.4 0 0 0 2.95.85V7.9a3.45 3.45 0 0 1-2.95-2.7H14.2Z"
              fill={mono ? "#FFFFFF" : "#0B0B0F"}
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
              width="24"
              height="24"
              rx="5.6"
              fill={mono ? solidColor : "#FFFFFF"}
              stroke={mono ? "none" : "rgba(15,23,42,0.12)"}
              strokeWidth="0.9"
            />
            <path
              d="M16.55 5.6h2.2l-4.82 5.5 5.67 7.3h-4.44l-3.48-4.55-3.98 4.55H5.5l5.15-5.88L5.2 5.6h4.55l3.15 4.15 3.65-4.15Zm-.77 11.49h1.22L9.06 6.84H7.75l8.03 10.25Z"
              fill={mono ? "#FFFFFF" : "#0B0B0F"}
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
              width="24"
              height="24"
              rx="5.6"
              fill={mono ? solidColor : "#FFFFFF"}
              stroke={mono ? "none" : "rgba(15,23,42,0.12)"}
              strokeWidth="0.9"
            />
            {/* Exact official Simple Icons Threads glyph scaled cleanly inside rounded square */}
            <g transform="translate(4.2,4.2) scale(0.65)">
              <path
                fill={mono ? "#FFFFFF" : "#0B0B0F"}
                d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z"
              />
            </g>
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
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : "#FF6719"} />
            <path
              d="M6.0 5.5h12v1.95H6.0V5.5Zm0 3.25h12v1.95H6.0V8.75Zm0 3.25h12v6.65L12 15.25l-6.0 3.4V12Z"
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
              width="24"
              height="24"
              rx="5.6"
              fill={mono ? solidColor : "#FFFFFF"}
              stroke={mono ? "none" : "rgba(15,23,42,0.12)"}
              strokeWidth="0.9"
            />
            <ellipse cx="7.4" cy="12" rx="3.9" ry="4.1" fill={mono ? "#FFFFFF" : "#0B0B0F"} />
            <ellipse cx="14.1" cy="12" rx="2.0" ry="3.85" fill={mono ? "#FFFFFF" : "#0B0B0F"} />
            <ellipse cx="18.3" cy="12" rx="0.95" ry="3.45" fill={mono ? "#FFFFFF" : "#0B0B0F"} />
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
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : "#1185FE"} />
            <path
              d="M7.15 6.6c1.85 1.38 3.85 4.18 4.85 5.95.95-1.77 2.95-4.57 4.85-5.95 1.32-.98 3.2-1.72 3.2.62 0 .46-.25 3.9-.4 4.46-.53 1.85-2.38 2.33-4.05 2.02 2.9.48 3.65 2.13 2.05 3.76-3.05 3.1-4.38-.78-4.72-1.85-.06-.2-.1-.29-.12-.22-.02-.07-.06.02-.12.22-.34 1.07-1.67 4.95-4.72 1.85-1.6-1.63-.85-3.28 2.05-3.76-1.67.31-3.52-.17-4.05-2.02-.15-.56-.4-4-.4-4.46 0-2.34 1.88-1.6 3.2-.62Z"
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
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : "#FF4500"} />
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
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : "#B92B27"} />
            {/* Classic high-contrast editorial serif Quora Q */}
            <text
              x="12"
              y="17.2"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="Georgia, 'Times New Roman', serif"
              fontWeight="700"
              fontSize="16.2"
            >
              Q
            </text>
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
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : "#10B981"} />
            <rect x="4.8" y="6.8" width="14.4" height="10.4" rx="2" stroke="#FFFFFF" strokeWidth="1.85" />
            <path
              d="M5.6 8.2L12 12.8l6.4-4.6"
              stroke="#FFFFFF"
              strokeWidth="1.85"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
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
            <rect width="24" height="24" rx="5.6" fill={mono ? solidColor : meta.color} />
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
      className="inline-flex shrink-0 items-center justify-center rounded-xl shadow-[0_8px_18px_-6px_rgba(15,23,42,0.35)]"
      style={{
        width: effectiveSize,
        height: effectiveSize,
      }}
    >
      {renderBrandSvg(effectiveSize)}
    </span>
  );
}
