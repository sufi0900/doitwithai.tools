import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import { moderateStudioInput } from "@/lib/safety/content-moderation.server";
import { studioErrorResponse } from "@/lib/studio/security-guard.server";
import {
  deleteBrandKnowledgeAssetAndStorage,
  extractArticleAttachmentOnly,
  findDuplicateBrandKnowledgeAsset,
  getMonthlyVaultUsage,
  incrementMonthlyVaultUsage,
  ingestBrandKnowledgeAsset,
  invalidateSiteBrainKvForVault,
  listBrandKnowledgeAssets,
  mapAssetRow,
} from "@/lib/studio/knowledge-vault.server";
import { sanitizeUntrustedKnowledgeText } from "@/lib/studio/knowledge-vault.types";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const ingestBodySchema = z.object({
  siteId: z.string().trim().min(1).max(120),
  siteUrl: z.string().trim().max(500).optional(),
  siteNiche: z.string().trim().max(240).optional(),
  knownPillars: z.array(z.string().max(120)).max(12).optional(),
  assetKind: z.enum(["instruction", "document", "url", "video", "image"]),
  title: z.string().trim().max(180).optional(),
  scope: z.enum(["always_on", "topic_scoped", "article_only"]).optional(),
  rawText: z.string().max(120_000).optional(),
  sourceUrl: z.string().trim().max(1200).optional(),
  allowUrlCitation: z.boolean().optional(),
  pillarLabel: z.string().trim().max(120).optional(),
  imageBase64: z.string().max(7_200_000).optional(),
  imageMimeType: z.string().max(60).optional(),
  allowImagePlacement: z.boolean().optional(),
  imageNotes: z.string().max(1200).optional(),
  extractOnly: z.boolean().optional(),
});

const patchBodySchema = z.object({
  id: z.string().uuid(),
  siteId: z.string().trim().min(1).max(120),
  siteUrl: z.string().trim().max(500).optional(),
  title: z.string().trim().min(1).max(180).optional(),
  scope: z.enum(["always_on", "topic_scoped", "article_only"]).optional(),
  enabled: z.boolean().optional(),
  allowUrlCitation: z.boolean().optional(),
  allowImagePlacement: z.boolean().optional(),
  pillarLabel: z.string().trim().max(120).nullable().optional(),
});

export async function GET(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", "Sign in to access your Brand Knowledge Vault.", 401);
  }

  const url = new URL(request.url);
  const siteId = (url.searchParams.get("siteId") || "").trim();
  if (!siteId) {
    return studioErrorResponse("INVALID_INPUT", "Missing siteId query parameter.", 400);
  }

  const [assets, quota, usage] = await Promise.all([
    listBrandKnowledgeAssets({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId,
    }),
    getStudioQuotaSnapshotForUser(auth.userId),
    getMonthlyVaultUsage(auth.userId),
  ]);

  const policy = STUDIO_PLAN_POLICIES[quota.planTier];
  const totalIndexedChars = assets.reduce((sum, a) => sum + (a.charCount || 0), 0);
  const totalChunks = assets.reduce((sum, a) => sum + (a.chunkCount || 0), 0);

  return NextResponse.json(
    {
      ok: true,
      assets,
      usage: {
        monthKey: usage.monthKey,
        ingestionsUsed: usage.ingestions,
        ingestionsLimit: policy.limits.knowledgeVaultMonthlyIngestions,
        visionUsed: usage.visionIndexes,
        visionLimit: policy.limits.knowledgeVaultMonthlyVisionIndexes,
        extractOnlyUsed: usage.extractOnly,
        extractOnlyLimit: policy.limits.articleExtractOnlyMonthlyCap,
        totalIndexedChars,
        totalChunks,
      },
      plan: {
        tier: quota.planTier,
        label: policy.label,
        maxAssetsPerSite: policy.limits.knowledgeVaultAssetsPerSite,
        maxAlwaysOnPerSite: policy.limits.knowledgeVaultMaxAlwaysOnPerSite,
        maxFileMb: policy.limits.knowledgeVaultMaxFileMb,
        maxChunksPerAsset: policy.limits.knowledgeVaultMaxChunksPerAsset,
        maxAttachments: policy.limits.articleContextAttachmentsMax,
        editorialRulesMaxChars: policy.limits.editorialRulesMaxChars,
        visionImagesUnlocked: policy.features.knowledgeVaultVisionImages,
        hybridVectorRagUnlocked: policy.features.knowledgeVaultHybridVectorRag,
        crossStudioSyncUnlocked: policy.features.knowledgeVaultCrossStudioSync,
      },
    },
    { headers: privateResponseHeaders },
  );
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-knowledge-vault-post",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Too many Knowledge Vault uploads right now. Please wait a moment and retry.",
      429,
      { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
    );
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", "Sign in to add assets to your Brand Knowledge Vault.", 401);
  }

  const burst = await checkStudioRateLimit(request, "studio-knowledge-vault-post", {
    dailyLimit: 120,
    burstLimit: 12,
  });
  if (!burst.allowed) {
    return studioErrorResponse(
      "RATE_LIMITED",
      "Upload rate limit reached. Please pause for a minute before adding more assets.",
      429,
      { retryable: true, retryAfterSec: 45 },
    );
  }

  let body: z.infer<typeof ingestBodySchema>;
  try {
    const raw = await request.json();
    body = ingestBodySchema.parse(raw);
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid knowledge asset payload.",
      422,
    );
  }

  // Zero-latency AUP moderation BEFORE any quota, storage, Vision, or Embedding work
  const moderation = moderateStudioInput({
    texts: [body.title, body.rawText, body.imageNotes, body.sourceUrl],
    route: "/api/studio/knowledge-vault",
    userId: auth.userId,
  });
  if (!moderation.allowed) {
    return studioErrorResponse(
      "CONTENT_POLICY_VIOLATION",
      moderation.message || "This content violates our Acceptable Use Policy.",
      400,
      { retryable: false },
    );
  }

  const [quota, usage] = await Promise.all([
    getStudioQuotaSnapshotForUser(auth.userId),
    getMonthlyVaultUsage(auth.userId),
  ]);
  const policy = STUDIO_PLAN_POLICIES[quota.planTier];

  // Plan gate: Vision image indexing requires Pro+ (when enforcement enabled)
  if (
    quota.enforcementEnabled &&
    body.assetKind === "image" &&
    !policy.features.knowledgeVaultVisionImages
  ) {
    return studioErrorResponse(
      "FORBIDDEN",
      "Vision Image Indexing & Auto-Placement is available on Pro and Agency plans. Upgrade to upload proprietary screenshots and charts to your Brand Knowledge Vault.",
      403,
    );
  }

  // Server-side plan file/image byte ceiling (prevents bypassing browser maxFileMb check)
  if (body.assetKind === "image" && body.imageBase64) {
    const cleanB64 = body.imageBase64.replace(/^data:[^;]+;base64,/, "");
    const approxBytes = Math.floor((cleanB64.length * 3) / 4);
    const maxImgBytes = Math.min(policy.limits.knowledgeVaultMaxFileMb * 1024 * 1024, 5_000_000);
    if (approxBytes > maxImgBytes) {
      return studioErrorResponse(
        "INVALID_INPUT",
        `Image exceeds the ${(maxImgBytes / (1024 * 1024)).toFixed(0)} MB limit for your ${policy.label} plan.`,
        413,
      );
    }
  }

  // Lightweight extraction-only mode for per-article attachments (ephemeral, monthly-capped)
  if (body.extractOnly) {
    if (
      quota.enforcementEnabled &&
      policy.limits.articleExtractOnlyMonthlyCap >= 0 &&
      usage.extractOnly >= policy.limits.articleExtractOnlyMonthlyCap
    ) {
      return studioErrorResponse(
        "FORBIDDEN",
        `You have reached your ${policy.label} monthly limit of ${policy.limits.articleExtractOnlyMonthlyCap} one-off article extractions. Save recurring proof to your Brand Knowledge Vault or upgrade for higher monthly capacity.`,
        403,
      );
    }
    if (
      quota.enforcementEnabled &&
      body.assetKind === "image" &&
      policy.limits.knowledgeVaultMonthlyVisionIndexes >= 0 &&
      usage.visionIndexes >= policy.limits.knowledgeVaultMonthlyVisionIndexes
    ) {
      return studioErrorResponse(
        "FORBIDDEN",
        `You have reached your ${policy.label} monthly limit of ${policy.limits.knowledgeVaultMonthlyVisionIndexes} Vision proof image analyses.`,
        403,
      );
    }

    try {
      const extracted = await extractArticleAttachmentOnly({
        userId: auth.userId,
        siteId: body.siteId,
        assetKind: body.assetKind,
        title: body.title,
        rawText: body.rawText,
        sourceUrl: body.sourceUrl,
        imageBase64: body.imageBase64,
        imageMimeType: body.imageMimeType,
        imageNotes: body.imageNotes,
        maxFileMb: policy.limits.knowledgeVaultMaxFileMb,
      });
      await incrementMonthlyVaultUsage(auth.userId, {
        extractOnly: 1,
        ...(body.assetKind === "image" ? { visionIndexes: 1 } : {}),
      });
      return NextResponse.json(
        { ok: true, extracted },
        { status: 200, headers: privateResponseHeaders },
      );
    } catch (err) {
      return studioErrorResponse(
        "INVALID_INPUT",
        err instanceof Error ? err.message : "Failed to process attachment.",
        422,
      );
    }
  }

  // Enforce editorial instruction max characters per plan
  if (
    body.assetKind === "instruction" &&
    body.rawText &&
    body.rawText.length > policy.limits.editorialRulesMaxChars
  ) {
    body.rawText = body.rawText.slice(0, policy.limits.editorialRulesMaxChars);
  }

  // Fast pre-flight exact deduplication check ($0 cost & 0 quota consumed on exact re-uploads!)
  let fastHash: string | null = null;
  if (body.assetKind === "image" && body.imageBase64) {
    const cleanB64 = body.imageBase64.replace(/^data:[^;]+;base64,/, "");
    fastHash = createHash("sha256")
      .update(Buffer.from(cleanB64, "base64"))
      .digest("hex")
      .slice(0, 32);
  } else if (body.rawText && body.rawText.trim().length >= 20) {
    const clean = sanitizeUntrustedKnowledgeText(body.rawText).cleanText.trim();
    fastHash = createHash("sha256").update(clean).digest("hex").slice(0, 32);
  }

  const existingDuplicate = await findDuplicateBrandKnowledgeAsset({
    supabase: auth.supabase,
    userId: auth.userId,
    siteId: body.siteId,
    contentHash: fastHash,
    sourceUrl: body.assetKind === "url" || body.assetKind === "video" ? body.sourceUrl : null,
  });
  if (existingDuplicate) {
    return NextResponse.json(
      {
        ok: true,
        asset: existingDuplicate,
        deduplicated: true,
        wasTruncated: false,
      },
      { status: 200, headers: privateResponseHeaders },
    );
  }

  // Enforce active slot cap, always-on cap, & rolling monthly anti-churn ingestion/Vision caps
  const existingAssets = await listBrandKnowledgeAssets({
    supabase: auth.supabase,
    userId: auth.userId,
    siteId: body.siteId,
  });

  if (quota.enforcementEnabled) {
    if (
      policy.limits.knowledgeVaultAssetsPerSite >= 0 &&
      existingAssets.length >= policy.limits.knowledgeVaultAssetsPerSite
    ) {
      return studioErrorResponse(
        "FORBIDDEN",
        `Your ${policy.label} plan includes up to ${policy.limits.knowledgeVaultAssetsPerSite} active Brand Knowledge Vault assets per site. Delete an older item or upgrade for more slots.`,
        403,
      );
    }

    if (
      policy.limits.knowledgeVaultMonthlyIngestions >= 0 &&
      usage.ingestions >= policy.limits.knowledgeVaultMonthlyIngestions
    ) {
      return studioErrorResponse(
        "FORBIDDEN",
        `Your ${policy.label} plan includes up to ${policy.limits.knowledgeVaultMonthlyIngestions} Brand Knowledge Vault uploads per month. Your allowance resets next month, or upgrade for higher monthly capacity.`,
        403,
      );
    }

    if (
      body.assetKind === "image" &&
      policy.limits.knowledgeVaultMonthlyVisionIndexes >= 0 &&
      usage.visionIndexes >= policy.limits.knowledgeVaultMonthlyVisionIndexes
    ) {
      return studioErrorResponse(
        "FORBIDDEN",
        `Your ${policy.label} plan includes up to ${policy.limits.knowledgeVaultMonthlyVisionIndexes} Vision proof image uploads per month.`,
        403,
      );
    }
  }

  // Protect prompt budget: cap Always-On assets per site cleanly
  const requestedScope =
    body.scope || (body.assetKind === "instruction" ? "always_on" : "topic_scoped");
  const currentAlwaysOnCount = existingAssets.filter(
    (a) => a.enabled && a.scope === "always_on",
  ).length;
  let effectiveScope = requestedScope;
  if (
    requestedScope === "always_on" &&
    currentAlwaysOnCount >= policy.limits.knowledgeVaultMaxAlwaysOnPerSite
  ) {
    if (body.assetKind === "instruction") {
      return studioErrorResponse(
        "FORBIDDEN",
        `Your ${policy.label} plan allows up to ${policy.limits.knowledgeVaultMaxAlwaysOnPerSite} Always-On Brand Rule(s) per site to keep prompts crisp. Edit or delete an existing rule, or switch scope to Topic-Scoped Selective RAG.`,
        403,
      );
    }
    effectiveScope = "topic_scoped";
  }

  try {
    const result = await ingestBrandKnowledgeAsset({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId: body.siteId,
      siteUrl: body.siteUrl,
      siteNiche: body.siteNiche,
      knownPillars: body.knownPillars,
      enableVectorEmbeddings:
        !quota.enforcementEnabled || policy.features.knowledgeVaultHybridVectorRag,
      maxChunks: policy.limits.knowledgeVaultMaxChunksPerAsset,
      maxFileMb: policy.limits.knowledgeVaultMaxFileMb,
      assetKind: body.assetKind,
      title: body.title,
      scope: effectiveScope,
      rawText: body.rawText,
      sourceUrl: body.sourceUrl,
      allowUrlCitation: body.allowUrlCitation,
      pillarLabel: body.pillarLabel,
      imageBase64: body.imageBase64,
      imageMimeType: body.imageMimeType,
      allowImagePlacement: body.allowImagePlacement,
      imageNotes: body.imageNotes,
    });

    if (!result.deduplicated) {
      await incrementMonthlyVaultUsage(auth.userId, {
        ingestions: 1,
        ...(body.assetKind === "image" ? { visionIndexes: 1 } : {}),
      });
    }

    return NextResponse.json(
      {
        ok: true,
        asset: result.asset,
        deduplicated: result.deduplicated,
        wasTruncated: result.wasTruncated,
        brandRelevance: result.brandRelevance,
        relevanceNote: result.relevanceNote,
      },
      { status: result.deduplicated ? 200 : 201, headers: privateResponseHeaders },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Failed to index knowledge asset.",
      422,
    );
  }
}

export async function PATCH(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-knowledge-vault-patch",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse("RATE_LIMITED", "Too many updates. Retry shortly.", 429, {
      retryable: true,
      retryAfterSec: edgeLimit.retryAfterSec ?? 30,
    });
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", "Sign in to update Brand Knowledge Vault assets.", 401);
  }

  let body: z.infer<typeof patchBodySchema>;
  try {
    body = patchBodySchema.parse(await request.json());
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Invalid update payload.",
      422,
    );
  }

  if (body.scope === "always_on") {
    const [quota, existingAssets] = await Promise.all([
      getStudioQuotaSnapshotForUser(auth.userId),
      listBrandKnowledgeAssets({
        supabase: auth.supabase,
        userId: auth.userId,
        siteId: body.siteId,
      }),
    ]);
    const policy = STUDIO_PLAN_POLICIES[quota.planTier];
    const otherAlwaysOn = existingAssets.filter(
      (a) => a.id !== body.id && a.enabled && a.scope === "always_on",
    ).length;
    if (otherAlwaysOn >= policy.limits.knowledgeVaultMaxAlwaysOnPerSite) {
      return studioErrorResponse(
        "FORBIDDEN",
        `Your ${policy.label} plan allows up to ${policy.limits.knowledgeVaultMaxAlwaysOnPerSite} Always-On asset(s) per site so prompts never bloat.`,
        403,
      );
    }
  }

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (body.title !== undefined) updatePayload.title = body.title;
  if (body.scope !== undefined) updatePayload.scope = body.scope;
  if (body.enabled !== undefined) updatePayload.enabled = body.enabled;
  if (body.allowUrlCitation !== undefined) updatePayload.allow_url_citation = body.allowUrlCitation;
  if (body.allowImagePlacement !== undefined) {
    updatePayload.allow_image_placement = body.allowImagePlacement;
  }
  if (body.pillarLabel !== undefined) updatePayload.pillar_label = body.pillarLabel;

  const { data, error } = await auth.supabase
    .from("studio_knowledge_assets")
    .update(updatePayload)
    .eq("id", body.id)
    .eq("user_id", auth.userId)
    .eq("site_id", body.siteId)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    return studioErrorResponse("NOT_FOUND", error?.message || "Asset not found.", 404);
  }

  await invalidateSiteBrainKvForVault({
    userId: auth.userId,
    siteId: body.siteId,
    siteUrl: body.siteUrl,
  });

  return NextResponse.json(
    { ok: true, asset: mapAssetRow(data as Record<string, unknown>) },
    { headers: privateResponseHeaders },
  );
}

export async function DELETE(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-knowledge-vault-delete",
  );
  if (!edgeLimit.allowed) {
    return studioErrorResponse("RATE_LIMITED", "Too many delete requests. Retry shortly.", 429, {
      retryable: true,
      retryAfterSec: edgeLimit.retryAfterSec ?? 30,
    });
  }

  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", "Sign in to delete Brand Knowledge Vault assets.", 401);
  }

  const url = new URL(request.url);
  const id = (url.searchParams.get("id") || "").trim();
  const siteId = (url.searchParams.get("siteId") || "").trim();
  const siteUrl = (url.searchParams.get("siteUrl") || "").trim();
  if (!id || !siteId) {
    return studioErrorResponse("INVALID_INPUT", "Missing id or siteId.", 400);
  }

  const outcome = await deleteBrandKnowledgeAssetAndStorage({
    supabase: auth.supabase,
    userId: auth.userId,
    siteId,
    assetId: id,
    siteUrl: siteUrl || undefined,
  });

  if (!outcome.deleted) {
    return studioErrorResponse("INTERNAL_ERROR", outcome.error || "Could not delete asset.", 500);
  }

  return NextResponse.json(
    { ok: true, deletedId: id, storageCleaned: outcome.storageCleaned },
    { headers: privateResponseHeaders },
  );
}
