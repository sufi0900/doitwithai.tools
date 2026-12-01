import { NextResponse } from "next/server";
import { getGenerateRequestSchema } from "@/features/website-builder/composable/ai/ast-validator";
import {
  enforceComposableMetering,
  extractComposableMeteringMeta,
} from "@/features/website-builder/composable/ai/metering.server";
import { generateComposableSiteFromPrompt } from "@/features/website-builder/composable/ai/prompt-to-site-blueprint";

export const dynamic = "force-dynamic";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, private, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

  const parsed = getGenerateRequestSchema().safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid website generation prompt.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400, headers: PRIVATE_HEADERS },
    );
  }

  const meteringMeta = extractComposableMeteringMeta(rawBody);
  const metering = await enforceComposableMetering({
    request,
    projectId: parsed.data.projectId || "composable-draft",
    action: "prompt_to_site_generate",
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

  try {
    const result = await generateComposableSiteFromPrompt(parsed.data);
    await metering.recordDebit({
      modelUsed: result.meta.modelUsed,
      metadata: {
        archetype: result.meta.archetype,
        source: result.meta.source,
        pageCount: result.site.pages.length,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        site: result.site,
        meta: {
          ...result.meta,
          creditsCost: metering.decision.creditsRequired,
          remainingCredits: metering.decision.remainingAfter,
          planTier: metering.planTier,
          unlimitedTesting: metering.unlimitedTesting,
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
      err instanceof Error ? err.message : "Failed to generate composable site.";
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
