"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FilePenLine,
  KeyRound,
  Layers,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { homepage } from "@/features/homepage/content";
import { resolveR2AssetUrl } from "@/lib/asset-url";

const HERO_POSTER = resolveR2AssetUrl("/images/hero/studio-showcase-poster.webp");
const HERO_VIDEO_MP4 = resolveR2AssetUrl("/images/hero/studio-showcase.mp4");
const HERO_ALT =
  "Do It With AI Studio workflow preview: Brand DNA sync, keyword intelligence, E-E-A-T content writer, live SEO audits, custom visuals, and 10-channel distribution.";

interface StudioHeroNode {
  id: string;
  label: string;
  shortDesc: string;
  metric: string;
  href: string;
  cx: number;
  cy: number;
  r: number;
  delay: string;
  icon: typeof KeyRound;
}

const STUDIO_HERO_NODES: StudioHeroNode[] = [
  {
    id: "keywords",
    label: "Keyword Clusters",
    shortDesc: "Sitemap-aware gap discovery & anti-cannibalization checks",
    metric: "Zero overlap",
    href: "/studio/keywords",
    cx: 155,
    cy: 102,
    r: 4.2,
    delay: "0s",
    icon: KeyRound,
  },
  {
    id: "brand-dna",
    label: "Brand DNA Sync",
    shortDesc: "Auto-extracted voice, offer, audience & internal link graph",
    metric: "1-click sync",
    href: "/studio/overview",
    cx: 530,
    cy: 118,
    r: 4.0,
    delay: "0.7s",
    icon: Layers,
  },
  {
    id: "writer",
    label: "E-E-A-T Writer",
    shortDesc: "Long-form research drafts, citations & custom visuals",
    metric: "Publish-ready",
    href: "/studio/writer",
    cx: 870,
    cy: 86,
    r: 4.4,
    delay: "1.4s",
    icon: FilePenLine,
  },
  {
    id: "seo-audit",
    label: "On-Page & Tech SEO",
    shortDesc: "Live readability, schema, CWV & link-placement audits",
    metric: "Real-time",
    href: "/studio/on-page",
    cx: 1270,
    cy: 104,
    r: 4.0,
    delay: "2.1s",
    icon: ShieldCheck,
  },
  {
    id: "social",
    label: "10-Channel Social",
    shortDesc: "Platform-native posts & carousels from any keyword or draft",
    metric: "10 platforms",
    href: "/studio/social",
    cx: 265,
    cy: 472,
    r: 4.2,
    delay: "0.4s",
    icon: Share2,
  },
  {
    id: "copilot",
    label: "DoIt AI Copilot",
    shortDesc: "Context-aware workspace assistant across every Studio tool",
    metric: "Always synced",
    href: "/studio/do-it-ai",
    cx: 1190,
    cy: 458,
    r: 4.2,
    delay: "1.8s",
    icon: Sparkles,
  },
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [hasVideoFrame, setHasVideoFrame] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState<string>("keywords");
  const [hoveredDock, setHoveredDock] = useState(false);
  const [pointerShift, setPointerShift] = useState({ x: 0, y: 0 });

  const activeNode =
    STUDIO_HERO_NODES.find((node) => node.id === activeNodeId) ||
    STUDIO_HERO_NODES[0];

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setMotionAllowed(!motionQuery.matches);
      if (motionQuery.matches) setHasVideoFrame(false);
    };
    syncMotion();
    motionQuery.addEventListener("change", syncMotion);
    return () => motionQuery.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    const player = videoRef.current;
    if (!player || !motionAllowed) return;

    let active = true;
    let isVisible = typeof IntersectionObserver === "undefined";
    const syncPlayback = () => {
      if (isVisible && !document.hidden) {
        // Set the live property before requesting playback for muted autoplay.
        player.muted = true;
        void player.play().catch((error: unknown) => {
          if (active && !(error instanceof DOMException && error.name === "AbortError")) {
            setHasVideoFrame(false);
          }
        });
      } else {
        player.pause();
      }
    };
    const observer = typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver(
          ([entry]) => {
            isVisible = (entry?.intersectionRatio ?? 0) >= 0.2;
            syncPlayback();
          },
          { threshold: 0.2 },
        );
    observer?.observe(player);
    if (!observer) syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      active = false;
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      player.pause();
    };
  }, [motionAllowed]);

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (!motionAllowed || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setPointerShift({
      x: Math.max(-14, Math.min(14, nx * 24)),
      y: Math.max(-10, Math.min(10, ny * 16)),
    });
  };

  const handleMouseLeave = () => {
    setPointerShift({ x: 0, y: 0 });
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-heading"
      aria-describedby="hero-description"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hero-section hero-animations-active relative z-10 overflow-hidden border-b border-slate-200/90 bg-gradient-to-b from-[#F8FAFF] via-[#F4F7FF] to-[#EEF2FF]/80 pt-24 pb-10 sm:pt-28 sm:pb-12 lg:pt-32 lg:pb-14 dark:border-slate-800/80 dark:bg-none dark:bg-[#090F1E]"
    >
      {/* Modern Architectural AI Studio Gradient Mesh (Refined, Zero AI Slop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_82%_12%,rgba(82,113,255,0.16),transparent_62%),radial-gradient(ellipse_55%_45%_at_12%_88%,rgba(56,189,248,0.12),transparent_60%)] dark:bg-[radial-gradient(ellipse_70%_55%_at_82%_12%,rgba(82,113,255,0.24),transparent_62%),radial-gradient(ellipse_55%_45%_at_12%_88%,rgba(56,189,248,0.14),transparent_60%)]"
      />

      {/* Subtle Blurred Studio Workspace Backdrop: heavier blur in center for readability, clearer toward bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-x-0 bottom-0 top-12 transition-transform duration-500 ease-out"
          style={{
            transform: motionAllowed
              ? `translate3d(${pointerShift.x * -0.45}px, ${pointerShift.y * -0.45}px, 0) scale(1.03)`
              : undefined,
          }}
        >
          {/* Center-softened ambient studio layer */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_POSTER}
            alt=""
            className="h-full w-full object-cover object-center opacity-[0.055] blur-[12px] saturate-125 dark:opacity-[0.09]"
          />
          {/* Lower-band clearer studio glimpse that subtly sharpens on dock hover */}
          <div
            className={`absolute inset-x-0 bottom-0 h-[44%] transition-opacity duration-500 ${
              hoveredDock ? "opacity-100" : "opacity-85"
            }`}
            style={{
              maskImage:
                "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 48%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 48%, transparent 100%)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_POSTER}
              alt=""
              className={`h-full w-full object-cover object-bottom transition-all duration-500 ${
                hoveredDock
                  ? "opacity-[0.16] blur-[2px] dark:opacity-[0.24]"
                  : "opacity-[0.11] blur-[4px] dark:opacity-[0.17]"
              }`}
            />
          </div>
          {/* Soft center radial veil protecting headline & CTA contrast */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_52%_at_34%_42%,rgba(248,250,255,0.88),transparent_75%)] dark:bg-[radial-gradient(ellipse_62%_52%_at_34%_42%,rgba(9,15,30,0.86),transparent_75%)]" />
        </div>
      </div>

      {/* Interactive Cursor-Reactive AI Neural/Data-Flow Lines & Clickable Nodes */}
      <svg
        viewBox="0 0 1440 580"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-[0.62] transition-transform duration-300 ease-out dark:opacity-[0.78] motion-reduce:opacity-25"
        style={{
          transform: motionAllowed
            ? `translate3d(${pointerShift.x * 0.55}px, ${pointerShift.y * 0.55}px, 0)`
            : undefined,
        }}
      >
        <defs>
          <linearGradient id="heroLineGradA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5271FF" stopOpacity="0.12" />
            <stop offset="45%" stopColor="#5271FF" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="heroLineGradB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.12" />
            <stop offset="50%" stopColor="#5271FF" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#637EFF" stopOpacity="0.18" />
          </linearGradient>
          <filter id="heroNodeGlow" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Architectural base guide curves */}
        <path
          d="M -60 112 C 210 38, 515 178, 870 86 S 1255 34, 1500 124"
          stroke="url(#heroLineGradA)"
          strokeWidth="1.25"
          opacity="0.48"
          className="pointer-events-none"
        />
        <path
          d="M -40 488 C 260 408, 595 548, 960 464 S 1275 384, 1500 462"
          stroke="url(#heroLineGradB)"
          strokeWidth="1.25"
          opacity="0.46"
          className="pointer-events-none"
        />
        <path
          d="M 155 -20 C 245 180, 140 370, 275 600"
          stroke="url(#heroLineGradB)"
          strokeWidth="1.15"
          opacity="0.34"
          className="pointer-events-none"
        />
        <path
          d="M 1225 -20 C 1115 175, 1300 375, 1185 600"
          stroke="url(#heroLineGradA)"
          strokeWidth="1.15"
          opacity="0.34"
          className="pointer-events-none"
        />
        <path
          d="M 730 -15 C 865 135, 1085 110, 1490 250"
          stroke="url(#heroLineGradA)"
          strokeWidth="1.1"
          opacity="0.34"
          className="pointer-events-none"
        />

        {/* Lively flowing AI data-stream lines */}
        <path
          d="M -60 112 C 210 38, 515 178, 870 86 S 1255 34, 1500 124"
          stroke="#5271FF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeDasharray="18 22"
          className="pointer-events-none"
          style={{
            animation: motionAllowed
              ? "svgDataFlowSlow 8.5s linear infinite"
              : "none",
          }}
        />
        <path
          d="M -40 488 C 260 408, 595 548, 960 464 S 1275 384, 1500 462"
          stroke="#38BDF8"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeDasharray="16 24"
          className="pointer-events-none"
          style={{
            animation: motionAllowed
              ? "neuralFlowReverse 9.5s linear infinite"
              : "none",
          }}
        />
        <path
          d="M 730 -15 C 865 135, 1085 110, 1490 250"
          stroke="#637EFF"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeDasharray="14 22"
          className="pointer-events-none"
          style={{
            animation: motionAllowed
              ? "neuralFlow 10.5s linear infinite"
              : "none",
          }}
        />

        {/* Interactive Clickable & Hover-Responsive Studio Nodes */}
        {STUDIO_HERO_NODES.map((node) => {
          const isSelected = node.id === activeNode.id;
          return (
            <g
              key={node.id}
              role="button"
              tabIndex={0}
              aria-label={`Preview ${node.label}`}
              onMouseEnter={() => setActiveNodeId(node.id)}
              onClick={() => setActiveNodeId(node.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveNodeId(node.id);
                }
              }}
              className="cursor-pointer outline-none"
            >
              {/* Generous invisible hit area for effortless clicking */}
              <circle cx={node.cx} cy={node.cy} r={22} fill="transparent" />
              <circle
                cx={node.cx}
                cy={node.cy}
                r={isSelected ? node.r * 4.2 : node.r * 2.5}
                fill={isSelected ? "#38BDF8" : "#5271FF"}
                opacity={isSelected ? 0.28 : 0.16}
                className={motionAllowed ? "animate-pulse transition-all duration-300" : "transition-all duration-300"}
                style={{ animationDelay: node.delay }}
              />
              {isSelected && (
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.r * 2.7}
                  stroke="#8CA3FF"
                  strokeWidth="1.25"
                  opacity="0.75"
                />
              )}
              <circle
                cx={node.cx}
                cy={node.cy}
                r={isSelected ? node.r * 1.35 : node.r}
                fill={isSelected ? "#38BDF8" : "#8CA3FF"}
                filter="url(#heroNodeGlow)"
                className="transition-all duration-300"
              />
            </g>
          );
        })}
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left 6 Columns: Editorial Value Proposition & Restored Production CTAs */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-[#3B5BDB] uppercase dark:border-[#5271FF]/35 dark:bg-[#5271FF]/15 dark:text-[#8CA3FF]">
              {homepage.eyebrow}
            </div>

            <h1
              id="hero-heading"
              className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.14] dark:text-white"
              style={{ textWrap: "balance" }}
            >
              Write, optimize, and rank{" "}
              <span className="text-[#5271FF]">high-authority content</span>{" "}
              for Google and AI search.
            </h1>

            <p
              id="hero-description"
              className="mt-4 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300"
            >
              {homepage.heroDescription}
            </p>

            {/* Primary (.press-button) and Secondary (.press-button-secondary) CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Link
                href="/studio"
                className="press-button inline-flex min-h-[48px] items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white"
              >
                <span>Open Studio Free</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/tools"
                className="press-button-secondary inline-flex min-h-[48px] items-center justify-center px-6 py-3 text-sm font-semibold text-slate-800 dark:text-white"
              >
                <span>Explore 100+ Free Tools</span>
              </Link>
            </div>
          </div>

          {/* Right 6 Columns: Clean 3:2 Framed Studio Video Showcase */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl border border-slate-300/90 bg-[#0B1221] shadow-[0_24px_64px_-16px_rgba(15,23,42,0.22)] dark:border-slate-800 dark:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)]">
              {/* Keep a real image in the first HTML response, independent of video loading. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HERO_POSTER}
                alt={HERO_ALT}
                width={1440}
                height={960}
                {...{ fetchpriority: "high" }}
                className="block h-full w-full object-cover"
              />
              {motionAllowed && (
                <video
                  ref={videoRef}
                  width={1440}
                  height={960}
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  aria-label={HERO_ALT}
                  onPlaying={() => setHasVideoFrame(true)}
                  onError={() => setHasVideoFrame(false)}
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover motion-reduce:hidden ${hasVideoFrame ? "opacity-100" : "opacity-0"}`}
                >
                  <source src={HERO_VIDEO_MP4} type="video/mp4" />
                </video>
              )}
            </div>
          </div>
        </div>

        {/* Lower Hero Interactive Studio Glimpse Dock (Fills bottom space with live node-synced preview) */}
        <div
          onMouseEnter={() => setHoveredDock(true)}
          onMouseLeave={() => setHoveredDock(false)}
          className="mt-8 rounded-2xl border border-slate-200/80 bg-white/75 p-3 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.16)] backdrop-blur-md transition-all duration-300 hover:border-[#5271FF]/40 hover:bg-white/90 dark:border-white/[0.09] dark:bg-[#0D1528]/75 dark:hover:border-[#5271FF]/45 dark:hover:bg-[#0F1930]/90 sm:mt-10 sm:p-3.5"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Clickable Studio Module Nodes */}
            <div
              role="tablist"
              aria-label="Interactive Studio workflow preview"
              className="flex flex-wrap items-center gap-1.5"
            >
              {STUDIO_HERO_NODES.map((node) => {
                const Icon = node.icon;
                const isSelected = node.id === activeNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveNodeId(node.id)}
                    onClick={() => setActiveNodeId(node.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                      isSelected
                        ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                        : "border-slate-200/80 bg-white/80 text-slate-700 hover:border-[#5271FF]/45 hover:text-[#5271FF] dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-[#5271FF]/45 dark:hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{node.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Studio Node Insight & Direct Deep-Link */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-2.5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4 dark:border-white/[0.08]">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[#5271FF]" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {activeNode.label}
                  </span>
                  <span className="rounded-md bg-[#5271FF]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#9CB3FF]">
                    {activeNode.metric}
                  </span>
                </div>
                <p className="mt-0.5 text-[11.5px] text-slate-600 dark:text-slate-400">
                  {activeNode.shortDesc}
                </p>
              </div>
              <Link
                href={activeNode.href}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1.5 text-[11.5px] font-bold text-[#3B5BDB] transition hover:bg-[#5271FF] hover:text-white dark:border-[#5271FF]/35 dark:bg-[#5271FF]/15 dark:text-[#9CB3FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
              >
                <span>Open</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
