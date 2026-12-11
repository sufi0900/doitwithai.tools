import { rateLimitFailure } from "@/lib/ai-tools/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import { readBoundedJson, BodyError } from "@/lib/ai-tools/request-body";
import { siteAssistantRequestSchema } from "@/features/site-assistant/schema";
import { answerSiteAssistant } from "@/features/site-assistant/server/chat";
import {
  getGeminiModel,
  isAiConfigured,
  geminiFailure,
} from "@/lib/ai-tools/gemini";
import { checkAiToolRateLimit } from "@/lib/ai-tools/rate-limit";
import { logAiAgentTurn } from "@/lib/studio/ai-eval-logger.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 45;

function errorResponse(
  message: string,
  status: number,
  code: string,
  headers?: HeadersInit,
) {
  return NextResponse.json(
    { error: { message, code } },
    { status, headers: { "Cache-Control": "no-store", ...headers } },
  );
}

export async function POST(request: NextRequest) {
  let limit;
  try {
    limit = await checkAiToolRateLimit(request, "site-assistant", {
      dailyLimit: Number(process.env.AI_ASSISTANT_DAILY_LIMIT || 25),
      burstLimit: Number(process.env.AI_ASSISTANT_BURST_LIMIT || 8),
    });
  } catch (error) {
    return errorResponse(
      rateLimitFailure(error).message,
      503,
      "RATE_LIMIT_UNAVAILABLE",
    );
  }

  if (!limit.allowed) {
    return errorResponse(
      "You have reached the current chat limit. Please try again later or use the contact page.",
      429,
      "RATE_LIMITED",
      { "Retry-After": String(limit.retryAfterSeconds) },
    );
  }

  let body: unknown;
  try {
    body = await readBoundedJson(request, 60_000);
  } catch (error) {
    return errorResponse(
      "Send a valid JSON request within the chat size limit.",
      error instanceof BodyError ? error.status : 400,
      "INVALID_JSON",
    );
  }

  const parsed = siteAssistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ||
        "Review the conversation and try again.",
      400,
      "INVALID_INPUT",
    );
  }

  if (!isAiConfigured(getGeminiModel("SITE_ASSISTANT"))) {
    return errorResponse(
      "The website assistant has not been connected yet.",
      503,
      "AI_NOT_CONFIGURED",
    );
  }

  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    return errorResponse(
      "The website content source has not been connected yet.",
      503,
      "KNOWLEDGE_NOT_CONFIGURED",
    );
  }

  const startedAt = Date.now();
  const lastUserMsg =
    [...parsed.data.messages].reverse().find((m) => m.role === "user")?.content ||
    "";
  try {
    const result = await answerSiteAssistant(parsed.data, request.signal);
    const evalLogId = logAiAgentTurn({
      agentType: "public_ai",
      routePath: "/api/ai-assistant/chat",
      request,
      userQuery: lastUserMsg,
      aiReply: result.answer || "",
      model: getGeminiModel("SITE_ASSISTANT"),
      provider: "gemini",
      latencyMs: Date.now() - startedAt,
      status: "ok",
      contextMeta: {
        historyLength: parsed.data.messages.length,
        sourceCount: Array.isArray(result.sources) ? result.sources.length : 0,
      },
    });
    return NextResponse.json(
      { ...result, evalLogId },
      {
        headers: {
          "Cache-Control": "no-store",
          "X-RateLimit-Remaining": String(limit.remaining),
        },
      },
    );
  } catch (error) {
    const failure = geminiFailure(error);
    logAiAgentTurn({
      agentType: "public_ai",
      routePath: "/api/ai-assistant/chat",
      request,
      userQuery: lastUserMsg,
      aiReply: failure?.message || "Assistant error",
      model: getGeminiModel("SITE_ASSISTANT"),
      provider: "gemini",
      latencyMs: Date.now() - startedAt,
      status: "error",
      errorCode: failure?.code || "ASSISTANT_UNAVAILABLE",
    });
    if (failure)
      return errorResponse(failure.message, failure.status, failure.code);
    console.error("Site assistant response failed", {
      code: error instanceof Error ? error.name : "UNKNOWN",
    });
    return errorResponse(
      "I could not complete that answer. Please try again or use the contact page if the issue continues.",
      503,
      "ASSISTANT_UNAVAILABLE",
    );
  }
}
