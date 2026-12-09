"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, Share2 } from "lucide-react";

interface RadialChannel {
  id: string;
  name: string;
  short: string;
  brandBg: string;
  format: string;
  xPct: number;
  yPct: number;
  preview: string;
}

const RADIAL_CHANNELS: RadialChannel[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    short: "in",
    brandBg: "#0A66C2",
    format: "Carousel + Post",
    xPct: 50,
    yPct: 11,
    preview:
      "6-slide authority carousel + executive hook grounded directly in your Brand DNA and article data.",
  },
  {
    id: "x",
    name: "X",
    short: "X",
    brandBg: "#0F172A",
    format: "5-Tweet Thread",
    xPct: 76,
    yPct: 20,
    preview:
      "1/ Stop counting meta description characters — Google truncates by pixel width. Here is the 2027 breakdown.",
  },
  {
    id: "tiktok",
    name: "TikTok",
    short: "TT",
    brandBg: "#111827",
    format: "60s Hook Script",
    xPct: 86,
    yPct: 40,
    preview:
      "[0:00 Hook] Your guide ranks #4 — here is why searchers skip the click and how to fix it in 90 seconds.",
  },
  {
    id: "youtube",
    name: "YouTube",
    short: "YT",
    brandBg: "#FF0000",
    format: "Video Script + Shorts",
    xPct: 86,
    yPct: 62,
    preview:
      "Chapter-structured video outline + 45-second Shorts breakdown ready to record with visual cues.",
  },
  {
    id: "instagram",
    name: "Instagram",
    short: "IG",
    brandBg: "#E1306C",
    format: "4:5 Visual Pack",
    xPct: 74,
    yPct: 81,
    preview:
      "5 branded carousel slides with WCAG alt text, hook cover headline, and curated caption hashtags.",
  },
  {
    id: "facebook",
    name: "Facebook",
    short: "f",
    brandBg: "#1877F2",
    format: "Group Story",
    xPct: 50,
    yPct: 89,
    preview:
      "Conversational takeaway post tailored for niche founder, agency, and marketer communities.",
  },
  {
    id: "pinterest",
    name: "Pinterest",
    short: "P",
    brandBg: "#E60023",
    format: "2:3 SEO Pin",
    xPct: 26,
    yPct: 81,
    preview:
      "1000×1500 vertical checklist pin auto-styled with your article headline and keyword-rich description.",
  },
  {
    id: "reddit",
    name: "Reddit",
    short: "r/",
    brandBg: "#FF4500",
    format: "375w Breakdown",
    xPct: 14,
    yPct: 62,
    preview:
      "Value-first text teardown with zero promotional fluff built specifically for SEO and SaaS subreddits.",
  },
  {
    id: "quora",
    name: "Quora",
    short: "Q",
    brandBg: "#B92B27",
    format: "Expert Answer",
    xPct: 14,
    yPct: 40,
    preview:
      "Direct, citable expert answer anchored cleanly back to your pillar guide for long-tail discovery.",
  },
  {
    id: "email",
    name: "Email",
    short: "✉",
    brandBg: "#10B981",
    format: "Newsletter Brief",
    xPct: 24,
    yPct: 20,
    preview:
      "Subject line + preview text + skimmable newsletter digest ready to paste into your email tool.",
  },
];

export default function HomeSocialDistributionHub() {
  const sectionRef = useRef<HTMLElement>(null);
  const [started, setStarted] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [selectedId, setSelectedId] = useState("linkedin");

  const selected =
    RADIAL_CHANNELS.find((c) => c.id === selectedId) ?? RADIAL_CHANNELS[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setStarted(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started || revealedCount >= RADIAL_CHANNELS.length) return;
    const t = window.setTimeout(() => {
      setRevealedCount((n) => Math.min(n + 1, RADIAL_CHANNELS.length));
    }, 110);
    return () => window.clearTimeout(t);
  }, [started, revealedCount]);

  return (
    <section
      ref={sectionRef}
      id="social-distribution-hub"
      aria-labelledby="home-distribution-heading"
      className="relative overflow-hidden rounded-[30px] border border-slate-300/90 bg-white p-6 shadow-[0_24px_64px_-24px_rgba(15,23,42,0.16)] sm:p-8 lg:p-10 dark:border-slate-800 dark:bg-[#0E1525] dark:shadow-[0_28px_72px_-20px_rgba(0,0,0,0.72)]"
    >
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Animated 10-Channel Radial Hub */}
        <div className="lg:col-span-7">
          <div className="relative mx-auto aspect-[4/3] w-full max-w-[540px] rounded-2xl border border-slate-200/90 bg-slate-50/80 dark:border-slate-800 dark:bg-[#0B1120]">
            {/* SVG Spokes & Traveling Pulse */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {RADIAL_CHANNELS.map((ch, idx) => {
                const active = ch.id === selectedId;
                const visible = idx < revealedCount;
                return (
                  <line
                    key={ch.id}
                    x1="50"
                    y1="50"
                    x2={ch.xPct}
                    y2={ch.yPct}
                    stroke={active ? "#5271FF" : "rgba(100,116,139,0.28)"}
                    strokeWidth={active ? "0.8" : "0.4"}
                    strokeDasharray={active ? "none" : "1.6 1.6"}
                    style={{
                      opacity: visible ? 1 : 0,
                      transition: "opacity 350ms ease, stroke 250ms ease",
                    }}
                  />
                );
              })}
            </svg>

            {/* Center Article Source Hub */}
            <div className="absolute top-1/2 left-1/2 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-2xl border border-[#5271FF]/50 bg-gradient-to-br from-[#5271FF] to-[#3B6EF5] text-white shadow-[0_14px_34px_rgba(82,113,255,0.45)] sm:h-24 sm:w-24">
              <FileText className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
              <span className="mt-1 text-[10px] font-extrabold tracking-wide uppercase">
                1 Article
              </span>
            </div>

            {/* 10 Clickable Channel Nodes */}
            {RADIAL_CHANNELS.map((ch, idx) => {
              const active = ch.id === selectedId;
              const visible = idx < revealedCount;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedId(ch.id)}
                  style={{
                    left: `${ch.xPct}%`,
                    top: `${ch.yPct}%`,
                    opacity: visible ? 1 : 0,
                    transform: `translate(-50%, -50%) scale(${visible ? (active ? 1.12 : 1) : 0.6})`,
                  }}
                  className={`absolute z-10 flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-bold shadow-sm transition-all duration-300 ${
                    active
                      ? "border-[#5271FF] bg-white text-slate-900 ring-4 ring-[#5271FF]/20 dark:bg-[#111827] dark:text-white"
                      : "border-slate-200 bg-white/95 text-slate-700 hover:border-[#5271FF]/60 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200"
                  }`}
                  aria-label={`Preview ${ch.name} output`}
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-black text-white"
                    style={{ backgroundColor: ch.brandBg }}
                  >
                    {ch.short}
                  </span>
                  <span className="hidden sm:inline">{ch.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Narrative + Live Selected Channel Output */}
        <div className="space-y-5 lg:col-span-5">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.1em] text-[#4361EE] uppercase dark:text-[#8fa3ff]">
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
            Click any orbiting channel on the hub to preview how your Studio
            article automatically transforms into native carousels, threads,
            scripts, pins, and newsletter digests.
          </p>

          {/* Live Selected Channel Preview Card */}
          <div className="rounded-2xl border border-[#5271FF]/30 bg-slate-50/95 p-4 dark:border-[#5271FF]/35 dark:bg-[#111827]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-black text-white"
                  style={{ backgroundColor: selected.brandBg }}
                >
                  {selected.short}
                </span>
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {selected.name}
                  </p>
                  <p className="text-[10px] font-semibold text-[#4361EE] dark:text-[#9aabff]">
                    {selected.format}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Brand-Synced
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200">
              {selected.preview}
            </p>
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-800 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#5271FF] dark:hover:text-[#9aabff]"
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
