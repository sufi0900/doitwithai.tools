import { NextResponse } from "next/server";
import { BodyError, readBoundedJson } from "@/lib/ai-tools/request-body";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import {
  getGenerateWriterImageSchema,
  type WriterAiImageGenerateResponse,
} from "@/features/writer-workspace/ai-images/types";
import { directWriterVisualPrompt } from "@/features/writer-workspace/ai-images/art-director.server";
import { generateCloudflareWorkersImage } from "@/features/writer-workspace/ai-images/cloudflare-image.server";
import {
  buildWriterComposition,
  planWriterComposition,
  publicCompositionSource,
  readCompositionSources,
} from "@/features/writer-workspace/ai-images/composition.server";
import { isCompositionArtwork, renderComposition } from "@/features/writer-workspace/ai-images/composition-svg";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, private, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

function failure(error: string, status: number, headers?: Record<string, string>) {
  return NextResponse.json({ ok: false, error }, { status, headers: { ...PRIVATE_HEADERS, ...headers } });
}

export async function POST(request: Request) {
  const startedAt = Date.now();
  let rawBody: unknown;
  try {
    rawBody = await readBoundedJson(request, 12_000);
  } catch (error) {
    return failure("Send a valid visual request under 12 KB.", error instanceof BodyError ? error.status : 400);
  }

  const parsed = getGenerateWriterImageSchema().safeParse(rawBody);
  if (!parsed.success) return failure(parsed.error.issues[0]?.message || "Invalid visual request.", 400);
  const input = parsed.data;
  if (input.sourceUrl && !publicCompositionSource(input.sourceUrl)) {
    return failure("Enter a public publisher URL.", 400);
  }

  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(49_000)]);
  const success = (
    fields: Omit<WriterAiImageGenerateResponse, "ok" | "meta">,
    provider: WriterAiImageGenerateResponse["meta"]["provider"],
    modelUsed: string,
  ) => NextResponse.json({
    ok: true, ...fields, meta: { provider, modelUsed, latencyMs: Date.now() - startedAt },
  } satisfies WriterAiImageGenerateResponse, { headers: PRIVATE_HEADERS });
  const baseImage = {
    id: `ai-img-${crypto.randomUUID()}`,
    target: input.target,
    sectionKey: input.sectionKey,
    mode: input.mode,
    createdAt: new Date().toISOString(),
  };

  try {
    const limit = await checkStudioRateLimit(request, "writer-generate-image", { dailyLimit: 40, burstLimit: 8 });
    if (!limit.allowed) return failure("Visual generation has reached its usage limit. Try again shortly.", 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });

    const intent = input.mode === "hybrid-infographic" ? await planWriterComposition(input, signal) : undefined;
    signal.throwIfAborted();
    const plan = intent ? { layout: intent.layout, research: intent.research } : undefined;
    if (input.previewPromptOnly && plan) return success({ previewOnly: true, plan }, "writer-rendered", "visual-plan-preview");

    const useSplit = input.requestedLayout === "split-left" && !intent?.research && !input.compositionFormat;
    if (intent && !useSplit) {
      const pages = intent.research ? await readCompositionSources(input, intent, signal) : [];
      signal.throwIfAborted();
      if (intent.research && !pages.length) return failure("I couldn’t read a publisher source for this visual. Try a narrower question or add a direct source URL.", 422);
      const verified = await buildWriterComposition(input, intent, pages, signal);
      if (!verified) {
        return failure(intent.figures
          ? "I couldn’t verify enough figures for this layout. Try a narrower question or provide the original study URL."
          : "I couldn’t assemble the requested layout. Try a more specific prompt or choose a different visual format.", 422);
      }

      const { composition, sources } = verified;
      let artwork: string | undefined;
      let notice: string | undefined;
      if (input.includeArtwork) {
        try {
          if (!composition.artworkPrompt) throw new Error("Missing artwork direction");
          const generated = await generateCloudflareWorkersImage({
            prompt: `${composition.artworkPrompt}. Decorative raster artwork only. No letters, words, numbers, logos or charts.`,
            preferredModel: input.preferredModel,
            width: 832,
            height: 512,
            signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]),
          });
          if (!isCompositionArtwork(generated.imageDataUrl)) throw new Error("Unsupported artwork");
          artwork = generated.imageDataUrl;
        } catch {
          notice = "Artwork was unavailable. The infographic is ready without it.";
        }
      }
      const format = input.compositionFormat || "portrait";
      const { svg, width, height, altText } = renderComposition(composition, sources, format, artwork);
      return success({
        plan: { layout: intent.layout, research: intent.research }, notice,
        image: {
          ...baseImage, width, height, provider: "writer-rendered", modelUsed: "writer-composition",
          imageDataUrl: `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`,
          composition: { format, sources },
          promptUsed: input.userPrompt || intent.topic, artDirectionSummary: altText,
        },
      }, "writer-rendered", "writer-composition");
    }

    const artDirection = await directWriterVisualPrompt(input);
    if (input.previewPromptOnly) return success({ previewOnly: true, artDirection }, "cloudflare-free", "art-director-preview");

    signal.throwIfAborted();
    const generated = await generateCloudflareWorkersImage({ prompt: artDirection.imagePrompt, preferredModel: input.preferredModel, signal });
    return success({
      artDirection,
      image: {
        ...baseImage, ...generated,
        promptUsed: artDirection.imagePrompt,
        artDirectionSummary: artDirection.artDirectionSummary,
        overlay: input.mode === "editorial-photo" ? undefined : artDirection.overlay,
      },
    }, generated.provider, generated.modelUsed);
  } catch {
    return signal.aborted
      ? failure("Visual generation timed out. Try a narrower prompt or supply a source URL.", 504)
      : failure("Visual generation is temporarily unavailable. Please try again.", 502);
  }
}
