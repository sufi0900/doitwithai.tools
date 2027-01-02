"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, TrendingUp } from "lucide-react";
import { SocialBrandIcon } from "@/features/studio/SocialBrandIcon";
import { TeammateAvatar } from "@/features/studio/ui/TeammateAvatar";

const PREVIEW_SOCIAL_CHANNELS = [
  "LinkedIn",
  "Pinterest",
  "YouTube",
  "Substack",
  "TikTok",
  "Instagram",
] as const;

const PREVIEW_TEAM_AVATARS = [
  { name: "Maya", avatarKey: "compass" },
  { name: "Aria", avatarKey: "quill" },
  { name: "Rex", avatarKey: "shield" },
  { name: "Atlas", avatarKey: "chart" },
] as const;

export function WriterConnectedEcosystemSection() {
  return (
    <section
      aria-labelledby="after-publishing-ecosystem-heading"
      className="rounded-[26px] border border-slate-300/85 bg-white p-6 shadow-[0_20px_54px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] sm:p-8 lg:p-10 dark:border-white/[0.09] dark:bg-[#0F172A] dark:shadow-[0_26px_68px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      {/* Clean Editorial Header */}
      <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#4361EE] dark:text-[#93B4FF]">
            After You Publish · Connected Studio Add-Ons
          </p>
          <h2
            id="after-publishing-ecosystem-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Every published article connects straight into{" "}
            <span className="text-[#5271FF] dark:text-[#8CA3FF]">
              guided social, email, and daily growth tracking
            </span>
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Your AI Content Writer never stops at a lonely blog draft. Once your guide goes live,
            three connected Studio modules help amplify and verify its organic reach—without
            generic 1-click spam blasts.
          </p>
        </div>

        <Link
          href="/studio"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-4 py-2.5 text-xs font-bold text-[#3B5BDB] transition hover:bg-[#5271FF] hover:text-white dark:border-[#6E8BFF]/35 dark:bg-[#5271FF]/20 dark:text-[#93B4FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
        >
          <span>Explore Full Studio</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* 3 Balanced High-Craft Ecosystem Cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Card 1: Guided 14+ Social & Video Studio */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/95 bg-[#F8FAFD] p-5 transition hover:border-[#5271FF]/50 dark:border-white/[0.08] dark:bg-[#0B1222] dark:hover:border-[#6E8BFF]/45">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {PREVIEW_SOCIAL_CHANNELS.map((ch) => (
                  <SocialBrandIcon key={ch} channel={ch} size={24} />
                ))}
                <span className="inline-flex h-6 items-center rounded-md border border-slate-300 bg-white px-1.5 font-mono text-[11px] font-bold text-slate-600 dark:border-white/15 dark:bg-[#141E36] dark:text-slate-300">
                  +8
                </span>
              </div>
            </div>

            <h3 className="mt-4 text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              Guided 14+ Social &amp; Video Studio
            </h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
              Turn your published guide into grounded, platform-native post ideas with built-in
              2027 playbooks, media-gated visual/video blueprints, 8-channel Direct OAuth
              publishing, and copy-native workflows.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-3.5 dark:border-white/[0.08]">
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              8 OAuth + 6 Copy-Native
            </span>
            <Link
              href="/studio/social"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#4361EE] transition hover:underline dark:text-[#93B4FF]"
            >
              <span>Social Studio</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Card 2: Brand-Matched Email Newsletter */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/95 bg-[#F8FAFD] p-5 transition hover:border-[#5271FF]/50 dark:border-white/[0.08] dark:bg-[#0B1222] dark:hover:border-[#6E8BFF]/45">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <SocialBrandIcon channel="Email" size={28} />
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  Generated With Article
                </span>
              </div>
            </div>

            <h3 className="mt-4 text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              Brand-Matched Email Newsletter
            </h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
              Ship a scannable subscriber digest automatically drafted alongside every article—with
              A/B subject line angles, clean HTML export, and a direct link back to your new guide.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-3.5 dark:border-white/[0.08]">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Beehiiv · Substack · HTML
            </span>
            <Link
              href="/studio/email"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#4361EE] transition hover:underline dark:text-[#93B4FF]"
            >
              <span>Email Studio</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Card 3: 22-Agent AI Team & Daily GSC Growth Tracker */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/95 bg-[#F8FAFD] p-5 transition hover:border-[#5271FF]/50 dark:border-white/[0.08] dark:bg-[#0B1222] dark:hover:border-[#6E8BFF]/45">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center -space-x-1.5">
                {PREVIEW_TEAM_AVATARS.map((member) => (
                  <TeammateAvatar
                    key={member.name}
                    avatarKey={member.avatarKey}
                    name={member.name}
                    size="sm"
                    isActiveNow
                    showPresenceDot
                  />
                ))}
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#4361EE] dark:text-[#93B4FF]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                SHA-256 Proof
              </span>
            </div>

            <h3 className="mt-4 text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              22-Agent AI Team &amp; Daily Growth Tracker
            </h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
              Your private AI Team monitors published URLs for striking-distance climbs and schema
              drift, while Growth Tracker logs daily Google Search Console &amp; social deltas with
              embeddable public proof.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-3.5 dark:border-white/[0.08]">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              GSC + Daily Alerts
            </span>
            <Link
              href="/studio/growth"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#4361EE] transition hover:underline dark:text-[#93B4FF]"
            >
              <span>Growth Tracker</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
