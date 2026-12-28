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
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import { moderateStudioInput } from "@/lib/safety/content-moderation.server";
import { withHardTimeout } from "@/lib/studio/writer-kv-resilience.server";

export const dynamic = "force-dynamic";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, private, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

const IMAGE_GENERATION_DEADLINE_MS = 28_000;

function buildPureAiTextInfographicPrompt(
  input: WriterAiImageGenerateRequest,
  overlay: WriterAiImageOverlay,
): string {
  // If the user typed their own custom prompt, honor it directly without forcing template rules!
  if (input.userPrompt?.trim()) {
    return input.userPrompt.trim().slice(0, 1000);
  }
  const accent = input.brandAccent?.trim() || overlay.brandAccentHex || "#5271FF";
  const isLight =
    input.surfacePreset === "editorial-white" || input.surfacePreset === "warm-paper";
  const bgStyle = isLight
    ? "clean white editorial paper background with dark crisp typography"
    : "modern deep slate background with crisp white typography";
  const headline = (overlay.headline || input.sectionHeading || input.articleTitle)
    .replace(/"/g, "'")
    .slice(0, 68);
  const points = (
    overlay.stages?.map((s) => s.title) ||
    overlay.pillarColumns?.map((p) => p.title) ||
    overlay.statsCards?.map((c) => `${c.heroMetric} ${c.title}`) ||
    overlay.points ||
    []
  )
    .slice(0, 3)
    .map((p, i) => `${i + 1}. "${p.replace(/"/g, "'").slice(0, 34)}"`)
    .join(", ");

  return [
    `Create a clean, modern 16:9 visual infographic poster titled "${headline}".`,
    `Style: ${bgStyle}, primary brand accent color ${accent}, minimal vector icons, generous spacing.`,
    points ? `Show 3 clear visual sections labeled: ${points}.` : "",
    `Keep text short, bold, and clearly legible. Zero watermarks.`,
  ]
    .filter(Boolean)
    .join(" ");
}

function buildAiInfographicBackdropPrompt(
  input: WriterAiImageGenerateRequest,
  overlay: WriterAiImageOverlay,
): string {
  const accent = input.brandAccent?.trim() || overlay.brandAccentHex || "#5271FF";
  const isLight =
    input.surfacePreset === "editorial-white" || input.surfacePreset === "warm-paper";
  const surfaceTone = isLight
    ? "bright minimal architectural studio lighting with soft ivory and pale stone depth"
    : "cinematic deep obsidian studio lighting with subtle depth of field and dark moody negative space";
  const subject = (
    input.userPrompt?.trim() ||
    input.sectionHeading?.trim() ||
    overlay.headline ||
    input.articleTitle
  )
    .replace(/"/g, "'")
    .slice(0, 180);

  return [
    `High-craft 16:9 editorial visual backdrop illustrating "${subject}".`,
    `Aesthetic: ${surfaceTone}, refined accent glow in brand color ${accent}, clean geometric depth, uncluttered composition designed to sit behind sleek glassmorphic infographic cards.`,
    `STRICTLY ZERO TEXT, ZERO LETTERS, ZERO NUMBERS, ZERO LOGOS, ZERO WATERMARKS, ZERO UI SCREENSHOTS.`,
  ].join(" ");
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
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "writer-generate-image",
  );
  if (!edgeLimit.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", error: "Image generation rate limit reached. Please retry in a moment." },
      { status: 429, headers: PRIVATE_HEADERS },
    );
  }
  const rate = await checkStudioRateLimit(request, "writer-generate-image", {
    dailyLimit: 90,
    burstLimit: 10,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", error: "Too many image requests right now. Retry shortly." },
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
  const moderation = moderateStudioInput({
    texts: [input.articleTitle, input.sectionHeading, input.userPrompt],
    route: "/api/writer-workspace/generate-image",
  });
  if (!moderation.allowed) {
    return NextResponse.json(
      { ok: false, code: moderation.code, error: moderation.message },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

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
    mode:
      input.mode === "ai-infographic" || input.mode === "ai-poster"
        ? "hybrid-infographic"
        : input.mode,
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
    input.mode === "ai-poster" ||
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
    input.mode === "ai-poster"
      ? buildPureAiTextInfographicPrompt(input, artDirection.overlay)
      : input.mode === "ai-infographic"
        ? buildAiInfographicBackdropPrompt(input, artDirection.overlay)
        : isFullAiHero
          ? buildAiIllustratedHeroPrompt(input, artDirection.overlay)
          : artDirection.imagePrompt;

  try {
    const generated = await withHardTimeout(
      generateMultiProviderWriterImage({
        prompt: finalPrompt,
        preferredEngine: input.preferredEngine || "auto",
        cloudflareModel: input.preferredModel || "lucid-origin",
        brandAccentHex: input.brandAccent || artDirection.overlay.brandAccentHex,
        width: 1280,
        height: 720,
        allowFallback: true,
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

    // `ai-poster` & `editorial-photo` & `ai-illustrated-hero` render the full standalone AI image
    // with ZERO HTML overlay on top! `ai-infographic` composites crisp brand cards over the AI backdrop.
    const suppressHtmlOverlay =
      input.mode === "editorial-photo" ||
      input.mode === "ai-poster" ||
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
