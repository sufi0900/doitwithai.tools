import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import {
  generateStudioStructured,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";

export const dynamic = "force-dynamic";
export const maxDuration = 35;

const requestSchema = z.object({
  instruction: z.string().min(4).max(1200),
  targetSection: z
    .enum(["auto", "hero", "tool-directory", "pricing", "about", "faq"])
    .default("auto"),
  currentBrandName: z.string().max(160).default("My Tools Hub"),
  currentHeadline: z.string().max(240).default(""),
  currentToolCount: z.number().int().min(0).max(500).default(0),
});

const aiDirectorPatchSchema = z.object({
  summary: z.string().min(8).max(240),
  heroPatch: z
    .object({
      variant: z
        .enum(["command-launcher", "editorial-split", "directory-spotlight"])
        .optional(),
      headline: z.string().min(8).max(140).optional(),
      subheadline: z.string().min(15).max(260).optional(),
      primaryCtaLabel: z.string().min(2).max(40).optional(),
    })
    .optional(),
  addTools: z
    .array(
      z.object({
        name: z.string().min(3).max(80),
        summary: z.string().min(10).max(180),
        category: z.string().min(2).max(40),
        mode: z.enum([
          "built-in",
          "external-directory",
          "storefront-product",
        ]),
        pricingBadge: z.enum(["free", "freemium", "paid", "open-source"]),
        priceLabel: z.string().max(30).optional(),
        targetUrl: z.string().max(300).optional(),
      }),
    )
    .max(4)
    .optional(),
  aboutPatch: z
    .object({
      heading: z.string().min(6).max(120).optional(),
      story: z.string().min(20).max(600).optional(),
    })
    .optional(),
  addFaqs: z
    .array(
      z.object({
        question: z.string().min(8).max(160),
        answer: z.string().min(15).max(360),
      }),
    )
    .max(3)
    .optional(),
});

export type AiDirectorBlueprintPatch = z.infer<typeof aiDirectorPatchSchema>;

/**
 * Section-Aware AI Director Patch Endpoint for AI Website Builder.
 * Emits strict, non-destructive JSON section patches so changes apply cleanly
 * with 1-click Undo and zero layout corruption.
 */
export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  try {
    const edgeLimit = await enforceEdgeRateLimit(
      request,
      "STUDIO_API_RATELIMIT",
      "builder-ai-director",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "AI Director rate limit reached. Please retry in a moment.",
        429,
        { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
      );
    }

    const body = requestSchema.parse(await request.json());

    let patch: AiDirectorBlueprintPatch | null = null;
    if (isStudioAiConfigured()) {
      try {
        const { data } = await generateStudioStructured({
          schema: aiDirectorPatchSchema,
          schemaName: "builder_ai_director_section_patch",
          maxOutputTokens: 1800,
          timeoutMs: 24_000,
          temperature: 0.35,
          systemPrompt: `You are the DoItWithAI Website Builder AI Director.
Translate the user's request into a clean, non-destructive JSON patch for their Multi-Tool Website.
Rules:
- Only populate the section fields relevant to the user's instruction (heroPatch, addTools, aboutPatch, or addFaqs).
- Write crisp, practical, non-slop copy (no hype buzzwords).
- Return valid JSON only.`,
          userPrompt: JSON.stringify({
            instruction: body.instruction,
            targetSection: body.targetSection,
            currentBrandName: body.currentBrandName,
            currentHeadline: body.currentHeadline,
            currentToolCount: body.currentToolCount,
          }),
        });
        patch = data;
      } catch {
        // Fallback below
      }
    }

    if (!patch) {
      patch = {
        summary: `Updated ${body.currentBrandName} hero messaging to match your request.`,
        heroPatch: {
          headline: `${body.currentBrandName} — Fast Tools Built for Real Work`,
          subheadline:
            "Run practical browser utilities, compare curated software, and ship faster without bloated dashboards.",
          primaryCtaLabel: "Browse Tools",
        },
      };
    }

    return NextResponse.json(
      { ok: true, patch },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "AI Director could not generate a patch.",
      400,
      { retryable: true },
    );
  }
}
