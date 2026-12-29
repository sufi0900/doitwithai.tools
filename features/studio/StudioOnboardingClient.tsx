"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  Globe,
  Loader2,
  Plus,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { upsertConnectedSite } from "@/lib/studio/store";
import { runDeepBrandDnaForSite } from "@/lib/studio/brand-sync-client";
import { StudioPipelineProgressCard, type StudioPipelineStep } from "./ui";
import ToolUrlInput from "@/features/tool-ui/ToolUrlInput";
import { syncKeywordsToCloud, syncSiteToCloud } from "@/lib/studio/cloud-sync-client";
import { studioApiPost } from "@/lib/studio/studio-api-client";
import { extractDocumentTextInBrowser } from "@/lib/studio/client-doc-extractor";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import type {
  AuthorAuthorityProfile,
  AuthorVoiceStance,
  ConnectedStudioSite,
  SavedKeywordItem,
  SiteAuditSnapshot,
  StudioSocialProfile,
} from "@/lib/studio/types";

type OnboardingMode = "website" | "brand-profile";

const SOCIAL_PLATFORMS = [
  "Facebook",
  "YouTube",
  "LinkedIn",
  "Instagram",
  "X",
  "Threads",
  "TikTok",
  "Substack",
  "Medium",
  "Newsletter",
  "Other",
] as const;

const BRAND_SWATCHES = [
  "#5271FF",
  "#10B981",
  "#F59E0B",
  "#EC4899",
  "#8B5CF6",
  "#0EA5E9",
];

const WEBSITE_ONBOARDING_PIPELINE_STEPS: StudioPipelineStep[] = [
  {
    id: "crawl",
    label: "Fetching website & metadata",
    detail: "Reading homepage HTML, headings, canonicals, and JSON-LD schema",
  },
  {
    id: "sitemap",
    label: "Crawling XML sitemap & existing pages",
    detail: "Indexing live URLs to power internal linking and prevent cannibalization",
  },
  {
    id: "dna",
    label: "Extracting Brand DNA & niche",
    detail: "Identifying services, target audience, brand colors, and topical pillars",
  },
  {
    id: "keywords",
    label: "Researching high-intent keywords",
    detail: "Synthesizing net-new commercial & informational blog topics",
  },
];

const CUSTOM_WORKSPACE_PIPELINE_STEPS: StudioPipelineStep[] = [
  {
    id: "profile",
    label: "Saving custom workspace & Brand DNA",
    detail: "Storing your niche, target audience, and editorial voice",
  },
  {
    id: "channels",
    label: "Connecting social & creator context",
    detail: "Linking your channels and goals across Content Writer & Social tools",
  },
  {
    id: "launch",
    label: "Launching Keyword Research workspace",
    detail: "Opening Studio and starting niche keyword discovery",
  },
];

function normalizeCompetitorDomainInput(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split(/[/?#]/)[0]
    ?.replace(/:\d+$/, "")
    .trim();
  if (!cleaned || cleaned.length < 3 || cleaned.length > 160) return "";
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleaned)) return "";
  return cleaned;
}

export default function StudioOnboardingClient() {
  const router = useRouter();
  const [mode, setMode] = useState<OnboardingMode>("website");

  // Website mode fields
  const [siteUrl, setSiteUrl] = useState("");
  const [competitorInput, setCompetitorInput] = useState("");
  const [competitorDomains, setCompetitorDomains] = useState<string[]>([]);

  // Brand Profile mode fields
  const [brandName, setBrandName] = useState("");
  const [brandColorHex, setBrandColorHex] = useState("#5271FF");
  const [socialPlatform, setSocialPlatform] = useState<string>("Facebook");
  const [socialHandleOrUrl, setSocialHandleOrUrl] = useState("");
  const [socialBio, setSocialBio] = useState("");
  const [socialProfiles, setSocialProfiles] = useState<StudioSocialProfile[]>([]);

  // Shared Brand DNA & Author fields
  const [niche, setNiche] = useState("");
  const [audience, setAudience] = useState("");
  const [primaryGoal, setPrimaryGoal] = useState(
    "Publish high-ranking informational & commercial articles and strengthen site-wide SEO",
  );
  const [brandGoal, setBrandGoal] = useState(
    "Create authoritative articles, social posts, and newsletters to grow my audience",
  );
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [experienceAngle, setExperienceAngle] = useState("");
  const [voiceStance, setVoiceStance] = useState<AuthorVoiceStance | "">("");

  // Optional starter Brand Knowledge Vault quick-add (collapsible, never blocks onboarding)
  const [showStarterVault, setShowStarterVault] = useState(false);
  const [starterRules, setStarterRules] = useState("");
  const [starterDocTitle, setStarterDocTitle] = useState("");
  const [starterDocText, setStarterDocText] = useState("");
  const [starterDocFileName, setStarterDocFileName] = useState("");
  const [starterUrl, setStarterUrl] = useState("");
  const [extractingStarterDoc, setExtractingStarterDoc] = useState(false);
  const starterDocInputRef = useRef<HTMLInputElement | null>(null);

  const [runningSnapshot, setRunningSnapshot] = useState(false);
  const [connectStage, setConnectStage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "brand-profile") {
      setMode("brand-profile");
    }
  }, []);

  const addCompetitorDomains = (rawText: string) => {
    const parts = rawText
      .split(/[\s,;]+/)
      .map(normalizeCompetitorDomainInput)
      .filter(Boolean);
    if (!parts.length) return;
    setCompetitorDomains((prev) => {
      const next = [...prev];
      for (const domain of parts) {
        if (next.length >= 10) break;
        if (!next.includes(domain)) next.push(domain);
      }
      return next;
    });
    setCompetitorInput("");
  };

  const addSocialProfile = () => {
    const handle = socialHandleOrUrl.trim();
    if (!handle || socialProfiles.length >= 8) return;
    const entry: StudioSocialProfile = {
      platform: socialPlatform,
      handleOrUrl: handle.slice(0, 260),
      ...(socialBio.trim() ? { bio: socialBio.trim().slice(0, 300) } : {}),
    };
    setSocialProfiles((prev) => [...prev, entry]);
    setSocialHandleOrUrl("");
    setSocialBio("");
  };

  const buildAuthorProfile = (): AuthorAuthorityProfile | undefined => {
    if (!authorName.trim() && !authorRole.trim() && !experienceAngle.trim() && !voiceStance) {
      return undefined;
    }
    return {
      ...(authorName.trim() ? { authorName: authorName.trim().slice(0, 100) } : {}),
      ...(authorRole.trim() ? { authorRole: authorRole.trim().slice(0, 120) } : {}),
      ...(experienceAngle.trim()
        ? { experienceAngle: experienceAngle.trim().slice(0, 260) }
        : {}),
      ...(voiceStance ? { voiceStance } : {}),
    };
  };

  const handleStarterDocUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setExtractingStarterDoc(true);
    setErrorMsg("");
    try {
      const extracted = await extractDocumentTextInBrowser(file, 10);
      setStarterDocTitle(extracted.title);
      setStarterDocText(extracted.text);
      setStarterDocFileName(extracted.fileName);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not extract starter document.");
    } finally {
      setExtractingStarterDoc(false);
    }
  };

  /** Non-blocking best-effort ingestion of optional starter Brand Knowledge Vault assets. */
  const syncStarterVaultAssets = async (cloudSiteId: string, normalizedSiteUrl?: string) => {
    const jobs: Array<Promise<unknown>> = [];
    if (starterRules.trim().length >= 15) {
      jobs.push(
        authorizedWebsiteFetch("/api/studio/knowledge-vault", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siteId: cloudSiteId,
            siteUrl: normalizedSiteUrl || undefined,
            assetKind: "instruction",
            title: "Global Brand & Editorial Rules",
            scope: "always_on",
            rawText: starterRules.trim().slice(0, 2500),
          }),
        }).catch(() => {}),
      );
    }
    if (starterDocText.trim().length >= 40) {
      jobs.push(
        authorizedWebsiteFetch("/api/studio/knowledge-vault", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siteId: cloudSiteId,
            siteUrl: normalizedSiteUrl || undefined,
            assetKind: "document",
            title: starterDocTitle.trim() || "Brand Proof Document",
            scope: "topic_scoped",
            rawText: starterDocText.trim(),
          }),
        }).catch(() => {}),
      );
    }
    if (/^https?:\/\//i.test(starterUrl.trim())) {
      jobs.push(
        authorizedWebsiteFetch("/api/studio/knowledge-vault", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siteId: cloudSiteId,
            siteUrl: normalizedSiteUrl || undefined,
            assetKind: "url",
            scope: "topic_scoped",
            sourceUrl: starterUrl.trim(),
            allowUrlCitation: false,
          }),
        }).catch(() => {}),
      );
    }
    if (jobs.length > 0) {
      await Promise.allSettled(jobs);
    }
  };

  const handleConnectExistingSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!siteUrl.trim()) {
      setErrorMsg("Enter your website URL (for example, https://yourdomain.com).");
      return;
    }

    setRunningSnapshot(true);
    setConnectStage("1/2 Crawling sitemap, SEO health & seed ideas...");
    let didNavigate = false;
    try {
      const res = await studioApiPost<{
        error?: string;
        siteName?: string;
        normalizedUrl?: string;
        brandColorHex?: string;
        logoUrl?: string;
        logoDataUrl?: string;
        brandIconUrl?: string;
        brandIconDataUrl?: string;
        topicSeed?: string;
        coreOfferSummary?: string;
        businessModel?: string;
        detectedAudience?: string;
        detectedContentPillars?: string[];
        robotsTxtPreview?: string;
        hasLlmsTxt?: boolean;
        sitemapUrls?: Array<{ url: string; title: string }>;
        snapshot?: SiteAuditSnapshot;
        seedKeywords?: SavedKeywordItem[];
      }>("/api/studio/snapshot", {
        url: siteUrl.trim(),
        niche: niche.trim(),
        audience: audience.trim(),
        primaryGoal: primaryGoal.trim(),
      }, { timeoutMs: 55_000 });

      if ("error" in res) {
        setErrorMsg(res.error.message);
        return;
      }
      const payload = res.data;
      if (!payload.snapshot || !payload.normalizedUrl) {
        throw new Error("Unable to complete website analysis. Verify the URL and try again.");
      }

      const nowIso = new Date().toISOString();
      const siteId = `site-${Date.now()}`;
      const pendingDomains = competitorInput
        .split(/[\s,;]+/)
        .map(normalizeCompetitorDomainInput)
        .filter(Boolean);
      const mergedCompetitorDomains = Array.from(
        new Set([...competitorDomains, ...pendingDomains]),
      ).slice(0, 10);
      const authorAuthorityProfile = buildAuthorProfile();
      const newSite: ConnectedStudioSite = {
        id: siteId,
        name: payload.siteName || new URL(payload.normalizedUrl).hostname,
        url: payload.normalizedUrl,
        niche: payload.topicSeed || "Unclassified online business",
        audience:
          audience.trim() ||
          payload.detectedAudience ||
          "",
        primaryGoal: primaryGoal.trim(),
        brandColorHex: payload.brandColorHex || "#5271FF",
        ...(payload.logoUrl ? { logoUrl: payload.logoUrl } : {}),
        ...(payload.logoDataUrl ? { logoDataUrl: payload.logoDataUrl } : {}),
        ...(payload.brandIconUrl ? { brandIconUrl: payload.brandIconUrl } : {}),
        ...(payload.brandIconDataUrl ? { brandIconDataUrl: payload.brandIconDataUrl } : {}),
        sourceType: "external-url",
        coreOfferSummary: payload.coreOfferSummary,
        businessModel: payload.businessModel,
        detectedContentPillars: payload.detectedContentPillars,
        declaredCompetitorDomains: mergedCompetitorDomains.length
          ? mergedCompetitorDomains
          : undefined,
        ...(authorAuthorityProfile ? { authorAuthorityProfile } : {}),
        robotsTxtPreview: payload.robotsTxtPreview,
        hasLlmsTxt: payload.hasLlmsTxt,
        sitemapUrls: payload.sitemapUrls || [],
        auditSnapshot: payload.snapshot,
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };

      const { cloudSiteId } = await syncSiteToCloud(newSite);
      if (!cloudSiteId) {
        setErrorMsg("Could not save this website to your account. Please try again.");
        return;
      }
      const connectedSite = { ...newSite, id: cloudSiteId };
      await syncKeywordsToCloud(cloudSiteId, payload.seedKeywords || []);
      upsertConnectedSite(connectedSite, payload.seedKeywords || []);
      // Run full Deep Brand Intelligence pass immediately on connect so brand color, offers,
      // audiences, pillars, and voice are ready the moment the user enters Studio.
      setConnectStage("2/2 Deep Brand DNA: colors, offers, audiences & voice...");
      await Promise.allSettled([
        runDeepBrandDnaForSite(connectedSite, { forceRefresh: false }),
        syncStarterVaultAssets(cloudSiteId, connectedSite.url),
      ]);
      didNavigate = true;
      router.push("/studio/keywords");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not connect website.",
      );
    } finally {
      if (!didNavigate) {
        setRunningSnapshot(false);
        setConnectStage("");
      }
    }
  };

  const handleCreateBrandProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const cleanName = brandName.trim();
    const cleanNiche = niche.trim();
    if (!cleanName) {
      setErrorMsg("Enter a brand, creator, or workspace name.");
      return;
    }
    if (!cleanNiche) {
      setErrorMsg("Describe your niche or core topic so Studio can tailor keywords and articles.");
      return;
    }

    setRunningSnapshot(true);
    setConnectStage("1/2 Crawling sitemap, SEO health & seed ideas...");
    let didNavigate = false;
    try {
      const pendingSocial: StudioSocialProfile[] = [...socialProfiles];
      if (socialHandleOrUrl.trim() && pendingSocial.length < 8) {
        pendingSocial.push({
          platform: socialPlatform,
          handleOrUrl: socialHandleOrUrl.trim().slice(0, 260),
          ...(socialBio.trim() ? { bio: socialBio.trim().slice(0, 300) } : {}),
        });
      }

      const nowIso = new Date().toISOString();
      const authorAuthorityProfile = buildAuthorProfile();
      const newProfile: ConnectedStudioSite = {
        id: `profile-${Date.now()}`,
        name: cleanName.slice(0, 140),
        url: "",
        niche: cleanNiche.slice(0, 240),
        audience:
          audience.trim() ||
          "Readers, social followers, and prospective buyers",
        primaryGoal:
          brandGoal.trim() ||
          "Create authoritative articles, social posts, and newsletters to grow my audience",
        brandColorHex: brandColorHex || "#5271FF",
        sourceType: "brand-profile",
        coreOfferSummary: cleanNiche.slice(0, 240),
        businessModel: "Custom Workspace",
        ...(pendingSocial.length > 0 ? { socialProfiles: pendingSocial } : {}),
        ...(authorAuthorityProfile ? { authorAuthorityProfile } : {}),
        sitemapUrls: [],
        auditSnapshot: null,
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };

      const { cloudSiteId } = await syncSiteToCloud(newProfile);
      if (!cloudSiteId) {
        setErrorMsg("Could not save this Custom Workspace to your account. Please try again.");
        return;
      }

      const savedProfile: ConnectedStudioSite = { ...newProfile, id: cloudSiteId };
      upsertConnectedSite(savedProfile, []);
      await syncStarterVaultAssets(cloudSiteId);
      didNavigate = true;
      router.push("/studio/keywords?autoDiscover=1");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not create Custom Workspace.",
      );
    } finally {
      if (!didNavigate) setRunningSnapshot(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
      <Link
        href="/studio"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#5271FF] dark:text-slate-400 dark:hover:text-[#9aabff]"
      >
        <ArrowLeft size={14} />
        <span>Back to Workspace Hub</span>
      </Link>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-[#0D1526]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#5271FF] dark:text-[#9aabff]">
          {mode === "website" ? "Real-Time Website Onboarding" : "Website-Free Brand Workspace"}
        </p>
        <h1 className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          {mode === "website"
            ? "Connect Your Website to Studio"
            : "Create a Custom Workspace"}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {mode === "website"
            ? "We crawl your homepage HTML, metadata, JSON-LD entities, brand colors, and XML sitemap in real time, then synthesize tailored keyword clusters and ready-to-write article ideas."
            : "No website yet? Set up a Custom Workspace for your creator channel, Facebook page, newsletter, or niche brand. Unlock Keyword Research, Content Writer, Planner, Social & Email tools immediately — and attach a domain anytime."}
        </p>

        {/* Mode Selector */}
        <div
          role="tablist"
          aria-label="Workspace onboarding mode"
          className="mt-5 grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/60"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "website"}
            onClick={() => {
              setMode("website");
              setErrorMsg("");
            }}
            className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
              mode === "website"
                ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Globe size={14} />
            <span>Connect a Website</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "brand-profile"}
            onClick={() => {
              setMode("brand-profile");
              setErrorMsg("");
            }}
            className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
              mode === "brand-profile"
                ? "bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Sparkles size={14} className="text-amber-500" />
            <span>Start Without a Website (Custom)</span>
          </button>
        </div>

        <form
          onSubmit={mode === "website" ? handleConnectExistingSite : handleCreateBrandProfile}
          className="mt-6 space-y-5"
        >
          {mode === "website" ? (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                Website URL
              </label>
              <ToolUrlInput
                value={siteUrl}
                onChange={(e) => setSiteUrl(e.target.value)}
                urlKind="domain"
                placeholder="https://yourdomain.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                  Brand / Creator / Workspace Name
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  maxLength={140}
                  placeholder="e.g., Alex Fitness Coaching, AI Digest Newsletter"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                  Brand Accent Color
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-2.5 py-2 dark:border-slate-700 dark:bg-slate-900">
                  {BRAND_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Select brand color ${hex}`}
                      onClick={() => setBrandColorHex(hex)}
                      className={`h-6 w-6 rounded-full border-2 transition ${
                        brandColorHex === hex
                          ? "scale-110 border-slate-900 dark:border-white"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                Core Niche / Offer{" "}
                <span className="font-normal text-slate-400">
                  {mode === "website" ? "(optional — auto-detected)" : "(required)"}
                </span>
              </label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="e.g., B2B SaaS analytics, Home fitness coaching, AI workflows"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                Ideal Customer / Reader{" "}
                <span className="font-normal text-slate-400">
                  {mode === "website" ? "(optional — auto-detected)" : "(optional)"}
                </span>
              </label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="e.g., Founders, solo creators, local buyers"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
              {mode === "website" ? "Primary 90-Day Organic Goal" : "Primary Content Goal"}
            </label>
            <input
              type="text"
              value={mode === "website" ? primaryGoal : brandGoal}
              onChange={(e) =>
                mode === "website"
                  ? setPrimaryGoal(e.target.value)
                  : setBrandGoal(e.target.value)
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {mode === "website" ? (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                Competitor Websites{" "}
                <span className="font-normal text-slate-400">
                  (optional — up to 10 domains)
                </span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={competitorInput}
                  onChange={(e) => setCompetitorInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addCompetitorDomains(competitorInput);
                    }
                  }}
                  placeholder="e.g., ahrefs.com, semrush.com (press Enter or Add)"
                  disabled={competitorDomains.length >= 10}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5271FF] focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => addCompetitorDomains(competitorInput)}
                  disabled={!competitorInput.trim() || competitorDomains.length >= 10}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Plus size={14} />
                  <span>Add</span>
                </button>
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Strictly excluded from external citations in guides and analyzed for net-new topical gaps.
              </p>
              {competitorDomains.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {competitorDomains.map((domain) => (
                    <span
                      key={domain}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {domain}
                      <button
                        type="button"
                        aria-label={`Remove ${domain}`}
                        onClick={() =>
                          setCompetitorDomains((prev) =>
                            prev.filter((item) => item !== domain),
                          )
                        }
                        className="rounded-full text-slate-400 hover:text-rose-500"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Social Channels &amp; Public Profiles
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Optional · Brand DNA context only (never crawled)
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Add your Facebook page, YouTube channel, LinkedIn, Instagram, or newsletter so DoItWithAI understands where you publish and tailors tone &amp; distribution.
              </p>

              <div className="mt-3 grid gap-2 sm:grid-cols-12">
                <select
                  value={socialPlatform}
                  onChange={(e) => setSocialPlatform(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#5271FF] focus:outline-none sm:col-span-3 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={socialHandleOrUrl}
                  onChange={(e) => setSocialHandleOrUrl(e.target.value)}
                  placeholder="Handle or profile URL (e.g., @yourbrand)"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#5271FF] focus:outline-none sm:col-span-4 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={socialBio}
                  onChange={(e) => setSocialBio(e.target.value)}
                  placeholder="Short focus / bio (optional)"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#5271FF] focus:outline-none sm:col-span-3 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={addSocialProfile}
                  disabled={!socialHandleOrUrl.trim() || socialProfiles.length >= 8}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] disabled:opacity-50 sm:col-span-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Plus size={13} />
                  <span>Add</span>
                </button>
              </div>

              {socialProfiles.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {socialProfiles.map((sp, idx) => (
                    <span
                      key={`${sp.platform}-${sp.handleOrUrl}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <strong className="font-semibold">{sp.platform}:</strong> {sp.handleOrUrl}
                      <button
                        type="button"
                        aria-label={`Remove ${sp.platform} profile`}
                        onClick={() =>
                          setSocialProfiles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="rounded-full text-slate-400 hover:text-rose-500"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award size={15} className="text-[#5271FF] dark:text-[#9aabff]" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Author Authority Profile
                </span>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                Optional · Boosts E-E-A-T
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              Grounds every drafted article in real human expertise instead of generic AI phrasing. You can skip or edit this anytime in Overview.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Author Name
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  maxLength={100}
                  placeholder="e.g., Alex Rivera"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Role / Credentials
                </label>
                <input
                  type="text"
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value)}
                  maxLength={120}
                  placeholder="e.g., Full-Stack Developer & Founder"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  First-Hand Experience Angle
                </label>
                <input
                  type="text"
                  value={experienceAngle}
                  onChange={(e) => setExperienceAngle(e.target.value)}
                  maxLength={260}
                  placeholder="e.g., 6 years scaling B2B SaaS SEO & shipping production apps"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Writing Voice / Stance
                </label>
                <select
                  value={voiceStance}
                  onChange={(e) => setVoiceStance(e.target.value as AuthorVoiceStance | "")}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="">Auto (match brand voice)</option>
                  <option value="Direct & Technical">Direct &amp; Technical</option>
                  <option value="Practical Step-by-Step">Practical Step-by-Step</option>
                  <option value="Contrarian Founder">Contrarian Founder</option>
                  <option value="Editorial & Analytical">Editorial &amp; Analytical</option>
                </select>
              </div>
            </div>
          </div>

          {/* Optional Collapsible Starter Brand Knowledge Vault */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
            <button
              type="button"
              onClick={() => setShowStarterVault((v) => !v)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
            >
              <div className="flex items-center gap-2">
                <Database size={15} className="shrink-0 text-[#5271FF] dark:text-[#9aabff]" />
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Starter Brand Knowledge Vault &amp; Voice Rules
                  </span>
                  <span className="ml-2 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    Optional · Skip anytime
                  </span>
                </div>
              </div>
              {showStarterVault ? (
                <ChevronUp size={15} className="text-slate-400" />
              ) : (
                <ChevronDown size={15} className="text-slate-400" />
              )}
            </button>

            {showStarterVault && (
              <div className="space-y-3 border-t border-slate-200/80 px-4 py-3.5 dark:border-slate-800">
                <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  Optionally seed your workspace with custom editorial rules or a flagship case study/PDF right away. You can add additional PDFs, YouTube videos, URLs, and proof screenshots anytime in Overview → Knowledge Vault (based on your plan limits).
                </p>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Global Brand / Editorial Rules{" "}
                    <span className="font-normal text-slate-400">(always-on across drafts)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={starterRules}
                    onChange={(e) => setStarterRules(e.target.value.slice(0, 2500))}
                    placeholder="e.g., Write for senior B2B buyers. Never exaggerate ROI. Reference our free audit only once in the conclusion."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Upload a Proof PDF / DOCX / MD{" "}
                      <span className="font-normal text-slate-400">(parsed locally)</span>
                    </label>
                    <input
                      ref={starterDocInputRef}
                      type="file"
                      accept=".pdf,.docx,.md,.markdown,.txt,.csv"
                      className="hidden"
                      tabIndex={-1}
                      onChange={handleStarterDocUpload}
                    />
                    <button
                      type="button"
                      disabled={extractingStarterDoc}
                      onClick={() => starterDocInputRef.current?.click()}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2 text-xs text-slate-600 transition hover:border-[#5271FF] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    >
                      <span className="truncate">
                        {extractingStarterDoc
                          ? "Extracting document..."
                          : starterDocFileName || "Choose PDF, DOCX, TXT, or MD"}
                      </span>
                      <Upload size={13} className="shrink-0 text-[#5271FF]" />
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Reference Docs / Secondary Site URL{" "}
                      <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <input
                      type="url"
                      value={starterUrl}
                      onChange={(e) => setStarterUrl(e.target.value)}
                      placeholder="https://docs.yourdomain.com/guide"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          <div className="grid gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs text-slate-600 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
            {mode === "website" ? (
              <>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                  Up to 400 XML sitemap URLs
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                  Brand DNA &amp; schema check
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                  12–15 AI niche article ideas
                </span>
              </>
            ) : (
              <>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                  Keyword Research &amp; Writer unlocked
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                  Planner, Social &amp; Email Studio
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                  Connect a domain anytime later
                </span>
              </>
            )}
          </div>

          {runningSnapshot && (
            <StudioPipelineProgressCard
              title={
                mode === "website"
                  ? "Connecting your website & extracting Brand DNA"
                  : "Creating your Custom Workspace"
              }
              subtitle={
                mode === "website"
                  ? `Analyzing ${siteUrl.trim() || "your domain"} and syncing sitemap signals`
                  : `Setting up ${brandName.trim() || "your workspace"} and opening Keyword Research`
              }
              steps={
                mode === "website"
                  ? WEBSITE_ONBOARDING_PIPELINE_STEPS
                  : CUSTOM_WORKSPACE_PIPELINE_STEPS
              }
              skeletonRows={2}
              testId="onboarding-progress-card"
            />
          )}

          <button
            type="submit"
            disabled={runningSnapshot}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#4361EE] disabled:opacity-60"
          >
            {runningSnapshot ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>
                  {mode === "website"
                    ? connectStage || "Crawling Site, Sitemap & Deep Brand DNA..."
                    : "Creating Custom Workspace & Opening Studio..."}
                </span>
              </>
            ) : (
              <>
                <span>
                  {mode === "website"
                    ? "Connect Website & Open Studio"
                    : "Create Custom Workspace & Open Studio"}
                </span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
