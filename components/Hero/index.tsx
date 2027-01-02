"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { homepage } from "@/features/homepage/content";
import { resolveR2AssetUrl } from "@/lib/asset-url";
import { HeroStudioBackdrop3D } from "./HeroStudioBackdrop3D";
import { HeroSearchSurfacesStrip } from "@/features/writer-landing/v2/EditorialFloatingShowcase";

const HERO_POSTER = resolveR2AssetUrl("/images/hero/studio-showcase-poster.webp");
const HERO_VIDEO_MP4 = resolveR2AssetUrl("/images/hero/studio-showcase.mp4");
const HERO_ALT =
  "Do It With AI Studio workflow preview: Brand DNA sync, keyword intelligence, authority content writer, live SEO audits, guided 14+ social studio, 22-agent AI team feed, and daily growth tracker.";

export default function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const [motionAllowed, setMotionAllowed] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [videoReadyToMount, setVideoReadyToMount] = useState(false);
  const [hasVideoFrame, setHasVideoFrame] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  // Respect prefers-reduced-motion without blocking initial FCP/LCP poster paint
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      const allowed = !motionQuery.matches;
      setMotionAllowed(allowed);
      if (!allowed) {
        setHasVideoFrame(false);
        setIsPlaying(false);
      }
    };
    syncMotion();
    motionQuery.addEventListener("change", syncMotion);
    return () => motionQuery.removeEventListener("change", syncMotion);
  }, []);

  // Defer mounting the <video> slightly after initial paint so network/CPU prioritizes FCP & LCP
  useEffect(() => {
    if (!motionAllowed || videoReadyToMount) return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === "function") {
      const idleId = win.requestIdleCallback(() => setVideoReadyToMount(true), {
        timeout: 220,
      });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(() => setVideoReadyToMount(true), 160);
    return () => window.clearTimeout(timer);
  }, [motionAllowed, videoReadyToMount]);

  // Pause offscreen hero animations & video playback when scrolled out of view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroVisible((entry?.intersectionRatio ?? 0) >= 0.15);
      },
      { threshold: [0, 0.15] },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Sync video playback cleanly with visibility, tab state, and manual Play/Pause control
  useEffect(() => {
    const player = videoRef.current;
    if (!player || !videoReadyToMount) return;

    let active = true;
    const syncPlayback = () => {
      const shouldPlay = heroVisible && !document.hidden && !userPaused;
      if (shouldPlay) {
        player.muted = true;
        void player.play().catch((error: unknown) => {
          if (active && !(error instanceof DOMException && error.name === "AbortError")) {
            setIsPlaying(false);
          }
        });
      } else {
        player.pause();
        setIsPlaying(false);
      }
    };

    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", syncPlayback);
      player.pause();
    };
  }, [heroVisible, userPaused, videoReadyToMount]);

  // Cleanup any pending rAF on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleTogglePlayback = () => {
    // Allow users to play even if reduced-motion or idle mount hasn't fired yet
    if (!videoReadyToMount) {
      setUserPaused(false);
      setVideoReadyToMount(true);
      return;
    }
    const player = videoRef.current;
    if (!player) return;

    if (player.paused) {
      setUserPaused(false);
      player.muted = true;
      void player
        .play()
        .then(() => {
          setIsPlaying(true);
          setHasVideoFrame(true);
        })
        .catch(() => setIsPlaying(false));
    } else {
      setUserPaused(true);
      player.pause();
      setIsPlaying(false);
    }
  };

  // GPU-composited cursor parallax using CSS variables (0 React re-renders on mousemove)
  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    if (!motionAllowed || !heroVisible || !sectionRef.current) return;
    const el = sectionRef.current;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
      el.style.setProperty("--hero-px", nx.toFixed(3));
      el.style.setProperty("--hero-py", ny.toFixed(3));
    });
  };

  const handleMouseLeave = () => {
    if (!sectionRef.current) return;
    sectionRef.current.style.setProperty("--hero-px", "0");
    sectionRef.current.style.setProperty("--hero-py", "0");
  };

  const svgAnimPlayState = motionAllowed && heroVisible ? "running" : "paused";

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-heading"
      aria-describedby="hero-description"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hero-section hero-animations-active relative z-10 flex min-h-[750px] items-center overflow-hidden border-b border-slate-200/90 bg-gradient-to-b from-[#F8FAFF] via-[#F4F7FF] to-[#EEF2FF]/80 pt-24 pb-36 sm:pt-28 sm:pb-40 lg:min-h-[820px] lg:pt-32 lg:pb-44 dark:border-slate-800/80 dark:bg-none dark:bg-[#090F1E]"
    >
      {/* Modern Architectural AI Studio Gradient Mesh */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_70%_55%_at_82%_12%,rgba(82,113,255,0.16),transparent_62%),radial-gradient(ellipse_55%_45%_at_12%_88%,rgba(56,189,248,0.12),transparent_60%)] dark:bg-[radial-gradient(ellipse_70%_55%_at_82%_12%,rgba(82,113,255,0.24),transparent_62%),radial-gradient(ellipse_55%_45%_at_12%_88%,rgba(56,189,248,0.14),transparent_60%)]"
      />

      {/* Full Interactive Multi-Panel 3D Studio Dashboard Behind Hero Content */}
      <HeroStudioBackdrop3D motionAllowed={motionAllowed} />

      {/* Soft Contrast Veil Protecting Foreground Headline & CTAs (pointer-events-none so backdrop clicks pass through) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_54%_54%_at_25%_44%,rgba(248,250,255,0.84)_0%,rgba(248,250,255,0.52)_48%,transparent_76%)] dark:bg-[radial-gradient(ellipse_54%_54%_at_25%_44%,rgba(9,15,30,0.84)_0%,rgba(9,15,30,0.52)_48%,transparent_76%)]"
      />

      {/* Subtle Ambient AI Data-Stream Curves Behind Foreground Content */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 580"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 z-[2] h-full w-full opacity-[0.28] transition-transform duration-500 ease-out dark:opacity-[0.4] motion-reduce:opacity-20"
        style={{
          transform: motionAllowed
            ? "translate3d(calc(var(--hero-px, 0) * 4px), calc(var(--hero-py, 0) * 3px), 0)"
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
            animation: motionAllowed ? "svgDataFlowSlow 9s linear infinite" : "none",
            animationPlayState: svgAnimPlayState,
          }}
        />
        <path
          d="M -40 488 C 260 408, 595 548, 960 464 S 1275 384, 1500 462"
          stroke="#38BDF8"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="16 26"
          style={{
            animation: motionAllowed ? "neuralFlowReverse 10s linear infinite" : "none",
            animationPlayState: svgAnimPlayState,
          }}
        />
      </svg>

      {/* Foreground Hero Content (pointer-events-none on layout shell so exposed 3D Studio remains clickable; CTAs & Video are pointer-events-auto) */}
      <div className="pointer-events-none relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
              Optimize your SEO and publish{" "}
              <span className="text-[#5271FF]">brand-personalized content</span>{" "}
              for Google &amp; AI.
            </h1>

            <p
              id="hero-description"
              className="mt-4 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300"
            >
              {homepage.heroDescription}
            </p>

            {/* Protected Foreground CTAs (pointer-events-auto so hero CTAs always take priority) */}
            <div className="pointer-events-auto relative z-20 mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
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

          {/* Right 6 Columns: Clean 3:2 Framed Studio Video Showcase with Play/Pause Control */}
          <div className="pointer-events-auto relative z-20 lg:col-span-6">
            <div className="group relative aspect-[3/2] w-full overflow-hidden rounded-2xl border border-slate-300/90 bg-[#0B1221] shadow-[0_24px_64px_-16px_rgba(15,23,42,0.22)] dark:border-slate-800 dark:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)]">
              {/* Keep a real high-priority LCP image in the first HTML response, independent of video loading. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HERO_POSTER}
                alt={HERO_ALT}
                width={1440}
                height={960}
                decoding="async"
                fetchPriority="high"
                className="block h-full w-full object-cover"
              />
              {videoReadyToMount && (
                <video
                  ref={videoRef}
                  width={1440}
                  height={960}
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  aria-label={HERO_ALT}
                  onPlaying={() => {
                    setHasVideoFrame(true);
                    setIsPlaying(true);
                  }}
                  onPause={() => setIsPlaying(false)}
                  onError={() => {
                    setHasVideoFrame(false);
                    setIsPlaying(false);
                  }}
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${hasVideoFrame ? "opacity-100" : "opacity-0"}`}
                >
                  <source src={HERO_VIDEO_MP4} type="video/mp4" />
                </video>
              )}

              {/* Responsive Play / Pause Control Pill */}
              <button
                type="button"
                onClick={handleTogglePlayback}
                aria-label={
                  isPlaying
                    ? "Pause Studio workflow preview video"
                    : "Play Studio workflow preview video"
                }
                aria-pressed={isPlaying}
                className="absolute right-3 bottom-3 z-20 inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-[#5271FF]/70 hover:bg-slate-900/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5271FF] sm:right-4 sm:bottom-4"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Heading-Free Search Surfaces Marquee tucked cleanly into the empty Hero footer strip (never blocks 3D Studio tabs above) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 sm:bottom-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <HeroSearchSurfacesStrip />
        </div>
      </div>
    </section>
  );
}
