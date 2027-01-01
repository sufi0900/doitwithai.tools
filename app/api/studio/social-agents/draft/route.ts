import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
  checkStudioQuotaAvailable,
  consumeStudioQuotaOrReject,
  enforceSocialChannelAllowance,
  getStudioQuotaSnapshotForUser,
  logStudioUsageLedger,
} from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { moderateStudioInput } from "@/lib/safety/content-moderation.server";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  checkStudioRateLimit,
  generateStudioStructured,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";
import {
  formatSiteBrainSystemBlock,
  loadCanonicalSiteBrain,
  type SiteBrainContext,
} from "@/lib/studio/site-brain.server";
import {
  formatSelectiveVaultPromptBlock,
  retrieveSelectiveBrandKnowledge,
} from "@/lib/studio/knowledge-vault.server";
import {
  compileVideoBlueprintMarkdown,
  getPlatformCartridge,
  getSubFormatOption,
  sanitizePlatformDraftText,
  SOCIAL_STRATEGIST_PLATFORM_ORDER,
} from "@/lib/studio/social-agents/cartridges";
import {
  acquireSocialInFlightLock,
  releaseSocialInFlightLock,
  withBoundedTimeout,
} from "@/lib/studio/social-agents/runtime-guards.server";
import type {
  StudioProductionSpec,
  VideoProductionSpec,
  VideoStyleMode,
  VisualProductionSpec,
} from "@/lib/studio/media-providers/types";
import {
  computeContentAuthorityScore,
  countWords,
} from "@/lib/content-authority/ca-engine";
import { verifyGritProvenanceToken } from "@/lib/content-authority/persistence.server";

export const dynamic = "force-dynamic";
export const maxDuration = 55;

const ZERO_UUID = "00000000-0000-0000-0000-000000000000";

const platformKeyEnum = z.enum(
  SOCIAL_STRATEGIST_PLATFORM_ORDER as [string, ...string[]],
);

const draftRequestSchema = z.object({
  platformKey: platformKeyEnum,
  subFormatId: z.string().max(80).optional(),
  videoStyleMode: z
    .enum([
      "story_hook_freeze_bridge",
      "dark_glass_3d_ui_walkthrough",
      "silent_pinterest_motion",
    ])
    .optional(),
  ideaId: z.string().uuid().optional().nullable(),
  siteId: z.string().uuid().optional().nullable(),
  siteUrl: z.string().max(600).optional(),
  brandName: z.string().max(160).optional(),
  primaryHex: z.string().max(24).optional(),
  topicTitle: z.string().min(3).max(320),
  hookAngle: z.string().max(600).optional(),
  funnelUrl: z.string().max(600).optional(),
  interviewAnswers: z.record(z.string(), z.string().max(1600)).optional(),
  gritProvenanceToken: z.string().max(2000).optional().nullable(),
  hardVisualConstraints: z.string().max(600).optional(),
});

const visualDraftOutputSchema = z.object({
  postPayload: z.object({
    title: z.string().min(2).max(240),
    mainBody: z.string().min(20).max(16000),
    followUpComment: z.string().max(1000).optional().nullable(),
    hashtagsOrTags: z.array(z.string().max(60)).max(12).default([]),
    altText: z.string().max(240).optional().nullable(),
    boardOrPublicationTargets: z.array(z.string().max(120)).max(6).default([]),
    seoTitle: z.string().max(120).optional().nullable(),
    seoDescription: z.string().max(240).optional().nullable(),
    founderRepostPrompt: z.string().max(800).optional().nullable(),
    extraNotesBatch: z.array(z.string().max(1400)).max(10).optional().nullable(),
    disclosureOrPolicyNote: z.string().max(320).optional().nullable(),
  }),
  visualBlueprint: z.object({
    archetype: z.string().min(3).max(140),
    eyebrowText: z.string().max(80).optional().nullable(),
    hookOverlayText: z.string().min(2).max(120),
    externalAiImagePrompt: z.string().min(30).max(2200),
    negativePrompt: z.string().min(10).max(800),
    vectorCarouselSlides: z
      .array(
        z.object({
          slideNumber: z.number().int().min(1).max(10),
          role: z.enum(["hook", "reframe", "shift", "proof", "cta"]),
          eyebrowPill: z.string().max(60).optional().nullable(),
          headline: z.string().min(3).max(140),
          statCallout: z.string().max(40).optional().nullable(),
          bodyLine: z.string().min(5).max(280),
          actionBar: z.string().max(200).optional().nullable(),
          sourceCitation: z.string().max(140).optional().nullable(),
          ctaPillText: z.string().max(80).optional().nullable(),
        }),
      )
      .max(8)
      .optional()
      .nullable(),
  }),
});

const videoDraftOutputSchema = z.object({
  postPayload: z.object({
    title: z.string().min(4).max(140),
    abTitles: z.array(z.string().max(120)).max(3).default([]),
    mainBody: z.string().min(20).max(4800),
    pinnedComment: z.string().min(6).max(600),
    hashtagsOrTags: z.array(z.string().max(60)).max(14).default([]),
  }),
  videoBlueprint: z.object({
    targetDurationSec: z.number().int().min(10).max(900),
    voiceProfile: z.string().min(6).max(220),
    visualStyleAnchor: z.string().min(10).max(400),
    protagonistOrMascotLock: z.string().min(6).max(320),
    fullVoiceoverScript: z.string().min(20).max(6500),
    thumbnailBoldOverlay: z.string().min(2).max(60),
    thumbnailCoverRule: z.string().min(8).max(260),
    thumbnailPrompt: z.string().min(20).max(1200),
    thumbnailOffsetMs: z.number().int().min(0).max(60000).optional().nullable(),
    scenes: z
      .array(
        z.object({
          sceneId: z.string().min(2).max(24),
          chapterLabel: z.string().min(2).max(80),
          sceneType: z.enum([
            "ai_video_clip",
            "3d_ui_walkthrough",
            "focused_ui_widget",
            "freeze_bridge",
            "3d_logo_outro",
          ]),
          startSec: z.number().min(0).max(900),
          endSec: z.number().min(0.5).max(900),
          singleFocusConcept: z.string().min(4).max(200),
          shotAndCameraPath: z.string().min(4).max(260),
          chronologicalActionBeats: z.array(z.string().max(240)).min(1).max(4),
          physicsAndDirectionLocks: z.array(z.string().max(220)).max(3).default([]),
          visualPrompt: z.string().min(20).max(1000),
          negativePrompt: z.string().min(6).max(400),
          topPill: z.string().max(60).optional().nullable(),
          heroText: z.string().max(80).optional().nullable(),
          captionLine: z.string().max(200).optional().nullable(),
          voiceoverLine: z.string().max(600).default(""),
          brollOrUiCue: z.string().min(3).max(240),
          sfxCue: z.string().min(3).max(200),
          transitionOut: z.string().min(3).max(160),
        }),
      )
      .min(4)
      .max(12),
  }),
});

function getSafeZonesForVideo(platformKey: string, isLongForm: boolean) {
  if (isLongForm) {
    return {
      topPx: 70,
      bottomPx: 120,
      leftPx: 90,
      rightPx: 90,
      captionBandY: "above y=920px (bottom 15% clear)",
    };
  }
  if (platformKey === "instagram") {
    return {
      topPx: 160,
      bottomPx: 400,
      leftPx: 60,
      rightPx: 130,
      captionBandY: "y: 1360–1510px (grid preview inside center 4:5)",
    };
  }
  if (platformKey === "pinterest") {
    return {
      topPx: 120,
      bottomPx: 300,
      leftPx: 70,
      rightPx: 70,
      captionBandY: "Bottom-right 14%×20% Lens zone completely clear",
    };
  }
  return {
    topPx: 150,
    bottomPx: 380,
    leftPx: 60,
    rightPx: 140,
    captionBandY: "y: 1360–1510px centered kinetic caption band",
  };
}

export async function POST(request: Request) {
  const edge = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-social-agent-draft",
  );
  if (!edge.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many social draft requests. Please retry shortly.",
      429,
      { retryable: true, retryAfterSec: edge.retryAfterSec ?? 60 },
    );
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  const burst = await checkStudioRateLimit(request, "studio-social-agent-draft", {
    dailyLimit: 180,
    burstLimit: 20,
  });
  if (!burst.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Social draft burst limit reached. Pause briefly.",
      429,
      { retryable: true, retryAfterSec: 60 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }
  const parsed = draftRequestSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid draft generation payload.",
      400,
    );
  }

  const input = parsed.data;
  const cartridge = getPlatformCartridge(input.platformKey);
  const subFormat = getSubFormatOption(cartridge.key, input.subFormatId);
  const isVideoMode = Boolean(subFormat.isVideo);
  const isLongFormVideo = subFormat.id === "youtube_longform";

  const interviewValues = Object.values(input.interviewAnswers || {})
    .map((v) => v.trim())
    .filter(Boolean);

  const moderation = moderateStudioInput({
    texts: [input.topicTitle, input.hookAngle, ...interviewValues],
    route: "/api/studio/social-agents/draft",
    userId: auth.userId,
  });
  if (!moderation.allowed) {
    return studioErrorResponse(
      "CONTENT_POLICY_VIOLATION",
      moderation.message || "Blocked by Acceptable Use Policy.",
      422,
    );
  }

  // Enforce EXISTING monthly `social_post` quota + active channel slot!
  const [socialQuota, channelCheck, snapshot] = await Promise.all([
    checkStudioQuotaAvailable({
      userId: auth.userId,
      action: "social_post",
      domain: input.siteUrl || input.funnelUrl || null,
    }),
    enforceSocialChannelAllowance({
      userId: auth.userId,
      platform: cartridge.channelSlot,
    }),
    getStudioQuotaSnapshotForUser(auth.userId),
  ]);

  if (!socialQuota.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: socialQuota.reason || "QUOTA_EXCEEDED",
        error: socialQuota.message,
        quotaExceeded: true,
        upgradeTarget: socialQuota.upgradeTarget,
        used: socialQuota.used,
        limit: socialQuota.limit,
        periodEnd: socialQuota.periodEnd,
      },
      { status: socialQuota.httpStatus, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  if (!channelCheck.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "SOCIAL_CHANNEL_LOCKED",
        error: channelCheck.message,
        upgradeTarget: channelCheck.upgradeTarget,
        selectedChannels: channelCheck.selectedChannels,
        maxChannels: channelCheck.maxChannels,
      },
      { status: 403, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  // Format-aware output token ceilings (prevents mid-JSON truncation!)
  const policy = STUDIO_PLAN_POLICIES[snapshot.planTier];
  const maxOutputTokens =
    subFormat.tokenTier === "long_editorial"
      ? policy.guardrails.maxSocialLongFormOutputTokens
      : subFormat.tokenTier === "blueprint"
        ? policy.guardrails.maxSocialBlueprintOutputTokens
        : policy.guardrails.maxSocialPostOutputTokens;

  const lockScope = `draft:${cartridge.key}`;
  const lock = await acquireSocialInFlightLock(auth.userId, lockScope, 24);
  if (!lock.acquired) {
    return studioErrorResponse(
      "RATE_LIMITED",
      `A ${cartridge.displayName} draft is already generating. Please wait a few seconds.`,
      429,
      { retryable: true, retryAfterSec: 10 },
    );
  }

  try {
  const siteScopeId = input.siteId || ZERO_UUID;
  const [siteBrain, savedProfileRes] = await Promise.all([
    withBoundedTimeout(
      loadCanonicalSiteBrain({
        supabase: auth.supabase,
        userId: auth.userId,
        siteId: input.siteId || undefined,
        siteUrl: input.siteUrl || input.funnelUrl,
        fallback: { siteName: input.brandName },
      }),
      3_500,
      null,
    ),
    auth.supabase
      .from("studio_social_platform_profiles")
      .select("platform_dna_json, feed_patterns_json")
      .eq("user_id", auth.userId)
      .eq("site_scope_id", siteScopeId)
      .eq("platform_key", cartridge.key)
      .maybeSingle(),
  ]);

  let vaultBlock = "";
  const vaultSiteId =
    input.siteId ||
    (siteBrain?.siteId && siteBrain.siteId !== "studio-site" ? siteBrain.siteId : "");
  if (vaultSiteId) {
    const canCrossSync =
      !snapshot.enforcementEnabled || policy.features.knowledgeVaultCrossStudioSync;
    if (canCrossSync) {
      const chunks = await withBoundedTimeout(
        retrieveSelectiveBrandKnowledge({
          supabase: auth.supabase,
          userId: auth.userId,
          siteId: vaultSiteId,
          queryText: `${input.topicTitle} ${input.hookAngle || ""}`.slice(0, 320),
          matchCount: 2,
          minSimilarity: 0.44,
          useVector: policy.features.knowledgeVaultHybridVectorRag,
          useServiceRoleRpc: false,
        }),
        2_500,
        [],
      );
      if (chunks.length > 0) {
        vaultBlock = formatSelectiveVaultPromptBlock({
          chunks,
          maxTokens: 500,
          mode: "social",
        }).promptBlock;
      }
    }
  }

  const savedDna = (savedProfileRes.data?.platform_dna_json || {}) as Record<string, unknown>;
  const brandHex =
    input.primaryHex ||
    (typeof savedDna.brandHexLock === "string" ? savedDna.brandHexLock : "") ||
    "#5271FF";
  const brandName = input.brandName || siteBrain?.siteName || "Your Brand";
  const domainLabel = (input.siteUrl || siteBrain?.siteUrl || "")
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .split("/")[0] || brandName;

  const hardConstraints = [
    ...(Array.isArray(savedDna.hardVisualConstraints)
      ? savedDna.hardVisualConstraints.map(String)
      : []),
    ...(input.hardVisualConstraints
      ? input.hardVisualConstraints.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean)
      : []),
  ];

  const interviewBlock =
    interviewValues.length > 0
      ? `USER'S FIRST-HAND PROOF & AUTHORITY INTERVIEW ANSWERS (USE VERBATIM FACTS — NEVER INVENT FAKE STATS):\n${Object.entries(
          input.interviewAnswers || {},
        )
          .filter(([, v]) => v.trim().length > 0)
          .map(([k, v]) => `- ${k}: ${v.trim()}`)
          .join("\n")}`
      : `USER SKIPPED THE PRE-DRAFT PROOF INTERVIEW: Write cleanly grounded in Brand DNA without fabricating fake personal case studies or fake percentages.`;

  const isEditorial = subFormat.tokenTier !== "short";
  let modelUsed = "deterministic-fallback";

  let finalPostPayload: Record<string, unknown>;
  let finalProductionSpec: StudioProductionSpec;
  let appliedFormatFixes: string[] = [];

  if (isVideoMode) {
    const videoStyle: VideoStyleMode =
      input.videoStyleMode ||
      subFormat.defaultVideoStyle ||
      "story_hook_freeze_bridge";

    const systemPrompt = [
      `You are an Executive 2027 ${cartridge.displayName} Video Producer & AI Video Prompt Architect.`,
      `STRICT BRAND ISOLATION & ZERO FABRICATION LAW: Keep 100% of copy, hashtags, visual prompts, and workspace references strictly locked to ${brandName} (${domainLabel}) and its actual niche. NEVER mention unrelated brands or invent fake metrics/case counts not provided in the Site Brain, Knowledge Vault, or user's Proof Answers.`,
      `PLATFORM REALITY: ${cartridge.algorithm2027Summary}`,
      `RULES:\n- ${cartridge.algorithm2027Rules.join("\n- ")}`,
      `VIDEO STYLE MODE: ${videoStyle === "story_hook_freeze_bridge" ? "Mode 1 — Stylized 3D/Character Cold-Open Visual Hook (0–3s) + 1.3s Documentary Freeze-Frame Story Bridge + 2–4.5s Rapid Breakdown Scenes + Branded CTA Outro" : videoStyle === "dark_glass_3d_ui_walkthrough" ? "Mode 2 — Apple/Linear-Grade Dark-Glass 3D UI SaaS Walkthrough (continuous C2 quintic dolly-in from 100% uncropped frame 1, 1 idea/scene, zero abstract crystals, logo strictly on final CTA)" : "Mode 3 — 9:16 Sound-Off Silent Micro-Motion Pinterest Video (10–15s, 3 progressive value beats 01/02/03, climax frame locked as thumbnailOffset)"}.`,
      `HARD ANTI-SLOP VIDEO RULES:\n- ${cartridge.visualAndVideoRules.hardAntiPatterns.join("\n- ")}`,
      siteBrain ? formatSiteBrainSystemBlock(siteBrain) : "",
      vaultBlock,
    ]
      .filter(Boolean)
      .join("\n\n");

    const userPrompt = `Create a complete ${cartridge.displayName} (${subFormat.label}) Publish Metadata Card + Scene-by-Scene AI Video Production Blueprint.
- Topic: ${input.topicTitle}
- Hook Angle: ${input.hookAngle || "N/A"}
- Destination URL: ${input.funnelUrl || input.siteUrl || "N/A"}
- Brand & Demo Workspace Lock: ${brandName} (${domainLabel}) | Brand Hex: ${brandHex}
- Hard Visual Exclusions: ${hardConstraints.join("; ") || "None"}
- ${interviewBlock}

CRITICAL:
1. Lock every AI-generated clip to 3–5 seconds with explicit chronological beats (0–2s, 2–4s) and physics/direction locks (laptop screens ALWAYS face the subject!).
2. Keep AI video prompts text-free (put overlays in topPill/heroText/captionLine).
3. Include 5–8 crisp scenes from 0.0s through the final CTA with zero dead air.
4. Keep captions/titles/pinnedComment strictly aligned with seconds 0–3.`;

    let vData: z.infer<typeof videoDraftOutputSchema>;
    if (isStudioAiConfigured()) {
      try {
        const llm = await generateStudioStructured({
          schema: videoDraftOutputSchema,
          schemaName: `social_video_blueprint_${cartridge.key}`,
          profile: "fast",
          compact: true,
          maxOutputTokens,
          timeoutMs: 16_000,
          deadline: AbortSignal.timeout(22_000),
          temperature: 0.45,
          systemPrompt,
          userPrompt,
        });
        vData = llm.data;
        modelUsed = llm.model || "studio-llm";
      } catch {
        vData = buildFallbackVideoDraft(
          cartridge.displayName,
          input.topicTitle,
          brandName,
          domainLabel,
          brandHex,
          isLongFormVideo,
          siteBrain,
        );
      }
    } else {
      vData = buildFallbackVideoDraft(
        cartridge.displayName,
        input.topicTitle,
        brandName,
        domainLabel,
        brandHex,
        isLongFormVideo,
        siteBrain,
      );
    }

    const sanitized = sanitizePlatformDraftText({
      platformKey: cartridge.key,
      subFormatId: subFormat.id,
      text: vData.postPayload.mainBody,
    });
    appliedFormatFixes = sanitized.appliedFixes;

    const aspectRatio: "9:16" | "16:9" | "2:3" = isLongFormVideo ? "16:9" : "9:16";
    const resolution = isLongFormVideo ? "1920x1080" : "1080x1920";
    const specBase: Omit<VideoProductionSpec, "compiledMarkdownBrief"> = {
      schemaVersion: "2027.1",
      kind: isLongFormVideo
        ? "long_form_video"
        : videoStyle === "silent_pinterest_motion"
          ? "silent_micro_motion"
          : "short_form_video",
      videoStyleMode: videoStyle,
      platform: cartridge.key,
      aspectRatio,
      resolution,
      fps: 30,
      targetDurationSec: vData.videoBlueprint.targetDurationSec,
      audioPolicy: {
        mode:
          videoStyle === "silent_pinterest_motion"
            ? "silent_visual_first"
            : "vo_plus_sfx_no_music",
        voiceProfile: vData.videoBlueprint.voiceProfile,
        deadAirMaxSec: 0.25,
        loudnessLufs: isLongFormVideo ? -14 : -16,
      },
      safeZones: getSafeZonesForVideo(cartridge.key, isLongFormVideo),
      consistencyBible: {
        visualStyleAnchor: vData.videoBlueprint.visualStyleAnchor,
        protagonistOrMascotLock: vData.videoBlueprint.protagonistOrMascotLock,
        brandPalette: [brandHex, "#090E1C", "#10B981", "#EF4444", "#F8FAFC"],
        demoWorkspaceBrand: domainLabel,
        hardExclusions: [
          "no reversed laptop/monitor screens",
          "no embedded garbled text inside raw AI video clips",
          "no abstract floating crystals or generic sci-fi orbs",
          "no static frozen screenshots or mid-video logo splashes",
          ...hardConstraints,
        ],
      },
      fullVoiceoverScript: vData.videoBlueprint.fullVoiceoverScript,
      thumbnailSpec: {
        coverFrameRule: vData.videoBlueprint.thumbnailCoverRule,
        boldTextOverlay: vData.videoBlueprint.thumbnailBoldOverlay,
        externalThumbnailPrompt: vData.videoBlueprint.thumbnailPrompt,
        thumbnailOffsetMs: vData.videoBlueprint.thumbnailOffsetMs ?? (videoStyle === "silent_pinterest_motion" ? 8200 : undefined),
      },
      scenes: vData.videoBlueprint.scenes.map((s) => ({
        sceneId: s.sceneId,
        chapterLabel: s.chapterLabel,
        sceneType: s.sceneType,
        startSec: s.startSec,
        endSec: Math.max(s.startSec + 0.5, s.endSec),
        durationSec: Number(Math.max(0.5, s.endSec - s.startSec).toFixed(1)),
        singleFocusConcept: s.singleFocusConcept,
        shotAndCameraPath: s.shotAndCameraPath,
        chronologicalActionBeats: s.chronologicalActionBeats,
        physicsAndDirectionLocks: s.physicsAndDirectionLocks,
        visualPrompt: s.visualPrompt,
        negativePrompt: s.negativePrompt,
        onScreenTextOverlay: {
          topPill: s.topPill || undefined,
          heroText: s.heroText || undefined,
          captionLine: s.captionLine || undefined,
        },
        voiceoverLine: s.voiceoverLine,
        brollOrUiCue: s.brollOrUiCue,
        sfxCue: s.sfxCue,
        transitionOut: s.transitionOut,
      })),
      qualityGateChecklist: cartridge.visualAndVideoRules.qualityGateChecks,
      nativeGenerationReady: {
        supportedFutureProvider: "veo",
        status: "external_blueprint_v1",
      },
    };

    const compiledMarkdownBrief = compileVideoBlueprintMarkdown(
      specBase,
      vData.postPayload.title,
      input.topicTitle,
    );

    finalProductionSpec = { ...specBase, compiledMarkdownBrief };
    finalPostPayload = {
      title: vData.postPayload.title,
      abTitles: vData.postPayload.abTitles,
      mainBody: sanitized.cleaned,
      followUpComment: vData.postPayload.pinnedComment,
      hashtagsOrTags: vData.postPayload.hashtagsOrTags,
      funnelUrl: input.funnelUrl || input.siteUrl || null,
    };
  } else {
    // Static Visual / Vector Carousel / Editorial Essay Path
    const wantsVectorCarousel =
      cartridge.key === "linkedin_company" && subFormat.id === "vector_pdf_carousel";

    const systemPrompt = [
      `You are an elite 2027 ${cartridge.displayName} Strategist, Copywriter & Creative Director.`,
      `STRICT BRAND ISOLATION & ZERO FABRICATION LAW: Keep 100% of copy, boards, hashtags, alt text, and visual prompts strictly locked to ${brandName} (${domainLabel}), its exact industry, and its exact primary brand color (${brandHex}). NEVER leak unrelated SaaS/AI/SEO terminology or invent fake client counts/audit statistics not explicitly given in Site Brain, Knowledge Vault, or user's Proof Answers.`,
      `PLATFORM REALITY: ${cartridge.algorithm2027Summary}`,
      `MANDATORY RULES:\n- ${cartridge.algorithm2027Rules.join("\n- ")}`,
      `FORMATTING GUARDS: Link Rule: ${cartridge.formattingGuards.linkPlacementRule}. Extra: ${cartridge.formattingGuards.extraRules.join(" | ")}`,
      `VISUAL STANDARDS: Aspect ${cartridge.visualAndVideoRules.primaryAspectRatio} (${cartridge.visualAndVideoRules.dimensionsPx.width}x${cartridge.visualAndVideoRules.dimensionsPx.height}). Archetypes: ${cartridge.visualAndVideoRules.winningArchetypes.join(" | ")}. Anti-patterns: ${cartridge.visualAndVideoRules.hardAntiPatterns.join(" | ")}.`,
      `EXTERNAL AI IMAGE PROMPT TEMPLATE TO ADAPT: ${cartridge.visualAndVideoRules.externalPromptFormula}`,
      siteBrain ? formatSiteBrainSystemBlock(siteBrain) : "",
      vaultBlock,
      savedProfileRes.data?.platform_dna_json
        ? `SAVED PLATFORM BRAND DNA: ${JSON.stringify(savedProfileRes.data.platform_dna_json)}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const userPrompt = `Write the complete, publish-ready ${cartridge.displayName} (${subFormat.label}) deliverable AND its Companion Visual Production Card.
- Topic: ${input.topicTitle}
- Hook Angle: ${input.hookAngle || "N/A"}
- Destination URL: ${input.funnelUrl || input.siteUrl || "N/A"}
- Brand Name / Domain: ${brandName} (${domainLabel}) | Exact Primary Hex Lock: ${brandHex}
- Hard Brand Visual Constraints: ${hardConstraints.join("; ") || "None"}
- ${interviewBlock}
${wantsVectorCarousel ? "\nMANDATORY FOR LINKEDIN COMPANY CAROUSEL: Populate `vectorCarouselSlides` with 7 crisp slides (Slide 1 Hook <=22w, Slide 2 Reframe <=30w, Slides 3-6 Shifts <=45w each with actionBar & sourceCitation, Slide 7 Single-Focus CTA pill) AND include `founderRepostPrompt`." : ""}
${cartridge.key === "substack" && subFormat.id === "substack_note_batch_10" ? "\nMANDATORY FOR 10-NOTE BATCH: Populate `extraNotesBatch` with 10 link-free Notes (3 Short 45-65w, 5 Medium 110-145w, 2 Long Playbooks 180-210w), zero raw **bold**." : ""}
${cartridge.key === "medium" ? "\nMANDATORY FOR MEDIUM: ZERO Markdown tables, 90/10 Soft-CTA (0 links in opening 25%), populate `seoTitle` (<60c), `seoDescription` (<155c), `boardOrPublicationTargets` (6 Tier-1/Tier-2 publications), and `disclosureOrPolicyNote`." : ""}
${cartridge.key === "pinterest" ? "\nMANDATORY FOR PINTEREST: Pin Title <100c, Description 250-450c (NEVER >500c), 4-way keyword alignment across OCR hookOverlayText (<=8w), Title, Description, and boardOrPublicationTargets. NEVER invent 'UNLIMITED' or fake pricing badges." : ""}`;

    let sData: z.infer<typeof visualDraftOutputSchema>;
    if (isStudioAiConfigured()) {
      try {
        const llm = await generateStudioStructured({
          schema: visualDraftOutputSchema,
          schemaName: `social_visual_draft_${cartridge.key}`,
          profile: "fast",
          compact: true,
          maxOutputTokens,
          timeoutMs: isEditorial ? 16_000 : 14_000,
          deadline: AbortSignal.timeout(isEditorial ? 22_000 : 19_500),
          temperature: 0.45,
          systemPrompt,
          userPrompt,
        });
        sData = llm.data;
        modelUsed = llm.model || "studio-llm";
      } catch {
        sData = buildFallbackVisualDraft(
          cartridge,
          input.topicTitle,
          brandName,
          domainLabel,
          brandHex,
          wantsVectorCarousel,
          siteBrain,
        );
      }
    } else {
      sData = buildFallbackVisualDraft(
        cartridge,
        input.topicTitle,
        brandName,
        domainLabel,
        brandHex,
        wantsVectorCarousel,
        siteBrain,
      );
    }

    const sanitized = sanitizePlatformDraftText({
      platformKey: cartridge.key,
      subFormatId: subFormat.id,
      text: sData.postPayload.mainBody,
    });
    appliedFormatFixes = sanitized.appliedFixes;

    const aspectRatio = (
      cartridge.visualAndVideoRules.primaryAspectRatio === "9:16"
        ? "4:5"
        : cartridge.visualAndVideoRules.primaryAspectRatio
    ) as "4:5" | "2:3" | "1:1" | "16:9";

    const slides =
      sData.visualBlueprint.vectorCarouselSlides &&
      sData.visualBlueprint.vectorCarouselSlides.length >= 4
        ? sData.visualBlueprint.vectorCarouselSlides.map((sl) => ({
            slideNumber: sl.slideNumber,
            role: sl.role,
            eyebrowPill: sl.eyebrowPill || undefined,
            headline: sl.headline,
            statCallout: sl.statCallout || undefined,
            bodyLine: sl.bodyLine,
            actionBar: sl.actionBar || undefined,
            sourceCitation: sl.sourceCitation || undefined,
            ctaPillText: sl.ctaPillText || undefined,
          }))
        : undefined;

    const visualSpec: VisualProductionSpec = {
      schemaVersion: "2027.1",
      kind: slides ? "vector_pdf_carousel" : "static_image",
      platform: cartridge.key,
      aspectRatio,
      dimensionsPx: cartridge.visualAndVideoRules.dimensionsPx,
      archetype: sData.visualBlueprint.archetype,
      brandDnaLock: {
        primaryHex: brandHex,
        anchorBackdropHex: "#0B1226",
        secondarySurfaceRule:
          "Translucent Deep Indigo Glass rgba(11,18,38,0.58) + 1.5px rgba(255,255,255,0.28) hairline border + #FFFFFF text",
        accentHex: "#F5C451",
        domainWatermark: domainLabel,
        hardVisualConstraints: hardConstraints,
      },
      safeZones: {
        marginPx: cartridge.key === "linkedin_company" ? 84 : 72,
        dangerZones: [cartridge.visualAndVideoRules.safeZonesSummary],
      },
      externalAiImagePrompt: sData.visualBlueprint.externalAiImagePrompt,
      negativePrompt: sData.visualBlueprint.negativePrompt,
      vectorCarouselSlides: slides,
      qualityGateChecklist: cartridge.visualAndVideoRules.qualityGateChecks,
      nativeGenerationReady: {
        supportedFutureProvider: slides ? "vector_pdf" : "imagen",
        status: "external_prompt_v1",
      },
    };

    finalProductionSpec = visualSpec;
    finalPostPayload = {
      title: sData.postPayload.title,
      mainBody: sanitized.cleaned,
      followUpComment: sData.postPayload.followUpComment || null,
      hashtagsOrTags: sData.postPayload.hashtagsOrTags,
      altText: sData.postPayload.altText || null,
      boardOrPublicationTargets: sData.postPayload.boardOrPublicationTargets,
      seoTitle: sData.postPayload.seoTitle || null,
      seoDescription: sData.postPayload.seoDescription || null,
      founderRepostPrompt: sData.postPayload.founderRepostPrompt || null,
      extraNotesBatch: sData.postPayload.extraNotesBatch || null,
      disclosureOrPolicyNote: sData.postPayload.disclosureOrPolicyNote || null,
      funnelUrl: input.funnelUrl || input.siteUrl || null,
    };
  }

  // Consume 1 EXISTING monthly `social_post` credit cleanly!
  const consumed = await consumeStudioQuotaOrReject({
    userId: auth.userId,
    action: "social_post",
    domain: input.siteUrl || input.funnelUrl || null,
  });
  if (!consumed.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: consumed.reason || "QUOTA_EXCEEDED",
        error: consumed.message,
        quotaExceeded: true,
        upgradeTarget: consumed.upgradeTarget,
        used: consumed.used,
        limit: consumed.limit,
        periodEnd: consumed.periodEnd,
      },
      { status: consumed.httpStatus, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  // Compute an HONEST, UNBIASED live preview CA score right away (Zero Self-Dealing!)
  const gritPayload = verifyGritProvenanceToken(
    input.gritProvenanceToken,
    auth.userId,
  );
  const interviewWords = interviewValues.reduce((sum, v) => sum + countWords(v), 0);
  const interviewTurns = interviewValues.filter((v) => countWords(v) >= 12).length;
  const mergedHumanWords = interviewWords + (gritPayload?.humanWordCount || 0);
  const mergedTurns = interviewTurns + (gritPayload?.substantiveTurns || 0);
  const mainBodyText = String(finalPostPayload.mainBody || "");

  const initialCaPreview = computeContentAuthorityScore({
    platform: cartridge.key,
    publishedText: mainBodyText,
    initialAiDraft: mainBodyText,
    sourceOrigin: gritPayload ? "hybrid_studio_and_external" : "studio_social",
    humanWordCount: mergedHumanWords,
    substantiveTurns: mergedTurns,
    activeResearchMins: gritPayload?.activeResearchMins || 0,
    hasSignedProvenanceToken: Boolean(gritPayload),
    authorOAuthConnected: true,
    brandDnaAligned: true,
    mediaProvenance:
      !isVideoMode &&
      "vectorCarouselSlides" in finalProductionSpec &&
      finalProductionSpec.vectorCarouselSlides
        ? "brand_vector_carousel"
        : "none",
  });

  // Persist draft back onto the Idea Card if linked
  if (input.ideaId) {
    await auth.supabase
      .from("studio_social_post_ideas")
      .update({
        status: "drafted",
        draft_payload_json: {
          postPayload: finalPostPayload,
          productionSpec: finalProductionSpec,
          subFormatId: subFormat.id,
          mediaGate: subFormat.mediaGate,
          appliedFormatFixes,
          generatedAt: new Date().toISOString(),
        },
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.ideaId)
      .eq("user_id", auth.userId);
  }

  await logStudioUsageLedger({
    userId: auth.userId,
    siteId: input.siteId || null,
    domain: input.siteUrl || input.funnelUrl || siteBrain?.siteUrl || null,
    actionType: isVideoMode ? "social_video_blueprint_draft" : "social_strategist_draft",
    model: modelUsed,
    planTier: snapshot.planTier,
    periodKey: snapshot.periodKey,
    estimatedUsdMicros: isVideoMode ? 3200 : isEditorial ? 2600 : 1500,
  });

  return NextResponse.json(
    {
      ok: true,
      platformKey: cartridge.key,
      subFormatId: subFormat.id,
      mediaGate: subFormat.mediaGate,
      directPublishProvider: cartridge.directPublishProvider,
      usedFallback: modelUsed === "deterministic-fallback",
      postPayload: finalPostPayload,
      productionSpec: finalProductionSpec,
      appliedFormatFixes,
      initialCaPreview,
      mergedEffortSeed: {
        humanWordCount: mergedHumanWords,
        substantiveTurns: mergedTurns,
        activeResearchMins: gritPayload?.activeResearchMins || 0,
        hasSignedProvenanceToken: Boolean(gritPayload),
      },
      quota: {
        used: consumed.used,
        limit: consumed.limit,
        remaining: consumed.remaining,
      },
    },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
  } catch (err) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error
        ? `Social draft generation interrupted: ${err.message}`
        : "Social draft generation temporarily unavailable. Please retry.",
      503,
      { retryable: true, retryAfterSec: 5 },
    );
  } finally {
    await releaseSocialInFlightLock(auth.userId, lockScope);
  }
}

function deriveNicheHashtags(
  topic: string,
  brandName: string,
  siteBrain: SiteBrainContext | null,
): string[] {
  const rawTokens = `${siteBrain?.niche || ""} ${topic} ${brandName}`
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !/^(this|that|with|from|your|into|about|guide|tips|2026|2027)$/i.test(w));
  const unique: string[] = [];
  for (const t of rawTokens) {
    const tag = `#${t.charAt(0).toUpperCase()}${t.slice(1).toLowerCase()}`;
    if (!unique.includes(tag)) unique.push(tag);
    if (unique.length >= 3) break;
  }
  return unique.length > 0 ? unique : ["#Strategy", "#Checklist", "#Guide"];
}

function buildFallbackVisualDraft(
  cartridge: ReturnType<typeof getPlatformCartridge>,
  topic: string,
  brandName: string,
  domain: string,
  brandHex: string,
  wantsCarousel: boolean,
  siteBrain: SiteBrainContext | null,
): z.infer<typeof visualDraftOutputSchema> {
  const niche = (siteBrain?.niche || topic).trim();
  const hashtags = deriveNicheHashtags(topic, brandName, siteBrain);
  const nicheBoard = siteBrain?.verifiedPillars?.[0] || `${niche} Guides`;
  return {
    postPayload: {
      title: topic,
      mainBody: `Many people approach ${topic} without a clear step-by-step plan and run into avoidable roadblocks.\n\nAt ${brandName}, breaking ${topic} into concrete, verifiable steps makes every decision clearer:\n1. Clarify your exact eligibility, scope, or goal before starting.\n2. Verify every required document or input against official criteria.\n3. Follow a structured timeline instead of rushing at the last minute.\n\nWhat is the biggest question you still have about ${topic}?`,
      followUpComment: `Full guide & resources: https://${domain}`,
      hashtagsOrTags: hashtags,
      altText: `Editorial visual card summarizing 3 practical steps for ${topic} by ${brandName}.`,
      boardOrPublicationTargets:
        cartridge.key === "medium"
          ? ["The Startup", "Better Advice", "Illumination", "Entrepreneur's Handbook"]
          : [nicheBoard, `${topic.slice(0, 42)} Checklist`],
      seoTitle: topic.slice(0, 58),
      seoDescription: `Practical step-by-step breakdown of ${topic} from ${brandName}.`.slice(0, 152),
      founderRepostPrompt: wantsCarousel
        ? `We broke down the exact ${topic} framework our team walks clients through — Slide 4 highlights the step most people overlook.`
        : null,
      extraNotesBatch: null,
      disclosureOrPolicyNote:
        cartridge.key === "medium"
          ? "Edit in your own voice and disclose any AI-assisted visuals per Medium's Partner Program guidelines."
          : null,
    },
    visualBlueprint: {
      archetype: cartridge.visualAndVideoRules.winningArchetypes[0] || "High-Contrast Editorial Card",
      eyebrowText: "PRACTICAL GUIDE",
      hookOverlayText: topic.split(/\s+/).slice(0, 7).join(" "),
      externalAiImagePrompt: cartridge.visualAndVideoRules.externalPromptFormula
        .replace(/\{\{TOPIC\}\}/g, topic)
        .replace(/\{\{HOOK_TEXT\}\}/g, topic.split(/\s+/).slice(0, 6).join(" "))
        .replace(/\{\{BRAND_HEX\}\}/g, brandHex)
        .replace(/\{\{ACCENT_HEX\}\}/g, "#F5C451")
        .replace(/\{\{ASPECT_RATIO\}\}/g, cartridge.visualAndVideoRules.primaryAspectRatio)
        .replace(/\{\{ARCHETYPE\}\}/g, cartridge.visualAndVideoRules.winningArchetypes[0] || "High-Contrast Editorial Poster")
        .replace(/\{\{EYEBROW_TEXT\}\}/g, "STEP-BY-STEP GUIDE")
        .replace(/\{\{CTA_TEXT\}\}/g, "SAVE THIS CHECKLIST")
        .replace(/\{\{DOMAIN_WATERMARK\}\}/g, domain.toUpperCase()),
      negativePrompt: cartridge.visualAndVideoRules.negativeConstraints.join(" "),
      vectorCarouselSlides: wantsCarousel
        ? [
            { slideNumber: 1, role: "hook", eyebrowPill: "PRACTICAL GUIDE", headline: topic.slice(0, 64), statCallout: null, bodyLine: `A clear, structured breakdown of ${topic} from ${brandName}.`, actionBar: null, sourceCitation: brandName, ctaPillText: null },
            { slideNumber: 2, role: "reframe", eyebrowPill: "THE REAL CHALLENGE", headline: "Clarity beats guesswork every time.", statCallout: null, bodyLine: "Most delays happen because key requirements are checked too late in the process.", actionBar: "Swipe for the 4 practical steps", sourceCitation: null, ctaPillText: null },
            { slideNumber: 3, role: "shift", eyebrowPill: "STEP 01", headline: "Audit requirements before starting", statCallout: null, bodyLine: "List every prerequisite, deadline, and decision point upfront in one place.", actionBar: "Action: Review your baseline checklist first", sourceCitation: brandName, ctaPillText: null },
            { slideNumber: 4, role: "shift", eyebrowPill: "STEP 02", headline: "Prepare verified supporting proof", statCallout: null, bodyLine: "Organize clear documentation and real examples before moving forward.", actionBar: "Action: Double-check official criteria", sourceCitation: brandName, ctaPillText: null },
            { slideNumber: 5, role: "shift", eyebrowPill: "STEP 03", headline: "Avoid the most common bottlenecks", statCallout: null, bodyLine: "Build buffer time around external review stages and verification steps.", actionBar: "Action: Map milestones backwards from your goal", sourceCitation: brandName, ctaPillText: null },
            { slideNumber: 6, role: "proof", eyebrowPill: "STEP 04", headline: "Review everything with an expert lens", statCallout: null, bodyLine: "A focused final check prevents avoidable rejections and saves weeks.", actionBar: "Action: Run a final pre-submission review", sourceCitation: domain, ctaPillText: null },
            { slideNumber: 7, role: "cta", eyebrowPill: "NEXT STEP", headline: `Get clear guidance on ${topic.slice(0, 38)}.`, statCallout: null, bodyLine: `Explore the full guide and resources at ${domain}.`, actionBar: null, sourceCitation: `${brandName} · ${domain}`, ctaPillText: "See the full guide in caption →" },
          ]
        : null,
    },
  };
}

function buildFallbackVideoDraft(
  platformLabel: string,
  topic: string,
  brandName: string,
  domain: string,
  brandHex: string,
  isLongForm: boolean,
  siteBrain: SiteBrainContext | null,
): z.infer<typeof videoDraftOutputSchema> {
  const hashtags = deriveNicheHashtags(topic, brandName, siteBrain);
  return {
    postPayload: {
      title: `${topic} — Step-by-Step Guide`.slice(0, 65),
      abTitles: [
        `The Most Common ${topic} Mistake to Avoid`,
        `${topic}: What You Need to Know First`,
      ],
      mainBody: `Most setbacks with ${topic} happen when one key requirement gets overlooked early.\n\nWatch the exact step-by-step walkthrough from ${brandName} so you can plan with confidence.\n\nFull checklist & resources: https://${domain}`,
      pinnedComment: `What is your biggest question about ${topic} right now? Full checklist at https://${domain}`,
      hashtagsOrTags: hashtags,
    },
    videoBlueprint: {
      targetDurationSec: isLongForm ? 360 : 42,
      voiceProfile: "Clear, authoritative, helpful peer narrator with tight pacing and zero dead air >0.25s",
      visualStyleAnchor: `Clean modern editorial studio aesthetic (#090E1C) accented strictly with ${brandName}'s primary brand color (${brandHex}) and crisp natural lighting`,
      protagonistOrMascotLock: `Approachable specialist from ${brandName} at a clean modern desk with subtle ${brandHex} brand accents`,
      fullVoiceoverScript: `Before you start ${topic}, pause and check this one step first. Most delays happen when people jump straight in without verifying the core criteria. Here is the 3-step checklist we recommend at ${brandName}: first, confirm your exact eligibility and goals; second, prepare every supporting detail in order; third, review your timeline before submitting.`,
      thumbnailBoldOverlay: "CHECK THIS FIRST",
      thumbnailCoverRule: "Capture peak visual clarity from seconds 1.5–2.5 centered inside 4:5/1:1 grid safe zone",
      thumbnailPrompt: `High-contrast ${isLongForm ? "16:9" : "9:16"} editorial frame illustrating ${topic} with a clear side-by-side mistake vs. verified checklist contrast using ${brandHex} accents. Clean composition with negative space for a 3-word bold overlay.`,
      thumbnailOffsetMs: 8200,
      scenes: [
        {
          sceneId: "S01_hook",
          chapterLabel: "HOOK (0–3s)",
          sceneType: "ai_video_clip",
          startSec: 0,
          endSec: 3.5,
          singleFocusConcept: `Immediate visual tension illustrating the #1 avoidable mistake in ${topic}`,
          shotAndCameraPath: "Medium over-the-shoulder push-in onto clean desk and checklist screen facing the presenter",
          chronologicalActionBeats: ["0.0–1.5s: Presenter highlights a commonly missed requirement on a crisp checklist.", "1.5–3.5s: Smooth transition cue to the structured 3-step solution."],
          physicsAndDirectionLocks: ["Screen and documents face the presenter naturally (never reversed)."],
          visualPrompt: `Clean modern editorial shot with subtle ${brandHex} accent lighting, specialist reviewing a clear checklist related to ${topic} at a minimalist desk, crisp natural depth of field. No embedded text, no watermarks.`,
          negativePrompt: "reversed laptop screen, extra fingers, garbled text, unrelated logos, clutter",
          topPill: "BEFORE YOU START",
          heroText: "AVOID THIS DELAY",
          captionLine: `Before you start ${topic}, check this one step first.`,
          voiceoverLine: `Before you start ${topic}, pause and check this one step first.`,
          brollOrUiCue: `Clean checklist card illustrating ${topic}`,
          sfxCue: "0.05s crisp tap + subtle transition whoosh",
          transitionOut: "Clean cut into Step 1",
        },
        {
          sceneId: "S02_bridge",
          chapterLabel: "FREEZE BRIDGE",
          sceneType: "freeze_bridge",
          startSec: 3.5,
          endSec: 5.0,
          singleFocusConcept: "Curiosity bridge card framing the real shift",
          shotAndCameraPath: "Shutter-flash freeze -> 65% tilted card over #090E1C dark canvas",
          chronologicalActionBeats: ["3.5–5.0s: Freeze frame tilts cleanly as curiosity stamp pops in."],
          physicsAndDirectionLocks: ["Zero ghost frames on incoming cut."],
          visualPrompt: `Clean obsidian #090E1C graphic backdrop with subtle ${brandHex} volumetric glow and crisp glass card border. Text-free background plate.`,
          negativePrompt: "abstract floating crystals, neon clutter, garbled text",
          topPill: "THE REAL SHIFT",
          heroText: "WHAT ACTUALLY WORKS",
          captionLine: "Here is what actually works in 2027.",
          voiceoverLine: "Here is what actually works in 2027.",
          brollOrUiCue: "Bordered freeze-frame story card",
          sfxCue: "Camera shutter snap + bright upward whoosh",
          transitionOut: "0.2s whip-reveal upward",
        },
        {
          sceneId: "S03_step_walkthrough",
          chapterLabel: "STEP-BY-STEP WALKTHROUGH",
          sceneType: "3d_ui_walkthrough",
          startSec: 5.0,
          endSec: 12.0,
          singleFocusConcept: `Clear 3-step visual breakdown of ${topic} tailored to ${brandName}'s audience`,
          shotAndCameraPath: "100% uncropped establishing float (2s) -> C2 quintic dolly-in zoom 1.8x -> fluid pan",
          chronologicalActionBeats: ["5.0–7.0s: Clean overview checklist floats smoothly.", "7.0–12.0s: Smooth dolly-in highlighting the exact 3 required steps in order."],
          physicsAndDirectionLocks: ["1:1 pixel aspect ratio locked; zero frozen static frames."],
          visualPrompt: `Modern dark-glass visual card showcase floating in obsidian #090E1C space with crisp ${brandHex} lighting, smooth oil-damped gimbal dolly-in. No garbled AI text.`,
          negativePrompt: "stretched UI, static frozen frame, unrelated third-party logos",
          topPill: "THE 3-STEP CHECKLIST",
          heroText: "VERIFY BEFORE YOU START",
          captionLine: `Follow these 3 checks for ${topic} before moving forward.`,
          voiceoverLine: `First, confirm your exact criteria; second, organize every supporting document; third, double-check your timeline.`,
          brollOrUiCue: `${brandName} clean step-by-step checklist visual`,
          sfxCue: "Soft glass chime + tactile tick",
          transitionOut: "0.35s smooth quintic dissolve",
        },
        {
          sceneId: "S04_cta",
          chapterLabel: "PAYOFF & CTA",
          sceneType: "3d_logo_outro",
          startSec: 12.0,
          endSec: 16.0,
          singleFocusConcept: `Clean ${brandName} brand emblem + next-step resource reveal`,
          shotAndCameraPath: "Centered smooth dolly-out revealing clean brand badge",
          chronologicalActionBeats: ["12.0–14.0s: Key takeaway summary locks in cleanly.", `14.0–16.0s: Clean ${brandName} emblem + ${domain} reveal.`],
          physicsAndDirectionLocks: ["Standalone logo appears strictly here on final CTA."],
          visualPrompt: `Minimalist luxury dark-glass outro card on #090E1C with refined ${brandHex} and emerald #10B981 backlight glow. Text-free plate for clean vector logo composite.`,
          negativePrompt: "cluttered multi-button webpage, garbled URL text",
          topPill: "NEXT STEP",
          heroText: domain.toUpperCase(),
          captionLine: `Explore the full guide at ${domain}.`,
          voiceoverLine: `Get the full step-by-step checklist and guidance at ${domain}.`,
          brollOrUiCue: `${brandName} official logo + clean CTA card`,
          sfxCue: "Subtle confirmation chime",
          transitionOut: "Clean seamless loop to S01",
        },
      ],
    },
  };
}
