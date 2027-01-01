import "server-only";

import { z } from "zod";
import {
  generateStudioStructured,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";
import { FEED_TEAMMATE_MAP } from "./registry";
import {
  verifyNoFabricatedNumbers,
  type ScheduledCandidateResult,
} from "./governor";

const batchPolishSchema = z.object({
  items: z
    .array(
      z.object({
        index: z.number().int().min(0),
        caption: z.string().min(18).max(420),
      }),
    )
    .min(1)
    .max(5),
});

/**
 * Hybrid Caption Synthesizer:
 * - Routine/Kickstart cards stay 100% `$0` deterministic.
 * - Selected Opportunity / Strategy Tip / Performance cards get ONE single batched
 *   fast-lane LLM polish (`compact: true`, `timeoutMs: 10_000`, skips slow Bedrock ergo-1.0)
 *   guarded by `verifyNoFabricatedNumbers()` so zero fake metrics can ever slip through.
 */
export async function polishScheduledBatchCaptions(params: {
  batch: ScheduledCandidateResult[];
  brandName: string;
  niche: string;
  audience: string;
  allowLlmPolish: boolean;
}): Promise<ScheduledCandidateResult[]> {
  if (!params.allowLlmPolish || !isStudioAiConfigured() || params.batch.length === 0) {
    return params.batch;
  }

  const eligibleIndices: number[] = [];
  params.batch.forEach((item, idx) => {
    if (item.candidate.allowLlmPolish && eligibleIndices.length < 3) {
      eligibleIndices.push(idx);
    }
  });

  if (eligibleIndices.length === 0) return params.batch;

  const payloadForLlm = eligibleIndices.map((idx) => {
    const item = params.batch[idx]!;
    const spec = FEED_TEAMMATE_MAP[item.candidate.agentId];
    return {
      index: idx,
      teammate: `${spec.defaultName} (${spec.roleTitle})`,
      category: item.candidate.category,
      title: item.candidate.title,
      draftCaption: item.candidate.caption,
      groundedNumbers: item.candidate.groundedNumbers || [],
    };
  });

  try {
    const llm = await generateStudioStructured({
      schema: batchPolishSchema,
      schemaName: "studio_team_feed_caption_polish",
      profile: "fast",
      compact: true,
      maxOutputTokens: 650,
      timeoutMs: 10_000,
      deadline: AbortSignal.timeout(13_000),
      temperature: 0.4,
      systemPrompt: `You rewrite internal SaaS AI teammate feed updates so they sound crisp, helpful, and natural — like a real senior strategist messaging a founder.
STRICT LAWS:
1. Stay 100% locked to the active website (${params.brandName}, niche: ${params.niche || "general business"}, audience: ${params.audience || "clients"}). NEVER inject unrelated AI/SEO jargon into non-AI niches.
2. ZERO FABRICATION: NEVER invent any new numbers, percentages, sample sizes, dates, or stats that do not appear in draftCaption or groundedNumbers.
3. Keep each caption to 1–2 crisp sentences (max 280 chars). Zero hype, zero hashtags, zero "Great news!" clichés.`,
      userPrompt: `Polish these ${payloadForLlm.length} internal teammate feed captions:\n${JSON.stringify(payloadForLlm)}`,
    });

    const polishedByIdx = new Map<number, string>();
    for (const row of llm.data.items) {
      polishedByIdx.set(row.index, row.caption.trim());
    }

    return params.batch.map((item, idx) => {
      const candidateCaption = polishedByIdx.get(idx);
      if (!candidateCaption) return item;
      const safe = verifyNoFabricatedNumbers(
        candidateCaption,
        `${item.candidate.title} ${item.candidate.caption}`,
        item.candidate.groundedNumbers || [],
      );
      if (!safe) return item;
      return {
        ...item,
        candidate: {
          ...item.candidate,
          caption: candidateCaption,
        },
      };
    });
  } catch {
    // Graceful $0 fallback — News Feed never fails with 503!
    return params.batch;
  }
}
