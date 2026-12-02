import { NextResponse } from "next/server";
import { getGenerateWriterImageSchema } from "@/features/writer-workspace/ai-images/types";
import { directWriterVisualPrompt } from "@/features/writer-workspace/ai-images/art-director.server";
import { generateCloudflareWorkersImage } from "@/features/writer-workspace/ai-images/cloudflare-image.server";

export const dynamic = "force-dynamic";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, private, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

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
        error: parsed.error.issues[0]?.message || "Invalid image generation request.",
      },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

  const input = parsed.data;

  // Step 1: Free Gemini Flash Text Art Director crafts prompt + crisp structured overlay copy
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
          latencyMs: Date.now() - startedAt,
        },
      },
      { status: 200, headers: PRIVATE_HEADERS },
    );
  }

  // Step 2: Free Cloudflare Workers AI generates clean editorial visual backdrop
  try {
    const generated = await generateCloudflareWorkersImage({
      prompt: artDirection.imagePrompt,
      preferredModel: input.preferredModel || "lucid-origin",
      width: 1152,
      height: 640,
    });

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
          latencyMs: Date.now() - startedAt,
        },
      },
      { status: 200, headers: PRIVATE_HEADERS },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Cloudflare Workers AI image generation failed.";
    return NextResponse.json(
      { ok: false, error: message, artDirection },
      { status: 502, headers: PRIVATE_HEADERS },
    );
  }
}
