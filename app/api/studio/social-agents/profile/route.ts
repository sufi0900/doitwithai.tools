import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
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
  getPlatformCartridge,
  SOCIAL_STRATEGIST_PLATFORM_ORDER,
} from "@/lib/studio/social-agents/cartridges";
import {
  checkMonthlySocialAgentLimit,
  checkPlatformAuditCooldown,
  getMonthlySocialAgentUsage,
  incrementMonthlySocialAgentUsage,
  markPlatformAuditCooldown,
} from "@/lib/studio/social-agents/usage.server";
import {
  acquireSocialInFlightLock,
  releaseSocialInFlightLock,
  withBoundedTimeout,
} from "@/lib/studio/social-agents/runtime-guards.server";
import { runStudioVisionJsonCascade } from "@/lib/studio/social-agents/vision.server";

export const dynamic = "force-dynamic";
export const maxDuration = 50;

const ZERO_UUID = "00000000-0000-0000-0000-000000000000";

const platformKeyEnum = z.enum(
  SOCIAL_STRATEGIST_PLATFORM_ORDER as [string, ...string[]],
);

const postProfileSchema = z.object({
  platformKey: platformKeyEnum,
  siteId: z.string().uuid().optional().nullable(),
  siteUrl: z.string().max(600).optional(),
  brandName: z.string().max(160).optional(),
  primaryHex: z.string().max(24).optional(),
  goal: z
    .enum([
      "build_authority",
      "drive_traffic",
      "grow_followers",
      "native_monetization",
    ])
    .default("build_authority"),
  setupMode: z.enum(["scratch", "audit_existing"]).default("scratch"),
  handleOrUrl: z.string().max(300).optional(),
  currentBio: z.string().max(2500).optional(),
  recentPostsSample: z.string().max(6000).optional(),
  hardVisualConstraints: z.string().max(600).optional(),
  fromVideoKeyframes: z.boolean().optional(),
  visualFrames: z
    .array(
      z.object({
        mimeType: z.enum(["image/webp", "image/png", "image/jpeg"]),
        base64: z.string().min(40).max(2_400_000),
      }),
    )
    .max(6)
    .optional(),
});

const visionAuditSchema = z.object({
  visualContrastScore: z.number().min(0).max(100),
  observedVisualArchetypes: z.array(z.string().max(140)).max(6),
  profileStrengths: z.array(z.string().max(220)).max(5),
  visualReachKillers: z.array(z.string().max(220)).max(5),
  feedPatternSummary: z.string().max(500),
});

const profileOutputSchema = z.object({
  profileAudit: z.object({
    readinessScore: z.number().int().min(0).max(100),
    optimizedHeadlineOrName: z.string().min(4).max(260),
    optimizedBio: z.string().min(10).max(1200),
    bannerOrVisualBrief: z.string().min(10).max(600),
    setupChecklist: z
      .array(
        z.object({
          item: z.string().min(3).max(160),
          recommendation: z.string().min(6).max(360),
        }),
      )
      .min(3)
      .max(6),
    reachKillersDiagnosed: z.array(z.string().max(240)).min(2).max(5),
  }),
  platformDna: z.object({
    lockedTopicPillars: z.array(z.string().max(120)).min(2).max(4),
    voiceAndPerspectiveRule: z.string().min(8).max(320),
    topicAltitudeRule: z.string().min(8).max(360),
    formattingAndLinkRule: z.string().min(8).max(360),
    recommendedWeeklyCadence: z.string().min(6).max(200),
    recommendedSubFormat: z.string().min(3).max(80),
    brandHexLock: z.string().max(24),
    hardVisualConstraints: z.array(z.string().max(160)).max(6),
  }),
  feedPatterns: z.object({
    avoidRepeatingTopics: z.array(z.string().max(140)).max(8),
    winningVisualStyles: z.array(z.string().max(160)).min(2).max(5),
    immediateNextStep: z.string().min(8).max(280),
  }),
});

export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  const url = new URL(request.url);
  const platformKey = url.searchParams.get("platformKey") || "";
  const siteId = url.searchParams.get("siteId") || "";
  const siteScopeId =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(siteId)
      ? siteId
      : ZERO_UUID;

  let query = auth.supabase
    .from("studio_social_platform_profiles")
    .select("*")
    .eq("user_id", auth.userId)
    .eq("site_scope_id", siteScopeId)
    .order("updated_at", { ascending: false });

  if (platformKey) {
    query = query.eq("platform_key", platformKey);
  }

  const UUID_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const validSiteId = siteId && UUID_RE.test(siteId) ? siteId : null;

  const [{ data: profiles }, siteTrackerProfileRes, siteIntegRes, usage] =
    await Promise.all([
      query,
      validSiteId
        ? auth.supabase
            .from("social_tracker_profiles")
            .select("id")
            .eq("user_id", auth.userId)
            .eq("site_id", validSiteId)
            .limit(1)
            .maybeSingle()
        : Promise.resolve({ data: null as { id: string } | null }),
      validSiteId
        ? auth.supabase
            .from("studio_site_integrations")
            .select("id, provider, status, account_label, site_url")
            .eq("user_id", auth.userId)
            .eq("site_id", validSiteId)
            .eq("status", "connected")
        : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
      getMonthlySocialAgentUsage(auth.userId),
    ]);

  const trackerProfileId = siteTrackerProfileRes.data?.id ?? null;
  const { data: trackerAccounts } = trackerProfileId
    ? await auth.supabase
        .from("social_tracker_accounts")
        .select(
          "platform_id, account_handle, display_label, profile_url, current_metrics_json, authority_score, momentum_score, verification_tier",
        )
        .eq("user_id", auth.userId)
        .eq("profile_id", trackerProfileId)
        .limit(20)
    : { data: [] };

  return NextResponse.json(
    {
      ok: true,
      profiles: profiles || [],
      connectedTrackerAccounts: trackerAccounts || [],
      connectedIntegrations: siteIntegRes.data || [],
      usage,
    },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
}

export async function POST(request: Request) {
  const edge = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-social-agent-profile",
  );
  if (!edge.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many profile audit requests. Please wait a moment.",
      429,
      { retryable: true, retryAfterSec: edge.retryAfterSec ?? 60 },
    );
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  const burst = await checkStudioRateLimit(request, "studio-social-agent-profile", {
    dailyLimit: 30,
    burstLimit: 6,
  });
  if (!burst.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Profile audit burst limit reached. Retry shortly.",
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

  const parsed = postProfileSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid Platform DNA input.",
      400,
    );
  }

  const input = parsed.data;
  const cartridge = getPlatformCartridge(input.platformKey);

  const moderation = moderateStudioInput({
    texts: [
      input.handleOrUrl,
      input.currentBio,
      input.recentPostsSample,
      input.hardVisualConstraints,
    ],
    route: "/api/studio/social-agents/profile",
    userId: auth.userId,
  });
  if (!moderation.allowed) {
    return studioErrorResponse(
      "CONTENT_POLICY_VIOLATION",
      moderation.message || "Input blocked by Acceptable Use Policy.",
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

  const auditQuota = checkMonthlySocialAgentLimit({
    tier: snapshot.planTier,
    enforcementEnabled: snapshot.enforcementEnabled,
    usage,
    metric: "platformAudits",
  });
  if (!auditQuota.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "QUOTA_EXCEEDED",
        error: auditQuota.message,
        upgradeTarget: auditQuota.upgradeTarget,
      },
      { status: 429, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const hasFrames = Array.isArray(input.visualFrames) && input.visualFrames.length > 0;
  if (hasFrames && input.fromVideoKeyframes) {
    const kfQuota = checkMonthlySocialAgentLimit({
      tier: snapshot.planTier,
      enforcementEnabled: snapshot.enforcementEnabled,
      usage,
      metric: "keyframeAudits",
    });
    if (!kfQuota.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: "PLAN_UPGRADE_REQUIRED",
          error: kfQuota.message,
          upgradeTarget: kfQuota.upgradeTarget,
        },
        { status: 403, headers: STUDIO_SECURITY_HEADERS },
      );
    }
  }

  const siteScopeId = input.siteId || ZERO_UUID;
  const cooldown = await checkPlatformAuditCooldown({
    userId: auth.userId,
    siteScopeId,
    platformKey: cartridge.key,
    tier: snapshot.planTier,
    enforcementEnabled: snapshot.enforcementEnabled,
  });
  if (!cooldown.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      `Platform Brand DNA for ${cartridge.displayName} was recently audited. Please wait ${Math.ceil((cooldown.retryAfterSec || 60) / 60)} min(s) before re-auditing.`,
      429,
      { retryable: true, retryAfterSec: cooldown.retryAfterSec ?? 600 },
    );
  }

  const lockScope = `profile:${cartridge.key}`;
  const lock = await acquireSocialInFlightLock(auth.userId, lockScope, 24);
  if (!lock.acquired) {
    return studioErrorResponse(
      "RATE_LIMITED",
      `A ${cartridge.displayName} Brand DNA audit is already running. Please wait a few seconds for it to finish.`,
      429,
      { retryable: true, retryAfterSec: 10 },
    );
  }

  try {
  // Pull Website Brand DNA V2 + STRICTLY site-scoped Connected Social Snapshot (3.5s ceiling)
  const [siteBrain, siteTrackerAndInteg] = await Promise.all([
    withBoundedTimeout(
      loadCanonicalSiteBrain({
        supabase: auth.supabase,
        userId: auth.userId,
        siteId: input.siteId || undefined,
        siteUrl: input.siteUrl,
        fallback: { siteName: input.brandName },
      }),
      3_500,
      null,
    ),
    withBoundedTimeout<Record<string, unknown> | null>(
      (async () => {
        if (!input.siteId) return null;
        const [trackerProfRes, integRes] = await Promise.all([
          auth.supabase
            .from("social_tracker_profiles")
            .select("id")
            .eq("user_id", auth.userId)
            .eq("site_id", input.siteId)
            .limit(1)
            .maybeSingle(),
          auth.supabase
            .from("studio_site_integrations")
            .select("provider, account_label, site_url")
            .eq("user_id", auth.userId)
            .eq("site_id", input.siteId)
            .eq("status", "connected")
            .ilike("provider", cartridge.channelSlot)
            .limit(1)
            .maybeSingle(),
        ]);

        let trackerAcc: Record<string, unknown> | null = null;
        if (trackerProfRes.data?.id) {
          const { data } = await auth.supabase
            .from("social_tracker_accounts")
            .select(
              "platform_id, account_handle, profile_url, current_metrics_json, authority_score, momentum_score, verification_tier",
            )
            .eq("user_id", auth.userId)
            .eq("profile_id", trackerProfRes.data.id)
            .ilike("platform_id", cartridge.channelSlot)
            .limit(1)
            .maybeSingle();
          trackerAcc = (data as Record<string, unknown> | null) ?? null;
        }

        if (!trackerAcc && !integRes.data) return null;
        return {
          ...(trackerAcc || {}),
          handle:
            (trackerAcc?.account_handle as string | undefined) ||
            (integRes.data?.account_label as string | undefined) ||
            undefined,
          profile_url:
            (trackerAcc?.profile_url as string | undefined) ||
            (integRes.data?.site_url as string | undefined) ||
            undefined,
          oauthConnected: Boolean(integRes.data),
        };
      })(),
      3_000,
      null,
    ),
  ]);

  const connectedSnapshot = siteTrackerAndInteg || {};
  const primaryHex = input.primaryHex || "#5271FF";

  // Optional Multimodal Vision Audit (AWS Bedrock Nova Pro/Lite primary -> Gemini fallback + 7d SHA-256 KV cache)
  let visionInsights: z.infer<typeof visionAuditSchema> | null = null;
  let visionMeta: { provider: string; model: string; cached: boolean } | null = null;

  if (hasFrames && input.visualFrames) {
    const visionRes = await runStudioVisionJsonCascade({
      namespace: `social_profile_${cartridge.key}`,
      route: "/api/studio/social-agents/profile:vision",
      systemPrompt: `You are a strict 2027 ${cartridge.displayName} visual creative director and feed auditor. Return valid JSON only matching the requested schema.`,
      userPrompt: `Audit these ${input.visualFrames.length} profile/feed visual frames for ${cartridge.displayName}.
Winning Visual Archetypes on ${cartridge.displayName}: ${cartridge.visualAndVideoRules.winningArchetypes.join(" | ")}.
Hard Anti-Patterns: ${cartridge.visualAndVideoRules.hardAntiPatterns.join(" | ")}.
Return strict JSON with keys: visualContrastScore (0-100), observedVisualArchetypes (string[]), profileStrengths (string[]), visualReachKillers (string[]), feedPatternSummary (string).`,
      images: input.visualFrames,
      parseOutput: (raw) => visionAuditSchema.parse(raw),
      maxTokens: 1100,
    });
    if (visionRes.ok) {
      visionInsights = visionRes.data;
      visionMeta = {
        provider: visionRes.provider,
        model: visionRes.model,
        cached: visionRes.cached,
      };
    }
  }

  let resultData: z.infer<typeof profileOutputSchema>;
  let modelUsed = "deterministic-fallback";

  if (isStudioAiConfigured()) {
    const systemPrompt = [
      `You are an elite 2027 ${cartridge.displayName} Strategist & Profile Architect.`,
      `STRICT BRAND ISOLATION & FACTUAL INTEGRITY: Write 100% specifically for the active website/brand provided below (its exact industry, services, audience, and geography). NEVER inject generic AI/SEO/SaaS jargon or unrelated niche terms unless the active website itself is an AI/SEO business. NEVER invent fake follower counts, fake client counts, or fake benchmarks.`,
      `PLATFORM 2027 ALGORITHM REALITY: ${cartridge.algorithm2027Summary}`,
      `NON-NEGOTIABLE RULES:\n- ${cartridge.algorithm2027Rules.join("\n- ")}`,
      `TOPIC ALTITUDE PRINCIPLE: ${cartridge.topicAltitudePrinciple}`,
      `VISUAL / VIDEO STANDARDS: Primary Aspect ${cartridge.visualAndVideoRules.primaryAspectRatio} (${cartridge.visualAndVideoRules.dimensionsPx.width}x${cartridge.visualAndVideoRules.dimensionsPx.height}). Safe zones: ${cartridge.visualAndVideoRules.safeZonesSummary}`,
      `PROFILE OPTIMIZATION TARGETS:\n- ${cartridge.profileOptimizationFields.join("\n- ")}`,
      siteBrain ? formatSiteBrainSystemBlock(siteBrain) : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const userPrompt = `Build a complete, concrete, zero-fluff Platform Brand DNA & Profile Optimization Audit for ${cartridge.displayName}.
- Setup Mode: ${input.setupMode}
- Primary Goal: ${input.goal}
- Brand / Site: ${input.brandName || siteBrain?.siteName || "Connected Brand"} (${input.siteUrl || siteBrain?.siteUrl || "N/A"})
- Exact Brand Niche: ${siteBrain?.niche || "Use the connected website's domain and content"}
- Exact Target Audience: ${siteBrain?.audience || "Use the connected website's audience"}
- Exact Brand Hex Lock: ${primaryHex}
- Handle / Profile URL: ${input.handleOrUrl || (connectedSnapshot as { handle?: string }).handle || "Not connected yet (standalone strategy mode)"}
- Connected Social Stats (for this site only): ${Object.keys(connectedSnapshot).length > 0 ? JSON.stringify(connectedSnapshot) : "No social account connected yet for this site"}
- Current Bio / About: ${input.currentBio || "Starting from scratch"}
- Recent Posts Sample: ${input.recentPostsSample || "None provided"}
- Hard User Visual Constraints: ${input.hardVisualConstraints || "None specified"}
${visionInsights ? `- Multimodal Vision Feed Audit Insights: ${JSON.stringify(visionInsights)}` : ""}

Output crisp, immediately copy-pasteable recommendations aligned strictly to ${cartridge.displayName}'s 2027 rules and this brand's exact industry.`;

    try {
      const llm = await generateStudioStructured({
        schema: profileOutputSchema,
        schemaName: `social_platform_dna_${cartridge.key}`,
        profile: "fast",
        compact: true,
        maxOutputTokens: 1800,
        timeoutMs: 14_000,
        deadline: AbortSignal.timeout(19_500),
        temperature: 0.35,
        systemPrompt,
        userPrompt,
      });
      resultData = llm.data;
      modelUsed = llm.model || "studio-llm";
    } catch {
      resultData = buildDeterministicProfileFallback(
        cartridge,
        input.brandName || siteBrain?.siteName || "Your Brand",
        primaryHex,
        siteBrain,
        input.hardVisualConstraints,
        visionInsights,
      );
    }
  } else {
    resultData = buildDeterministicProfileFallback(
      cartridge,
      input.brandName || siteBrain?.siteName || "Your Brand",
      primaryHex,
      siteBrain,
      input.hardVisualConstraints,
      visionInsights,
    );
  }

  const nowIso = new Date().toISOString();
  const { data: savedRow, error: upsertErr } = await auth.supabase
    .from("studio_social_platform_profiles")
    .upsert(
      {
        user_id: auth.userId,
        site_id: input.siteId || null,
        site_scope_id: siteScopeId,
        platform_key: cartridge.key,
        goal: input.goal,
        setup_mode: input.setupMode,
        handle_or_url:
          input.handleOrUrl ||
          (connectedSnapshot as { handle?: string }).handle ||
          null,
        profile_audit_json: {
          ...resultData.profileAudit,
          visionInsights,
          visionMeta,
        },
        platform_dna_json: resultData.platformDna,
        feed_patterns_json: resultData.feedPatterns,
        connected_snapshot_json: connectedSnapshot,
        last_audited_at: nowIso,
        updated_at: nowIso,
      },
      { onConflict: "user_id,site_scope_id,platform_key" },
    )
    .select("*")
    .single();

  if (upsertErr) {
    return studioErrorResponse(
      "INTERNAL_ERROR",
      "Could not save Platform Brand DNA profile.",
      500,
    );
  }

  await Promise.all([
    incrementMonthlySocialAgentUsage(auth.userId, {
      platformAudits: 1,
      keyframeAudits: hasFrames && input.fromVideoKeyframes ? 1 : 0,
    }),
    markPlatformAuditCooldown({
      userId: auth.userId,
      siteScopeId,
      platformKey: cartridge.key,
      tier: snapshot.planTier,
    }),
    logStudioUsageLedger({
      userId: auth.userId,
      siteId: input.siteId || null,
      domain: input.siteUrl || siteBrain?.siteUrl || null,
      actionType: "social_platform_dna_audit",
      model: modelUsed,
      planTier: snapshot.planTier,
      periodKey: snapshot.periodKey,
      estimatedUsdMicros: hasFrames ? 4500 : 1200,
    }),
  ]);

  return NextResponse.json(
    {
      ok: true,
      profile: savedRow,
      visionMeta,
      usedFallback: modelUsed === "deterministic-fallback",
      policyLabel: STUDIO_PLAN_POLICIES[snapshot.planTier].label,
    },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
  } catch (err) {
    return studioErrorResponse(
      "UPSTREAM_UNAVAILABLE",
      err instanceof Error
        ? `Platform DNA audit interrupted: ${err.message}`
        : "Platform DNA audit temporarily unavailable. Please retry.",
      503,
      { retryable: true, retryAfterSec: 5 },
    );
  } finally {
    await releaseSocialInFlightLock(auth.userId, lockScope);
  }
}

function buildDeterministicProfileFallback(
  cartridge: ReturnType<typeof getPlatformCartridge>,
  brandName: string,
  primaryHex: string,
  siteBrain: SiteBrainContext | null,
  hardConstraints?: string,
  vision?: z.infer<typeof visionAuditSchema> | null,
): z.infer<typeof profileOutputSchema> {
  const niche = (siteBrain?.niche || "").trim();
  const audience = (siteBrain?.audience || "").trim();
  const offer = (siteBrain?.coreOfferSummary || "").trim();
  const siteHost = (siteBrain?.apexHost || "").trim();
  const pillars =
    siteBrain?.verifiedPillars && siteBrain.verifiedPillars.length >= 2
      ? siteBrain.verifiedPillars.slice(0, 4)
      : niche
        ? [
            `${niche} Guides & Walkthroughs`,
            `Common Mistakes & Pitfalls in ${niche}`,
            `Client & Practical Case Breakdowns`,
          ]
        : [
            `${brandName} Core Services & Guides`,
            `Common Client Mistakes & Solutions`,
            `Real-World Lessons & Checklists`,
          ];

  const headline = niche
    ? `${brandName} | ${niche}`.slice(0, 140)
    : `${brandName} — Official ${cartridge.displayName} Profile`;

  const bio = offer
    ? `${offer}${siteHost ? ` Explore resources at ${siteHost}.` : ""}`.slice(0, 480)
    : niche
      ? `Helping ${audience || "clients and readers"} navigate ${niche} with clear, practical guidance from ${brandName}.${siteHost ? ` Visit ${siteHost}.` : ""}`.slice(0, 480)
      : `Practical guidance, checklists, and clear answers from ${brandName}.${siteHost ? ` Visit ${siteHost}.` : ""}`;

  return {
    profileAudit: {
      readinessScore: vision ? Math.round(vision.visualContrastScore * 0.85) : 55,
      optimizedHeadlineOrName: headline,
      optimizedBio: bio,
      bannerOrVisualBrief: `Design using ${cartridge.visualAndVideoRules.primaryAspectRatio} (${cartridge.visualAndVideoRules.dimensionsPx.width}x${cartridge.visualAndVideoRules.dimensionsPx.height}) featuring ${brandName}'s primary brand color (${primaryHex}) with crisp contrast and clean typography. ${cartridge.visualAndVideoRules.safeZonesSummary}`,
      setupChecklist: cartridge.profileOptimizationFields.slice(0, 5).map((f) => ({
        item: f,
        recommendation: `Align this section specifically with ${brandName}'s ${niche || "core"} focus and ${cartridge.displayName}'s 2027 ranking signals.`,
      })),
      reachKillersDiagnosed:
        vision?.visualReachKillers.length
          ? vision.visualReachKillers
          : cartridge.visualAndVideoRules.hardAntiPatterns.slice(0, 3),
    },
    platformDna: {
      lockedTopicPillars: pillars,
      voiceAndPerspectiveRule: cartridge.algorithm2027Rules[0] || "Clear, practitioner-first voice grounded in real experience.",
      topicAltitudeRule: cartridge.topicAltitudePrinciple,
      formattingAndLinkRule: cartridge.formattingGuards.linkPlacementRule,
      recommendedWeeklyCadence: "3–4 focused posts/week + consistent replies to relevant niche discussions",
      recommendedSubFormat: cartridge.subFormats[0]?.id || "standard_post",
      brandHexLock: primaryHex,
      hardVisualConstraints: hardConstraints
        ? hardConstraints.split(/[,\n]+/).map((s) => s.trim()).filter(Boolean).slice(0, 5)
        : [],
    },
    feedPatterns: {
      avoidRepeatingTopics: [],
      winningVisualStyles: cartridge.visualAndVideoRules.winningArchetypes.slice(0, 4),
      immediateNextStep: `Move to Tab 2 (Post Idea Cards) to generate niche-specific ${cartridge.displayName} ideas for ${brandName}.`,
    },
  };
}
