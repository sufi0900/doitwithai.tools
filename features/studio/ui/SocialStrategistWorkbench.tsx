"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
  MessageSquareQuote,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import {
  ALL_SOCIAL_STRATEGIST_CARTRIDGES,
  getPlatformCartridge,
  getSubFormatOption,
} from "@/lib/studio/social-agents/cartridges";
import type {
  PlatformMediaGate,
  SocialStrategistPlatformKey,
  StudioProductionSpec,
  VideoProductionSpec,
  VideoStyleMode,
  VisualProductionSpec,
} from "@/lib/studio/media-providers/types";
import { isVideoProductionSpec } from "@/lib/studio/media-providers/types";
import {
  computeContentAuthorityScore,
  computeEditDelta,
  countWords,
  type CaMediaProvenanceKind,
} from "@/lib/content-authority/ca-engine";
import {
  downscaleImageFileForVision,
  extractVideoKeyframesClient,
  type ExtractedVisualFrame,
} from "@/lib/studio/video-keyframe-extractor";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import { SocialBrandIcon } from "../SocialBrandIcon";
import { STUDIO_TOKENS } from "./StudioPrimitives";
import { LinkedInVectorCarouselPreview } from "./LinkedInVectorCarouselPreview";
import { StudioSocialPublishModal } from "./StudioSocialPublishModal";
import type { StudioSiteIntegration } from "./StudioSiteIntegrationsPanel";

export interface StrategistArticleSource {
  id: string;
  title: string;
  keyword?: string;
  metaDescription?: string;
}

type WorkbenchTab = "dna" | "ideas" | "composer";

interface SavedPlatformProfile {
  id: string;
  platform_key: string;
  goal: string;
  setup_mode: string;
  handle_or_url: string | null;
  profile_audit_json: {
    readinessScore?: number;
    optimizedHeadlineOrName?: string;
    optimizedBio?: string;
    bannerOrVisualBrief?: string;
    setupChecklist?: Array<{ item: string; recommendation: string }>;
    reachKillersDiagnosed?: string[];
    visionMeta?: { provider: string; model: string; cached: boolean } | null;
  };
  platform_dna_json: {
    lockedTopicPillars?: string[];
    voiceAndPerspectiveRule?: string;
    topicAltitudeRule?: string;
    formattingAndLinkRule?: string;
    recommendedWeeklyCadence?: string;
    brandHexLock?: string;
    hardVisualConstraints?: string[];
  };
  feed_patterns_json: {
    winningVisualStyles?: string[];
    immediateNextStep?: string;
  };
  last_audited_at: string | null;
}

interface SavedIdeaCard {
  id: string;
  platform_key: string;
  source_kind: string;
  micro_topic: string | null;
  elevated_title: string;
  hook_preview: string;
  sub_format: string;
  video_style_mode: VideoStyleMode | null;
  pillar: string | null;
  target_metric: string | null;
  funnel_url: string | null;
  altitude_rationale: string | null;
  grit_provenance_token: string | null;
  grit_effort_meta: Record<string, unknown> | null;
  status: string;
  draft_payload_json?: {
    postPayload?: Record<string, unknown>;
    productionSpec?: StudioProductionSpec;
    subFormatId?: string;
    mediaGate?: PlatformMediaGate;
    appliedFormatFixes?: string[];
  } | null;
}

function mediaGateBadge(gate: PlatformMediaGate) {
  if (gate === "video_mandatory") {
    return {
      label: "Video Required to Publish",
      cls: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    };
  }
  if (gate === "visual_mandatory") {
    return {
      label: "Visual Required to Publish",
      cls: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    };
  }
  return {
    label: "Text + Optional Visual",
    cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  };
}

export function SocialStrategistWorkbench({
  initialPlatformKey,
  siteId,
  siteUrl,
  brandName,
  primaryHex,
  articles,
  connectedIntegrations,
  onQuotaChanged,
}: {
  initialPlatformKey?: string;
  siteId: string;
  siteUrl: string;
  brandName: string;
  primaryHex: string;
  articles: StrategistArticleSource[];
  connectedIntegrations: StudioSiteIntegration[];
  onQuotaChanged?: () => void;
}) {
  const liveQuota = useStudioQuota();
  const [platformKey, setPlatformKey] = useState<SocialStrategistPlatformKey>(() =>
    getPlatformCartridge(initialPlatformKey).key,
  );
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("dna");

  // Sync if URL channel changes
  useEffect(() => {
    if (initialPlatformKey) {
      setPlatformKey(getPlatformCartridge(initialPlatformKey).key);
    }
  }, [initialPlatformKey]);

  const cartridge = useMemo(() => getPlatformCartridge(platformKey), [platformKey]);

  // ── TAB 1: PLATFORM DNA & PROFILE AUDIT STATE ──────────────────────────────
  const [profileLoading, setProfileLoading] = useState(false);
  const [savedProfile, setSavedProfile] = useState<SavedPlatformProfile | null>(null);
  const [goal, setGoal] = useState<
    "build_authority" | "drive_traffic" | "grow_followers" | "native_monetization"
  >("build_authority");
  const [setupMode, setSetupMode] = useState<"scratch" | "audit_existing">("scratch");
  const [handleOrUrl, setHandleOrUrl] = useState("");
  const [currentBio, setCurrentBio] = useState("");
  const [recentPostsSample, setRecentPostsSample] = useState("");
  const [hardVisualConstraints, setHardVisualConstraints] = useState("");
  const [auditFrames, setAuditFrames] = useState<ExtractedVisualFrame[]>([]);
  const [fromVideoKeyframes, setFromVideoKeyframes] = useState(false);
  const [extractingFrames, setExtractingFrames] = useState(false);
  const [auditingProfile, setAuditingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");

  // ── TAB 2: POST IDEA CARDS & GRIT MINER STATE ──────────────────────────────
  const [ideas, setIdeas] = useState<SavedIdeaCard[]>([]);
  const [ideasLoading, setIdeasLoading] = useState(false);
  const [ideaGenMode, setIdeaGenMode] = useState<
    "scratch" | "elevate_article" | "grit_miner"
  >("scratch");
  const [focusAngle, setFocusAngle] = useState("");
  const [selectedArticleId, setSelectedArticleId] = useState("");
  const [customKeyword, setCustomKeyword] = useState("");
  const [gritShareUrl, setGritShareUrl] = useState("");
  const [gritTranscript, setGritTranscript] = useState("");
  const [generatingIdeas, setGeneratingIdeas] = useState(false);
  const [ideasError, setIdeasError] = useState("");
  const [ideasNotice, setIdeasNotice] = useState("");

  // ── TAB 3: AUTHORITY COMPOSER & VISUAL/VIDEO BLUEPRINT STATE ───────────────
  const [activeIdea, setActiveIdea] = useState<SavedIdeaCard | null>(null);
  const [subFormatId, setSubFormatId] = useState<string>(
    cartridge.subFormats[0]?.id || "standard_post",
  );
  const [videoStyleMode, setVideoStyleMode] = useState<VideoStyleMode>(
    cartridge.subFormats[0]?.defaultVideoStyle || "story_hook_freeze_bridge",
  );
  const [topicTitle, setTopicTitle] = useState("");
  const [hookAngle, setHookAngle] = useState("");
  const [funnelUrl, setFunnelUrl] = useState(siteUrl || "");
  const [interviewAnswers, setInterviewAnswers] = useState<Record<string, string>>({});
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [draftError, setDraftError] = useState("");

  // Generated Dual-Card output
  const [draftTitle, setDraftTitle] = useState("");
  const [initialAiBody, setInitialAiBody] = useState("");
  const [editableBody, setEditableBody] = useState("");
  const [followUpComment, setFollowUpComment] = useState("");
  const [hashtagsOrTags, setHashtagsOrTags] = useState<string[]>([]);
  const [extraMeta, setExtraMeta] = useState<Record<string, unknown>>({});
  const [appliedFixes, setAppliedFixes] = useState<string[]>([]);
  const [productionSpec, setProductionSpec] = useState<StudioProductionSpec | null>(null);
  const [mergedEffortSeed, setMergedEffortSeed] = useState<{
    humanWordCount: number;
    substantiveTurns: number;
    activeResearchMins: number;
    hasSignedProvenanceToken: boolean;
  }>({
    humanWordCount: 0,
    substantiveTurns: 0,
    activeResearchMins: 0,
    hasSignedProvenanceToken: false,
  });

  // Uploaded Visual / PDF / Video Asset + Media Provenance
  const [uploadedVisualUrl, setUploadedVisualUrl] = useState("");
  const [uploadedVisualMime, setUploadedVisualMime] = useState("");
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState("");
  const [mediaProvenance, setMediaProvenance] =
    useState<CaMediaProvenanceKind>("none");
  const [uploadingAsset, setUploadingAsset] = useState(false);
  const [assetError, setAssetError] = useState("");

  // CA Verification Receipt
  const [verifyingCa, setVerifyingCa] = useState(false);
  const [issuedReceipt, setIssuedReceipt] = useState<{
    receiptCode: string;
    receiptUrl: string;
    caScore: number;
    verificationTier: string;
    proofSnippet: string;
    pcaScore: number;
  } | null>(null);
  const [caError, setCaError] = useState("");

  // Publish Modal & Copy feedback
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");

  const copyText = (key: string, text: string) => {
    if (!text) return;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? "" : prev)), 1800);
  };

  // Reset subformat defaults when platform changes
  useEffect(() => {
    const first = cartridge.subFormats[0];
    setSubFormatId(first?.id || "standard_post");
    if (first?.defaultVideoStyle) {
      setVideoStyleMode(first.defaultVideoStyle);
    }
    setActiveIdea(null);
    setProductionSpec(null);
    setEditableBody("");
    setInitialAiBody("");
    setIssuedReceipt(null);
    setUploadedVisualUrl("");
    setUploadedVideoUrl("");
    setMediaProvenance("none");
    setInterviewAnswers({});
  }, [cartridge]);

  // Load saved Platform DNA & Post Ideas for selected platform
  const loadPlatformData = useCallback(async () => {
    setProfileLoading(true);
    setIdeasLoading(true);
    const qs = new URLSearchParams({
      platformKey,
      ...(siteId ? { siteId } : {}),
    });
    try {
      const [profRes, ideasRes] = await Promise.all([
        authorizedWebsiteFetch(`/api/studio/social-agents/profile?${qs.toString()}`),
        authorizedWebsiteFetch(`/api/studio/social-agents/ideas?${qs.toString()}`),
      ]);
      if (profRes.ok) {
        const d = (await profRes.json()) as { profiles?: SavedPlatformProfile[] };
        const found = d.profiles?.[0] || null;
        setSavedProfile(found);
        if (found?.handle_or_url) setHandleOrUrl(found.handle_or_url);
      }
      if (ideasRes.ok) {
        const d = (await ideasRes.json()) as { ideas?: SavedIdeaCard[] };
        setIdeas(d.ideas || []);
      }
    } finally {
      setProfileLoading(false);
      setIdeasLoading(false);
    }
  }, [platformKey, siteId]);

  useEffect(() => {
    void loadPlatformData();
  }, [loadPlatformData]);

  // Active sub-format & media gate
  const activeSubFormat = useMemo(
    () => getSubFormatOption(platformKey, subFormatId),
    [platformKey, subFormatId],
  );
  const effectiveMediaGate = activeSubFormat.mediaGate;
  const gateBadge = mediaGateBadge(effectiveMediaGate);

  // Live unbiased CA preview as user types/edits or attaches proof!
  const liveCaPreview = useMemo(() => {
    if (!editableBody.trim()) return null;
    const interviewWords = Object.values(interviewAnswers).reduce(
      (sum, v) => sum + countWords(v),
      0,
    );
    const interviewTurns = Object.values(interviewAnswers).filter(
      (v) => countWords(v) >= 12,
    ).length;
    const totalHumanWords = Math.max(mergedEffortSeed.humanWordCount, interviewWords);
    const totalTurns = Math.max(mergedEffortSeed.substantiveTurns, interviewTurns);

    const hasVectorSlides =
      productionSpec &&
      !isVideoProductionSpec(productionSpec) &&
      Boolean(productionSpec.vectorCarouselSlides?.length);

    const effectiveMediaProv: CaMediaProvenanceKind =
      mediaProvenance !== "none"
        ? mediaProvenance
        : hasVectorSlides
          ? "brand_vector_carousel"
          : "none";

    return computeContentAuthorityScore({
      platform: platformKey,
      publishedText: editableBody,
      initialAiDraft: initialAiBody || undefined,
      sourceOrigin: mergedEffortSeed.hasSignedProvenanceToken
        ? "hybrid_studio_and_external"
        : "studio_social",
      humanWordCount: totalHumanWords,
      substantiveTurns: totalTurns,
      activeResearchMins: mergedEffortSeed.activeResearchMins,
      hasSignedProvenanceToken: mergedEffortSeed.hasSignedProvenanceToken,
      authorOAuthConnected: connectedIntegrations.some(
        (i) =>
          i.status === "connected" &&
          i.provider === cartridge.directPublishProvider,
      ),
      brandDnaAligned: Boolean(savedProfile || siteUrl),
      mediaProvenance: effectiveMediaProv,
      carouselSlideCount:
        productionSpec && !isVideoProductionSpec(productionSpec)
          ? productionSpec.vectorCarouselSlides?.length
          : undefined,
    });
  }, [
    editableBody,
    initialAiBody,
    interviewAnswers,
    mergedEffortSeed,
    mediaProvenance,
    productionSpec,
    platformKey,
    connectedIntegrations,
    cartridge.directPublishProvider,
    savedProfile,
    siteUrl,
  ]);

  const liveEditDeltaPct = useMemo(
    () => Math.round(computeEditDelta(initialAiBody, editableBody) * 100),
    [initialAiBody, editableBody],
  );

  // Strict Media-Gated Publish unlock check!
  const publishReadyCheck = useMemo(() => {
    if (!cartridge.directPublishProvider) {
      return {
        canDirectPublish: false,
        reason: `${cartridge.displayName} uses Copy / Export publishing (no write API). Use Copy Post & Verify CA above.`,
        isCopyOnly: true,
      };
    }
    if (!editableBody.trim()) {
      return {
        canDirectPublish: false,
        reason: "Generate or write your post first.",
        isCopyOnly: false,
      };
    }
    if (effectiveMediaGate === "video_mandatory" && !uploadedVideoUrl) {
      return {
        canDirectPublish: false,
        reason: `Locked: Copy or download the AI Video Production Blueprint, render your video externally, then upload your .mp4 / .mov / .webm above to unlock 1-Click Publish.`,
        isCopyOnly: false,
      };
    }
    if (
      effectiveMediaGate === "visual_mandatory" &&
      !uploadedVisualUrl &&
      !uploadedVideoUrl
    ) {
      return {
        canDirectPublish: false,
        reason: `Locked: Generate your ${cartridge.visualAndVideoRules.primaryAspectRatio} visual with the prompt card on the right and upload your PNG / JPEG / WebP above to unlock 1-Click Publish.`,
        isCopyOnly: false,
      };
    }
    return { canDirectPublish: true, reason: "", isCopyOnly: false };
  }, [
    cartridge.directPublishProvider,
    cartridge.displayName,
    cartridge.visualAndVideoRules.primaryAspectRatio,
    editableBody,
    effectiveMediaGate,
    uploadedVideoUrl,
    uploadedVisualUrl,
  ]);

  // ── HANDLERS ───────────────────────────────────────────────────────────────

  const handleAuditFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setExtractingFrames(true);
    setProfileError("");
    try {
      const first = files[0]!;
      if (first.type.startsWith("video/")) {
        const frames = await extractVideoKeyframesClient(first, 5);
        setAuditFrames(frames);
        setFromVideoKeyframes(true);
      } else {
        const frames: ExtractedVisualFrame[] = [];
        for (const f of files.slice(0, 4)) {
          frames.push(await downscaleImageFileForVision(f));
        }
        setAuditFrames(frames);
        setFromVideoKeyframes(false);
      }
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : "Could not process selected visual files.",
      );
    } finally {
      setExtractingFrames(false);
      e.target.value = "";
    }
  };

  const handleRunProfileAudit = async () => {
    setAuditingProfile(true);
    setProfileError("");
    try {
      const res = await authorizedWebsiteFetch("/api/studio/social-agents/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platformKey,
          siteId: siteId || null,
          siteUrl: siteUrl || undefined,
          brandName: brandName || undefined,
          primaryHex: primaryHex || "#5271FF",
          goal,
          setupMode,
          handleOrUrl: handleOrUrl.trim() || undefined,
          currentBio: currentBio.trim() || undefined,
          recentPostsSample: recentPostsSample.trim() || undefined,
          hardVisualConstraints: hardVisualConstraints.trim() || undefined,
          fromVideoKeyframes,
          visualFrames:
            auditFrames.length > 0
              ? auditFrames.map((f) => ({ mimeType: f.mimeType, base64: f.base64 }))
              : undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        profile?: SavedPlatformProfile;
      };
      if (!res.ok || !data.ok || !data.profile) {
        setProfileError(data.error || "Failed to generate Platform Brand DNA.");
        return;
      }
      setSavedProfile(data.profile);
      setAuditFrames([]);
      onQuotaChanged?.();
    } catch {
      setProfileError("Network error while auditing Platform Brand DNA.");
    } finally {
      setAuditingProfile(false);
    }
  };

  const handleGenerateIdeas = async () => {
    setGeneratingIdeas(true);
    setIdeasError("");
    setIdeasNotice("");
    const pickedArticle = articles.find((a) => a.id === selectedArticleId);
    try {
      const res = await authorizedWebsiteFetch("/api/studio/social-agents/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platformKey,
          mode: ideaGenMode,
          siteId: siteId || null,
          siteUrl: siteUrl || undefined,
          brandName: brandName || undefined,
          focusAngle: focusAngle.trim() || undefined,
          sourceArticleId: pickedArticle?.id,
          sourceKeyword: customKeyword.trim() || pickedArticle?.keyword || undefined,
          articleTitle: pickedArticle?.title || customKeyword.trim() || undefined,
          articleSummary: pickedArticle?.metaDescription || undefined,
          articleUrl: siteUrl || undefined,
          gritShareUrl: gritShareUrl.trim() || undefined,
          gritTranscript: gritTranscript.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        ideas?: SavedIdeaCard[];
        gritEffortMeta?: { humanWordCount?: number; substantiveTurns?: number } | null;
      };
      if (!res.ok || !data.ok) {
        setIdeasError(data.error || "Could not generate post ideas.");
        return;
      }
      setIdeas((prev) => [...(data.ideas || []), ...prev]);
      if (data.gritEffortMeta) {
        setIdeasNotice(
          `Grit Miner verified ${data.gritEffortMeta.humanWordCount} human words across ${data.gritEffortMeta.substantiveTurns} substantive turns! Signed provenance tokens are attached to every mined card.`,
        );
      } else {
        setIdeasNotice(
          `Generated ${data.ideas?.length || 0} elevated ${cartridge.displayName} Post Idea Cards.`,
        );
      }
      onQuotaChanged?.();
    } catch {
      setIdeasError("Network error while generating post ideas.");
    } finally {
      setGeneratingIdeas(false);
    }
  };

  const handleOpenIdeaInComposer = (idea: SavedIdeaCard) => {
    setActiveIdea(idea);
    setTopicTitle(idea.elevated_title);
    setHookAngle(idea.hook_preview);
    setFunnelUrl(idea.funnel_url || siteUrl || "");
    if (cartridge.subFormats.some((f) => f.id === idea.sub_format)) {
      setSubFormatId(idea.sub_format);
    }
    if (idea.video_style_mode) {
      setVideoStyleMode(idea.video_style_mode);
    }
    if (idea.draft_payload_json?.postPayload) {
      const pp = idea.draft_payload_json.postPayload;
      setDraftTitle(String(pp.title || idea.elevated_title));
      const body = String(pp.mainBody || "");
      setInitialAiBody(body);
      setEditableBody(body);
      setFollowUpComment(String(pp.followUpComment || ""));
      setHashtagsOrTags(Array.isArray(pp.hashtagsOrTags) ? pp.hashtagsOrTags.map(String) : []);
      setExtraMeta(pp);
      setProductionSpec(idea.draft_payload_json.productionSpec || null);
      setAppliedFixes(idea.draft_payload_json.appliedFormatFixes || []);
    } else {
      setProductionSpec(null);
      setEditableBody("");
      setInitialAiBody("");
      setIssuedReceipt(null);
    }
    const meta = (idea.grit_effort_meta || {}) as Record<string, unknown>;
    setMergedEffortSeed({
      humanWordCount: Number(meta.humanWordCount || 0),
      substantiveTurns: Number(meta.substantiveTurns || 0),
      activeResearchMins: Number(meta.estimatedResearchMins || 0),
      hasSignedProvenanceToken: Boolean(idea.grit_provenance_token),
    });
    setActiveTab("composer");
  };

  const handleDismissIdea = async (ideaId: string) => {
    setIdeas((prev) => prev.filter((i) => i.id !== ideaId));
    await authorizedWebsiteFetch("/api/studio/social-agents/ideas", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ideaId, status: "dismissed" }),
    }).catch(() => {});
  };

  const handleGenerateDraft = async () => {
    if (!topicTitle.trim()) {
      setDraftError("Enter a topic or click an Idea Card from Tab 2 first.");
      return;
    }
    setGeneratingDraft(true);
    setDraftError("");
    setIssuedReceipt(null);
    try {
      const res = await authorizedWebsiteFetch("/api/studio/social-agents/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platformKey,
          subFormatId,
          videoStyleMode: activeSubFormat.isVideo ? videoStyleMode : undefined,
          ideaId: activeIdea?.id || null,
          siteId: siteId || null,
          siteUrl: siteUrl || undefined,
          brandName: brandName || undefined,
          primaryHex: primaryHex || "#5271FF",
          topicTitle: topicTitle.trim(),
          hookAngle: hookAngle.trim() || undefined,
          funnelUrl: funnelUrl.trim() || undefined,
          interviewAnswers,
          gritProvenanceToken: activeIdea?.grit_provenance_token || null,
          hardVisualConstraints: hardVisualConstraints.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        postPayload?: Record<string, unknown>;
        productionSpec?: StudioProductionSpec;
        appliedFormatFixes?: string[];
        mergedEffortSeed?: {
          humanWordCount: number;
          substantiveTurns: number;
          activeResearchMins: number;
          hasSignedProvenanceToken: boolean;
        };
      };
      if (!res.ok || !data.ok || !data.postPayload) {
        setDraftError(data.error || "Could not generate platform draft.");
        return;
      }
      const pp = data.postPayload;
      const bodyStr = String(pp.mainBody || "");
      setDraftTitle(String(pp.title || topicTitle));
      setInitialAiBody(bodyStr);
      setEditableBody(bodyStr);
      setFollowUpComment(String(pp.followUpComment || ""));
      setHashtagsOrTags(Array.isArray(pp.hashtagsOrTags) ? pp.hashtagsOrTags.map(String) : []);
      setExtraMeta(pp);
      setProductionSpec(data.productionSpec || null);
      setAppliedFixes(data.appliedFormatFixes || []);
      if (data.mergedEffortSeed) setMergedEffortSeed(data.mergedEffortSeed);
      onQuotaChanged?.();
    } catch {
      setDraftError("Network error while generating social draft.");
    } finally {
      setGeneratingDraft(false);
    }
  };

  const handleUploadVisualOrPdf = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAsset(true);
    setAssetError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", "social-asset");
      if (siteId) form.append("siteId", siteId);
      const res = await authorizedWebsiteFetch("/api/studio/media/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        asset?: { publicUrl?: string; mimeType?: string };
      };
      if (!res.ok || !data.ok || !data.asset?.publicUrl) {
        setAssetError(data.error || "Upload failed. Check file size/type and retry.");
        return;
      }
      setUploadedVisualUrl(data.asset.publicUrl);
      setUploadedVisualMime(data.asset.mimeType || file.type);
      if (mediaProvenance === "none") {
        setMediaProvenance(
          file.type === "application/pdf"
            ? "brand_vector_carousel"
            : "original_screenshot_or_chart",
        );
      }
    } catch {
      setAssetError("Network error during visual upload.");
    } finally {
      setUploadingAsset(false);
      e.target.value = "";
    }
  };

  const handleUploadVideoFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAsset(true);
    setAssetError("");
    try {
      const form = new FormData();
      form.append("file", file);
      if (siteId) form.append("siteId", siteId);
      const res = await authorizedWebsiteFetch("/api/studio/media/upload-video", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        videoUrl?: string;
      };
      if (!res.ok || !data.ok || !data.videoUrl) {
        setAssetError(data.error || "Video upload failed.");
        return;
      }
      setUploadedVideoUrl(data.videoUrl);
      if (mediaProvenance === "none") {
        setMediaProvenance("c2pa_ai_disclosed");
      }
    } catch {
      setAssetError("Network error during video upload.");
    } finally {
      setUploadingAsset(false);
      e.target.value = "";
    }
  };

  const handleDownloadVideoBrief = (spec: VideoProductionSpec) => {
    const blob = new Blob([spec.compiledMarkdownBrief], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${platformKey}-ai-video-blueprint-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleIssueOfficialCaReceipt = async () => {
    if (!editableBody.trim()) return;
    setVerifyingCa(true);
    setCaError("");
    try {
      const interviewWords = Object.values(interviewAnswers).reduce(
        (sum, v) => sum + countWords(v),
        0,
      );
      const interviewTurns = Object.values(interviewAnswers).filter(
        (v) => countWords(v) >= 12,
      ).length;
      const res = await authorizedWebsiteFetch("/api/studio/content-authority/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: platformKey,
          contentFormat: subFormatId,
          title: draftTitle || topicTitle || `${cartridge.displayName} Post`,
          publishedText: editableBody,
          initialAiDraft: initialAiBody || undefined,
          sourceUrl: funnelUrl.trim() || undefined,
          siteId: siteId || null,
          sourceOrigin: mergedEffortSeed.hasSignedProvenanceToken
            ? "hybrid_studio_and_external"
            : "studio_social",
          humanWordCount: Math.max(mergedEffortSeed.humanWordCount, interviewWords),
          substantiveTurns: Math.max(mergedEffortSeed.substantiveTurns, interviewTurns),
          activeResearchMins: mergedEffortSeed.activeResearchMins,
          activeWritingMins: Math.max(2, Math.round(countWords(editableBody) / 45)),
          gritProvenanceToken: activeIdea?.grit_provenance_token || null,
          mediaProvenance:
            mediaProvenance !== "none"
              ? mediaProvenance
              : productionSpec &&
                  !isVideoProductionSpec(productionSpec) &&
                  productionSpec.vectorCarouselSlides?.length
                ? "brand_vector_carousel"
                : "none",
          carouselSlideCount:
            productionSpec && !isVideoProductionSpec(productionSpec)
              ? productionSpec.vectorCarouselSlides?.length
              : undefined,
          issueReceipt: true,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        receipt?: {
          receiptCode: string;
          receiptUrl: string;
          pcaRollup?: { pcaScore: number };
        };
        evaluation?: {
          caScore: number;
          verificationTier: string;
          proofSnippet: string;
        };
      };
      if (!res.ok || !data.ok || !data.receipt || !data.evaluation) {
        setCaError(data.error || "Could not verify Content Authority.");
        return;
      }
      setIssuedReceipt({
        receiptCode: data.receipt.receiptCode,
        receiptUrl: data.receipt.receiptUrl,
        caScore: data.evaluation.caScore,
        verificationTier: data.evaluation.verificationTier,
        proofSnippet: data.evaluation.proofSnippet.replace(
          "https://doitwithai.tools/ca/r/[receipt]",
          data.receipt.receiptUrl,
        ),
        pcaScore: data.receipt.pcaRollup?.pcaScore ?? 62,
      });
    } catch {
      setCaError("Network error while verifying Content Authority.");
    } finally {
      setVerifyingCa(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* ── 14-PLATFORM CARTRIDGE RAIL ──────────────────────────────────── */}
      <div className={`p-3 ${STUDIO_TOKENS.card}`}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              14 Platform Strategist Cartridges (2027 Specs)
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${gateBadge.cls}`}
            >
              {gateBadge.label}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Active: <strong className="text-slate-800 dark:text-slate-200">{cartridge.displayName}</strong> · LinkedIn shares 1 channel slot
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {ALL_SOCIAL_STRATEGIST_CARTRIDGES.map((c) => {
            const active = c.key === platformKey;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => setPlatformKey(c.key)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/50 dark:border-white/[0.08] dark:bg-slate-900/70 dark:text-slate-300"
                }`}
              >
                <SocialBrandIcon
                  channel={c.brandIconKey}
                  size={14}
                  solidColor={active ? "#FFFFFF" : undefined}
                />
                <span>{c.shortLabel}</span>
                {c.tier === "tier1_deep" && (
                  <span
                    className={`rounded px-1 py-0.5 text-[9px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#5271FF]/10 text-[#5271FF] dark:text-[#9aabff]"
                    }`}
                  >
                    PRO SPEC
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 3-TAB WORKBENCH NAV ─────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/[0.08] dark:bg-slate-900/80">
          {(
            [
              { id: "dna", label: "1. Platform DNA & Audit", icon: ShieldCheck },
              { id: "ideas", label: `2. Post Idea Cards (${ideas.length})`, icon: Sparkles },
              { id: "composer", label: "3. Authority Composer & Blueprints", icon: Layers },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-white text-slate-900 shadow-xs dark:bg-[#141E36] dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <Link
          href="/studio/growth?tab=authority"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-white/[0.08] dark:bg-slate-900/80 dark:text-slate-300"
        >
          <ShieldCheck size={14} />
          <span>View My PCA &amp; 2027 Effort Ledger</span>
          <ExternalLink size={12} />
        </Link>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          TAB 1: PLATFORM BRAND DNA & PROFILE AUDIT
         ══════════════════════════════════════════════════════════════════ */}
      {activeTab === "dna" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className={`space-y-4 p-5 lg:col-span-5 ${STUDIO_TOKENS.card}`}>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {cartridge.displayName} Brand DNA &amp; Profile Audit
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {cartridge.algorithm2027Summary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Primary Goal
                </label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as typeof goal)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                >
                  <option value="build_authority">Build Authority</option>
                  <option value="drive_traffic">Drive Website / SaaS Traffic</option>
                  <option value="grow_followers">Grow Followers / Subscribers</option>
                  <option value="native_monetization">Native Monetization / Pipeline</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Starting Mode
                </label>
                <select
                  value={setupMode}
                  onChange={(e) => setSetupMode(e.target.value as typeof setupMode)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                >
                  <option value="scratch">Starting From Scratch</option>
                  <option value="audit_existing">Audit Existing Account</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Handle or Profile URL (optional)
              </label>
              <input
                type="text"
                value={handleOrUrl}
                onChange={(e) => setHandleOrUrl(e.target.value)}
                placeholder={`e.g. @${brandName.toLowerCase().replace(/\s+/g, "")} or profile URL`}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Current Bio / About (optional)
              </label>
              <textarea
                rows={2}
                value={currentBio}
                onChange={(e) => setCurrentBio(e.target.value)}
                placeholder="Paste your current headline/bio if auditing an existing account..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Hard Brand Visual Constraints (optional)
              </label>
              <input
                type="text"
                value={hardVisualConstraints}
                onChange={(e) => setHardVisualConstraints(e.target.value)}
                placeholder="e.g., Male creator portraits only; dark-mode navy canvas; zero stock clichés"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
              />
            </div>

            {/* $0 Browser Keyframe Extractor / Screenshot Dropzone */}
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/50">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Optional: Profile/Feed Screenshots or Screen Recording
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Drop 1–4 screenshots OR a short .mp4/.webm feed scroll (extracts 5 keyframes locally at $0 video cost).
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#5271FF] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {extractingFrames ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Upload size={12} />
                  )}
                  <span>{extractingFrames ? "Extracting..." : "Add Files"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime"
                    multiple
                    onChange={handleAuditFilesSelected}
                    className="hidden"
                  />
                </label>
              </div>
              {auditFrames.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {auditFrames.map((f, idx) => (
                    <div
                      key={idx}
                      className="relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={f.previewUrl}
                        alt={f.label}
                        className="h-14 w-20 object-cover"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAuditFrames([])}
                    className="self-center text-[11px] font-semibold text-rose-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {profileError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{profileError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleRunProfileAudit()}
              disabled={auditingProfile}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#415ce0] disabled:opacity-60"
            >
              {auditingProfile ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <RefreshCw size={14} />
              )}
              <span>
                {savedProfile
                  ? `Re-Audit & Sync ${cartridge.shortLabel} Brand DNA`
                  : `Build & Save ${cartridge.shortLabel} Brand DNA`}
              </span>
            </button>
          </div>

          {/* Saved Profile Audit & Platform DNA Output */}
          <div className={`space-y-4 p-5 lg:col-span-7 ${STUDIO_TOKENS.card}`}>
            {profileLoading ? (
              <div className="flex h-52 items-center justify-center text-xs text-slate-500">
                <Loader2 size={16} className="mr-2 animate-spin" />
                Loading {cartridge.displayName} Brand DNA...
              </div>
            ) : !savedProfile ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-900/50">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    2027 {cartridge.displayName} Algorithm Rules Ready
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {cartridge.algorithm2027Rules.map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-[#5271FF]" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click <strong>Build &amp; Save {cartridge.shortLabel} Brand DNA</strong> on the left once—every future Idea Card and Post Draft for {cartridge.displayName} automatically inherits your locked topic pillars, voice rules, and exact visual hex constraints.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      Readiness {savedProfile.profile_audit_json.readinessScore ?? 80}/100
                    </span>
                    {savedProfile.profile_audit_json.visionMeta && (
                      <span className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#5271FF] dark:text-[#9aabff]">
                        Vision: {savedProfile.profile_audit_json.visionMeta.model}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("ideas")}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#415ce0]"
                  >
                    <span>Next: Generate Idea Cards</span>
                    <ArrowRight size={13} />
                  </button>
                </div>

                {/* Copy-Paste Headline & Bio */}
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-slate-900/50">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Optimized Headline / Name
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            "headline",
                            savedProfile.profile_audit_json.optimizedHeadlineOrName || "",
                          )
                        }
                        className="text-[11px] font-semibold text-[#5271FF] hover:underline"
                      >
                        {copiedKey === "headline" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                      {savedProfile.profile_audit_json.optimizedHeadlineOrName}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-slate-900/50">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Optimized Bio / About
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText("bio", savedProfile.profile_audit_json.optimizedBio || "")
                        }
                        className="text-[11px] font-semibold text-[#5271FF] hover:underline"
                      >
                        {copiedKey === "bio" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {savedProfile.profile_audit_json.optimizedBio}
                    </p>
                  </div>
                </div>

                {/* Locked Topic Pillars */}
                <div className="rounded-xl border border-slate-200/80 p-3.5 dark:border-white/[0.08]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Locked Platform Topic Pillars &amp; Cadence
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(savedProfile.platform_dna_json.lockedTopicPillars || []).map(
                      (p, i) => (
                        <span
                          key={i}
                          className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-1 text-xs font-semibold text-[#5271FF] dark:text-[#9aabff]"
                        >
                          {p}
                        </span>
                      ),
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                    <strong>Cadence:</strong>{" "}
                    {savedProfile.platform_dna_json.recommendedWeeklyCadence}
                  </p>
                </div>

                {/* Setup Checklist & Reach Killers */}
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-200/80 p-3.5 dark:border-white/[0.08]">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Profile Optimization Checklist
                    </p>
                    <ul className="mt-2 space-y-2 text-xs">
                      {(savedProfile.profile_audit_json.setupChecklist || []).map(
                        (row, i) => (
                          <li key={i} className="text-slate-700 dark:text-slate-300">
                            <strong className="text-slate-900 dark:text-white">
                              {row.item}:
                            </strong>{" "}
                            {row.recommendation}
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                      Reach Killers Diagnosed
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {(savedProfile.profile_audit_json.reachKillersDiagnosed || []).map(
                        (rk, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <AlertCircle
                              size={12}
                              className="mt-0.5 shrink-0 text-rose-500"
                            />
                            <span>{rk}</span>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          TAB 2: ELEVATED POST IDEA CARDS & GRIT MINER
         ══════════════════════════════════════════════════════════════════ */}
      {activeTab === "ideas" && (
        <div className="space-y-5">
          <div className={`space-y-4 p-5 ${STUDIO_TOKENS.card}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {cartridge.displayName} Topic Altitude Translator &amp; Grit Miner
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {cartridge.topicAltitudePrinciple}
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/[0.08] dark:bg-slate-900">
                {(
                  [
                    { id: "scratch", label: "Generate From Brand DNA" },
                    { id: "elevate_article", label: "Elevate Studio Article / Keyword" },
                    { id: "grit_miner", label: "Mine AI Chat (Grit Miner)" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setIdeaGenMode(m.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      ideaGenMode === m.id
                        ? "bg-white text-slate-900 shadow-xs dark:bg-[#16213B] dark:text-white"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {ideaGenMode === "scratch" && (
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={focusAngle}
                  onChange={(e) => setFocusAngle(e.target.value)}
                  placeholder="Optional focus angle (e.g., 2027 AI search case studies, founder product lessons)..."
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => void handleGenerateIdeas()}
                  disabled={generatingIdeas}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#415ce0] disabled:opacity-60"
                >
                  {generatingIdeas ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Sparkles size={14} />
                  )}
                  <span>Generate 8 Elevated Idea Cards</span>
                </button>
              </div>
            )}

            {ideaGenMode === "elevate_article" && (
              <div className="grid gap-3 md:grid-cols-3">
                <select
                  value={selectedArticleId}
                  onChange={(e) => setSelectedArticleId(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                >
                  <option value="">Pick a Studio Article (optional)...</option>
                  {articles.map((art) => (
                    <option key={art.id} value={art.id}>
                      {art.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={customKeyword}
                  onChange={(e) => setCustomKeyword(e.target.value)}
                  placeholder="Or type any micro-topic / keyword to elevate..."
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => void handleGenerateIdeas()}
                  disabled={generatingIdeas || (!selectedArticleId && !customKeyword.trim())}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#415ce0] disabled:opacity-60"
                >
                  {generatingIdeas ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Sparkles size={14} />
                  )}
                  <span>Elevate Into {cartridge.shortLabel} Ideas</span>
                </button>
              </div>
            )}

            {ideaGenMode === "grit_miner" && (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>Grit Miner (Mode B1 Verified Effort):</strong> Paste your real multi-turn ChatGPT, Claude, or Gemini research conversation (or official share link). Our $0 pre-analyzer verifies real human depth (rejects lazy 1-turn prompts) and signs an HMAC <code>grit_provenance_token</code> onto every extracted Story Angle card!
                </p>
                <input
                  type="url"
                  value={gritShareUrl}
                  onChange={(e) => setGritShareUrl(e.target.value)}
                  placeholder="Optional: Official read-only share link (https://chatgpt.com/share/... or claude.ai/share/...)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                />
                <textarea
                  rows={5}
                  value={gritTranscript}
                  onChange={(e) => setGritTranscript(e.target.value)}
                  placeholder={"User: I audited 1,129 websites and noticed...\nAssistant: ...\nUser: Wait, let's test why JSON-LD @graph broke on dynamic pages..."}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => void handleGenerateIdeas()}
                  disabled={generatingIdeas || (!gritTranscript.trim() && !gritShareUrl.trim())}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#415ce0] disabled:opacity-60"
                >
                  {generatingIdeas ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <MessageSquareQuote size={14} />
                  )}
                  <span>Mine Verified Story Angles (Grit Miner)</span>
                </button>
              </div>
            )}

            {ideasError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{ideasError}</span>
              </div>
            )}
            {ideasNotice && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                <span>{ideasNotice}</span>
              </div>
            )}
          </div>

          {/* Saved Post Idea Cards Grid */}
          {ideasLoading ? (
            <div className="flex h-36 items-center justify-center text-xs text-slate-500">
              <Loader2 size={15} className="mr-2 animate-spin" />
              Loading saved Idea Cards...
            </div>
          ) : ideas.length === 0 ? (
            <div className={`p-8 text-center ${STUDIO_TOKENS.card}`}>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                No saved {cartridge.displayName} Post Idea Cards yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Use one of the 3 generators above—or click Tab 3 directly to draft a custom topic.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {ideas.map((idea) => (
                <div
                  key={idea.id}
                  className={`flex flex-col justify-between p-4 transition hover:border-[#5271FF]/60 ${STUDIO_TOKENS.card}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2 py-0.5 text-[10px] font-bold text-[#5271FF] dark:text-[#9aabff]">
                          {idea.sub_format.replace(/_/g, " ")}
                        </span>
                        {idea.grit_provenance_token && (
                          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            Grit Provenance ✓
                          </span>
                        )}
                        {idea.status === "drafted" && (
                          <span className="rounded-full border border-slate-300 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                            Draft Saved
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDismissIdea(idea.id)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800"
                        aria-label="Dismiss idea"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>

                    {idea.micro_topic && (
                      <p className="text-[10px] font-semibold text-slate-400">
                        Elevated from: <span className="line-through">{idea.micro_topic}</span>
                      </p>
                    )}

                    <h4 className="text-sm font-bold leading-snug text-slate-900 dark:text-white">
                      {idea.elevated_title}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {idea.hook_preview}
                    </p>
                    {idea.altitude_rationale && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {idea.altitude_rationale}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-white/[0.06]">
                    <span className="truncate text-[10px] font-medium text-slate-500">
                      {idea.pillar || cartridge.displayName}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenIdeaInComposer(idea)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#5271FF] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#415ce0]"
                    >
                      <span>{idea.status === "drafted" ? "Open Draft" : "Create Post"}</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          TAB 3: AUTHORITY COMPOSER + DUAL-CARD VISUAL/VIDEO BLUEPRINT + PUBLISH
         ══════════════════════════════════════════════════════════════════ */}
      {activeTab === "composer" && (
        <div className="space-y-5">
          {/* Pre-Draft Controls + 3-Question Authority Proof Interview */}
          <div className={`space-y-4 p-5 ${STUDIO_TOKENS.card}`}>
            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-5">
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Elevated Topic / Headline
                </label>
                <input
                  type="text"
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder={`Enter topic or pick an Idea Card from Tab 2...`}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="md:col-span-4">
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  Platform Format
                </label>
                <select
                  value={subFormatId}
                  onChange={(e) => {
                    setSubFormatId(e.target.value);
                    const nextFmt = getSubFormatOption(platformKey, e.target.value);
                    if (nextFmt.defaultVideoStyle) {
                      setVideoStyleMode(nextFmt.defaultVideoStyle);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                >
                  {cartridge.subFormats.map((sf) => (
                    <option key={sf.id} value={sf.id}>
                      {sf.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {activeSubFormat.isVideo ? "AI Video Blueprint Style" : "Destination Funnel URL"}
                </label>
                {activeSubFormat.isVideo ? (
                  <select
                    value={videoStyleMode}
                    onChange={(e) => setVideoStyleMode(e.target.value as VideoStyleMode)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                  >
                    <option value="story_hook_freeze_bridge">
                      Mode 1: Story Hook + Freeze Bridge
                    </option>
                    <option value="dark_glass_3d_ui_walkthrough">
                      Mode 2: Dark-Glass 3D UI Walkthrough
                    </option>
                    <option value="silent_pinterest_motion">
                      Mode 3: Silent Sound-Off Micro-Motion
                    </option>
                  </select>
                ) : (
                  <input
                    type="url"
                    value={funnelUrl}
                    onChange={(e) => setFunnelUrl(e.target.value)}
                    placeholder="https://yourdomain.com/..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                  />
                )}
              </div>
            </div>

            {/* 3-Question Pre-Draft Authority Proof Gate */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-900/50">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    60-Second Authority Proof Gate (Earns Real Human S_process &amp; S_evidence)
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Answer with real facts to earn CA 80–96+. Skipping still drafts cleanly, but scores honestly (&lt;=52/100 Quick Draft) under our Zero Self-Dealing Law.
                  </p>
                </div>
                {mergedEffortSeed.hasSignedProvenanceToken && (
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    Grit Miner Attached ({mergedEffortSeed.humanWordCount}w · {mergedEffortSeed.substantiveTurns} turns)
                  </span>
                )}
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {cartridge.authorityInterviewQuestions.map((q) => (
                  <div key={q.id}>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                      {q.label}
                    </label>
                    <textarea
                      rows={2}
                      value={interviewAnswers[q.id] || ""}
                      onChange={(e) =>
                        setInterviewAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder={q.placeholder}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-950/60 dark:text-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            {draftError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <span>{draftError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Uses <strong>1 Social Post credit</strong> from your existing monthly quota ({liveQuota.policy.label}: {liveQuota.snapshot?.usage.social_posts ?? 0}/{liveQuota.policy.limits.socialPosts < 0 ? "∞" : liveQuota.policy.limits.socialPosts}).
              </p>
              <button
                type="button"
                onClick={() => void handleGenerateDraft()}
                disabled={generatingDraft}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#415ce0] disabled:opacity-60"
              >
                {generatingDraft ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Sparkles size={14} />
                )}
                <span>
                  {activeSubFormat.isVideo
                    ? "Generate Caption + AI Video Blueprint"
                    : "Generate Post + Visual Blueprint"}
                </span>
              </button>
            </div>
          </div>

          {/* DUAL-CARD WORKSPACE: CARD A (POST / CAPTION) + CARD B (VISUAL OR VIDEO BLUEPRINT & ASSET UPLOAD) */}
          {(editableBody || productionSpec) && (
            <div className="grid gap-5 lg:grid-cols-12">
              {/* CARD A: PLATFORM-NATIVE POST / CAPTION & METADATA */}
              <div className={`space-y-4 p-5 lg:col-span-6 ${STUDIO_TOKENS.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SocialBrandIcon channel={cartridge.brandIconKey} size={16} />
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Card A · {cartridge.displayName} Post / Caption
                    </h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300">
                      {editableBody.length} chars · {liveEditDeltaPct}% voice edit
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText("mainBody", editableBody)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {copiedKey === "mainBody" ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedKey === "mainBody" ? "Copied" : "Copy Text"}</span>
                    </button>
                  </div>
                </div>

                {appliedFixes.length > 0 && (
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-300">
                    <strong>Format Guards Applied:</strong> {appliedFixes.join(" · ")}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                    Title / Headline
                  </label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                    Editable Post / Caption Body (Edit in your own voice to boost CA Edit Delta!)
                  </label>
                  <textarea
                    rows={12}
                    value={editableBody}
                    onChange={(e) => setEditableBody(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs leading-relaxed text-slate-900 dark:border-white/[0.1] dark:bg-slate-950/70 dark:text-slate-100"
                  />
                </div>

                {followUpComment && (
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-slate-900/50">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        {activeSubFormat.isVideo
                          ? "Pinned Comment (Post Within 60s)"
                          : "First-Comment Link / Follow-Up (Protects Reach)"}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText("comment", followUpComment)}
                        className="text-[11px] font-semibold text-[#5271FF] hover:underline"
                      >
                        {copiedKey === "comment" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {followUpComment}
                    </p>
                  </div>
                )}

                {Boolean(extraMeta.founderRepostPrompt) && (
                  <div className="rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/[0.06] p-3">
                    <p className="text-[11px] font-bold text-[#5271FF] dark:text-[#9aabff]">
                      Founder Personal Repost Prompt (Post 15–60m After Company Page)
                    </p>
                    <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">
                      {String(extraMeta.founderRepostPrompt)}
                    </p>
                  </div>
                )}

                {Boolean(extraMeta.seoTitle || extraMeta.seoDescription) && (
                  <div className="rounded-xl border border-slate-200/80 p-3 text-xs dark:border-white/[0.08]">
                    <p className="font-bold text-slate-800 dark:text-white">
                      Medium / Search SEO Metadata
                    </p>
                    {Boolean(extraMeta.seoTitle) && (
                      <p className="mt-1 text-slate-600 dark:text-slate-300">
                        <strong>SEO Title:</strong> {String(extraMeta.seoTitle)}
                      </p>
                    )}
                    {Boolean(extraMeta.seoDescription) && (
                      <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                        <strong>SEO Description:</strong> {String(extraMeta.seoDescription)}
                      </p>
                    )}
                  </div>
                )}

                {Array.isArray(extraMeta.boardOrPublicationTargets) &&
                  extraMeta.boardOrPublicationTargets.length > 0 && (
                    <div>
                      <p className="mb-1 text-[11px] font-semibold text-slate-500">
                        {platformKey === "medium"
                          ? "Target Publications (Tier-1 & Tier-2)"
                          : "Target Boards / Communities"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {extraMeta.boardOrPublicationTargets.map((b, i) => (
                          <span
                            key={i}
                            className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                          >
                            {String(b)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {hashtagsOrTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {hashtagsOrTags.map((tag, i) => (
                      <span
                        key={i}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* CARD B: COMPANION VISUAL OR FULL AI VIDEO PRODUCTION BLUEPRINT + ASSET UPLOAD */}
              <div className={`space-y-4 p-5 lg:col-span-6 ${STUDIO_TOKENS.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {productionSpec && isVideoProductionSpec(productionSpec) ? (
                      <Film size={16} className="text-[#5271FF]" />
                    ) : (
                      <ImageIcon size={16} className="text-[#5271FF]" />
                    )}
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Card B ·{" "}
                      {productionSpec && isVideoProductionSpec(productionSpec)
                        ? "Full AI Video Production Blueprint"
                        : "Visual / Carousel Production Blueprint"}
                    </h4>
                  </div>
                  <span className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2 py-0.5 text-[10px] font-semibold text-[#5271FF] dark:text-[#9aabff]">
                    Future Native Studio Engine Ready (JSON v2027.1)
                  </span>
                </div>

                {/* VISUAL PRODUCTION CARD */}
                {productionSpec && !isVideoProductionSpec(productionSpec) && (
                  <div className="space-y-4">
                    {productionSpec.vectorCarouselSlides &&
                      productionSpec.vectorCarouselSlides.length > 0 && (
                        <LinkedInVectorCarouselPreview
                          slides={productionSpec.vectorCarouselSlides}
                          brandHex={productionSpec.brandDnaLock.primaryHex}
                          brandName={brandName || "Your Brand"}
                          domainLabel={
                            productionSpec.brandDnaLock.domainWatermark || "yourbrand.com"
                          }
                          caBadgeText={
                            issuedReceipt ? `CA ${issuedReceipt.caScore}/100` : null
                          }
                        />
                      )}

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-slate-900/50">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                          Copy-Ready External AI Image Prompt ({productionSpec.aspectRatio} ·{" "}
                          {productionSpec.dimensionsPx.width}×{productionSpec.dimensionsPx.height})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              "imgPrompt",
                              `${productionSpec.externalAiImagePrompt}\n\nNEGATIVE CONSTRAINTS:\n${productionSpec.negativePrompt}`,
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#415ce0]"
                        >
                          {copiedKey === "imgPrompt" ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedKey === "imgPrompt" ? "Copied!" : "Copy AI Prompt"}</span>
                        </button>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Archetype: <strong>{productionSpec.archetype}</strong> — paste into Nano Banana / Gemini Image, GPT Image, Midjourney, Ideogram, or Flux.
                      </p>
                      <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                        {productionSpec.externalAiImagePrompt}
                      </pre>
                    </div>

                    {/* Upload Generated Visual / Carousel PDF Dropzone */}
                    <div className="rounded-xl border border-dashed border-[#5271FF]/40 bg-[#5271FF]/[0.04] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            Upload Your Generated Visual or Carousel PDF
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            PNG, JPEG, WebP (up to 5 MB) or Carousel PDF (up to 10 MB) — attaches directly to 1-Click Publish &amp; CA Media Proof!
                          </p>
                        </div>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900">
                          {uploadingAsset ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Upload size={13} />
                          )}
                          <span>{uploadingAsset ? "Uploading..." : "Upload Visual / PDF"}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,application/pdf"
                            onChange={handleUploadVisualOrPdf}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {uploadedVisualUrl && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5">
                          <div className="flex items-center gap-2.5">
                            {uploadedVisualMime !== "application/pdf" ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={uploadedVisualUrl}
                                alt="Uploaded social visual"
                                className="h-12 w-12 rounded-lg object-cover"
                              />
                            ) : (
                              <span className="rounded-lg bg-emerald-500/20 px-2.5 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
                                PDF
                              </span>
                            )}
                            <div>
                              <p className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
                                Visual Asset Attached &amp; Ready!
                              </p>
                              <select
                                value={mediaProvenance}
                                onChange={(e) =>
                                  setMediaProvenance(
                                    e.target.value as CaMediaProvenanceKind,
                                  )
                                }
                                className="mt-1 rounded-md border border-emerald-500/30 bg-white px-2 py-0.5 text-[11px] text-slate-800 dark:bg-slate-900 dark:text-slate-200"
                              >
                                <option value="original_screenshot_or_chart">
                                  Original Screenshot / Benchmark Chart (Full S_media)
                                </option>
                                <option value="brand_vector_carousel">
                                  Brand Vector Carousel PDF (Strong S_media)
                                </option>
                                <option value="c2pa_ai_disclosed">
                                  External AI-Generated Visual (Disclosed · Editorial Credit)
                                </option>
                              </select>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setUploadedVisualUrl("");
                              setMediaProvenance("none");
                            }}
                            className="text-[11px] font-semibold text-rose-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* VIDEO PRODUCTION BLUEPRINT CARD */}
                {productionSpec && isVideoProductionSpec(productionSpec) && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/[0.08] dark:bg-slate-900/50">
                      <div className="text-xs">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {productionSpec.aspectRatio} ({productionSpec.resolution}) ·{" "}
                          {productionSpec.targetDurationSec}s · {productionSpec.scenes.length} Scenes
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Paste this Master Document into Veo, Sora, Kling, Runway, HeyGen, InVideo AI, or CapCut.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            copyText("videoMd", productionSpec.compiledMarkdownBrief)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {copiedKey === "videoMd" ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedKey === "videoMd" ? "Copied!" : "Copy Full Brief"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadVideoBrief(productionSpec)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#415ce0]"
                        >
                          <Download size={12} />
                          <span>Download .md Brief</span>
                        </button>
                      </div>
                    </div>

                    {/* Scene-by-Scene Storyboard Preview */}
                    <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                      {productionSpec.scenes.map((sc) => (
                        <div
                          key={sc.sceneId}
                          className="rounded-xl border border-slate-200/80 bg-white p-3 text-xs dark:border-white/[0.08] dark:bg-slate-950/50"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {sc.sceneId} · {sc.chapterLabel}
                            </span>
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {sc.startSec}s–{sc.endSec}s ({sc.sceneType})
                            </span>
                          </div>
                          {sc.voiceoverLine && (
                            <p className="mt-1 text-[11px] italic text-slate-700 dark:text-slate-300">
                              VO: &ldquo;{sc.voiceoverLine}&rdquo;
                            </p>
                          )}
                          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                            <strong>Visual Prompt:</strong> {sc.visualPrompt}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            <strong>Camera:</strong> {sc.shotAndCameraPath} · <strong>SFX:</strong>{" "}
                            {sc.sfxCue}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Upload Final Rendered Video Dropzone (Unlocks 1-Click Publish!) */}
                    <div className="rounded-xl border border-dashed border-rose-500/40 bg-rose-500/[0.04] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            Upload Finished Video (.mp4 / .mov / .webm) to Unlock Publish
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {liveQuota.policy.features.directSocialVideoPublishUnlocked ||
                            !liveQuota.enforcementEnabled
                              ? `Upload up to ${liveQuota.policy.limits.directSocialMaxVideoMb || 25} MB to publish video + caption directly.`
                              : "Blueprint copy/download is included free. Direct MP4 upload & 1-click video publish unlocks on Pro ($19/mo)."}
                          </p>
                        </div>
                        <label
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            liveQuota.policy.features.directSocialVideoPublishUnlocked ||
                            !liveQuota.enforcementEnabled
                              ? "cursor-pointer bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                              : "cursor-not-allowed border border-slate-300 text-slate-400 dark:border-slate-700"
                          }`}
                        >
                          {uploadingAsset ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Video size={13} />
                          )}
                          <span>{uploadingAsset ? "Uploading MP4..." : "Upload Final Video"}</span>
                          <input
                            type="file"
                            accept="video/mp4,video/quicktime,video/webm"
                            disabled={
                              !liveQuota.policy.features.directSocialVideoPublishUnlocked &&
                              liveQuota.enforcementEnabled
                            }
                            onChange={handleUploadVideoFile}
                            className="hidden"
                          />
                        </label>
                      </div>
                      {uploadedVideoUrl && (
                        <div className="mt-2.5 flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                          <span className="font-bold">
                            ✓ Video uploaded to R2 — 1-Click Direct Publish is now UNLOCKED!
                          </span>
                          <button
                            type="button"
                            onClick={() => setUploadedVideoUrl("")}
                            className="text-[11px] font-semibold text-rose-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {assetError && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {assetError}
                  </p>
                )}

                {/* 5-Point Pre-Publish Quality Gate */}
                {productionSpec && (
                  <div className="rounded-xl border border-slate-200/80 p-3 dark:border-white/[0.08]">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      5-Point Pre-Publish Quality Gate
                    </p>
                    <ul className="mt-1.5 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                      {productionSpec.qualityGateChecklist.map((chk, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <ClipboardCheck
                            size={12}
                            className="mt-0.5 shrink-0 text-[#5271FF]"
                          />
                          <span>{chk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* BOTTOM BAR: LIVE UNBIASED CA (0-100) VERIFICATION + STRICT MEDIA-GATED PUBLISH */}
              <div className={`lg:col-span-12 p-5 ${STUDIO_TOKENS.card}`}>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  {/* Neutral CA Preview & Receipt Issuance */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        Live Neutral Content Authority (CA):
                      </span>
                      {liveCaPreview && (
                        <>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                              liveCaPreview.caScore >= 80
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : liveCaPreview.caScore >= 60
                                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                  : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            CA {liveCaPreview.caScore}/100 · {liveCaPreview.verificationTier}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            (Evidence {liveCaPreview.breakdown.evidence}/{liveCaPreview.breakdown.evidenceMax} · Media {liveCaPreview.breakdown.media}/{liveCaPreview.breakdown.mediaMax} · Process {liveCaPreview.breakdown.process}/{liveCaPreview.breakdown.processMax})
                          </span>
                        </>
                      )}
                    </div>
                    {liveCaPreview && liveCaPreview.improvementTips.length > 0 && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        <strong>Tip to reach CA 80+:</strong> {liveCaPreview.improvementTips[0]}
                      </p>
                    )}
                    {issuedReceipt && (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={14} />
                        <strong>
                          Official Receipt Issued: CA {issuedReceipt.caScore}/100 (Updated PCA: {issuedReceipt.pcaScore}/100)
                        </strong>
                        <Link
                          href={`/ca/r/${issuedReceipt.receiptCode}`}
                          target="_blank"
                          className="underline"
                        >
                          Open /ca/r/{issuedReceipt.receiptCode}
                        </Link>
                        <button
                          type="button"
                          onClick={() => copyText("snippet", issuedReceipt.proofSnippet)}
                          className="rounded border border-emerald-500/30 px-2 py-0.5 text-[11px] font-semibold"
                        >
                          {copiedKey === "snippet" ? "Copied Snippet!" : "Copy Proof Comment"}
                        </button>
                      </div>
                    )}
                    {caError && <p className="text-xs text-rose-600">{caError}</p>}
                  </div>

                  {/* Action Buttons: Issue Official CA Receipt + Media-Gated Publish */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => void handleIssueOfficialCaReceipt()}
                      disabled={verifyingCa || !editableBody.trim()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:border-[#5271FF] hover:text-[#5271FF] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      {verifyingCa ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <ShieldCheck size={14} />
                      )}
                      <span>Verify &amp; Issue CA Receipt</span>
                    </button>

                    {cartridge.directPublishProvider ? (
                      <button
                        type="button"
                        disabled={!publishReadyCheck.canDirectPublish}
                        onClick={() => setPublishModalOpen(true)}
                        title={publishReadyCheck.reason || "Publish directly from Studio"}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold transition ${
                          publishReadyCheck.canDirectPublish
                            ? "bg-emerald-600 text-white shadow-sm hover:bg-emerald-500"
                            : "cursor-not-allowed border border-slate-300 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500"
                        }`}
                      >
                        {publishReadyCheck.canDirectPublish ? (
                          <Send size={14} />
                        ) : (
                          <Lock size={14} />
                        )}
                        <span>
                          {uploadedVideoUrl
                            ? "Publish Video + Caption"
                            : uploadedVisualUrl
                              ? "Publish Post + Visual"
                              : effectiveMediaGate === "text_optional_visual"
                                ? "Publish Text Post"
                                : "Publish Locked (Upload Asset)"}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => copyText("finalCopy", editableBody)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#415ce0]"
                      >
                        <Copy size={14} />
                        <span>Copy for {cartridge.displayName}</span>
                      </button>
                    )}
                  </div>
                </div>

                {!publishReadyCheck.canDirectPublish &&
                  !publishReadyCheck.isCopyOnly &&
                  publishReadyCheck.reason && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
                      <Lock size={14} className="mt-0.5 shrink-0" />
                      <span>{publishReadyCheck.reason}</span>
                    </div>
                  )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Direct Publish Modal pre-populated with Uploaded R2 Image or Video! */}
      {cartridge.directPublishProvider && (
        <StudioSocialPublishModal
          open={publishModalOpen}
          onClose={() => setPublishModalOpen(false)}
          siteId={siteId}
          defaultChannel={cartridge.channelSlot}
          initialCaption={editableBody}
          initialTitle={draftTitle}
          defaultLinkUrl={funnelUrl}
          initialImageUrl={
            uploadedVisualMime !== "application/pdf" ? uploadedVisualUrl : undefined
          }
          initialVideoUrl={uploadedVideoUrl || undefined}
          hasInfographic={false}
          renderInfographicImage={async () => null}
          connectedIntegrations={connectedIntegrations}
          onPublished={() => {
            setPublishModalOpen(false);
            if (activeIdea) {
              void authorizedWebsiteFetch("/api/studio/social-agents/ideas", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ideaId: activeIdea.id, status: "published" }),
              });
            }
          }}
        />
      )}
    </div>
  );
}
