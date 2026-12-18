import { NextResponse } from "next/server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { checkStudioQuotaAvailable, consumeStudioQuotaOrReject, isStudioBillingEnforcementActive } from "@/lib/billing/studio-entitlements.server";
import { getGenerateWriterImageSchema } from "@/features/writer-workspace/ai-images/types";
import { directWriterVisualPrompt } from "@/features/writer-workspace/ai-images/art-director.server";
import { generateCloudflareWorkersImage } from "@/features/writer-workspace/ai-images/cloudflare-image.server";
import { withHardTimeout } from "@/lib/studio/writer-kv-resilience.server";

export const dynamic = "force-dynamic";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, private, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

const IMAGE_GENERATION_DEADLINE_MS = 12_000;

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

  // Read-only pre-flight visual quota check (6 Free / 30 Starter / 75 Pro / 225 Agency) before render;
  // actual credit consumption happens strictly after a visual succeeds.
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
          { ok: false, code: "UNAUTHORIZED", error: auth.reason || "Sign in to generate AI visuals." },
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

  // Step 1: Universal V4 Research & Visual Architect compiles structured vector layout
  const artDirection = await directWriterVisualPrompt(input);

  if (input.previewPromptOnly) {
    return NextResponse.json(
      {
        ok: true,
        previewOnly: true,
        artDirection,
        meta: {
          provider: "cloudflare-free",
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
          mode: input.mode,
          provider: "cloudflare-free",
          modelUsed: "vector-brand-surface",
          imageDataUrl: "",
          promptUsed: artDirection.imagePrompt,
          artDirectionSummary: artDirection.artDirectionSummary,
          overlay: artDirection.overlay,
          width: 1200,
          height: 675,
          createdAt: new Date().toISOString(),
        },
        meta: {
          provider: "cloudflare-free",
          modelUsed: "vector-brand-surface",
          costUsdEstimate: 0,
          fallbackUsed: Boolean(fallbackReason),
          ...(fallbackReason ? { fallbackReason } : {}),
          generatedAt: new Date().toISOString(),
          latencyMs: Date.now() - startedAt,
        },
      },
      { status: 200, headers: PRIVATE_HEADERS },
    );

  // Step 2 (V4 Clean Engine Separation):
  // - Infographics (`hybrid-infographic`) & brand-surface banners skip diffusion completely
  //   (zero muddy backgrounds, zero wasted Cloudflare Neurons, 3x faster, 100% brand-editable).
  // - Cloudflare Workers AI diffusion runs ONLY for `editorial-photo` or photo-backed `featured-banner`.
  const needsDiffusionPhoto =
    input.mode === "editorial-photo" ||
    (input.mode === "featured-banner" && input.useAiBackdrop !== false);

  if (!needsDiffusionPhoto) {
    if (visualAuthUserId) {
      await consumeStudioQuotaOrReject({
        userId: visualAuthUserId,
        action: "visual",
        domain: visualDomain,
      }).catch(() => null);
    }
    return buildVectorFallbackResponse();
  }

  // Step 2B: Cloudflare Workers AI generates photorealistic text-free photography
  // Bounded by a strict 12s deadline so featured banner generation can NEVER stall the writer.
  try {
    const generated = await withHardTimeout(
      generateCloudflareWorkersImage({
        prompt: artDirection.imagePrompt,
        preferredModel: input.preferredModel || "lucid-origin",
        width: 1152,
        height: 640,
      }),
      IMAGE_GENERATION_DEADLINE_MS,
      "Cloudflare Workers AI image generation",
    );

    if (visualAuthUserId) {
      await consumeStudioQuotaOrReject({
        userId: visualAuthUserId,
        action: "visual",
        domain: visualDomain,
      }).catch(() => null);
    }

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
          imageDataUrl: generated.imageDataUrl,
          promptUsed: artDirection.imagePrompt,
          artDirectionSummary: artDirection.artDirectionSummary,
          overlay:
            input.mode === "editorial-photo" ? undefined : artDirection.overlay,
          width: generated.width,
          height: generated.height,
          createdAt: new Date().toISOString(),
        },
        meta: {
          provider: generated.provider,
          modelUsed: generated.modelUsed,
          costUsdEstimate: 0,
          fallbackUsed: false,
          generatedAt: new Date().toISOString(),
          latencyMs: Date.now() - startedAt,
        },
      },
      { status: 200, headers: PRIVATE_HEADERS },
    );
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Cloudflare Workers AI image generation failed.";
    if (input.mode === "featured-banner") {
      console.warn(
        "[writer-workspace/generate-image] falling back to vector-brand-surface:",
        message,
      );
      if (visualAuthUserId) {
        await consumeStudioQuotaOrReject({
          userId: visualAuthUserId,
          action: "visual",
          domain: visualDomain,
        }).catch(() => null);
      }
      return buildVectorFallbackResponse(message.slice(0, 160));
    }
    return NextResponse.json(
      { ok: false, error: message, artDirection },
      { status: 502, headers: PRIVATE_HEADERS },
    );
  }
}
