import { NextResponse } from "next/server";
import { z } from "zod";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import { studioErrorResponse } from "@/lib/studio/security-guard.server";
import {
  extractArticleAttachmentOnly,
  ingestBrandKnowledgeAsset,
  invalidateSiteBrainKvForVault,
  listBrandKnowledgeAssets,
  mapAssetRow,
} from "@/lib/studio/knowledge-vault.server";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const ingestBodySchema = z.object({
  siteId: z.string().trim().min(1).max(120),
  siteUrl: z.string().trim().max(500).optional(),
  knownPillars: z.array(z.string().max(120)).max(12).optional(),
  assetKind: z.enum(["instruction", "document", "url", "video", "image"]),
  title: z.string().trim().max(180).optional(),
  scope: z.enum(["always_on", "topic_scoped", "article_only"]).optional(),
  rawText: z.string().max(120_000).optional(),
  sourceUrl: z.string().trim().max(1200).optional(),
  allowUrlCitation: z.boolean().optional(),
  pillarLabel: z.string().trim().max(120).optional(),
  imageBase64: z.string().max(8_000_000).optional(),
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

  const [assets, quota] = await Promise.all([
    listBrandKnowledgeAssets({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId,
    }),
    getStudioQuotaSnapshotForUser(auth.userId),
  ]);

  const policy = STUDIO_PLAN_POLICIES[quota.planTier];
  return NextResponse.json(
    {
      ok: true,
      assets,
      plan: {
        tier: quota.planTier,
        label: policy.label,
        maxAssetsPerSite: policy.limits.knowledgeVaultAssetsPerSite,
        maxFileMb: policy.limits.knowledgeVaultMaxFileMb,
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
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", "Sign in to add assets to your Brand Knowledge Vault.", 401);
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

  const quota = await getStudioQuotaSnapshotForUser(auth.userId);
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

  // Lightweight extraction-only mode for per-article attachments (does not create permanent Vault rows or consume Vault slots)
  if (body.extractOnly) {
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

  // Enforce max Vault assets per connected site
  if (quota.enforcementEnabled && policy.limits.knowledgeVaultAssetsPerSite >= 0) {
    const existing = await listBrandKnowledgeAssets({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId: body.siteId,
    });
    if (existing.length >= policy.limits.knowledgeVaultAssetsPerSite) {
      return studioErrorResponse(
        "FORBIDDEN",
        `Your ${policy.label} plan includes up to ${policy.limits.knowledgeVaultAssetsPerSite} Brand Knowledge Vault assets per site. Delete an older item or upgrade for more slots.`,
        403,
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

  try {
    const asset = await ingestBrandKnowledgeAsset({
      supabase: auth.supabase,
      userId: auth.userId,
      siteId: body.siteId,
      siteUrl: body.siteUrl,
      knownPillars: body.knownPillars,
      enableVectorEmbeddings:
        !quota.enforcementEnabled || policy.features.knowledgeVaultHybridVectorRag,
      assetKind: body.assetKind,
      title: body.title,
      scope: body.scope,
      rawText: body.rawText,
      sourceUrl: body.sourceUrl,
      allowUrlCitation: body.allowUrlCitation,
      pillarLabel: body.pillarLabel,
      imageBase64: body.imageBase64,
      imageMimeType: body.imageMimeType,
      allowImagePlacement: body.allowImagePlacement,
      imageNotes: body.imageNotes,
    });

    return NextResponse.json(
      { ok: true, asset },
      { status: 201, headers: privateResponseHeaders },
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

  const { error } = await auth.supabase
    .from("studio_knowledge_assets")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.userId)
    .eq("site_id", siteId);

  if (error) {
    return studioErrorResponse("INTERNAL_ERROR", error.message, 500);
  }

  await invalidateSiteBrainKvForVault({
    userId: auth.userId,
    siteId,
    siteUrl: siteUrl || undefined,
  });

  return NextResponse.json({ ok: true, deletedId: id }, { headers: privateResponseHeaders });
}
