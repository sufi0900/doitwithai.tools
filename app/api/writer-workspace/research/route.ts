import { requireWriterAccount } from "@/features/writer-workspace/writer-auth.server";
import { createResearchHandler } from "@/features/writer-workspace/research.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { canUseLiveWebSerpResearch } from "@/lib/billing/studio-plans";
import {
  checkStudioRateLimit,
  executeStudioGroundedSearch,
  getStudioGeminiClient,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";

export const dynamic = "force-dynamic";

export const maxDuration = 45;

export const POST = requireWriterAccount(async (request, owner) => {
  const snap = await getStudioQuotaSnapshotForUser(owner).catch(() => null);
  const allowLiveSerp = canUseLiveWebSerpResearch(snap?.planTier);
  const handler = createResearchHandler({
    generate: getStudioGeminiClient,
    configured: isStudioAiConfigured,
    limit: checkStudioRateLimit,
    groundedSearch: allowLiveSerp ? executeStudioGroundedSearch : undefined,
    allowLiveSerp,
    ownerUserId: owner,
  });
  return handler(request);
});
