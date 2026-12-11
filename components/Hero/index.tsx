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
      className="hero-section hero-animations-active relative z-10 overflow-hidden border-b border-slate-200/90 bg-slate-50/75 pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 dark:border-slate-800/80 dark:bg-[#0B1221]"
    >
      {/* Subtle architectural radial glow compatible with both Light & Dark themes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(82,113,255,0.12),transparent_58%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(82,113,255,0.18),transparent_58%)]"
      />

      {/* Restored subtle animated neural/data-flow background lines (low-opacity, edge-framed so text & video stay crisp) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 620"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.32] dark:opacity-[0.42] motion-reduce:opacity-20"
      >
        <defs>
          <linearGradient id="heroLineGradA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5271FF" stopOpacity="0" />
            <stop offset="45%" stopColor="#5271FF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="heroLineGradB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5271FF" stopOpacity="0" />
            <stop offset="50%" stopColor="#5271FF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Faint static architectural guide curves */}
        <path
          d="M -60 115 C 240 40, 520 190, 860 95 S 1260 35, 1500 130"
          stroke="url(#heroLineGradA)"
          strokeWidth="1"
          opacity="0.35"
        />
        <path
          d="M -40 495 C 280 415, 580 560, 940 470 S 1280 390, 1500 475"
          stroke="url(#heroLineGradB)"
          strokeWidth="1"
          opacity="0.3"
        />
        <path
          d="M 160 -20 C 260 190, 140 390, 290 640"
          stroke="url(#heroLineGradB)"
          strokeWidth="1"
          opacity="0.22"
        />
        <path
          d="M 1180 -20 C 1080 180, 1260 390, 1140 640"
          stroke="url(#heroLineGradA)"
          strokeWidth="1"
          opacity="0.22"
        />

        {/* Subtle flowing data-stream lines using existing critical-hero.css keyframes */}
        <path
          d="M -60 115 C 240 40, 520 190, 860 95 S 1260 35, 1500 130"
          stroke="#5271FF"
          strokeWidth="1.5"
          strokeDasharray="14 26"
          style={{
            animation: motionAllowed
              ? "svgDataFlowSlow 14s linear infinite"
              : "none",
          }}
        />
        <path
          d="M -40 495 C 280 415, 580 560, 940 470 S 1280 390, 1500 475"
          stroke="#5271FF"
          strokeWidth="1.5"
          strokeDasharray="12 28"
          style={{
            animation: motionAllowed
              ? "neuralFlowReverse 16s linear infinite"
              : "none",
          }}
        />
        <path
          d="M 760 -15 C 880 140, 1080 110, 1480 265"
          stroke="#637EFF"
          strokeWidth="1.25"
          strokeDasharray="10 24"
          style={{
            animation: motionAllowed
              ? "neuralFlow 18s linear infinite"
              : "none",
          }}
        />

        {/* Delicate glowing accent nodes along the perimeter curves */}
        <circle cx="520" cy="142" r="2.5" fill="#5271FF" opacity="0.55" />
        <circle cx="860" cy="95" r="3" fill="#5271FF" opacity="0.5" />
        <circle cx="940" cy="470" r="2.5" fill="#5271FF" opacity="0.45" />
        <circle cx="280" cy="455" r="2.5" fill="#637EFF" opacity="0.4" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 6 Columns: Editorial Value Proposition & Restored Production CTAs */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-[#3B5BDB] uppercase dark:border-[#5271FF]/35 dark:bg-[#5271FF]/15 dark:text-[#8CA3FF]">
              {homepage.eyebrow}
            </div>

            <h1
              id="hero-heading"
              className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.14] dark:text-white"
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
