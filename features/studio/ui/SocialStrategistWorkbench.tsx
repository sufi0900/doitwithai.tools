"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
import {
  CaVerifyShimmer,
  SocialAuditShimmer,
  SocialDraftShimmer,
  SocialIdeasShimmer,
} from "./SocialStudioShimmers";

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

/**
 * Resilient JSON fetch helper with 1 automatic retry on transient 502/503/504
 * and safe non-JSON body parsing (never throws SyntaxError as a vague "Network error").
 */
async function postJsonSafe<T extends { ok?: boolean; error?: string }>(
  url: string,
  payload: Record<string, unknown>,
): Promise<{ res: Response | null; data: T; errorMessage: string }> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await authorizedWebsiteFetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const parsed = (await res.json().catch(() => null)) as T | null;
      if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt === 0) {
        await new Promise((r) => setTimeout(r, 900));
        continue;
      }
      if (!res.ok || !parsed?.ok) {
        const msg =
          parsed?.error ||
          (res.status === 429
            ? "Too many requests in a short window. Wait a few seconds and retry."
            : res.status === 503 || res.status === 504
              ? "The AI gateway took longer than expected to reply. Please click retry."
              : `Request failed (HTTP ${res.status}). Please retry.`);
        return { res, data: (parsed || {}) as T, errorMessage: msg };
      }
      return { res, data: parsed, errorMessage: "" };
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 700));
        continue;
      }
      return {
        res: null,
        data: {} as T,
        errorMessage: "Connection interrupted before the server finished. Please check your connection and retry.",
      };
    }
  }
  return {
    res: null,
    data: {} as T,
    errorMessage: "Temporary service interruption. Please retry in a moment.",
  };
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

const FIELD_CLS =
  "w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 transition focus:border-[#3B5BDB] focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]/20 dark:border-white/[0.1] dark:bg-[#12161F] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#4F6BFF] dark:focus:ring-[#4F6BFF]/25";

const LABEL_CLS =
  "mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300";

export function SocialStrategistWorkbench({
  initialPlatformKey,
  siteId,
  siteUrl,
  brandName,
  primaryHex,
  siteNiche = "",
  sitePillars = [],
  articles,
  connectedIntegrations,
  classicCount = 0,
  onSwitchToClassic,
  onSelectChannel,
  onQuotaChanged,
}: {
  initialPlatformKey?: string;
  siteId: string;
  siteUrl: string;
  brandName: string;
  primaryHex: string;
  siteNiche?: string;
  sitePillars?: string[];
  articles: StrategistArticleSource[];
  connectedIntegrations: StudioSiteIntegration[];
  classicCount?: number;
  onSwitchToClassic?: () => void;
  onSelectChannel?: (channelSlot: string) => void;
  onQuotaChanged?: () => void;
}) {
  const liveQuota = useStudioQuota();
  const [platformKey, setPlatformKey] = useState<SocialStrategistPlatformKey>(() =>
    getPlatformCartridge(initialPlatformKey).key,
  );
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("dna");

  // Sync smoothly whenever user clicks a social platform in the Left Sidebar
  useEffect(() => {
    if (!initialPlatformKey) return;
    const mapped = getPlatformCartridge(initialPlatformKey).key;
    setPlatformKey((prev) => {
      if (
        (prev === "linkedin_personal" || prev === "linkedin_company") &&
        initialPlatformKey.toLowerCase() === "linkedin"
      ) {
        return prev;
      }
      return mapped;
    });
  }, [initialPlatformKey]);

  const cartridge = useMemo(() => getPlatformCartridge(platformKey), [platformKey]);
  const isLinkedInChannel =
    platformKey === "linkedin_personal" || platformKey === "linkedin_company";
  const prevChannelSlotRef = useRef<string>(cartridge.channelSlot);
  const prevSiteKeyRef = useRef<string>(`${siteId}|${siteUrl}`);
  const loadSeqRef = useRef<number>(0);

  // ── TAB 1: PLATFORM DNA & PROFILE AUDIT STATE ──────────────────────────────
  const [profileLoading, setProfileLoading] = useState(false);
  const [savedProfile, setSavedProfile] = useState<SavedPlatformProfile | null>(null);
  const [goal, setGoal] = useState<
    "build_authority" | "drive_traffic" | "grow_followers" | "native_monetization"
  >("build_authority");
  const [setupMode, setSetupMode] = useState<"scratch" | "audit_existing">("scratch");
  const [handleOrUrl, setHandleOrUrl] = useState("");
  const [currentBio, setCurrentBio] = useState("");
  const [hardVisualConstraints, setHardVisualConstraints] = useState("");
  const [auditFrames, setAuditFrames] = useState<ExtractedVisualFrame[]>([]);
  const [fromVideoKeyframes, setFromVideoKeyframes] = useState(false);
  const [extractingFrames, setExtractingFrames] = useState(false);
  const [auditingProfile, setAuditingProfile] = useState(false);
  const [profileUsedFallback, setProfileUsedFallback] = useState(false);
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
  const [proofGateExpanded, setProofGateExpanded] = useState(true);
  const [qualityGateOpen, setQualityGateOpen] = useState(false);
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [draftUsedFallback, setDraftUsedFallback] = useState(false);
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

  // Complete state wipe helper so switching social channels or websites NEVER leaks content across tabs
  const resetTransientChannelState = useCallback(
    (resetTabToDefault: boolean) => {
      const first = cartridge.subFormats[0];
      setSubFormatId(first?.id || "standard_post");
      if (first?.defaultVideoStyle) {
        setVideoStyleMode(first.defaultVideoStyle);
      }
      if (resetTabToDefault) {
        setActiveTab("dna");
      }
      // Tab 1: Platform DNA & Audit inputs
      setHandleOrUrl("");
      setCurrentBio("");
      setHardVisualConstraints("");
      setAuditFrames([]);
      setFromVideoKeyframes(false);
      setProfileUsedFallback(false);
      setProfileError("");
      // Tab 2: Post Idea Cards inputs
      setFocusAngle("");
      setSelectedArticleId("");
      setCustomKeyword("");
      setGritShareUrl("");
      setGritTranscript("");
      setIdeasError("");
      setIdeasNotice("");
      // Tab 3: Authority Composer & Blueprint state
      setActiveIdea(null);
      setTopicTitle("");
      setHookAngle("");
      setFunnelUrl(siteUrl || "");
      setInterviewAnswers({});
      setProofGateExpanded(true);
      setQualityGateOpen(false);
      setDraftTitle("");
      setInitialAiBody("");
      setEditableBody("");
      setFollowUpComment("");
      setHashtagsOrTags([]);
      setExtraMeta({});
      setAppliedFixes([]);
      setProductionSpec(null);
      setMergedEffortSeed({
        humanWordCount: 0,
        substantiveTurns: 0,
        activeResearchMins: 0,
        hasSignedProvenanceToken: false,
      });
      setUploadedVisualUrl("");
      setUploadedVisualMime("");
      setUploadedVideoUrl("");
      setMediaProvenance("none");
      setAssetError("");
      setIssuedReceipt(null);
      setCaError("");
      setDraftUsedFallback(false);
      setDraftError("");
      setPublishModalOpen(false);
    },
    [cartridge, siteUrl],
  );

  // Reset per-platform composer & tab state cleanly when switching channels
  useEffect(() => {
    const channelSwitched = prevChannelSlotRef.current !== cartridge.channelSlot;
    prevChannelSlotRef.current = cartridge.channelSlot;
    resetTransientChannelState(channelSwitched);
  }, [cartridge, resetTransientChannelState]);

  // STRICT MULTI-SITE ISOLATION RESET: Immediately clear all local state when switching websites!
  useEffect(() => {
    const nextSiteKey = `${siteId}|${siteUrl}`;
    if (prevSiteKeyRef.current === nextSiteKey) return;
    prevSiteKeyRef.current = nextSiteKey;
    setSavedProfile(null);
    setIdeas([]);
    resetTransientChannelState(true);
  }, [siteId, siteUrl, resetTransientChannelState]);

  // Determine strictly site-scoped connection state for the active social channel
  const connectedChannelIntegration = useMemo(() => {
    if (!cartridge.directPublishProvider) return null;
    const target = cartridge.directPublishProvider.toLowerCase();
    return (
      connectedIntegrations.find(
        (i) =>
          String(i.status || "").toLowerCase() === "connected" &&
          String(i.provider || "").toLowerCase() === target,
      ) || null
    );
  }, [cartridge.directPublishProvider, connectedIntegrations]);

  // Load saved Platform DNA & Post Ideas for selected platform (race-guarded via loadSeqRef)
  const loadPlatformData = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    setProfileLoading(true);
    setIdeasLoading(true);
    setSavedProfile(null);
    setIdeas([]);
    setProfileUsedFallback(false);
    const qs = new URLSearchParams({
      platformKey,
      ...(siteId ? { siteId } : {}),
    });
    try {
      const [profRes, ideasRes] = await Promise.all([
        authorizedWebsiteFetch(`/api/studio/social-agents/profile?${qs.toString()}`),
        authorizedWebsiteFetch(`/api/studio/social-agents/ideas?${qs.toString()}`),
      ]);
      if (seq !== loadSeqRef.current) return;
      if (profRes.ok) {
        const d = (await profRes.json().catch(() => ({}))) as {
          profiles?: SavedPlatformProfile[];
        };
        if (seq !== loadSeqRef.current) return;
        const found = d.profiles?.[0] || null;
        setSavedProfile(found);
        setHandleOrUrl(found?.handle_or_url || "");
      }
      if (ideasRes.ok) {
        const d = (await ideasRes.json().catch(() => ({}))) as {
          ideas?: SavedIdeaCard[];
        };
        if (seq !== loadSeqRef.current) return;
        setIdeas(d.ideas || []);
      }
    } finally {
      if (seq === loadSeqRef.current) {
        setProfileLoading(false);
        setIdeasLoading(false);
      }
    }
  }, [platformKey, siteId]);

  useEffect(() => {
    void loadPlatformData();
  }, [loadPlatformData]);

  const activeSubFormat = useMemo(
    () => getSubFormatOption(platformKey, subFormatId),
    [platformKey, subFormatId],
  );
  const effectiveMediaGate = activeSubFormat.mediaGate;
  const gateBadge = mediaGateBadge(effectiveMediaGate);

  const interviewAnswerCount = useMemo(
    () => Object.values(interviewAnswers).filter((v) => v.trim().length > 0).length,
    [interviewAnswers],
  );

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

  // Strict Media-Gated Publish unlock check
  const publishReadyCheck = useMemo(() => {
    if (!cartridge.directPublishProvider) {
      return {
        canDirectPublish: false,
        reason: `${cartridge.displayName} publishes via copy & paste. Copy your post above and verify your Content Authority receipt.`,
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
        reason: `Upload your rendered .mp4 / .mov / .webm video in the right panel to unlock 1-Click Publish for ${cartridge.displayName}.`,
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
        reason: `Upload your ${cartridge.visualAndVideoRules.primaryAspectRatio} visual in the right panel to unlock 1-Click Publish for ${cartridge.displayName}.`,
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
    if (auditingProfile) return;
    setAuditingProfile(true);
    setProfileError("");
    setProfileUsedFallback(false);
    try {
      const { data, errorMessage } = await postJsonSafe<{
        ok?: boolean;
        error?: string;
        usedFallback?: boolean;
        profile?: SavedPlatformProfile;
      }>("/api/studio/social-agents/profile", {
        platformKey,
        siteId: siteId || null,
        siteUrl: siteUrl || undefined,
        brandName: brandName || undefined,
        primaryHex: primaryHex || "#5271FF",
        goal,
        setupMode,
        handleOrUrl: handleOrUrl.trim() || undefined,
        currentBio: currentBio.trim() || undefined,
        hardVisualConstraints: hardVisualConstraints.trim() || undefined,
        fromVideoKeyframes,
        visualFrames:
          auditFrames.length > 0
            ? auditFrames.map((f) => ({ mimeType: f.mimeType, base64: f.base64 }))
            : undefined,
      });
      if (errorMessage || !data.profile) {
        setProfileError(errorMessage || "Failed to generate Platform Brand DNA.");
        return;
      }
      setSavedProfile(data.profile);
      setProfileUsedFallback(Boolean(data.usedFallback));
      setAuditFrames([]);
      onQuotaChanged?.();
    } finally {
      setAuditingProfile(false);
    }
  };

  const handleGenerateIdeas = async () => {
    if (generatingIdeas) return;
    setGeneratingIdeas(true);
    setIdeasError("");
    setIdeasNotice("");
    const pickedArticle = articles.find((a) => a.id === selectedArticleId);
    try {
      const { data, errorMessage } = await postJsonSafe<{
        ok?: boolean;
        error?: string;
        ideas?: SavedIdeaCard[];
        gritEffortMeta?: { humanWordCount?: number; substantiveTurns?: number } | null;
      }>("/api/studio/social-agents/ideas", {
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
      });
      if (errorMessage) {
        setIdeasError(errorMessage);
        return;
      }
      setIdeas((prev) => [...(data.ideas || []), ...prev]);
      if (data.gritEffortMeta) {
        setIdeasNotice(
          `Verified ${data.gritEffortMeta.humanWordCount} human words across ${data.gritEffortMeta.substantiveTurns} turns — provenance proof attached to every extracted idea.`,
        );
      } else {
        setIdeasNotice(
          `Generated ${data.ideas?.length || 0} tailored ${cartridge.displayName} post ideas.`,
        );
      }
      onQuotaChanged?.();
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
      setProofGateExpanded(false);
    } else {
      setProductionSpec(null);
      setEditableBody("");
      setInitialAiBody("");
      setIssuedReceipt(null);
      setProofGateExpanded(true);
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
    if (generatingDraft) return;
    if (!topicTitle.trim()) {
      setDraftError("Enter a topic or pick an Idea Card from Step 2 first.");
      return;
    }
    setGeneratingDraft(true);
    setDraftError("");
    setIssuedReceipt(null);
    try {
      const { data, errorMessage } = await postJsonSafe<{
        ok?: boolean;
        error?: string;
        usedFallback?: boolean;
        postPayload?: Record<string, unknown>;
        productionSpec?: StudioProductionSpec;
        appliedFormatFixes?: string[];
        mergedEffortSeed?: {
          humanWordCount: number;
          substantiveTurns: number;
          activeResearchMins: number;
          hasSignedProvenanceToken: boolean;
        };
      }>("/api/studio/social-agents/draft", {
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
      });
      if (errorMessage || !data.postPayload) {
        setDraftError(errorMessage || "Could not generate platform draft.");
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
      setDraftUsedFallback(Boolean(data.usedFallback));
      setAppliedFixes(data.appliedFormatFixes || []);
      if (data.mergedEffortSeed) setMergedEffortSeed(data.mergedEffortSeed);
      setProofGateExpanded(false);
      onQuotaChanged?.();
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
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        asset?: { publicUrl?: string; mimeType?: string };
      };
      if (!res.ok || !data.ok || !data.asset?.publicUrl) {
        setAssetError(data.error || `Upload failed (HTTP ${res.status}). Check file size and type.`);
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
      setAssetError("Connection error during visual upload. Please retry.");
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
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        videoUrl?: string;
      };
      if (!res.ok || !data.ok || !data.videoUrl) {
        setAssetError(data.error || `Video upload failed (HTTP ${res.status}).`);
        return;
      }
      setUploadedVideoUrl(data.videoUrl);
      if (mediaProvenance === "none") {
        setMediaProvenance("c2pa_ai_disclosed");
      }
    } catch {
      setAssetError("Connection error during video upload. Please retry.");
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
    if (!editableBody.trim() || verifyingCa) return;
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
      const { data, errorMessage } = await postJsonSafe<{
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
      }>("/api/studio/content-authority/verify", {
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
      });
      if (errorMessage || !data.receipt || !data.evaluation) {
        setCaError(errorMessage || "Could not verify Content Authority.");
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
    } finally {
      setVerifyingCa(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── CLEAN SINGLE CHANNEL HEADER (NO DUPLICATE TOP PLATFORM RAIL!) ── */}
      <div
        key={`header-${cartridge.channelSlot}`}
        className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 animate-studioPanelIn motion-reduce:animate-none dark:border-white/[0.08]"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <SocialBrandIcon channel={cartridge.brandIconKey} size={42} withBadge />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {cartridge.displayName} Studio
                </h1>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${gateBadge.cls}`}
                >
                  {gateBadge.label}
                </span>
                {cartridge.directPublishProvider ? (
                  connectedChannelIntegration ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Connected
                      {connectedChannelIntegration.account_label
                        ? ` · ${connectedChannelIntegration.account_label}`
                        : ""}
                    </span>
                  ) : (
                    <Link
                      href="/studio/integrations"
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 shadow-xs transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/[0.1] dark:bg-[#181C26] dark:text-slate-300"
                    >
                      <span>Standalone Copy Mode</span>
                      <span className="text-[#3B5BDB] dark:text-[#9aabff]">· Connect {cartridge.shortLabel} →</span>
                    </Link>
                  )
                ) : (
                  <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 shadow-xs dark:border-white/[0.1] dark:bg-[#181C26] dark:text-slate-300">
                    Native Copy &amp; Export
                  </span>
                )}
              </div>
              <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                Set your {cartridge.shortLabel} Brand DNA once, generate elevated post ideas, and ship proof-backed posts with tailored visual or video blueprints.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mobile-only compact channel switcher (desktop uses the Left Sidebar!) */}
            <select
              aria-label="Switch social channel"
              value={platformKey}
              onChange={(e) => {
                const nextKey = e.target.value as SocialStrategistPlatformKey;
                setPlatformKey(nextKey);
                const nextCart = getPlatformCartridge(nextKey);
                onSelectChannel?.(nextCart.channelSlot);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 lg:hidden dark:border-white/[0.1] dark:bg-slate-900 dark:text-slate-200"
            >
              {ALL_SOCIAL_STRATEGIST_CARTRIDGES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.displayName}
                </option>
              ))}
            </select>

            {/* LinkedIn-only inline Personal vs Company toggle */}
            {isLinkedInChannel && (
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/[0.08] dark:bg-slate-900/90">
                <button
                  type="button"
                  onClick={() => setPlatformKey("linkedin_personal")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    platformKey === "linkedin_personal"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-[#16213B] dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Personal Profile
                </button>
                <button
                  type="button"
                  onClick={() => setPlatformKey("linkedin_company")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    platformKey === "linkedin_company"
                      ? "bg-white text-slate-900 shadow-xs dark:bg-[#16213B] dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Company Page
                </button>
              </div>
            )}

            {onSwitchToClassic && classicCount > 0 && (
              <button
                type="button"
                onClick={onSwitchToClassic}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-white/[0.08] dark:bg-slate-900/80 dark:text-slate-300"
              >
                <span>Classic Archive ({classicCount})</span>
              </button>
            )}

            <Link
              href="/studio/growth?tab=authority"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-white/[0.08] dark:bg-slate-900/80 dark:text-slate-300"
            >
              <ShieldCheck size={14} className="text-[#5271FF]" />
              <span>My Effort &amp; PCA Ledger</span>
              <ExternalLink size={11} />
            </Link>
          </div>
        </div>

        {/* Clean 3-Step Workflow Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/[0.08] dark:bg-slate-900/80">
            {(
              [
                {
                  id: "dna",
                  label: "1. Platform DNA & Audit",
                  badge: savedProfile ? "Saved" : undefined,
                  icon: ShieldCheck,
                },
                {
                  id: "ideas",
                  label: "2. Post Idea Cards",
                  badge: ideas.length > 0 ? String(ideas.length) : undefined,
                  icon: Sparkles,
                },
                {
                  id: "composer",
                  label: "3. Authority Composer",
                  icon: Layers,
                },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-[13px] ${
                    active
                      ? "bg-white text-slate-900 shadow-xs dark:bg-[#16213B] dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  <Icon size={14} />
                  <span>{t.label}</span>
                  {"badge" in t && t.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        active
                          ? "bg-[#3B5BDB]/15 text-[#3B5BDB] dark:bg-[#4F6BFF]/20 dark:text-[#9aabff]"
                          : "bg-slate-200/80 text-slate-600 dark:bg-white/[0.08] dark:text-slate-400"
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-slate-500 dark:text-slate-400">
            Monthly Posts Used:{" "}
            <strong className="text-slate-800 dark:text-slate-200">
              {liveQuota.snapshot?.usage.social_posts ?? 0} /{" "}
              {liveQuota.policy.limits.socialPosts < 0
                ? "∞"
                : liveQuota.policy.limits.socialPosts}
            </strong>{" "}
            ({liveQuota.policy.label})
          </span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          TAB 1: PLATFORM BRAND DNA & PROFILE AUDIT
         ══════════════════════════════════════════════════════════════════ */}
      {activeTab === "dna" && (
        <div
          key={`tab-dna-${platformKey}`}
          className="grid gap-6 animate-studioPanelIn motion-reduce:animate-none lg:grid-cols-12"
        >
          <div className={`space-y-5 p-6 lg:col-span-5 ${STUDIO_TOKENS.card}`}>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                {cartridge.displayName} Brand DNA Setup
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {cartridge.algorithm2027Summary}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Primary Goal</label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as typeof goal)}
                  className={FIELD_CLS}
                >
                  <option value="build_authority">Build Authority</option>
                  <option value="drive_traffic">Drive Website / SaaS Traffic</option>
                  <option value="grow_followers">Grow Followers / Subscribers</option>
                  <option value="native_monetization">Native Monetization / Pipeline</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Starting Mode</label>
                <select
                  value={setupMode}
                  onChange={(e) => setSetupMode(e.target.value as typeof setupMode)}
                  className={FIELD_CLS}
                >
                  <option value="scratch">Starting From Scratch</option>
                  <option value="audit_existing">Audit Existing Account</option>
                </select>
              </div>
            </div>

            <div>
              <label className={LABEL_CLS}>Handle or Profile URL (optional)</label>
              <input
                type="text"
                value={handleOrUrl}
                onChange={(e) => setHandleOrUrl(e.target.value)}
                placeholder={`e.g. @${brandName.toLowerCase().replace(/\s+/g, "")} or profile link`}
                className={FIELD_CLS}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Current Bio / About (optional)</label>
              <textarea
                rows={3}
                value={currentBio}
                onChange={(e) => setCurrentBio(e.target.value)}
                placeholder="Paste your current headline or bio if auditing an existing account..."
                className={FIELD_CLS}
              />
            </div>

            <div>
              <label className={LABEL_CLS}>Visual Style Rules &amp; Exclusions (optional)</label>
              <input
                type="text"
                value={hardVisualConstraints}
                onChange={(e) => setHardVisualConstraints(e.target.value)}
                placeholder="e.g., Dark navy canvas, realistic studio portraits only, zero stock clichés"
                className={FIELD_CLS}
              />
            </div>

            {/* $0 Browser Keyframe Extractor / Screenshot Dropzone */}
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900/50">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="max-w-xs">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Optional Visual Feed Audit (Screenshots or Screen Recording)
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Drop 1–4 profile screenshots or a short .mp4/.webm recording. Keyframes extract locally in your browser.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {extractingFrames ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Upload size={13} />
                  )}
                  <span>{extractingFrames ? "Extracting..." : "Upload Files"}</span>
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
                <div className="mt-3 flex flex-wrap gap-2">
                  {auditFrames.map((f, idx) => (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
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
                    className="self-center text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {profileError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-300">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{profileError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleRunProfileAudit()}
              disabled={auditingProfile}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#415ce0] disabled:opacity-60"
            >
              {auditingProfile ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <RefreshCw size={15} />
              )}
              <span>
                {auditingProfile
                  ? `Auditing ${cartridge.shortLabel} Strategy (5–10s)...`
                  : savedProfile
                    ? `Re-Audit & Sync ${cartridge.shortLabel} Brand DNA`
                    : `Build & Save ${cartridge.shortLabel} Brand DNA`}
              </span>
            </button>
          </div>

          {/* Saved Profile Audit & Platform DNA Output */}
          <div className={`space-y-5 p-6 lg:col-span-7 ${STUDIO_TOKENS.card}`}>
            {auditingProfile || profileLoading ? (
              <SocialAuditShimmer
                brandName={brandName}
                platformName={cartridge.displayName}
                mode={auditingProfile ? "audit" : "load"}
              />
            ) : !savedProfile ? (
              <div className="space-y-5">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    2027 {cartridge.displayName} Playbook Built In
                  </h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Every post idea and draft automatically enforces these live platform rules:
                  </p>
                </div>
                <ul className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {cartridge.algorithm2027Rules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#5271FF]" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm text-slate-600 dark:border-white/[0.08] dark:bg-slate-900/50 dark:text-slate-300">
                  Save your {cartridge.shortLabel} Brand DNA on the left once—or jump straight to{" "}
                  <button
                    type="button"
                    onClick={() => setActiveTab("ideas")}
                    className="font-semibold text-[#5271FF] hover:underline"
                  >
                    Step 2: Post Idea Cards
                  </button>{" "}
                  to start generating immediately.
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {profileUsedFallback && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
                    <span>
                      Quick baseline generated from <strong>{brandName}</strong>&apos;s Site Brain while the AI timed out. Re-run for a deeper custom audit.
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleRunProfileAudit()}
                      className="rounded-lg border border-amber-500/40 bg-white/80 px-2.5 py-1 font-semibold text-amber-900 hover:bg-white dark:bg-slate-900/70 dark:text-amber-100"
                    >
                      Re-run AI Audit
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      Profile Readiness {savedProfile.profile_audit_json.readinessScore ?? 80}/100
                    </span>
                    {savedProfile.profile_audit_json.visionMeta && (
                      <span className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-xs font-semibold text-[#5271FF] dark:text-[#9aabff]">
                        Visual Feed Audited
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("ideas")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#415ce0]"
                  >
                    <span>Next: Post Idea Cards</span>
                    <ArrowRight size={14} />
                  </button>
                </div>

                {/* Copy-Paste Headline & Bio */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-900/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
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
                        className="text-xs font-semibold text-[#5271FF] hover:underline"
                      >
                        {copiedKey === "headline" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <p className="mt-2 text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                      {savedProfile.profile_audit_json.optimizedHeadlineOrName}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-900/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        Optimized Bio / About
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText("bio", savedProfile.profile_audit_json.optimizedBio || "")
                        }
                        className="text-xs font-semibold text-[#5271FF] hover:underline"
                      >
                        {copiedKey === "bio" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {savedProfile.profile_audit_json.optimizedBio}
                    </p>
                  </div>
                </div>

                {/* Locked Topic Pillars */}
                <div className="rounded-2xl border border-slate-200/80 p-4 dark:border-white/[0.08]">
                  <p className="text-xs font-semibold text-slate-500">
                    Locked Topic Pillars &amp; Weekly Cadence
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {(savedProfile.platform_dna_json.lockedTopicPillars || []).map(
                      (p, i) => (
                        <span
                          key={i}
                          className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-xs font-semibold text-[#5271FF] dark:text-[#9aabff]"
                        >
                          {p}
                        </span>
                      ),
                    )}
                  </div>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">Recommended Cadence:</strong>{" "}
                    {savedProfile.platform_dna_json.recommendedWeeklyCadence}
                  </p>
                </div>

                {/* Setup Checklist & Reach Killers */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/80 p-4 dark:border-white/[0.08]">
                    <p className="text-xs font-semibold text-slate-500">
                      Profile Optimization Checklist
                    </p>
                    <ul className="mt-2.5 space-y-2.5 text-sm leading-relaxed">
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
                  <div className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.04] p-4">
                    <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                      Reach Killers Diagnosed
                    </p>
                    <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {(savedProfile.profile_audit_json.reachKillersDiagnosed || []).map(
                        (rk, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <AlertCircle
                              size={14}
                              className="mt-1 shrink-0 text-rose-500"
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
        <div
          key={`tab-ideas-${platformKey}`}
          className="space-y-6 animate-studioPanelIn motion-reduce:animate-none"
        >
          <div className={`space-y-5 p-6 ${STUDIO_TOKENS.card}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                  {cartridge.displayName} Post Idea Generator
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {cartridge.topicAltitudePrinciple}
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/[0.08] dark:bg-slate-900">
                {(
                  [
                    { id: "scratch", label: "From Brand DNA" },
                    { id: "elevate_article", label: "From Studio Article" },
                    { id: "grit_miner", label: "Mine AI Chat (Grit Miner)" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setIdeaGenMode(m.id)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      ideaGenMode === m.id
                        ? "bg-white text-slate-900 shadow-xs dark:bg-[#16213B] dark:text-white"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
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
                  placeholder={`Optional focus topic for ${brandName}${sitePillars.length > 0 ? ` (e.g., ${sitePillars.slice(0, 2).join(", ")}, common mistakes)` : siteNiche ? ` (e.g., ${siteNiche} checklists, real client mistakes)` : " (e.g., common mistakes, step-by-step guides, real case lessons)"}...`}
                  className={`${FIELD_CLS} flex-1`}
                />
                <button
                  type="button"
                  onClick={() => void handleGenerateIdeas()}
                  disabled={generatingIdeas}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#415ce0] disabled:opacity-60"
                >
                  {generatingIdeas ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Sparkles size={15} />
                  )}
                  <span>{generatingIdeas ? "Generating..." : "Generate 8 Idea Cards"}</span>
                </button>
              </div>
            )}

            {ideaGenMode === "elevate_article" && (
              <div className="grid gap-3 md:grid-cols-3">
                <select
                  value={selectedArticleId}
                  onChange={(e) => setSelectedArticleId(e.target.value)}
                  className={FIELD_CLS}
                >
                  <option value="">Choose a Studio Article (optional)...</option>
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
                  placeholder="Or type any keyword / blog topic to elevate..."
                  className={FIELD_CLS}
                />
                <button
                  type="button"
                  onClick={() => void handleGenerateIdeas()}
                  disabled={generatingIdeas || (!selectedArticleId && !customKeyword.trim())}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#415ce0] disabled:opacity-60"
                >
                  {generatingIdeas ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Sparkles size={15} />
                  )}
                  <span>Elevate Into {cartridge.shortLabel} Ideas</span>
                </button>
              </div>
            )}

            {ideaGenMode === "grit_miner" && (
              <div className="space-y-3.5">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Turn real multi-turn ChatGPT, Claude, or Gemini research conversations into verified authority angles. Lazy 1-turn prompts are filtered automatically; genuine sessions carry verified proof straight into your composer.
                </p>
                <input
                  type="url"
                  value={gritShareUrl}
                  onChange={(e) => setGritShareUrl(e.target.value)}
                  placeholder="Optional: Official share link (https://chatgpt.com/share/... or claude.ai/share/...)"
                  className={FIELD_CLS}
                />
                <textarea
                  rows={5}
                  value={gritTranscript}
                  onChange={(e) => setGritTranscript(e.target.value)}
                  placeholder={`User: Paste your real multi-turn ChatGPT, Claude, or Gemini research notes for ${brandName} here...\nAssistant: ...\nUser: Let's dig into the exact steps, trade-offs, and client pitfalls we observed...`}
                  className={`${FIELD_CLS} font-mono text-xs leading-relaxed`}
                />
                <button
                  type="button"
                  onClick={() => void handleGenerateIdeas()}
                  disabled={generatingIdeas || (!gritTranscript.trim() && !gritShareUrl.trim())}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#415ce0] disabled:opacity-60"
                >
                  {generatingIdeas ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <MessageSquareQuote size={15} />
                  )}
                  <span>Mine Verified Story Angles</span>
                </button>
              </div>
            )}

            {ideasError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-300">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{ideasError}</span>
              </div>
            )}
            {ideasNotice && (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                <span>{ideasNotice}</span>
              </div>
            )}
          </div>

          {/* Saved Post Idea Cards Grid */}
          {generatingIdeas || ideasLoading ? (
            <SocialIdeasShimmer
              brandName={brandName}
              platformName={cartridge.displayName}
              count={4}
            />
          ) : ideas.length === 0 ? (
            <div className={`p-10 text-center ${STUDIO_TOKENS.card}`}>
              <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
                No {cartridge.displayName} Post Idea Cards yet
              </p>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                Generate tailored ideas above—or open{" "}
                <button
                  type="button"
                  onClick={() => setActiveTab("composer")}
                  className="font-semibold text-[#5271FF] hover:underline"
                >
                  Step 3: Authority Composer
                </button>{" "}
                to draft a custom topic directly.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {ideas.map((idea) => (
                <div
                  key={idea.id}
                  className={`flex flex-col justify-between p-5 transition hover:border-[#5271FF]/60 ${STUDIO_TOKENS.card}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-[#3B5BDB]/30 bg-[#3B5BDB]/10 px-2.5 py-0.5 text-xs font-semibold capitalize text-[#3B5BDB] dark:border-[#4F6BFF]/30 dark:bg-[#4F6BFF]/15 dark:text-[#9aabff]">
                          {idea.sub_format.replace(/_/g, " ")}
                        </span>
                        {idea.grit_provenance_token && (
                          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            Verified Chat Proof
                          </span>
                        )}
                        {idea.status === "drafted" && (
                          <span className="rounded-full border border-slate-300 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:border-white/15 dark:text-slate-300">
                            Draft Saved
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDismissIdea(idea.id)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800"
                        aria-label="Dismiss idea"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {idea.micro_topic && (
                      <p className="text-xs text-slate-400">
                        Elevated from:{" "}
                        <span className="line-through">{idea.micro_topic}</span>
                      </p>
                    )}

                    <h3 className="text-base font-bold leading-snug text-slate-900 dark:text-white">
                      {idea.elevated_title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {idea.hook_preview}
                    </p>
                    {idea.altitude_rationale && (
                      <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {idea.altitude_rationale}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200/70 pt-4 dark:border-white/[0.06]">
                    <span className="truncate text-xs font-medium text-slate-500">
                      {idea.pillar || cartridge.displayName}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenIdeaInComposer(idea)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#415ce0]"
                    >
                      <span>{idea.status === "drafted" ? "Open Draft" : "Create Post"}</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          TAB 3: SPACIOUS AUTHORITY COMPOSER + VISUAL/VIDEO BLUEPRINT + PUBLISH
         ══════════════════════════════════════════════════════════════════ */}
      {activeTab === "composer" && (
        <div
          key={`tab-composer-${platformKey}`}
          className="space-y-6 animate-studioPanelIn motion-reduce:animate-none"
        >
          {/* Step A: Clean Post Setup & Collapsible 60-Second Authority Proof Gate */}
          <div className={`space-y-5 p-6 ${STUDIO_TOKENS.card}`}>
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <label className={LABEL_CLS}>Post Topic / Working Angle</label>
                <textarea
                  rows={2}
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder="Enter your topic or click any Post Idea Card from Step 2..."
                  className={`${FIELD_CLS} min-h-[68px] resize-y leading-snug`}
                />
              </div>
              <div className="lg:col-span-3">
                <label className={LABEL_CLS}>Format</label>
                <select
                  value={subFormatId}
                  onChange={(e) => {
                    setSubFormatId(e.target.value);
                    const nextFmt = getSubFormatOption(platformKey, e.target.value);
                    if (nextFmt.defaultVideoStyle) {
                      setVideoStyleMode(nextFmt.defaultVideoStyle);
                    }
                  }}
                  className={FIELD_CLS}
                >
                  {cartridge.subFormats.map((sf) => (
                    <option key={sf.id} value={sf.id}>
                      {sf.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="lg:col-span-3">
                <label className={LABEL_CLS}>
                  {activeSubFormat.isVideo ? "Video Style Mode" : "Destination URL (optional)"}
                </label>
                {activeSubFormat.isVideo ? (
                  <select
                    value={videoStyleMode}
                    onChange={(e) => setVideoStyleMode(e.target.value as VideoStyleMode)}
                    className={FIELD_CLS}
                  >
                    <option value="story_hook_freeze_bridge">
                      Story Hook + Freeze Bridge
                    </option>
                    <option value="dark_glass_3d_ui_walkthrough">
                      Dark-Glass 3D UI Walkthrough
                    </option>
                    <option value="silent_pinterest_motion">
                      Silent Sound-Off Motion
                    </option>
                  </select>
                ) : (
                  <input
                    type="url"
                    value={funnelUrl}
                    onChange={(e) => setFunnelUrl(e.target.value)}
                    placeholder="https://yourdomain.com/..."
                    className={FIELD_CLS}
                  />
                )}
              </div>
            </div>

            {/* Spacious Collapsible 60-Second Authority Proof Gate */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 dark:border-white/[0.08] dark:bg-slate-900/50">
              <button
                type="button"
                onClick={() => setProofGateExpanded((v) => !v)}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      60-Second Authority Proof Gate
                    </span>
                    <span className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#5271FF] dark:text-[#9aabff]">
                      {interviewAnswerCount}/3 answered
                    </span>
                    {mergedEffortSeed.hasSignedProvenanceToken && (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Chat Proof Attached ({mergedEffortSeed.humanWordCount}w · {mergedEffortSeed.substantiveTurns} turns)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Add real numbers, lived trade-offs, or screenshots to earn Verified Authority (80+). Optional—skipping still drafts cleanly as a Quick Draft.
                  </p>
                </div>
                <span className="shrink-0 text-slate-400">
                  {proofGateExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </span>
              </button>

              {proofGateExpanded && (
                <div className="space-y-4 border-t border-slate-200/70 px-5 py-5 dark:border-white/[0.06]">
                  {cartridge.authorityInterviewQuestions.map((q, idx) => (
                    <div key={q.id} className="space-y-1.5">
                      <label className="flex items-start gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#5271FF]/15 text-[11px] font-bold text-[#5271FF] dark:text-[#9aabff]">
                          {idx + 1}
                        </span>
                        <span>{q.label}</span>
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
                        placeholder={
                          siteUrl && /url/i.test(q.id)
                            ? `e.g., ${siteUrl.replace(/\/+$/, "")}/your-page — plus key verified facts on that page`
                            : q.placeholder
                        }
                        className={FIELD_CLS}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {draftError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-700 dark:text-rose-300">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{draftError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Uses <strong>1 Social Post credit</strong> from your {liveQuota.policy.label} monthly allowance.
              </p>
              <button
                type="button"
                onClick={() => void handleGenerateDraft()}
                disabled={generatingDraft}
                className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#415ce0] disabled:opacity-60"
              >
                {generatingDraft ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Sparkles size={15} />
                )}
                <span>
                  {generatingDraft
                    ? "Drafting Post & Blueprint (5–12s)..."
                    : activeSubFormat.isVideo
                      ? "Generate Caption & Video Blueprint"
                      : "Generate Post & Visual Blueprint"}
                </span>
              </button>
            </div>
          </div>

          {/* Step B: Spacious 7/5 Dual Workspace (Post Editor + Visual/Video Blueprint) */}
          {generatingDraft ? (
            <SocialDraftShimmer
              brandName={brandName}
              platformName={cartridge.displayName}
              brandHex={primaryHex}
            />
          ) : (editableBody || productionSpec) && (
            <div className="space-y-4">
              {draftUsedFallback && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
                  <span>
                    Quick structured baseline drafted for <strong>{brandName}</strong> while AI service was temporarily busy. Click Regenerate for a fuller custom draft.
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleGenerateDraft()}
                    className="rounded-lg border border-amber-500/40 bg-white/80 px-2.5 py-1 font-semibold text-amber-900 hover:bg-white dark:bg-slate-900/70 dark:text-amber-100"
                  >
                    Regenerate Draft
                  </button>
                </div>
              )}
            <div className="grid gap-6 xl:grid-cols-12">
              {/* LEFT (7 COLS): POST / CAPTION EDITOR */}
              <div className={`space-y-5 p-6 xl:col-span-7 ${STUDIO_TOKENS.card}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-4 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2.5">
                    <SocialBrandIcon channel={cartridge.brandIconKey} size={22} />
                    <div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {cartridge.displayName} Post &amp; Caption
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {editableBody.length.toLocaleString()} characters · {countWords(editableBody)} words · {liveEditDeltaPct}% edited in your voice
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText("mainBody", editableBody)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {copiedKey === "mainBody" ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedKey === "mainBody" ? "Copied!" : "Copy Text"}</span>
                  </button>
                </div>

                {appliedFixes.length > 0 && (
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-300">
                    <strong>Platform Formatting Applied:</strong> {appliedFixes.join(" · ")}
                  </div>
                )}

                <div>
                  <label className={LABEL_CLS}>Headline / Title</label>
                  <textarea
                    rows={2}
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="Your full headline or post title..."
                    className={`${FIELD_CLS} min-h-[68px] resize-y text-[15px] font-semibold leading-snug`}
                  />
                </div>

                <div>
                  <label className={LABEL_CLS}>
                    Post Body (Refine hooks or add lived details in your voice)
                  </label>
                  <textarea
                    rows={14}
                    value={editableBody}
                    onChange={(e) => setEditableBody(e.target.value)}
                    className={`${FIELD_CLS} leading-7`}
                  />
                </div>

                {followUpComment && (
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-900/50">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {activeSubFormat.isVideo
                          ? "Pinned Comment (Post Within 60 Seconds)"
                          : "First-Comment Link / Follow-Up (Protects Feed Reach)"}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText("comment", followUpComment)}
                        className="text-xs font-semibold text-[#5271FF] hover:underline"
                      >
                        {copiedKey === "comment" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {followUpComment}
                    </p>
                  </div>
                )}

                {Boolean(extraMeta.founderRepostPrompt) && (
                  <div className="rounded-2xl border border-[#5271FF]/25 bg-[#5271FF]/[0.05] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#5271FF] dark:text-[#9aabff]">
                        Founder Repost Commentary (Post 15–60 min later)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText("founderRepost", String(extraMeta.founderRepostPrompt))
                        }
                        className="text-xs font-semibold text-[#5271FF] hover:underline"
                      >
                        {copiedKey === "founderRepost" ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {String(extraMeta.founderRepostPrompt)}
                    </p>
                  </div>
                )}

                {Boolean(extraMeta.seoTitle || extraMeta.seoDescription) && (
                  <div className="rounded-2xl border border-slate-200/80 p-4 text-sm dark:border-white/[0.08]">
                    <p className="text-xs font-semibold text-slate-500">
                      Search &amp; Publication SEO Fields
                    </p>
                    {Boolean(extraMeta.seoTitle) && (
                      <p className="mt-2 text-slate-700 dark:text-slate-300">
                        <strong className="text-slate-900 dark:text-white">SEO Title:</strong>{" "}
                        {String(extraMeta.seoTitle)}
                      </p>
                    )}
                    {Boolean(extraMeta.seoDescription) && (
                      <p className="mt-1 text-slate-700 dark:text-slate-300">
                        <strong className="text-slate-900 dark:text-white">SEO Description:</strong>{" "}
                        {String(extraMeta.seoDescription)}
                      </p>
                    )}
                  </div>
                )}

                {Array.isArray(extraMeta.boardOrPublicationTargets) &&
                  extraMeta.boardOrPublicationTargets.length > 0 && (
                    <div>
                      <p className={LABEL_CLS}>
                        {platformKey === "medium"
                          ? "Recommended Publications (Tier-1 & Tier-2)"
                          : "Target Boards / Communities"}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {extraMeta.boardOrPublicationTargets.map((b, i) => (
                          <span
                            key={i}
                            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                          >
                            {String(b)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {hashtagsOrTags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {hashtagsOrTags.map((tag, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* RIGHT (5 COLS): VISUAL / VIDEO PRODUCTION STUDIO & ASSET UPLOAD */}
              <div className={`space-y-5 p-6 xl:col-span-5 ${STUDIO_TOKENS.card}`}>
                <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-4 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2.5">
                    {productionSpec && isVideoProductionSpec(productionSpec) ? (
                      <Film size={18} className="text-[#5271FF]" />
                    ) : (
                      <ImageIcon size={18} className="text-[#5271FF]" />
                    )}
                    <div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {productionSpec && isVideoProductionSpec(productionSpec)
                          ? "AI Video Production Blueprint"
                          : "Visual & Carousel Blueprint"}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Copy the prompt into your favorite AI generator, then upload the finished asset below.
                      </p>
                    </div>
                  </div>
                </div>

                {/* STATIC VISUAL / VECTOR CAROUSEL BLUEPRINT */}
                {productionSpec && !isVideoProductionSpec(productionSpec) && (
                  <div className="space-y-5">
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

                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-900/50">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          AI Image Prompt ({productionSpec.aspectRatio} ·{" "}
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
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#415ce0]"
                        >
                          {copiedKey === "imgPrompt" ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedKey === "imgPrompt" ? "Copied!" : "Copy Prompt"}</span>
                        </button>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500">
                        Style: <strong>{productionSpec.archetype}</strong>
                      </p>
                      <pre className="mt-3 max-h-52 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                        {productionSpec.externalAiImagePrompt}
                      </pre>
                    </div>

                    {/* Upload Generated Visual / Carousel PDF Dropzone */}
                    <div className="rounded-2xl border border-dashed border-[#5271FF]/45 bg-[#5271FF]/[0.04] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="max-w-xs">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            Upload Generated Visual or PDF
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            PNG, JPEG, WebP (up to 5 MB) or Carousel PDF (up to 10 MB).
                          </p>
                        </div>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900">
                          {uploadingAsset ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Upload size={13} />
                          )}
                          <span>{uploadingAsset ? "Uploading..." : "Upload Asset"}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,application/pdf"
                            onChange={handleUploadVisualOrPdf}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {uploadedVisualUrl && (
                        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                          <div className="flex items-center gap-3">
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
                                Asset Ready for Publish
                              </p>
                              <select
                                value={mediaProvenance}
                                onChange={(e) =>
                                  setMediaProvenance(
                                    e.target.value as CaMediaProvenanceKind,
                                  )
                                }
                                className="mt-1 rounded-lg border border-emerald-500/30 bg-white px-2 py-1 text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
                              >
                                <option value="original_screenshot_or_chart">
                                  Original Screenshot / Data Chart
                                </option>
                                <option value="brand_vector_carousel">
                                  Brand Vector Carousel PDF
                                </option>
                                <option value="c2pa_ai_disclosed">
                                  AI-Generated Visual (Disclosed)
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
                            className="text-xs font-semibold text-rose-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* VIDEO PRODUCTION BLUEPRINT */}
                {productionSpec && isVideoProductionSpec(productionSpec) && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-slate-900/50">
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {productionSpec.aspectRatio} · {productionSpec.targetDurationSec}s ·{" "}
                          {productionSpec.scenes.length} Scenes
                        </p>
                        <p className="text-xs text-slate-500">
                          Ready for Veo, Sora, Kling, Runway, HeyGen, InVideo AI, or CapCut.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            copyText("videoMd", productionSpec.compiledMarkdownBrief)
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {copiedKey === "videoMd" ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedKey === "videoMd" ? "Copied!" : "Copy Brief"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadVideoBrief(productionSpec)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#415ce0]"
                        >
                          <Download size={12} />
                          <span>Download .md</span>
                        </button>
                      </div>
                    </div>

                    <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
                      {productionSpec.scenes.map((sc) => (
                        <div
                          key={sc.sceneId}
                          className="rounded-xl border border-slate-200/80 bg-white p-3.5 text-xs leading-relaxed dark:border-white/[0.08] dark:bg-slate-950/50"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {sc.sceneId} · {sc.chapterLabel}
                            </span>
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {sc.startSec}s–{sc.endSec}s
                            </span>
                          </div>
                          {sc.voiceoverLine && (
                            <p className="mt-1.5 italic text-slate-700 dark:text-slate-300">
                              &ldquo;{sc.voiceoverLine}&rdquo;
                            </p>
                          )}
                          <p className="mt-1.5 text-slate-600 dark:text-slate-400">
                            <strong className="text-slate-800 dark:text-slate-200">Shot:</strong>{" "}
                            {sc.visualPrompt}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Upload Final Video Dropzone */}
                    <div className="rounded-2xl border border-dashed border-rose-500/40 bg-rose-500/[0.04] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="max-w-xs">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            Upload Finished Video (.mp4 / .mov)
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {liveQuota.policy.features.directSocialVideoPublishUnlocked ||
                            !liveQuota.enforcementEnabled
                              ? `Up to ${liveQuota.policy.limits.directSocialMaxVideoMb || 25} MB to unlock 1-Click Publish.`
                              : "Blueprint download is free; direct MP4 publishing unlocks on Pro ($19/mo)."}
                          </p>
                        </div>
                        <label
                          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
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
                          <span>{uploadingAsset ? "Uploading..." : "Upload Video"}</span>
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
                        <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                          <span className="font-semibold">
                            Video attached — 1-Click Publish is unlocked!
                          </span>
                          <button
                            type="button"
                            onClick={() => setUploadedVideoUrl("")}
                            className="font-semibold text-rose-600 hover:underline"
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

                {/* Collapsible Pre-Publish Quality Gate */}
                {productionSpec && (
                  <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setQualityGateOpen((v) => !v)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ClipboardCheck size={14} className="text-[#5271FF]" />
                        <span>5-Point Pre-Publish Quality Checklist</span>
                      </span>
                      {qualityGateOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                    {qualityGateOpen && (
                      <ul className="space-y-2 border-t border-slate-200/70 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.06] dark:text-slate-300">
                        {productionSpec.qualityGateChecklist.map((chk, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2
                              size={13}
                              className="mt-0.5 shrink-0 text-[#5271FF]"
                            />
                            <span>{chk}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* BOTTOM DOCK: CLEAN HUMAN CONTENT AUTHORITY SCORE + MEDIA-GATED PUBLISH */}
              <div className={`xl:col-span-12 p-6 ${STUDIO_TOKENS.card}`}>
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        Content Authority Score
                      </span>
                      {liveCaPreview && (
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                            liveCaPreview.caScore >= 80
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : liveCaPreview.caScore >= 60
                                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {liveCaPreview.caScore} / 100 · {liveCaPreview.verificationTier}
                        </span>
                      )}
                    </div>

                    {liveCaPreview && (
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          Evidence:{" "}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {liveCaPreview.breakdown.evidence}/{liveCaPreview.breakdown.evidenceMax}
                          </strong>
                        </span>
                        <span>
                          Visual Proof:{" "}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {liveCaPreview.breakdown.media}/{liveCaPreview.breakdown.mediaMax}
                          </strong>
                        </span>
                        <span>
                          Originality:{" "}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {liveCaPreview.breakdown.originality}/{liveCaPreview.breakdown.originalityMax}
                          </strong>
                        </span>
                        <span>
                          Human Effort:{" "}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {liveCaPreview.breakdown.process}/{liveCaPreview.breakdown.processMax}
                          </strong>
                        </span>
                      </div>
                    )}

                    {liveCaPreview && liveCaPreview.improvementTips.length > 0 && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <strong className="text-slate-700 dark:text-slate-300">Next boost:</strong>{" "}
                        {liveCaPreview.improvementTips[0]}
                      </p>
                    )}

                    {verifyingCa && (
                      <div className="mt-3">
                        <CaVerifyShimmer />
                      </div>
                    )}

                    {issuedReceipt && (
                      <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={14} />
                        <strong>
                          Receipt Issued: CA {issuedReceipt.caScore}/100 · Updated PCA {issuedReceipt.pcaScore}/100
                        </strong>
                        <Link
                          href={`/ca/r/${issuedReceipt.receiptCode}`}
                          target="_blank"
                          className="font-semibold underline"
                        >
                          Open /ca/r/{issuedReceipt.receiptCode}
                        </Link>
                        <button
                          type="button"
                          onClick={() => copyText("snippet", issuedReceipt.proofSnippet)}
                          className="rounded-lg border border-emerald-500/35 px-2.5 py-0.5 font-semibold"
                        >
                          {copiedKey === "snippet" ? "Copied!" : "Copy Proof Comment"}
                        </button>
                      </div>
                    )}
                    {caError && <p className="text-xs text-rose-600">{caError}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void handleIssueOfficialCaReceipt()}
                      disabled={verifyingCa || !editableBody.trim()}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-[#5271FF] hover:text-[#5271FF] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      {verifyingCa ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <ShieldCheck size={15} />
                      )}
                      <span>Verify &amp; Issue Receipt</span>
                    </button>

                    {cartridge.directPublishProvider && connectedChannelIntegration ? (
                      <button
                        type="button"
                        disabled={!publishReadyCheck.canDirectPublish}
                        onClick={() => setPublishModalOpen(true)}
                        title={publishReadyCheck.reason || "Publish directly from Studio"}
                        className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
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
                                : "Upload Asset to Publish"}
                        </span>
                      </button>
                    ) : cartridge.directPublishProvider && !connectedChannelIntegration ? (
                      <>
                        <button
                          type="button"
                          onClick={() => copyText("finalCopy", editableBody)}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#415ce0]"
                        >
                          {copiedKey === "finalCopy" ? <Check size={14} /> : <Copy size={14} />}
                          <span>
                            {copiedKey === "finalCopy"
                              ? "Copied!"
                              : `Copy Post for ${cartridge.shortLabel}`}
                          </span>
                        </button>
                        <Link
                          href="/studio/integrations"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          <span>Connect {cartridge.shortLabel} for 1-Click Publish</span>
                          <ExternalLink size={12} />
                        </Link>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => copyText("finalCopy", editableBody)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#5271FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#415ce0]"
                      >
                        {copiedKey === "finalCopy" ? <Check size={14} /> : <Copy size={14} />}
                        <span>
                          {copiedKey === "finalCopy"
                            ? "Copied!"
                            : `Copy for ${cartridge.displayName}`}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {cartridge.directPublishProvider &&
                  connectedChannelIntegration &&
                  !publishReadyCheck.canDirectPublish &&
                  !publishReadyCheck.isCopyOnly &&
                  publishReadyCheck.reason && (
                    <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
                      <Lock size={14} className="mt-0.5 shrink-0" />
                      <span>{publishReadyCheck.reason}</span>
                    </div>
                  )}
              </div>
            </div>
            </div>
          )}
        </div>
      )}

      {/* Direct Publish Modal pre-populated with Uploaded R2 Image or Video */}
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
