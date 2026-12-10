import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

type CloudflareRequestMeta = {
  timezone?: string;
  country?: string;
};

/**
 * Zero-cost edge time & location authority endpoint.
 * Returns Cloudflare Worker UTC epoch + edge-detected IANA timezone/country
 * so client scheduling remains accurate even if the user's device clock or OS
 * timezone is misconfigured.
 */
export async function GET(request: NextRequest) {
  const cf = (request as NextRequest & { cf?: CloudflareRequestMeta }).cf;
  const nowMs = Date.now();
  const cfTimezone =
    typeof cf?.timezone === "string" && cf.timezone.trim()
      ? cf.timezone.trim()
      : null;
  const cfCountry =
    typeof cf?.country === "string" && cf.country.trim()
      ? cf.country.trim()
      : null;

  return NextResponse.json(
    {
      serverNowMs: nowMs,
      serverNowIso: new Date(nowMs).toISOString(),
      cfTimezone,
      cfCountry,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    },
  );
}
