"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Clock,
  Crown,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { SocialBrandIcon } from "../SocialBrandIcon";
import { STUDIO_TOKENS } from "./StudioPrimitives";
import {
  CORE_FEED_TEAMMATES,
  SOCIAL_FEED_TEAMMATES,
} from "@/lib/studio/team-feed/registry";
import type { FeedTeammateDto, TeamPace } from "@/lib/studio/team-feed/types";
import { TeammateAvatar } from "./TeammateAvatar";

export function TeamFeedActivationGate({
  siteName,
  siteUrl,
  teammates,
  planLabel,
  socialChannelsMax,
  selectedSocialChannels,
  peerInteractionsUnlocked,
  activating,
  error,
  onActivate,
}: {
  siteName: string;
  siteUrl: string;
  teammates: FeedTeammateDto[];
  planLabel: string;
  socialChannelsMax: number;
  selectedSocialChannels: string[];
  peerInteractionsUnlocked: boolean;
  activating: boolean;
  error: string;
  onActivate: (opts: { teamPace: TeamPace; enabledSocialChannels: string[] }) => void;
}) {
  const isCappedPlan = socialChannelsMax > 0 && socialChannelsMax < 13;

  const initialPicked = useMemo(() => {
    if (selectedSocialChannels.length > 0) {
      return selectedSocialChannels.slice(0, socialChannelsMax);
    }
    const alreadyActive = teammates
      .filter((t) => t.kind === "social" && t.isActive && t.channelSlot)
      .map((t) => t.channelSlot!);
    if (alreadyActive.length > 0) return alreadyActive;
    return ["LinkedIn", "Pinterest"].slice(0, isCappedPlan ? socialChannelsMax : 2);
  }, [selectedSocialChannels, socialChannelsMax, teammates, isCappedPlan]);

  const [pickedChannels, setPickedChannels] = useState<string[]>(initialPicked);
  const [teamPace, setTeamPace] = useState<TeamPace>("balanced");
  const [localError, setLocalError] = useState("");

  const lockedExistingSet = useMemo(
    () => new Set(selectedSocialChannels.map((c) => c.toLowerCase())),
    [selectedSocialChannels],
  );

  const toggleSocial = (channelSlot: string) => {
    setLocalError("");
    const lower = channelSlot.toLowerCase();
    // On Free/Starter, previously locked plan channels cannot be swapped mid-cycle
    if (isCappedPlan && lockedExistingSet.has(lower)) return;

    setPickedChannels((prev) => {
      const exists = prev.some((c) => c.toLowerCase() === lower);
      if (exists) {
        return prev.filter((c) => c.toLowerCase() !== lower);
      }
      if (isCappedPlan && prev.length >= socialChannelsMax) {
        setLocalError(
          `Your ${planLabel} plan allows up to ${socialChannelsMax} active social channels across Integrations, Social Studio, and Team Feed. Deselect another pick or upgrade to Pro for all 13.`,
        );
        return prev;
      }
      return [...prev, channelSlot];
    });
  };

  const allSocialSlots = useMemo(
    () => SOCIAL_FEED_TEAMMATES.map((s) => s.channelSlot!).filter(Boolean),
    [],
  );

  const handleSelectAllSocial = () => {
    setLocalError("");
    if (!isCappedPlan) {
      setPickedChannels(allSocialSlots);
      return;
    }
    const next = [...pickedChannels];
    for (const slot of allSocialSlots) {
      if (next.length >= socialChannelsMax) break;
      if (!next.some((c) => c.toLowerCase() === slot.toLowerCase())) {
        next.push(slot);
      }
    }
    setPickedChannels(next);
  };

  const teammateById = useMemo(() => {
    const m = new Map<string, FeedTeammateDto>();
    for (const t of teammates) m.set(t.agentId, t);
    return m;
  }, [teammates]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT (7 COLS): TEAM SELECTION & ACTIVATION */}
        <div className={`space-y-6 p-6 lg:col-span-7 ${STUDIO_TOKENS.card}`}>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#3B5BDB] dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/15 dark:text-[#9aabff]">
                <Users size={12} />
                Private Per-Website AI Team
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                {planLabel} Plan
              </span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Activate Your AI Team for {siteName}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Every website in your Studio gets its own strictly isolated AI specialist roster. Once activated, your active teammates monitor{" "}
              <strong className="text-slate-800 dark:text-slate-200">
                {siteUrl ? siteUrl.replace(/^https?:\/\//i, "") : siteName}
              </strong>{" "}
              and deliver calm, actionable briefings straight to this feed — never auto-publishing without your click.
            </p>
          </div>

          {/* Core Specialists */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Core SEO &amp; Growth Specialists
              </h3>
              <span className="text-[11px] text-slate-500">
                {CORE_FEED_TEAMMATES.filter((c) => !teammateById.get(c.agentId)?.planLocked).length} of{" "}
                {CORE_FEED_TEAMMATES.length} unlocked
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
              {CORE_FEED_TEAMMATES.map((spec) => {
                const dto = teammateById.get(spec.agentId);
                const locked = Boolean(dto?.planLocked);
                return (
                  <div
                    key={spec.agentId}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 ${
                      locked
                        ? "border-slate-200/70 bg-slate-50/50 opacity-65 dark:border-white/[0.05] dark:bg-white/[0.01]"
                        : "border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#14171D]"
                    }`}
                  >
                    <TeammateAvatar
                      avatarKey={dto?.avatarKey || spec.defaultAvatarKey}
                      customAvatarUrl={dto?.customAvatarUrl}
                      name={dto?.displayName || spec.defaultName}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {dto?.displayName || spec.defaultName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {spec.shortRole}
                      </p>
                    </div>
                    {locked ? (
                      <Lock size={12} className="shrink-0 text-slate-400" />
                    ) : (
                      <Check size={13} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Social Channel Specialists (Synced with Plan Cap!) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Active Social Media Specialists ({pickedChannels.length}
                {isCappedPlan ? ` / ${socialChannelsMax} max` : ` / ${allSocialSlots.length}`})
              </h3>
              <div className="flex items-center gap-2">
                {!isCappedPlan && pickedChannels.length < allSocialSlots.length && (
                  <button
                    type="button"
                    onClick={handleSelectAllSocial}
                    className="rounded-lg border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2.5 py-1 text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB]/15 dark:border-[#4F6BFF]/35 dark:text-[#9aabff]"
                  >
                    Select All ({allSocialSlots.length})
                  </button>
                )}
                {isCappedPlan && (
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                  >
                    <Crown size={11} />
                    <span>Upgrade to Pro for all 13</span>
                  </Link>
                )}
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isCappedPlan ? (
                <>
                  Your <strong>{planLabel}</strong> plan keeps Integrations, Social Studio, and Team Feed synchronized strictly to your{" "}
                  <strong>{socialChannelsMax} chosen channels</strong>.
                </>
              ) : (
                <>
                  You can activate any or all social specialists — even channels not yet connected in Integrations will still post strategies, ideas &amp; keyword angles for you.
                </>
              )}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SOCIAL_FEED_TEAMMATES.map((spec) => {
                const slot = spec.channelSlot || "";
                const lower = slot.toLowerCase();
                const dto = teammateById.get(spec.agentId);
                const selected = pickedChannels.some((c) => c.toLowerCase() === lower);
                const lockedExisting = isCappedPlan && lockedExistingSet.has(lower);
                const atCap =
                  isCappedPlan && !selected && pickedChannels.length >= socialChannelsMax;
                const statusText = dto?.supportsDirectIntegration
                  ? dto.integrationConnected
                    ? "Connected"
                    : "Not connected"
                  : "Copy mode";
                return (
                  <button
                    key={spec.agentId}
                    type="button"
                    disabled={atCap}
                    onClick={() => toggleSocial(slot)}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                      selected
                        ? "border-[#3B5BDB] bg-[#3B5BDB]/[0.08] text-slate-900 dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15 dark:text-white"
                        : atCap
                          ? "cursor-not-allowed border-slate-200/60 bg-slate-50/50 text-slate-400 dark:border-white/[0.04] dark:bg-white/[0.01] dark:text-slate-600"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-300 dark:hover:border-white/20"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <SocialBrandIcon channel={slot} size={15} />
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold">{slot}</span>
                        <span
                          className={`block truncate text-[10px] ${
                            dto?.supportsDirectIntegration
                              ? dto.integrationConnected
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-amber-600 dark:text-amber-400"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          {statusText}
                        </span>
                      </span>
                    </span>
                    {lockedExisting ? (
                      <Lock size={12} className="shrink-0 text-[#3B5BDB] dark:text-[#7E96FF]" />
                    ) : selected ? (
                      <Check size={13} className="shrink-0 text-[#3B5BDB] dark:text-[#7E96FF]" />
                    ) : atCap ? (
                      <Lock size={11} className="shrink-0 opacity-60" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Team Pace */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Daily Briefing Pace
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "quiet", label: "Quiet Focus", sub: "Up to 2 / day" },
                  { id: "balanced", label: "Balanced", sub: "Up to 5 / day" },
                  { id: "active", label: "High Velocity", sub: "Up to 8 / day" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setTeamPace(p.id)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition ${
                    teamPace === p.id
                      ? "border-[#3B5BDB] bg-[#3B5BDB]/[0.08] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#14171D]"
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{p.label}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{p.sub}</p>
                </button>
              ))}
            </div>
          </div>

          {(localError || error) && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
              {localError || error}
            </div>
          )}

          <button
            type="button"
            disabled={activating}
            onClick={() =>
              onActivate({
                teamPace,
                enabledSocialChannels: pickedChannels,
              })
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B5BDB] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#364FC7] disabled:opacity-60 dark:bg-[#4F6BFF] dark:hover:bg-[#435EE8]"
          >
            {activating ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Sparkles size={16} />
            )}
            <span>
              {activating
                ? `Activating AI Team for ${siteName}...`
                : `Activate AI Team for ${siteName}`}
            </span>
          </button>
        </div>

        {/* RIGHT (5 COLS): NATURAL ROLLOUT EXPLAINER */}
        <div className="space-y-5 lg:col-span-5">
          <div className={`space-y-4 p-6 ${STUDIO_TOKENS.card}`}>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              How Your Private AI Team Works
            </h3>
            <div className="space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200">
                  1
                </span>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Natural Staggered Wake-Ups (No Bot Flood)
                  </p>
                  <p className="mt-0.5">
                    Right after activation, DoIt Chief posts one kickoff briefing. Your remaining specialists wake up naturally across the next several hours so the feed feels calm and genuinely human.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200">
                  2
                </span>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    100% Real Data &amp; Strictly Isolated Per Website
                  </p>
                  <p className="mt-0.5">
                    Every score, URL, keyword, and post idea is grounded strictly in{" "}
                    <strong>{siteName}</strong>&apos;s own Studio workspace — zero fabricated numbers and zero leakage between websites.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200">
                  3
                </span>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    7-Day Rolling Stream + Permanent Saved Bookmarks
                  </p>
                  <p className="mt-0.5">
                    Routine briefings auto-clean after 14 days so your workspace stays uncluttered, while anything you bookmark stays saved permanently.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs text-slate-600 dark:border-white/[0.06] dark:bg-[#14171D] dark:text-slate-400">
              <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                <ShieldCheck size={14} className="text-emerald-600 dark:text-emerald-400" />
                <span>Zero Auto-Publishing Guarantee</span>
              </div>
              <p className="mt-1">
                Teammates prepare ideas, surface alerts, and tee up 1-click deep links — they never publish or spend credits without your explicit click.
              </p>
            </div>

            {!peerInteractionsUnlocked && (
              <div className="rounded-xl border border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.05] p-3.5 text-xs dark:border-[#4F6BFF]/30 dark:bg-[#4F6BFF]/10">
                <div className="flex items-center gap-1.5 font-semibold text-[#3B5BDB] dark:text-[#9aabff]">
                  <Clock size={13} />
                  <span>Unlock Full Living Team on Pro &amp; Agency</span>
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  Pro unlocks all 9 Core + 13 Social specialists, cross-teammate synergy comments, weekly 2027 strategy briefs, and custom teammate names &amp; avatars.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
