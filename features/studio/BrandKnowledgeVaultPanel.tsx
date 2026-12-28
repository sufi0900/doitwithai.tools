"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Database,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
  Plus,
  ScrollText,
  Sparkles,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import type { ConnectedStudioSite } from "@/lib/studio/types";
import {
  assessAssetBrandRelevance,
  type KnowledgeAssetKind,
  type KnowledgeAssetRecord,
  type KnowledgeAssetScope,
} from "@/lib/studio/knowledge-vault.types";
import {
  extractDocumentTextInBrowser,
  readImageFileAsDataUrl,
} from "@/lib/studio/client-doc-extractor";
import { onNetworkRestored } from "@/lib/studio/network-resilience";
import { writerAuthorizedFetch } from "@/features/writer-workspace/writer-auth-client";
import { STUDIO_TOKENS } from "./ui";

interface VaultPlanInfo {
  tier: string;
  label: string;
  maxAssetsPerSite: number;
  maxAlwaysOnPerSite?: number;
  maxFileMb: number;
  maxChunksPerAsset?: number;
  editorialRulesMaxChars: number;
  visionImagesUnlocked: boolean;
  hybridVectorRagUnlocked: boolean;
  crossStudioSyncUnlocked: boolean;
}

interface VaultUsageInfo {
  monthKey: string;
  ingestionsUsed: number;
  ingestionsLimit: number;
  visionUsed: number;
  visionLimit: number;
  totalIndexedChars: number;
  totalChunks: number;
}

const KIND_META: Record<
  KnowledgeAssetKind,
  {
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ size?: number | string; className?: string }>;
    badgeClass: string;
  }
> = {
  instruction: {
    label: "Brand & Editorial Rules",
    shortLabel: "Rules",
    icon: ScrollText,
    badgeClass:
      "border-[#3B5BDB]/25 bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#5271FF]/30 dark:bg-[#5271FF]/15 dark:text-[#93A8FF]",
  },
  document: {
    label: "Document / Case Study",
    shortLabel: "Document",
    icon: FileText,
    badgeClass:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  url: {
    label: "Reference URL / Site",
    shortLabel: "URL",
    icon: Globe,
    badgeClass:
      "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/25 dark:bg-sky-500/15 dark:text-sky-300",
  },
  video: {
    label: "YouTube Video",
    shortLabel: "Video",
    icon: Video,
    badgeClass:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300",
  },
  image: {
    label: "Visual Proof Image",
    shortLabel: "Image",
    icon: ImageIcon,
    badgeClass:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300",
  },
};

export function BrandKnowledgeVaultPanel({
  site,
  pillars = [],
  onCountChange,
}: {
  site: ConnectedStudioSite;
  pillars?: string[];
  onCountChange?: (count: number) => void;
}) {
  const [assets, setAssets] = useState<KnowledgeAssetRecord[]>([]);
  const [plan, setPlan] = useState<VaultPlanInfo | null>(null);
  const [usage, setUsage] = useState<VaultUsageInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Filter & composer state
  const [filterKind, setFilterKind] = useState<"all" | KnowledgeAssetKind>("all");
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerKind, setComposerKind] = useState<KnowledgeAssetKind>("instruction");
  const [title, setTitle] = useState("");
  const [scope, setScope] = useState<KnowledgeAssetScope>("always_on");
  const [pillarLabel, setPillarLabel] = useState("");
  const [rawText, setRawText] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [allowUrlCitation, setAllowUrlCitation] = useState(false);
  const [imageBase64, setImageBase64] = useState("");
  const [imageMimeType, setImageMimeType] = useState("");
  const [imageFileName, setImageFileName] = useState("");
  const [allowImagePlacement, setAllowImagePlacement] = useState(true);
  const [imageNotes, setImageNotes] = useState("");
  const [docFileMeta, setDocFileMeta] = useState<{
    name: string;
    chars: number;
    wasTruncated?: boolean;
  } | null>(null);
  const [extractingFile, setExtractingFile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busyAssetId, setBusyAssetId] = useState<string | null>(null);
  const [expandedAssetId, setExpandedAssetId] = useState<string | null>(null);
  const docFileInputRef = useRef<HTMLInputElement | null>(null);
  const imgFileInputRef = useRef<HTMLInputElement | null>(null);

  const loadVault = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await writerAuthorizedFetch(
        `/api/studio/knowledge-vault?siteId=${encodeURIComponent(site.id)}`,
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not load Brand Knowledge Vault.");
        return;
      }
      const list = Array.isArray(data.assets) ? (data.assets as KnowledgeAssetRecord[]) : [];
      setAssets(list);
      onCountChange?.(list.length);
      if (data.plan) setPlan(data.plan as VaultPlanInfo);
      if (data.usage) setUsage(data.usage as VaultUsageInfo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load Brand Knowledge Vault.");
    } finally {
      setLoading(false);
    }
  }, [site.id, onCountChange]);

  useEffect(() => {
    void loadVault();
  }, [loadVault]);

  useEffect(() => {
    return onNetworkRestored(() => {
      void loadVault();
    });
  }, [loadVault]);

  const resetComposer = (nextKind: KnowledgeAssetKind = composerKind) => {
    setComposerKind(nextKind);
    setScope(nextKind === "instruction" ? "always_on" : "topic_scoped");
    setTitle("");
    setPillarLabel("");
    setRawText("");
    setSourceUrl("");
    setAllowUrlCitation(false);
    setImageBase64("");
    setImageMimeType("");
    setImageFileName("");
    setAllowImagePlacement(true);
    setImageNotes("");
    setDocFileMeta(null);
    setError("");
  };

  const handleSelectComposerKind = (kind: KnowledgeAssetKind) => {
    setComposerKind(kind);
    setScope(kind === "instruction" ? "always_on" : "topic_scoped");
    setError("");
  };

  const handleDocumentFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setExtractingFile(true);
    setError("");
    try {
      const extracted = await extractDocumentTextInBrowser(file, plan?.maxFileMb ?? 10);
      setRawText(extracted.text);
      if (!title.trim()) setTitle(extracted.title);
      setDocFileMeta({
        name: extracted.fileName,
        chars: extracted.extractedChars,
        wasTruncated: extracted.wasTruncated,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract document text.");
    } finally {
      setExtractingFile(false);
    }
  };

  const handleImageFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setExtractingFile(true);
    setError("");
    try {
      const payload = await readImageFileAsDataUrl(file, plan?.maxFileMb ?? 5);
      setImageBase64(payload.base64DataUrl);
      setImageMimeType(payload.mimeType);
      setImageFileName(payload.fileName);
      if (!title.trim()) setTitle(payload.title);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    } finally {
      setExtractingFile(false);
    }
  };

  const handleIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (composerKind === "instruction" && rawText.trim().length < 15) {
      setError("Write at least one clear brand rule or editorial instruction.");
      return;
    }
    if (composerKind === "document" && rawText.trim().length < 40) {
      setError("Upload a PDF/DOCX/TXT/MD file or paste at least 40 characters of notes.");
      return;
    }
    if (composerKind === "url" && !sourceUrl.trim()) {
      setError("Enter a public https:// URL to index.");
      return;
    }
    if (composerKind === "video" && !sourceUrl.trim()) {
      setError("Enter a YouTube video URL to index.");
      return;
    }
    if (composerKind === "image" && !imageBase64) {
      setError("Upload a PNG, JPEG, or WebP screenshot, chart, or real photo.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await writerAuthorizedFetch("/api/studio/knowledge-vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: site.id,
          siteUrl: site.url || undefined,
          siteNiche: site.niche || undefined,
          knownPillars: pillars,
          assetKind: composerKind,
          title: title.trim() || undefined,
          scope,
          pillarLabel: pillarLabel || undefined,
          rawText: rawText.trim() || undefined,
          sourceUrl: sourceUrl.trim() || undefined,
          allowUrlCitation: composerKind === "url" || composerKind === "video" ? allowUrlCitation : false,
          imageBase64: composerKind === "image" ? imageBase64 : undefined,
          imageMimeType: composerKind === "image" ? imageMimeType : undefined,
          allowImagePlacement: composerKind === "image" ? allowImagePlacement : false,
          imageNotes: composerKind === "image" ? imageNotes.trim() || undefined : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not index knowledge asset.");
        return;
      }

      const created = data.asset as KnowledgeAssetRecord;
      if (data.deduplicated) {
        setNotice(
          `Already in your Brand Vault — reused existing "${created.title}" ($0 cost & 0 quota used).`,
        );
      } else {
        setAssets((prev) => {
          const next = [created, ...prev];
          onCountChange?.(next.length);
          return next;
        });
        setUsage((prev) =>
          prev
            ? {
                ...prev,
                ingestionsUsed: prev.ingestionsUsed + 1,
                visionUsed: prev.visionUsed + (composerKind === "image" ? 1 : 0),
                totalChunks: prev.totalChunks + (created.chunkCount || 0),
                totalIndexedChars: prev.totalIndexedChars + (created.charCount || 0),
              }
            : prev,
        );
        const notes: string[] = [
          `Indexed "${created.title}" (${created.chunkCount} semantic chunk${created.chunkCount === 1 ? "" : "s"}).`,
        ];
        if (data.wasTruncated) {
          notes.push("Large document capped to highest-signal opening sections for peak RAG precision.");
        }
        if (data.brandRelevance === "low") {
          notes.push("Low topical overlap detected — Selective RAG will keep it out of unrelated articles.");
        }
        setNotice(notes.join(" "));
      }
      resetComposer(composerKind);
      setComposerOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not index knowledge asset.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePatchAsset = async (
    asset: KnowledgeAssetRecord,
    patch: Partial<{
      enabled: boolean;
      scope: KnowledgeAssetScope;
      allowImagePlacement: boolean;
      allowUrlCitation: boolean;
    }>,
  ) => {
    setBusyAssetId(asset.id);
    setError("");
    try {
      const res = await writerAuthorizedFetch("/api/studio/knowledge-vault", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: asset.id,
          siteId: site.id,
          siteUrl: site.url || undefined,
          ...patch,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not update asset.");
        return;
      }
      const updated = data.asset as KnowledgeAssetRecord;
      setAssets((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update asset.");
    } finally {
      setBusyAssetId(null);
    }
  };

  const handleDeleteAsset = async (asset: KnowledgeAssetRecord) => {
    setBusyAssetId(asset.id);
    setError("");
    try {
      const params = new URLSearchParams({
        id: asset.id,
        siteId: site.id,
        ...(site.url ? { siteUrl: site.url } : {}),
      });
      const res = await writerAuthorizedFetch(`/api/studio/knowledge-vault?${params.toString()}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not delete asset.");
        return;
      }
      setAssets((prev) => {
        const next = prev.filter((item) => item.id !== asset.id);
        onCountChange?.(next.length);
        return next;
      });
      setConfirmDeleteId(null);
      setNotice(
        asset.assetKind === "image"
          ? `Deleted "${asset.title}" and cleaned up stored proof image.`
          : `Deleted "${asset.title}" and its indexed chunks.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete asset.");
    } finally {
      setBusyAssetId(null);
    }
  };

  const filteredAssets = useMemo(() => {
    if (filterKind === "all") return assets;
    return assets.filter((a) => a.assetKind === filterKind);
  }, [assets, filterKind]);

  const atAssetLimit = Boolean(
    plan && plan.maxAssetsPerSite >= 0 && assets.length >= plan.maxAssetsPerSite,
  );
  const visionLocked = Boolean(plan && !plan.visionImagesUnlocked);

  return (
    <div className="space-y-4 text-xs" data-testid="brand-knowledge-vault-panel">
      {/* Top Status & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Database size={14} className="shrink-0 text-[#3B5BDB] dark:text-[#7E96FF]" />
            <span className="font-semibold text-slate-900 dark:text-white">
              Brand Knowledge Vault &amp; Voice Rules
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300">
              <Sparkles size={10} />
              {plan?.hybridVectorRagUnlocked === false ? "Keyword RAG" : "Selective Hybrid RAG"}
            </span>
            {plan && (
              <span className="tabular-nums rounded-full border border-slate-200/90 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
                {assets.length}
                {plan.maxAssetsPerSite >= 0 ? ` / ${plan.maxAssetsPerSite}` : ""} assets ({plan.label})
              </span>
            )}
            {usage && usage.ingestionsLimit >= 0 && (
              <span
                title="Monthly Vault uploads reset on the 1st of each month. Exact duplicate re-uploads use 0 quota."
                className="tabular-nums rounded-full border border-slate-200/90 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400"
              >
                {usage.ingestionsUsed}/{usage.ingestionsLimit} monthly uploads
              </span>
            )}
            {usage && usage.totalIndexedChars > 0 && (
              <span className="tabular-nums text-[10px] text-slate-400">
                {Math.max(1, Math.round(usage.totalIndexedChars / 1024))} KB indexed ({usage.totalChunks} chunks)
              </span>
            )}
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Store brand rules, proprietary PDFs/DOCX, case studies, reference URLs, YouTube transcripts, and real proof screenshots.
            Only chunks matching your article&apos;s exact topic are injected — zero prompt bloat, strictly isolated to{" "}
            <span className="font-medium text-slate-700 dark:text-slate-200">{site.name}</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (composerOpen) {
              setComposerOpen(false);
            } else {
              resetComposer("instruction");
              setComposerOpen(true);
            }
          }}
          disabled={!composerOpen && atAssetLimit}
          className={composerOpen ? STUDIO_TOKENS.ghostBtn : STUDIO_TOKENS.primaryBtn}
        >
          {composerOpen ? (
            <>
              <X size={13} />
              <span>Close</span>
            </>
          ) : (
            <>
              <Plus size={13} />
              <span>Add Brand Knowledge</span>
            </>
          )}
        </button>
      </div>

      {atAssetLimit && !composerOpen && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-[11px] text-amber-800 dark:text-amber-200">
          <span>
            You&apos;ve reached your {plan?.label} limit of {plan?.maxAssetsPerSite} Vault assets for this site. Delete an unused item or upgrade for up to 100 assets per site.
          </span>
          <Link
            href="/studio/billing"
            className="font-semibold text-[#3B5BDB] hover:underline dark:text-[#93A8FF]"
          >
            Upgrade Plan →
          </Link>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-[11px] text-rose-700 dark:text-rose-300">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-[11px] text-emerald-700 dark:text-emerald-300">
          <span className="flex items-center gap-1.5">
            <Check size={13} className="shrink-0" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-emerald-700/70 hover:text-emerald-900 dark:text-emerald-300"
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Multi-Format Add Knowledge Composer */}
      {composerOpen && (
        <form
          onSubmit={handleIngest}
          className="space-y-4 rounded-xl border border-[#3B5BDB]/30 bg-white p-4 shadow-xs dark:border-[#5271FF]/35 dark:bg-[#14171D]"
        >
          {/* Format Switcher */}
          <div className="flex flex-wrap gap-1.5">
            {(["instruction", "document", "url", "video", "image"] as KnowledgeAssetKind[]).map((kind) => {
              const meta = KIND_META[kind];
              const Icon = meta.icon;
              const active = composerKind === kind;
              const locked = kind === "image" && visionLocked;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => handleSelectComposerKind(kind)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? "border-[#3B5BDB] bg-[#3B5BDB] text-white dark:border-[#5271FF] dark:bg-[#5271FF]"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.07]"
                  }`}
                >
                  <Icon size={12} />
                  <span>{meta.shortLabel}</span>
                  {locked && <Lock size={10} className="opacity-75" />}
                </button>
              );
            })}
          </div>

          {composerKind === "image" && visionLocked ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-[11px] text-amber-800 dark:text-amber-200">
              <p className="font-semibold">Vision Image Indexing &amp; Auto-Placement is a Pro+ feature.</p>
              <p className="mt-1 leading-relaxed">
                Upgrade to Pro or Agency to upload real product screenshots, client result charts, or proprietary photos. Studio extracts verified visual facts with Gemini Vision and can place your real images directly inside matching article sections.
              </p>
              <Link
                href="/studio/billing"
                className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-[#3B5BDB] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#364FC7] dark:bg-[#5271FF]"
              >
                View Pro &amp; Agency Plans →
              </Link>
            </div>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Asset Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={180}
                    placeholder={
                      composerKind === "instruction"
                        ? "e.g., Global Editorial & Positioning Rules"
                        : composerKind === "document"
                          ? "e.g., Q4 Client Case Study — 42% Organic Lift"
                          : composerKind === "url"
                            ? "e.g., Product Pricing & Methodology Docs"
                            : composerKind === "video"
                              ? "e.g., Founder Walkthrough — How We Audit Sites"
                              : "e.g., GA4 Traffic Growth Chart (Before/After)"
                    }
                    className={STUDIO_TOKENS.input}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Injection Scope
                  </label>
                  <select
                    value={scope}
                    onChange={(e) => setScope(e.target.value as KnowledgeAssetScope)}
                    className={STUDIO_TOKENS.input}
                  >
                    <option value="always_on">
                      Always-On Brand Rule (compact, injected in every draft)
                    </option>
                    <option value="topic_scoped">
                      Topic-Scoped Selective RAG (injected ONLY when topic matches)
                    </option>
                  </select>
                </div>
              </div>

              {pillars.length > 0 && scope === "topic_scoped" && (
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Link to Topical Pillar <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <select
                    value={pillarLabel}
                    onChange={(e) => setPillarLabel(e.target.value)}
                    className={STUDIO_TOKENS.input}
                  >
                    <option value="">Auto-match across all pillars (Recommended)</option>
                    {pillars.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Kind-Specific Input Area */}
              {composerKind === "instruction" && (
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Custom Brand Rules, Voice Guardrails &amp; Non-Negotiables
                    </label>
                    <span className="tabular-nums text-[10px] text-slate-400">
                      {rawText.length} / {plan?.editorialRulesMaxChars ?? 2500} chars
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    value={rawText}
                    onChange={(e) =>
                      setRawText(e.target.value.slice(0, plan?.editorialRulesMaxChars ?? 2500))
                    }
                    placeholder="Example: Always write in crisp, direct practitioner English. Never claim guaranteed #1 rankings. Emphasize our 14-day audit turnaround and fixed pricing. Avoid buzzwords like 'delve', 'unlock', or 'game-changer'."
                    className={STUDIO_TOKENS.input}
                  />
                </div>
              )}

              {composerKind === "document" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-3 dark:border-white/15 dark:bg-white/[0.02]">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {docFileMeta
                          ? `Loaded: ${docFileMeta.name} (${docFileMeta.chars.toLocaleString()} chars extracted${docFileMeta.wasTruncated ? " · truncated for RAG precision" : ""})`
                          : "Upload PDF, DOCX, Markdown (.md), TXT, or CSV"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Parsed locally in your browser (max {plan?.maxFileMb ?? 10} MB) — only clean semantic chunks are stored.
                      </p>
                    </div>
                    <input
                      ref={docFileInputRef}
                      type="file"
                      accept=".pdf,.docx,.md,.markdown,.txt,.csv,.json"
                      className="hidden"
                      tabIndex={-1}
                      onChange={handleDocumentFileChange}
                    />
                    <button
                      type="button"
                      disabled={extractingFile}
                      onClick={() => docFileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-50 dark:border-white/15 dark:bg-[#181C24] dark:text-slate-200"
                    >
                      {extractingFile ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                      <span>{extractingFile ? "Extracting..." : "Choose File"}</span>
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Extracted / Pasted Knowledge Text{" "}
                      <span className="font-normal text-slate-400">(editable before indexing)</span>
                    </label>
                    <textarea
                      rows={5}
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      placeholder="Paste your case study, SOP, product sheet, survey findings, or research notes — or upload a file above..."
                      className={STUDIO_TOKENS.input}
                    />
                  </div>
                </div>
              )}

              {composerKind === "url" && (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Public Webpage / Documentation / Sister-Site URL
                    </label>
                    <input
                      type="url"
                      value={sourceUrl}
                      onChange={(e) => setSourceUrl(e.target.value)}
                      placeholder="https://docs.yourdomain.com/methodology"
                      className={STUDIO_TOKENS.input}
                    />
                  </div>
                  <label className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2 text-[11px] text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={allowUrlCitation}
                      onChange={(e) => setAllowUrlCitation(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-[#3B5BDB]"
                    />
                    <span>
                      <strong>Allow citing this URL in drafted articles</strong> — off by default so facts are absorbed cleanly without inserting external links unless you explicitly approve.
                    </span>
                  </label>
                </div>
              )}

              {composerKind === "video" && (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      YouTube Video URL
                    </label>
                    <input
                      type="url"
                      value={sourceUrl}
                      onChange={(e) => setSourceUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className={STUDIO_TOKENS.input}
                    />
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      We automatically extract timestamped captions and index key takeaways &amp; quotes.
                    </p>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Manual Transcript Fallback{" "}
                      <span className="font-normal text-slate-400">(optional — only if video captions are disabled)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={rawText}
                      onChange={(e) => setRawText(e.target.value)}
                      placeholder="Leave blank to auto-fetch YouTube captions, or paste transcript text here..."
                      className={STUDIO_TOKENS.input}
                    />
                  </div>
                  <label className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2 text-[11px] text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={allowUrlCitation}
                      onChange={(e) => setAllowUrlCitation(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-[#3B5BDB]"
                    />
                    <span>
                      <strong>Allow linking this YouTube video in matching articles</strong> (off by default).
                    </span>
                  </label>
                </div>
              )}

              {composerKind === "image" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3.5 py-3 dark:border-white/15 dark:bg-white/[0.02]">
                    <div className="flex items-center gap-3">
                      {imageBase64 ? (
                        <img
                          src={imageBase64}
                          alt="Uploaded preview"
                          className="h-14 w-20 rounded-lg border border-slate-200 object-cover dark:border-white/15"
                        />
                      ) : (
                        <div className="flex h-14 w-20 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 dark:border-white/10 dark:bg-[#181C24]">
                          <ImageIcon size={18} />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {imageFileName || "Upload Screenshot, Benchmark Chart, or Real Photo"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          PNG, JPEG, or WebP (max 5 MB). Stored in R2 &amp; indexed with AI Vision.
                        </p>
                      </div>
                    </div>
                    <input
                      ref={imgFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      tabIndex={-1}
                      onChange={handleImageFileChange}
                    />
                    <button
                      type="button"
                      disabled={extractingFile}
                      onClick={() => imgFileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-50 dark:border-white/15 dark:bg-[#181C24] dark:text-slate-200"
                    >
                      {extractingFile ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                      <span>{imageBase64 ? "Replace Image" : "Upload Image"}</span>
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Context Notes{" "}
                      <span className="font-normal text-slate-400">(optional — helps Vision label exact numbers &amp; dates)</span>
                    </label>
                    <input
                      type="text"
                      value={imageNotes}
                      onChange={(e) => setImageNotes(e.target.value)}
                      maxLength={600}
                      placeholder="e.g., Search Console clicks for SaaS client after 90-day content sprint"
                      className={STUDIO_TOKENS.input}
                    />
                  </div>

                  <label className="flex items-start gap-2 rounded-lg border border-slate-200/80 bg-slate-50/60 px-3 py-2 text-[11px] text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={allowImagePlacement}
                      onChange={(e) => setAllowImagePlacement(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-[#3B5BDB]"
                    />
                    <span>
                      <strong>Allow automatic in-article image placement</strong> — when a drafted section directly discusses this proof, Writer embeds this real R2 image instead of generating a synthetic placeholder.
                    </span>
                  </label>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-slate-200/80 pt-3 dark:border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className={STUDIO_TOKENS.ghostBtn}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || extractingFile}
                  className={STUDIO_TOKENS.primaryBtn}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Indexing &amp; Embedding...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={13} />
                      <span>Index Into Brand Vault</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Filter Bar */}
      {assets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "instruction", "document", "url", "video", "image"] as const).map((kind) => {
            const count =
              kind === "all"
                ? assets.length
                : assets.filter((a) => a.assetKind === kind).length;
            if (kind !== "all" && count === 0) return null;
            const active = filterKind === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setFilterKind(kind)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.07]"
                }`}
              >
                <span>{kind === "all" ? "All Assets" : KIND_META[kind].shortLabel}</span>
                <span className="tabular-nums opacity-75">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Assets List */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/40 py-8 text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.015] dark:text-slate-400">
          <Loader2 size={15} className="animate-spin" />
          <span>Loading Brand Knowledge Vault...</span>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/40 px-5 py-8 text-center dark:border-white/10 dark:bg-white/[0.015]">
          <BookOpen size={20} className="mx-auto text-slate-400 dark:text-slate-500" />
          <p className="mt-2 font-semibold text-slate-800 dark:text-slate-200">
            No brand knowledge assets indexed yet
          </p>
          <p className="mx-auto mt-1 max-w-md text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Add your editorial rules, client case studies, product PDFs, YouTube transcripts, or real result screenshots. Content Writer, DoIt AI Chat, Keyword Research, and Social Studio will automatically retrieve matching facts.
          </p>
          <button
            type="button"
            onClick={() => {
              resetComposer("instruction");
              setComposerOpen(true);
            }}
            className={`${STUDIO_TOKENS.secondaryBtn} mt-3`}
          >
            <Plus size={12} />
            <span>Add Your First Brand Asset</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredAssets.map((asset) => {
            const meta = KIND_META[asset.assetKind];
            const Icon = meta.icon;
            const busy = busyAssetId === asset.id;
            const expanded = expandedAssetId === asset.id;
            const relevance =
              asset.brandRelevance
                ? { brandRelevance: asset.brandRelevance, relevanceNote: asset.relevanceNote || null }
                : assessAssetBrandRelevance({
                    assetKind: asset.assetKind,
                    title: asset.title,
                    summary: asset.assetSummary,
                    topicTags: asset.topicTags,
                    siteNiche: site.niche,
                    pillars,
                  });
            return (
              <div
                key={asset.id}
                className={`rounded-xl border p-3.5 transition ${
                  asset.enabled
                    ? "border-slate-200/85 bg-white dark:border-white/[0.08] dark:bg-[#181C24]"
                    : "border-slate-200/60 bg-slate-50/50 opacity-65 dark:border-white/[0.05] dark:bg-white/[0.01]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    {asset.assetKind === "image" && asset.publicImageUrl ? (
                      <a
                        href={asset.publicImageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 overflow-hidden rounded-lg border border-slate-200 dark:border-white/15"
                      >
                        <img
                          src={asset.publicImageUrl}
                          alt={asset.imageAltText || asset.title}
                          className="h-12 w-16 object-cover"
                        />
                      </a>
                    ) : (
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${meta.badgeClass}`}
                      >
                        <Icon size={15} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate font-semibold text-slate-900 dark:text-white">
                          {asset.title}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                        >
                          {meta.shortLabel}
                        </span>
                        <span className="rounded-md border border-slate-200/90 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                          {asset.scope === "always_on" ? "Always-On Rule" : "Selective RAG"}
                        </span>
                        <span className="tabular-nums text-[10px] text-slate-400">
                          {asset.chunkCount} chunk{asset.chunkCount === 1 ? "" : "s"}
                        </span>
                        {relevance.brandRelevance === "low" && (
                          <span
                            title={
                              relevance.relevanceNote ||
                              "Low topical overlap with your site niche. Selective RAG keeps this out of unrelated articles."
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300"
                          >
                            <AlertTriangle size={10} />
                            Low Niche Overlap
                          </span>
                        )}
                      </div>

                      {asset.assetSummary && (
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                          {asset.assetSummary}
                        </p>
                      )}

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {asset.pillarLabel && (
                          <span className="inline-flex items-center gap-1 rounded bg-[#3B5BDB]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#3B5BDB] dark:bg-[#5271FF]/15 dark:text-[#93A8FF]">
                            <Layers size={10} />
                            {asset.pillarLabel}
                          </span>
                        )}
                        {asset.topicTags.slice(0, 5).map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-slate-200/80 bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
                          >
                            {tag}
                          </span>
                        ))}
                        {asset.sourceUrl && (
                          <a
                            href={asset.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-[#3B5BDB] hover:underline dark:text-[#7E96FF]"
                          >
                            <ExternalLink size={10} />
                            <span>Source</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {asset.atomicFacts.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setExpandedAssetId(expanded ? null : asset.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                      >
                        <span>{asset.atomicFacts.length} facts</span>
                        {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void handlePatchAsset(asset, {
                          scope: asset.scope === "always_on" ? "topic_scoped" : "always_on",
                        })
                      }
                      title="Toggle between Always-On Brand Rule and Topic-Scoped Selective RAG"
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-600 hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                    >
                      {asset.scope === "always_on" ? "Switch to Selective" : "Pin Always-On"}
                    </button>

                    {asset.assetKind === "image" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void handlePatchAsset(asset, {
                            allowImagePlacement: !asset.allowImagePlacement,
                          })
                        }
                        className={`rounded-lg border px-2 py-1 text-[10px] font-semibold disabled:opacity-50 ${
                          asset.allowImagePlacement
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "border-slate-200 bg-white text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
                        }`}
                      >
                        {asset.allowImagePlacement ? "Auto-Place: ON" : "Auto-Place: OFF"}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handlePatchAsset(asset, { enabled: !asset.enabled })}
                      className={`rounded-lg border px-2 py-1 text-[10px] font-semibold disabled:opacity-50 ${
                        asset.enabled
                          ? "border-[#3B5BDB]/30 bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#5271FF]/35 dark:bg-[#5271FF]/15 dark:text-[#93A8FF]"
                          : "border-slate-200 bg-white text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400"
                      }`}
                    >
                      {asset.enabled ? "Active" : "Paused"}
                    </button>

                    {confirmDeleteId === asset.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDeleteAsset(asset)}
                          title={
                            asset.assetKind === "image"
                              ? "Permanently deletes DB chunks & stored proof image"
                              : "Permanently deletes asset & vector chunks"
                          }
                          className="rounded-lg border border-rose-500 bg-rose-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                          {busy ? "Deleting..." : "Confirm Delete"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-[10px] font-medium text-slate-500 hover:text-slate-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmDeleteId(asset.id)}
                        aria-label={`Delete ${asset.title}`}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition hover:border-rose-400/50 hover:text-rose-600 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:text-rose-400"
                      >
                        {busy ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                      </button>
                    )}
                  </div>
                </div>

                {/* Expandable Extracted Atomic Facts */}
                {expanded && asset.atomicFacts.length > 0 && (
                  <div className="mt-3 rounded-lg border border-slate-200/70 bg-slate-50/70 px-3 py-2.5 dark:border-white/[0.07] dark:bg-white/[0.02]">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Extracted Verifiable Facts ({asset.atomicFacts.length})
                    </p>
                    <ul className="mt-1.5 space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                      {asset.atomicFacts.map((fact, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#3B5BDB] dark:bg-[#7E96FF]" />
                          <span>{fact}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
