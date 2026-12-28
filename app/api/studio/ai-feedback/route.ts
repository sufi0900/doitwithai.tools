import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAiAgentFeedback } from "@/lib/studio/ai-eval-logger.server";
import { enforceEdgeRateLimit } from "@/lib/studio/cloudflare-bindings.server";
import { extractUserIdFromRequest } from "@/lib/studio/telemetry.server";

export const dynamic = "force-dynamic";

const feedbackSchema = z.object({
  evalLogId: z.string().uuid(),
  feedback: z.union([z.literal(1), z.literal(-1)]),
  note: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  const edgeLimit = await enforceEdgeRateLimit(
    request,
    "STUDIO_API_RATELIMIT",
    "studio-ai-feedback",
  );
  if (!edgeLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many feedback submissions. Retry shortly." },
      { status: 429 },
    );
  }
  try {
    const raw = (await request.json()) as unknown;
    const parsed = feedbackSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid feedback payload." },
        { status: 400 },
      );
    }

    const userId = extractUserIdFromRequest(request);
    const result = await recordAiAgentFeedback({
      evalLogId: parsed.data.evalLogId,
      feedback: parsed.data.feedback,
      note: parsed.data.note,
      userId: userId === "anonymous" ? null : userId,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error || "Could not record feedback." },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
}
