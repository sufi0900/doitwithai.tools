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
      className="relative z-10 overflow-hidden border-b border-slate-200/90 bg-slate-50/75 pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 dark:border-slate-800/80 dark:bg-[#0B1221]"
    >
      {/* Subtle architectural background wash compatible with both Light & Dark themes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(82,113,255,0.12),transparent_58%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(82,113,255,0.16),transparent_58%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 6 Columns: Editorial Value Proposition & Locked-In CTAs */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center rounded-full border border-blue-200/90 bg-blue-50/90 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-blue-700 uppercase dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
              {homepage.eyebrow}
            </div>

            <h1
              id="hero-heading"
              className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.14] dark:text-white"
              style={{ textWrap: "balance" }}
            >
              Write, optimize, and rank{" "}
              <span className="bg-gradient-to-r from-[#2E5CE0] via-[#5271FF] to-[#4361EE] bg-clip-text text-transparent dark:from-[#6B8AFF] dark:via-[#8BA3FF] dark:to-[#60A5FA]">
                high-authority content
              </span>{" "}
              for Google and AI search.
            </h1>

            <p
              id="hero-description"
              className="mt-4 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300"
            >
              {homepage.heroDescription}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3.5">
              <Link
                href="/studio"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#3B6EF5] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2E5CE0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6EF5]"
              >
                <span>Open Studio Free</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/tools"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-[#162038]"
              >
                Explore 100+ Free Tools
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
