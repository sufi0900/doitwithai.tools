import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  assertSafePublicUrl,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  enforceEdgeRateLimit,
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";
import { assertUrlMatchesConnectedSite } from "@/lib/studio/domain-lock";
import {
  runDeepTechnicalAudit,
  type TechnicalAuditReportV2,
} from "@/lib/studio/technical-audit.server";

export const dynamic = "force-dynamic";
export const maxDuration = 40;

const requestSchema = z.object({
  url: z.string().min(1).max(800),
  connectedSiteUrl: z.string().min(3).max(500),
  syncedSitemapCount: z.number().int().min(0).max(50_000).default(0),
  linkSampleLimit: z.number().int().min(5).max(25).default(15),
  includeCwv: z.boolean().default(true),
  forceRefresh: z.boolean().default(false),
});

interface CachedTechnicalPayload {
  ok: true;
  cached: boolean;
  technical: TechnicalAuditReportV2;
}

export async function POST(request: Request) {
  try {
    const edgeLimit = await enforceEdgeRateLimit(
      request,
      "STUDIO_API_RATELIMIT",
      "studio-technical-v2",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "Technical SEO inspection rate limit reached. Please retry shortly.",
        429,
        { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
      );
    }

    const body = requestSchema.parse(await request.json());

    // 1. Strict Same-Domain Lock
    const domainCheck = assertUrlMatchesConnectedSite(
      body.url,
      body.connectedSiteUrl,
    );
    if ("reason" in domainCheck) {
      return studioErrorResponse("FORBIDDEN", domainCheck.reason, 403, {
        retryable: false,
      });
    }

    // 2. SSRF Public URL Enforcement
    let safeUrl: URL;
    try {
      safeUrl = assertSafePublicUrl(domainCheck.normalizedUrl);
    } catch (ssrfErr) {
      return studioErrorResponse(
        "SSRF_BLOCKED",
        ssrfErr instanceof Error
          ? ssrfErr.message
          : "Only public http:// and https:// URLs are allowed.",
        400,
        { retryable: false },
      );
    }

    // 3. 24-Hour Hot KV Cache Check (<50ms repeat loads at $0 cost)
    const cacheHash = createHash("sha256")
      .update(`${safeUrl.href}|${body.includeCwv ? "cwv" : "nocwv"}`)
      .digest("hex")
      .slice(0, 24);
    const kvKey = `studio:technical:v2:${cacheHash}`;

    if (!body.forceRefresh) {
      const cached = await readStudioKvJson<CachedTechnicalPayload>(kvKey);
      if (cached) {
        return NextResponse.json(
          { ...cached, cached: true },
          { headers: STUDIO_SECURITY_HEADERS },
        );
      }
    }

    // 4. Live Technical & AI Crawlability Audit
    const technical = await runDeepTechnicalAudit({
      url: safeUrl.href,
      syncedSitemapCount: body.syncedSitemapCount,
      linkSampleLimit: body.linkSampleLimit,
      includeCwv: body.includeCwv,
    });

    const payload: CachedTechnicalPayload = {
      ok: true,
      cached: false,
      technical,
    };

    await writeStudioKvJson(kvKey, payload, 86_400); // 24 hours

    return NextResponse.json(payload, { headers: STUDIO_SECURITY_HEADERS });
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Technical SEO inspection failed.",
      400,
      { retryable: true },
    );
  }
}
