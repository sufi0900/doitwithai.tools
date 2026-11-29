import { requireWriterAccount } from "@/features/writer-workspace/writer-auth.server";
import { createGenerationHandler } from "@/features/writer-workspace/generation.server";
import {
  checkStudioRateLimit,
  executeStudioGroundedSearch,
  getStudioGeminiClient,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";

export const maxDuration = 60;

export const POST = requireWriterAccount(createGenerationHandler({
  generate: getStudioGeminiClient,
  configured: isStudioAiConfigured,
  limit: checkStudioRateLimit,
  search: executeStudioGroundedSearch,
}));
