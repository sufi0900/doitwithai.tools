import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
  enforceSocialChannelAllowance,
  getStudioQuotaSnapshotForUser,
  logStudioUsageLedger,
} from "@/lib/billing/studio-entitlements.server";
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
  getPlatformCartridge,
  SOCIAL_STRATEGIST_PLATFORM_ORDER,
} from "@/lib/studio/social-agents/cartridges";
import {
  checkMonthlySocialAgentLimit,
  getMonthlySocialAgentUsage,
  incrementMonthlySocialAgentUsage,
} from "@/lib/studio/social-agents/usage.server";
import {
  acquireSocialInFlightLock,
  releaseSocialInFlightLock,
  withBoundedTimeout,
} from "@/lib/studio/social-agents/runtime-guards.server";
import { preAnalyzeGritTranscript } from "@/lib/content-authority/ca-engine";
import { signGritProvenanceToken } from "@/lib/content-authority/persistence.server";
import { ensureNicheContextInTitle } from "@/lib/studio/social-agents/blueprint-normalizer";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const ZERO_UUID = "00000000-0000-0000-0000-000000000000";

const platformKeyEnum = z.enum(
  SOCIAL_STRATEGIST_PLATFORM_ORDER as [string, ...string[]],
);

const createIdeasSchema = z.object({
  platformKey: platformKeyEnum,
  mode: z.enum(["scratch", "elevate_article", "grit_miner"]).default("scratch"),
  siteId: z.string().uuid().optional().nullable(),
  siteUrl: z.string().max(600).optional(),
  brandName: z.string().max(160).optional(),
  /** For elevate_article mode */
  sourceArticleId: z.string().max(160).optional(),
  sourceKeyword: z.string().max(240).optional(),
  articleTitle: z.string().max(320).optional(),
  articleSummary: z.string().max(3500).optional(),
  articleUrl: z.string().max(600).optional(),
  /** For grit_miner mode (AI share link OR raw transcript) */
  gritShareUrl: z.string().max(600).optional(),
  gritTranscript: z.string().max(35_000).optional(),
  /** Optional focus note */
  focusAngle: z.string().max(400).optional(),
});

const patchIdeaSchema = z.object({
  ideaId: z.string().uuid(),
  status: z.enum(["idea", "drafted", "published", "dismissed"]),
});

const ideaCardsOutputSchema = z.object({
  ideas: z
    .array(
      z.object({
        microTopic: z.string().min(3).max(200),
        elevatedTitle: z.string().min(6).max(220),
        hookPreview: z.string().min(10).max(420),
        subFormat: z.string().min(2).max(80),
        videoStyleMode: z
          .enum([
            "story_hook_freeze_bridge",
            "dark_glass_3d_ui_walkthrough",
            "silent_pinterest_motion",
          ])
          .optional()
          .nullable(),
        pillar: z.string().min(2).max(120),
        targetMetric: z.string().min(2).max(120),
        funnelUrl: z.string().max(500).optional().nullable(),
        altitudeRationale: z.string().min(8).max(320),
      }),
    )
    .min(4)
    .max(10),
});

async function tryFetchOfficialAiShareLink(rawUrl: string): Promise<string | null> {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    const allowed =
      host === "chatgpt.com" ||
      host === "chat.openai.com" ||
      host === "gemini.google.com" ||
      host === "claude.ai" ||
      host === "perplexity.ai";
    if (!allowed || parsed.protocol !== "https:") return null;

    const res = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(6_000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; DoItWithAI-GritMiner/1.0)",
        Accept: "text/html,text/plain;q=0.9",
      },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const stripped = html
      .replace(/<script[\s\S]*?<\/script>/gi, "\n")
      .replace(/<style[\s\S]*?<\/style>/gi, "\n")
      .replace(/<[^>]+>/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return stripped.length >= 250 ? stripped.slice(0, 30_000) : null;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  const url = new URL(request.url);
  const platformKey = url.searchParams.get("platformKey") || "";
  const siteId = url.searchParams.get("siteId") || "";

  let query = auth.supabase
    .from("studio_social_post_ideas")
    .select("*")
    .eq("user_id", auth.userId)
    .neq("status", "dismissed")
    .order("created_at", { ascending: false })
    .limit(40);

  if (platformKey) {
    query = query.eq("platform_key", platformKey);
  }
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(siteId)) {
    query = query.eq("site_id", siteId);
  }

  const { data: ideas, error } = await query;
  if (error) {
    return studioErrorResponse("INTERNAL_ERROR", "Failed to load saved post ideas.", 500);
  }

  return NextResponse.json(
    { ok: true, ideas: ideas || [] },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function PATCH(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Invalid JSON payload.", 400);
  }
  const parsed = patchIdeaSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse("INVALID_INPUT", "Invalid status update.", 400);
  }
  const { error } = await auth.supabase
    .from("studio_social_post_ideas")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq("id", parsed.data.ideaId)
    .eq("user_id", auth.userId);
  if (error) {
    return studioErrorResponse("INTERNAL_ERROR", "Could not update idea card.", 500);
  }
  return NextResponse.json({ ok: true }, { status: 200, headers: STUDIO_SECURITY_HEADERS });
}

export async function POST(request: Request) {
  const edge = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-social-agent-ideas",
  );
  if (!edge.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many idea generation requests. Retry shortly.",
      429,
      { retryable: true, retryAfterSec: edge.retryAfterSec ?? 60 },
    );
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  const burst = await checkStudioRateLimit(request, "studio-social-agent-ideas", {
    dailyLimit: 60,
    burstLimit: 8,
  });
  if (!burst.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Idea batch burst limit reached. Pause briefly.",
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
  const parsed = createIdeasSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid idea generation payload.",
      400,
    );
  }

  const input = parsed.data;
  const cartridge = getPlatformCartridge(input.platformKey);

  const moderation = moderateStudioInput({
    texts: [
      input.articleTitle,
      input.sourceKeyword,
      input.articleSummary,
      input.focusAngle,
      input.gritTranscript?.slice(0, 8000),
    ],
    route: "/api/studio/social-agents/ideas",
    userId: auth.userId,
  });
  if (!moderation.allowed) {
    return studioErrorResponse(
      "CONTENT_POLICY_VIOLATION",
      moderation.message || "Blocked by Acceptable Use Policy.",
      422,
    );
  }

  const [snapshot, usage] = await Promise.all([
    getStudioQuotaSnapshotForUser(auth.userId),
    getMonthlySocialAgentUsage(auth.userId),
  ]);

  const channelCheck = await enforceSocialChannelAllowance({
    userId: auth.userId,
    platform: cartridge.channelSlot,
  });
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

  const metricKey =
    input.mode === "grit_miner" ? "gritMinerExtractions" : "ideaBatches";
  const quotaCheck = checkMonthlySocialAgentLimit({
    tier: snapshot.planTier,
    enforcementEnabled: snapshot.enforcementEnabled,
    usage,
    metric: metricKey,
  });
  if (!quotaCheck.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "QUOTA_EXCEEDED",
        error: quotaCheck.message,
        upgradeTarget: quotaCheck.upgradeTarget,
      },
      { status: 429, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  // Grit Miner ($0 Pre-Analyzer + HMAC-SHA256 Provenance Token Handoff!)
  let gritTranscriptText = (input.gritTranscript || "").trim();
  let gritProvenanceToken: string | null = null;
  let gritEffortMeta: Record<string, unknown> = {};

  if (input.mode === "grit_miner") {
    if (!gritTranscriptText && input.gritShareUrl) {
      const fetched = await tryFetchOfficialAiShareLink(input.gritShareUrl);
      if (fetched) {
        gritTranscriptText = fetched;
      } else {
        return studioErrorResponse(
          "INVALID_INPUT",
          "That AI provider blocked direct headless reading of the share link. Copy & paste your conversation transcript directly into the Grit Miner box instead (100% reliable and $0 instant).",
          422,
          { retryable: false },
        );
      }
    }

    if (gritTranscriptText.length < 120) {
      return studioErrorResponse(
        "INVALID_INPUT",
        "Paste at least a multi-turn AI chat transcript (minimum 2 substantive human turns) to mine verified Story Angles.",
        400,
      );
    }

    const preAnalysis = preAnalyzeGritTranscript(gritTranscriptText, cartridge.key);
    if (!preAnalysis.passesGritGate) {
      return NextResponse.json(
        {
          ok: false,
          code: "GRIT_GATE_REJECTED",
          error:
            preAnalysis.rejectionReason ||
            "Not enough real human discussion depth to mine verified authority angles.",
          preAnalysis,
        },
        { status: 422, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const estMins = Math.min(45, Math.max(4, Math.round(preAnalysis.humanWordCount / 32)));
    gritProvenanceToken = signGritProvenanceToken({
      sid: `grit_${randomUUID().replace(/-/g, "").slice(0, 12)}`,
      uid: auth.userId,
      platform: cartridge.key,
      intakeSource: input.gritShareUrl ? "ai_share_link" : "transcript_paste",
      humanWordCount: preAnalysis.humanWordCount,
      substantiveTurns: preAnalysis.substantiveTurns,
      activeResearchMins: estMins,
      verifiedOrigin: true,
      iat: nowSec,
      exp: nowSec + 60 * 60 * 24 * 7, // 7-day provenance handoff
    });
    gritEffortMeta = {
      humanWordCount: preAnalysis.humanWordCount,
      substantiveTurns: preAnalysis.substantiveTurns,
      strippedCodeBlocks: preAnalysis.strippedCodeBlocks,
      estimatedResearchMins: estMins,
      intakeSource: input.gritShareUrl ? "ai_share_link" : "transcript_paste",
    };
  }

  const lockScope = `ideas:${cartridge.key}`;
  const lock = await acquireSocialInFlightLock(auth.userId, lockScope, 20);
  if (!lock.acquired) {
    return studioErrorResponse(
      "RATE_LIMITED",
      `Idea cards for ${cartridge.displayName} are already generating. Please wait a few seconds.`,
      429,
      { retryable: true, retryAfterSec: 8 },
    );
  }

  try {
  const siteScopeId = input.siteId || ZERO_UUID;
  const [siteBrain, profileRes, recentIdeasRes] = await Promise.all([
    withBoundedTimeout(
      loadCanonicalSiteBrain({
        supabase: auth.supabase,
        userId: auth.userId,
        siteId: input.siteId || undefined,
        siteUrl: input.siteUrl || input.articleUrl,
        fallback: { siteName: input.brandName },
      }),
      3_500,
      null,
    ),
    auth.supabase
      .from("studio_social_platform_profiles")
      .select("id, platform_dna_json, feed_patterns_json")
      .eq("user_id", auth.userId)
      .eq("site_scope_id", siteScopeId)
      .eq("platform_key", cartridge.key)
      .maybeSingle(),
    input.siteId
      ? auth.supabase
          .from("studio_social_post_ideas")
          .select("elevated_title")
          .eq("user_id", auth.userId)
          .eq("site_id", input.siteId)
          .eq("platform_key", cartridge.key)
          .order("created_at", { ascending: false })
          .limit(12)
      : auth.supabase
          .from("studio_social_post_ideas")
          .select("elevated_title")
          .eq("user_id", auth.userId)
          .is("site_id", null)
          .eq("platform_key", cartridge.key)
          .order("created_at", { ascending: false })
          .limit(12),
  ]);

  const savedProfile = profileRes.data;
  const recentTitles = (recentIdeasRes.data || []).map((r) => r.elevated_title);

  let ideasOut: z.infer<typeof ideaCardsOutputSchema>["ideas"];
  let modelUsed = "deterministic-fallback";

  if (isStudioAiConfigured()) {
    const allowedSubFormats = cartridge.subFormats
      .map((f) => `${f.id} (${f.label})`)
      .join(" | ");

    const systemPrompt = [
      `You are an elite 2027 ${cartridge.displayName} Editorial Strategist and Topic Altitude Translator.`,
      `STRICT BRAND ISOLATION, NICHE-SUBJECT GROUNDING & ZERO FABRICATION LAW:
- Ground 100% of ideas, terminology, pillars, and hooks in the active website's real niche, audience, and offers below. NEVER leak unrelated SaaS/AI/SEO terminology into non-AI businesses.
- HARD NICHE-SUBJECT GROUNDING: EVERY \`elevatedTitle\` MUST explicitly name a concrete subject, service, material, workflow, or customer problem from the active website's real niche (e.g., the specific product, craft, treatment, or scenario the site serves).
- NEVER copy bracketed formula placeholders or write context-free vague titles like "Stop guessing on this step...", "Get Stuck at Step 2", "the old shortcut", or "this process" without explicitly naming WHAT the concrete niche subject is!
- NEVER invent fake sample sizes, fake client counts, fake audit totals, or fake percentages (e.g., NEVER fabricate "when we audited 1,243 applications", "we compared 5,000 cases", or "42% increase") unless those exact numbers appear verbatim in the Site Brain or user input below.
- When no specific metrics are supplied yet, frame ideas around concrete mechanisms, diagnostic breakdowns, decision frameworks, common pitfalls, and checklists that the author can back with their own real experience.`,
      `PLATFORM REALITY: ${cartridge.algorithm2027Summary}`,
      `TOPIC ALTITUDE PRINCIPLE: ${cartridge.topicAltitudePrinciple}`,
      `ABSTRACT STRUCTURAL PATTERNS (fill every <placeholder> with this brand's real niche subject — NEVER copy verbatim):\n${cartridge.topicAltitudeExamples.map((e) => `- Narrow tactic pattern: ${e.microTopic} -> Elevated pattern: ${e.elevatedAngle}`).join("\n")}`,
      `VALID SUB-FORMATS: ${allowedSubFormats}`,
      siteBrain ? formatSiteBrainSystemBlock(siteBrain) : "",
      savedProfile?.platform_dna_json
        ? `SAVED PLATFORM BRAND DNA:\n${JSON.stringify(savedProfile.platform_dna_json)}`
        : "",
      recentTitles.length > 0
        ? `AVOID REPEATING THESE RECENT IDEAS FOR THIS WEBSITE:\n- ${recentTitles.join("\n- ")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const modeBlock =
      input.mode === "grit_miner"
        ? `GRIT MINER MODE: Extract 6 distinct, high-authority Story Angles (Architecture Invented, Mistake Avoided, Build-in-Public Playbook, Empirical Discovery, Contrarian Take, Practical Checklist) strictly from the verified human discussion below:\n\n${gritTranscriptText.slice(0, 14_000)}`
        : input.mode === "elevate_article"
          ? `ELEVATE STUDIO ARTICLE / KEYWORD MODE: Take this source article/keyword and translate it UP 1–2 strategic levels into 6 non-overlapping ${cartridge.displayName} angles (NEVER dump raw micro-SEO titles straight into ${cartridge.displayName}!).\n- Source Title: ${input.articleTitle || input.sourceKeyword || "Website Topic"}\n- Keyword: ${input.sourceKeyword || "N/A"}\n- Summary: ${input.articleSummary || "N/A"}\n- Destination URL: ${input.articleUrl || input.siteUrl || "N/A"}`
          : `SCRATCH MODE: Synthesize 8 fresh, high-authority ${cartridge.displayName} Post Idea Cards grounded in the brand's real niche, audience, and saved Platform Brand DNA.${input.focusAngle ? `\nUser Focus Angle: ${input.focusAngle}` : ""}`;

    const userPrompt = `${modeBlock}

For EVERY idea card, choose a valid subFormat id from [${cartridge.subFormats.map((f) => f.id).join(", ")}]. If the platform supports video (${Boolean(cartridge.visualAndVideoRules.supportsVideoBlueprint)}), alternate between "story_hook_freeze_bridge" and "dark_glass_3d_ui_walkthrough" (or "silent_pinterest_motion" for Pinterest Video). Never invent fake product claims or metrics.`;

    try {
      const llm = await generateStudioStructured({
        schema: ideaCardsOutputSchema,
        schemaName: `social_ideas_${cartridge.key}_${input.mode}`,
        profile: "fast",
        compact: true,
        maxOutputTokens: 2000,
        timeoutMs: 14_000,
        deadline: AbortSignal.timeout(19_500),
        temperature: 0.55,
        systemPrompt,
        userPrompt,
      });
      ideasOut = llm.data.ideas;
      modelUsed = llm.model || "studio-llm";
    } catch {
      ideasOut = buildFallbackIdeas(
        cartridge,
        input.articleTitle || input.sourceKeyword || siteBrain?.niche || siteBrain?.siteName || "Your Niche",
        input.articleUrl || input.siteUrl || null,
        siteBrain,
      );
    }
  } else {
    ideasOut = buildFallbackIdeas(
      cartridge,
      input.articleTitle || input.sourceKeyword || siteBrain?.niche || siteBrain?.siteName || "Your Niche",
      input.articleUrl || input.siteUrl || null,
      siteBrain,
    );
  }

  const fallbackNicheSubject =
    input.articleTitle ||
    input.sourceKeyword ||
    input.focusAngle ||
    siteBrain?.niche ||
    siteBrain?.verifiedPillars?.[0] ||
    siteBrain?.siteName ||
    input.brandName ||
    "";

  const rowsToInsert = ideasOut.map((idea) => {
    const groundedTitle = ensureNicheContextInTitle({
      title: idea.elevatedTitle,
      microTopic: idea.microTopic,
      fallbackSubject: fallbackNicheSubject,
    });
    return {
      user_id: auth.userId,
      site_id: input.siteId || null,
      platform_profile_id: savedProfile?.id ?? null,
      platform_key: cartridge.key,
      source_kind: input.mode,
      source_article_id: input.sourceArticleId || null,
      source_keyword: input.sourceKeyword || null,
      micro_topic: idea.microTopic,
      elevated_title: groundedTitle,
      hook_preview: idea.hookPreview,
      sub_format: idea.subFormat,
      video_style_mode: idea.videoStyleMode || null,
      pillar: idea.pillar,
      target_metric: idea.targetMetric,
      funnel_url: idea.funnelUrl || input.articleUrl || input.siteUrl || null,
      altitude_rationale: idea.altitudeRationale,
      grit_provenance_token: gritProvenanceToken,
      grit_effort_meta: gritEffortMeta,
      status: "idea" as const,
    };
  });

  const { data: insertedRows, error: insertErr } = await auth.supabase
    .from("studio_social_post_ideas")
    .insert(rowsToInsert)
    .select("*");

  if (insertErr) {
    return studioErrorResponse("INTERNAL_ERROR", "Failed to save generated idea cards.", 500);
  }

  await Promise.all([
    incrementMonthlySocialAgentUsage(
      auth.userId,
      input.mode === "grit_miner" ? { gritMinerExtractions: 1 } : { ideaBatches: 1 },
    ),
    logStudioUsageLedger({
      userId: auth.userId,
      siteId: input.siteId || null,
      domain: input.siteUrl || input.articleUrl || siteBrain?.siteUrl || null,
      actionType:
        input.mode === "grit_miner"
          ? "social_grit_miner_ideas"
          : "social_idea_cards_batch",
      model: modelUsed,
      planTier: snapshot.planTier,
      periodKey: snapshot.periodKey,
      estimatedUsdMicros: input.mode === "grit_miner" ? 2500 : 1100,
    }),
  ]);

  return NextResponse.json(
    {
      ok: true,
      ideas: insertedRows || [],
      usedFallback: modelUsed === "deterministic-fallback",
      gritEffortMeta: input.mode === "grit_miner" ? gritEffortMeta : null,
    },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
  } catch (err) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error
        ? `Idea generation interrupted: ${err.message}`
        : "Idea generation temporarily unavailable. Please retry.",
      503,
      { retryable: true, retryAfterSec: 5 },
    );
  } finally {
    await releaseSocialInFlightLock(auth.userId, lockScope);
  }
}

function buildFallbackIdeas(
  cartridge: ReturnType<typeof getPlatformCartridge>,
  topic: string,
  funnelUrl: string | null,
  siteBrain: SiteBrainContext | null,
): z.infer<typeof ideaCardsOutputSchema>["ideas"] {
  const defaultFmt = cartridge.subFormats[0]?.id || "standard_post";
  const videoMode = cartridge.subFormats[0]?.defaultVideoStyle || null;
  const pillars = siteBrain?.verifiedPillars || [];
  const p1 = pillars[0] || `${topic} Fundamentals`;
  const p2 = pillars[1] || `${topic} Checklists`;
  const p3 = pillars[2] || `Common ${topic} Mistakes`;
  const audience = siteBrain?.audience || "readers and clients";
  return [
    {
      microTopic: `${topic} common mistakes`,
      elevatedTitle: `The Most Overlooked Mistake ${audience} Make With ${topic} (And How to Fix It Early)`,
      hookPreview: `Most delays and wasted effort start with one avoidable early step — here is the exact decision checklist to prevent it.`,
      subFormat: defaultFmt,
      videoStyleMode: videoMode,
      pillar: p3,
      targetMetric: "Saves & Substantive Replies",
      funnelUrl,
      altitudeRationale: `Turns ${topic} into a clear mistake-prevention framework native to ${cartridge.displayName}.`,
    },
    {
      microTopic: `${topic} step-by-step checklist`,
      elevatedTitle: `The Complete Step-by-Step ${topic} Checklist Before You Take Action`,
      hookPreview: `Keep this practical breakdown handy so you never miss a critical requirement or hidden deadline.`,
      subFormat: defaultFmt,
      videoStyleMode: videoMode,
      pillar: p2,
      targetMetric: "Bookmarks & Shares",
      funnelUrl,
      altitudeRationale: `Packages core expertise into a save-worthy ${cartridge.displayName} reference.`,
    },
    {
      microTopic: `${topic} myths vs reality`,
      elevatedTitle: `Myths vs. Reality: What Actually Matters When Planning ${topic}`,
      hookPreview: `A lot of outdated advice still circulates online — here is how the process really works today.`,
      subFormat: defaultFmt,
      videoStyleMode: videoMode,
      pillar: p1,
      targetMetric: "Dwell Time & Clicks",
      funnelUrl,
      altitudeRationale: `Contrasts common misconceptions against clear practitioner reality without fabricating numbers.`,
    },
    {
      microTopic: `${topic} decision framework`,
      elevatedTitle: `How to Choose the Right Path for ${topic}: A Clear 3-Part Decision Matrix`,
      hookPreview: `Instead of guessing between options, evaluate these three practical criteria side by side.`,
      subFormat: defaultFmt,
      videoStyleMode: videoMode,
      pillar: p1,
      targetMetric: "Profile Visits & Comments",
      funnelUrl,
      altitudeRationale: `Gives ${audience} an immediately useful framework tailored to ${cartridge.displayName}.`,
    },
  ];
}
