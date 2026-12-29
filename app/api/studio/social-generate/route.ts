import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
  checkStudioModuleAccess,
  checkStudioQuotaAvailable,
  consumeStudioQuotaOrReject,
  enforceSocialChannelAllowance,
  getStudioQuotaSnapshotForUser,
} from "@/lib/billing/studio-entitlements.server";
import { studioErrorResponse } from "@/lib/studio/security-guard.server";
import { moderateStudioInput } from "@/lib/safety/content-moderation.server";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SOCIAL_PLATFORM_KEYS,
  buildPlatformSystemPrompt,
  buildPlatformUserPrompt,
  formatStructuredPayloadToText,
  type SocialPromptArticleContext,
  type StructuredSocialPayload,
  type StudioSocialPlatformKey,
} from "@/lib/studio/social-prompts";
import { buildDeterministicFallback } from "@/lib/studio/social-deterministic";
import {
  checkStudioRateLimit,
  generateStudioStructured,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";
import {
  formatSiteBrainSystemBlock,
  loadCanonicalSiteBrain,
} from "@/lib/studio/site-brain.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import {
  formatSelectiveVaultPromptBlock,
  retrieveSelectiveBrandKnowledge,
} from "@/lib/studio/knowledge-vault.server";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

// ============================================================================
// 1. REQUEST SCHEMA
// ============================================================================

const requestSchema = z.object({
  platform: z.enum(STUDIO_SOCIAL_PLATFORM_KEYS),
  title: z.string().trim().min(2).max(300),
  primaryKeyword: z.string().trim().max(160).optional(),
  summary: z.string().trim().max(2500).optional(),
  keyTakeaways: z.array(z.string().trim().max(400)).max(10).optional(),
  sectionHeadings: z.array(z.string().trim().max(240)).max(14).optional(),
  canonicalUrl: z.string().trim().max(600).optional(),
  siteId: z.string().trim().max(120).optional(),
  brandName: z.string().trim().max(160).optional(),
  audience: z.string().trim().max(240).optional(),
  tone: z.string().trim().max(120).optional(),
  angleNote: z.string().trim().max(400).optional(),
});

// ============================================================================
// 2. PER-PLATFORM STRICT ZOD OUTPUT SCHEMAS
// ============================================================================

const feedVariationSchema = z.object({
  angleLabel: z.string().min(2).max(80),
  hook: z.string().min(4).max(500),
  body: z.string().min(10).max(3000),
  cta: z.string().min(4).max(400),
  hashtags: z.array(z.string().max(60)).max(6).default([]),
  fullText: z.string().min(10).max(4000),
});

const linkedInOutputSchema = z.object({
  platform: z.literal("LinkedIn"),
  variations: z.array(feedVariationSchema).min(1).max(3),
  carouselSlides: z
    .array(
      z.object({
        slideNumber: z.number().int().min(1).max(12),
        headline: z.string().min(2).max(140),
        body: z.string().min(4).max(400),
      }),
    )
    .min(3)
    .max(10),
  nativeVideoCaption: z.string().min(10).max(2000),
  firstComment: z.string().min(4).max(800),
});

const facebookOutputSchema = z.object({
  platform: z.literal("Facebook"),
  variations: z.array(feedVariationSchema).min(1).max(3),
  firstCommentLink: z.string().min(4).max(600),
  visualCardIdea: z.string().min(4).max(400),
});

const instagramOutputSchema = z.object({
  platform: z.literal("Instagram"),
  variations: z.array(feedVariationSchema).min(1).max(3),
  carouselSlideHeadlines: z.array(z.string().max(140)).min(3).max(10),
  altText: z.string().min(5).max(200),
  dmSharePrompt: z.string().min(5).max(240),
});

const xOutputSchema = z.object({
  platform: z.literal("X"),
  threadPosts: z.array(z.string().min(5).max(320)).min(3).max(10),
  standalonePosts: z.array(feedVariationSchema).min(1).max(3),
  replyLinkPost: z.string().min(4).max(320),
});

const threadsOutputSchema = z.object({
  platform: z.literal("Threads"),
  variations: z.array(feedVariationSchema).min(1).max(3),
  topicTag: z.string().min(2).max(60),
  selfReplyFollowUp: z.string().min(4).max(520),
  visualPairingCue: z.string().min(4).max(300),
});

const pinterestOutputSchema = z.object({
  platform: z.literal("Pinterest"),
  variations: z
    .array(
      z.object({
        angleLabel: z.string().min(2).max(80),
        pinTitle: z.string().min(10).max(120),
        pinDescription: z.string().min(30).max(600),
        boardName: z.string().min(2).max(80),
        boardDescription: z.string().min(10).max(350),
        altText: z.string().min(5).max(160),
        tags: z.array(z.string().max(50)).min(2).max(10),
        visualOverlay: z.object({
          topKicker: z.string().max(60),
          mainHeadline: z.string().min(4).max(100),
          bulletPoints: z.array(z.string().max(120)).min(2).max(5),
          ctaBar: z.string().max(80),
        }),
      }),
    )
    .min(1)
    .max(3),
});

const redditOutputSchema = z.object({
  platform: z.literal("Reddit"),
  variations: z
    .array(
      z.object({
        angleLabel: z.string().min(2).max(80),
        targetSubreddits: z.array(z.string().max(60)).min(1).max(6),
        suggestedFlair: z.string().max(60).default("Discussion"),
        postTitle: z.string().min(10).max(300),
        tldr: z.string().min(10).max(500),
        body: z.string().min(30).max(4000),
        discussionQuestion: z.string().min(6).max(300),
        softLinkComment: z.string().min(6).max(800),
      }),
    )
    .min(1)
    .max(3),
});

const quoraOutputSchema = z.object({
  platform: z.literal("Quora"),
  variations: z
    .array(
      z.object({
        angleLabel: z.string().min(2).max(80),
        targetQuestion: z.string().min(10).max(240),
        directAnswerLead: z.string().min(15).max(600),
        structuredBody: z.string().min(30).max(3500),
        softResourceMention: z.string().min(6).max(500),
      }),
    )
    .min(1)
    .max(3),
});

const youtubeOutputSchema = z.object({
  platform: z.literal("YouTube"),
  abTitles: z.array(z.string().min(8).max(100)).min(2).max(4),
  longFormScript: z.object({
    estimatedDuration: z.string().max(40),
    hook0to30s: z.string().min(20).max(1200),
    chapters: z
      .array(
        z.object({
          timestamp: z.string().max(20),
          heading: z.string().min(2).max(120),
          spokenScript: z.string().min(20).max(2000),
          visualCue: z.string().min(4).max(300),
        }),
      )
      .min(3)
      .max(8),
    recapAndCta: z.string().min(10).max(800),
  }),
  shortFormScript: z.object({
    hook0to3s: z.string().min(6).max(300),
    beats: z.array(z.string().min(6).max(300)).min(2).max(6),
    loopCta: z.string().min(6).max(300),
  }),
  description: z.object({
    aboveFoldHook: z.string().min(10).max(400),
    primaryLinkLine: z.string().min(4).max(300),
    inThisVideoBullets: z.array(z.string().max(180)).min(2).max(8),
    timestamps: z.array(z.string().max(120)).min(2).max(10),
    exploreLinks: z.array(z.string().max(200)).max(6).default([]),
    commentQuestion: z.string().min(6).max(240),
    subscribeCta: z.string().min(6).max(240),
    hashtags: z.array(z.string().max(50)).max(6).default([]),
    compiledText: z.string().min(30).max(5000),
  }),
  thumbnailConcept: z.object({
    boldTextOverlay: z.string().min(2).max(60),
    visualLayoutCue: z.string().min(6).max(300),
  }),
  tags: z.array(z.string().max(50)).min(4).max(20),
  pinnedComment: z.string().min(6).max(500),
});

const tiktokOutputSchema = z.object({
  platform: z.literal("TikTok"),
  hookVariants: z
    .array(
      z.object({
        style: z.enum(["Result-First", "Mistake-Warning", "Contrarian"]),
        spokenHook: z.string().min(6).max(260),
        onScreenText: z.string().min(3).max(120),
      }),
    )
    .min(2)
    .max(3),
  script30to60s: z
    .array(
      z.object({
        timeRange: z.string().max(20),
        spokenLine: z.string().min(6).max(500),
        onScreenText: z.string().min(2).max(120),
        shotCue: z.string().min(4).max(200),
      }),
    )
    .min(3)
    .max(7),
  caption: z.string().min(10).max(1200),
  hashtags: z.array(z.string().max(50)).min(2).max(6),
  pinnedComment: z.string().min(6).max(300),
  soundVibe: z.string().min(3).max(120),
});

const emailOutputSchema = z.object({
  platform: z.literal("Email"),
  abSubjectLines: z.array(z.string().min(6).max(100)).min(2).max(4),
  previewText: z.string().min(10).max(140),
  variations: z
    .array(
      z.object({
        angleLabel: z.string().min(2).max(80),
        openingHook: z.string().min(10).max(600),
        body: z.string().min(30).max(3500),
        ctaLabel: z.string().min(3).max(100),
        psLine: z.string().min(6).max(300),
      }),
    )
    .min(1)
    .max(3),
});

// ============================================================================
// 4. SCHEMA LOOKUP & ROUTE HANDLER
// ============================================================================

function getSchemaForPlatform(platform: StudioSocialPlatformKey): z.ZodTypeAny {
  switch (platform) {
    case "LinkedIn":
      return linkedInOutputSchema;
    case "Facebook":
      return facebookOutputSchema;
    case "Instagram":
      return instagramOutputSchema;
    case "X":
      return xOutputSchema;
    case "Threads":
      return threadsOutputSchema;
    case "Pinterest":
      return pinterestOutputSchema;
    case "Reddit":
      return redditOutputSchema;
    case "Quora":
      return quoraOutputSchema;
    case "YouTube":
      return youtubeOutputSchema;
    case "TikTok":
      return tiktokOutputSchema;
    case "Email":
      return emailOutputSchema;
  }
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  try {
    const limit = await checkStudioRateLimit(request, "studio-social-generate", {
      dailyLimit: 200,
      burstLimit: 25,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Social generation rate limit reached. Retry in a moment." },
        { status: 429 },
      );
    }

    const input = requestSchema.parse(await request.json());

    const moderation = moderateStudioInput({
      texts: [input.title, input.primaryKeyword, input.summary, input.angleNote],
      route: "/api/studio/social-generate",
      userId: auth.userId,
    });
    if (!moderation.allowed) {
      return NextResponse.json(
        { ok: false, code: moderation.code, error: moderation.message },
        { status: 422 },
      );
    }

    if (input.platform === "Email") {
      const snap = await getStudioQuotaSnapshotForUser(auth.userId);
      if (snap.enforcementEnabled) {
        const modCheck = checkStudioModuleAccess(snap.planTier, "email_newsletter");
        if (!modCheck.allowed) {
          return NextResponse.json(
            { ok: false, code: "PLAN_UPGRADE_REQUIRED", error: modCheck.message, upgradeTarget: modCheck.requiredTier },
            { status: 403 },
          );
        }
      }
      const newsletterQuota = await checkStudioQuotaAvailable({
        userId: auth.userId,
        action: "newsletter",
        domain: input.canonicalUrl || null,
      });
      if (!newsletterQuota.allowed) {
        return NextResponse.json(
          { ok: false, code: newsletterQuota.reason || "QUOTA_EXCEEDED", error: newsletterQuota.message, quotaExceeded: true, upgradeTarget: newsletterQuota.upgradeTarget, used: newsletterQuota.used, limit: newsletterQuota.limit, periodEnd: newsletterQuota.periodEnd },
          { status: newsletterQuota.httpStatus },
        );
      }
    } else {
      const socialQuota = await checkStudioQuotaAvailable({
        userId: auth.userId,
        action: "social_post",
        domain: input.canonicalUrl || null,
      });
      if (!socialQuota.allowed) {
        return NextResponse.json(
          { ok: false, code: socialQuota.reason || "QUOTA_EXCEEDED", error: socialQuota.message, quotaExceeded: true, upgradeTarget: socialQuota.upgradeTarget, used: socialQuota.used, limit: socialQuota.limit, periodEnd: socialQuota.periodEnd },
          { status: socialQuota.httpStatus },
        );
      }
      const channelCheck = await enforceSocialChannelAllowance({
        userId: auth.userId,
        platform: input.platform,
      });
      if (!channelCheck.allowed) {
        return NextResponse.json(
          { ok: false, code: "SOCIAL_CHANNEL_LOCKED", error: channelCheck.message, upgradeTarget: channelCheck.upgradeTarget, selectedChannels: channelCheck.selectedChannels, maxChannels: channelCheck.maxChannels },
          { status: 403 },
        );
      }
    }
    const consumeAction = input.platform === "Email" ? "newsletter" : "social_post";
    const context: SocialPromptArticleContext = {
      title: input.title,
      primaryKeyword: input.primaryKeyword,
      summary: input.summary,
      keyTakeaways: input.keyTakeaways,
      sectionHeadings: input.sectionHeadings,
      canonicalUrl: input.canonicalUrl,
      brandName: input.brandName,
      audience: input.audience,
      tone: input.tone,
      angleNote: input.angleNote,
    };

    if (!isStudioAiConfigured()) {
      const consumed = await consumeStudioQuotaOrReject({
        userId: auth.userId,
        action: consumeAction,
        domain: input.canonicalUrl || null,
      });
      if (!consumed.allowed) {
        return NextResponse.json(
          { ok: false, code: consumed.reason || "QUOTA_EXCEEDED", error: consumed.message, quotaExceeded: true, upgradeTarget: consumed.upgradeTarget, used: consumed.used, limit: consumed.limit, periodEnd: consumed.periodEnd },
          { status: consumed.httpStatus },
        );
      }
      const fallback = buildDeterministicFallback(input.platform, context);
      return NextResponse.json({
        ok: true,
        platform: input.platform,
        source: "deterministic-fallback" as const,
        payload: fallback,
        legacyText: formatStructuredPayloadToText(fallback, 0),
      });
    }

    try {
      const schema = getSchemaForPlatform(input.platform);
      const maxOutputTokens =
        input.platform === "YouTube"
          ? 4200
          : input.platform === "TikTok" || input.platform === "Pinterest"
            ? 2800
            : 2600;

      const socialSiteBrain = input.siteId || input.canonicalUrl || input.brandName
        ? await loadCanonicalSiteBrain({
            supabase: auth.supabase,
            userId: auth.userId,
            siteId: input.siteId,
            siteUrl: input.canonicalUrl,
            fallback: {
              siteName: input.brandName,
              audience: input.audience,
            },
          }).catch(() => null)
        : null;

      let socialVaultBlock = "";
      const socialVaultSiteId =
        input.siteId ||
        (socialSiteBrain?.siteId && socialSiteBrain.siteId !== "studio-site"
          ? socialSiteBrain.siteId
          : "");
      if (socialVaultSiteId) {
        const snap = await getStudioQuotaSnapshotForUser(auth.userId).catch(() => null);
        const policy = snap ? STUDIO_PLAN_POLICIES[snap.planTier] : null;
        const canCrossSync =
          !snap?.enforcementEnabled || Boolean(policy?.features.knowledgeVaultCrossStudioSync);
        if (canCrossSync) {
          const chunks = await retrieveSelectiveBrandKnowledge({
            supabase: auth.supabase,
            userId: auth.userId,
            siteId: socialVaultSiteId,
            queryText: `${input.title} ${input.primaryKeyword || ""}`.slice(0, 320),
            matchCount: 2,
            minSimilarity: 0.44,
            useVector: Boolean(policy?.features.knowledgeVaultHybridVectorRag ?? true),
            useServiceRoleRpc: false,
          }).catch(() => []);
          if (chunks.length > 0) {
            socialVaultBlock = formatSelectiveVaultPromptBlock({
              chunks,
              maxTokens: 500,
              mode: "social",
            }).promptBlock;
          }
        }
      }

      const baseSystemPrompt = buildPlatformSystemPrompt(input.platform);
      const groundedSystemPrompt = [
        baseSystemPrompt,
        socialSiteBrain ? formatSiteBrainSystemBlock(socialSiteBrain) : "",
        socialVaultBlock,
      ]
        .filter(Boolean)
        .join("\n\n");

      const { data } = await generateStudioStructured({
        schema,
        schemaName: `studio_social_${input.platform.toLowerCase()}`,
        maxOutputTokens,
        timeoutMs: 26_000,
        deadline: AbortSignal.timeout(32_000),
        temperature: 0.45,
        systemPrompt: groundedSystemPrompt,
        userPrompt: buildPlatformUserPrompt(input.platform, context),
      });

      const consumed = await consumeStudioQuotaOrReject({
        userId: auth.userId,
        action: consumeAction,
        domain: input.canonicalUrl || null,
      });
      if (!consumed.allowed) {
        return NextResponse.json(
          { ok: false, code: consumed.reason || "QUOTA_EXCEEDED", error: consumed.message, quotaExceeded: true, upgradeTarget: consumed.upgradeTarget, used: consumed.used, limit: consumed.limit, periodEnd: consumed.periodEnd },
          { status: consumed.httpStatus },
        );
      }

      const payload = data as StructuredSocialPayload;
      return NextResponse.json({
        ok: true,
        platform: input.platform,
        source: "ai" as const,
        payload,
        legacyText: formatStructuredPayloadToText(payload, 0),
      });
    } catch {
      const consumed = await consumeStudioQuotaOrReject({
        userId: auth.userId,
        action: consumeAction,
        domain: input.canonicalUrl || null,
      });
      if (!consumed.allowed) {
        return NextResponse.json(
          { ok: false, code: consumed.reason || "QUOTA_EXCEEDED", error: consumed.message, quotaExceeded: true, upgradeTarget: consumed.upgradeTarget, used: consumed.used, limit: consumed.limit, periodEnd: consumed.periodEnd },
          { status: consumed.httpStatus },
        );
      }
      const fallback = buildDeterministicFallback(input.platform, context);
      return NextResponse.json({
        ok: true,
        platform: input.platform,
        source: "deterministic-fallback" as const,
        payload: fallback,
        legacyText: formatStructuredPayloadToText(fallback, 0),
      });
    }
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not generate platform-native social content.",
      },
      { status: 400 },
    );
  }
}
