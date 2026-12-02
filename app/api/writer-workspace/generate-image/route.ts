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
import { createCompositionArtifact } from "@/features/writer-workspace/ai-images/composition-svg";
import { paidOrganicReference } from "@/features/writer-workspace/ai-images/composition-reference.server";
import { generateCompositionArtwork } from "@/features/writer-workspace/ai-images/composition-artwork.server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, private, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

function failure(error: string, status: number, headers?: Record<string, string>, code?: string) {
  return NextResponse.json({ ok: false, error, code }, { status, headers: { ...PRIVATE_HEADERS, ...headers } });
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

    const planned = input.mode === "hybrid-infographic" ? await planWriterComposition(input, signal) : undefined;
    const intent = planned && input.conceptualOnly ? {
      ...planned, layout: planned.layout === "statistical" || planned.layout === "mixed" ? "comparison" as const : planned.layout,
      research: false, figures: false, queries: [],
    } : planned;
    signal.throwIfAborted();
    const plan = intent ? { layout: intent.layout, research: intent.research } : undefined;
    if (input.previewPromptOnly && plan) return success({ previewOnly: true, plan }, "writer-rendered", "visual-plan-preview");

    const useSplit = input.requestedLayout === "split-left" && !intent?.research && !input.compositionFormat;
    if (intent && !useSplit) {
      const reference = intent.figures && !input.sourceUrl && !/https?:\/\//i.test(input.userPrompt || "")
        ? paidOrganicReference(input.userPrompt || intent.topic)
        : undefined;
      const pages = intent.research ? await readCompositionSources(input, intent, signal, reference?.leads) : [];
      signal.throwIfAborted();
      const canBuild = !intent.research || pages.length > 0;
      let verified: Awaited<ReturnType<typeof buildWriterComposition>>;
      if (canBuild) {
        try {
          const draftSignal = reference ? AbortSignal.any([signal, AbortSignal.timeout(13_000)]) : signal;
          verified = await buildWriterComposition(input, intent, pages, draftSignal);
        } catch (error) {
          if (!reference) throw error;
        }
      }
      const usedReference = !verified && Boolean(reference);
      verified ||= reference?.fallback;
      if (!verified) {
        if (intent.research) {
          return failure(pages.length
            ? "The sources I could read didn’t support the requested facts. Add a study URL or make a visual overview."
            : "Live sources couldn’t be opened. Add a publisher URL or make a visual overview.",
          422, undefined, "evidence_unavailable");
        }
        return failure("I couldn’t assemble the requested layout. Try a more specific prompt or choose a different visual format.", 422);
      }

      const { composition, sources } = verified;
      let artwork: string | undefined;
      let notice = usedReference ? "This chart uses Google’s published 2012 study on incremental ad clicks."
        : input.conceptualOnly ? "Visual overview. Verified statistics are not included." : "";
      if (input.conceptualOnly) {
        composition.note = "Visual overview. No verified statistics are included.";
      }
      if (input.includeArtwork) {
        try {
          if (!composition.artworkPrompt) throw new Error("Missing artwork direction");
          artwork = await generateCompositionArtwork(composition.artworkPrompt, input.preferredModel, signal);
        } catch {
          notice = [notice, "Artwork was unavailable. The infographic is ready."].filter(Boolean).join(" ");
        }
      }
      const format = input.compositionFormat || "portrait";
      const artifact = createCompositionArtifact(composition, sources, format, artwork);
      return success({
        plan: { layout: intent.layout, research: intent.research }, notice,
        image: {
          ...baseImage, ...artifact, provider: "writer-rendered", modelUsed: "writer-composition",
          promptUsed: input.userPrompt || intent.topic,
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
