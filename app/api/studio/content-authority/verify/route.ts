import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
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
  checkMonthlySocialAgentLimit,
  getMonthlySocialAgentUsage,
  incrementMonthlySocialAgentUsage,
} from "@/lib/studio/social-agents/usage.server";
import { runStudioVisionJsonCascade } from "@/lib/studio/social-agents/vision.server";
import {
  computeContentAuthorityScore,
  computeSimHash64,
  hammingDistance64,
  preAnalyzeGritTranscript,
  type CaMediaProvenanceKind,
  type Layer2SemanticSignals,
} from "@/lib/content-authority/ca-engine";
import {
  checkOutboundCitationsHead,
  persistVerifiedCaReceipt,
  verifyGritProvenanceToken,
} from "@/lib/content-authority/persistence.server";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const verifyCaRequestSchema = z.object({
  platform: z.string().min(2).max(40).default("blog"),
  contentFormat: z.string().min(2).max(60).default("post"),
  title: z.string().min(2).max(280),
  publishedText: z.string().min(30).max(50_000),
  initialAiDraft: z.string().max(50_000).optional(),
  sourceUrl: z.string().max(800).optional(),
  siteId: z.string().uuid().optional().nullable(),
  sourceOrigin: z
    .enum([
      "studio_writer",
      "studio_social",
      "external_grit_miner",
      "external_paste",
      "hybrid_studio_and_external",
    ])
    .default("external_paste"),
  humanWordCount: z.number().int().min(0).max(100_000).optional(),
  substantiveTurns: z.number().int().min(0).max(500).optional(),
  activeResearchMins: z.number().min(0).max(600).optional(),
  activeWritingMins: z.number().min(0).max(600).optional(),
  explicitEditDelta: z.number().min(0).max(1).optional(),
  externalTranscript: z.string().max(40_000).optional(),
  gritProvenanceToken: z.string().max(2400).optional().nullable(),
  chatScreenshots: z
    .array(
      z.object({
        mimeType: z.enum(["image/webp", "image/png", "image/jpeg"]),
        base64: z.string().min(40).max(2_400_000),
      }),
    )
    .max(3)
    .optional(),
  mediaProvenance: z
    .enum([
      "none",
      "c2pa_hardware_verified",
      "original_screenshot_or_chart",
      "original_video_walkthrough",
      "brand_vector_carousel",
      "c2pa_ai_disclosed",
      "unverified_or_stock",
    ])
    .default("none"),
  mediaCount: z.number().int().min(0).max(20).optional(),
  carouselSlideCount: z.number().int().min(1).max(30).optional(),
  isPublic: z.boolean().default(true),
  issueReceipt: z.boolean().default(true),
});

const layer2JudgeSchema = z.object({
  evidenceRatio: z.number().min(0).max(1),
  originalityRatio: z.number().min(0).max(1),
  frictionSignalCount: z.number().int().min(0).max(4),
  claimsFirstPersonExperience: z.boolean(),
  fabricatedMetricDetected: z.boolean().default(false),
  aiPolishedGrammarRatio: z.number().min(0).max(1).default(0),
  proofBullets: z.array(z.string().max(220)).max(4).default([]),
});

const screenshotAuditSchema = z.object({
  topicRelevant: z.boolean(),
  estimatedHumanTurnsVisible: z.number().int().min(0).max(30),
  showsRealIterativeEffort: z.boolean(),
  summary: z.string().max(320),
});

export async function POST(request: Request) {
  const edge = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-ca-verify",
  );
  if (!edge.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many verification requests. Please wait a moment.",
      429,
      { retryable: true, retryAfterSec: edge.retryAfterSec ?? 60 },
    );
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  const burst = await checkStudioRateLimit(request, "studio-ca-verify", {
    dailyLimit: 120,
    burstLimit: 12,
  });
  if (!burst.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Verification burst limit reached. Retry shortly.",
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
  const parsed = verifyCaRequestSchema.safeParse(body);
  if (!parsed.success) {
    return studioErrorResponse(
      "INVALID_INPUT",
      parsed.error.issues[0]?.message || "Invalid CA verification payload.",
      400,
    );
  }

  const input = parsed.data;
  const moderation = moderateStudioInput({
    texts: [input.title, input.publishedText.slice(0, 10_000)],
    route: "/api/studio/content-authority/verify",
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

  const caQuota = checkMonthlySocialAgentLimit({
    tier: snapshot.planTier,
    enforcementEnabled: snapshot.enforcementEnabled,
    usage,
    metric: "caVerifications",
  });
  if (!caQuota.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "QUOTA_EXCEEDED",
        error: caQuota.message,
        upgradeTarget: caQuota.upgradeTarget,
      },
      { status: 429, headers: STUDIO_SECURITY_HEADERS },
    );
  }

  const hasScreenshots =
    Array.isArray(input.chatScreenshots) && input.chatScreenshots.length > 0;
  if (hasScreenshots) {
    const visQuota = checkMonthlySocialAgentLimit({
      tier: snapshot.planTier,
      enforcementEnabled: snapshot.enforcementEnabled,
      usage,
      metric: "caVisionAudits",
    });
    if (!visQuota.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: "QUOTA_EXCEEDED",
          error: visQuota.message,
          upgradeTarget: visQuota.upgradeTarget,
        },
        { status: 429, headers: STUDIO_SECURITY_HEADERS },
      );
    }
  }

  // 1. $0 Grit Pre-Analyzer + Signed Token Verification + Hybrid Effort Merge
  const verifiedToken = verifyGritProvenanceToken(
    input.gritProvenanceToken,
    auth.userId,
  );
  const externalPre = input.externalTranscript
    ? preAnalyzeGritTranscript(input.externalTranscript, input.platform)
    : null;

  const mergedHumanWords =
    (input.humanWordCount || 0) +
    (verifiedToken?.humanWordCount || 0) +
    (externalPre?.passesGritGate ? externalPre.humanWordCount : 0);
  const mergedTurns =
    (input.substantiveTurns || 0) +
    (verifiedToken?.substantiveTurns || 0) +
    (externalPre?.passesGritGate ? externalPre.substantiveTurns : 0);
  const mergedResearchMins =
    (input.activeResearchMins || 0) +
    (verifiedToken?.activeResearchMins || 0) +
    (externalPre?.passesGritGate
      ? Math.min(40, Math.max(4, Math.round(externalPre.humanWordCount / 32)))
      : 0);
  const mergedWritingMins = Math.max(0, input.activeWritingMins || 0);

  // 2. Parallel $0 Forensics: Live HEAD Citation Check + SimHash Duplicate Check + OAuth Check
  const candidateSimHash = computeSimHash64(input.publishedText);
  const [citationAudit, priorReceiptsRes, integrationsRes] = await Promise.all([
    checkOutboundCitationsHead(input.publishedText),
    auth.supabase
      .from("ca_receipts")
      .select("simhash_64")
      .eq("user_id", auth.userId)
      .order("created_at", { ascending: false })
      .limit(40),
    input.siteId
      ? auth.supabase
          .from("studio_site_integrations")
          .select("provider, status")
          .eq("user_id", auth.userId)
          .eq("site_id", input.siteId)
          .eq("status", "connected")
      : Promise.resolve({ data: [] as Array<{ provider: string; status: string }> }),
  ]);

  const isNearDuplicate = (priorReceiptsRes.data || []).some(
    (r) => hammingDistance64(candidateSimHash, String(r.simhash_64 || "")) <= 4,
  );
  const connectedProviders = new Set(
    (integrationsRes.data || []).map((r) => String(r.provider || "").toLowerCase()),
  );
  const platformRoot = input.platform.split("_")[0] || input.platform;
  const authorOAuthConnected = connectedProviders.has(platformRoot);

  // 3. Optional Vision Screenshot Audit (AWS Bedrock Nova primary -> Gemini Vision fallback + SHA-256 KV cache!)
  let screenshotAudit: Record<string, unknown> = {};
  let visionTopicMatched = false;

  if (hasScreenshots && input.chatScreenshots) {
    const visionRes = await runStudioVisionJsonCascade({
      namespace: "ca_chat_proof_audit",
      route: "/api/studio/content-authority/verify:vision",
      systemPrompt:
        "You are an unbiased Content Authority forensic auditor. Inspect uploaded AI chat screenshots (ChatGPT, Claude, Gemini, etc.) and determine whether they genuinely match the post's topic and show real multi-turn human iteration (NOT fake, unrelated, or 1-prompt dumps). Return strict JSON only.",
      userPrompt: `Post Title: ${input.title}
Post Excerpt: ${input.publishedText.slice(0, 1000)}

Inspect the ${input.chatScreenshots.length} screenshot(s) and return JSON:
{ "topicRelevant": boolean, "estimatedHumanTurnsVisible": number, "showsRealIterativeEffort": boolean, "summary": string }`,
      images: input.chatScreenshots,
      parseOutput: (raw) => screenshotAuditSchema.parse(raw),
      maxTokens: 500,
    });
    if (visionRes.ok) {
      visionTopicMatched =
        visionRes.data.topicRelevant && visionRes.data.showsRealIterativeEffort;
      screenshotAudit = {
        ...visionRes.data,
        provider: visionRes.provider,
        model: visionRes.model,
        cached: visionRes.cached,
      };
    }
  }

  // 4. Layer 2 Fast Semantic Judge (~$0.0004, strictly honors Stanford HAI ESL fairness guard!)
  let layer2: Layer2SemanticSignals | undefined;
  let judgeModel = "deterministic-layer1";

  if (isStudioAiConfigured()) {
    try {
      const judge = await generateStudioStructured({
        schema: layer2JudgeSchema,
        schemaName: "ca_layer2_semantic_judge",
        profile: "fast",
        compact: true,
        maxOutputTokens: 550,
        timeoutMs: 11_000,
        deadline: AbortSignal.timeout(15_000),
        temperature: 0.15,
        systemPrompt: `You are a neutral, strictly unbiased Content Authority (CA) semantic evidence judge (V8.6).
CRITICAL FAIRNESS LAWS:
1. STANFORD HAI ESL SAFEGUARD: NEVER penalize non-native English writers, simple syntax, or formal transitions. Evaluate ONLY concrete observable evidence, lived friction, and originality.
2. HOLLOW "I" RULE: First-person claims ("I tested...") only count as backed when supported by >=2 of 4 friction signals: (a) specific failure/limitation, (b) exact measured metric/time/cost, (c) exact UI/workflow path, or (d) concrete visual/data artifact.
3. ZERO SELF-DEALING: Judge Studio drafts and external drafts with the exact same rigor.`,
        userPrompt: `Evaluate this ${input.platform} piece:
Title: ${input.title}
Working Outbound Citations Verified: ${citationAudit.workingCount} | Broken 404 Citations: ${citationAudit.brokenUrls.length}
Media Provenance: ${input.mediaProvenance}
${externalPre?.extractedHumanExcerpts?.length ? `Verified Human Session Excerpts:\n- ${externalPre.extractedHumanExcerpts.join("\n- ")}` : ""}

Published Text:
${input.publishedText.slice(0, 7500)}

Return strict JSON calibrating evidenceRatio (0..1), originalityRatio (0..1), frictionSignalCount (0..4), claimsFirstPersonExperience, fabricatedMetricDetected, aiPolishedGrammarRatio (0..1), and 2–4 concise factual proofBullets.`,
      });
      layer2 = judge.data;
      judgeModel = judge.model || "studio-llm";
    } catch {
      // gracefully falls back to Layer 1 deterministic scoring
    }
  }

  // Determine effective source origin cleanly
  let effectiveOrigin = input.sourceOrigin;
  if (
    (input.sourceOrigin === "studio_social" || input.sourceOrigin === "studio_writer") &&
    (verifiedToken || externalPre?.passesGritGate || visionTopicMatched)
  ) {
    effectiveOrigin = "hybrid_studio_and_external";
  } else if (
    input.sourceOrigin === "external_paste" &&
    externalPre?.passesGritGate
  ) {
    effectiveOrigin = "external_grit_miner";
  }

  // 5. Run Master Neutral V8.6 CA Engine
  const evaluation = computeContentAuthorityScore({
    platform: input.platform,
    contentFormat: input.contentFormat,
    publishedText: input.publishedText,
    initialAiDraft: input.initialAiDraft,
    sourceOrigin: effectiveOrigin,
    humanWordCount: mergedHumanWords,
    substantiveTurns: mergedTurns,
    activeResearchMins: mergedResearchMins,
    activeWritingMins: mergedWritingMins,
    explicitEditDelta: input.explicitEditDelta,
    hasSignedProvenanceToken: Boolean(verifiedToken || externalPre?.passesGritGate),
    hasVisionScreenshotProof: hasScreenshots,
    visionScreenshotTopicMatched: visionTopicMatched,
    authorOAuthConnected,
    brandDnaAligned: Boolean(input.siteId || authorOAuthConnected),
    mediaProvenance: input.mediaProvenance as CaMediaProvenanceKind,
    mediaCount: input.mediaCount,
    carouselSlideCount: input.carouselSlideCount,
    brokenCitationUrlsCount: citationAudit.brokenUrls.length,
    workingPrimaryCitationsCount: citationAudit.workingCount,
    isNearDuplicateOfPriorWork: isNearDuplicate,
    layer2,
  });

  // 6. Persist immutable ca_receipt + recompute Bayesian PCA & 2027-2028 Daily Effort Rollup
  let receipt:
    | {
        receiptId: string;
        receiptCode: string;
        receiptUrl: string;
        pcaRollup: Awaited<ReturnType<typeof persistVerifiedCaReceipt>>["pcaRollup"];
      }
    | null = null;

  if (input.issueReceipt) {
    receipt = await persistVerifiedCaReceipt({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId: input.siteId || null,
      platform: input.platform,
      contentFormat: input.contentFormat,
      title: input.title,
      publishedText: input.publishedText,
      sourceUrl: input.sourceUrl || null,
      intakeSource:
        hasScreenshots
          ? "vision_screenshots"
          : externalPre?.passesGritGate
            ? "grit_miner_paste"
            : verifiedToken
              ? "grit_miner_token"
              : input.sourceOrigin,
      humanWordCount: mergedHumanWords,
      substantiveTurns: mergedTurns,
      activeResearchMins: mergedResearchMins,
      activeWritingMins: mergedWritingMins,
      provenanceToken: input.gritProvenanceToken || null,
      screenshotAudit,
      platformMetadata: {
        mediaProvenance: input.mediaProvenance,
        citationAudit,
        isNearDuplicate,
      },
      evaluation,
      isPublic: input.isPublic,
    });
  }

  await Promise.all([
    incrementMonthlySocialAgentUsage(auth.userId, {
      caVerifications: 1,
      caVisionAudits: hasScreenshots ? 1 : 0,
    }),
    logStudioUsageLedger({
      userId: auth.userId,
      siteId: input.siteId || null,
      domain: input.sourceUrl || null,
      actionType: hasScreenshots ? "ca_verify_with_vision" : "ca_verify",
      model: judgeModel,
      planTier: snapshot.planTier,
      periodKey: snapshot.periodKey,
      estimatedUsdMicros: hasScreenshots ? 3900 : 450,
    }),
  ]);

  return NextResponse.json(
    {
      ok: true,
      evaluation,
      citationAudit,
      screenshotAudit: hasScreenshots ? screenshotAudit : null,
      receipt,
    },
    { status: 200, headers: STUDIO_SECURITY_HEADERS },
  );
}
