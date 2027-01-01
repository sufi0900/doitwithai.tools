"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  ArrowRight,
  Database,
  ExternalLink,
  Feather,
  Layers,
  Loader2,
  Palette,
  Pencil,
  Plus,
  Save,
  ScanSearch,
  ShieldCheck,
  Target,
  Trash2,
  Upload,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { SiteLogoAvatar } from "./SiteLogoAvatar";

const BrandKnowledgeVaultPanel = dynamic(
  () =>
    import("./BrandKnowledgeVaultPanel").then((m) => ({
      default: m.BrandKnowledgeVaultPanel,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4 rounded-xl border border-slate-200/80 bg-white p-5 dark:border-white/[0.08] dark:bg-[#181C26]">
        <div className="h-5 w-48 rounded studio-shimmer" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="h-28 rounded-xl studio-shimmer" />
          <div className="h-28 rounded-xl studio-shimmer" />
        </div>
      </div>
    ),
  },
);
import { sanitizeSiteNiche } from "@/lib/studio/brand-dna-cleaner";
import {
  buildBrandProfileV2FromLegacySite,
  computeBrandProfileReadiness,
  mergeUserOverridesIntoBrandProfile,
  syncLegacyFieldsFromBrandProfileV2,
  type BrandAudienceSegment,
  type BrandOfferItem,
  type BrandOfferType,
  type BrandProfileV2,
  type BrandVoiceIdentity,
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
import { normalizeBrandLogoDataUrl } from "@/lib/studio/logo-normalizer";
import { STUDIO_TOKENS } from "./ui";

type EditSectionTab =
  | "identity"
  | "offers"
  | "audiences"
  | "voice"
  | "author";

const OFFER_TYPE_OPTIONS: Array<{ value: BrandOfferType; label: string }> = [
  { value: "service", label: "Service / Consulting" },
  { value: "product_saas", label: "Software / SaaS" },
  { value: "free_tool", label: "Free Tool" },
  { value: "ecommerce", label: "Ecommerce / Product" },
  { value: "education", label: "Course / Education" },
  { value: "lead_magnet", label: "Lead Magnet / Guide" },
];

type ReportTab =
  | "overview"
  | "knowledge"
  | "offers"
  | "audiences"
  | "pillars"
  | "voice"
  | "visuals";

function formatTokenLabel(raw: string): string {
  return raw
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .replace(/\bCss\b/g, "CSS")
    .replace(/\bCta\b/g, "CTA")
    .replace(/\bSeo\b/g, "SEO")
    .replace(/\bSaas\b/g, "SaaS")
    .replace(/\bIcp\b/g, "ICP")
    .replace(/\bB2b\b/g, "B2B")
    .replace(/\bB2c\b/g, "B2C");
}

function cleanDimensionLabel(label: string): string {
  if (label === "Primary Locale Isolation") return "Language Isolation";
  if (label === "Clean Topical Pillars (Locale-Filtered)") return "Topical Pillars";
  if (label === "Specific Audience Segments (ICP)") return "Audience Segments";
  return label;
}

function QuietStatusPill({ status }: { status: FieldEvidenceStatus | "verified" | "missing" }) {
  if (status === "user_confirmed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3B5BDB]/25 bg-[#3B5BDB]/10 px-2 py-0.5 text-xs font-medium text-[#3B5BDB] dark:border-[#5271FF]/30 dark:bg-[#5271FF]/15 dark:text-[#93A8FF]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#3B5BDB] dark:bg-[#5271FF]" />
        Confirmed
      </span>
    );
  }
  if (status === "needs_review" || status === "suggested") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        Review
      </span>
    );
  }
  if (status === "missing") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
        Not found
      </span>
    );
  }
  return null;
}

/**
 * Tabbed Brand Intelligence Report & Editable Knowledge Base mounted inside /studio/overview.
 * Displays field-level evidence, readiness coverage, multi-model classification,
 * verified offers/CTAs, audience segments, locale-filtered pillars, voice samples, and role-based palette.
 */
export function BrandDnaEditorCard({
  site,
  onSaved,
  resyncing = false,
  resyncStageText = "",
  onRequestResync,
}: {
  site: ConnectedStudioSite;
  onSaved?: (updated: ConnectedStudioSite) => void;
  resyncing?: boolean;
  resyncStageText?: string;
  onRequestResync?: () => void;
}) {
  const profile = useMemo(() => buildBrandProfileV2FromLegacySite(site), [site]);
  const readiness = useMemo(() => computeBrandProfileReadiness(profile), [profile]);
  const isExternalWebsite =
    site.sourceType !== "brand-profile" && Boolean(site.url?.trim()) && !site.url.startsWith("profile://");

  const [activeTab, setActiveTab] = useState<ReportTab>("overview");
  const [vaultAssetCount, setVaultAssetCount] = useState<number | undefined>(undefined);
  const [editTab, setEditTab] = useState<EditSectionTab>("identity");
  const [editing, setEditing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanStatusText, setScanStatusText] = useState("");
  const [scanError, setScanError] = useState("");
  const [logoStatus, setLogoStatus] = useState("");

  const handleUploadBrandLogo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/^image\/(?:png|jpeg|jpg|webp|svg\+xml)$/i.test(file.type)) {
      setLogoStatus("Please upload a PNG, JPG, WebP, or SVG logo.");
      return;
    }
    if (file.size > 150_000) {
      setLogoStatus("Logo file must be under 150 KB for fast canvas & PNG export.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const rawDataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!rawDataUrl) return;
      const cleaned = await normalizeBrandLogoDataUrl(rawDataUrl).catch(() => null);
      const dataUrl = cleaned?.dataUrl || rawDataUrl;
      const nextProfile = mergeUserOverridesIntoBrandProfile(profile, {
        logoDataUrl: dataUrl,
        logoRemoved: false,
      });
      const updatedSite = syncLegacyFieldsFromBrandProfileV2(site, nextProfile);
      saveStudioStateOptimistic((prev) => ({
        ...prev,
        sites: prev.sites.map((item) => (item.id === site.id ? updatedSite : item)),
      }));
      void syncSiteToCloud(updatedSite).catch(() => {});
      onSaved?.(updatedSite);
      setLogoStatus(
        cleaned?.backgroundRemoved || cleaned?.trimmed
          ? "Brand logo auto-cleaned (transparent background + tight trim) & synced across Studio."
          : "Brand logo saved & synced across Studio, Featured Images, Infographics & Social Visuals.",
      );
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveBrandLogo = () => {
    const nextProfile = mergeUserOverridesIntoBrandProfile(profile, {
      logoDataUrl: undefined,
      logoRemoved: true,
    });
    const updatedSite = syncLegacyFieldsFromBrandProfileV2(site, nextProfile);
    saveStudioStateOptimistic((prev) => ({
      ...prev,
      sites: prev.sites.map((item) => (item.id === site.id ? updatedSite : item)),
    }));
    void syncSiteToCloud(updatedSite).catch(() => {});
    onSaved?.(updatedSite);
    setLogoStatus("Brand logo removed. Monogram fallback active.");
  };

  const [brandName, setBrandName] = useState(profile.identity.brandName.value || site.name || "");
  const [tagline, setTagline] = useState(profile.identity.tagline.value || "");
  const [niche, setNiche] = useState(site.niche || "");
  const [audience, setAudience] = useState(site.audience || "");
  const [coreOffer, setCoreOffer] = useState(site.coreOfferSummary || "");
  const [primaryGoal, setPrimaryGoal] = useState(site.primaryGoal || "");
  const [brandColor, setBrandColor] = useState(
    profile.visualIdentity.palette.primary.hex || site.brandColorHex || "#5271FF",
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
  const [editOffers, setEditOffers] = useState<BrandOfferItem[]>(profile.offers);
  const [editAudiences, setEditAudiences] = useState<BrandAudienceSegment[]>(profile.audienceSegments);
  const [voicePov, setVoicePov] = useState<BrandVoiceIdentity["pov"]>(profile.voice.pov || "unknown");
  const [voiceFormality, setVoiceFormality] = useState<BrandVoiceIdentity["formality"]>(
    profile.voice.formality || "unknown",
  );
  const [voiceRhythm, setVoiceRhythm] = useState<BrandVoiceIdentity["sentenceRhythm"]>(
    profile.voice.sentenceRhythm || "unknown",
  );
  const [toneTraitsText, setToneTraitsText] = useState((profile.voice.toneTraits || []).join(", "));
  const [avoidPhrasesText, setAvoidPhrasesText] = useState((profile.voice.avoidPhrases || []).join(", "));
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
    setBrandName(profile.identity.brandName.value || site.name || "");
    setTagline(profile.identity.tagline.value || "");
    setNiche(site.niche || "");
    setNicheError("");
    setAudience(site.audience || "");
    setCoreOffer(site.coreOfferSummary || "");
    setPrimaryGoal(site.primaryGoal || "");
    setBrandColor(profile.visualIdentity.palette.primary.hex || site.brandColorHex || "#5271FF");
    setPillarsText(
      (profile.topicPillars.length > 0
        ? profile.topicPillars.map((p) => p.label)
        : site.detectedContentPillars || []
      ).join(", "),
    );
    setPrimaryCtaUrl(
      profile.userOverrides.primaryCtaUrl || profile.conversionMap.ctas[0]?.targetUrl || "",
    );
    setEditOffers(profile.offers);
    setEditAudiences(profile.audienceSegments);
    setVoicePov(profile.voice.pov || "unknown");
    setVoiceFormality(profile.voice.formality || "unknown");
    setVoiceRhythm(profile.voice.sentenceRhythm || "unknown");
    setToneTraitsText((profile.voice.toneTraits || []).join(", "));
    setAvoidPhrasesText((profile.voice.avoidPhrases || []).join(", "));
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
    setScanStatusText("Sampling representative pages, CSS palette & conversion offers...");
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

    const parsedToneTraits = toneTraitsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);
    const parsedAvoidPhrases = avoidPhrasesText
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, 10);
    const cleanedOffers = editOffers
      .filter((o) => o.name.trim().length >= 2)
      .slice(0, 12);
    const cleanedAudiences = editAudiences
      .filter((a) => a.label.trim().length >= 2)
      .slice(0, 8);

    const updatedProfile = mergeUserOverridesIntoBrandProfile(profile, {
      ...(brandName.trim() ? { brandName: brandName.trim() } : {}),
      ...(tagline.trim() ? { tagline: tagline.trim() } : {}),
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
      ...(cleanedOffers.length ? { offers: cleanedOffers } : {}),
      ...(cleanedAudiences.length ? { audienceSegments: cleanedAudiences } : {}),
      voice: {
        pov: voicePov,
        formality: voiceFormality,
        sentenceRhythm: voiceRhythm,
        toneTraits: parsedToneTraits,
        avoidPhrases: parsedAvoidPhrases,
      },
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

  // Deduplicated unique brand colors for compact palette preview
  const uniqueSwatches = useMemo(() => {
    const candidates = [
      profile.visualIdentity.palette.primary.hex,
      profile.visualIdentity.palette.accent.hex,
      profile.visualIdentity.palette.secondary?.hex,
      ...(site.auditSnapshot?.brandColors || []),
    ].filter((hex): hex is string => Boolean(hex && /^#[0-9a-f]{6}$/i.test(hex.trim())));

    const seen = new Set<string>();
    const out: string[] = [];
    for (const hex of candidates) {
      const normalized = hex.trim().toUpperCase();
      if (!seen.has(normalized)) {
        seen.add(normalized);
        out.push(normalized);
      }
      if (out.length >= 5) break;
    }
    return out;
  }, [profile, site.auditSnapshot?.brandColors]);

  // Avoid repeating the hero subtitle verbatim in the Overview tab
  const positioningText =
    profile.identity.positioning.value || site.coreOfferSummary || site.primaryGoal || "";
  const heroSubtitleText = (site.coreOfferSummary || site.niche || "").trim().toLowerCase();
  const showDistinctPositioning =
    Boolean(positioningText.trim()) &&
    positioningText.trim().toLowerCase() !== heroSubtitleText;

  const displayPillars = useMemo(() => {
    if (profile.topicPillars.length > 0) {
      return profile.topicPillars.map((p) => p.label);
    }
    return site.detectedContentPillars || [];
  }, [profile.topicPillars, site.detectedContentPillars]);

  const primaryHex =
    (profile.visualIdentity.palette.primary.hex || site.brandColorHex || "#5271FF").toUpperCase();

  const tabs: Array<{
    id: ReportTab;
    label: string;
    count?: number;
    icon: React.ComponentType<{ size?: number | string; className?: string }>;
  }> = [
    { id: "overview", label: "Overview", icon: ShieldCheck },
    { id: "knowledge", label: "Knowledge Vault", count: vaultAssetCount, icon: Database },
    { id: "offers", label: "Offers & CTAs", count: profile.offers.length, icon: Target },
    { id: "audiences", label: "Audiences", count: profile.audienceSegments.length, icon: Users },
    { id: "pillars", label: "Pillars", count: profile.topicPillars.length, icon: Layers },
    { id: "voice", label: "Voice", icon: Feather },
    { id: "visuals", label: "Palette & Evidence", icon: Palette },
  ];

  const allVerified =
    readiness.totalDimensions > 0 && readiness.verifiedCount === readiness.totalDimensions;

  return (
    <section
      data-testid="brand-dna-knowledge-base-card"
      className={`${STUDIO_TOKENS.card} overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]`}
      aria-labelledby="brand-dna-kb-heading"
    >
      {/* Executive Brand Identity Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="group relative shrink-0">
            <SiteLogoAvatar
              name={site.name}
              logoUrl={site.logoUrl}
              logoDataUrl={site.logoDataUrl}
              brandIconUrl={site.brandIconUrl}
              brandIconDataUrl={site.brandIconDataUrl}
              brandColorHex={primaryHex}
              size="lg"
            />
            <label
              title="Upload or replace brand logo"
              className="absolute -bottom-1 -right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/20 dark:bg-[#14171D] dark:text-slate-300 dark:hover:border-[#5271FF] dark:hover:text-white"
            >
              <Upload size={10} />
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="sr-only"
                onChange={handleUploadBrandLogo}
              />
            </label>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="brand-dna-kb-heading"
                className="text-sm font-semibold tracking-[-0.01em] text-slate-900 dark:text-white"
              >
                Brand Intelligence &amp; Knowledge Base
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${allVerified ? "bg-emerald-500" : "bg-amber-500"}`}
                  aria-hidden="true"
                />
                {readiness.verifiedCount}/{readiness.totalDimensions} Verified
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-2 py-0.5 font-mono text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300"
                title="Verified primary brand color"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/20"
                  style={{ backgroundColor: primaryHex }}
                />
                {primaryHex}
              </span>
              {profile.primaryLocale && (
                <span className="rounded-full border border-slate-200/80 bg-white px-2 py-0.5 font-mono text-xs font-semibold uppercase text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
                  {profile.primaryLocale}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Single source of truth powering Keyword Research, Content Writer, Featured Banners, Infographics &amp; Social Visuals.
            </p>
            {logoStatus && (
              <p className="mt-1 text-[11px] font-medium text-[#3B5BDB] dark:text-[#93A8FF]">
                {logoStatus}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Saved &amp; synced
            </span>
          )}
          {!editing ? (
            <button
              type="button"
              onClick={() => {
                setEditTab("identity");
                setEditing(true);
              }}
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

      {/* Preliminary Upgrade / Scanning / Error Banners */}
      {!editing && isExternalWebsite && profile.analysisStatus === "preliminary" && !scanning && !resyncing && (
        <div className="mx-5 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.06] px-4 py-3 text-xs text-slate-800 dark:border-[#5271FF]/30 dark:bg-[#5271FF]/10 dark:text-slate-100">
          <div className="flex items-center gap-2.5">
            <ScanSearch size={15} className="shrink-0 text-[#3B5BDB] dark:text-[#7E96FF]" />
            <span>
              <strong className="font-semibold">Preliminary profile active.</strong> Click{" "}
              <strong className="font-semibold">Re-Sync &amp; Analyze Site</strong> to sample key pages, map verified offers and CTAs, and extract your brand palette.
            </span>
          </div>
          <button
            type="button"
            onClick={() => (onRequestResync ? onRequestResync() : void handleDeepScan(true))}
            className="shrink-0 rounded-lg bg-[#3B5BDB] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#364FC7] dark:bg-[#5271FF] dark:hover:bg-[#4361EE]"
          >
            Re-Sync &amp; Analyze Now
          </button>
        </div>
      )}

      {scanning && !resyncing && (
        <div className="mx-5 mb-4 flex items-center gap-2.5 rounded-xl border border-[#3B5BDB]/25 bg-[#3B5BDB]/[0.06] px-4 py-2.5 text-xs text-slate-800 dark:border-[#5271FF]/30 dark:bg-[#5271FF]/10 dark:text-slate-100">
          <Loader2 size={14} className="shrink-0 animate-spin text-[#3B5BDB] dark:text-[#7E96FF]" />
          <span>{scanStatusText || "Analyzing connected website..."}</span>
        </div>
      )}

      {scanError && (
        <div className="mx-5 mb-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertTriangle size={14} className="shrink-0" />
          <span>{scanError}</span>
        </div>
      )}

      {!editing ? (
        <>
          {/* Linear/Stripe Hairline Tab Bar */}
          <div
            role="tablist"
            aria-label="Brand Intelligence Sections"
            className="flex items-center gap-1 overflow-x-auto border-y border-slate-200/80 bg-slate-50/60 px-4 dark:border-white/[0.07] dark:bg-white/[0.015]"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 px-3.5 py-3 text-[13px] font-medium transition ${
                    active
                      ? "font-semibold text-[#3B5BDB] dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  <Icon
                    size={14}
                    className={
                      active
                        ? "text-[#3B5BDB] dark:text-[#7E96FF]"
                        : "text-slate-400 dark:text-slate-500"
                    }
                  />
                  <span>{tab.label}</span>
                  {typeof tab.count === "number" && (
                    <span
                      className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        active
                          ? "bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#9DB2FF]"
                          : "bg-slate-200/80 text-slate-600 dark:bg-white/[0.06] dark:text-slate-400"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                  {active && (
                    <span
                      className="absolute right-2.5 bottom-0 left-2.5 h-[2px] rounded-full bg-[#3B5BDB] dark:bg-[#5271FF]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-5">
            {/* TAB 1: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-5">
                {/* Unified 3-Column Core Identity Strip */}
                <dl className="grid divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50/40 text-xs dark:divide-white/[0.07] dark:border-white/[0.08] dark:bg-white/[0.015] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="p-3.5">
                    <dt className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <span>Industry &amp; Niche</span>
                      <QuietStatusPill status={profile.identity.subNiche.status} />
                    </dt>
                    <dd className="mt-1.5 text-[13px] font-semibold leading-snug text-slate-900 dark:text-white">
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

                  <div className="p-3.5">
                    <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Business Model
                    </dt>
                    <dd className="mt-1.5 flex flex-wrap gap-1.5">
                      {profile.identity.businessModels.length > 0 ? (
                        profile.identity.businessModels.map((bm, i) => (
                          <span
                            key={`${bm.type}-${i}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200/90 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200"
                          >
                            <span>{formatTokenLabel(bm.type)}</span>
                            <span className="text-slate-400 dark:text-slate-500">·</span>
                            <span className="text-slate-500 dark:text-slate-400">
                              {formatTokenLabel(bm.role)}
                            </span>
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">Not detected yet</span>
                      )}
                    </dd>
                  </div>

                  <div className="p-3.5">
                    <dt className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <span>Brand Color &amp; Swatches</span>
                      <QuietStatusPill
                        status={
                          profile.visualIdentity.paletteVerified
                            ? profile.visualIdentity.palette.primary.source === "user-confirmed"
                              ? "user_confirmed"
                              : "detected"
                            : "needs_review"
                        }
                      />
                    </dt>
                    <dd className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-4 w-4 rounded-sm ring-1 ring-inset ring-black/15 dark:ring-white/20"
                          style={{ backgroundColor: primaryHex }}
                        />
                        <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                          {primaryHex}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {formatTokenLabel(profile.visualIdentity.palette.primary.source)}
                        </span>
                      </div>
                      {uniqueSwatches.length > 1 && (
                        <div className="flex items-center gap-1" title="Detected brand swatches">
                          {uniqueSwatches.slice(1).map((hex) => (
                            <span
                              key={hex}
                              title={hex}
                              className="h-3.5 w-3.5 rounded-sm ring-1 ring-inset ring-black/15 dark:ring-white/20"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      )}
                    </dd>
                  </div>
                </dl>

                {/* Distinct Positioning Summary (only shown when it adds info beyond the page header) */}
                {showDistinctPositioning && (
                  <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-xs dark:border-white/[0.08] dark:bg-white/[0.015]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Positioning &amp; Core Offer
                      </span>
                      <QuietStatusPill status={profile.identity.positioning.status} />
                    </div>
                    <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                      {positioningText}
                    </p>
                  </div>
                )}

                {/* Flat Hairline Profile Coverage Matrix (Replaces 8 Nested Checkmark Boxes) */}
                <div>
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Profile Coverage
                    </span>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${readiness.verifiedCount} of ${readiness.totalDimensions} dimensions verified`}
                      >
                        {readiness.dimensions.map((dim) => (
                          <span
                            key={dim.key}
                            className={`h-1.5 w-3.5 rounded-full ${
                              dim.status === "verified"
                                ? "bg-emerald-500"
                                : "bg-amber-400/80 dark:bg-amber-500/70"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="tabular-nums text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        {readiness.verifiedCount}/{readiness.totalDimensions} ready
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-px overflow-hidden rounded-xl border border-slate-200/80 bg-slate-200/70 dark:border-white/[0.08] dark:bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-4">
                    {readiness.dimensions.map((dim) => (
                      <div
                        key={dim.key}
                        className="bg-white px-4 py-3 transition hover:bg-slate-50/90 dark:bg-[#181C26] dark:hover:bg-[#1E2432]"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              dim.status === "verified" ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
                            {cleanDimensionLabel(dim.label)}
                          </span>
                        </div>
                        <p className="mt-1 truncate pl-3.5 text-xs text-slate-500 dark:text-slate-400">
                          {dim.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Inline Topical Pillars + Author Profile Footer */}
                <div className="grid gap-3 border-t border-slate-200/80 pt-4 dark:border-white/[0.07] lg:grid-cols-2">
                  {/* Topical Pillars Summary */}
                  <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3.5 py-3 dark:border-white/[0.07] dark:bg-white/[0.015]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Topical Pillars
                      </span>
                      {profile.topicPillars.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab("pillars")}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                        >
                          <span>Inspect</span>
                          <ArrowRight size={11} />
                        </button>
                      )}
                    </div>
                    {displayPillars.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {displayPillars.map((pillar) => (
                          <span
                            key={pillar}
                            className="rounded-md border border-slate-200/90 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                          >
                            {pillar}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No topical pillars mapped yet.
                      </p>
                    )}
                  </div>

                  {/* Author & Editorial Profile */}
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3.5 py-3 dark:border-white/[0.07] dark:bg-white/[0.015]">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <UserRound size={12} className="text-slate-400" />
                        <span>Author &amp; Editorial Profile</span>
                      </div>
                      {site.authorAuthorityProfile?.authorName ||
                      site.authorAuthorityProfile?.experienceAngle ? (
                        <div className="mt-1 space-y-0.5 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                            <span>
                              {[
                                site.authorAuthorityProfile.authorName,
                                site.authorAuthorityProfile.authorRole,
                              ]
                                .filter(Boolean)
                                .join(" — ")}
                            </span>
                            {site.authorAuthorityProfile.voiceStance && (
                              <span className="rounded-md border border-[#3B5BDB]/25 bg-[#3B5BDB]/10 px-1.5 py-0.5 text-xs font-semibold text-[#3B5BDB] dark:border-[#5271FF]/30 dark:bg-[#5271FF]/15 dark:text-[#93A8FF]">
                                {site.authorAuthorityProfile.voiceStance}
                              </span>
                            )}
                          </div>
                          {site.authorAuthorityProfile.experienceAngle && (
                            <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                              {site.authorAuthorityProfile.experienceAngle}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Attach a human byline &amp; first-hand expertise angle for drafted articles.
                        </p>
                      )}
                    </div>
                    {!(
                      site.authorAuthorityProfile?.authorName ||
                      site.authorAuthorityProfile?.experienceAngle
                    ) && (
                      <button
                        type="button"
                        onClick={() => setEditing(true)}
                        className={`${STUDIO_TOKENS.secondaryBtn} shrink-0`}
                      >
                        <Plus size={12} />
                        <span>Add Author</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Brand Knowledge Vault & Voice Rules Callout Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#3B5BDB]/20 bg-[#3B5BDB]/[0.04] px-4 py-3.5 dark:border-[#5271FF]/25 dark:bg-[#5271FF]/[0.07]">
                  <div className="flex min-w-0 items-center gap-3">
                    <Database size={16} className="shrink-0 text-[#3B5BDB] dark:text-[#7E96FF]" />
                    <div className="min-w-0 text-xs">
                      <p className="text-[13px] font-semibold text-slate-900 dark:text-white">
                        Brand Knowledge Vault &amp; Custom Editorial Rules
                        {typeof vaultAssetCount === "number" && (
                          <span className="ml-2 rounded-full bg-[#3B5BDB]/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#9DB2FF]">
                            {vaultAssetCount} indexed
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        Upload case studies, PDFs/DOCX, YouTube videos, proof screenshots, or strict voice rules. Selective Hybrid RAG injects only matching proof into Writer, Keyword Research &amp; DoIt AI Chat.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("knowledge")}
                    className={`${STUDIO_TOKENS.secondaryBtn} shrink-0`}
                  >
                    <span>Manage Knowledge Vault</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            )}

            {/* TAB 1B: BRAND KNOWLEDGE VAULT & VOICE RULES */}
            {activeTab === "knowledge" && (
              <BrandKnowledgeVaultPanel
                site={site}
                pillars={displayPillars}
                onCountChange={setVaultAssetCount}
              />
            )}

            {/* TAB 2: OFFERS & CTAS */}
            {activeTab === "offers" && (
              <div className="space-y-5 text-xs">
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Verified Offer Catalogue
                  </h3>
                  {profile.offers.length > 0 ? (
                    <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                      {profile.offers.map((offer) => (
                        <div
                          key={offer.id}
                          className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5 transition hover:border-slate-300/90 dark:border-white/[0.08] dark:bg-white/[0.015] dark:hover:border-white/[0.14]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
                              {offer.name}
                            </span>
                            <span className="rounded-md border border-[#3B5BDB]/20 bg-[#3B5BDB]/10 px-2 py-0.5 text-xs font-semibold capitalize text-[#3B5BDB] dark:border-[#5271FF]/25 dark:bg-[#5271FF]/15 dark:text-[#93A8FF]">
                              {offer.offerType.replace(/_/g, " ")}
                            </span>
                          </div>
                          <p className="mt-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
                            {offer.description}
                          </p>
                          {offer.verifiedUrl && (
                            <a
                              href={offer.verifiedUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                            >
                              <span className="max-w-[280px] truncate">{offer.verifiedUrl}</span>
                              <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-slate-500 dark:text-slate-400">
                      No distinct offers mapped yet — click Re-Sync &amp; Analyze Site to detect your service, product, and free tool pages.
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Observed Conversion CTAs
                  </h3>
                  {profile.conversionMap.ctas.length > 0 ? (
                    <div className="mt-2.5 divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/80 dark:divide-white/[0.07] dark:border-white/[0.08]">
                      {profile.conversionMap.ctas.map((cta) => (
                        <div
                          key={cta.id}
                          className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-3 transition hover:bg-slate-50/80 dark:bg-[#181C26] dark:hover:bg-white/[0.02]"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {cta.label}
                            </span>
                            <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium capitalize text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
                              {cta.intent}
                            </span>
                          </div>
                          <a
                            href={cta.targetUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                          >
                            <span className="max-w-[260px] truncate">{cta.targetUrl}</span>
                            <ExternalLink size={11} />
                          </a>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-slate-500 dark:text-slate-400">
                      No observed CTA destinations yet — click Re-Sync &amp; Analyze Site or set a Preferred CTA URL under Edit Brand DNA.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: AUDIENCES */}
            {activeTab === "audiences" && (
              <div className="text-xs">
                {profile.audienceSegments.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {profile.audienceSegments.map((seg) => (
                      <div
                        key={seg.id}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 dark:border-white/[0.08] dark:bg-white/[0.015]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
                            {seg.label}
                          </span>
                          {seg.buyingStage && (
                            <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-xs font-semibold uppercase text-emerald-700 dark:text-emerald-300">
                              {seg.buyingStage}
                            </span>
                          )}
                        </div>
                        {seg.desiredOutcome && (
                          <p className="mt-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
                            <span className="font-semibold text-slate-800 dark:text-slate-100">
                              Outcome:
                            </span>{" "}
                            {seg.desiredOutcome}
                          </p>
                        )}
                        {seg.painPoints.length > 0 && (
                          <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-600 dark:text-slate-400">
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
                    No specific audience segments detected yet. Click Re-Sync &amp; Analyze Site to extract real buyer personas instead of generic catch-all phrases.
                  </p>
                )}
              </div>
            )}

            {/* TAB 4: PILLARS */}
            {activeTab === "pillars" && (
              <div className="text-xs">
                {profile.topicPillars.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {profile.topicPillars.map((pillar) => (
                      <div
                        key={pillar.id}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.015]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-slate-900 dark:text-white">
                            {pillar.label}
                          </span>
                          <span className="tabular-nums rounded border border-slate-200/80 bg-white px-1.5 py-0.5 text-xs font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
                            {pillar.supportingUrls.length > 0
                              ? `${pillar.supportingUrls.length} URLs`
                              : pillar.locale.toUpperCase()}
                          </span>
                        </div>
                        {pillar.description && (
                          <p className="mt-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
                            {pillar.description}
                          </p>
                        )}
                        {pillar.subtopics.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {pillar.subtopics.map((st, idx) => (
                              <span
                                key={idx}
                                className="rounded-md border border-slate-200/80 bg-white px-2 py-0.5 text-xs font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300"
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
              <div className="space-y-4 text-xs">
                <div className="grid divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50/40 dark:divide-white/[0.07] dark:border-white/[0.08] dark:bg-white/[0.015] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="px-3.5 py-2.5">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Point of View</span>
                    <p className="mt-0.5 font-semibold capitalize text-slate-900 dark:text-white">
                      {profile.voice.pov}
                    </p>
                  </div>
                  <div className="px-3.5 py-2.5">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Formality</span>
                    <p className="mt-0.5 font-semibold capitalize text-slate-900 dark:text-white">
                      {profile.voice.formality.replace(/_/g, " ")}
                    </p>
                  </div>
                  <div className="px-3.5 py-2.5">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Sentence Rhythm</span>
                    <p className="mt-0.5 font-semibold capitalize text-slate-900 dark:text-white">
                      {profile.voice.sentenceRhythm}
                      {profile.voice.avgWordsPerSentence ? (
                        <span className="ml-1 font-normal tabular-nums text-slate-500 dark:text-slate-400">
                          (~{profile.voice.avgWordsPerSentence}w/sentence)
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>

                {profile.voice.toneTraits.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {profile.voice.toneTraits.map((trait, i) => (
                      <span
                        key={i}
                        className="rounded-md border border-[#3B5BDB]/20 bg-[#3B5BDB]/[0.07] px-2.5 py-0.5 text-[11px] font-medium text-[#3B5BDB] dark:border-[#5271FF]/25 dark:bg-[#5271FF]/15 dark:text-[#93A8FF]"
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                )}

                {profile.voice.samples.length > 0 ? (
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Observed Writing Samples
                    </p>
                    <div className="space-y-2">
                      {profile.voice.samples.map((s, idx) => (
                        <blockquote
                          key={idx}
                          className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3 text-slate-700 dark:border-white/[0.07] dark:bg-white/[0.02] dark:text-slate-300"
                        >
                          <p className="leading-relaxed">&ldquo;{s.excerpt}&rdquo;</p>
                          <a
                            href={s.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex max-w-full items-center gap-1 font-mono text-xs text-slate-500 hover:text-[#3B5BDB] dark:text-slate-400 dark:hover:text-[#7E96FF]"
                          >
                            <span className="truncate">{s.sourceUrl}</span>
                            <ExternalLink size={10} className="shrink-0" />
                          </a>
                        </blockquote>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500 dark:text-slate-400">
                    Click Re-Sync &amp; Analyze Site to collect authentic voice samples from your published pages.
                  </p>
                )}
              </div>
            )}

            {/* TAB 6: PALETTE & EVIDENCE */}
            {activeTab === "visuals" && (
              <div className="space-y-5 text-xs">
                {/* Brand Logo Card */}
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.02]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <SiteLogoAvatar
                        name={site.name}
                        logoUrl={site.logoUrl}
                        logoDataUrl={site.logoDataUrl}
                        brandColorHex={profile.visualIdentity.palette.primary.hex || site.brandColorHex}
                        size="lg"
                      />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          Brand Logo
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {site.logoDataUrl || site.logoUrl
                            ? "Active across Studio workspace cards, Featured Banners, Infographics & Social Visuals."
                            : "No logo detected yet. Click Re-Sync & Analyze Site or upload your PNG/SVG logo."}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-[#3B5BDB]/50 hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:hover:border-[#4F6BFF]/50 dark:hover:text-[#9CB0FF]">
                        <Upload size={12} />
                        <span>{site.logoDataUrl || site.logoUrl ? "Replace Logo" : "Upload Logo"}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          className="sr-only"
                          onChange={handleUploadBrandLogo}
                        />
                      </label>
                      {(site.logoDataUrl || site.logoUrl) && (
                        <button
                          type="button"
                          onClick={handleRemoveBrandLogo}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 transition hover:border-rose-400/50 hover:text-rose-600 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-400 dark:hover:text-rose-400"
                        >
                          <Trash2 size={12} />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                  {logoStatus && (
                    <p className="mt-2 text-[11px] font-medium text-[#3B5BDB] dark:text-[#93A8FF]">
                      {logoStatus}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Role-Based Brand Palette
                    </h3>
                    <QuietStatusPill
                      status={profile.visualIdentity.paletteVerified ? "detected" : "needs_review"}
                    />
                  </div>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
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
                        className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-2.5 dark:border-white/[0.08] dark:bg-white/[0.015]"
                      >
                        <div
                          className="h-9 w-full rounded-lg ring-1 ring-inset ring-black/10 dark:ring-white/15"
                          style={{ backgroundColor: token.hex }}
                        />
                        <p className="mt-2 font-semibold text-slate-900 dark:text-white">{label}</p>
                        <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                          {token.hex.toUpperCase()}
                        </p>
                        <p className="mt-0.5 tabular-nums text-xs text-slate-500 dark:text-slate-400">
                          {formatTokenLabel(token.source)} · {Math.round(token.confidence * 100)}%
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Source Evidence Log ({profile.evidenceIndex.length} pages sampled)
                  </h3>
                  {profile.evidenceIndex.length > 0 ? (
                    <div className="mt-2.5 max-h-52 divide-y divide-slate-200/80 overflow-y-auto rounded-xl border border-slate-200/80 dark:divide-white/[0.07] dark:border-white/[0.08]">
                      {profile.evidenceIndex.map((ev) => (
                        <div
                          key={ev.id}
                          className="bg-white px-3.5 py-2.5 dark:bg-[#181C24]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-[#3B5BDB] dark:text-[#7E96FF]">
                              {ev.id} · {formatTokenLabel(ev.pageRole)}
                            </span>
                            <a
                              href={ev.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="truncate font-mono text-xs text-slate-500 hover:text-[#3B5BDB] dark:hover:text-[#7E96FF]"
                            >
                              {ev.sourceUrl}
                            </a>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                            {ev.excerpt}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-slate-500 dark:text-slate-400">
                      No multi-page evidence log yet. Click Re-Sync &amp; Analyze Site to capture page-level provenance.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <form onSubmit={handleSave} className="border-t border-slate-200/80 dark:border-white/[0.08]">
          {/* Sectioned Editor Navigation */}
          <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200/80 bg-slate-50/70 px-4 py-2 dark:border-white/[0.07] dark:bg-white/[0.02]">
            {(
              [
                { id: "identity", label: "Identity, Logo & Color" },
                { id: "offers", label: `Offers & CTAs (${editOffers.length})` },
                { id: "audiences", label: `Audiences (${editAudiences.length})` },
                { id: "voice", label: "Pillars & Voice" },
                { id: "author", label: "Author E-E-A-T" },
              ] as Array<{ id: EditSectionTab; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEditTab(tab.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  editTab === tab.id
                    ? "bg-[#3B5BDB] text-white shadow-xs dark:bg-[#4F6BFF]"
                    : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5">
            {editTab === "identity" && (
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Direct Brand Logo Upload inside Edit Mode */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.02] sm:col-span-2">
                  <div className="flex items-center gap-3">
                    <SiteLogoAvatar
                      name={brandName || site.name}
                      logoUrl={site.logoUrl}
                      logoDataUrl={site.logoDataUrl}
                      brandColorHex={brandColor}
                      size="lg"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        Brand Logo
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Rendered in Studio workspace cards, Featured Banners, Infographics &amp; Social Visuals (PNG, WebP, SVG under 150 KB).
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200 dark:hover:border-[#5271FF]">
                      <Upload size={12} />
                      <span>{site.logoDataUrl || site.logoUrl ? "Replace Logo" : "Upload Logo"}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="sr-only"
                        onChange={handleUploadBrandLogo}
                      />
                    </label>
                    {(site.logoDataUrl || site.logoUrl) && (
                      <button
                        type="button"
                        onClick={handleRemoveBrandLogo}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-400 hover:text-rose-600 dark:border-white/10 dark:bg-[#14171D] dark:text-slate-400 dark:hover:text-rose-400"
                      >
                        <Trash2 size={12} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g. Do It With AI Tools"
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
                      value={/^#[0-9a-f]{6}$/i.test(brandColor) ? brandColor : "#5271FF"}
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
                    Primary Target Audience (Summary)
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
                    Positioning / Core Offer Summary
                  </label>
                  <textarea
                    rows={2}
                    value={coreOffer}
                    onChange={(e) => setCoreOffer(e.target.value)}
                    placeholder="Describe your actual products, services, free tools, and markets served..."
                    className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:border-[#3B5BDB] focus:outline-none dark:border-white/10 dark:bg-[#14171D] dark:text-white dark:focus:border-[#5271FF]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Tagline (Optional)
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g. Build search authority with AI-first workflows"
                    className={STUDIO_TOKENS.input}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Primary Growth Goal
                  </label>
                  <input
                    type="text"
                    value={primaryGoal}
                    onChange={(e) => setPrimaryGoal(e.target.value)}
                    placeholder="e.g. Grow qualified organic signups and high-intent demos"
                    className={STUDIO_TOKENS.input}
                  />
                </div>
              </div>
            )}

            {editTab === "offers" && (
              <div className="space-y-4">
                <div className="grid gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.02] sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Preferred Primary CTA URL
                    </label>
                    <input
                      type="url"
                      value={primaryCtaUrl}
                      onChange={(e) => setPrimaryCtaUrl(e.target.value)}
                      placeholder="https://yourdomain.com/pricing"
                      className={STUDIO_TOKENS.input}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Preferred Primary CTA Label
                    </label>
                    <input
                      type="text"
                      value={primaryCtaLabel}
                      onChange={(e) => setPrimaryCtaLabel(e.target.value)}
                      placeholder="e.g. Start Free Trial"
                      className={STUDIO_TOKENS.input}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      Products, Services &amp; Offers
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Content Writer automatically weaves topic-matched offers and verified CTA links into articles.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditOffers((prev) => [
                        ...prev,
                        {
                          id: `offer_user_${Date.now()}`,
                          name: "",
                          offerType: "service",
                          description: "",
                          verifiedUrl: "",
                          ctaLabel: "",
                          audienceIds: [],
                          confidence: 1,
                          evidenceIds: ["user_override"],
                        },
                      ])
                    }
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    <Plus size={12} />
                    <span>Add Offer</span>
                  </button>
                </div>

                {editOffers.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-white/15 dark:text-slate-400">
                    No offers configured yet. Click <strong>Add Offer</strong> to define your core product, service, or free tool.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {editOffers.map((offer, idx) => (
                      <div
                        key={offer.id || idx}
                        className="grid gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-white/[0.08] dark:bg-[#14171D] sm:grid-cols-2"
                      >
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            Offer Name
                          </label>
                          <input
                            type="text"
                            value={offer.name}
                            onChange={(e) =>
                              setEditOffers((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item)),
                              )
                            }
                            placeholder="e.g. AI SEO Content Studio"
                            className={STUDIO_TOKENS.input}
                          />
                        </div>
                        <div className="flex items-end gap-2">
                          <div className="flex-1">
                            <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                              Offer Type
                            </label>
                            <select
                              value={offer.offerType}
                              onChange={(e) =>
                                setEditOffers((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, offerType: e.target.value as BrandOfferType } : item,
                                  ),
                                )
                              }
                              className={STUDIO_TOKENS.input}
                            >
                              {OFFER_TYPE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <button
                            type="button"
                            onClick={() => setEditOffers((prev) => prev.filter((_, i) => i !== idx))}
                            title="Remove offer"
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-rose-400 hover:text-rose-600 dark:border-white/10 dark:text-slate-400 dark:hover:text-rose-400"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            Description
                          </label>
                          <input
                            type="text"
                            value={offer.description}
                            onChange={(e) =>
                              setEditOffers((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, description: e.target.value } : item,
                                ),
                              )
                            }
                            placeholder="What this offer delivers and who it helps"
                            className={STUDIO_TOKENS.input}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            Destination URL (Optional)
                          </label>
                          <input
                            type="url"
                            value={offer.verifiedUrl || ""}
                            onChange={(e) =>
                              setEditOffers((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, verifiedUrl: e.target.value } : item,
                                ),
                              )
                            }
                            placeholder="https://yourdomain.com/studio"
                            className={STUDIO_TOKENS.input}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            CTA Button Text (Optional)
                          </label>
                          <input
                            type="text"
                            value={offer.ctaLabel || ""}
                            onChange={(e) =>
                              setEditOffers((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, ctaLabel: e.target.value } : item,
                                ),
                              )
                            }
                            placeholder="e.g. Try Free Analyzer"
                            className={STUDIO_TOKENS.input}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {editTab === "audiences" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      Target Audience Segments (ICP)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Guides keyword intent, article framing, pain points, and social hooks across the Studio.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditAudiences((prev) => [
                        ...prev,
                        {
                          id: `aud_user_${Date.now()}`,
                          label: "",
                          role: "",
                          painPoints: [],
                          desiredOutcome: "",
                          offerIds: [],
                          confidence: 1,
                          evidenceIds: ["user_override"],
                        },
                      ])
                    }
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    <Plus size={12} />
                    <span>Add Audience</span>
                  </button>
                </div>

                {editAudiences.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-white/15 dark:text-slate-400">
                    No ICP segments added yet. Click <strong>Add Audience</strong> to define your ideal buyers or readers.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {editAudiences.map((seg, idx) => (
                      <div
                        key={seg.id || idx}
                        className="grid gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-white/[0.08] dark:bg-[#14171D] sm:grid-cols-2"
                      >
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            Segment Name
                          </label>
                          <input
                            type="text"
                            value={seg.label}
                            onChange={(e) =>
                              setEditAudiences((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)),
                              )
                            }
                            placeholder="e.g. In-House SEO Leads"
                            className={STUDIO_TOKENS.input}
                          />
                        </div>
                        <div className="flex items-end gap-2">
                          <div className="flex-1">
                            <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                              Role / Context
                            </label>
                            <input
                              type="text"
                              value={seg.role}
                              onChange={(e) =>
                                setEditAudiences((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, role: e.target.value } : item)),
                                )
                              }
                              placeholder="e.g. Growth & Content Managers at B2B SaaS"
                              className={STUDIO_TOKENS.input}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setEditAudiences((prev) => prev.filter((_, i) => i !== idx))}
                            title="Remove audience segment"
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-rose-400 hover:text-rose-600 dark:border-white/10 dark:text-slate-400 dark:hover:text-rose-400"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            Desired Outcome
                          </label>
                          <input
                            type="text"
                            value={seg.desiredOutcome}
                            onChange={(e) =>
                              setEditAudiences((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, desiredOutcome: e.target.value } : item,
                                ),
                              )
                            }
                            placeholder="e.g. Publish high-converting articles without hiring a big agency"
                            className={STUDIO_TOKENS.input}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400">
                            Key Pain Points (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={(seg.painPoints || []).join(", ")}
                            onChange={(e) =>
                              setEditAudiences((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        painPoints: e.target.value
                                          .split(",")
                                          .map((p) => p.trim())
                                          .filter(Boolean),
                                      }
                                    : item,
                                ),
                              )
                            }
                            placeholder="Generic AI drafts, slow manual research, weak internal linking"
                            className={STUDIO_TOKENS.input}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {editTab === "voice" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Topical Pillars (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={pillarsText}
                    onChange={(e) => setPillarsText(e.target.value)}
                    placeholder="AI SEO Strategy, Technical SEO, Content Workflows, GEO & Citations"
                    className={STUDIO_TOKENS.input}
                  />
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Controls your Canonical Site Brain boundaries and keeps Keyword Research 100% on-niche.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Point of View (POV)
                  </label>
                  <select
                    value={voicePov}
                    onChange={(e) => setVoicePov(e.target.value as BrandVoiceIdentity["pov"])}
                    className={STUDIO_TOKENS.input}
                  >
                    <option value="unknown">Auto-detect</option>
                    <option value="first-person">First-person (We / I)</option>
                    <option value="second-person">Second-person (You / Your)</option>
                    <option value="third-person">Third-person (Editorial)</option>
                    <option value="mixed">Mixed (We + You)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Formality
                  </label>
                  <select
                    value={voiceFormality}
                    onChange={(e) => setVoiceFormality(e.target.value as BrandVoiceIdentity["formality"])}
                    className={STUDIO_TOKENS.input}
                  >
                    <option value="unknown">Auto-detect</option>
                    <option value="conversational_pro">Conversational Pro</option>
                    <option value="technical">Technical &amp; Practitioner</option>
                    <option value="formal">Formal / Executive</option>
                    <option value="casual">Casual &amp; Direct</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Sentence Rhythm
                  </label>
                  <select
                    value={voiceRhythm}
                    onChange={(e) => setVoiceRhythm(e.target.value as BrandVoiceIdentity["sentenceRhythm"])}
                    className={STUDIO_TOKENS.input}
                  >
                    <option value="unknown">Auto-detect</option>
                    <option value="crisp-short">Crisp &amp; Punchy</option>
                    <option value="balanced">Balanced</option>
                    <option value="editorial-long">Editorial / Long-form</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Tone Traits (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={toneTraitsText}
                    onChange={(e) => setToneTraitsText(e.target.value)}
                    placeholder="Practical, Evidence-Led, Direct, No-Fluff"
                    className={STUDIO_TOKENS.input}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Phrases to Avoid (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={avoidPhrasesText}
                    onChange={(e) => setAvoidPhrasesText(e.target.value)}
                    placeholder="In today's fast-paced world, delve into, game-changer, unlock the power"
                    className={STUDIO_TOKENS.input}
                  />
                </div>
              </div>
            )}

            {editTab === "author" && (
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Author &amp; Editorial Profile (E-E-A-T)
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Attaches your human byline and first-hand expertise angle to generated articles and author schema.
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
            )}
          </div>

          {/* Sticky Save Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/70 px-5 py-3.5 dark:border-white/[0.08] dark:bg-white/[0.02]">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Changes sync immediately to Keyword Research, Content Writer, Featured Images, Infographics &amp; Social Visuals.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className={STUDIO_TOKENS.ghostBtn}
              >
                Cancel
              </button>
              <button type="submit" className={STUDIO_TOKENS.primaryBtn}>
                <Save size={13} />
                <span>Save Brand DNA</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
