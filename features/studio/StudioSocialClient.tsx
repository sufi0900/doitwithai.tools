"use client";

import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import {
  invalidateStudioQuotaCache,
  useStudioQuota,
} from "@/lib/billing/use-studio-quota";
import { StudioUpgradeCard } from "./ui/StudioUpgradeCard";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  FileText,
  Globe,
  Layers,
  Loader2,
  Lock,
  Palette,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { BlogInfographicConfig } from "@/lib/blog-writer/canonical-state";
import { saveBlogProject } from "@/lib/blog-writer/project-storage-db";
import { buildInfographicScene } from "@/lib/blog-infographic-studio/canvas-renderer";
import { BLOG_INFOGRAPHIC_PALETTES } from "@/lib/blog-infographic-studio/palettes";
import { BLOG_INFOGRAPHIC_25_TEMPLATES } from "@/lib/blog-infographic-studio/templates";
import {
  buildChannelCarouselSlides,
  getSocialChannelSpec,
} from "@/features/writer-workspace/adapters/socialVisualRegistry";
import {
  carousel,
  saveBlob,
  socialDrafts,
  svgRaster,
} from "@/features/writer-workspace/assets";
import { bodyOf, patchWorkspace, workspace } from "@/features/writer-workspace/model";
import {
  ARTICLE_STATUS_LABELS,
  notifyStudioArticlesChanged,
  STUDIO_ARTICLES_CHANGED_EVENT,
} from "@/lib/studio/article-library";
import {
  buildSocialInfographicConfigFromProject,
  buildStandaloneCampaignSource,
  channelStatusKey,
  deleteStandaloneCampaign,
  getChannelStatusMap,
  getStudioSocialChannelMeta,
  isSourceVisibleOnChannel,
  loadStudioCampaignSources,
  saveStandaloneCampaign,
  setChannelAssetStatus,
  SOCIAL_INFOGRAPHIC_STYLES,
  STUDIO_CAMPAIGNS_CHANGED_EVENT,
  STUDIO_SOCIAL_CHANNELS,
  type ChannelAssetStatus,
  type StudioSocialCampaignSource,
} from "@/lib/studio/social-infographic-bridge";
import { saveStructuredSocialRecord } from "@/lib/studio/structured-social-store";
import { useNormalizedBrandLogo } from "@/lib/studio/logo-normalizer";
import {
  loadStudioState,
  subscribeStudioState,
} from "@/lib/studio/store";
import type { StructuredSocialPayload } from "@/lib/studio/social-prompts";
import type { StudioWorkspaceState } from "@/lib/studio/types";
import StudioSocialStructuredEditor from "./StudioSocialStructuredEditor";
import { SocialBrandIcon } from "./SocialBrandIcon";
import SocialChannelPickerModal from "./SocialChannelPickerModal";
import QuotaUpgradeModal from "./QuotaUpgradeModal";
import { StudioSocialPublishModal } from "./ui/StudioSocialPublishModal";
import {
  getPlatformCartridge,
} from "@/lib/studio/social-agents/cartridges";
import { SocialStrategistWorkbench } from "./ui/SocialStrategistWorkbench";
import type { StudioSiteIntegration } from "./ui/StudioSiteIntegrationsPanel";
import {
  STUDIO_TOKENS,
  StudioExportMenu,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
  StudioStatusBadge,
  StudioTableShell,
  type StudioStatusTone,
} from "./ui";

const POST_STATUS_LABELS: Record<ChannelAssetStatus, string> = {
  ready: "Ready",
  customized: "Customized",
  posted: "Posted",
};

function postStatusTone(status: ChannelAssetStatus): StudioStatusTone {
  if (status === "posted") return "success";
  if (status === "customized") return "info";
  return "neutral";
}

function renderInfographicDataUri(config: BlogInfographicConfig): {
  svg: string;
  dataUri: string;
} {
  try {
    const scene = buildInfographicScene(config);
    return {
      svg: scene.svg,
      dataUri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(scene.svg)}`,
    };
  } catch {
    return { svg: "", dataUri: "" };
  }
}

function getSourceStatusLabel(source: StudioSocialCampaignSource): string {
  if (source.kind === "standalone") return "Custom Post";
  return (
    ARTICLE_STATUS_LABELS[
      source.articleStatus as Exclude<
        StudioSocialCampaignSource["articleStatus"],
        "standalone"
      >
    ] || "Draft"
  );
}

export default function StudioSocialClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const channelParam = searchParams.get("channel");
  const articleIdParam = searchParams.get("articleId");
  const modeParam = searchParams.get("mode");

  const activeCartridge = useMemo(
    () => getPlatformCartridge(channelParam || "LinkedIn"),
    [channelParam],
  );
  const activeChannelSlot = activeCartridge.channelSlot;
  const channelMeta = useMemo(
    () => getStudioSocialChannelMeta(channelParam),
    [channelParam],
  );
  const channel = channelMeta.id;
  const channelSpec = useMemo(() => getSocialChannelSpec(channel), [channel]);
  const liveQuota = useStudioQuota();
  const [channelPickerOpen, setChannelPickerOpen] = useState(false);
  const [quotaUpgradeReason, setQuotaUpgradeReason] = useState<string | null>(null);
  const isChannelLockedByPlan = useMemo(() => {
    if (liveQuota.loading || !liveQuota.enforcementEnabled || liveQuota.isUnlimited) return false;
    const maxCh = liveQuota.policy.limits.socialChannelsMax;
    if (maxCh < 0 || maxCh >= 13) return false;
    const picked = liveQuota.snapshot?.selectedSocialChannels ?? [];
    if (picked.length < maxCh) return false;
    const allowedList = picked.slice(0, maxCh);
    const norm = (v: string) => v.trim().toLowerCase();
    return !allowedList.some((ch) => norm(ch) === norm(activeChannelSlot));
  }, [liveQuota.loading, liveQuota.enforcementEnabled, liveQuota.isUnlimited, liveQuota.policy.limits.socialChannelsMax, liveQuota.snapshot?.selectedSocialChannels, activeChannelSlot]);
  const isChannelNeedsPick = useMemo(() => {
    if (liveQuota.loading || !liveQuota.enforcementEnabled || liveQuota.isUnlimited) return false;
    const maxCh = liveQuota.policy.limits.socialChannelsMax;
    if (maxCh < 0 || maxCh >= 13) return false;
    const picked = liveQuota.snapshot?.selectedSocialChannels ?? [];
    if (picked.length >= maxCh) return false;
    const norm = (v: string) => v.trim().toLowerCase();
    return !picked.some((ch) => norm(ch) === norm(activeChannelSlot));
  }, [liveQuota.loading, liveQuota.enforcementEnabled, liveQuota.isUnlimited, liveQuota.policy.limits.socialChannelsMax, liveQuota.snapshot?.selectedSocialChannels, activeChannelSlot]);
  const socialPostsExhausted =
    !liveQuota.loading && liveQuota.isExhausted("social_post");
  const socialGenerationBlocked = isChannelLockedByPlan || socialPostsExhausted;

  const [studio, setStudio] = useState<StudioWorkspaceState>(loadStudioState);
  const [socialWorkspaceMode, setSocialWorkspaceMode] = useState<
    "strategist" | "classic"
  >(() => (modeParam === "workbench" ? "classic" : "strategist"));
  const [sources, setSources] = useState<StudioSocialCampaignSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"listing" | "workbench">(() =>
    modeParam === "workbench" ? "workbench" : "listing",
  );
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");
  const [statusMap, setStatusMap] = useState<Record<string, ChannelAssetStatus>>(
    {},
  );
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  // Listing filter state
  const [listingSearch, setListingSearch] = useState("");
  const [listingStatusFilter, setListingStatusFilter] = useState<
    "all" | ChannelAssetStatus
  >("all");

  // Standalone Keyword/Prompt Creator state
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [newKeyword, setNewKeyword] = useState("");
  const [newHeadline, setNewHeadline] = useState("");
  const [newAngle, setNewAngle] = useState("");
  const [creatingStandalone, setCreatingStandalone] = useState(false);
  const [creatingStep, setCreatingStep] = useState("");
  const [creatorError, setCreatorError] = useState("");

  // Active workbench visual & copy controls
  const [templateId, setTemplateId] = useState<number>(
    channelMeta.defaultTemplateId,
  );
  const [paletteId, setPaletteId] = useState<BlogInfographicConfig["paletteId"]>(
    channelMeta.defaultPaletteId,
  );
  const [visualHeadline, setVisualHeadline] = useState("");
  const [visualSubheadline, setVisualSubheadline] = useState("");
  const [captionText, setCaptionText] = useState("");
  const [structuredPayload, setStructuredPayload] =
    useState<StructuredSocialPayload | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exportBusy, setExportBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [connectedSocials, setConnectedSocials] = useState<StudioSiteIntegration[]>([]);

  useEffect(() => {
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  // Sync URL mode parameter & ALWAYS reset Classic Archive -> default Strategist when switching channels!
  useEffect(() => {
    if (modeParam === "workbench") {
      setSocialWorkspaceMode("classic");
      setViewMode("workbench");
    } else {
      setSocialWorkspaceMode("strategist");
      setViewMode("listing");
    }
  }, [channelParam, modeParam]);

  useEffect(() => {
    const onReset = (e: Event) => {
      const target = (e as CustomEvent<string>).detail || "";
      if (target.startsWith("/studio/social")) {
        setSocialWorkspaceMode("strategist");
        setViewMode("listing");
        setSwitcherOpen(false);
      }
    };
    window.addEventListener("doitwithai:studio-distribution-reset", onReset);
    return () =>
      window.removeEventListener(
        "doitwithai:studio-distribution-reset",
        onReset,
      );
  }, []);

  useEffect(() => {
    setTemplateId(channelMeta.defaultTemplateId);
    setPaletteId(channelMeta.defaultPaletteId);
    setNotice("");
    if (typeof window !== "undefined") {
      // CRITICAL: Dispatch canonical 13-channel slot (never legacy 9-channel fallback that snapped Medium/Substack/Bluesky to Instagram!)
      window.dispatchEvent(
        new CustomEvent("doitwithai:studio-social-channel", {
          detail: activeChannelSlot,
        }),
      );
    }
  }, [activeChannelSlot, channelMeta.defaultTemplateId, channelMeta.defaultPaletteId]);

  useEffect(() => {
    if (!switcherOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(e.target as Node)
      ) {
        setSwitcherOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSwitcherOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [switcherOpen]);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  useEffect(() => {
    const sid = activeSite?.id || "";
    // Immediately clear previous site's connected socials to prevent cross-site UI flash
    setConnectedSocials([]);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sid)) {
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const res = await authorizedWebsiteFetch(
          `/api/studio/integrations?siteId=${encodeURIComponent(sid)}`,
          { credentials: "include", cache: "no-store" },
        );
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          integrations?: StudioSiteIntegration[];
        };
        if (!cancelled && res.ok && data.ok && Array.isArray(data.integrations)) {
          setConnectedSocials(data.integrations);
        }
      } catch {
        // Non-fatal
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeSite?.id]);

  useEffect(() => {
    let cancelled = false;
    const refreshSources = () => {
      void loadStudioCampaignSources(activeSite, loadStudioState().sites)
        .then((loaded) => {
          if (cancelled) return;
          setSources(loaded);
          setStatusMap(getChannelStatusMap(activeSite?.id));
          setLoading(false);
          setSelectedSourceId((prev) => {
            if (articleIdParam) return loaded.some((s) => s.id === articleIdParam) ? articleIdParam : "";
            if (prev && loaded.some((s) => s.id === prev)) return prev;
            return loaded[0]?.id || "";
          });
        })
        .catch(() => {
          if (!cancelled) setLoading(false);
        });
    };

    refreshSources();
    window.addEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshSources);
    window.addEventListener(STUDIO_CAMPAIGNS_CHANGED_EVENT, refreshSources);
    return () => {
      cancelled = true;
      window.removeEventListener(STUDIO_ARTICLES_CHANGED_EVENT, refreshSources);
      window.removeEventListener(STUDIO_CAMPAIGNS_CHANGED_EVENT, refreshSources);
    };
  }, [activeSite?.id, activeSite, articleIdParam]);

  // Articles appear on every platform; standalone posts only appear on their target platform(s)
  const channelSources = useMemo(
    () => sources.filter((src) => isSourceVisibleOnChannel(src, channel)),
    [sources, channel],
  );

  useEffect(() => {
    if (loading) return;
    setSelectedSourceId((prev) => {
      if (articleIdParam && channelSources.some((s) => s.id === articleIdParam)) {
        return articleIdParam;
      }
      if (prev && channelSources.some((s) => s.id === prev)) return prev;
      return channelSources[0]?.id || "";
    });
  }, [channel, channelSources, articleIdParam, loading]);

  const selectedSource = useMemo(
    () =>
      channelSources.find((s) => s.id === selectedSourceId) || null,
    [channelSources, selectedSourceId],
  );

  const selectedDraft = useMemo(() => {
    if (!selectedSource) return null;
    try {
      const drafts = socialDrafts(selectedSource.project);
      return drafts.find((d) => d.channel === channel) || null;
    } catch {
      return null;
    }
  }, [selectedSource, channel]);

  useEffect(() => {
    if (!selectedSource) return;
    const overrides = workspace(selectedSource.project).social[channel];
    setVisualHeadline(
      overrides?.headline || selectedDraft?.headline || selectedSource.title,
    );
    setVisualSubheadline(
      overrides?.body ||
        selectedDraft?.body ||
        selectedSource.project.metaPack?.aeoDirectAnswer50Words ||
        "",
    );
    setCaptionText(
      overrides?.caption ||
        selectedDraft?.caption ||
        `${selectedSource.title}${selectedSource.primaryKeyword ? `\n\nKey focus: ${selectedSource.primaryKeyword}` : ""}`,
    );
  }, [selectedSource?.id, channel, selectedSource, selectedDraft]);

  const siteKeywords = useMemo(() => {
    if (!activeSite) return studio.keywords.filter((k) => k.siteId === "general").slice(0, 8);
    return studio.keywords
      .filter((k) => k.siteId === activeSite.id)
      .slice(0, 8);
  }, [studio.keywords, activeSite]);

  const normalizedActiveSiteLogo = useNormalizedBrandLogo(
    activeSite?.logoDataUrl || activeSite?.logoUrl,
  );
  const cleanedBrandLogo =
    normalizedActiveSiteLogo?.dataUrl || activeSite?.logoDataUrl || activeSite?.logoUrl;

  const activeConfig = useMemo(() => {
    if (!selectedSource) return null;
    return buildSocialInfographicConfigFromProject(selectedSource.project, {
      channel,
      templateId,
      paletteId,
      customHeadline: visualHeadline,
      customSubheadline: visualSubheadline,
      brandName: activeSite?.name,
      brandColor: activeSite?.brandColorHex,
      logoDataUrl: cleanedBrandLogo,
    });
  }, [
    selectedSource,
    channel,
    templateId,
    paletteId,
    visualHeadline,
    visualSubheadline,
    activeSite,
    cleanedBrandLogo,
  ]);

  const activePreview = useMemo(
    () =>
      activeConfig
        ? renderInfographicDataUri(activeConfig)
        : { svg: "", dataUri: "" },
    [activeConfig],
  );

  const styleVariations = useMemo(() => {
    if (!selectedSource) return [];
    const isPortrait = ["Instagram", "LinkedIn", "Pinterest", "Threads"].includes(
      channel,
    );
    return SOCIAL_INFOGRAPHIC_STYLES.map((style) => {
      const tpl = isPortrait
        ? style.portraitTemplateId
        : style.landscapeTemplateId;
      const cfg = buildSocialInfographicConfigFromProject(
        selectedSource.project,
        {
          channel,
          templateId: tpl,
          paletteId: style.defaultPaletteId,
          customHeadline: visualHeadline || selectedSource.title,
          customSubheadline: visualSubheadline,
          brandName: activeSite?.name,
          brandColor: activeSite?.brandColorHex,
          logoDataUrl: cleanedBrandLogo,
        },
      );
      return {
        ...style,
        templateId: tpl,
        config: cfg,
        preview: renderInfographicDataUri(cfg),
      };
    });
  }, [
    selectedSource,
    channel,
    visualHeadline,
    visualSubheadline,
    activeSite,
  ]);

  const featuredCards = useMemo(() => {
    const isPortrait = ["Instagram", "LinkedIn", "Pinterest", "Threads"].includes(
      channel,
    );
    return channelSources.slice(0, 3).map((src, idx) => {
      const stylePreset =
        SOCIAL_INFOGRAPHIC_STYLES[idx % SOCIAL_INFOGRAPHIC_STYLES.length]!;
      const tplId =
        idx === 0
          ? channelMeta.defaultTemplateId
          : isPortrait
            ? stylePreset.portraitTemplateId
            : stylePreset.landscapeTemplateId;
      const palId =
        idx === 0 ? channelMeta.defaultPaletteId : stylePreset.defaultPaletteId;
      const cfg = buildSocialInfographicConfigFromProject(src.project, {
        channel,
        templateId: tplId,
        paletteId: palId,
        brandName: activeSite?.name,
        brandColor: activeSite?.brandColorHex,
        logoDataUrl: cleanedBrandLogo,
      });
      return {
        source: src,
        styleLabel: idx === 0 ? channelMeta.shortLabel + " Hero" : stylePreset.label,
        config: cfg,
        preview: renderInfographicDataUri(cfg),
        postStatus:
          statusMap[channelStatusKey(src.id, channel)] || ("ready" as const),
      };
    });
  }, [channelSources, channel, channelMeta, activeSite, statusMap]);

  const listingStatusCounts = useMemo(() => {
    const counts = { all: channelSources.length, ready: 0, customized: 0, posted: 0 };
    for (const src of channelSources) {
      const st = statusMap[channelStatusKey(src.id, channel)] || "ready";
      counts[st] += 1;
    }
    return counts;
  }, [channelSources, statusMap, channel]);

  const filteredListingSources = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return channelSources.filter((src) => {
      const st = statusMap[channelStatusKey(src.id, channel)] || "ready";
      if (listingStatusFilter !== "all" && st !== listingStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (src.title || "").toLowerCase().includes(q) ||
        (src.primaryKeyword || "").toLowerCase().includes(q)
      );
    });
  }, [channelSources, statusMap, channel, listingStatusFilter, listingSearch]);

  const handleSelectChannelListing = (nextChannel: string) => {
    setViewMode("listing");
    setSwitcherOpen(false);
    router.replace(
      `/studio/social?channel=${encodeURIComponent(nextChannel)}`,
    );
  };

  const handleSwitchChannelInWorkbench = (nextChannel: string) => {
    const params = new URLSearchParams();
    params.set("channel", nextChannel);
    if (selectedSource?.id) params.set("articleId", selectedSource.id);
    params.set("mode", "workbench");
    router.replace(`/studio/social?${params.toString()}`);
  };

  const handleOpenPostInWorkbench = (sourceId: string) => {
    setSelectedSourceId(sourceId);
    setSwitcherOpen(false);
    setViewMode("workbench");
    const params = new URLSearchParams();
    params.set("channel", channel);
    params.set("articleId", sourceId);
    params.set("mode", "workbench");
    router.replace(`/studio/social?${params.toString()}`);
  };

  const handleBackToListing = () => {
    setViewMode("listing");
    setSwitcherOpen(false);
    router.replace(`/studio/social?channel=${encodeURIComponent(channel)}`);
  };

  const openCreatorOrUpgrade = (nextOpen?: boolean) => {
    if (socialGenerationBlocked) {
      setQuotaUpgradeReason(
        isChannelLockedByPlan
          ? `${channelMeta.label} is outside your ${liveQuota.policy.label} plan's ${liveQuota.maxSocialChannels} active social channels. Upgrade to generate new ${channelMeta.shortLabel} posts.`
          : `You have used ${liveQuota.usedFor("social_post")}/${liveQuota.limitFor("social_post")} monthly social posts on your ${liveQuota.policy.label} plan. Upgrade to generate more posts.`,
      );
      return;
    }
    setCreatorOpen((prev) => (typeof nextOpen === "boolean" ? nextOpen : !prev));
  };

  const handleCreateStandalone = async (e: React.FormEvent) => {
    e.preventDefault();
    const kw = newKeyword.trim();
    if (!kw || creatingStandalone) return;
    if (isChannelLockedByPlan) {
      openCreatorOrUpgrade();
      return;
    }
    if (liveQuota.isExhausted("social_post")) {
      const used = liveQuota.usedFor("social_post");
      const limit = liveQuota.limitFor("social_post");
      setQuotaUpgradeReason(
        `You have used ${used}/${limit} monthly social posts on your ${liveQuota.policy.label} plan. Upgrade to generate more posts.`,
      );
      return;
    }
    if (liveQuota.needsSocialChannelPick && !liveQuota.selectedSocialChannels.some((c) => c.toLowerCase() === channel.toLowerCase())) {
      setChannelPickerOpen(true);
      return;
    }
    const titleCased = kw.replace(/\b\w/g, (c) => c.toUpperCase());
    const id = `standalone-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const headline = newHeadline.trim() || `${titleCased}: Quick Visual Breakdown`;
    const angle =
      newAngle.trim() ||
      `Actionable ${kw} takeaways crafted for ${channelMeta.label}.`;
    const points = [
      {
        title: `Core ${titleCased} Foundation`,
        detail: `Clarify goals and audience intent before publishing on ${kw}.`,
        metricValue: "1",
      },
      {
        title: "High-Signal Structure",
        detail: "Lead with concrete answers, proof points, and clean visuals.",
        metricValue: "2",
      },
      {
        title: "Avoid Common Pitfalls",
        detail: `Eliminate generic fluff and focus on real ${kw} examples.`,
        metricValue: "3",
      },
      {
        title: "Measure & Repurpose",
        detail: "Turn top performers into carousel decks, shorts, and newsletter hooks.",
        metricValue: "4",
      },
    ];

    setCreatingStandalone(true);
    setCreatorError("");
    setCreatingStep(`Crafting platform-native ${channelMeta.shortLabel} copy & hooks...`);

    try {
      const campaign = {
        id,
        siteId: activeSite?.id || "general",
        keyword: kw,
        title: headline,
        angle,
        points,
        targetPlatforms: [channel],
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };

      // Pre-generate the structured AI copy upfront so the post opens completely ready
      try {
        const res = await authorizedWebsiteFetch("/api/studio/social-generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platform: channel,
            title: headline,
            primaryKeyword: kw,
            summary: angle,
            keyTakeaways: points.map((pt) => `${pt.title}: ${pt.detail}`),
            sectionHeadings: points.map((pt) => pt.title),
            canonicalUrl: activeSite?.url || undefined,
            brandName: activeSite?.name || undefined,
            angleNote: newAngle.trim() || undefined,
          }),
        });
        const json = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          code?: string;
          quotaExceeded?: boolean;
          source?: "ai" | "deterministic-fallback";
          payload?: StructuredSocialPayload;
        };
        if (!res.ok) {
          invalidateStudioQuotaCache();
          setCreatorError(
            json.error ||
              `Could not generate ${channelMeta.shortLabel} post (HTTP ${res.status}). Please try again.`,
          );
          return;
        }
        invalidateStudioQuotaCache();
        if (json.payload) {
          saveStructuredSocialRecord(
            id,
            channel,
            json.payload,
            json.source || "ai",
            activeSite?.id,
          );
        }
      } catch {
        // Fallback: save campaign anyway so workbench can retry if needed
      }

      setCreatingStep(`Saving ${channelMeta.shortLabel} post & rendering 4 infographic styles...`);
      saveStandaloneCampaign(campaign);

      // Immediately prepend to local state so it appears at the top of the list without reload
      const newSource = buildStandaloneCampaignSource(campaign, activeSite);
      setSources((prev) => [newSource, ...prev.filter((s) => s.id !== id)]);

      setCreatorOpen(false);
      setNewKeyword("");
      setNewHeadline("");
      setNewAngle("");
      handleOpenPostInWorkbench(id);
      setNotice(
        `Generated new ${channelMeta.shortLabel} post & 4 infographic styles for "${kw}".`,
      );
    } catch (err) {
      setCreatorError(
        err instanceof Error
          ? err.message
          : `Could not generate ${channelMeta.shortLabel} post. Please try again.`,
      );
    } finally {
      setCreatingStandalone(false);
      setCreatingStep("");
    }
  };

  const handleSaveCustomization = async () => {
    if (!selectedSource) return;
    setSaving(true);
    try {
      if (selectedSource.kind === "article") {
        const w = workspace(selectedSource.project);
        const updated = patchWorkspace(selectedSource.project, {
          social: {
            ...w.social,
            [channel]: {
              ...w.social[channel],
              caption: captionText,
              headline: visualHeadline,
              body: visualSubheadline,
              theme: BLOG_INFOGRAPHIC_PALETTES[paletteId]?.isLight
                ? "paper"
                : "brand",
            },
          },
        });
        await saveBlogProject(updated);
        notifyStudioArticlesChanged();
      } else {
        const existing = sources.find((s) => s.id === selectedSource.id);
        if (existing) {
          saveStandaloneCampaign({
            id: existing.id,
            siteId: activeSite?.id || "general",
            keyword: existing.primaryKeyword,
            title: visualHeadline || existing.title,
            angle: visualSubheadline || existing.title,
            points: existing.project.sections.map((s, idx) => ({
              title: s.h2Text,
              detail: s.bodyMarkdown,
              metricValue: String(idx + 1),
            })),
            targetPlatforms:
              existing.targetPlatforms && existing.targetPlatforms.length > 0
                ? existing.targetPlatforms
                : [channel],
            createdAtIso: existing.updatedAtIso,
            updatedAtIso: new Date().toISOString(),
          });
        }
      }
      const nextMap = setChannelAssetStatus(
        selectedSource.id,
        channel,
        "customized",
          activeSite?.id,
      );
      setStatusMap(nextMap);
      setNotice(
        `Saved ${channelMeta.shortLabel} post & infographic customization.`,
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSetStatus = (sourceId: string, nextStatus: ChannelAssetStatus) => {
    setStatusMap(setChannelAssetStatus(sourceId, channel, nextStatus, activeSite?.id));
  };

  const handleDownloadSourcePng = async (
    cfg: BlogInfographicConfig,
    filePrefix: string,
  ) => {
    setExportBusy("Rendering PNG...");
    try {
      const { svg } = renderInfographicDataUri(cfg);
      if (!svg) return;
      const pngDataUrl = await svgRaster(svg, "png");
      const blob = await (await fetch(pngDataUrl)).blob();
      saveBlob(
        blob,
        `${filePrefix}-${channel.toLowerCase()}.png`,
        "image/png",
      );
    } finally {
      setExportBusy("");
    }
  };

  const handleDownloadZip = async () => {
    if (!selectedSource || !activePreview.svg) return;
    setExportBusy("Packaging ZIP...");
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      zip.file("caption.txt", captionText);
      if (structuredPayload) {
        zip.file(
          "platform-pack.json",
          JSON.stringify(structuredPayload, null, 2),
        );
      }
      zip.file("infographic.svg", activePreview.svg);
      const pngUri = await svgRaster(activePreview.svg, "png");
      zip.file("infographic.png", await (await fetch(pngUri)).blob());
      saveBlob(
        await zip.generateAsync({ type: "blob" }),
        `${channel.toLowerCase()}-${selectedSource.id}.zip`,
      );
    } finally {
      setExportBusy("");
    }
  };

  const handleDownloadCarouselPdf = async () => {
    if (!selectedSource) return;
    setExportBusy("Generating Carousel PDF...");
    try {
      const out = await carousel(selectedSource.project);
      saveBlob(
        out.pdf,
        `${channel.toLowerCase()}-carousel-slides.pdf`,
        "application/pdf",
      );
    } finally {
      setExportBusy("");
    }
  };

  const handleCopyCaption = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(captionText);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 1800);
    }
  };

  const renderStandaloneCreator = () => {
    if (!creatorOpen || socialGenerationBlocked) return null;
    return (
      <form
        onSubmit={handleCreateStandalone}
        className={`p-4 ${STUDIO_TOKENS.card}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-900 dark:text-white">
            Generate Custom {channelMeta.shortLabel} Post + 4 Infographic
            Styles
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {siteKeywords.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Quick keywords:
                </span>
                {siteKeywords.slice(0, 4).map((kw) => (
                  <button
                    key={kw.id}
                    type="button"
                    onClick={() => {
                      setNewKeyword(kw.keyword);
                      setNewHeadline(kw.suggestedTitle);
                    }}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-[#4F6BFF] dark:hover:text-white"
                  >
                    {kw.keyword}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => setCreatorOpen(false)}
              className={STUDIO_TOKENS.ghostBtn}
            >
              Close
            </button>
          </div>
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            required
            disabled={creatingStandalone}
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            placeholder="Topic, keyword, or prompt (e.g. technical seo checklist)..."
            className={`${STUDIO_TOKENS.input} sm:col-span-4 disabled:opacity-60`}
          />
          <input
            type="text"
            disabled={creatingStandalone}
            value={newHeadline}
            onChange={(e) => setNewHeadline(e.target.value)}
            placeholder="Optional visual headline..."
            className={`${STUDIO_TOKENS.input} sm:col-span-4 disabled:opacity-60`}
          />
          <input
            type="text"
            disabled={creatingStandalone}
            value={newAngle}
            onChange={(e) => setNewAngle(e.target.value)}
            placeholder="Optional angle or hook..."
            className={`${STUDIO_TOKENS.input} sm:col-span-2 disabled:opacity-60`}
          />
          <button
            type="submit"
            disabled={creatingStandalone}
            className={`${STUDIO_TOKENS.primaryBtn} sm:col-span-2 disabled:opacity-70`}
          >
            {creatingStandalone ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Generating…</span>
              </>
            ) : (
              <>
                <Sparkles size={13} />
                <span>Generate Pack</span>
              </>
            )}
          </button>
        </div>

        {creatingStandalone && (
          <div className="mt-3 rounded-xl border border-[#4F6BFF]/25 bg-[#4F6BFF]/[0.05] px-3.5 py-2.5 dark:border-[#4F6BFF]/35 dark:bg-[#4F6BFF]/[0.10]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#3B5BDB] dark:text-[#A5B8FF]">
              <Loader2 size={14} className="shrink-0 animate-spin" />
              <span>{creatingStep || `Generating ${channelMeta.shortLabel} pack...`}</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
              <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#4F6BFF] via-[#6C83FF] to-emerald-400" />
            </div>
          </div>
        )}

        {creatorError && (
          <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
            {creatorError}
          </p>
        )}
      </form>
    );
  };

  if (loading || liveQuota.loading) {
    return (
      <StudioPageCanvas>
        <div className={`h-24 animate-pulse ${STUDIO_TOKENS.card}`} />
        <div className="grid gap-4 md:grid-cols-3">
          <div className={`h-64 animate-pulse ${STUDIO_TOKENS.card}`} />
          <div className={`h-64 animate-pulse ${STUDIO_TOKENS.card}`} />
          <div className={`h-64 animate-pulse ${STUDIO_TOKENS.card}`} />
        </div>
      </StudioPageCanvas>
    );
  }

  const hasArchivedPostsForChannel = sources.length > 0;
  const isArchiveReadOnlyMode =
    (isChannelLockedByPlan || isChannelNeedsPick) && hasArchivedPostsForChannel;

  if ((isChannelLockedByPlan || isChannelNeedsPick) && !hasArchivedPostsForChannel) {
    const picked = liveQuota.selectedSocialChannels;
    const maxCh = liveQuota.maxSocialChannels;
    return (
      <StudioPageCanvas>
        <StudioPageHeader
          title={channelMeta.studioTitle}
          subtitle={channelMeta.subtitle}
          icon={<SocialBrandIcon channel={channel} size={18} />}
        />

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
          {STUDIO_SOCIAL_CHANNELS.map((c) => {
            const active = c.id === channel;
            const cLocked =
              picked.length >= maxCh &&
              !picked.some((p) => p.trim().toLowerCase() === c.id.toLowerCase());
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectChannelListing(c.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15 dark:text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                <SocialBrandIcon channel={c.id} size={14} />
                <span>{c.label}</span>
                {cLocked && <Lock size={10} className="text-amber-500" />}
              </button>
            );
          })}
        </div>

        {isChannelLockedByPlan ? (
          <div className="mx-auto max-w-4xl py-4">
            <StudioUpgradeCard
              variant="full-lock"
              requiredTier={liveQuota.planTier === "free" ? "starter" : "pro"}
              title={`${channelMeta.label} Is Locked on Your ${liveQuota.policy.label} Plan`}
              description={`Your ${liveQuota.policy.label} plan includes ${maxCh} active social channel${maxCh === 1 ? "" : "s"} (${picked.join(", ")}). Switch to one of your active channels in the sidebar, or upgrade to unlock ${channelMeta.label} posts, visuals, and exports.`}
              highlights={[
                "Starter ($9/mo): Pick 3 active social channels & 30 posts/mo",
                "Pro ($19/mo): All 14 social & video strategist modes & 300 posts/mo",
                "Agency ($49/mo): All 10 channels & 900 posts/mo across 15 sites",
                "Includes carousel slides, video scripts & HD visual downloads",
              ]}
            />
          </div>
        ) : (
          <div className={`mx-auto max-w-2xl p-8 text-center ${STUDIO_TOKENS.card}`}>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#5271FF]/30 bg-[#5271FF]/10 text-[#5271FF] dark:text-[#9aabff]">
              <SocialBrandIcon channel={channel} size={22} />
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
              Activate Your {maxCh} Social Channel{maxCh === 1 ? "" : "s"} ({picked.length}/{maxCh} selected)
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Your {liveQuota.policy.label} plan lets you choose{" "}
              <strong>{maxCh} active social channel{maxCh === 1 ? "" : "s"}</strong> and share{" "}
              <strong>{liveQuota.limitFor("social_post")} monthly social posts</strong> across them. Pick your active channels now to unlock{" "}
              {channelMeta.label} posts, visuals, and downloads.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setChannelPickerOpen(true)}
                className={STUDIO_TOKENS.primaryBtn}
              >
                <Sparkles size={14} />
                <span>Choose My {maxCh} Active Channels</span>
              </button>
              <Link href="/pricing" className={STUDIO_TOKENS.secondaryBtn}>
                Unlock All 10 Channels on Pro
              </Link>
            </div>
          </div>
        )}

        <SocialChannelPickerModal
          open={channelPickerOpen}
          onClose={() => setChannelPickerOpen(false)}
        />
        <QuotaUpgradeModal
          open={Boolean(quotaUpgradeReason)}
          reason={quotaUpgradeReason || ""}
          onClose={() => setQuotaUpgradeReason(null)}
        />
      </StudioPageCanvas>
    );
  }

  return (
    <StudioPageCanvas>
      {isArchiveReadOnlyMode && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-100">
          <div className="flex items-start gap-2.5">
            <Lock size={15} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-bold">
                Archive · Read &amp; Edit Mode ({channelMeta.label})
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-200/85">
                {isChannelLockedByPlan
                  ? `Your ${liveQuota.policy.label} plan includes ${liveQuota.maxSocialChannels} active channels for new AI generation (${liveQuota.selectedSocialChannels.join(", ")}). All ${sources.length} existing ${channelMeta.label} post${sources.length === 1 ? "" : "s"} below stay fully visible, editable, and exportable.`
                  : `All ${sources.length} existing ${channelMeta.label} post${sources.length === 1 ? "" : "s"} stay fully visible, editable, and exportable. Pick your ${liveQuota.maxSocialChannels} active channels to generate new AI posts.`}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {isChannelNeedsPick && (
              <button
                type="button"
                onClick={() => setChannelPickerOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-white/80 px-2.5 py-1.5 text-[11px] font-bold text-amber-900 hover:bg-white dark:bg-slate-900/70 dark:text-amber-100"
              >
                <Sparkles size={12} />
                Pick Active Channels
              </button>
            )}
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#3f5df0]"
            >
              Upgrade Plan
            </Link>
          </div>
        </div>
      )}
      {socialWorkspaceMode === "strategist" ? (
        <SocialStrategistWorkbench
          initialPlatformKey={channelParam || channel}
          siteId={activeSite?.id || ""}
          siteUrl={activeSite?.url || ""}
          brandName={activeSite?.name || "Your Brand"}
          primaryHex={
            activeSite?.brandColorHex ||
            activeSite?.auditSnapshot?.brandColors?.[0] ||
            "#5271FF"
          }
          siteNiche={activeSite?.niche || ""}
          sitePillars={activeSite?.detectedContentPillars || []}
          articles={sources.map((s) => ({
            id: s.id,
            title: s.title,
            keyword: s.primaryKeyword,
            metaDescription: s.project?.metaPack?.metaDescription || "",
          }))}
          connectedIntegrations={connectedSocials}
          classicCount={sources.length}
          onSwitchToClassic={() => setSocialWorkspaceMode("classic")}
          onSelectChannel={(nextCh) => handleSelectChannelListing(nextCh as typeof channel)}
          onQuotaChanged={() => invalidateStudioQuotaCache()}
        />
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 dark:border-white/[0.08] dark:bg-[#0D1526]">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Viewing <strong>Classic Article Repurposer</strong> ({sources.length} saved assets).
            </p>
            <button
              type="button"
              onClick={() => setSocialWorkspaceMode("strategist")}
              className="rounded-lg bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#415ce0]"
            >
              Back to Social Strategist
            </button>
          </div>
          {viewMode === "listing" ? (
        /* =====================================================================
           MODE 1: UNIFIED PLATFORM OVERVIEW (Frameless Header + 3 Cards + Table)
           ===================================================================== */
        <>
          <StudioPageHeader
            title={channelMeta.studioTitle}
            subtitle={`${channelMeta.subtitle} Click any featured visual or post row below to open its studio.`}
            icon={<SocialBrandIcon channel={channel} size={18} />}
            meta={
              <>
                <span className="tabular-nums">{channelMeta.aspectLabel}</span>
                {activeSite && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Globe size={12} />
                      <span>{activeSite.name}</span>
                    </span>
                  </>
                )}
              </>
            }
            actions={
              <button
                type="button"
                onClick={() => openCreatorOrUpgrade()}
                className={STUDIO_TOKENS.primaryBtn}
              >
                <Plus size={14} />
                <span>Create {channelMeta.shortLabel} Post</span>
              </button>
            }
          />

          {/* Mobile-only 9-Platform Switcher (hidden on desktop where StudioShell sidebar shows all 9 channels) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
            {STUDIO_SOCIAL_CHANNELS.map((c) => {
              const active = c.id === channel;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectChannelListing(c.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-[#3B5BDB] bg-[#3B5BDB]/10 text-[#3B5BDB] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/15 dark:text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <SocialBrandIcon channel={c.id} size={14} />
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>

          {socialGenerationBlocked && (
            <StudioUpgradeCard
              variant="soft-gate"
              requiredTier={liveQuota.planTier === "free" ? "starter" : "pro"}
              title={
                isChannelLockedByPlan
                  ? `${channelMeta.label} Generation Locked (${liveQuota.policy.label} Plan)`
                  : `Monthly Social Post Limit Reached (${liveQuota.usedFor("social_post")}/${liveQuota.limitFor("social_post")})`
              }
              description={
                isChannelLockedByPlan
                  ? `Your ${liveQuota.policy.label} plan includes ${liveQuota.maxSocialChannels} active social channel${liveQuota.maxSocialChannels === 1 ? "" : "s"}. All previously created ${channelMeta.shortLabel} posts remain readable, copyable, and downloadable below.`
                  : `You have used ${liveQuota.usedFor("social_post")} of ${liveQuota.limitFor("social_post")} monthly social posts. Previously created posts remain readable, copyable, and downloadable below.`
              }
              highlights={[
                "Starter ($9/mo): 3 social channels & 30 posts/mo",
                "Pro ($19/mo): All 14 social & video strategist modes & 300 posts/mo",
              ]}
            />
          )}

          {renderStandaloneCreator()}

          {notice && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {notice}
            </p>
          )}

          {channelSources.length === 0 ? (
            <div className={`p-10 text-center ${STUDIO_TOKENS.card}`}>
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/[0.04]">
                <SocialBrandIcon channel={channel} size={20} />
              </div>
              <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                No {channelMeta.shortLabel} posts or visuals created yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Write an article in Content Writer or click{" "}
                <strong>Create {channelMeta.shortLabel} Post</strong> above to
                generate infographic visuals and captions from any keyword.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openCreatorOrUpgrade(true)}
                  className={STUDIO_TOKENS.primaryBtn}
                >
                  <Plus size={14} />
                  <span>Create {channelMeta.shortLabel} Post</span>
                </button>
                <Link
                  href="/studio/writer"
                  className={STUDIO_TOKENS.secondaryBtn}
                >
                  <span>Open Content Writer</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* TOP 3 FEATURED VISUAL CARDS */}
              <section aria-labelledby="recent-social-visuals-heading">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SocialBrandIcon channel={channel} size={15} />
                    <h2
                      id="recent-social-visuals-heading"
                      className="text-sm font-semibold text-slate-900 dark:text-white"
                    >
                      Recent {channelMeta.shortLabel} Visuals
                    </h2>
                  </div>
                  <span className="tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    Top {featuredCards.length} of {channelSources.length} posts
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {featuredCards.map(
                    ({ source, styleLabel, config, preview, postStatus }) => (
                      <div
                        key={source.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleOpenPostInWorkbench(source.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleOpenPostInWorkbench(source.id);
                          }
                        }}
                        className={`group flex cursor-pointer flex-col justify-between overflow-hidden transition hover:border-[#3B5BDB]/50 dark:hover:border-[#4F6BFF]/50 ${STUDIO_TOKENS.card}`}
                      >
                        <div>
                          <div className="bg-slate-100/80 p-3 dark:bg-[#11141A]">
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-white/[0.08] dark:bg-[#181C24] dark:text-slate-300">
                                <SocialBrandIcon channel={channel} size={11} />
                                <span>{styleLabel}</span>
                              </span>
                              <StudioStatusBadge
                                label={POST_STATUS_LABELS[postStatus]}
                                tone={postStatusTone(postStatus)}
                              />
                            </div>

                            {preview.dataUri ? (
                              <img
                                src={preview.dataUri}
                                alt={`${source.title} — ${channelMeta.shortLabel} infographic`}
                                className="h-44 w-full rounded-lg object-contain transition duration-200 group-hover:scale-[1.015]"
                              />
                            ) : (
                              <div className="flex h-44 items-center justify-center text-xs text-slate-400">
                                Preview unavailable
                              </div>
                            )}
                          </div>

                          <div className="p-4">
                            <p className="line-clamp-2 text-sm font-semibold text-slate-900 transition group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#4F6BFF]">
                              {source.title}
                            </p>
                            {source.primaryKeyword && (
                              <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                Keyword: {source.primaryKeyword}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5 text-xs dark:border-white/[0.06]">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-600 transition group-hover:text-[#3B5BDB] dark:text-slate-300 dark:group-hover:text-[#4F6BFF]">
                            <span>Open Studio</span>
                            <ArrowRight size={12} />
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDownloadSourcePng(config, source.id);
                            }}
                            title="Quick download PNG"
                            className={STUDIO_TOKENS.secondaryBtn}
                          >
                            <Download size={11} />
                            <span>PNG</span>
                          </button>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </section>

              {/* ALL POSTS & ARTICLES LISTING */}
              <section aria-labelledby="all-social-posts-heading" className="space-y-3">
                <h3
                  id="all-social-posts-heading"
                  className="text-sm font-semibold text-slate-900 dark:text-white"
                >
                  All {channelMeta.shortLabel} Posts &amp; Articles{" "}
                  <span className="tabular-nums text-slate-500 dark:text-slate-400">
                    ({channelSources.length})
                  </span>
                </h3>

                <StudioFilterBar
                  tabs={[
                    { id: "all", label: "All", count: listingStatusCounts.all },
                    {
                      id: "ready",
                      label: "Ready",
                      count: listingStatusCounts.ready,
                    },
                    {
                      id: "customized",
                      label: "Customized",
                      count: listingStatusCounts.customized,
                    },
                    {
                      id: "posted",
                      label: "Posted",
                      count: listingStatusCounts.posted,
                    },
                  ]}
                  activeTabId={listingStatusFilter}
                  onTabChange={(id) =>
                    setListingStatusFilter(
                      id as "all" | "ready" | "customized" | "posted",
                    )
                  }
                  rightControls={
                    <div className="relative w-full sm:w-72">
                      <Search
                        size={13}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="search"
                        value={listingSearch}
                        onChange={(e) => setListingSearch(e.target.value)}
                        placeholder="Filter posts by title or keyword..."
                        className={`${STUDIO_TOKENS.input} pl-8`}
                      />
                    </div>
                  }
                />

                <StudioTableShell>
                  <table className="w-full min-w-[700px] lg:min-w-0 divide-y divide-slate-200 text-left text-xs dark:divide-white/[0.08]">
                    <thead className="bg-slate-50/80 text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:bg-white/[0.02] dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Post &amp; Keyword</th>
                        <th className="px-3 py-3">Source</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Updated</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {filteredListingSources.map((src) => {
                        const postStatus =
                          statusMap[channelStatusKey(src.id, channel)] ||
                          "ready";
                        return (
                          <tr
                            key={src.id}
                            onClick={() => handleOpenPostInWorkbench(src.id)}
                            className="group cursor-pointer transition hover:bg-slate-50/90 dark:hover:bg-white/[0.03]"
                          >
                            <td className="max-w-md px-4 py-3.5">
                              <div className="font-semibold text-slate-900 transition group-hover:text-[#3B5BDB] dark:text-white dark:group-hover:text-[#4F6BFF]">
                                {src.title}
                              </div>
                              {src.primaryKeyword && (
                                <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                                  {src.primaryKeyword}
                                </p>
                              )}
                            </td>
                            <td className="px-3 py-3.5">
                              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300">
                                {getSourceStatusLabel(src)}
                              </span>
                            </td>
                            <td
                              className="px-3 py-3.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <select
                                aria-label={`${channelMeta.shortLabel} status for ${src.title}`}
                                value={postStatus}
                                onChange={(e) =>
                                  handleSetStatus(
                                    src.id,
                                    e.target.value as ChannelAssetStatus,
                                  )
                                }
                                className={`${STUDIO_TOKENS.select} h-7 cursor-pointer px-2 text-[11px]`}
                              >
                                <option value="ready">Ready</option>
                                <option value="customized">Customized</option>
                                <option value="posted">Posted</option>
                              </select>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3.5 tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                              {src.updatedAtIso
                                ? new Date(
                                    src.updatedAtIso,
                                  ).toLocaleDateString()
                                : "—"}
                            </td>
                            <td
                              className="whitespace-nowrap px-4 py-3.5 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenPostInWorkbench(src.id)
                                  }
                                  className={STUDIO_TOKENS.secondaryBtn}
                                >
                                  <span>Open Studio</span>
                                  <ArrowRight size={12} />
                                </button>
                                {src.kind === "standalone" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      deleteStandaloneCampaign(src.id, activeSite?.id)
                                    }
                                    title="Delete custom post"
                                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </StudioTableShell>
              </section>
            </>
          )}
        </>
      ) : (
        /* =====================================================================
           MODE 2: FOCUSED POST WORKBENCH (Compact Bar + Export Menu + 2-Col Split)
           ===================================================================== */
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
            <div className="flex min-w-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleBackToListing}
                className={STUDIO_TOKENS.secondaryBtn}
              >
                <ArrowLeft size={13} />
                <span>
                  All {channelMeta.shortLabel} Posts ({channelSources.length})
                </span>
              </button>

              {channelSources.length > 0 && (
                <div ref={switcherRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setSwitcherOpen((prev) => !prev)}
                    aria-expanded={switcherOpen}
                    aria-haspopup="listbox"
                    className={`${STUDIO_TOKENS.secondaryBtn} max-w-[260px]`}
                  >
                    <FileText size={13} className="shrink-0 text-slate-400" />
                    <span className="truncate">
                      {selectedSource?.title || "Select Post"}
                    </span>
                    <ChevronDown
                      size={13}
                      className="shrink-0 text-slate-400"
                    />
                  </button>

                  {switcherOpen && (
                    <div
                      role="listbox"
                      aria-label="Select article or post"
                      className="absolute left-0 top-full z-50 mt-1.5 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#1B1F27]"
                    >
                      <div className="max-h-72 space-y-0.5 overflow-y-auto">
                        {channelSources.map((src) => {
                          const isCurrent = src.id === selectedSource?.id;
                          const st =
                            statusMap[channelStatusKey(src.id, channel)] ||
                            "ready";
                          return (
                            <button
                              key={src.id}
                              type="button"
                              role="option"
                              aria-selected={isCurrent}
                              onClick={() => handleOpenPostInWorkbench(src.id)}
                              className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                                isCurrent
                                  ? "bg-[#3B5BDB]/10 font-semibold text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-white"
                                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                              }`}
                            >
                              <span className="min-w-0 flex-1 truncate">
                                {src.title}
                              </span>
                              <StudioStatusBadge
                                label={POST_STATUS_LABELS[st]}
                                tone={postStatusTone(st)}
                              />
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-1 border-t border-slate-100 pt-1 dark:border-white/[0.08]">
                        <button
                          type="button"
                          onClick={() => {
                            setSwitcherOpen(false);
                            openCreatorOrUpgrade(true);
                          }}
                          className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#3B5BDB] hover:bg-slate-100 dark:text-[#4F6BFF] dark:hover:bg-white/[0.06]"
                        >
                          <Plus size={13} />
                          <span>
                            Create New {channelMeta.shortLabel} Post
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selectedSource && (
                <StudioStatusBadge
                  label={
                    POST_STATUS_LABELS[
                      statusMap[channelStatusKey(selectedSource.id, channel)] ||
                        "ready"
                    ]
                  }
                  tone={postStatusTone(
                    statusMap[channelStatusKey(selectedSource.id, channel)] ||
                      "ready",
                  )}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedSource && (
                <select
                  aria-label="Current post status"
                  value={
                    statusMap[channelStatusKey(selectedSource.id, channel)] ||
                    "ready"
                  }
                  onChange={(e) =>
                    handleSetStatus(
                      selectedSource.id,
                      e.target.value as ChannelAssetStatus,
                    )
                  }
                  className={STUDIO_TOKENS.select}
                >
                  <option value="ready">Status: Ready</option>
                  <option value="customized">Status: Customized</option>
                  <option value="posted">Status: Posted</option>
                </select>
              )}

              {selectedSource && activeConfig && (
                <StudioExportMenu
                  label={exportBusy || "Export"}
                  options={[
                    {
                      id: "png",
                      label: "Download PNG",
                      hint: "PNG",
                      disabled: Boolean(exportBusy),
                      onSelect: () =>
                        void handleDownloadSourcePng(
                          activeConfig,
                          selectedSource.id,
                        ),
                    },
                    {
                      id: "svg",
                      label: "Download SVG",
                      hint: "SVG",
                      disabled: !activePreview.svg,
                      onSelect: () => {
                        if (activePreview.svg) {
                          saveBlob(
                            activePreview.svg,
                            `${selectedSource.id}-${channel.toLowerCase()}.svg`,
                            "image/svg+xml",
                          );
                        }
                      },
                    },
                    ...(channelSpec.supportsCarousel
                      ? [
                          {
                            id: "pdf",
                            label: "Download Carousel PDF",
                            hint: "PDF",
                            disabled: Boolean(exportBusy),
                            onSelect: () => void handleDownloadCarouselPdf(),
                          },
                        ]
                      : []),
                    {
                      id: "zip",
                      label: "Download Post ZIP",
                      hint: "ZIP",
                      disabled: Boolean(exportBusy),
                      onSelect: () => void handleDownloadZip(),
                    },
                  ]}
                />
              )}

              {selectedSource && activeSite?.id && (
                channel === "YouTube" || channel === "TikTok" ? (
                  <button
                    type="button"
                    onClick={() => setSocialWorkspaceMode("strategist")}
                    title="YouTube and TikTok require an uploaded video file (.mp4/.mov/.webm) before publishing. Open the AI Video Blueprint & Uploader."
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-500/20 dark:text-amber-200"
                  >
                    <Lock size={13} />
                    <span>Upload Video in Strategist to Publish</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPublishModalOpen(true)}
                    className={STUDIO_TOKENS.secondaryBtn}
                  >
                    <Send size={13} />
                    <span>Publish Now</span>
                  </button>
                )
              )}

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveCustomization()}
                className={`${STUDIO_TOKENS.primaryBtn} disabled:opacity-60`}
              >
                {saving ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <Check size={13} />
                )}
                <span>Save Changes</span>
              </button>
            </div>
          </div>

          {socialGenerationBlocked && (
            <StudioUpgradeCard
              variant="soft-gate"
              requiredTier={liveQuota.planTier === "free" ? "starter" : "pro"}
              title={
                isChannelLockedByPlan
                  ? `${channelMeta.label} Generation Locked (${liveQuota.policy.label} Plan)`
                  : `Monthly Social Post Limit Reached (${liveQuota.usedFor("social_post")}/${liveQuota.limitFor("social_post")})`
              }
              description={
                isChannelLockedByPlan
                  ? `Your ${liveQuota.policy.label} plan includes ${liveQuota.maxSocialChannels} active social channel${liveQuota.maxSocialChannels === 1 ? "" : "s"}. All previously created ${channelMeta.shortLabel} posts remain readable, copyable, and downloadable below.`
                  : `You have used ${liveQuota.usedFor("social_post")} of ${liveQuota.limitFor("social_post")} monthly social posts. Previously created posts remain readable, copyable, and downloadable below.`
              }
              highlights={[
                "Starter ($9/mo): 3 social channels & 30 posts/mo",
                "Pro ($19/mo): All 14 social & video strategist modes & 300 posts/mo",
              ]}
            />
          )}

          {renderStandaloneCreator()}

          {notice && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {notice}
            </p>
          )}

          {selectedSource && activeConfig && (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left: Compact Template Strip + Live Canvas Preview + Visual Controls */}
              <div className="space-y-4 lg:col-span-6">
                <div className={`p-4 ${STUDIO_TOKENS.card}`}>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <SocialBrandIcon channel={channel} size={16} />
                      <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {selectedSource.title}
                      </h2>
                    </div>
                    <span className="shrink-0 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                      {channelSpec.aspectLabel}
                    </span>
                  </div>

                  {/* Compact 4-Style Template Strip */}
                  <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {styleVariations.map((style) => {
                      const isActiveStyle =
                        templateId === style.templateId &&
                        paletteId === style.defaultPaletteId;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => {
                            setTemplateId(style.templateId);
                            setPaletteId(style.defaultPaletteId);
                          }}
                          className={`flex flex-col overflow-hidden rounded-lg border p-1.5 text-left transition ${
                            isActiveStyle
                              ? "border-[#3B5BDB] bg-[#3B5BDB]/[0.06] dark:border-[#4F6BFF] dark:bg-[#4F6BFF]/[0.12]"
                              : "border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#14171D] dark:hover:border-white/20"
                          }`}
                        >
                          {style.preview.dataUri && (
                            <img
                              src={style.preview.dataUri}
                              alt={style.label}
                              className="h-16 w-full rounded bg-slate-100 object-contain dark:bg-[#11141A]"
                            />
                          )}
                          <span className="mt-1.5 truncate text-[11px] font-semibold text-slate-900 dark:text-white">
                            {style.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Canvas Preview */}
                  <div className="rounded-lg border border-slate-200/80 bg-slate-100/80 p-3 dark:border-white/[0.06] dark:bg-[#11141A]">
                    {activePreview.dataUri ? (
                      <img
                        src={activePreview.dataUri}
                        alt={activeConfig.altText}
                        className="mx-auto max-h-[460px] w-full rounded object-contain"
                      />
                    ) : null}
                  </div>
                </div>

                {/* Visual Theme & Copy Controls */}
                <div className={`space-y-3 p-4 ${STUDIO_TOKENS.card}`}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      <span className="mb-1 inline-flex items-center gap-1">
                        <Layers size={12} /> Infographic Template (25)
                      </span>
                      <select
                        value={templateId}
                        onChange={(e) => setTemplateId(Number(e.target.value))}
                        className={`${STUDIO_TOKENS.select} mt-1 w-full`}
                      >
                        {BLOG_INFOGRAPHIC_25_TEMPLATES.map((tpl) => (
                          <option key={tpl.id} value={tpl.id}>
                            #{tpl.id} {tpl.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      <span className="mb-1 inline-flex items-center gap-1">
                        <Palette size={12} /> Color Palette (8)
                      </span>
                      <select
                        value={paletteId}
                        onChange={(e) =>
                          setPaletteId(
                            e.target.value as BlogInfographicConfig["paletteId"],
                          )
                        }
                        className={`${STUDIO_TOKENS.select} mt-1 w-full`}
                      >
                        {Object.values(BLOG_INFOGRAPHIC_PALETTES).map((pal) => (
                          <option key={pal.id} value={pal.id}>
                            {pal.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Infographic Headline
                    <input
                      type="text"
                      maxLength={80}
                      value={visualHeadline}
                      onChange={(e) => setVisualHeadline(e.target.value)}
                      className={`${STUDIO_TOKENS.input} mt-1`}
                    />
                  </label>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Infographic Subheadline
                    <input
                      type="text"
                      maxLength={120}
                      value={visualSubheadline}
                      onChange={(e) => setVisualSubheadline(e.target.value)}
                      className={`${STUDIO_TOKENS.input} mt-1`}
                    />
                  </label>
                </div>
              </div>

              {/* Right: Structured Platform Workbench & Slide Outline */}
              <div className="space-y-4 lg:col-span-6">
                <StudioSocialStructuredEditor
                  channel={channel}
                  source={selectedSource}
                  brandName={activeSite?.name}
                  onSyncCaptionText={setCaptionText}
                  onApplyVisualOverlay={(headline, subheadline) => {
                    setVisualHeadline(headline);
                    if (subheadline) setVisualSubheadline(subheadline);
                  }}
                  onPayloadChange={setStructuredPayload}
                />

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openCreatorOrUpgrade()}
                    className={STUDIO_TOKENS.ghostBtn}
                  >
                    <Plus size={13} />
                    <span>New {channelMeta.shortLabel} Post</span>
                  </button>
                </div>

                {channelSpec.supportsCarousel && (
                  <div className={`p-4 ${STUDIO_TOKENS.card}`}>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {channel} Multi-Slide Carousel Outline
                    </p>
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {buildChannelCarouselSlides(
                        visualHeadline || selectedSource.title,
                        (selectedSource.project.sections || []).map(
                          (sec) => `${sec.h2Text || ""}: ${bodyOf(sec)}`,
                        ),
                        4,
                      ).map((slide) => (
                        <div
                          key={slide.index}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-[11px] dark:border-white/[0.08] dark:bg-[#14171D]"
                        >
                          <span className="font-semibold text-[#3B5BDB] dark:text-[#4F6BFF]">
                            Slide {slide.badge}
                          </span>
                          <p className="mt-0.5 truncate font-semibold text-slate-900 dark:text-white">
                            {slide.headline}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-slate-500 dark:text-slate-400">
                            {slide.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
        </>
      )}
      <SocialChannelPickerModal
        open={channelPickerOpen}
        onClose={() => setChannelPickerOpen(false)}
      />
      <QuotaUpgradeModal
        open={Boolean(quotaUpgradeReason)}
        reason={quotaUpgradeReason || ""}
        onClose={() => setQuotaUpgradeReason(null)}
      />
      {selectedSource && activeSite?.id && (
        <StudioSocialPublishModal
          open={publishModalOpen}
          onClose={() => setPublishModalOpen(false)}
          siteId={activeSite.id}
          defaultChannel={channel}
          initialCaption={captionText}
          initialTitle={visualHeadline || selectedSource.title}
          defaultLinkUrl={activeSite.url || ""}
          hasInfographic={Boolean(activePreview.svg)}
          renderInfographicImage={async (format) => {
            if (!activePreview.svg) return null;
            return svgRaster(activePreview.svg, format);
          }}
          connectedIntegrations={connectedSocials}
          onPublished={({ provider, permalink }) => {
            handleSetStatus(selectedSource.id, "posted");
            setNotice(
              permalink
                ? `Published to ${provider}: ${permalink}`
                : `Submitted to ${provider}.`,
            );
          }}
        />
      )}
    </StudioPageCanvas>
  );
}
