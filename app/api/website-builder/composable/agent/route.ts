import { NextResponse } from "next/server";
import { z } from "zod";
import {
  safeValidateComposableSiteDocument,
  type ComposableSiteDocument,
} from "@/features/website-builder/composable/schema";
import {
  applyComposableAgentToolBatch,
  getAgentToolCallSchema,
  type ComposableAgentToolCall,
} from "@/features/website-builder/composable/ai/agent-tools";
import { tryDeterministicAgentShortcut } from "@/features/website-builder/composable/ai/deterministic-shortcuts";
import {
  buildComposableAgentSystemPrompt,
  serializeCompactPageOutline,
} from "@/features/website-builder/composable/ai/agent-prompt-cache";
import {
  enforceComposableMetering,
  extractComposableMeteringMeta,
  resolveComposableGeminiApiKey,
} from "@/features/website-builder/composable/ai/metering.server";

export const dynamic = "force-dynamic";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, private, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

let cachedAgentRequestSchema: z.ZodType<{
  instruction: string;
  site: unknown;
  activePageSlug?: string;
  deterministicOnly?: boolean;
}> | null = null;

function getAgentRequestSchema() {
  if (cachedAgentRequestSchema) return cachedAgentRequestSchema;
  cachedAgentRequestSchema = z.object({
    instruction: z
      .string()
      .trim()
      .min(2, "Enter an edit instruction.")
      .max(1200, "Instruction must be 1,200 characters or fewer."),
    site: z.unknown(),
    activePageSlug: z.string().trim().min(1).max(80).optional(),
    deterministicOnly: z.boolean().optional(),
  });
  return cachedAgentRequestSchema;
}

function parseJsonFromLlm(raw: string): {
  summary?: string;
  toolCalls?: unknown[];
} {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() || trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new Error("Model did not return a JSON object.");
  }
  return JSON.parse(candidate.slice(start, end + 1)) as {
    summary?: string;
    toolCalls?: unknown[];
  };
}

async function planToolCallsWithGemini(
  instruction: string,
  site: ComposableSiteDocument,
  activePageSlug: string,
  apiKey: string,
): Promise<{ summary: string; toolCalls: ComposableAgentToolCall[]; modelUsed: string }> {
  const model = process.env.COMPOSABLE_AI_FAST_MODEL || "gemini-flash-lite-latest";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const systemPrompt = buildComposableAgentSystemPrompt();
  const outline = serializeCompactPageOutline(site, activePageSlug);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${outline}\n\nUser Edit Instruction: ${instruction}\nReturn ONLY valid JSON with summary and toolCalls.`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini Agent HTTP ${response.status}`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const parsed = parseJsonFromLlm(text);
  const toolSchema = getAgentToolCallSchema();

  const validCalls: ComposableAgentToolCall[] = [];
  for (const rawCall of Array.isArray(parsed.toolCalls) ? parsed.toolCalls.slice(0, 6) : []) {
    const check = toolSchema.safeParse(rawCall);
    if (check.success) {
      validCalls.push(check.data);
    }
  }

  if (validCalls.length === 0) {
    throw new Error("No valid section tool calls were produced.");
  }

  return {
    summary: parsed.summary?.trim() || "Applied AI layout edit.",
    toolCalls: validCalls,
    modelUsed: model,
  };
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

  const parsedReq = getAgentRequestSchema().safeParse(rawBody);
  if (!parsedReq.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsedReq.error.issues[0]?.message || "Invalid agent request.",
      },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

  const siteCheck = safeValidateComposableSiteDocument(parsedReq.data.site);
  if (!siteCheck.success) {
    return NextResponse.json(
      { ok: false, error: "Current site document failed schema validation." },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

  const site = siteCheck.data;
  const activePageSlug = parsedReq.data.activePageSlug || site.activePageSlug;

  // 1. Zero-LLM deterministic shortcut check (<1ms, 0 credits — free on all plans)
  const shortcut = tryDeterministicAgentShortcut(
    parsedReq.data.instruction,
    site,
    activePageSlug,
  );

  if (shortcut.matched) {
    const applied = applyComposableAgentToolBatch(
      site,
      shortcut.toolCalls,
      activePageSlug,
    );
    return NextResponse.json(
      {
        ok: true,
        site: applied.site,
        summary: shortcut.explanation,
        toolCalls: shortcut.toolCalls,
        meta: {
          source: "deterministic-shortcut",
          modelUsed: "zero-llm-shortcut",
          changedPageSlug: applied.changedPageSlug,
          affectedSectionId: applied.affectedSectionId,
          warnings: applied.warnings,
          creditsCost: 0,
          latencyMs: Date.now() - startedAt,
        },
      },
      { status: 200, headers: PRIVATE_HEADERS },
    );
  }

  // 2. Paid LLM Agent path: enforce rate limits + credit policy + pause-and-confirm
  const meteringMeta = extractComposableMeteringMeta(rawBody);
  const metering = await enforceComposableMetering({
    request,
    projectId: site.projectId,
    action: "agent_section_edit",
    meta: meteringMeta,
  });

  if ("body" in metering) {
    return NextResponse.json(metering.body, {
      status: metering.status,
      headers: {
        ...PRIVATE_HEADERS,
        ...metering.headers,
      },
    });
  }

  const apiKey = resolveComposableGeminiApiKey();

  if (parsedReq.data.deterministicOnly || !apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "This custom edit requires a Studio or Gemini AI key, or try an instant 0-token command like 'switch to dark mode', 'add FAQ section', or 'add pricing page'.",
      },
      {
        status: 422,
        headers: {
          ...PRIVATE_HEADERS,
          ...metering.rateLimitHeaders,
        },
      },
    );
  }

  try {
    const planned = await planToolCallsWithGemini(
      parsedReq.data.instruction,
      site,
      activePageSlug,
      apiKey,
    );
    const applied = applyComposableAgentToolBatch(
      site,
      planned.toolCalls,
      activePageSlug,
    );

    await metering.recordDebit({
      modelUsed: planned.modelUsed,
      metadata: {
        toolCount: planned.toolCalls.length,
        changedPageSlug: applied.changedPageSlug,
        affectedSectionId: applied.affectedSectionId,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        site: applied.site,
        summary: planned.summary || applied.summary,
        toolCalls: planned.toolCalls,
        meta: {
          source: "llm-tool-call",
          modelUsed: planned.modelUsed,
          changedPageSlug: applied.changedPageSlug,
          affectedSectionId: applied.affectedSectionId,
          warnings: applied.warnings,
          creditsCost: metering.decision.creditsRequired,
          remainingCredits: metering.decision.remainingAfter,
          planTier: metering.planTier,
          unlimitedTesting: metering.unlimitedTesting,
          latencyMs: Date.now() - startedAt,
        },
      },
      {
        status: 200,
        headers: {
          ...PRIVATE_HEADERS,
          ...metering.rateLimitHeaders,
        },
      },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "AI Website Agent request failed.";
    return NextResponse.json(
      { ok: false, error: message },
      {
        status: 500,
        headers: {
          ...PRIVATE_HEADERS,
          ...metering.rateLimitHeaders,
        },
      },
    );
  }
}
