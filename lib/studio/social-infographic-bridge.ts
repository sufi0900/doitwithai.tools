import { accountLocalStorage } from "@/lib/auth/session-isolation";
/**
 * Studio Social & Email Infographic Bridge
 * ----------------------------------------
 * Unified bridge connecting Content Writer articles AND standalone keyword/prompt
 * campaigns to the 25-template Blog Section Infographic engine (`canvas-renderer.ts`)
 * and platform-native copy/script generators (`assets.tsx` & `social-prompts.ts`).
 */

import type {
  BlogInfographicConfig,
  BlogInfographicNodeItem,
} from "@/lib/blog-writer/canonical-state";
import { studioSiteKey } from "./site-scope";
import { migrateStructuredSocialRecords } from "./structured-social-store";
import { loadBlogProjectById } from "@/lib/blog-writer/project-storage-db";
import { BLOG_INFOGRAPHIC_25_TEMPLATES } from "@/lib/blog-infographic-studio/templates";
import { BLOG_INFOGRAPHIC_PALETTES } from "@/lib/blog-infographic-studio/palettes";
import { brandColors } from "@/lib/blog-infographic-studio/appearance";
import { blankProject, patchWorkspace } from "@/features/writer-workspace/model";
import type { Project } from "@/features/writer-workspace/types";
import type { SocialVisualChannel } from "@/features/writer-workspace/adapters/socialVisualRegistry";
import {
  loadStudioArticleLibrary,
  type StudioArticleStatus,
} from "./article-library";
import type { ConnectedStudioSite } from "./types";

export type StudioSocialChannelId = SocialVisualChannel;

export interface StudioSocialChannelMeta {
  id: StudioSocialChannelId;
  label: string;
  shortLabel: string;
  studioTitle: string;
  subtitle: string;
  aspectLabel: string;
  defaultTemplateId: number;
  defaultPaletteId: BlogInfographicConfig["paletteId"];
  supportsCarousel?: boolean;
  isVideo?: boolean;
}

export const STUDIO_SOCIAL_CHANNELS: StudioSocialChannelMeta[] = [
  {
    id: "Instagram",
    label: "Instagram",
    shortLabel: "Instagram",
    studioTitle: "Instagram Visual & Carousel Studio",
    subtitle: "High-craft 4:5 infographic carousels, step visuals, and saveable feed cards.",
    aspectLabel: "1080 × 1350 (4:5)",
    defaultTemplateId: 11,
    defaultPaletteId: "indigo-cyber",
    supportsCarousel: true,
  },
  {
    id: "Facebook",
    label: "Facebook",
    shortLabel: "Facebook",
    studioTitle: "Facebook Visual & Post Studio",
    subtitle: "Scroll-stopping landscape infographics, discussion hooks, and shareable cards.",
    aspectLabel: "1600 × 900 (16:9)",
    defaultTemplateId: 1,
    defaultPaletteId: "blue-trust",
  },
  {
    id: "LinkedIn",
    label: "LinkedIn",
    shortLabel: "LinkedIn",
    studioTitle: "LinkedIn Authority & Carousel Studio",
    subtitle: "Executive frameworks, comparison boards, and B2B takeaway graphics.",
    aspectLabel: "1080 × 1350 (4:5)",
    defaultTemplateId: 3,
    defaultPaletteId: "slate-minimal",
    supportsCarousel: true,
  },
  {
    id: "X",
    label: "X (Twitter)",
    shortLabel: "X",
    studioTitle: "X Thread & Visual Card Studio",
    subtitle: "Punchy thread breakdowns paired with widescreen data & comparison graphics.",
    aspectLabel: "1600 × 900 (16:9)",
    defaultTemplateId: 6,
    defaultPaletteId: "cyan-tech",
    supportsCarousel: true,
  },
  {
    id: "Pinterest",
    label: "Pinterest",
    shortLabel: "Pinterest",
    studioTitle: "Pinterest Tall Infographic Pin Studio",
    subtitle: "Vertical 2:3 / 9:16 step-by-step roadmaps, SEO titles, boards, and evergreen resource pins.",
    aspectLabel: "1000 × 1500 (2:3)",
    defaultTemplateId: 2,
    defaultPaletteId: "rose-editorial",
  },
  {
    id: "YouTube",
    label: "YouTube & Video",
    shortLabel: "YouTube",
    studioTitle: "YouTube Full Video Package & Script Studio",
    subtitle: "Long-form + Shorts scripts, 3 A/B titles, Studio description, thumbnail concept, and tags.",
    aspectLabel: "1600 × 900 (16:9)",
    defaultTemplateId: 25,
    defaultPaletteId: "amber-executive",
    isVideo: true,
  },
  {
    id: "TikTok",
    label: "TikTok",
    shortLabel: "TikTok",
    studioTitle: "TikTok Short-Form Script & SEO Studio",
    subtitle: "3-second hook variants, 30–60s beat-by-beat shootable scripts, on-screen text, and TikTok SEO captions.",
    aspectLabel: "1080 × 1920 (9:16)",
    defaultTemplateId: 2,
    defaultPaletteId: "indigo-cyber",
    isVideo: true,
  },
  {
    id: "Threads",
    label: "Threads",
    shortLabel: "Threads",
    studioTitle: "Threads Story & Takeaway Studio",
    subtitle: "Conversational takeaway hooks, Topic Tags, and 90-second self-reply follow-ups.",
    aspectLabel: "1080 × 1350 (4:5)",
    defaultTemplateId: 12,
    defaultPaletteId: "violet-saas",
  },
  {
    id: "Reddit",
    label: "Reddit",
    shortLabel: "Reddit",
    studioTitle: "Reddit TL;DR Breakdown Studio",
    subtitle: "Zero-fluff community posts with subreddit targeting, TL;DR, and shadowban-safe discussion prompts.",
    aspectLabel: "1600 × 900 (16:9)",
    defaultTemplateId: 10,
    defaultPaletteId: "emerald-growth",
  },
  {
    id: "Quora",
    label: "Quora",
    shortLabel: "Quora",
    studioTitle: "Quora Expert Answer Studio",
    subtitle: "Target question framing, 2-sentence direct answer leads, and structured proof explanations.",
    aspectLabel: "1600 × 900 (16:9)",
    defaultTemplateId: 23,
    defaultPaletteId: "slate-minimal",
  },
];

export function getStudioSocialChannelMeta(
  channelId: string | null | undefined,
): StudioSocialChannelMeta {
  const normalized = (channelId || "").trim().toLowerCase();
  return (
    STUDIO_SOCIAL_CHANNELS.find((c) => c.id.toLowerCase() === normalized) ||
    STUDIO_SOCIAL_CHANNELS[0]!
  );
}

export interface SocialInfographicStylePreset {
  id: string;
  label: string;
  description: string;
  landscapeTemplateId: number;
  portraitTemplateId: number;
  defaultPaletteId: BlogInfographicConfig["paletteId"];
}

export const SOCIAL_INFOGRAPHIC_STYLES: SocialInfographicStylePreset[] = [
  {
    id: "roadmap",
    label: "Process Blueprint",
    description: "Step-by-step workflow cards with clean connectors",
    landscapeTemplateId: 1,
    portraitTemplateId: 2,
    defaultPaletteId: "indigo-cyber",
  },
  {
    id: "bento",
    label: "Bento Highlight Grid",
    description: "4-tile modern executive card grid",
    landscapeTemplateId: 11,
    portraitTemplateId: 11,
    defaultPaletteId: "blue-trust",
  },
  {
    id: "tldr",
    label: "TL;DR Summary Card",
    description: "High-scannability takeaway stack",
    landscapeTemplateId: 25,
    portraitTemplateId: 21,
    defaultPaletteId: "slate-minimal",
  },
  {
    id: "checklist",
    label: "Action Checklist",
    description: "Structured checklist & best-practice board",
    landscapeTemplateId: 10,
    portraitTemplateId: 20,
    defaultPaletteId: "emerald-growth",
  },
];

export const STUDIO_STANDALONE_CAMPAIGNS_KEY =
  "doitwithai_studio_standalone_campaigns_v1";
export const STUDIO_SOCIAL_STATUS_KEY = "doitwithai_studio_social_status_v1";
export const STUDIO_CAMPAIGNS_CHANGED_EVENT =
  "doitwithai-studio-campaigns-changed";

export type ChannelAssetStatus = "ready" | "customized" | "posted";

export interface StudioStandaloneCampaign {
  id: string;
  siteId: string;
  keyword: string;
  title: string;
  angle: string;
  points: Array<{ title: string; detail: string; metricValue?: string }>;
  /**
   * Optional list of social channels this standalone campaign is scoped to.
   * When set and non-empty, the post ONLY appears in those specific platform studios.
   * Full articles (kind === "article") always appear across all platforms.
   */
  targetPlatforms?: StudioSocialChannelId[];
  createdAtIso: string;
  updatedAtIso: string;
}

export interface StudioSocialCampaignSource {
  siteId?: string;
  id: string;
  kind: "article" | "standalone";
  title: string;
  primaryKeyword: string;
  siteUrl: string;
  articleStatus: StudioArticleStatus | "standalone";
  updatedAtIso: string;
  wordCount: number;
  targetPlatforms?: StudioSocialChannelId[];
  project: Project;
}

export function isSourceVisibleOnChannel(
  source: Pick<StudioSocialCampaignSource, "kind" | "targetPlatforms">,
  channel: StudioSocialChannelId,
): boolean {
  if (source.kind === "article") return true;
  if (!source.targetPlatforms || source.targetPlatforms.length === 0) return true;
  const target = channel.toLowerCase();
  return source.targetPlatforms.some((p) => p.toLowerCase() === target);
}

export function buildStandaloneCampaignSource(
  c: StudioStandaloneCampaign,
  site: ConnectedStudioSite | null,
): StudioSocialCampaignSource {
  const proj = buildStandaloneCampaignProject({
    id: c.id,
    keyword: c.keyword,
    title: c.title,
    angle: c.angle,
    points: c.points,
    site,
  });
  return {
    id: c.id,
    siteId: site?.id,
    kind: "standalone",
    title: c.title,
    primaryKeyword: c.keyword,
    siteUrl: site?.url || "",
    articleStatus: "standalone",
    updatedAtIso: c.updatedAtIso,
    wordCount: c.points.reduce(
      (sum, pt) => sum + pt.detail.split(/\s+/).length,
      c.angle.split(/\s+/).length,
    ),
    targetPlatforms: c.targetPlatforms,
    project: proj,
  };
}

/**
 * Returns a map of lowercase platform IDs (e.g. "instagram", "facebook") to the
 * standalone campaign ID that already generated a social post for `keyword`.
 */
export function getLockedSocialPlatformsForKeyword(
  keyword: string,
  siteId?: string,
): Record<string, string> {
  const needle = keyword.trim().toLowerCase();
  if (!needle) return {};
  const locked: Record<string, string> = {};
  const campaigns = loadStandaloneCampaigns(siteId);
  for (const c of campaigns) {
    if ((c.keyword || "").trim().toLowerCase() !== needle) continue;
    const platforms =
      c.targetPlatforms && c.targetPlatforms.length > 0
        ? c.targetPlatforms
        : STUDIO_SOCIAL_CHANNELS.map((ch) => ch.id);
    for (const plat of platforms) {
      const key = plat.toLowerCase();
      if (!locked[key]) locked[key] = c.id;
    }
  }
  return locked;
}

const SOCIAL_DANGLING_TAIL_RE =
  /\b(?:and|or|but|the|a|an|your|our|their|my|its|this|that|these|those|which|who|for|with|to|of|in|on|at|by|from|into|via|as|is|are|was|were|be|has|have|must|can|will|should|ensures?|verifiable|verify|covering|including|using)\s*$/i;

function clampText(raw: string, maxLen: number): string {
  const clean = (raw || "")
    .replace(/^\s*\|.*\|\s*$/gm, " ")
    .replace(/\*\*|__|\*|`|(?:^|\s)#{1,6}\s+/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\uFE0F]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  let out = clean;
  if (clean.length > maxLen) {
    const slice = clean.slice(0, maxLen);
    const lastPeriod = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
    if (lastPeriod >= Math.floor(maxLen * 0.45)) {
      out = slice.slice(0, lastPeriod + 1).trim();
    } else {
      out = slice.replace(/\s+\S*$/, "").trim();
    }
  }
  // End on a clean complete phrase — never leave trailing ellipsis, colons, or dangling words
  for (let pass = 0; pass < 4; pass++) {
    const next = out
      .replace(/(?:\.\.\.|…|&|,|;|:|-|—)+$/g, "")
      .replace(SOCIAL_DANGLING_TAIL_RE, "")
      .replace(/(?:\.\.\.|…|&|,|;|:|-|—)+$/g, "")
      .trim();
    if (next === out || next.length < 8) break;
    out = next;
  }
  return out;
}

function cleanMetricValue(val?: string): string | undefined {
  const trimmed = (val || "").trim();
  // Never render bare index numbers ("1".."9") as fake metrics (`· 1`..`· 5` artifacts)
  if (!trimmed || /^\d$/.test(trimmed)) return undefined;
  return trimmed.slice(0, 24);
}

function firstSentence(raw: string, maxLen = 100): string {
  const cleaned = clampText(raw, 240);
  if (!cleaned) return "";
  const match = cleaned.match(/^[^.!?]{16,130}[.!?]/);
  return clampText(match ? match[0] : cleaned, maxLen);
}

/**
 * Extracts 4–5 crisp infographic nodes from a writer Project (article or standalone
 * campaign) so every channel gets genuine content-backed infographic artwork.
 */
export function extractInfographicNodesFromProject(
  project: Project,
): BlogInfographicNodeItem[] {
  const nodes: BlogInfographicNodeItem[] = [];

  for (let i = 0; i < (project.sections || []).length && nodes.length < 5; i++) {
    const s = project.sections[i]!;
    if (s.infographicConfig?.nodes?.length && nodes.length === 0 && project.sections.length === 1) {
      return s.infographicConfig.nodes.slice(0, 5).map((n, idx) => ({
        id: n.id || `social-node-${idx + 1}`,
        badge: n.badge || String(idx + 1).padStart(2, "0"),
        title: clampText(n.title || `Key Point ${idx + 1}`, 38),
        detail: clampText(n.detail || "Actionable insight tailored to your audience.", 105),
        metricValue: cleanMetricValue(n.metricValue),
      }));
    }

    const heading = clampText(s.h2Text || "", 38);
    const bodyText =
      s.bodyMarkdown?.trim() ||
      s.subHeadings?.find((h) => h.bodyMarkdown?.trim())?.bodyMarkdown ||
      "";
    const detail =
      firstSentence(bodyText, 102) ||
      clampText(
        s.keyTakeawayText ||
          `Essential strategy step for ${project.keywordCluster?.primaryKeyword || "this topic"}.`,
        102,
      );

    if (heading) {
      nodes.push({
        id: `social-sec-${i + 1}`,
        badge: String(nodes.length + 1).padStart(2, "0"),
        title: heading,
        detail,
        metricValue: undefined,
      });
    }
  }

  if (nodes.length >= 3) return nodes;

  const topic =
    clampText(
      project.keywordCluster?.primaryKeyword ||
        project.metaPack?.h1Title ||
        project.projectTitle ||
        "SEO Content Strategy",
      42,
    ) || "SEO Content Strategy";

  const fallbackNodes: BlogInfographicNodeItem[] = [
    {
      id: "social-fb-1",
      badge: "01",
      title: "Clarify Search Intent",
      detail: clampText(
        `Match ${topic} directly to what buyers or practitioners need first.`,
        100,
      ),
    },
    {
      id: "social-fb-2",
      badge: "02",
      title: "Structure Clear Proof",
      detail: clampText(
        `Lead with verified workflows, examples, and step-by-step checklists.`,
        100,
      ),
    },
    {
      id: "social-fb-3",
      badge: "03",
      title: "Format for Scannability",
      detail: clampText(
        `Use crisp headings, visual callouts, and concise 50-word direct answers.`,
        100,
      ),
    },
    {
      id: "social-fb-4",
      badge: "04",
      title: "Distribute & Repurpose",
      detail: clampText(
        `Adapt core takeaways across social visuals, video scripts, and newsletters.`,
        100,
      ),
    },
  ];

  return nodes.length > 0
    ? [...nodes, ...fallbackNodes.slice(nodes.length)].slice(0, 4)
    : fallbackNodes;
}

/**
 * Builds a complete `BlogInfographicConfig` compatible with `buildInfographicScene`
 * for any social channel, email newsletter header, or infographic preset style.
 */
export function buildSocialInfographicConfigFromProject(
  project: Project,
  options: {
    channel?: string;
    templateId?: number;
    paletteId?: BlogInfographicConfig["paletteId"];
    customHeadline?: string;
    customSubheadline?: string;
    customNodes?: BlogInfographicNodeItem[];
    brandName?: string;
    brandColor?: string;
    logoDataUrl?: string;
  } = {},
): BlogInfographicConfig {
  const channelMeta = getStudioSocialChannelMeta(options.channel);
  const templateId = options.templateId ?? channelMeta.defaultTemplateId;
  const tplSpec =
    BLOG_INFOGRAPHIC_25_TEMPLATES.find((t) => t.id === templateId) ||
    BLOG_INFOGRAPHIC_25_TEMPLATES[0]!;
  const paletteId =
    options.paletteId && BLOG_INFOGRAPHIC_PALETTES[options.paletteId]
      ? options.paletteId
      : channelMeta.defaultPaletteId;

  const rawTitle =
    options.customHeadline?.trim() ||
    project.metaPack?.h1Title?.trim() ||
    project.projectTitle?.trim() ||
    project.keywordCluster?.primaryKeyword?.trim() ||
    "Key Takeaways";
  const headline = clampText(rawTitle, 58);

  const rawSub =
    options.customSubheadline?.trim() ||
    project.metaPack?.aeoDirectAnswer50Words?.trim() ||
    project.metaPack?.metaDescription?.trim() ||
    project.keywordCluster?.primaryKeyword?.trim() ||
    `Practical breakdown for ${channelMeta.label}`;
  const subheadline = clampText(firstSentence(rawSub, 88) || rawSub, 88);

  const nodes = (
    options.customNodes && options.customNodes.length > 0
      ? options.customNodes
      : extractInfographicNodesFromProject(project)
  ).slice(0, 6);

  const siteHost = project.brandSiteUrl
    ? project.brandSiteUrl.replace(/^https?:\/\//i, "").replace(/\/.*$/, "")
    : "";
  const brandLabel =
    options.brandName ||
    project.authorName ||
    siteHost ||
    "DoItWithAI Studio";

  const isVerticalChannel = [
    "Instagram",
    "LinkedIn",
    "Pinterest",
    "Threads",
    "TikTok",
  ].includes(channelMeta.id);
  const aspectRatio: BlogInfographicConfig["aspectRatio"] =
    channelMeta.id === "Pinterest" || channelMeta.id === "TikTok"
      ? "9:16"
      : isVerticalChannel
        ? "4:5"
        : "16:9";

  const resolvedBrandHex =
    (options.brandColor && /^#[0-9a-f]{6}$/i.test(options.brandColor.trim())
      ? options.brandColor.trim().toUpperCase()
      : null) ||
    (project.writerWorkspace?.brand?.color &&
    /^#[0-9a-f]{6}$/i.test(project.writerWorkspace.brand.color.trim())
      ? project.writerWorkspace.brand.color.trim().toUpperCase()
      : null);
  const preferDarkPalette =
    paletteId === "indigo-cyber" ||
    paletteId === "cyan-tech" ||
    paletteId === "amber-executive";

  return {
    id: `social-infog-${project.projectId}-${channelMeta.id}-${templateId}`,
    sectionId: `social-${channelMeta.id.toLowerCase()}`,
    templateId: tplSpec.id,
    templateSlug: tplSpec.slug,
    templateName: tplSpec.name,
    headline,
    subheadline,
    paletteId,
    aspectRatio,
    nodes,
    footerSourceLabel: `${brandLabel}${siteHost && brandLabel !== siteHost ? ` · ${siteHost}` : ""}`,
    altText: `${headline} — infographic summary for ${channelMeta.label}`,
    brand: {
      logoDataUrl: options.logoDataUrl || project.writerWorkspace?.brand?.logo,
      illustration: "paper-steps",
      ...(resolvedBrandHex
        ? { customColors: brandColors(resolvedBrandHex, preferDarkPalette) }
        : {}),
    },
  };
}

/**
 * Generates structured sections and text so a standalone keyword/prompt campaign
 * renders rich social posts, 4 infographic styles, video scripts, and newsletters
 * without going through the full long-form Content Writer first.
 */
export function buildStandaloneCampaignProject(
  params: {
    id?: string;
    keyword: string;
    title?: string;
    angle?: string;
    points?: Array<{ title: string; detail: string; metricValue?: string }>;
    site?: ConnectedStudioSite | null;
  },
): Project {
  const base = blankProject();
  const cleanKw = params.keyword.trim() || "AI SEO workflow";
  const titleCasedKw = cleanKw.replace(/\b\w/g, (c) => c.toUpperCase());
  const title = (params.title || "").trim() || `${titleCasedKw}: Practical Playbook`;
  const angle =
    (params.angle || "").trim() ||
    `Practical, high-impact breakdown of ${cleanKw} built for fast execution and clear results.`;
  const projectId = params.id || `standalone-${Date.now()}`;
  const site = params.site || null;

  const defaultPoints: Array<{ title: string; detail: string; metricValue?: string }> = [
    {
      title: `Audit & Baseline ${titleCasedKw}`,
      detail: `Identify current gaps, baseline metrics, and top opportunities around ${cleanKw}.`,
    },
    {
      title: "Prioritize High-Impact Actions",
      detail: `Focus first on changes with clearest audience value and lowest friction.`,
    },
    {
      title: "Ship Consistent Formats",
      detail: `Pair concise visual breakdowns with concrete examples your audience can apply today.`,
    },
    {
      title: "Measure & Iterate",
      detail: `Track saves, replies, and organic clicks weekly to double down on winning angles.`,
    },
  ];

  const sourcePoints =
    params.points && params.points.length >= 2 ? params.points : defaultPoints;

  const nowIso = new Date().toISOString();
  const sections = sourcePoints.slice(0, 5).map((pt, idx) => ({
    ...base.sections[0]!,
    id: `${projectId}-sec-${idx + 1}`,
    orderIndex: idx,
    h2Text: pt.title,
    anchorId: `step-${idx + 1}`,
    targetWordCount: 150,
    actualWordCount: pt.detail.split(/\s+/).length,
    searchIntentRole: "step-by-step" as const,
    bodyMarkdown: pt.detail,
    subHeadings: [],
    includeComparisonTable: false,
    includeKeyTakeawayCallout: false,
    infographicConfig: {
      id: `cfg-${projectId}-${idx + 1}`,
      sectionId: `${projectId}-sec-${idx + 1}`,
      templateId: 1,
      templateSlug: "horizontal-step-pipeline",
      templateName: "Connected Process Steps",
      headline: title,
      subheadline: angle,
      paletteId: "indigo-cyber" as const,
      aspectRatio: "16:9" as const,
      nodes: sourcePoints.map((n, nIdx) => ({
        id: `n-${nIdx + 1}`,
        badge: String(nIdx + 1).padStart(2, "0"),
        title: clampText(n.title, 38),
        detail: clampText(n.detail, 102),
        metricValue: cleanMetricValue(n.metricValue),
      })),
      footerSourceLabel: site?.name || "DoItWithAI Studio",
      altText: `${title} visual breakdown`,
    },
  }));

  const docNodes = [
    {
      type: "heading",
      attrs: { level: 1 },
      content: [{ type: "text", text: title }],
    },
    {
      type: "paragraph",
      content: [{ type: "text", text: angle }],
    },
    ...sections.flatMap((sec) => [
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: sec.h2Text }],
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: sec.bodyMarkdown }],
      },
    ]),
  ];

  const seeded: Project = {
    ...base,
    projectId,
    projectTitle: title,
    brandSiteUrl: site?.url || "",
    authorName: site?.name || "Editorial Team",
    updatedAtIso: nowIso,
    keywordCluster: {
      ...base.keywordCluster,
      primaryKeyword: cleanKw,
      targetAudience: site?.audience || "Practitioners and decision-makers",
    },
    metaPack: {
      ...base.metaPack,
      h1Title: title,
      metaTitle: title.slice(0, 60),
      metaDescription: angle.slice(0, 155),
      aeoDirectAnswer50Words: angle,
      canonicalUrl: site?.url || "",
    },
    sections,
  };

  return patchWorkspace(seeded, {
    brand: {
      name: site?.name || "DoItWithAI Studio",
      color: site?.brandColorHex || "#5271FF",
      ...(site?.logoDataUrl || site?.logoUrl
        ? { logo: site.logoDataUrl || site.logoUrl }
        : {}),
    },
    document: { type: "doc", content: docNodes },
  });
}

function readSocialStore<T>(key: string, fallback: T): T {
  try { return JSON.parse(accountLocalStorage.getItem(key) || "null") as T ?? fallback; }
  catch { return fallback; }
}

export function loadStandaloneCampaigns(
  siteId?: string,
): StudioStandaloneCampaign[] {
  const scope = siteId && siteId !== "general" ? siteId : undefined;
  const key = studioSiteKey(scope, "social:campaigns");
  const saved = readSocialStore<StudioStandaloneCampaign[] | null>(key, null);
  if (saved) return saved;
  const legacy = readSocialStore<StudioStandaloneCampaign[]>(STUDIO_STANDALONE_CAMPAIGNS_KEY, []);
  const migrated = Array.isArray(legacy) ? legacy.filter((c) =>
    c?.id && ((c.siteId && c.siteId !== "general" ? c.siteId : undefined) === scope),
  ) : [];
  try { accountLocalStorage.setItem(key, JSON.stringify(migrated)); } catch {}
  return migrated;
}

export function saveStandaloneCampaign(
  campaign: StudioStandaloneCampaign,
): StudioStandaloneCampaign[] {
  if (typeof window === "undefined") return [];
  const all = loadStandaloneCampaigns(campaign.siteId).filter((c) => c.id !== campaign.id);
  const next = [campaign, ...all].slice(0, 100);
  try {
    accountLocalStorage.setItem(
      studioSiteKey(campaign.siteId === "general" ? null : campaign.siteId, "social:campaigns"),
      JSON.stringify(next),
    );
    window.dispatchEvent(new CustomEvent(STUDIO_CAMPAIGNS_CHANGED_EVENT));
  } catch {
    /* ignore */
  }
  return next;
}

export function deleteStandaloneCampaign(id: string, siteId?: string): void {
  if (typeof window === "undefined") return;
  const next = loadStandaloneCampaigns(siteId).filter((c) => c.id !== id);
  try {
    accountLocalStorage.setItem(
      studioSiteKey(siteId, "social:campaigns"),
      JSON.stringify(next),
    );
    window.dispatchEvent(new CustomEvent(STUDIO_CAMPAIGNS_CHANGED_EVENT));
  } catch {
    /* ignore */
  }
}

export function getChannelStatusMap(siteId?: string): Record<string, ChannelAssetStatus> {
  return readSocialStore(studioSiteKey(siteId, "social:status"), {});
}

function migrateChannelStatuses(ids: Set<string>, siteId?: string) {
  const legacy = readSocialStore<Record<string, ChannelAssetStatus>>(STUDIO_SOCIAL_STATUS_KEY, {});
  const scoped = getChannelStatusMap(siteId);
  const matched = Object.fromEntries(Object.entries(legacy).filter(([key]) => ids.has(key.split("::")[0]!)));
  if (!Object.keys(matched).some((key) => !(key in scoped))) return;
  try {
    accountLocalStorage.setItem(studioSiteKey(siteId, "social:status"), JSON.stringify({ ...matched, ...scoped }));
  } catch {}
}

export function channelStatusKey(sourceId: string, channelKey: string): string {
  return `${sourceId}::${channelKey.toLowerCase()}`;
}

export function setChannelAssetStatus(
  sourceId: string,
  channelKey: string,
  status: ChannelAssetStatus,
  siteId?: string,
): Record<string, ChannelAssetStatus> {
  const current = getChannelStatusMap(siteId);
  const next = {
    ...current,
    [channelStatusKey(sourceId, channelKey)]: status,
  };
  if (typeof window !== "undefined") {
    try {
      accountLocalStorage.setItem(studioSiteKey(siteId, "social:status"), JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  return next;
}

/**
 * Loads every article project + standalone keyword campaign for the connected website
 * so Instagram, Facebook, LinkedIn, X, Pinterest, YouTube, TikTok, and Email studios stay synced.
 */
export async function loadStudioCampaignSources(
  site: ConnectedStudioSite | null,
  sites: readonly ConnectedStudioSite[],
): Promise<StudioSocialCampaignSource[]> {
  const articleEntries = (await loadStudioArticleLibrary(site, sites)).filter(
    (entry) => entry.status === "written" || entry.status === "published",
  );

  const articleSources = await Promise.all(
    articleEntries.slice(0, 60).map(async (entry): Promise<StudioSocialCampaignSource | null> => {
      try {
        const project = await loadBlogProjectById(entry.projectId);
        return {
          id: entry.projectId,
          siteId: site?.id,
          kind: "article",
          title: entry.title,
          primaryKeyword: entry.primaryKeyword,
          siteUrl: entry.siteUrl,
          articleStatus: entry.status,
          updatedAtIso: entry.updatedAtIso,
          wordCount: entry.wordCount,
          project,
        };
      } catch {
        return null;
      }
    }),
  );

  const standaloneCampaigns = loadStandaloneCampaigns(site?.id).map(
    (c): StudioSocialCampaignSource => buildStandaloneCampaignSource(c, site),
  );

  const sources = [
    ...articleSources.filter((x): x is StudioSocialCampaignSource => Boolean(x)),
    ...standaloneCampaigns,
  ];
  const ids = new Set(sources.map((source) => source.id));
  migrateChannelStatuses(ids, site?.id);
  migrateStructuredSocialRecords(ids, site?.id);
  return sources.sort((a, b) => (b.updatedAtIso || "").localeCompare(a.updatedAtIso || ""));
}
