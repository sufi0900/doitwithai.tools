"use client";

import React, { useState } from "react";
import { SocialBrandIcon } from "../SocialBrandIcon";
import {
  getAvatarOption,
  type CuratedAvatarOption,
} from "@/lib/studio/team-feed/registry";

/**
 * Renders one of 16 crisp, editorial illustrated persona SVG portraits.
 * Zero external network calls, instant rendering in both Light and Dark themes.
 */
export function IllustratedPersonaSvg({
  option,
  className = "h-full w-full",
}: {
  option: CuratedAvatarOption;
  className?: string;
}) {
  const { backdrop, shirt, skin, hair, accent, style } = option.palette;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft radial backdrop */}
      <rect width="64" height="64" fill={backdrop} />
      <circle cx="52" cy="12" r="14" fill={accent} fillOpacity="0.18" />

      {/* Back hair layer for longer styles */}
      {style === "bob" && (
        <path
          d="M17 30C17 17 23 11 32 11C41 11 47 17 47 30V43C47 45 45 46 43 45H21C19 46 17 45 17 43V30Z"
          fill={hair}
        />
      )}
      {style === "wave" && (
        <path
          d="M16 32C16 17 22 10 32 10C42 10 48 17 48 32C48 39 50 45 46 48H18C14 45 16 39 16 32Z"
          fill={hair}
        />
      )}
      {style === "bun" && (
        <>
          <circle cx="32" cy="10" r="7" fill={hair} />
          <circle cx="32" cy="10" r="3" fill={accent} fillOpacity="0.45" />
        </>
      )}
      {style === "curly" && (
        <>
          <circle cx="20" cy="21" r="7" fill={hair} />
          <circle cx="44" cy="21" r="7" fill={hair} />
          <circle cx="26" cy="14" r="7" fill={hair} />
          <circle cx="38" cy="14" r="7" fill={hair} />
          <circle cx="32" cy="13" r="7" fill={hair} />
        </>
      )}

      {/* Shoulders & shirt */}
      <path
        d="M10 64C12 51 20 45 32 45C44 45 52 51 54 64H10Z"
        fill={shirt}
      />
      {/* Subtle collar / lapel highlight */}
      <path
        d="M25 46L32 54L39 46"
        stroke="#FFFFFF"
        strokeOpacity="0.32"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Neck */}
      <rect x="27.5" y="38" width="9" height="9" rx="4.5" fill={skin} />

      {/* Ears */}
      <circle cx="20" cy="29.5" r="3" fill={skin} />
      <circle cx="44" cy="29.5" r="3" fill={skin} />

      {/* Head */}
      <rect x="20.5" y="16" width="23" height="26" rx="11.5" fill={skin} />

      {/* Top hair styles */}
      {(style === "short" || style === "glasses") && (
        <path
          d="M20 25C20 16.5 25 12 32.5 12C39.5 12 44 16 44 24.5C41 21 36.5 19.5 31 19.5C26 19.5 22.5 21.5 20 25Z"
          fill={hair}
        />
      )}
      {style === "slick" && (
        <path
          d="M20 26C19.5 17 24.5 11.5 33 11.5C40.5 11.5 45 16 44.5 24C41 18.5 33 17.5 25 20.5C22.5 21.5 21 23.5 20 26Z"
          fill={hair}
        />
      )}
      {(style === "bob" || style === "wave" || style === "bun") && (
        <path
          d="M20 25C20.5 16.5 25.5 13 32 13C38.5 13 43.5 16.5 44 25C40 21 36 19 32 19C27.5 19 23.5 21 20 25Z"
          fill={hair}
        />
      )}
      {style === "cap" && (
        <>
          <path
            d="M19 23C19.5 15.5 25 12 32 12C39 12 44.5 15.5 45 23H19Z"
            fill={shirt}
          />
          <path
            d="M18 22.5H48C48 24.5 45 25.5 39 25.5H20C18.5 25.5 18 24 18 22.5Z"
            fill={hair}
          />
        </>
      )}

      {/* Eyes */}
      <circle cx="27.5" cy="28.5" r="1.6" fill="#1E293B" />
      <circle cx="36.5" cy="28.5" r="1.6" fill="#1E293B" />

      {/* Glasses for "glasses" style */}
      {style === "glasses" && (
        <g stroke="#1E293B" strokeWidth="1.5" fill="#FFFFFF" fillOpacity="0.18">
          <rect x="23" y="25.5" width="8.2" height="6" rx="2.4" />
          <rect x="32.8" y="25.5" width="8.2" height="6" rx="2.4" />
          <line x1="31.2" y1="28.3" x2="32.8" y2="28.3" />
        </g>
      )}

      {/* Warm friendly smile */}
      <path
        d="M28.5 34.5C30 36.2 34 36.2 35.5 34.5"
        stroke="#7C2D12"
        strokeOpacity="0.72"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Unified Teammate Avatar Renderer used across Post Cards, Roster Rail, Profile Drawer,
 * Peer Comments, Activation Gate, and Overview Strip.
 *
 * Resolution Priority:
 *  1. `customAvatarUrl` (user-uploaded photo in R2)
 *  2. If `channelSlot` is set AND `avatarKey === "default"` -> Official Social Brand Icon
 *  3. Otherwise -> Crisp illustrated SVG persona from `CURATED_TEAMMATE_AVATARS`
 *
 * Whenever a social specialist uses a custom photo OR illustrated persona, a crisp mini
 * platform badge renders in the bottom-right corner so channel identity stays unmistakable.
 */
export function TeammateAvatar({
  avatarKey,
  customAvatarUrl,
  channelSlot,
  name,
  size = "md",
  isActiveNow,
  showPresenceDot = false,
  className = "",
}: {
  avatarKey: string;
  customAvatarUrl?: string | null;
  channelSlot?: string | null;
  name: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  isActiveNow?: boolean;
  showPresenceDot?: boolean;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === "xs"
      ? { box: "h-6 w-6", icon: 13, badge: "h-3.5 w-3.5", badgeIcon: 9, dot: "h-1.5 w-1.5" }
      : size === "sm"
        ? { box: "h-8 w-8", icon: 15, badge: "h-4 w-4", badgeIcon: 10, dot: "h-2 w-2" }
        : size === "md"
          ? { box: "h-10 w-10", icon: 19, badge: "h-4 w-4", badgeIcon: 10, dot: "h-2.5 w-2.5" }
          : size === "lg"
            ? { box: "h-11 w-11", icon: 21, badge: "h-[18px] w-[18px]", badgeIcon: 11, dot: "h-2.5 w-2.5" }
            : { box: "h-14 w-14", icon: 26, badge: "h-5 w-5", badgeIcon: 12, dot: "h-3 w-3" };

  const hasCustomPhoto = Boolean(customAvatarUrl && !imgFailed);
  const useDefaultSocialIcon =
    !hasCustomPhoto && Boolean(channelSlot) && (!avatarKey || avatarKey === "default");
  const showMiniSocialBadge = Boolean(channelSlot) && !useDefaultSocialIcon;
  const personaOption = getAvatarOption(avatarKey);

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-white dark:border-white/12 dark:bg-[#14171D] ${dims.box} ${className}`}
    >
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full">
        {hasCustomPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={customAvatarUrl!}
            alt={`${name} avatar`}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : useDefaultSocialIcon ? (
          <SocialBrandIcon channel={channelSlot!} size={dims.icon} />
        ) : (
          <IllustratedPersonaSvg option={personaOption} />
        )}
      </span>

      {showMiniSocialBadge && (
        <span
          title={`${channelSlot} Specialist`}
          className={`absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full border border-slate-200 bg-white shadow-xs dark:border-white/15 dark:bg-[#181C24] ${dims.badge}`}
        >
          <SocialBrandIcon channel={channelSlot!} size={dims.badgeIcon} />
        </span>
      )}

      {showPresenceDot && !showMiniSocialBadge && (
        <span
          className={`absolute bottom-0 right-0 rounded-full ring-2 ring-white dark:ring-[#181C24] ${dims.dot} ${
            isActiveNow ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
          }`}
        />
      )}
    </span>
  );
}
