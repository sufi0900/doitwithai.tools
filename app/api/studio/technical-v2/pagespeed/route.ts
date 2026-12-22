import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { canUseLiveWebSerpResearch } from "@/lib/billing/studio-plans";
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
  fetchCoreWebVitalsMetrics,
  type CoreWebVitalsSnapshot,
} from "@/lib/studio/technical-audit.server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const requestSchema = z.object({
  url: z.string().min(1).max(800),
  connectedSiteUrl: z.string().min(3).max(500),
  forceRefresh: z.boolean().default(false),
});

/**
 * Dedicated Async Google PageSpeed Insights v5 + 28-Day CrUX Endpoint (22s timeout, 24h KV cache).
 * Strictly Pro, Agency & Unlimited — NEVER executes for Free or Starter plans!
 */
export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return studioErrorResponse("UNAUTHORIZED", auth.reason, auth.status);
  }

  try {
    const edgeLimit = await enforceEdgeRateLimit(
      request,
      "STUDIO_API_RATELIMIT",
      "studio-technical-psi",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "PageSpeed check rate limit reached. Please retry in a moment.",
        429,
        { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
      );
    }

    const body = requestSchema.parse(await request.json());

    const domainCheck = assertUrlMatchesConnectedSite(
      body.url,
      body.connectedSiteUrl,
    );
    if ("reason" in domainCheck) {
      return studioErrorResponse("FORBIDDEN", domainCheck.reason, 403, {
        retryable: false,
      });
    }

    const safeUrl = assertSafePublicUrl(domainCheck.normalizedUrl);

    const snap = await getStudioQuotaSnapshotForUser(auth.userId);
    const allowLivePsi =
      !snap.enforcementEnabled || canUseLiveWebSerpResearch(snap.planTier);
    if (!allowLivePsi) {
      return NextResponse.json(
        {
          ok: true,
          locked: true,
          requiredTier: "pro",
          coreWebVitals: null,
        },
        { headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const hash = createHash("sha256")
      .update(safeUrl.href.toLowerCase())
      .digest("hex")
      .slice(0, 20);
    const kvKey = `studio:psi:v4:${hash}`;

    if (!body.forceRefresh) {
      const cached = await readStudioKvJson<CoreWebVitalsSnapshot>(kvKey);
      if (cached && (cached.source === "crux" || cached.source === "pagespeed")) {
        return NextResponse.json(
          { ok: true, cached: true, coreWebVitals: cached },
          { headers: STUDIO_SECURITY_HEADERS },
        );
      }
    }

    // Fetch Mobile + Desktop Google Lighthouse & CrUX in parallel with generous 22s timeout
    const [mobile, desktop] = await Promise.all([
      fetchCoreWebVitalsMetrics(safeUrl.href, "mobile", 22_000),
      fetchCoreWebVitalsMetrics(safeUrl.href, "desktop", 22_000),
    ]);

    if (mobile.source === "unavailable") {
      return NextResponse.json(
        {
          ok: true,
          cached: false,
          unavailable: true,
          coreWebVitals: null,
        },
        { headers: STUDIO_SECURITY_HEADERS },
      );
    }

    const combined: CoreWebVitalsSnapshot = {
      ...mobile,
      desktop:
        desktop.source !== "unavailable"
          ? {
              lcpMs: desktop.lcpMs,
              inpMs: desktop.inpMs,
              cls: desktop.cls,
              fcpMs: desktop.fcpMs ?? null,
              tbtMs: desktop.tbtMs ?? null,
              speedIndexMs: desktop.speedIndexMs ?? null,
              performanceScore: desktop.performanceScore,
              accessibilityScore: desktop.accessibilityScore,
              bestPracticesScore: desktop.bestPracticesScore ?? null,
              seoScore: desktop.seoScore,
            }
          : null,
    };

    await writeStudioKvJson(kvKey, combined, 86_400); // 24h edge cache

    return NextResponse.json(
      { ok: true, cached: false, coreWebVitals: combined },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "PageSpeed check failed.",
      400,
      { retryable: true },
    );
  }
}
