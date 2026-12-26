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
// 3. DETERMINISTIC PLATFORM-NATIVE FALLBACK BUILDER
// ============================================================================

function toNicheTag(raw: string): string {
  const cleaned = raw
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");
  return cleaned ? `#${cleaned}` : "#ContentStrategy";
}

function buildDeterministicFallback(
  platform: StudioSocialPlatformKey,
  ctx: SocialPromptArticleContext,
): StructuredSocialPayload {
  const title = ctx.title.trim();
  const kw = (ctx.primaryKeyword || title).trim();
  const url = ctx.canonicalUrl || "https://doitwithai.tools";
  const brand = ctx.brandName || "Do It With AI Tools";
  const bullets =
    ctx.keyTakeaways && ctx.keyTakeaways.length > 0
      ? ctx.keyTakeaways.slice(0, 4)
      : ctx.sectionHeadings && ctx.sectionHeadings.length > 0
        ? ctx.sectionHeadings.slice(0, 4)
        : [
            `Audit your current ${kw} baseline before making changes`,
            `Prioritize high-impact fixes that readers notice immediately`,
            `Structure clear proof points and actionable next steps`,
            `Review live results and iterate based on real engagement`,
          ];
  const primaryTag = toNicheTag(kw);

  switch (platform) {
    case "LinkedIn": {
      const text1 = `Most teams overcomplicate ${kw}.\n\nHere is the 4-step workflow we use instead:\n\n${bullets.map((b, i) => `${i + 1}/ ${b}`).join("\n")}\n\nWhich step slows your team down most right now?\n\n${primaryTag} #ContentStrategy #DigitalMarketing`;
      const text2 = `We reviewed what actually moves the needle on ${kw}.\n\nThe biggest gap isn't tools—it's execution clarity.\n\n• ${bullets.join("\n• ")}\n\nFull breakdown linked in the first comment.\n\n${primaryTag} #SEO #Growth`;
      const text3 = `Unpopular take on ${kw}:\n\nPublishing more without fixing structure rarely works.\n\nStart with this quick checklist:\n${bullets.map((b) => `→ ${b}`).join("\n")}\n\nSave this for your next sprint.\n\n${primaryTag} #ContentMarketing`;
      return {
        platform: "LinkedIn",
        variations: [
          {
            angleLabel: "Practitioner Breakdown",
            hook: `Most teams overcomplicate ${kw}.`,
            body: bullets.map((b, i) => `${i + 1}/ ${b}`).join("\n"),
            cta: "Which step slows your team down most right now?",
            hashtags: [primaryTag, "#ContentStrategy", "#DigitalMarketing"],
            fullText: text1,
          },
          {
            angleLabel: "Story / Mistake Lesson",
            hook: `We reviewed what actually moves the needle on ${kw}.`,
            body: `• ${bullets.join("\n• ")}`,
            cta: "Full breakdown linked in the first comment.",
            hashtags: [primaryTag, "#SEO", "#Growth"],
            fullText: text2,
          },
          {
            angleLabel: "Contrarian Checklist",
            hook: `Unpopular take on ${kw}: Publishing more without fixing structure rarely works.`,
            body: bullets.map((b) => `→ ${b}`).join("\n"),
            cta: "Save this for your next sprint.",
            hashtags: [primaryTag, "#ContentMarketing"],
            fullText: text3,
          },
        ],
        carouselSlides: [
          { slideNumber: 1, headline: title, body: `A practical breakdown of ${kw}.` },
          ...bullets.map((b, idx) => ({
            slideNumber: idx + 2,
            headline: `Step ${idx + 1}`,
            body: b,
          })),
          {
            slideNumber: bullets.length + 2,
            headline: "Read the Full Guide",
            body: `Explore the complete walkthrough and tools at ${url}`,
          },
        ],
        nativeVideoCaption: `Before changing your ${kw} strategy, check these ${bullets.length} fundamentals first.\n\n${bullets.map((b) => `• ${b}`).join("\n")}\n\n${primaryTag} #ContentStrategy`,
        firstComment: `Full guide & checklist here: ${url}`,
      };
    }

    case "Facebook": {
      const f1 = `Just published a practical breakdown on ${title} 🚀\n\nHere is what matters most:\n${bullets.map((b, i) => `${i + 1}. ${b}`).join("\n")}\n\nWhat's been your biggest challenge with ${kw}? Drop it below 👇`;
      const f2 = `Stop guessing on ${kw} 📌\n\nHere's the exact checklist to follow:\n${bullets.map((b) => `✅ ${b}`).join("\n")}\n\nComment "GUIDE" and I'll drop the direct link in the replies!`;
      const f3 = `Quick question for everyone working on ${kw} 👇\n\nWe broke down the full process in "${title}":\n${bullets.map((b) => `⚡ ${b}`).join("\n")}\n\nWhich of these has worked best for you?`;
      return {
        platform: "Facebook",
        variations: [
          {
            angleLabel: "Builder / Story Update",
            hook: `Just published a practical breakdown on ${title} 🚀`,
            body: bullets.map((b, i) => `${i + 1}. ${b}`).join("\n"),
            cta: `What's been your biggest challenge with ${kw}? Drop it below 👇`,
            hashtags: [primaryTag],
            fullText: f1,
          },
          {
            angleLabel: "Comment-Trigger Playbook",
            hook: `Stop guessing on ${kw} 📌`,
            body: bullets.map((b) => `✅ ${b}`).join("\n"),
            cta: `Comment "GUIDE" and I'll drop the direct link in the replies!`,
            hashtags: [],
            fullText: f2,
          },
          {
            angleLabel: "Community Discussion",
            hook: `Quick question for everyone working on ${kw} 👇`,
            body: bullets.map((b) => `⚡ ${b}`).join("\n"),
            cta: "Which of these has worked best for you?",
            hashtags: [],
            fullText: f3,
          },
        ],
        firstCommentLink: `Here is the full walkthrough and free checklist: ${url}`,
        visualCardIdea: `Clean 2-column whiteboard comparison card: "Old Approach vs. Modern ${kw} Playbook".`,
      };
    }

    case "Instagram": {
      const i1 = `${title} — save this before your next sprint 📌\n\nIf you're working on ${kw}, focus on these ${bullets.length} essentials:\n\n${bullets.map((b, idx) => `${idx + 1}. ${b}`).join("\n")}\n\n👉 Save this post for later & send it to a teammate who needs this.\n\n${primaryTag} #DigitalStrategy #ContentTips #GrowthPlaybook`;
      const i2 = `30-second recap on ${kw} ✨\n\n${bullets.map((b) => `• ${b}`).join("\n")}\n\nComment "LINK" if you want the full guide from ${brand}.\n\n${primaryTag} #MarketingTips #CreatorWorkflow`;
      const i3 = `Most people skip Step 2 when doing ${kw} 👇\n\n${bullets.map((b) => `✅ ${b}`).join("\n")}\n\nWhich step are you fixing first?\n\n${primaryTag} #ContentMarketing #PracticalTips`;
      return {
        platform: "Instagram",
        variations: [
          {
            angleLabel: "Carousel Save-Worthy Guide",
            hook: `${title} — save this before your next sprint 📌`,
            body: bullets.map((b, idx) => `${idx + 1}. ${b}`).join("\n"),
            cta: "👉 Save this post for later & send it to a teammate who needs this.",
            hashtags: [primaryTag, "#DigitalStrategy", "#ContentTips", "#GrowthPlaybook"],
            fullText: i1,
          },
          {
            angleLabel: "Short Reel Caption",
            hook: `30-second recap on ${kw} ✨`,
            body: bullets.map((b) => `• ${b}`).join("\n"),
            cta: `Comment "LINK" if you want the full guide from ${brand}.`,
            hashtags: [primaryTag, "#MarketingTips", "#CreatorWorkflow"],
            fullText: i2,
          },
          {
            angleLabel: "Relatable Story Hook",
            hook: `Most people skip Step 2 when doing ${kw} 👇`,
            body: bullets.map((b) => `✅ ${b}`).join("\n"),
            cta: "Which step are you fixing first?",
            hashtags: [primaryTag, "#ContentMarketing", "#PracticalTips"],
            fullText: i3,
          },
        ],
        carouselSlideHeadlines: [
          `Slide 1: ${title}`,
          ...bullets.map((b, idx) => `Slide ${idx + 2}: ${b.slice(0, 90)}`),
          `Slide ${bullets.length + 2}: Save & Share This Checklist`,
        ],
        altText: `Infographic carousel summarizing ${title} with step-by-step ${kw} checklist.`,
        dmSharePrompt: `Send this to a founder or marketer working on ${kw}.`,
      };
    }

    case "X": {
      const thread = [
        `1/${bullets.length + 2} Most ${kw} guides are full of fluff.\n\nHere's the exact ${bullets.length}-step playbook from "${title}" 🧵`,
        ...bullets.map(
          (b, idx) => `${idx + 2}/${bullets.length + 2} ${b.slice(0, 250)}`,
        ),
        `${bullets.length + 2}/${bullets.length + 2} Bookmark this thread for your next review.\n\nWhich step do you see teams miss most often?`,
      ];
      return {
        platform: "X",
        threadPosts: thread,
        standalonePosts: [
          {
            angleLabel: "Contrarian Take",
            hook: `Hot take on ${kw}:`,
            body: `${bullets[0]}. Everything else is secondary until that is solid.`,
            cta: "Agree or disagree?",
            hashtags: [],
            fullText: `Hot take on ${kw}: ${bullets[0]}. Everything else is secondary until that is solid. Agree or disagree?`.slice(0, 275),
          },
          {
            angleLabel: "Tactical Framework",
            hook: `Simple ${kw} checklist:`,
            body: bullets.slice(0, 3).map((b) => `• ${b.slice(0, 60)}`).join("\n"),
            cta: "Bookmark this.",
            hashtags: [],
            fullText: `Simple ${kw} checklist:\n${bullets.slice(0, 3).map((b) => `• ${b.slice(0, 60)}`).join("\n")}\n\nBookmark this.`.slice(0, 275),
          },
          {
            angleLabel: "Quick Lesson",
            hook: `If your ${kw} results feel stuck, check this first:`,
            body: bullets[1] || bullets[0],
            cta: "What's worked best for you?",
            hashtags: [],
            fullText: `If your ${kw} results feel stuck, check this first: ${(bullets[1] || bullets[0]).slice(0, 160)}. What's worked best for you?`.slice(0, 275),
          },
        ],
        replyLinkPost: `Full guide & free checklist here: ${url}`,
      };
    }

    case "Threads": {
      const t1 = `Honest question for anyone working on ${kw}:\n\nAre you still doing this manually, or have you built a repeatable checklist?\n\nOur top takeaway from "${title}": ${bullets[0]}`;
      const t2 = `Mini playbook for ${kw}:\n\n${bullets.slice(0, 3).map((b, i) => `${i + 1}. ${b.slice(0, 90)}`).join("\n")}\n\nWhich one do you tackle first?`;
      const t3 = `Working on ${title} reminded me of something simple:\n\n${bullets[0]}\n\nMost people jump straight to tools before fixing that foundation.`;
      return {
        platform: "Threads",
        variations: [
          {
            angleLabel: "Hot Take / Question",
            hook: `Honest question for anyone working on ${kw}:`,
            body: `Our top takeaway: ${bullets[0]}`,
            cta: "How are you handling this right now?",
            hashtags: [],
            fullText: t1.slice(0, 480),
          },
          {
            angleLabel: "Mini Playbook",
            hook: `Mini playbook for ${kw}:`,
            body: bullets.slice(0, 3).map((b, i) => `${i + 1}. ${b.slice(0, 90)}`).join("\n"),
            cta: "Which one do you tackle first?",
            hashtags: [],
            fullText: t2.slice(0, 480),
          },
          {
            angleLabel: "Observation",
            hook: `Working on ${title} reminded me of something simple:`,
            body: bullets[0],
            cta: "Curious what your experience has been.",
            hashtags: [],
            fullText: t3.slice(0, 480),
          },
        ],
        topicTag: kw.slice(0, 40),
        selfReplyFollowUp: `If you want the full step-by-step guide with examples, I put it together here: ${url}`,
        visualPairingCue: `Attach a crisp 4:5 infographic summarizing the ${bullets.length} key steps for higher Threads reach.`,
      };
    }

    case "Pinterest":
      return {
        platform: "Pinterest",
        variations: [
          {
            angleLabel: "Checklist Pin",
            pinTitle: `${kw}: ${title}`.slice(0, 95),
            pinDescription: `Looking for a practical ${kw} checklist? Learn ${bullets.slice(0, 2).join(" and ")}. Click to read the full step-by-step guide on ${brand} and save this pin for later.`,
            boardName: `${kw} Guides & Checklists`.slice(0, 60),
            boardDescription: `Actionable guides, visual checklists, and practical frameworks for ${kw}.`,
            altText: `Vertical 2:3 infographic checklist for ${title} showing ${bullets.length} key steps.`.slice(0, 125),
            tags: [kw, title.split(" ").slice(0, 3).join(" "), "checklist", "guide", "tips"],
            visualOverlay: {
              topKicker: kw.toUpperCase().slice(0, 32),
              mainHeadline: title.slice(0, 65),
              bulletPoints: bullets.map((b, i) => `0${i + 1} ${b.slice(0, 60)}`),
              ctaBar: `Read Full Guide at ${brand}`,
            },
          },
          {
            angleLabel: "How-To Visual Guide",
            pinTitle: `How to Master ${kw} (${bullets.length} Practical Steps)`.slice(0, 95),
            pinDescription: `Step-by-step visual breakdown of ${kw}: ${bullets.join(". ")}. Save this pin and visit ${brand} for the complete walkthrough.`,
            boardName: `${kw} Playbooks`.slice(0, 60),
            boardDescription: `Step-by-step tutorials and visual playbooks covering ${kw}.`,
            altText: `Step-by-step visual guide on ${kw} with numbered actions.`.slice(0, 125),
            tags: [kw, "how to", "step by step", "playbook", "tutorial"],
            visualOverlay: {
              topKicker: "STEP-BY-STEP GUIDE",
              mainHeadline: `How to Master ${kw}`.slice(0, 65),
              bulletPoints: bullets.map((b, i) => `0${i + 1} ${b.slice(0, 60)}`),
              ctaBar: "Save & Explore Free Tools",
            },
          },
        ],
      };

    case "Reddit":
      return {
        platform: "Reddit",
        variations: [
          {
            angleLabel: "Lessons Learned / Breakdown",
            targetSubreddits: ["r/SEO", "r/ContentMarketing", "r/DigitalMarketing"],
            suggestedFlair: "Case Study / Guide",
            postTitle: `Here is the exact ${bullets.length}-step workflow that actually improved our ${kw} results`,
            tldr: `Most ${kw} advice stays too vague. Focusing on ${bullets[0]} and ${bullets[1] || "clear execution"} produced the clearest wins.`,
            body: `I've been digging deep into ${kw} while putting together a breakdown on "${title}".\n\nHere are the practical steps that actually made a difference:\n\n${bullets.map((b, i) => `${i + 1}. **Step ${i + 1}:** ${b}`).join("\n\n")}\n\nNothing fancy—just consistent execution and testing on real pages.`,
            discussionQuestion: `For those of you working on ${kw} regularly, which part has given you the biggest lift lately?`,
            softLinkComment: `Happy to share the full write-up and checklist if anyone wants to dig deeper: ${url}`,
          },
        ],
      };

    case "Quora":
      return {
        platform: "Quora",
        variations: [
          {
            angleLabel: "Direct Authority Answer",
            targetQuestion: `What is the most effective way to approach ${kw} in 2026?`,
            directAnswerLead: `The most effective way to approach ${kw} is to start with a structured audit and execute in clear, measurable stages rather than guessing. Below is the exact ${bullets.length}-step process that consistently works.`,
            structuredBody: bullets
              .map((b, i) => `${i + 1}. ${b}`)
              .join("\n\n"),
            softResourceMention: `If you'd like the complete checklist and companion tools, we documented the full walkthrough on ${brand} (${url}).`,
          },
        ],
      };

    case "YouTube": {
      const chapters = [
        {
          timestamp: "0:00",
          heading: `Why Most ${kw} Approaches Fail`,
          spokenScript: `If you've been trying to improve ${kw} and still not seeing consistent results, you're not alone. In this walkthrough, I'll show you the exact ${bullets.length}-step system from "${title}".`,
          visualCue: "Talking head + on-screen title card with key problem stat",
        },
        ...bullets.map((b, idx) => ({
          timestamp: `${idx + 1}:15`,
          heading: `Step ${idx + 1}: ${b.slice(0, 60)}`,
          spokenScript: `Step ${idx + 1} is critical: ${b}. Let's walk through exactly how to apply this on a live example so you can replicate it immediately.`,
          visualCue: `Screen recording walkthrough highlighting Step ${idx + 1} + clean callout overlay`,
        })),
      ];
      const timestamps = chapters.map((c) => `${c.timestamp} - ${c.heading}`);
      const hashtags = [primaryTag, "#AISEO", "#ContentStrategy"];
      const compiledDesc = [
        `Struggling to get consistent results with ${kw}? Here is the practical step-by-step walkthrough.`,
        ``,
        `Read the full guide & checklist: ${url}`,
        ``,
        `IN THIS VIDEO`,
        ...bullets.map((b) => `• ${b}`),
        ``,
        `TIMESTAMPS`,
        ...timestamps,
        ``,
        `EXPLORE THE WEBSITE`,
        `Website: https://doitwithai.tools/`,
        `Free Tools: https://doitwithai.tools/tools`,
        ``,
        `Which step of ${kw} are you tackling first? Tell us in the comments!`,
        `Subscribe for practical tutorials and repeatable workflows.`,
        ``,
        hashtags.join(" "),
      ].join("\n");

      return {
        platform: "YouTube",
        abTitles: [
          `${title}`.slice(0, 68),
          `How to Master ${kw} (${bullets.length} Practical Steps)`.slice(0, 68),
          `Fix Your ${kw} Workflow: Step-by-Step Guide`.slice(0, 68),
        ],
        longFormScript: {
          estimatedDuration: "6-8 minutes",
          hook0to30s: `Most guides on ${kw} give you theory without a repeatable system. In the next few minutes, we're walking through "${title}" step by step so you can apply it today.`,
          chapters,
          recapAndCta: `Pick one step from this checklist and test it today. Grab the full written guide in the description below, and drop your questions in the comments.`,
        },
        shortFormScript: {
          hook0to3s: `Stop guessing on ${kw}—do these ${Math.min(3, bullets.length)} things instead.`,
          beats: bullets.slice(0, 3).map((b, i) => `Beat ${i + 1}: ${b}`),
          loopCta: `Save this Short and check the pinned comment for the full checklist!`,
        },
        description: {
          aboveFoldHook: `Struggling to get consistent results with ${kw}? Here is the practical step-by-step walkthrough.`,
          primaryLinkLine: `Read the full guide & checklist: ${url}`,
          inThisVideoBullets: bullets,
          timestamps,
          exploreLinks: [
            "Website: https://doitwithai.tools/",
            "Free Tools: https://doitwithai.tools/tools",
          ],
          commentQuestion: `Which step of ${kw} are you tackling first? Tell us in the comments!`,
          subscribeCta: "Subscribe for practical tutorials and repeatable workflows.",
          hashtags,
          compiledText: compiledDesc,
        },
        thumbnailConcept: {
          boldTextOverlay: `${kw.split(" ").slice(0, 3).join(" ").toUpperCase()} FIX`,
          visualLayoutCue: "High-contrast dark background, bold yellow/white 3-word text on left, crisp UI checklist card on right.",
        },
        tags: [
          kw,
          `${kw} guide`,
          `${kw} tutorial`,
          "ai seo",
          "content strategy",
          brand.toLowerCase(),
        ],
        pinnedComment: `Grab the full written checklist here: ${url} — Which step are you testing first?`,
      };
    }

    case "TikTok":
      return {
        platform: "TikTok",
        hookVariants: [
          {
            style: "Result-First",
            spokenHook: `Here is how to fix your ${kw} in under 5 minutes.`,
            onScreenText: `Fix ${kw} Fast`,
          },
          {
            style: "Mistake-Warning",
            spokenHook: `If your ${kw} isn't working, you're probably making this mistake.`,
            onScreenText: `${kw} Mistake to Avoid`,
          },
          {
            style: "Contrarian",
            spokenHook: `Unpopular opinion: most ${kw} checklists are backwards.`,
            onScreenText: `Why ${kw} Advice Fails`,
          },
        ],
        script30to60s: [
          {
            timeRange: "0-3s",
            spokenLine: `Here is how to fix your ${kw} without overcomplicating it.`,
            onScreenText: `${kw} Playbook`,
            shotCue: "Direct-to-camera tight frame with bold top text overlay",
          },
          {
            timeRange: "3-20s",
            spokenLine: `First, ${bullets[0]}.`,
            onScreenText: `Step 1: ${bullets[0].slice(0, 40)}`,
            shotCue: "Quick cut to screen recording or visual checklist",
          },
          {
            timeRange: "20-40s",
            spokenLine: `Next, ${bullets[1] || bullets[0]}. And don't skip ${bullets[2] || "testing live results"}.`,
            onScreenText: `Step 2 & 3`,
            shotCue: "Over-the-shoulder screen highlight with zoom punch-in",
          },
          {
            timeRange: "40-52s",
            spokenLine: `Save this for your next sprint—which step are you fixing first?`,
            onScreenText: `Comment Your Step 👇`,
            shotCue: "Back to camera with quick pointing gesture to comments",
          },
        ],
        caption: `A simple ${kw} checklist you can actually use today. Which step is tripping you up right now?`,
        hashtags: [primaryTag.toLowerCase(), "#contentstrategy", "#digitalmarketingtips"],
        pinnedComment: `Full breakdown & free checklist is live on ${brand}! Which step do you want a deeper tutorial on?`,
        soundVibe: "Clean upbeat lo-fi tech instrumental at 10% volume under clear voiceover",
      };

    case "Email":
      return {
        platform: "Email",
        abSubjectLines: [
          `${bullets.length} ${kw} fixes worth checking today`.slice(0, 48),
          `A simpler way to handle ${kw}`.slice(0, 48),
          `Don't skip step #2 in ${kw}`.slice(0, 48),
        ],
        previewText: `The exact ${bullets.length}-step checklist from "${title}" (takes 3 mins to read).`.slice(0, 88),
        variations: [
          {
            angleLabel: "Tactical Digest",
            openingHook: `Most teams spend hours on ${kw} without checking the 2–3 levers that actually move results. Here is the short, practical version from our latest guide.`,
            body: `Here is what to focus on first:\n\n${bullets.map((b, i) => `${i + 1}. ${b}`).join("\n\n")}\n\nEach step is designed so you can audit and ship improvements in under 30 minutes.`,
            ctaLabel: `Read the Full ${title} Guide →`,
            psLine: `P.S. Reply directly to this email with the ${kw} bottleneck you're facing—I read every reply.`,
          },
          {
            angleLabel: "Quick Checklist",
            openingHook: `Short email today—just the ${bullets.length} checks we run whenever we audit ${kw}.`,
            body: bullets.map((b) => `• ${b}`).join("\n\n"),
            ctaLabel: "Open the Complete Walkthrough →",
            psLine: `P.S. Bookmark the checklist at ${url} for your next release.`,
          },
        ],
      };
  }
}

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
