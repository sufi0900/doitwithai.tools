import { rateLimitFailure } from "@/lib/ai-tools/rate-limit";
import { NextResponse, type NextRequest } from "next/server";
import {
  getGeminiClient,
  getGeminiModel,
  isAiConfigured,
  geminiTextFormat,
  geminiFailure,
} from "@/lib/ai-tools/gemini";
import { extractJsonText } from "@/lib/ai-tools/request-body";
import { extractOptionalByokKey } from "@/features/website-builder/tools/tool-api-key-resolver";
import { runWithRequestByok } from "@/lib/ai-tools/request-byok";
import { checkMetaTitleRateLimit } from "@/lib/ai-tools/rate-limit";
import {
  metaTitleInputSchema,
  metaTitleOutputSchema,
} from "@/features/meta-title-generator/schema";
import {
  buildMetaTitleUserPrompt,
  META_TITLE_SYSTEM_PROMPT,
} from "@/features/meta-title-generator/prompt";
import { LENS_ORDER } from "@/features/meta-title-generator/config";

export const runtime = "nodejs";
export const maxDuration = 45;
export const dynamic = "force-dynamic";

function errorResponse(
  message: string,
  status: number,
  code: string,
  headers?: HeadersInit,
) {
  return NextResponse.json({ error: { message, code } }, { status, headers });
}

function validateLensOrder(result: unknown) {
  const parsed = metaTitleOutputSchema.parse(result);
  const received = parsed.groups.map((group) => group.lens);
  const valid = LENS_ORDER.every((lens, index) => received[index] === lens);
  if (!valid) throw new Error("The generated lens order was invalid");

  const titles = parsed.groups.flatMap((group) =>
    group.candidates.map((candidate) => candidate.title),
  );
  const normalized = titles.map((title) =>
    title.toLowerCase().replace(/[^a-z0-9]/g, ""),
  );
  if (new Set(normalized).size !== normalized.length) {
    throw new Error("The model returned duplicate title candidates");
  }

  return parsed;
}

async function handlePost(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 30_000) {
    return errorResponse(
      "The page brief is too large.",
      413,
      "PAYLOAD_TOO_LARGE",
    );
  }

  let limit;
  try {
    limit = await checkMetaTitleRateLimit(request);
  } catch (error) {
    const failure = geminiFailure(error);
    if (failure)
      return errorResponse(failure.message, failure.status, failure.code);
    return errorResponse(
      rateLimitFailure(error).message,
      503,
      "RATE_LIMIT_UNAVAILABLE",
    );
  }

  if (!limit.allowed) {
    return errorResponse(
      "You have reached the current generation limit. Please try again later.",
      429,
      "RATE_LIMITED",
      {
        "Retry-After": String(limit.retryAfterSeconds),
        "X-RateLimit-Remaining": "0",
      },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return errorResponse(
      "Send a valid JSON request body.",
      400,
      "INVALID_JSON",
    );
  }

  const inputResult = metaTitleInputSchema.safeParse(rawBody);
  if (!inputResult.success) {
    return NextResponse.json(
      {
        error: {
          message: "Please review the highlighted page-brief fields.",
          code: "VALIDATION_ERROR",
          fields: inputResult.error.flatten().fieldErrors,
        },
      },
      { status: 422 },
    );
  }

  const byokKey = extractOptionalByokKey(
    request.headers,
    typeof rawBody === "object" && rawBody ? (rawBody as Record<string, unknown>) : null,
  );
  const useByokGemini = Boolean(byokKey && byokKey.startsWith("AIza"));

  if (!useByokGemini && !isAiConfigured(getGeminiModel("META_TITLE"))) {
    return errorResponse(
      "The generator has not been connected to its AI provider yet.",
      503,
      "AI_NOT_CONFIGURED",
    );
  }

  const model = getGeminiModel("META_TITLE");

  const baseRequest = {
    model,
    // Five groups of five candidates (25 titles total) plus analysis and
    // editor notes need more headroom than the previous four-group shape.
    max_output_tokens: 6_500,
    input: [
      { role: "system" as const, content: META_TITLE_SYSTEM_PROMPT },
      {
        role: "user" as const,
        content: buildMetaTitleUserPrompt(inputResult.data),
      },
    ],
    text: {
      format: geminiTextFormat(metaTitleOutputSchema, "meta_title_generation"),
    },
  };

  try {
    let parsedOutput: unknown;
    let usedModel = model;

    if (useByokGemini && byokKey) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": byokKey,
          },
          cache: "no-store",
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: META_TITLE_SYSTEM_PROMPT }] },
            contents: [{ role: "user", parts: [{ text: buildMetaTitleUserPrompt(inputResult.data) }] }],
            generationConfig: {
              responseMimeType: "application/json",
              responseJsonSchema: baseRequest.text.format.schema,
              candidateCount: 1,
              maxOutputTokens: 6_500,
            },
          }),
        },
      );
      if (!geminiRes.ok) {
        return errorResponse(
          `Custom Gemini API key request failed with status ${geminiRes.status}.`,
          geminiRes.status === 401 || geminiRes.status === 403 ? 401 : 502,
          "BYOK_REQUEST_FAILED",
        );
      }
      const payload = (await geminiRes.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = payload.candidates
        ?.flatMap((c) => c.content?.parts ?? [])
        .map((p) => p.text ?? "")
        .join("")
        .trim();
      if (!text) {
        throw new Error("No structured output was returned");
      }
      parsedOutput = baseRequest.text.format.parse(JSON.parse(extractJsonText(text)));
      usedModel = `${model} (byok)`;
    } else {
      // Generate from the supplied brief using the platform default key without search grounding.
      const response = await getGeminiClient().generate(baseRequest);
      if (!response.output_parsed) {
        throw new Error("No structured output was returned");
      }
      parsedOutput = response.output_parsed;
      usedModel = response.model || model;
    }

    const result = validateLensOrder(parsedOutput);

    return NextResponse.json(
      {
        result,
        meta: {
          generatedAt: new Date().toISOString(),
          model: usedModel,
          remaining: limit.remaining,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
          "X-RateLimit-Remaining": String(limit.remaining),
        },
      },
    );
  } catch (error) {
    const failure = geminiFailure(error);
    if (failure)
      return errorResponse(failure.message, failure.status, failure.code);
    console.error("Meta title generation failed", error);
    return errorResponse(
      "We could not complete this title analysis. Please refine the brief and try again.",
      502,
      "GENERATION_FAILED",
    );
  }
}

export function POST(request: NextRequest) {
  return runWithRequestByok(request, () => handlePost(request));
}
