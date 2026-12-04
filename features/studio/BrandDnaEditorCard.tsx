"use client";

import React, { useEffect, useState } from "react";
import { Check, Pencil, Save, X } from "lucide-react";
import { sanitizeSiteNiche } from "@/lib/studio/brand-dna-cleaner";
import { saveStudioStateOptimistic } from "@/lib/studio/store";
import type { ConnectedStudioSite } from "@/lib/studio/types";
import { STUDIO_TOKENS } from "./ui";

/**
 * Editable Website Knowledge Base & Brand DNA panel mounted inside /studio/overview.
 * Persists niche, core offer, target audience, brand color, and topical pillars
 * so Keyword Discovery, Content Writer, and Article AI share accurate brand context.
 */
export function BrandDnaEditorCard({
  site,
  onSaved,
}: {
  site: ConnectedStudioSite;
  onSaved?: (updated: ConnectedStudioSite) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [niche, setNiche] = useState(site.niche || "");
  const [audience, setAudience] = useState(site.audience || "");
  const [coreOffer, setCoreOffer] = useState(site.coreOfferSummary || "");
  const [primaryGoal, setPrimaryGoal] = useState(site.primaryGoal || "");
  const [brandColor, setBrandColor] = useState(site.brandColorHex || "#4F6BFF");
  const [pillarsText, setPillarsText] = useState(
    (site.detectedContentPillars || []).join(", "),
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [nicheError, setNicheError] = useState("");

  useEffect(() => {
    setNiche(site.niche || "");
    setNicheError("");
    setAudience(site.audience || "");
    setCoreOffer(site.coreOfferSummary || "");
    setPrimaryGoal(site.primaryGoal || "");
    setBrandColor(site.brandColorHex || "#4F6BFF");
    setPillarsText((site.detectedContentPillars || []).join(", "));
  }, [site]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const safeNiche = sanitizeSiteNiche(niche, false);
    if (niche.trim() && !safeNiche) {
      setNicheError("Enter a business category, such as Area Rug Cleaning & Restoration.");
      return;
    }
    const parsedPillars = pillarsText
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, 8);

    let updatedSite: ConnectedStudioSite | null = null;
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      sites: prev.sites.map((item) => {
        if (item.id !== site.id) return item;
        updatedSite = {
          ...item,
          niche: safeNiche || sanitizeSiteNiche(item.niche, false) || "Unclassified online business",
          audience: audience.trim() || item.audience,
          coreOfferSummary: coreOffer.trim() || undefined,
          primaryGoal: primaryGoal.trim() || item.primaryGoal,
          brandColorHex: /^#[0-9a-f]{6}$/i.test(brandColor.trim())
            ? brandColor.trim()
            : item.brandColorHex,
          detectedContentPillars: parsedPillars,
          updatedAtIso: new Date().toISOString(),
        };
        return updatedSite;
      }),
    }));

    if (updatedSite) {
      onSaved?.(updatedSite);
    }

    setEditing(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  return (
    <section
      data-testid="brand-dna-knowledge-base-card"
      className={`${STUDIO_TOKENS.card} p-5`}
      aria-labelledby="brand-dna-kb-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3.5 dark:border-white/[0.08]">
        <div>
          <h2
            id="brand-dna-kb-heading"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            Website Knowledge Base &amp; Brand DNA
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Shared automatically with Keyword Research, Content Writer, and Article AI.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Check size={13} /> Saved
            </span>
          )}
          {!editing ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={STUDIO_TOKENS.secondaryBtn}
            >
              <Pencil size={12} />
              <span>Edit Brand DNA</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(false)}
              className={STUDIO_TOKENS.ghostBtn}
            >
              <X size={13} />
              <span>Cancel</span>
            </button>
          )}
        </div>
      </div>

      {!editing ? (
        <dl className="mt-4 grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">
              Niche / Industry
            </dt>
            <dd className="mt-1 font-semibold text-slate-900 dark:text-white">
              {site.niche || "Not set"}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">
              Target Audience
            </dt>
            <dd className="mt-1 font-medium text-slate-800 dark:text-slate-200">
              {site.audience || "Not set"}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">
              Brand Accent Color
            </dt>
            <dd className="mt-1 flex items-center gap-2 font-mono text-slate-800 dark:text-slate-200">
              <span
                className="inline-block h-4 w-4 rounded border border-slate-300/60 dark:border-white/20"
                style={{ backgroundColor: site.brandColorHex || "#4F6BFF" }}
              />
              <span>{site.brandColorHex || "#4F6BFF"}</span>
            </dd>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <dt className="font-medium text-slate-500 dark:text-slate-400">
              Core Services &amp; Positioning
            </dt>
            <dd className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
              {site.coreOfferSummary || site.primaryGoal || "Click Edit Brand DNA to define your core offer and positioning."}
            </dd>
          </div>
        </dl>
      ) : (
        <form onSubmit={handleSave} className="mt-4 grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Niche / Industry
            </label>
            <input
              type="text"
              value={niche}
              onChange={(e) => { setNiche(e.target.value); setNicheError(""); }}
              aria-invalid={Boolean(nicheError)}
              aria-describedby={nicheError ? "brand-dna-niche-error" : undefined}
              placeholder="e.g. Area Rug Cleaning & Restoration"
              className={STUDIO_TOKENS.input}
            />
            {nicheError && <p id="brand-dna-niche-error" role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">{nicheError}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Target Audience
            </label>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g. NYC homeowners, interior designers"
              className={STUDIO_TOKENS.input}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Core Offer / Services Summary
            </label>
            <textarea
              rows={2}
              value={coreOffer}
              onChange={(e) => setCoreOffer(e.target.value)}
              placeholder="Describe what your business offers, key differentiators, and locations served..."
              className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:border-[#4F6BFF] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Topical Pillars (comma-separated)
            </label>
            <input
              type="text"
              value={pillarsText}
              onChange={(e) => setPillarsText(e.target.value)}
              placeholder="Rug Care, Stain Removal, Restoration"
              className={STUDIO_TOKENS.input}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Brand Accent Hex
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={/^#[0-9a-f]{6}$/i.test(brandColor) ? brandColor : "#4F6BFF"}
                onChange={(e) => setBrandColor(e.target.value)}
                className="h-9 w-11 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-0.5 dark:border-white/10"
              />
              <input
                type="text"
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
                className={`${STUDIO_TOKENS.input} font-mono`}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="submit" className={STUDIO_TOKENS.primaryBtn}>
              <Save size={13} />
              <span>Save Brand DNA</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
