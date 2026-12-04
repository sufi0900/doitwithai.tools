"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Sparkles, Trash2 } from "lucide-react";
import {
  analyzeBrandVoiceSample,
  deleteBrandVoiceProfile,
  loadSavedBrandVoices,
  saveBrandVoiceProfile,
  type BrandVoiceProfile,
} from "./brand-voice-dna";

export function BrandVoiceDnaCard({
  activeVoiceId,
  onSelectVoice,
  className = "",
}: {
  activeVoiceId?: string | null;
  onSelectVoice?: (profile: BrandVoiceProfile | null) => void;
  className?: string;
}) {
  const [voices, setVoices] = useState<BrandVoiceProfile[]>([]);
  const [name, setName] = useState("");
  const [sample, setSample] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setVoices(loadSavedBrandVoices());
  }, []);

  const handleExtract = () => {
    if (sample.trim().length < 60) {
      setError("Paste at least 60 characters (2–3 sentences) so we can analyze your rhythm and tone.");
      return;
    }
    setError(null);
    const extracted = analyzeBrandVoiceSample(sample, name || "My Brand Voice");
    const updated = saveBrandVoiceProfile(extracted);
    setVoices(updated);
    onSelectVoice?.(extracted);
    setName("");
    setSample("");
  };

  return (
    <div
      data-testid="brand-voice-dna-card"
      className={`rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold">
          <Sparkles className="h-3.5 w-3.5 text-[#3B5BDB] dark:text-[#7892FF]" aria-hidden />
          <span>Brand Voice DNA Extractor</span>
        </span>
        <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
          0-Token Analysis
        </span>
      </div>
      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
        Paste 1–2 paragraphs of your writing to save a reusable tone &amp; rhythm profile for Standalone or Connected drafts.
      </p>

      <div className="mt-3 space-y-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Voice profile name (e.g. Founder Technical Blog)"
          className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#11141B]"
        />
        <textarea
          rows={3}
          value={sample}
          onChange={(e) => setSample(e.target.value)}
          placeholder="Paste 2–4 sample sentences that sound like your brand..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs outline-none focus:border-[#3B5BDB] dark:border-white/15 dark:bg-[#11141B]"
        />
        {error ? (
          <p role="alert" className="text-[11px] font-medium text-rose-500">
            {error}
          </p>
        ) : null}
        <button
          type="button"
          onClick={handleExtract}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3 text-[11px] font-semibold text-white transition hover:bg-[#324EC2]"
        >
          <Sparkles className="h-3 w-3" aria-hidden />
          <span>Extract &amp; Save Brand Voice</span>
        </button>
      </div>

      {voices.length > 0 ? (
        <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 dark:border-white/[0.08]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Saved Voices ({voices.length})
          </div>
          {voices.map((v) => {
            const active = activeVoiceId === v.id;
            return (
              <div
                key={v.id}
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                  active
                    ? "border-[#3B5BDB] bg-blue-50/50 dark:border-[#7892FF] dark:bg-[#1B2338]"
                    : "border-slate-200 bg-slate-50/70 dark:border-white/[0.07] dark:bg-[#181C24]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectVoice?.(active ? null : v)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    {active ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden />
                    ) : null}
                    <span className="truncate">{v.name}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {v.toneDescriptors.join(" · ")} · ~{v.avgWordsPerSentence}w/sentence
                  </div>
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${v.name}`}
                  onClick={() => {
                    const updated = deleteBrandVoiceProfile(v.id);
                    setVoices(updated);
                    if (active) onSelectVoice?.(null);
                  }}
                  className="text-slate-400 hover:text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
