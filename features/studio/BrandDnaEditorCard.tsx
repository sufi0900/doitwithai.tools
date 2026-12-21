"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  Layers,
  Loader2,
  Palette,
  Pencil,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X,
} from "lucide-react";
import { sanitizeSiteNiche } from "@/lib/studio/brand-dna-cleaner";
import {
  buildBrandProfileV2FromLegacySite,
  computeBrandProfileReadiness,
  mergeUserOverridesIntoBrandProfile,
  syncLegacyFieldsFromBrandProfileV2,
  type BrandProfileV2,
  type FieldEvidenceStatus,
} from "@/lib/studio/brand-profile-v2";
import { syncSiteToCloud } from "@/lib/studio/cloud-sync-client";
import { saveStudioStateOptimistic } from "@/lib/studio/store";
import type {
  AuthorAuthorityProfile,
  AuthorVoiceStance,
  ConnectedStudioSite,
} from "@/lib/studio/types";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { STUDIO_TOKENS } from "./ui";

type ReportTab =
  | "overview"
  | "offers"
  | "audiences"
  | "pillars"
  | "voice"
  | "visuals";

function StatusBadge({ status }: { status: FieldEvidenceStatus | "verified" | "missing" }) {
  if (status === "user_confirmed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
        Confirmed by you
      </span>
    );
  }
  if (status === "detected" || status === "verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
        Detected
      </span>
    );
  }
  if (status === "needs_review" || status === "suggested") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
        Needs review
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-300/80 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
      Not found
    </span>
  );
}

/**
 * Tabbed Brand Intelligence Report & Editable Knowledge Base mounted inside /studio/overview.
 * Displays field-level evidence, readiness dimensions, multi-model classification,
 * verified offers/CTAs, audience ICPs, locale-filtered pillars, voice samples, and role-based palette.
 */
export function BrandDnaEditorCard({
  site,
  onSaved,
}: {
  site: ConnectedStudioSite;
  onSaved?: (updated: ConnectedStudioSite) => void;
}) {
  const profile = useMemo(() => buildBrandProfileV2FromLegacySite(site), [site]);
  const readiness = useMemo(() => computeBrandProfileReadiness(profile), [profile]);
  const isExternalWebsite =
    site.sourceType !== "brand-profile" && Boolean(site.url?.trim()) && !site.url.startsWith("profile://");

  const [activeTab, setActiveTab] = useState<ReportTab>("overview");
  const [editing, setEditing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanStatusText, setScanStatusText] = useState("");
  const [scanError, setScanError] = useState("");

  const [niche, setNiche] = useState(site.niche || "");
  const [audience, setAudience] = useState(site.audience || "");
  const [coreOffer, setCoreOffer] = useState(site.coreOfferSummary || "");
  const [primaryGoal, setPrimaryGoal] = useState(site.primaryGoal || "");
  const [brandColor, setBrandColor] = useState(
    profile.visualIdentity.palette.primary.hex || site.brandColorHex || "#4F6BFF",
  );
  const [pillarsText, setPillarsText] = useState(
    (profile.topicPillars.length > 0
      ? profile.topicPillars.map((p) => p.label)
      : site.detectedContentPillars || []
    ).join(", "),
  );
  const [primaryCtaUrl, setPrimaryCtaUrl] = useState(
    profile.userOverrides.primaryCtaUrl || profile.conversionMap.ctas[0]?.targetUrl || "",
  );
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState(
    profile.userOverrides.primaryCtaLabel || profile.conversionMap.ctas[0]?.label || "",
  );
  const [authorName, setAuthorName] = useState(site.authorAuthorityProfile?.authorName || "");
  const [authorRole, setAuthorRole] = useState(site.authorAuthorityProfile?.authorRole || "");
  const [experienceAngle, setExperienceAngle] = useState(
    site.authorAuthorityProfile?.experienceAngle || "",
  );
  const [voiceStance, setVoiceStance] = useState<AuthorVoiceStance | "">(
    site.authorAuthorityProfile?.voiceStance || "",
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [nicheError, setNicheError] = useState("");

  useEffect(() => {
    setNiche(site.niche || "");
    setNicheError("");
    setAudience(site.audience || "");
    setCoreOffer(site.coreOfferSummary || "");
    setPrimaryGoal(site.primaryGoal || "");
    setBrandColor(profile.visualIdentity.palette.primary.hex || site.brandColorHex || "#4F6BFF");
    setPillarsText(
      (profile.topicPillars.length > 0
        ? profile.topicPillars.map((p) => p.label)
        : site.detectedContentPillars || []
      ).join(", "),
    );
    setPrimaryCtaUrl(
      profile.userOverrides.primaryCtaUrl || profile.conversionMap.ctas[0]?.targetUrl || "",
    );
    setPrimaryCtaLabel(
      profile.userOverrides.primaryCtaLabel || profile.conversionMap.ctas[0]?.label || "",
    );
    setAuthorName(site.authorAuthorityProfile?.authorName || "");
    setAuthorRole(site.authorAuthorityProfile?.authorRole || "");
    setExperienceAngle(site.authorAuthorityProfile?.experienceAngle || "");
    setVoiceStance(site.authorAuthorityProfile?.voiceStance || "");
  }, [site, profile]);

  const handleDeepScan = async (forceRefresh = true) => {
    if (!isExternalWebsite || scanning) return;
    setScanning(true);
    setScanError("");
    setScanStatusText("Sampling representative pages, first-party CSS palette & offers...");
    try {
      const res = await authorizedWebsiteFetch("/api/studio/brand-profile/analyze", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: site.id,
          siteUrl: site.url,
          siteName: site.name,
          forceRefresh,
          sitemapUrls: (site.sitemapUrls || []).slice(0, 500),
          existingProfile: site.brandProfileV2 || null,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        profile?: BrandProfileV2;
      };
      if (!res.ok || !data.ok || !data.profile) {
        throw new Error(data.error || "Deep Brand DNA scan failed. Please try again.");
      }

      let updatedSite: ConnectedStudioSite | null = null;
      saveStudioStateOptimistic((prev) => ({
        ...prev,
        sites: prev.sites.map((item) => {
          if (item.id !== site.id) return item;
          updatedSite = syncLegacyFieldsFromBrandProfileV2(item, data.profile!);
          return updatedSite;
        }),
      }));

      if (updatedSite) {
        onSaved?.(updatedSite);
        void syncSiteToCloud(updatedSite);
      }
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2600);
    } catch (err) {
      setScanError(err instanceof Error ? err.message : "Could not complete deep scan.");
    } finally {
      setScanning(false);
      setScanStatusText("");
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const safeNiche = sanitizeSiteNiche(niche, false);
    if (niche.trim() && !safeNiche) {
      setNicheError("Enter a business category, such as Digital Marketing or Area Rug Cleaning.");
      return;
    }
    const parsedPillars = pillarsText
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, 10);

    const nextAuthorProfile: AuthorAuthorityProfile | undefined =
      authorName.trim() || authorRole.trim() || experienceAngle.trim() || voiceStance
        ? {
            ...(authorName.trim() ? { authorName: authorName.trim().slice(0, 100) } : {}),
            ...(authorRole.trim() ? { authorRole: authorRole.trim().slice(0, 120) } : {}),
            ...(experienceAngle.trim()
              ? { experienceAngle: experienceAngle.trim().slice(0, 260) }
              : {}),
            ...(voiceStance ? { voiceStance } : {}),
          }
        : undefined;

    const updatedProfile = mergeUserOverridesIntoBrandProfile(profile, {
      ...(safeNiche ? { niche: safeNiche } : {}),
      ...(audience.trim() ? { audience: audience.trim() } : {}),
      ...(coreOffer.trim() ? { coreOfferSummary: coreOffer.trim() } : {}),
      ...(primaryGoal.trim() ? { primaryGoal: primaryGoal.trim() } : {}),
      ...(/^#[0-9a-f]{6}$/i.test(brandColor.trim())
        ? { brandColorHex: brandColor.trim().toUpperCase() }
        : {}),
      ...(parsedPillars.length ? { topicPillars: parsedPillars } : {}),
      ...(primaryCtaUrl.trim() ? { primaryCtaUrl: primaryCtaUrl.trim() } : {}),
      ...(primaryCtaLabel.trim() ? { primaryCtaLabel: primaryCtaLabel.trim() } : {}),
    });

    let updatedSite: ConnectedStudioSite | null = null;
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      sites: prev.sites.map((item) => {
        if (item.id !== site.id) return item;
        const synced = syncLegacyFieldsFromBrandProfileV2(item, updatedProfile);
        updatedSite = {
          ...synced,
          primaryGoal: primaryGoal.trim() || synced.primaryGoal,
          authorAuthorityProfile: nextAuthorProfile,
        };
        return updatedSite;
      }),
    }));

    if (updatedSite) {
      onSaved?.(updatedSite);
      void syncSiteToCloud(updatedSite);
    }

    setEditing(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  const tabs: Array<{ id: ReportTab; label: string; icon: React.ComponentType<{ size?: number | string }> }> = [
    { id: "overview", label: "Overview", icon: ShieldCheck },
    { id: "offers", label: `Offers & CTAs (${profile.offers.length})`, icon: Target },
    { id: "audiences", label: `Audiences (${profile.audienceSegments.length})`, icon: Users },
    { id: "pillars", label: `Pillars (${profile.topicPillars.length})`, icon: Layers },
    { id: "voice", label: "Voice", icon: Sparkles },
    { id: "visuals", label: "Palette & Evidence", icon: Palette },
  ];

  return (
    <section
      data-testid="brand-dna-knowledge-base-card"
      className={`${STUDIO_TOKENS.card} p-5`}
      aria-labelledby="brand-dna-kb-heading"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3.5 dark:border-white/[0.08]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="brand-dna-kb-heading"
              className="text-sm font-semibold text-slate-900 dark:text-white"
            >
              Website Knowledge Base &amp; Brand Intelligence
            </h2>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              v{profile.profileVersion} · {readiness.verifiedCount}/{readiness.totalDimensions} verified
            </span>
            {profile.primaryLocale && (
              <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-sky-700 dark:text-sky-300">
                {profile.primaryLocale}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Evidence-backed Brand DNA shared selectively with Content Writer, Internal Linking, CTAs, and Visual Studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Check size={13} /> Saved
            </span>
          )}
          {isExternalWebsite && !editing && (
            <button
              type="button"
              disabled={scanning}
              onClick={() => void handleDeepScan(true)}
              className={STUDIO_TOKENS.secondaryBtn}
            >
              {scanning ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
              <span>{scanning ? "Scanning..." : "Deep Rescan"}</span>
            </button>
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

      {/* Preliminary Upgrade Banner */}
      {!editing && isExternalWebsite && profile.analysisStatus === "preliminary" && !scanning && (
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2.5 text-xs text-indigo-900 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-100">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="shrink-0 text-indigo-600 dark:text-indigo-300" />
            <span>
              <strong>Preliminary profile active.</strong> Run a 1-click Deep Brand DNA Scan to sample key pages, detect real offers/CTAs, filter foreign locales, and extract your true brand color.
            </span>
          </div>
          <button
            type="button"
            onClick={() => void handleDeepScan(true)}
            className="shrink-0 rounded-lg bg-[#5271FF] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#3f5df0]"
          >
            Run Deep Brand Scan
          </button>
        </div>
      )}

      {scanning && (
        <div className="mt-3.5 flex items-center gap-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2.5 text-xs text-indigo-900 dark:text-indigo-100">
          <Loader2 size={14} className="animate-spin text-indigo-500" />
          <span>{scanStatusText || "Analyzing connected website..."}</span>
        </div>
      )}

      {scanError && (
        <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertTriangle size={14} className="shrink-0" />
          <span>{scanError}</span>
        </div>
      )}

      {!editing ? (
        <>
          {/* Report Navigation Tabs */}
          <div className="mt-4 flex flex-wrap gap-1.5 border-b border-slate-200/80 pb-3 dark:border-white/[0.08]">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#4F6BFF] text-white shadow-xs"
                      : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                  }`}
                >
                  <Icon size={12} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="mt-4 space-y-4">
              <dl className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
                    <span>Industry &amp; Niche</span>
                    <StatusBadge status={profile.identity.subNiche.status} />
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {profile.identity.primaryIndustry.value &&
                    profile.identity.subNiche.value &&
                    profile.identity.primaryIndustry.value.toLowerCase() !==
                      profile.identity.subNiche.value.toLowerCase()
                      ? `${profile.identity.primaryIndustry.value} — ${profile.identity.subNiche.value}`
                      : profile.identity.subNiche.value ||
                        profile.identity.primaryIndustry.value ||
                        site.niche ||
                        "Not classified yet"}
                  </dd>
                </div>

                <div>
                  <dt className="font-medium text-slate-500 dark:text-slate-400">
                    Business Model Mix
                  </dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {profile.identity.businessModels.length > 0 ? (
                      profile.identity.businessModels.map((bm, i) => (
                        <span
                          key={`${bm.type}-${i}`}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold capitalize text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                        >
                          {bm.type.replace("_", " ")} · {bm.role.replace(/_/g, " ")}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">Not detected yet</span>
                    )}
                  </dd>
                </div>

                <div>
                  <dt className="flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
                    <span>Brand Accent</span>
                    <StatusBadge
                      status={
                        profile.visualIdentity.paletteVerified
                          ? profile.visualIdentity.palette.primary.source === "user-confirmed"
                            ? "user_confirmed"
                            : "detected"
                          : "needs_review"
                      }
                    />
                  </dt>
                  <dd className="mt-1 flex items-center gap-2 font-mono text-slate-800 dark:text-slate-200">
                    <span
                      className="inline-block h-4 w-4 rounded border border-slate-300/60 dark:border-white/20"
                      style={{
                        backgroundColor:
                          profile.visualIdentity.palette.primary.hex || site.brandColorHex || "#4F6BFF",
                      }}
                    />
                    <span>{profile.visualIdentity.palette.primary.hex || site.brandColorHex}</span>
                    <span className="font-sans text-[10px] text-slate-500">
                      ({profile.visualIdentity.palette.primary.source})
                    </span>
                  </dd>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <dt className="flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
                    <span>Positioning &amp; Core Offer Summary</span>
                    <StatusBadge status={profile.identity.positioning.status} />
                  </dt>
                  <dd className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                    {profile.identity.positioning.value ||
                      site.coreOfferSummary ||
                      site.primaryGoal ||
                      "Run Deep Rescan or click Edit Brand DNA to define your core offer and positioning."}
                  </dd>
                </div>
              </dl>

              {/* Honest Profile Readiness Checklist */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.02]">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Brand Readiness Dimensions ({readiness.verifiedCount}/{readiness.totalDimensions})
                </p>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {readiness.dimensions.map((dim) => (
                    <div
                      key={dim.key}
                      className="rounded-lg border border-slate-200/80 bg-white/80 p-2 text-[11px] dark:border-white/[0.06] dark:bg-slate-900/50"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {dim.label}
                        </span>
                        {dim.status === "verified" ? (
                          <CheckCircle2 size={13} className="shrink-0 text-emerald-500" />
                        ) : (
                          <AlertTriangle size={13} className="shrink-0 text-amber-500" />
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
                        {dim.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Author Authority Profile */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-white/[0.02]">
                <p className="font-medium text-slate-500 dark:text-slate-400">
                  Author Authority Profile (E-E-A-T)
                </p>
                <div className="mt-1 text-slate-800 dark:text-slate-200">
                  {site.authorAuthorityProfile?.authorName ||
                  site.authorAuthorityProfile?.experienceAngle ? (
                    <div className="space-y-0.5">
                      <div className="font-semibold">
                        {[
                          site.authorAuthorityProfile.authorName,
                          site.authorAuthorityProfile.authorRole,
                        ]
                          .filter(Boolean)
                          .join(" — ")}
                        {site.authorAuthorityProfile.voiceStance ? (
                          <span className="ml-2 rounded-full border border-[#4F6BFF]/30 bg-[#4F6BFF]/10 px-2 py-0.5 text-[10px] font-semibold text-[#4F6BFF] dark:text-[#9aabff]">
                            {site.authorAuthorityProfile.voiceStance}
                          </span>
                        ) : null}
                      </div>
                      {site.authorAuthorityProfile.experienceAngle ? (
                        <p className="text-slate-600 dark:text-slate-400">
                          {site.authorAuthorityProfile.experienceAngle}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">
                      Not set yet — click Edit Brand DNA to attach your author identity &amp; first-hand expertise.
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: OFFERS & CTAS */}
          {activeTab === "offers" && (
            <div className="mt-4 space-y-4 text-xs">
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  Verified Offer Catalogue
                </h3>
                {profile.offers.length > 0 ? (
                  <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                    {profile.offers.map((offer) => (
                      <div
                        key={offer.id}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.02]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {offer.name}
                          </span>
                          <span className="rounded bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700 dark:text-indigo-300">
                            {offer.offerType.replace("_", " ")}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">{offer.description}</p>
                        {offer.verifiedUrl && (
                          <a
                            href={offer.verifiedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#4F6BFF] hover:underline"
                          >
                            <span className="truncate max-w-[260px]">{offer.verifiedUrl}</span>
                            <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    No distinct offers mapped yet — run Deep Rescan to detect your service, product, and free tool pages.
                  </p>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  Observed Conversion CTAs
                </h3>
                {profile.conversionMap.ctas.length > 0 ? (
                  <div className="mt-2 space-y-1.5">
                    {profile.conversionMap.ctas.map((cta) => (
                      <div
                        key={cta.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.02]"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {cta.label}
                          </span>
                          <span className="ml-2 rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] uppercase text-slate-700 dark:bg-white/10 dark:text-slate-300">
                            {cta.intent}
                          </span>
                        </div>
                        <a
                          href={cta.targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-[#4F6BFF] hover:underline"
                        >
                          <span className="truncate max-w-[240px]">{cta.targetUrl}</span>
                          <ExternalLink size={11} />
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    No observed CTA destinations yet — run Deep Rescan or set a Preferred CTA URL under Edit Brand DNA.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: AUDIENCES */}
          {activeTab === "audiences" && (
            <div className="mt-4 text-xs">
              {profile.audienceSegments.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {profile.audienceSegments.map((seg) => (
                    <div
                      key={seg.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.02]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {seg.label}
                        </span>
                        {seg.buyingStage && (
                          <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">
                            {seg.buyingStage}
                          </span>
                        )}
                      </div>
                      {seg.desiredOutcome && (
                        <p className="mt-1 text-slate-600 dark:text-slate-300">
                          <strong>Outcome:</strong> {seg.desiredOutcome}
                        </p>
                      )}
                      {seg.painPoints.length > 0 && (
                        <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-slate-600 dark:text-slate-400">
                          {seg.painPoints.map((pp, idx) => (
                            <li key={idx}>{pp}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-400">
                  No specific audience segments detected yet. Run Deep Rescan to extract real buyer personas instead of generic catch-all phrases.
                </p>
              )}
            </div>
          )}

          {/* TAB 4: PILLARS */}
          {activeTab === "pillars" && (
            <div className="mt-4 text-xs">
              {profile.topicPillars.length > 0 ? (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {profile.topicPillars.map((pillar) => (
                    <div
                      key={pillar.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.02]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {pillar.label}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {pillar.supportingUrls.length > 0
                            ? `${pillar.supportingUrls.length} URLs`
                            : pillar.locale.toUpperCase()}
                        </span>
                      </div>
                      {pillar.description && (
                        <p className="mt-1 text-slate-600 dark:text-slate-300">{pillar.description}</p>
                      )}
                      {pillar.subtopics.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {pillar.subtopics.map((st, idx) => (
                            <span
                              key={idx}
                              className="rounded bg-white px-1.5 py-0.5 text-[10px] text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
                            >
                              {st}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-400">
                  No strategic topical pillars clustered yet.
                </p>
              )}
            </div>
          )}

          {/* TAB 5: VOICE */}
          {activeTab === "voice" && (
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium dark:border-white/10 dark:bg-white/[0.04]">
                  POV: <strong>{profile.voice.pov}</strong>
                </span>
                <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium dark:border-white/10 dark:bg-white/[0.04]">
                  Formality: <strong>{profile.voice.formality.replace("_", " ")}</strong>
                </span>
                <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium dark:border-white/10 dark:bg-white/[0.04]">
                  Rhythm: <strong>{profile.voice.sentenceRhythm}</strong>
                  {profile.voice.avgWordsPerSentence ? ` (~${profile.voice.avgWordsPerSentence}w/sentence)` : ""}
                </span>
              </div>
              {profile.voice.toneTraits.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {profile.voice.toneTraits.map((trait, i) => (
                    <span
                      key={i}
                      className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300"
                    >
                      {trait}
                    </span>
                  ))}
                </div>
              )}
              {profile.voice.samples.length > 0 ? (
                <div className="space-y-2">
                  <p className="font-semibold text-slate-700 dark:text-slate-200">
                    Observed Writing Samples from Site
                  </p>
                  {profile.voice.samples.map((s, idx) => (
                    <blockquote
                      key={idx}
                      className="rounded-lg border-l-2 border-[#4F6BFF] bg-slate-50/80 px-3 py-2 text-slate-700 dark:bg-white/[0.03] dark:text-slate-300"
                    >
                      &ldquo;{s.excerpt}&rdquo;
                      <span className="mt-1 block text-[10px] text-slate-400 truncate">
                        Source: {s.sourceUrl}
                      </span>
                    </blockquote>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-400">
                  Run Deep Rescan to collect authentic voice samples from your published pages.
                </p>
              )}
            </div>
          )}

          {/* TAB 6: PALETTE & EVIDENCE */}
          {activeTab === "visuals" && (
            <div className="mt-4 space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                    Role-Based Brand Palette
                  </h3>
                  <StatusBadge
                    status={profile.visualIdentity.paletteVerified ? "detected" : "needs_review"}
                  />
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  {(
                    [
                      ["Primary", profile.visualIdentity.palette.primary],
                      ["Accent", profile.visualIdentity.palette.accent],
                      ...(profile.visualIdentity.palette.secondary
                        ? ([["Secondary", profile.visualIdentity.palette.secondary]] as const)
                        : []),
                      ["Background", profile.visualIdentity.palette.background],
                      ["Text", profile.visualIdentity.palette.text],
                    ] as const
                  ).map(([label, token]) => (
                    <div
                      key={label}
                      className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-white/[0.08] dark:bg-white/[0.02]"
                    >
                      <div
                        className="h-8 w-full rounded-md border border-slate-300/60 dark:border-white/15"
                        style={{ backgroundColor: token.hex }}
                      />
                      <p className="mt-1.5 font-semibold text-slate-900 dark:text-white">{label}</p>
                      <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        {token.hex}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {token.source} · {Math.round(token.confidence * 100)}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  Source Evidence Log ({profile.evidenceIndex.length} pages sampled)
                </h3>
                {profile.evidenceIndex.length > 0 ? (
                  <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                    {profile.evidenceIndex.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-lg border border-slate-200/80 bg-slate-50/60 px-2.5 py-2 dark:border-white/[0.06] dark:bg-white/[0.02]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                            {ev.id} · {ev.pageRole}
                          </span>
                          <a
                            href={ev.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="truncate text-[10px] text-slate-500 hover:text-[#4F6BFF]"
                          >
                            {ev.sourceUrl}
                          </a>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-400">
                          {ev.excerpt}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    No multi-page evidence log yet. Run Deep Rescan to capture page-level provenance.
                  </p>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <form onSubmit={handleSave} className="mt-4 grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Niche / Industry
            </label>
            <input
              type="text"
              value={niche}
              onChange={(e) => {
                setNiche(e.target.value);
                setNicheError("");
              }}
              aria-invalid={Boolean(nicheError)}
              aria-describedby={nicheError ? "brand-dna-niche-error" : undefined}
              placeholder="e.g. Digital Marketing & SEO Platform"
              className={STUDIO_TOKENS.input}
            />
            {nicheError && (
              <p id="brand-dna-niche-error" role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {nicheError}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Primary Target Audience
            </label>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g. SMB founders, in-house SEO leads, marketing agencies"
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
              placeholder="Describe your actual products, services, free tools, and markets served..."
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
              placeholder="SEO & AI Visibility, Paid Media, Analytics & CRO"
              className={STUDIO_TOKENS.input}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Verified Brand Accent Hex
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
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Preferred Primary CTA URL (Optional Override)
            </label>
            <input
              type="url"
              value={primaryCtaUrl}
              onChange={(e) => setPrimaryCtaUrl(e.target.value)}
              placeholder="https://yourdomain.com/consulting/"
              className={STUDIO_TOKENS.input}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Preferred Primary CTA Label (Optional)
            </label>
            <input
              type="text"
              value={primaryCtaLabel}
              onChange={(e) => setPrimaryCtaLabel(e.target.value)}
              placeholder="e.g. Book a Strategy Consultation"
              className={STUDIO_TOKENS.input}
            />
          </div>

          <div className="sm:col-span-2 grid gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 sm:grid-cols-2 dark:border-white/[0.08] dark:bg-white/[0.02]">
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                Author Authority Profile (Optional)
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Attaches your human byline and first-hand expertise angle separately from your brand voice.
              </p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Author Name
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                maxLength={100}
                placeholder="e.g. Alex Rivera"
                className={STUDIO_TOKENS.input}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Role / Credentials
              </label>
              <input
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                maxLength={120}
                placeholder="e.g. Founder & Lead Strategist"
                className={STUDIO_TOKENS.input}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                First-Hand Experience Angle
              </label>
              <input
                type="text"
                value={experienceAngle}
                onChange={(e) => setExperienceAngle(e.target.value)}
                maxLength={260}
                placeholder="e.g. Hands-on campaign testing across 40+ client accounts"
                className={STUDIO_TOKENS.input}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Writing Voice / Stance
              </label>
              <select
                value={voiceStance}
                onChange={(e) => setVoiceStance(e.target.value as AuthorVoiceStance | "")}
                className={STUDIO_TOKENS.input}
              >
                <option value="">Auto (match site voice)</option>
                <option value="Direct & Technical">Direct &amp; Technical</option>
                <option value="Practical Step-by-Step">Practical Step-by-Step</option>
                <option value="Contrarian Founder">Contrarian Founder</option>
                <option value="Editorial & Analytical">Editorial &amp; Analytical</option>
              </select>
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
