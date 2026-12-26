import { NextResponse } from "next/server";
import { z } from "zod";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { STUDIO_PLAN_POLICIES } from "@/lib/billing/studio-plans";
import { studioErrorResponse } from "@/lib/studio/security-guard.server";
import { retrieveSelectiveBrandKnowledge } from "@/lib/studio/knowledge-vault.server";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

const previewSchema = z.object({
  siteId: z.string().trim().min(1).max(120),
  keyword: z.string().trim().min(2).max(200),
  topic: z.string().trim().max(300).optional(),
});

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", "Sign in required.", 401);
  }

  let body: z.infer<typeof previewSchema>;
  try {
    body = previewSchema.parse(await request.json());
  } catch {
    return studioErrorResponse("INVALID_INPUT", "Provide siteId and keyword.", 422);
  }

  const quota = await getStudioQuotaSnapshotForUser(auth.userId);
  const policy = STUDIO_PLAN_POLICIES[quota.planTier];
  const useVector =
    !quota.enforcementEnabled || policy.features.knowledgeVaultHybridVectorRag;

  const chunks = await retrieveSelectiveBrandKnowledge({
    supabase: auth.supabase,
    userId: auth.userId,
    siteId: body.siteId,
    queryText: `${body.keyword} ${body.topic || ""}`.trim(),
    matchCount: 8,
    useVector,
    useServiceRoleRpc: false,
  });

  // Group matched chunks by asset so the Writer UI shows crisp selectable Vault chips
  const grouped = new Map<
    string,
    {
      assetId: string;
      title: string;
      assetKind: string;
      matchedChunks: number;
      previewSnippet: string;
      allowImagePlacement: boolean;
      publicImageUrl: string | null;
      relevanceScore: number;
    }
  >();

  for (const ch of chunks) {
    const existing = grouped.get(ch.assetId);
    if (!existing) {
      grouped.set(ch.assetId, {
        assetId: ch.assetId,
        title: ch.assetTitle,
        assetKind: ch.assetKind,
        matchedChunks: 1,
        previewSnippet: ch.content.replace(/^Source:[^\n]+\n/, "").slice(0, 180),
        allowImagePlacement: ch.allowImagePlacement,
        publicImageUrl: ch.publicImageUrl || null,
        relevanceScore: Math.round(Math.max(ch.cosineSimilarity, Math.min(0.95, ch.ftsRank * 4)) * 100),
      });
    } else {
      existing.matchedChunks += 1;
    }
  }

  return NextResponse.json(
    {
      ok: true,
      matches: Array.from(grouped.values()),
      totalChunksMatched: chunks.length,
    },
    { headers: privateResponseHeaders },
  );
}
