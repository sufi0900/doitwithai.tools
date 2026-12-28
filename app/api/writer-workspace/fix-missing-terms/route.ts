import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { checkStudioQuotaAvailable, consumeStudioQuotaOrReject, isStudioBillingEnforcementActive } from "@/lib/billing/studio-entitlements.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import { moderateStudioInput } from "@/lib/safety/content-moderation.server";
import {
  buildDeterministicTermInsertions,
  type MissingTermsSuggestion,
} from "@/features/writer-workspace/competitor-tools/serp-benchmark";

export const dynamic = "force-dynamic";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, private, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

let cachedSchema: z.ZodType<{
  articleTitle: string;
  currentExcerpt?: string;
  missingTerms: string[];
  brandTone?: string;
  deterministicOnly?: boolean;
}> | null = null;

function getFixTermsSchema() {
  if (cachedSchema) return cachedSchema;
  cachedSchema = z.object({
    articleTitle: z.string().trim().min(3).max(200),
    currentExcerpt: z.string().trim().max(1500).optional(),
    missingTerms: z
      .array(z.string().trim().min(2).max(80))
      .min(1, "Select at least one missing term to insert.")
      .max(6, "Insert up to 6 terms per pass to keep prose natural."),
    brandTone: z.string().trim().max(120).optional(),
    deterministicOnly: z.boolean().optional(),
  });
  return cachedSchema;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function generateNaturalTermBlockWithGemini(
  articleTitle: string,
  missingTerms: string[],
  currentExcerpt: string | undefined,
  brandTone: string | undefined,
  apiKey: string,
): Promise<MissingTermsSuggestion> {
  const model = process.env.WRITER_ART_DIRECTOR_MODEL || "gemini-flash-lite-latest";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const systemPrompt = [
    "You are a senior SEO editor. Return ONLY valid JSON:",
    '{"heading":string,"intro":string,"bullets":string[]}',
    "Rules:",
    "1. Naturally incorporate EVERY requested NLP term across `intro` and `bullets` with zero keyword stuffing.",
    "2. Keep each bullet concise (18-32 words) and genuinely informative.",
    "3. Never invent fake statistics or customer quotes.",
  ].join("\n");

  const userPrompt = [
    `Article Title: ${articleTitle}`,
    brandTone ? `Brand Tone: ${brandTone}` : "",
    currentExcerpt ? `Draft Context: ${currentExcerpt.slice(0, 600)}` : "",
    `Missing NLP Terms to Weave Naturally: ${missingTerms.join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(12_000),
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini HTTP ${response.status}`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("Missing JSON in Gemini response.");
  }

  const parsed = JSON.parse(text.slice(start, end + 1)) as {
    heading?: string;
    intro?: string;
    bullets?: string[];
  };

  const heading = parsed.heading?.trim() || `Covering Key Concepts in ${articleTitle.slice(0, 50)}`;
  const intro = parsed.intro?.trim() || "";
  const bullets = Array.isArray(parsed.bullets)
    ? parsed.bullets.filter((b): b is string => typeof b === "string" && b.trim().length > 0).slice(0, 6)
    : [];

  if (bullets.length === 0 && !intro) {
    throw new Error("Empty suggestion returned.");
  }

  const markdownBlock = [
    `### ${heading}`,
    ...(intro ? ["", intro] : []),
    ...(bullets.length > 0 ? ["", ...bullets.map((b) => `- ${b.trim()}`)] : []),
  ].join("\n");

  const paragraphHtml = [
    `<h3>${escapeHtml(heading)}</h3>`,
    intro ? `<p>${escapeHtml(intro)}</p>` : "",
    bullets.length > 0
      ? `<ul>${bullets.map((b) => `<li>${escapeHtml(b.trim())}</li>`).join("")}</ul>`
      : "",
  ].join("");

  return {
    heading,
    markdownBlock,
    paragraphHtml,
    termsIncluded: missingTerms,
    source: "gemini-free",
  };
}

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "writer-fix-missing-terms",
  );
  if (!edgeLimit.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", error: "Too many term optimization requests. Retry shortly." },
      { status: 429, headers: PRIVATE_HEADERS },
    );
  }
  const rate = await checkStudioRateLimit(request, "writer-fix-missing-terms", {
    dailyLimit: 90,
    burstLimit: 12,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", error: "Rate limit reached. Retry in a moment." },
      { status: 429, headers: PRIVATE_HEADERS },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

  const parsed = getFixTermsSchema().safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid missing terms payload.",
      },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

  const { articleTitle, currentExcerpt, missingTerms, brandTone, deterministicOnly } =
    parsed.data;

  const moderation = moderateStudioInput({
    texts: [articleTitle, currentExcerpt, ...missingTerms],
    route: "/api/writer-workspace/fix-missing-terms",
  });
  if (!moderation.allowed) {
    return NextResponse.json(
      { ok: false, code: moderation.code, error: moderation.message },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

  const apiKey =
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    "";

  if (!deterministicOnly && apiKey) {
    const auth = await getAuthenticatedStudioSupabase(request);
    const authenticatedUserId = !("reason" in auth) ? auth.userId : null;
    if ("reason" in auth) {
      if (isStudioBillingEnforcementActive()) {
        return NextResponse.json(
          { ok: false, code: "UNAUTHORIZED", error: auth.reason || "Sign in to run AI SEO term fixes." },
          { status: auth.status, headers: PRIVATE_HEADERS },
        );
      }
    } else if (authenticatedUserId) {
      const editQuota = await checkStudioQuotaAvailable({
        userId: authenticatedUserId,
        action: "inline_edit",
      });
      if (!editQuota.allowed) {
        return NextResponse.json(
          {
            ok: false,
            code: editQuota.reason || "QUOTA_EXCEEDED",
            error: editQuota.message,
            quotaExceeded: true,
            upgradeTarget: editQuota.upgradeTarget,
            used: editQuota.used,
            limit: editQuota.limit,
            periodEnd: editQuota.periodEnd,
          },
          { status: editQuota.httpStatus, headers: PRIVATE_HEADERS },
        );
      }
    }
    try {
      const suggestion = await generateNaturalTermBlockWithGemini(
        articleTitle,
        missingTerms,
        currentExcerpt,
        brandTone,
        apiKey,
      );
      if (authenticatedUserId) {
        await consumeStudioQuotaOrReject({
          userId: authenticatedUserId,
          action: "inline_edit",
        }).catch(() => null);
      }
      return NextResponse.json(
        { ok: true, suggestion },
        { status: 200, headers: PRIVATE_HEADERS },
      );
    } catch {
      // Fall through cleanly to deterministic suggestion
    }
  }

  const fallback = buildDeterministicTermInsertions(missingTerms, articleTitle);
  return NextResponse.json(
    { ok: true, suggestion: fallback },
    { status: 200, headers: PRIVATE_HEADERS },
  );
}
