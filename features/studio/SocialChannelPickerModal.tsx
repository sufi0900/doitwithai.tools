"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Crown, Loader2, Lock, Sparkles, X } from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { invalidateStudioQuotaCache, useStudioQuota } from "@/lib/billing/use-studio-quota";
import { SocialBrandIcon } from "./SocialBrandIcon";

const ALL_SOCIAL_CHANNELS = [
  { id: "LinkedIn", label: "LinkedIn (Personal + Company)" },
  { id: "Pinterest", label: "Pinterest" },
  { id: "Substack", label: "Substack" },
  { id: "Medium", label: "Medium" },
  { id: "YouTube", label: "YouTube & Shorts" },
  { id: "TikTok", label: "TikTok" },
  { id: "Instagram", label: "Instagram" },
  { id: "X", label: "X (Twitter)" },
  { id: "Threads", label: "Threads" },
  { id: "Facebook", label: "Facebook" },
  { id: "Reddit", label: "Reddit" },
  { id: "Quora", label: "Quora" },
  { id: "Bluesky", label: "Bluesky" },
];

export default function SocialChannelPickerModal({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved?: (channels: string[]) => void;
}) {
  const liveQuota = useStudioQuota();
  const maxChannels = liveQuota.maxSocialChannels > 0 && liveQuota.maxSocialChannels < 13
    ? liveQuota.maxSocialChannels
    : 2;
  const lockedChannels = liveQuota.selectedSocialChannels;

  const [selected, setSelected] = useState<string[]>(lockedChannels);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSelected(lockedChannels);
      setError(null);
    }
  }, [open, lockedChannels]);

  if (!open) return null;

  const isLockedExisting = (id: string) =>
    lockedChannels.some((c) => c.toLowerCase() === id.toLowerCase());

  const isSelected = (id: string) =>
    selected.some((c) => c.toLowerCase() === id.toLowerCase());

  const toggleChannel = (id: string) => {
    if (isLockedExisting(id)) return;
    setError(null);
    setSelected((prev) => {
      if (prev.some((c) => c.toLowerCase() === id.toLowerCase())) {
        return prev.filter((c) => c.toLowerCase() !== id.toLowerCase());
      }
      if (prev.length >= maxChannels) {
        setError(`Your ${liveQuota.policy.label} plan allows up to ${maxChannels} active channels. Deselect a new pick or upgrade for more.`);
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSave = async () => {
    if (selected.length === 0) {
      setError(`Choose up to ${maxChannels} social channels to continue.`);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await authorizedWebsiteFetch("/api/billing/social-channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channels: selected }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        selectedChannels?: string[];
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not save your selected channels.");
        return;
      }
      invalidateStudioQuotaCache();
      onSaved?.(data.selectedChannels ?? selected);
      onClose();
    } catch {
      setError("Network error while saving your channels. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="social-channel-picker-title"
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-studioBackdropIn motion-reduce:animate-none"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-3xl border border-slate-700 bg-[#0F172A] p-6 text-slate-100 shadow-2xl animate-studioModalIn motion-reduce:animate-none sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close channel picker"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X size={18} />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/40 bg-[#5271FF]/15 px-3 py-1 text-xs font-bold text-[#9aabff]">
          <Sparkles size={13} />
          Choose Your {maxChannels} Active Social Channels ({liveQuota.policy.label} Plan)
        </span>

        <h2
          id="social-channel-picker-title"
          className="mt-3 text-xl font-extrabold text-white"
        >
          Pick Your {maxChannels} Social Channels
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
          Your {liveQuota.policy.label} plan includes <strong>{maxChannels} active social channels</strong> for new AI generation (shared across Social Studio, Keyword Research, and Content Writer). Once saved, your active channels stay locked until your monthly quota reset — and any existing posts on other channels always stay visible, editable, and exportable in Archive Mode.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {ALL_SOCIAL_CHANNELS.map((ch) => {
            const active = isSelected(ch.id);
            const locked = isLockedExisting(ch.id);
            const atCap = !active && selected.length >= maxChannels;
            return (
              <button
                key={ch.id}
                type="button"
                disabled={locked || atCap}
                onClick={() => toggleChannel(ch.id)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition ${
                  active
                    ? "border-[#5271FF] bg-[#5271FF]/20 text-white"
                    : atCap
                      ? "cursor-not-allowed border-slate-800 bg-slate-900/50 text-slate-500"
                      : "border-slate-700 bg-slate-900/80 text-slate-200 hover:border-[#5271FF]/60"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <SocialBrandIcon channel={ch.id} size={18} />
                  <span className="truncate">{ch.label}</span>
                </span>
                {locked ? (
                  <Lock size={12} className="shrink-0 text-amber-400" />
                ) : active ? (
                  <Check size={13} className="shrink-0 text-[#9aabff]" />
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-xs text-slate-300">
          <span>
            Selected: <strong className="text-white">{selected.length} / {maxChannels}</strong>
          </span>
          <Link
            href="/studio/usage"
            onClick={onClose}
            className="inline-flex items-center gap-1 font-bold text-amber-300 hover:underline"
          >
            <Crown size={12} />
            Need all 10? Upgrade
          </Link>
        </div>

        {error && (
          <p className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300">
            {error}
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || selected.length === 0}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-extrabold text-white shadow transition hover:bg-[#4361EE] disabled:opacity-50"
          >
            {saving && <Loader2 size={13} className="animate-spin" />}
            <span>Confirm &amp; Lock {selected.length}/{maxChannels} Channels</span>
          </button>
        </div>
      </div>
    </div>
  );
}
