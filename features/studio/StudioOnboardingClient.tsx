"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import { upsertConnectedSite } from "@/lib/studio/store";
import ToolUrlInput from "@/features/tool-ui/ToolUrlInput";
import { syncKeywordsToCloud, syncSiteToCloud } from "@/lib/studio/cloud-sync-client";
import { studioApiPost } from "@/lib/studio/studio-api-client";
import type {
  AuthorAuthorityProfile,
  AuthorVoiceStance,
  ConnectedStudioSite,
  SavedKeywordItem,
  SiteAuditSnapshot,
} from "@/lib/studio/types";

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

  const [siteUrl, setSiteUrl] = useState("");
  const [niche, setNiche] = useState("");
  const [audience, setAudience] = useState("");
  const [primaryGoal, setPrimaryGoal] = useState(
    "Publish high-ranking informational & commercial articles and strengthen site-wide SEO",
  );
  const [competitorInput, setCompetitorInput] = useState("");
  const [competitorDomains, setCompetitorDomains] = useState<string[]>([]);
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("");
  const [experienceAngle, setExperienceAngle] = useState("");
  const [voiceStance, setVoiceStance] = useState<AuthorVoiceStance | "">("");
  const [runningSnapshot, setRunningSnapshot] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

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

  const handleConnectExistingSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!siteUrl.trim()) {
      setErrorMsg("Enter your website URL (for example, https://yourdomain.com).");
      return;
    }

    setRunningSnapshot(true);
    try {
      const res = await studioApiPost<{
        error?: string;
        siteName?: string;
        normalizedUrl?: string;
        brandColorHex?: string;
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
      const authorAuthorityProfile: AuthorAuthorityProfile | undefined =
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
      const newSite: ConnectedStudioSite = {
        id: siteId,
        name: payload.siteName || new URL(payload.normalizedUrl).hostname,
        url: payload.normalizedUrl,
        niche: payload.topicSeed || "Unclassified online business",
        audience:
          audience.trim() ||
          payload.detectedAudience ||
          "Search-driven buyers, readers, and practitioners",
        primaryGoal: primaryGoal.trim(),
        brandColorHex: payload.brandColorHex || "#5271FF",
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
      router.push("/studio/keywords");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not connect website.",
      );
    } finally {
      setRunningSnapshot(false);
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
          Real-Time Website Onboarding
        </p>
        <h1 className="mt-1.5 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Connect Your Website to Studio
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          We crawl your homepage HTML, metadata, JSON-LD entities, brand colors,
          and XML sitemap in real time, then synthesize tailored keyword clusters
          and ready-to-write article ideas for your exact niche.
        </p>

        <form onSubmit={handleConnectExistingSite} className="mt-6 space-y-5">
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                Core Niche / Offer{" "}
                <span className="font-normal text-slate-400">(optional — auto-detected)</span>
              </label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="e.g., B2B SaaS analytics, Dental clinic, AI SEO tools"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                Ideal Customer / Reader{" "}
                <span className="font-normal text-slate-400">(optional — auto-detected)</span>
              </label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="e.g., Founders, marketing leaders, local patients"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
              Primary 90-Day Organic Goal
            </label>
            <input
              type="text"
              value={primaryGoal}
              onChange={(e) => setPrimaryGoal(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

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
                  <option value="">Auto (match site voice)</option>
                  <option value="Direct & Technical">Direct &amp; Technical</option>
                  <option value="Practical Step-by-Step">Practical Step-by-Step</option>
                  <option value="Contrarian Founder">Contrarian Founder</option>
                  <option value="Editorial & Analytical">Editorial &amp; Analytical</option>
                </select>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          <div className="grid gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs text-slate-600 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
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
          </div>

          <button
            type="submit"
            disabled={runningSnapshot}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#4361EE] disabled:opacity-60"
          >
            {runningSnapshot ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Crawling Site, Sitemap &amp; Generating Niche Ideas...</span>
              </>
            ) : (
              <>
                <span>Connect Website &amp; Open Studio</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
