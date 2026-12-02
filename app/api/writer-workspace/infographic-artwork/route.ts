import { z } from "zod";
import { BodyError, readBoundedJson } from "@/lib/ai-tools/request-body";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import { generateCompositionArtwork } from "@/features/writer-workspace/ai-images/composition-artwork.server";

export const dynamic = "force-dynamic";
const requestSchema = z.object({
  prompt: z.string().trim().min(3).max(500),
  preferredModel: z.enum(["lucid-origin", "flux-1-schnell"]).optional(),
});

function reply(body: object, status = 200, retryAfter?: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) },
  });
}

export async function POST(request: Request) {
  try {
    const input = requestSchema.safeParse(await readBoundedJson(request, 4096));
    if (!input.success) return reply({ error: "Describe the new artwork in 3–500 characters." }, 400);
    const limit = await checkStudioRateLimit(request, "writer-generate-image", { dailyLimit: 40, burstLimit: 8 });
    if (!limit.allowed) return reply({ error: "Visual generation has reached its usage limit. Try again shortly." }, 429, limit.retryAfterSeconds);
    const { prompt, preferredModel } = input.data;
    const artwork = await generateCompositionArtwork(prompt, preferredModel, request.signal);
    return reply({ artwork });
  } catch (error) {
    if (error instanceof BodyError) return reply({ error: "Send a valid artwork request under 4 KB." }, error.status);
    return reply({ error: "Artwork is unavailable right now. Your current artwork has been kept." }, 502);
  }
}
