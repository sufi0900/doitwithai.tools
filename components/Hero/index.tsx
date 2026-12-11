"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { homepage } from "@/features/homepage/content";
import { resolveR2AssetUrl } from "@/lib/asset-url";

const HERO_POSTER = resolveR2AssetUrl("/images/hero/studio-showcase-poster.webp");
const HERO_VIDEO_MP4 = resolveR2AssetUrl("/images/hero/studio-showcase.mp4");
const HERO_ALT =
  "Do It With AI Studio workflow preview: Brand DNA sync, keyword intelligence, E-E-A-T content writer, live SEO audits, custom visuals, and 10-channel distribution.";

const HERO_AI_NODES = [
  { cx: 140, cy: 96, r: 3.2, delay: "0s" },
  { cx: 520, cy: 132, r: 3.4, delay: "0.7s" },
  { cx: 860, cy: 84, r: 3.8, delay: "1.4s" },
  { cx: 1265, cy: 92, r: 3.2, delay: "2.1s" },
  { cx: 245, cy: 468, r: 3.4, delay: "0.4s" },
  { cx: 635, cy: 505, r: 3.2, delay: "1.1s" },
  { cx: 960, cy: 462, r: 3.8, delay: "1.8s" },
  { cx: 1320, cy: 428, r: 3.4, delay: "2.5s" },
];

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [hasVideoFrame, setHasVideoFrame] = useState(false);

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

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      aria-describedby="hero-description"
      className="hero-section hero-animations-active relative z-10 overflow-hidden border-b border-slate-200/90 bg-slate-50/75 pt-24 pb-10 sm:pt-28 sm:pb-12 lg:pt-32 lg:pb-14 dark:border-slate-800/80 dark:bg-[#0B1221]"
    >
      {/* Subtle architectural radial glow compatible with both Light & Dark themes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(82,113,255,0.14),transparent_58%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(82,113,255,0.22),transparent_58%)]"
      />

      {/* Prominent animated AI neural/data-flow lines & glowing nodes (edge-framed so text & video stay crisp) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 580"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.55] dark:opacity-[0.72] motion-reduce:opacity-25"
      >
        <defs>
          <linearGradient id="heroLineGradA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5271FF" stopOpacity="0.1" />
            <stop offset="45%" stopColor="#5271FF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#8CA3FF" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="heroLineGradB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#5271FF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#637EFF" stopOpacity="0.15" />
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
          d="M -60 110 C 220 35, 510 185, 860 84 S 1255 30, 1500 120"
          stroke="url(#heroLineGradA)"
          strokeWidth="1.25"
          opacity="0.45"
        />
        <path
          d="M -40 485 C 260 405, 595 550, 960 462 S 1275 380, 1500 460"
          stroke="url(#heroLineGradB)"
          strokeWidth="1.25"
          opacity="0.42"
        />
        <path
          d="M 140 -20 C 245 180, 130 370, 270 600"
          stroke="url(#heroLineGradB)"
          strokeWidth="1.15"
          opacity="0.32"
        />
        <path
          d="M 1220 -20 C 1110 175, 1300 375, 1175 600"
          stroke="url(#heroLineGradA)"
          strokeWidth="1.15"
          opacity="0.32"
        />
        <path
          d="M 730 -15 C 865 135, 1085 110, 1490 250"
          stroke="url(#heroLineGradA)"
          strokeWidth="1.1"
          opacity="0.32"
        />

        {/* Lively flowing AI data-stream lines using critical-hero.css keyframes */}
        <path
          d="M -60 110 C 220 35, 510 185, 860 84 S 1255 30, 1500 120"
          stroke="#5271FF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeDasharray="18 22"
          style={{
            animation: motionAllowed
              ? "svgDataFlowSlow 8.5s linear infinite"
              : "none",
          }}
        />
        <path
          d="M -40 485 C 260 405, 595 550, 960 462 S 1275 380, 1500 460"
          stroke="#7C9BFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="16 24"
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
          style={{
            animation: motionAllowed
              ? "neuralFlow 10.5s linear infinite"
              : "none",
          }}
        />
        <path
          d="M 140 -20 C 245 180, 130 370, 270 600"
          stroke="#5271FF"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="12 24"
          opacity="0.7"
          style={{
            animation: motionAllowed
              ? "neuralFlow 11.5s linear infinite"
              : "none",
          }}
        />

        {/* Glowing pulsing AI nodes along the perimeter paths */}
        {HERO_AI_NODES.map((node, idx) => (
          <g key={idx}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r={node.r * 2.6}
              fill="#5271FF"
              opacity="0.18"
              className={motionAllowed ? "animate-pulse" : ""}
              style={{ animationDelay: node.delay }}
            />
            <circle
              cx={node.cx}
              cy={node.cy}
              r={node.r}
              fill="#8CA3FF"
              filter="url(#heroNodeGlow)"
              className={motionAllowed ? "animate-pulse" : ""}
              style={{ animationDelay: node.delay }}
            />
          </g>
        ))}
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

            {/* Restored production Primary (.press-button) and Secondary (.press-button-secondary) buttons */}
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
      </div>
    </section>
  );
}
