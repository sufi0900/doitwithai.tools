import { requireWriterAccount } from "@/features/writer-workspace/writer-auth.server";
import { createResearchHandler } from "@/features/writer-workspace/research.server";
import {
  checkStudioRateLimit,
  executeStudioGroundedSearch,
  getStudioGeminiClient,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";

export const dynamic = "force-dynamic";

export const maxDuration = 45;

export const POST = requireWriterAccount(createResearchHandler({
  generate: getStudioGeminiClient,
  configured: isStudioAiConfigured,
  limit: checkStudioRateLimit,
  groundedSearch: executeStudioGroundedSearch,
}));
