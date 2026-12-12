"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, Sparkles } from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
import {
  EMAIL_NEWSLETTER_FEATURES,
  SOCIAL_PLATFORM_FEATURES,
} from "./studio-features-data";
import s from "./studio-features.module.css";

type ChannelFilter = "all" | "visual" | "video" | "community";

const FILTER_OPTIONS: Array<{ id: ChannelFilter; label: string; count: number }> = [
  { id: "all", label: "All 10 Channels", count: 10 },
  { id: "visual", label: "Visual & Carousels", count: 4 },
  { id: "video", label: "Short & Long Video", count: 2 },
  { id: "community", label: "Threads & Communities", count: 4 },
];

export function SocialChannelsShowcase() {
  const [filter, setFilter] = useState<ChannelFilter>("all");

  const visiblePlatforms =
    filter === "all"
      ? SOCIAL_PLATFORM_FEATURES
      : SOCIAL_PLATFORM_FEATURES.filter((p) => p.category === filter);

  return (
    <section
      id="social-studio"
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
      aria-labelledby="social-studio-heading"
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
            Social &amp; Video Distribution Studio
          </p>
          <h2
            id="social-studio-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            10 Dedicated Social &amp; Video Workspaces—Tailored Per Platform
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Repurpose any article from Content Writer or launch standalone posts straight from
            Keyword Research. Every channel comes with its own native aspect ratio, structured
            copy or shootable script editor, 25-template infographic bridge, and status tracking
            (Ready, Customized, Posted).
          </p>
        </div>

        {/* Filter Pills */}
        <div
          role="group"
          aria-label="Filter social channels by format"
          className="flex flex-wrap gap-2"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                    : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700/80 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-[#7c9aff]/60"
                }`}
              >
                <span>{opt.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {opt.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Individual Cards for All 10 Social & Video Platforms */}
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {visiblePlatforms.map((platform) => (
          <article
            key={platform.id}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all hover:border-[#5271FF]/45 hover:shadow-md sm:p-6 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-[#7c9aff]/45"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 shadow-sm dark:border-slate-700/80 dark:bg-[#0F1523]">
                    <SocialBrandIcon channel={platform.id} size={20} />
                  </span>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {platform.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#4361EE] dark:text-[#93b4ff]">
                      {platform.studioTitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {platform.aspectLabel}
                  </span>
                  <span className="rounded-md bg-[#5271FF]/10 px-2 py-0.5 text-[11px] font-bold text-[#4361EE] dark:bg-[#5271FF]/20 dark:text-[#b4c6ff]">
                    {platform.formatTag}
                  </span>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {platform.summary}
              </p>

              <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                {platform.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5271FF] dark:text-[#7c9aff]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                Article Repurpose + Standalone Keyword Mode
              </span>
              <Link
                href={platform.href}
                prefetch={false}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#5271FF] transition-colors hover:text-[#3B5BE8] dark:text-[#93b4ff] dark:hover:text-white"
              >
                <span>Open {platform.name}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Companion Channel #11: Email Newsletter Studio */}
      <div
        id="email-newsletter"
        className={`${s.sectionAnchor} mt-6 rounded-2xl border border-[#5271FF]/25 bg-gradient-to-br from-[#5271FF]/[0.07] via-white to-slate-50 p-6 shadow-sm sm:p-8 dark:border-[#7c9aff]/25 dark:from-[#5271FF]/[0.14] dark:via-[#111827] dark:to-[#0F1523]`}
      >
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#5271FF]/15 px-3 py-1 text-xs font-bold text-[#4361EE] dark:bg-[#5271FF]/25 dark:text-[#b4c6ff]">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Companion Distribution Channel · Email Newsletter Studio
            </span>
            <h3 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              Turn Any Article or Topic into a Send-Ready Newsletter Issue
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Pair your 10 social channels with owned-audience email distribution. Generate
              structured newsletter copy alongside branded Executive Brief, Process Flow, or Key
              Metrics header graphics.
            </p>
            <div className="mt-5">
              <Link
                href="/studio/email"
                prefetch={false}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#3B5BE8]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Email Newsletter Studio</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ul className="space-y-2.5 rounded-2xl border border-slate-200/90 bg-white/90 p-5 dark:border-slate-800 dark:bg-[#0F1523]/90">
              {EMAIL_NEWSLETTER_FEATURES.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#5271FF] dark:text-[#7c9aff]"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
