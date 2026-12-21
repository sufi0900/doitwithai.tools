import { NextResponse } from "next/server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import {
  checkStudioQuotaAvailable,
  consumeStudioQuotaOrReject,
  isStudioBillingEnforcementActive,
} from "@/lib/billing/studio-entitlements.server";
import {
  getGenerateWriterImageSchema,
  type WriterAiImageGenerateRequest,
  type WriterAiImageOverlay,
} from "@/features/writer-workspace/ai-images/types";
import { directWriterVisualPrompt } from "@/features/writer-workspace/ai-images/art-director.server";
import { generateMultiProviderWriterImage } from "@/features/writer-workspace/ai-images/multi-provider-image.server";
import { withHardTimeout } from "@/lib/studio/writer-kv-resilience.server";

export const dynamic = "force-dynamic";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, private, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

const IMAGE_GENERATION_DEADLINE_MS = 28_000;

function buildAiInfographicPrompt(
  input: WriterAiImageGenerateRequest,
  overlay: WriterAiImageOverlay,
): string {
  const accent = input.brandAccent?.trim() || overlay.brandAccentHex || "#5271FF";
  const isLight =
    input.surfacePreset === "editorial-white" || input.surfacePreset === "warm-paper";
  const surfaceTone = isLight
    ? "clean crisp white/ivory editorial paper background with dark charcoal typography"
    : "modern deep obsidian slate background with crisp white typography";
  const headline = (overlay.headline || input.sectionHeading || input.articleTitle)
    .replace(/"/g, "'")
    .slice(0, 72);
  const items = (
    overlay.stages?.map((s) => `${s.title}: ${s.detail.slice(0, 52)}`) ||
    overlay.pillarColumns?.map((p) => `${p.title}: ${p.summary.slice(0, 52)}`) ||
    overlay.statsCards?.map((c) => `${c.heroMetric} — ${c.title}`) ||
    overlay.checklistItems?.slice(0, 4).map((c) => c.title) ||
    overlay.points ||
    []
  )
    .slice(0, 4)
    .map((item, idx) => `${idx + 1}. "${item.replace(/"/g, "'")}"`)
    .join("; ");

  const userExtra = input.userPrompt?.trim()
    ? ` Specific focus: ${input.userPrompt.trim().slice(0, 220)}.`
    : "";

  return [
    `Create a modern, publication-grade 16:9 editorial infographic poster for "${headline}".`,
    `Style: Notion/Linear/Stripe editorial design system, ${surfaceTone}, primary brand accent color ${accent}, generous whitespace, crisp modular cards with clean minimal vector icons and clear visual hierarchy.`,
    items
      ? `Include ONLY these exact concise callout points with crisp, perfectly spelled sans-serif typography: ${items}.`
      : `Focus visually on the topic "${headline}" with 3–4 concise numbered callout cards.`,
    `Keep total visible text under 55 words. Zero gibberish, zero watermarks, zero distorted letters, zero cluttered stock photos.`,
    userExtra,
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildAiIllustratedHeroPrompt(
  input: WriterAiImageGenerateRequest,
  overlay: WriterAiImageOverlay,
): string {
  const accent = input.brandAccent?.trim() || overlay.brandAccentHex || "#5271FF";
  const headline = (overlay.headline || input.articleTitle)
    .replace(/"/g, "'")
    .slice(0, 56);
  const isLight =
    input.surfacePreset === "editorial-white" || input.surfacePreset === "warm-paper";
  const surfaceDesc = isLight
    ? "bright clean editorial studio background"
    : "sleek deep modern slate editorial background";
  const userExtra = input.userPrompt?.trim()
    ? ` Visual direction: ${input.userPrompt.trim().slice(0, 220)}.`
    : "";

  return [
    `Create a high-craft 16:9 blog hero banner image about "${headline}".`,
    `Composition: Asymmetric modern tech/editorial magazine cover with an expressive, topic-relevant visual centerpiece on the right and a clean, high-contrast title area on the left displaying the exact short title "${headline}" in bold geometric sans-serif typography.`,
    `Color palette: ${surfaceDesc} accented with brand color ${accent}.`,
    `Sharp lighting, studio polish, zero watermarks, zero small unreadable body text, zero typos.`,
    userExtra,
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function POST(request: Request) {
  const startedAt = Date.now();
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

  const parsed = getGenerateWriterImageSchema().safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error:
          parsed.error.issues[0]?.message ||
          "Invalid image generation request.",
      },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

  const input = parsed.data;

  // Read-only pre-flight visual quota check before render; actual consumption happens strictly on success.
  let visualAuthUserId: string | null = null;
  const visualDomain =
    (input as { brandSiteUrl?: string; siteUrl?: string }).brandSiteUrl ||
    (input as { siteUrl?: string }).siteUrl ||
    null;
  if (!input.previewPromptOnly) {
    const auth = await getAuthenticatedStudioSupabase(request);
    if ("reason" in auth) {
      if (isStudioBillingEnforcementActive()) {
        return NextResponse.json(
          {
            ok: false,
            code: "UNAUTHORIZED",
            error: auth.reason || "Sign in to generate AI visuals.",
          },
          { status: auth.status, headers: PRIVATE_HEADERS },
        );
      }
    } else {
      visualAuthUserId = auth.userId;
      const visualQuota = await checkStudioQuotaAvailable({
        userId: auth.userId,
        action: "visual",
        domain: visualDomain,
      });
      if (!visualQuota.allowed) {
        return NextResponse.json(
          {
            ok: false,
            code: visualQuota.reason || "QUOTA_EXCEEDED",
            error: visualQuota.message,
            quotaExceeded: true,
            upgradeTarget: visualQuota.upgradeTarget,
            used: visualQuota.used,
            limit: visualQuota.limit,
            periodEnd: visualQuota.periodEnd,
          },
          { status: visualQuota.httpStatus, headers: PRIVATE_HEADERS },
        );
      }
    }
  }

  // Step 1: Universal V4 Research & Visual Architect compiles structured layout + scene direction
  const artDirection = await directWriterVisualPrompt({
    ...input,
    mode: input.mode === "ai-infographic" ? "hybrid-infographic" : input.mode,
  });

  if (input.previewPromptOnly) {
    return NextResponse.json(
      {
        ok: true,
        previewOnly: true,
        artDirection,
        meta: {
          provider: "vector-brand-surface",
          modelUsed: "art-director-preview",
          costUsdEstimate: 0,
          generatedAt: new Date().toISOString(),
          latencyMs: Date.now() - startedAt,
        },
      },
      { status: 200, headers: PRIVATE_HEADERS },
    );
  }

  const buildVectorFallbackResponse = (fallbackReason?: string) =>
    NextResponse.json(
      {
        ok: true,
        artDirection,
        image: {
          id: `ai-infog-${Date.now().toString(36)}`,
          target: input.target,
          sectionKey: input.sectionKey,
          mode: input.mode === "ai-infographic" ? "hybrid-infographic" : input.mode,
          provider: "vector-brand-surface",
          modelUsed: "vector-brand-surface",
          engineLabel: "Clean Vector Brand Surface",
          fallbackUsed: Boolean(fallbackReason),
          ...(fallbackReason ? { fallbackReason } : {}),
          imageDataUrl: "",
          promptUsed: artDirection.imagePrompt,
          artDirectionSummary: artDirection.artDirectionSummary,
          overlay: artDirection.overlay,
          width: 1200,
          height: 675,
          createdAt: new Date().toISOString(),
        },
        meta: {
          provider: "vector-brand-surface",
          modelUsed: "vector-brand-surface",
          engineLabel: "Clean Vector Brand Surface",
          costUsdEstimate: 0,
          fallbackUsed: Boolean(fallbackReason),
          ...(fallbackReason ? { fallbackReason } : {}),
          generatedAt: new Date().toISOString(),
          latencyMs: Date.now() - startedAt,
        },
      },
      { status: 200, headers: PRIVATE_HEADERS },
    );

  // Determine whether this mode/preset renders via the 3-Engine AI Image Cascade
  // (`Nano Banana` -> `Amazon Nova Canvas` -> `Cloudflare Workers AI`) or instant Vector Brand Surface.
  const heroPreset = input.heroStylePreset || (input.useAiBackdrop === false ? "brand-gradient-typography" : "editorial-photo-overlay");
  const isVectorOnlyHero =
    input.mode === "featured-banner" &&
    (heroPreset === "brand-gradient-typography" ||
      heroPreset === "minimal-accent-banner" ||
      input.useAiBackdrop === false);

  const needsAiImageRender =
    input.mode === "editorial-photo" ||
    input.mode === "ai-infographic" ||
    (input.mode === "featured-banner" && !isVectorOnlyHero);

  if (!needsAiImageRender) {
    if (visualAuthUserId) {
      await consumeStudioQuotaOrReject({
        userId: visualAuthUserId,
        action: "visual",
        domain: visualDomain,
      }).catch(() => null);
    }
    return buildVectorFallbackResponse();
  }

  // Craft mode-specific prompt for the 3-Engine Image Cascade
  const isFullAiHero =
    input.mode === "featured-banner" && heroPreset === "ai-illustrated-hero";
  const finalPrompt =
    input.mode === "ai-infographic"
      ? buildAiInfographicPrompt(input, artDirection.overlay)
      : isFullAiHero
        ? buildAiIllustratedHeroPrompt(input, artDirection.overlay)
        : artDirection.imagePrompt;

  try {
    // Never fall back to Cloudflare diffusion (`lucid-origin`/`flux`) for dense text-heavy AI Infographics
    // unless the user explicitly selected Cloudflare AI — fall back to Clean Editable Vector Infographic instead
    // so users never receive garbled gibberish text.
    const excludeCloudflareForTextInfographic =
      input.mode === "ai-infographic" && input.preferredEngine !== "cloudflare-ai";

    const generated = await withHardTimeout(
      generateMultiProviderWriterImage({
        prompt: finalPrompt,
        preferredEngine: input.preferredEngine || "auto",
        cloudflareModel: input.preferredModel || "lucid-origin",
        brandAccentHex: input.brandAccent || artDirection.overlay.brandAccentHex,
        width: 1280,
        height: 720,
        allowFallback: true,
        ...(excludeCloudflareForTextInfographic
          ? { excludeEngines: ["cloudflare-ai"] }
          : {}),
      }),
      IMAGE_GENERATION_DEADLINE_MS,
      "Multi-provider AI image generation",
    );

    if (visualAuthUserId) {
      await consumeStudioQuotaOrReject({
        userId: visualAuthUserId,
        action: "visual",
        domain: visualDomain,
      }).catch(() => null);
    }

    // Modes where the generated AI image IS the complete visual (no HTML text overlay on top)
    const suppressHtmlOverlay =
      input.mode === "editorial-photo" ||
      input.mode === "ai-infographic" ||
      isFullAiHero;

    return NextResponse.json(
      {
        ok: true,
        artDirection,
        image: {
          id: `ai-img-${Date.now().toString(36)}`,
          target: input.target,
          sectionKey: input.sectionKey,
          mode: input.mode,
          provider: generated.provider,
          modelUsed: generated.modelUsed,
          engineLabel: generated.engineLabel,
          fallbackUsed: generated.fallbackUsed,
          ...(generated.fallbackReason ? { fallbackReason: generated.fallbackReason } : {}),
          imageDataUrl: generated.imageDataUrl,
          promptUsed: finalPrompt,
          artDirectionSummary: artDirection.artDirectionSummary,
          overlay: suppressHtmlOverlay
            ? undefined
            : {
                ...artDirection.overlay,
                ...(heroPreset === "executive-split" ? { layout: "split-left" as const } : {}),
              },
          width: generated.width,
          height: generated.height,
          createdAt: new Date().toISOString(),
        },
        meta: {
          provider: generated.provider,
          modelUsed: generated.modelUsed,
          engineLabel: generated.engineLabel,
          attemptedEngines: generated.attemptedEngines,
          costUsdEstimate: generated.costUsdEstimate,
          fallbackUsed: generated.fallbackUsed,
          ...(generated.fallbackReason ? { fallbackReason: generated.fallbackReason } : {}),
          generatedAt: new Date().toISOString(),
          latencyMs: Date.now() - startedAt,
        },
      },
      { status: 200, headers: PRIVATE_HEADERS },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "AI image generation failed.";
    if (input.mode === "featured-banner" || input.mode === "ai-infographic") {
      console.warn(
        "[writer-workspace/generate-image] all AI image engines failed, falling back to vector-brand-surface:",
        message,
      );
      if (visualAuthUserId) {
        await consumeStudioQuotaOrReject({
          userId: visualAuthUserId,
          action: "visual",
          domain: visualDomain,
        }).catch(() => null);
      }
      return buildVectorFallbackResponse(message.slice(0, 180));
    }
    return NextResponse.json(
      { ok: false, error: message, artDirection },
      { status: 502, headers: PRIVATE_HEADERS },
    );
  }
}
