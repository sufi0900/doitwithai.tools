import { NextResponse } from "next/server";
import { getGeminiApiKeys, getGeminiModel, isGeminiConfigured } from "@/lib/ai-tools/gemini";
import { isGroqConfigured } from "@/lib/ai-tools/groq";
import { isOpenRouterConfigured } from "@/lib/ai-tools/openrouter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const defaultModel = getGeminiModel();
  const keys = getGeminiApiKeys();
  const geminiConfigured = isGeminiConfigured(defaultModel);
  const groqConfigured = isGroqConfigured(false);
  const openRouterConfigured = isOpenRouterConfigured();
  const redisConfigured = Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() && process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );

  return NextResponse.json(
    {
      ok: true,
      geminiConfigured,
      geminiKeyCount: keys.length,
      groqConfigured,
      openRouterConfigured,
      redisConfigured,
      vercelEnv: process.env.VERCEL_ENV || process.env.NODE_ENV || "development",
      defaultModel,
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
