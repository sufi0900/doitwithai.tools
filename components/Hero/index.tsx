"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const HERO_POSTER = "/hero/studio-showcase-poster.webp";
const HERO_ALT =
  "Do It With AI Studio workflow preview: website connection, keyword intelligence, AI content writer, readability highlights, SERP & AEO preview, Article AI chat, and 10-channel distribution.";

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReducedMotion(motionQuery.matches);
    };
    syncMotion();
    motionQuery.addEventListener("change", syncMotion);
    return () => {
      motionQuery.removeEventListener("change", syncMotion);
    };
  }, []);

  useEffect(() => {
    const player = videoRef.current;
    if (!player || reducedMotion) return;

    let isVisible = true;
    const syncPlayback = () => {
      if (isVisible && !document.hidden) {
        void player.play().catch(() => {});
      } else {
        player.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.2 },
    );

    observer.observe(player);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [reducedMotion]);

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      aria-describedby="hero-description"
      className="relative z-10 overflow-hidden border-b border-slate-200/80 bg-slate-50/70 pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 dark:border-slate-800/80 dark:bg-[#0B1221]"
    >
      {/* Subtle architectural background wash compatible with both Light & Dark themes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,110,245,0.08),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(59,110,245,0.14),transparent_55%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 5 Columns: Editorial Value Proposition & Locked-In CTAs */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
              All-in-One AI Studio
            </div>

            <h1
              id="hero-heading"
              className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.12] dark:text-white"
              style={{ textWrap: "balance" }}
            >
              Build your website, write your content, and grow your SEO with AI.
            </h1>

            <p
              id="hero-description"
              className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300"
            >
              Launch SEO-ready websites, write ranking articles, and repurpose
              across 10 social channels — backed by 100+ free AI SEO tools, 650+
              prompts, and practical guides.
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

          {/* Right 7 Columns: Clean 3:2 Framed 60fps Motion-Graphic Stage */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-[#0B1221] shadow-[0_24px_64px_-16px_rgba(15,23,42,0.22)] dark:border-slate-800 dark:shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)]">
              {reducedMotion ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={HERO_POSTER}
                  alt={HERO_ALT}
                  width={1440}
                  height={960}
                  className="block h-full w-full object-cover"
                />
              ) : (
                <video
                  ref={videoRef}
                  width={1440}
                  height={960}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  poster={HERO_POSTER}
                  aria-label={HERO_ALT}
                  className="block h-full w-full object-cover"
                >
                  <source src="/hero/studio-showcase.webm" type="video/webm" />
                  <source src="/hero/studio-showcase.mp4" type="video/mp4" />
                </video>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
