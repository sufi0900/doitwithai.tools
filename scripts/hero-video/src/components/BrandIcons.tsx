import React from "react";

export type SocialChannelId =
  | "LinkedIn"
  | "X"
  | "TikTok"
  | "YouTube"
  | "Instagram"
  | "Facebook"
  | "Pinterest"
  | "Reddit"
  | "Quora"
  | "Email";

export interface SocialPlatformSpec {
  channel: SocialChannelId;
  label: string;
  format: string;
  color: string;
  tintBg: string;
  borderTint: string;
  gradientCss?: string;
}

export const SOCIAL_PLATFORMS: SocialPlatformSpec[] = [
  {
    channel: "LinkedIn",
    label: "LinkedIn",
    format: "Carousel + Post",
    color: "#0A66C2",
    tintBg: "rgba(10, 102, 194, 0.16)",
    borderTint: "rgba(10, 102, 194, 0.45)",
  },
  {
    channel: "X",
    label: "X",
    format: "7-Tweet Thread",
    color: "#1D9BF0",
    tintBg: "rgba(29, 155, 240, 0.15)",
    borderTint: "rgba(29, 155, 240, 0.42)",
  },
  {
    channel: "TikTok",
    label: "TikTok",
    format: "45s Script",
    color: "#FE2C55",
    tintBg: "rgba(254, 44, 85, 0.14)",
    borderTint: "rgba(254, 44, 85, 0.42)",
    gradientCss: "linear-gradient(135deg, #25F4EE 0%, #111827 48%, #FE2C55 100%)",
  },
  {
    channel: "YouTube",
    label: "YouTube",
    format: "Video Script + Shorts",
    color: "#FF0000",
    tintBg: "rgba(255, 0, 0, 0.15)",
    borderTint: "rgba(255, 0, 0, 0.42)",
  },
  {
    channel: "Instagram",
    label: "Instagram",
    format: "4:5 Visual Pack",
    color: "#E1306C",
    tintBg: "rgba(225, 48, 108, 0.15)",
    borderTint: "rgba(225, 48, 108, 0.42)",
    gradientCss: "linear-gradient(135deg, #F58529 0%, #DD2A7B 55%, #8134AF 100%)",
  },
  {
    channel: "Facebook",
    label: "Facebook",
    format: "Group Story",
    color: "#1877F2",
    tintBg: "rgba(24, 119, 242, 0.15)",
    borderTint: "rgba(24, 119, 242, 0.42)",
  },
  {
    channel: "Pinterest",
    label: "Pinterest",
    format: "2:3 SEO Pin",
    color: "#E60023",
    tintBg: "rgba(230, 0, 35, 0.15)",
    borderTint: "rgba(230, 0, 35, 0.42)",
  },
  {
    channel: "Reddit",
    label: "Reddit",
    format: "AMA Breakdown",
    color: "#FF4500",
    tintBg: "rgba(255, 69, 0, 0.15)",
    borderTint: "rgba(255, 69, 0, 0.42)",
  },
  {
    channel: "Quora",
    label: "Quora",
    format: "Expert Answer",
    color: "#B92B27",
    tintBg: "rgba(185, 43, 39, 0.15)",
    borderTint: "rgba(185, 43, 39, 0.42)",
  },
  {
    channel: "Email",
    label: "Email",
    format: "Newsletter Brief",
    color: "#10B981",
    tintBg: "rgba(16, 185, 129, 0.15)",
    borderTint: "rgba(16, 185, 129, 0.42)",
  },
];

export const OfficialBrandSvg: React.FC<{
  channel: SocialChannelId;
  size?: number;
  color?: string;
}> = ({ channel, size = 22, color = "#FFFFFF" }) => {
  switch (channel) {
    case "Instagram":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke={color} strokeWidth="2.1" />
          <circle cx="12" cy="12" r="4.3" stroke={color} strokeWidth="2.1" />
          <circle cx="17.5" cy="6.5" r="1.4" fill={color} />
        </svg>
      );
    case "Facebook":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M14.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H8.4V13h2.7v8h3.4Z"
            fill={color}
          />
        </svg>
      );
    case "LinkedIn":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect x="2.5" y="2.5" width="19" height="19" rx="4" stroke={color} strokeWidth="2" />
          <circle cx="7.8" cy="8.2" r="1.35" fill={color} />
          <rect x="6.7" y="10.8" width="2.2" height="6.8" rx="0.6" fill={color} />
          <path
            d="M11.2 10.8h2.1v1c.5-.7 1.3-1.2 2.4-1.2 1.9 0 3.1 1.2 3.1 3.5v3.5h-2.2v-3.2c0-1.1-.5-1.8-1.5-1.8-1 0-1.7.7-1.7 1.8v3.2h-2.2v-6.8Z"
            fill={color}
          />
        </svg>
      );
    case "X":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M18.2 3.5h3l-6.6 7.5 7.7 9.5h-6l-4.7-6.1-5.4 6.1H3.1l7-8-7.4-9h6.2l4.2 5.5 5.1-5.5Zm-1.1 15.2h1.7L8 5.2H6.2l10.9 13.5Z"
            fill={color}
          />
        </svg>
      );
    case "Pinterest":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth="2" />
          <path
            d="M10.4 18.8c-.2-1 .1-2.2.5-3.4l.8-3.3s-.2-.4-.2-1c0-1 .6-1.7 1.3-1.7.6 0 .9.5.9 1 0 .6-.4 1.6-.6 2.5-.2.7.4 1.3 1.1 1.3 1.3 0 2.3-1.4 2.3-3.4 0-1.8-1.3-3-3.1-3-2.1 0-3.4 1.6-3.4 3.2 0 .6.2 1.3.5 1.7.1.1.1.2.1.3l-.2.8c0 .1-.1.2-.3.1-1-.5-1.6-1.9-1.6-3.1 0-2.5 1.8-4.8 5.3-4.8 2.8 0 4.9 2 4.9 4.6 0 2.8-1.7 5-4.1 5-.8 0-1.6-.4-1.8-.9l-.5 2c-.2.7-.7 1.5-1.1 2l-.9-.9Z"
            fill={color}
          />
        </svg>
      );
    case "YouTube":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect x="2" y="4.8" width="20" height="14.4" rx="4.2" stroke={color} strokeWidth="2" />
          <path d="M10 9.1L15.8 12 10 14.9V9.1Z" fill={color} />
        </svg>
      );
    case "TikTok":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M14.8 3.5v10.2a3.8 3.8 0 1 1-2.8-3.67V7.4a6.4 6.4 0 1 0 5.4 6.3V8.6a6.8 6.8 0 0 0 3.6 1.05V7.1a4.3 4.3 0 0 1-3.6-3.6h-2.6Z"
            fill={color}
          />
        </svg>
      );
    case "Reddit":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="13.5" r="7" stroke={color} strokeWidth="2" />
          <path d="M12 6.5l1.5-3.3 3.2.8" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="9.6" cy="13" r="1" fill={color} />
          <circle cx="14.4" cy="13" r="1" fill={color} />
          <path d="M9.7 16c.7.6 1.5.9 2.3.9s1.6-.3 2.3-.9" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "Quora":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="11.5" cy="11.2" r="7.2" stroke={color} strokeWidth="2.1" />
          <path d="M14.2 14.8l4.3 4.7" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "Email":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect x="2.5" y="4.5" width="19" height="15" rx="3" stroke={color} strokeWidth="2" />
          <path
            d="M3.5 6.5L12 13l8.5-6.5"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};
