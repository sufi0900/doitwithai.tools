"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  FileText,
  Mail,
  Pause,
  Play,
  Share2,
} from "lucide-react";

type ChannelId =
  | "linkedin"
  | "x"
  | "tiktok"
  | "youtube"
  | "instagram"
  | "facebook"
  | "pinterest"
  | "reddit"
  | "quora"
  | "email";

interface RadialChannel {
  id: ChannelId;
  name: string;
  brandBg: string;
  brandGlow: string;
  format: string;
  xPct: number;
  yPct: number;
  preview: string;
}

// 10 nodes placed on a mathematically true circle (radius = 40 around center 50, 50, 36° apart)
const RADIAL_CHANNELS: RadialChannel[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    brandBg: "linear-gradient(135deg, #0A66C2, #004182)",
    brandGlow: "rgba(10, 102, 194, 0.42)",
    format: "Carousel + Post",
    xPct: 50,
    yPct: 10,
    preview:
      "6-slide authority carousel + executive hook grounded directly in your Brand DNA and article data.",
  },
  {
    id: "x",
    name: "X",
    brandBg: "linear-gradient(135deg, #0F172A, #1E293B)",
    brandGlow: "rgba(82, 113, 255, 0.36)",
    format: "5-Tweet Thread",
    xPct: 73.5,
    yPct: 17.6,
    preview:
      "1/ Stop counting meta description characters — Google truncates by pixel width. Here is the 2027 breakdown.",
  },
  {
    id: "tiktok",
    name: "TikTok",
    brandBg: "linear-gradient(135deg, #111827, #000000)",
    brandGlow: "rgba(236, 72, 153, 0.38)",
    format: "60s Hook Script",
    xPct: 88,
    yPct: 37.6,
    preview:
      "[0:00 Hook] Your guide ranks #4 — here is why searchers skip the click and how to fix it in 90 seconds.",
  },
  {
    id: "youtube",
    name: "YouTube",
    brandBg: "linear-gradient(135deg, #FF0000, #CC0000)",
    brandGlow: "rgba(255, 0, 0, 0.38)",
    format: "Video Script + Shorts",
    xPct: 88,
    yPct: 62.4,
    preview:
      "Chapter-structured video outline + 45-second Shorts breakdown ready to record with visual cues.",
  },
  {
    id: "instagram",
    name: "Instagram",
    brandBg: "linear-gradient(135deg, #F58529 0%, #DD2A7B 52%, #8134AF 100%)",
    brandGlow: "rgba(221, 42, 123, 0.42)",
    format: "4:5 Visual Pack",
    xPct: 73.5,
    yPct: 82.4,
    preview:
      "5 branded carousel slides with WCAG alt text, hook cover headline, and curated caption hashtags.",
  },
  {
    id: "facebook",
    name: "Facebook",
    brandBg: "linear-gradient(135deg, #1877F2, #0C5DC7)",
    brandGlow: "rgba(24, 119, 242, 0.42)",
    format: "Group Story",
    xPct: 50,
    yPct: 90,
    preview:
      "Conversational takeaway post tailored for niche founder, agency, and marketer communities.",
  },
  {
    id: "pinterest",
    name: "Pinterest",
    brandBg: "linear-gradient(135deg, #E60023, #BD001D)",
    brandGlow: "rgba(230, 0, 35, 0.40)",
    format: "2:3 SEO Pin",
    xPct: 26.5,
    yPct: 82.4,
    preview:
      "1000×1500 vertical checklist pin auto-styled with your article headline and keyword-rich description.",
  },
  {
    id: "reddit",
    name: "Reddit",
    brandBg: "linear-gradient(135deg, #FF4500, #D93A00)",
    brandGlow: "rgba(255, 69, 0, 0.40)",
    format: "375w Breakdown",
    xPct: 12,
    yPct: 62.4,
    preview:
      "Value-first text teardown with zero promotional fluff built specifically for SEO and SaaS subreddits.",
  },
  {
    id: "quora",
    name: "Quora",
    brandBg: "linear-gradient(135deg, #B92B27, #96201D)",
    brandGlow: "rgba(185, 43, 39, 0.40)",
    format: "Expert Answer",
    xPct: 12,
    yPct: 37.6,
    preview:
      "Direct, citable expert answer anchored cleanly back to your pillar guide for long-tail discovery.",
  },
  {
    id: "email",
    name: "Email",
    brandBg: "linear-gradient(135deg, #10B981, #059669)",
    brandGlow: "rgba(16, 185, 129, 0.40)",
    format: "Newsletter Brief",
    xPct: 26.5,
    yPct: 17.6,
    preview:
      "Subject line + preview text + skimmable newsletter digest ready to paste into your email tool.",
  },
];

function OfficialChannelLogo({
  id,
  className = "h-4 w-4",
}: {
  id: ChannelId;
  className?: string;
}) {
  switch (id) {
    case "linkedin":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      );
    case "x":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
        </svg>
      );
    case "youtube":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case "instagram":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.772 1.691 4.974 4.974.058 1.265.069 1.645.069 4.849 0 3.204-.012 3.584-.069 4.849-.202 3.283-1.722 4.834-4.974 4.974-1.265.058-1.645.069-4.849.069s-3.585-.012-4.849-.069c-3.252-.148-4.773-1.691-4.974-4.974-.058-1.265-.069-1.645-.069-4.849s.012-3.584.069-4.849c.202-3.283 1.722-4.834 4.974-4.974 1.265-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      );
    case "facebook":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      );
    case "pinterest":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24c6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001 12.017.001z" />
        </svg>
      );
    case "reddit":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" />
        </svg>
      );
    case "quora":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.738 17.59c-.666-1.358-1.572-2.705-3.133-2.705-.423 0-.805.095-1.158.234l-.657-1.288c.64-.558 1.529-.95 2.675-.95 1.988 0 3.214 1.158 4.027 2.596.956-1.262 1.448-3.09 1.448-5.236 0-4.38-1.622-7.436-4.706-7.436-3.112 0-4.737 3.056-4.737 7.436 0 4.354 1.625 7.41 4.737 7.41.522 0 1.023-.073 1.504-.061zm5.822 3.314c-.666 1.38-2.067 2.496-3.938 2.496-2.203 0-3.575-1.276-4.53-3.226-4.63-.436-8.092-3.966-8.092-9.933C2 4.34 6.265 0 11.234 0c4.996 0 9.261 4.34 9.261 10.241 0 3.748-1.68 6.827-4.462 8.477.523.82 1.076 1.375 1.842 1.375.792 0 1.245-.58 1.454-1.345l1.231.34c-.163.68-.395 1.298-.999 1.816z" />
        </svg>
      );
    case "email":
      return <Mail className={className} aria-hidden="true" />;
  }
}

export default function HomeSocialDistributionHub() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.25 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHubHovered, setIsHubHovered] = useState(false);

  const selected = RADIAL_CHANNELS[activeIdx];

  // Continuous clockwise rotation across all 10 channels
  useEffect(() => {
    if (!inView || isPaused || isHubHovered || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % RADIAL_CHANNELS.length);
    }, 2800);

    return () => window.clearInterval(timer);
  }, [inView, isPaused, isHubHovered, prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="social-distribution-hub"
      aria-labelledby="home-distribution-heading"
      className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8 lg:p-10 dark:border-slate-800 dark:bg-[#0B1222]"
    >
      <style>{`
        @keyframes socialAmbientPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(82, 113, 255, 0.16); }
          50% { box-shadow: 0 0 0 6px rgba(82, 113, 255, 0); }
        }
        @keyframes socialCenterRing {
          0% { transform: translate(-50%, -50%) scale(0.95); opacity: 0.55; }
          100% { transform: translate(-50%, -50%) scale(1.65); opacity: 0; }
        }
        @keyframes socialDashFlow {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -10.8; }
        }
        .social-node-pulse {
          animation: socialAmbientPulse 3.2s ease-in-out infinite;
        }
        .social-center-ring {
          animation: socialCenterRing 2.6s ease-out infinite;
        }
        .social-spoke-dash {
          animation: socialDashFlow 2.2s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .social-node-pulse,
          .social-center-ring,
          .social-spoke-dash {
            animation: none !important;
          }
        }
      `}</style>

      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Expanded True-Circle Animated 10-Channel Clockwise Orbiting Hub */}
        <div className="lg:col-span-7">
          <div
            onMouseEnter={() => setIsHubHovered(true)}
            onMouseLeave={() => setIsHubHovered(false)}
            className="relative mx-auto flex w-full items-center justify-center rounded-2xl border border-slate-200/90 bg-slate-50/80 px-3 py-4 sm:px-6 sm:py-5 dark:border-slate-800 dark:bg-[#080E1C]"
          >
            {/* Subtle Play/Pause Control in Top-Right of Hub */}
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={
                isPaused ? "Resume clockwise rotation" : "Pause clockwise rotation"
              }
              className="absolute top-3 right-3 z-30 inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-600 backdrop-blur-xs transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-[#0E1629]/90 dark:text-slate-300"
            >
              {isPaused ? (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>

            {/* Expanded Square Orbital Canvas so the Ring & 10-Node Orbit are a Large, True Circle */}
            <div className="relative aspect-square w-full max-w-[540px]">
              {/* True Circular Guide Ring (diameter = 80% = 2 * radius 40) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-slate-300/70 dark:border-slate-700/80"
              />

              {/* SVG Spokes: Dashed Inactive + Solid Continuous Color-Animated Active Line */}
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="social-active-spoke-flow"
                    gradientUnits="userSpaceOnUse"
                    x1="50"
                    y1="50"
                    x2={selected.xPct}
                    y2={selected.yPct}
                  >
                    <stop offset="0%" stopColor="#3B5BDB" />
                    <stop offset="0%" stopColor="#5271FF">
                      {!prefersReducedMotion && (
                        <animate
                          attributeName="offset"
                          values="-0.35;1.05"
                          dur="1.4s"
                          repeatCount="indefinite"
                        />
                      )}
                    </stop>
                    <stop offset="18%" stopColor="#BFDBFE">
                      {!prefersReducedMotion && (
                        <animate
                          attributeName="offset"
                          values="-0.17;1.23"
                          dur="1.4s"
                          repeatCount="indefinite"
                        />
                      )}
                    </stop>
                    <stop offset="36%" stopColor="#5271FF">
                      {!prefersReducedMotion && (
                        <animate
                          attributeName="offset"
                          values="0.01;1.41"
                          dur="1.4s"
                          repeatCount="indefinite"
                        />
                      )}
                    </stop>
                    <stop offset="100%" stopColor="#3B5BDB" />
                  </linearGradient>
                </defs>

                {RADIAL_CHANNELS.map((ch, idx) => {
                  const active = idx === activeIdx;
                  const d = `M 50 50 L ${ch.xPct} ${ch.yPct}`;

                  if (active) {
                    return (
                      <g key={ch.id}>
                        {/* Soft Brand Blue outer glow along the full solid length */}
                        <path
                          d={d}
                          fill="none"
                          stroke="#5271FF"
                          strokeWidth="2.8"
                          strokeOpacity="0.20"
                          strokeLinecap="round"
                        />
                        {/* 100% solid continuous line with infinite color wave flowing inside */}
                        <path
                          d={d}
                          fill="none"
                          stroke="url(#social-active-spoke-flow)"
                          strokeWidth="1.35"
                          strokeOpacity="1"
                          strokeLinecap="round"
                        />
                      </g>
                    );
                  }

                  return (
                    <path
                      key={ch.id}
                      d={d}
                      fill="none"
                      strokeWidth="0.48"
                      strokeLinecap="round"
                      strokeDasharray="1.8 1.8"
                      className={`${
                        prefersReducedMotion ? "" : "social-spoke-dash "
                      }stroke-[#5271FF]/35 dark:stroke-slate-500/50`}
                    />
                  );
                })}
              </svg>

              {/* Pulsing Ring around Center Article Hub */}
              <span
                aria-hidden="true"
                className="social-center-ring pointer-events-none absolute top-1/2 left-1/2 h-24 w-24 rounded-2xl border border-[#5271FF]/50 sm:h-28 sm:w-28"
              />

              {/* Center Article Source Hub */}
              <div className="absolute top-1/2 left-1/2 z-10 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-2xl border border-[#5271FF]/60 bg-gradient-to-br from-[#5271FF] to-[#3B6EF5] text-white shadow-[0_14px_38px_rgba(82,113,255,0.45)] sm:h-28 sm:w-28">
                <FileText className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden="true" />
                <span className="mt-1.5 text-[11px] font-bold tracking-tight">
                  1 Article
                </span>
              </div>

              {/* 10 Official-Logo Channel Nodes Placed on Exact Circle */}
              {RADIAL_CHANNELS.map((ch, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    style={{
                      left: `${ch.xPct}%`,
                      top: `${ch.yPct}%`,
                      transform: `translate(-50%, -50%) scale(${active ? 1.1 : 1})`,
                      boxShadow: active
                        ? `0 0 0 3px rgba(82, 113, 255, 0.28), 0 10px 28px -4px ${ch.brandGlow}`
                        : undefined,
                      animationDelay: `${idx * 0.28}s`,
                    }}
                    className={`absolute z-20 flex items-center gap-2 rounded-2xl border px-2.5 py-2 text-xs font-bold transition-all duration-300 sm:px-3.5 sm:py-2.5 ${
                      active
                        ? "border-[#5271FF] bg-white text-slate-950 dark:bg-[#111B33] dark:text-white"
                        : "social-node-pulse border-slate-200/95 bg-white/95 text-slate-700 hover:border-[#5271FF]/60 dark:border-slate-700/90 dark:bg-[#0F172A] dark:text-slate-200"
                    }`}
                    aria-label={`Preview ${ch.name} output`}
                    aria-pressed={active}
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-white shadow-xs sm:h-8 sm:w-8"
                      style={{ background: ch.brandBg }}
                    >
                      <OfficialChannelLogo id={ch.id} className="h-4 w-4" />
                    </span>
                    <span className="hidden pr-0.5 sm:inline">{ch.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Narrative + Synced Live Channel Output */}
        <div className="space-y-5 lg:col-span-5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4361EE] dark:text-[#8FA3FF]">
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>10-Channel Social &amp; Email Distribution</span>
          </p>

          <h2
            id="home-distribution-heading"
            className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Publish once. Repurpose natively across 10+ channels in one click.
          </h2>

          <p className="text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-slate-300">
            Watch the hub cycle clockwise—or click any platform—to preview how
            your Studio article transforms into native carousels, threads,
            scripts, pins, and newsletter digests.
          </p>

          {/* Synced Live Channel Preview Card with Matching Official Brand Logo */}
          <div className="min-h-[154px] rounded-2xl border border-[#5271FF]/35 bg-slate-50/95 p-5 shadow-sm dark:border-[#5271FF]/35 dark:bg-[#0E1629]">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                      style={{ background: selected.brandBg }}
                    >
                      <OfficialChannelLogo id={selected.id} className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {selected.name}
                      </p>
                      <p className="text-[11px] font-semibold text-[#4361EE] dark:text-[#9AABFF]">
                        {selected.format}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Channel {activeIdx + 1} of {RADIAL_CHANNELS.length}
                  </span>
                </div>
                <p className="mt-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200">
                  {selected.preview}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/studio/social"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:opacity-95 active:scale-[0.98]"
            >
              <span>Open Social Studio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/studio/email"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-800 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#5271FF] dark:hover:text-[#9AABFF]"
            >
              <span>Open Email Studio</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
