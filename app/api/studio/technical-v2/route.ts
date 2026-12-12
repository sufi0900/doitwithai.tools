import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { consumeStudioQuotaOrReject } from "@/lib/billing/studio-entitlements.server";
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
  linkSampleLimit: z.number().int().min(5).max(25).default(20),
  includeCwv: z.boolean().default(true),
  forceRefresh: z.boolean().default(false),
});

interface CachedTechnicalPayload {
  ok: true;
  cached: boolean;
  technical: TechnicalAuditReportV2;
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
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

    const techQuota = await consumeStudioQuotaOrReject({
      userId: auth.userId,
      action: "seo_audit_tech",
      domain: body.connectedSiteUrl,
    });
    if (!techQuota.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: techQuota.reason || "QUOTA_EXCEEDED",
          error: techQuota.message,
          quotaExceeded: true,
          upgradeTarget: techQuota.upgradeTarget,
          used: techQuota.used,
          limit: techQuota.limit,
          periodEnd: techQuota.periodEnd,
        },
        { status: techQuota.httpStatus, headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const domainCheck = assertUrlMatchesConnectedSite(
      body.url,
      body.connectedSiteUrl,
    );
    if ("reason" in domainCheck) {
      return studioErrorResponse("FORBIDDEN", domainCheck.reason, 403, {
        retryable: false,
      });
    }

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

    // V3 KV cache prefix bypasses stale V2 "unavailable" CWV snapshots automatically
    const cacheHash = createHash("sha256")
      .update(`${safeUrl.href}|${body.includeCwv ? "cwv" : "nocwv"}`)
      .digest("hex")
      .slice(0, 24);
    const kvKey = `studio:technical:v3:${auth.userId}:${cacheHash}`;

    if (!body.forceRefresh) {
      const cached = await readStudioKvJson<CachedTechnicalPayload>(kvKey);
      if (cached) {
        return NextResponse.json(
          { ...cached, cached: true },
          { headers: STUDIO_SECURITY_HEADERS },
        );
      }
    }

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

    await writeStudioKvJson(kvKey, payload, 86_400);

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
