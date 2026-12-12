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
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [hasVideoFrame, setHasVideoFrame] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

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
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  };

  const handleMouseLeave = () => {
    setPointer({ x: 0, y: 0 });
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-heading"
      aria-describedby="hero-description"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hero-section hero-animations-active relative z-10 overflow-hidden border-b border-slate-200/90 bg-gradient-to-b from-[#F8FAFF] via-[#F4F7FF] to-[#EEF2FF]/80 pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24 dark:border-slate-800/80 dark:bg-none dark:bg-[#090F1E]"
    >
      {/* Modern Architectural AI Studio Gradient Mesh */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_70%_55%_at_82%_12%,rgba(82,113,255,0.16),transparent_62%),radial-gradient(ellipse_55%_45%_at_12%_88%,rgba(56,189,248,0.12),transparent_60%)] dark:bg-[radial-gradient(ellipse_70%_55%_at_82%_12%,rgba(82,113,255,0.24),transparent_62%),radial-gradient(ellipse_55%_45%_at_12%_88%,rgba(56,189,248,0.14),transparent_60%)]"
      />

      {/* Behind-Content 3D Perspective-Tilted Studio Dashboard Background (Cursor-Reactive) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 -bottom-14 z-0 overflow-hidden sm:top-14"
        style={{
          maskImage:
            "radial-gradient(ellipse 92% 84% at 52% 46%, rgba(0,0,0,0.92) 32%, rgba(0,0,0,0.42) 72%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 92% 84% at 52% 46%, rgba(0,0,0,0.92) 32%, rgba(0,0,0,0.42) 72%, transparent 100%)",
        }}
      >
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-start justify-center px-3 sm:px-6">
          <div
            className="w-full max-w-[1280px] overflow-hidden rounded-2xl border border-[#5271FF]/20 bg-white/15 shadow-[0_32px_90px_-24px_rgba(82,113,255,0.28)] transition-transform duration-300 ease-out will-change-transform dark:border-[#5271FF]/25 dark:bg-[#0B1221]/30 motion-reduce:transition-none"
            style={{
              transform: motionAllowed
                ? `perspective(1400px) rotateX(${(12 - pointer.y * 5.5).toFixed(2)}deg) rotateY(${(-4 + pointer.x * 7).toFixed(2)}deg) translate3d(${(pointer.x * -14).toFixed(1)}px, ${(pointer.y * -20).toFixed(1)}px, 0) scale(1.04)`
                : "perspective(1400px) rotateX(12deg) rotateY(-4deg) scale(1.03)",
              transformOrigin: "center top",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_POSTER}
              alt=""
              className="block h-auto w-full object-cover object-top opacity-[0.14] blur-[2px] saturate-110 dark:opacity-[0.22] dark:blur-[2px]"
            />
          </div>
        </div>
      </div>

      {/* Soft Contrast Veil Protecting Foreground Headline & CTAs in Light & Dark Mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_62%_58%_at_28%_44%,rgba(248,250,255,0.88),transparent_76%)] dark:bg-[radial-gradient(ellipse_62%_58%_at_28%_44%,rgba(9,15,30,0.86),transparent_76%)]"
      />

      {/* Subtle Ambient AI Data-Stream Curves Behind Foreground Content */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 580"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.38] transition-transform duration-300 ease-out dark:opacity-[0.52] motion-reduce:opacity-20"
        style={{
          transform: motionAllowed
            ? `translate3d(${(pointer.x * 8).toFixed(1)}px, ${(pointer.y * 6).toFixed(1)}px, 0)`
            : undefined,
        }}
      >
        <defs>
          <linearGradient id="heroLineGradA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5271FF" stopOpacity="0.1" />
            <stop offset="45%" stopColor="#5271FF" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="heroLineGradB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#5271FF" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#637EFF" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        <path
          d="M -60 112 C 210 38, 515 178, 870 86 S 1255 34, 1500 124"
          stroke="url(#heroLineGradA)"
          strokeWidth="1.2"
          opacity="0.45"
        />
        <path
          d="M -40 488 C 260 408, 595 548, 960 464 S 1275 384, 1500 462"
          stroke="url(#heroLineGradB)"
          strokeWidth="1.2"
          opacity="0.42"
        />
        <path
          d="M -60 112 C 210 38, 515 178, 870 86 S 1255 34, 1500 124"
          stroke="#5271FF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="18 24"
          style={{
            animation: motionAllowed
              ? "svgDataFlowSlow 9s linear infinite"
              : "none",
          }}
        />
        <path
          d="M -40 488 C 260 408, 595 548, 960 464 S 1275 384, 1500 462"
          stroke="#38BDF8"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="16 26"
          style={{
            animation: motionAllowed
              ? "neuralFlowReverse 10s linear infinite"
              : "none",
          }}
        />
      </svg>

      {/* Foreground Hero Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left 6 Columns: Editorial Value Proposition & Production CTAs */}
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
      </div>
    </section>
  );
}
