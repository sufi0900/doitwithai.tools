import { NextResponse } from "next/server";
import { loadSignedEmbedPayload } from "@/lib/social-tracker/embed.server";
import { isOriginAllowedForEmbed } from "@/lib/social-tracker/scoring";
import type { GrowthTimeRange } from "@/lib/social-tracker/types";

export const dynamic = "force-dynamic";

const VALID_RANGES = new Set<GrowthTimeRange>(["7d", "30d", "90d", "365d", "all"]);

function corsHeaders(origin: string | null): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
    Vary: "Origin",
  };
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(request.headers.get("origin")),
  });
}

/**
 * Public, CORS-enabled, 5-minute Edge/KV-cached, HMAC-SHA256 signed read-only JSON endpoint.
 * Powers Channel 2 (Shadow DOM SEO Script) and Channel 4 (Headless SSR Next.js / WordPress).
 */
export async function GET(
  request: Request,
  context: { params: { widgetId: string } },
) {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const headers = corsHeaders(origin);

  const { searchParams } = new URL(request.url);
  const rawRange = (searchParams.get("range") || "").trim().toLowerCase();
  const rangeOverride = VALID_RANGES.has(rawRange as GrowthTimeRange)
    ? (rawRange as GrowthTimeRange)
    : null;

  const payload = await loadSignedEmbedPayload({
    widgetId: context.params?.widgetId || "",
    rangeOverride,
  });

  if (!payload) {
    return NextResponse.json(
      { ok: false, error: "Verified Growth Embed widget not found or inactive." },
      { status: 404, headers },
    );
  }

  // Enforce optional owner domain lock (`allowedDomains`)
  const callerSource = origin || referer;
  if (!isOriginAllowedForEmbed(callerSource, payload.widget.allowedDomains)) {
    return NextResponse.json(
      {
        ok: false,
        error: "This widget is restricted to authorized domains by its owner.",
      },
      { status: 403, headers },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      ...payload,
    },
    {
      status: 200,
      headers: {
        ...headers,
        "X-DoItWithAI-Signature": payload.verification.signatureHmacSha256,
        "X-DoItWithAI-Ledger-Head": payload.verification.ledgerHeadSha256,
      },
    },
  );
}
