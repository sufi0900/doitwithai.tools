import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  assertSafePublicUrl,
  safePublicFetch,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  enforceEdgeRateLimit,
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";
import { assertUrlMatchesConnectedSite } from "@/lib/studio/domain-lock";
import {
  runDeepOnPageRubric,
  type DeepOnPageDeterministicReport,
} from "@/lib/studio/on-page-rubric.server";
import {
  generateStudioStructured,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";

export const dynamic = "force-dynamic";
export const maxDuration = 40;

const requestSchema = z.object({
  url: z.string().min(1).max(800),
  connectedSiteUrl: z.string().min(3).max(500),
  targetKeyword: z.string().max(140).default(""),
  siteName: z.string().max(160).default(""),
  niche: z.string().max(240).default(""),
  audience: z.string().max(240).default(""),
  forceRefresh: z.boolean().default(false),
  sitemapUrls: z
    .array(
      z.object({
        url: z.string().max(800),
        title: z.string().max(240).default(""),
      }),
    )
    .max(500)
    .default([]),
});

const aiPatchSchema = z.object({
  targetKeyword: z.string().min(2).max(100),
  recommendedTitle: z.string().min(15).max(68),
  recommendedMetaDescription: z.string().min(80).max(165),
  recommendedH1: z.string().min(8).max(100),
  geoAnswerCapsule50Words: z.string().min(30).max(400),
  missingSubtopics: z.array(z.string().min(4).max(120)).min(3).max(6),
  recommendedFaqs: z
    .array(
      z.object({
        question: z.string().min(8).max(160),
        answer: z.string().min(20).max(380),
      }),
    )
    .min(2)
    .max(4),
});

export type OnPageAiPatchV2 = z.infer<typeof aiPatchSchema>;

interface CachedOnPagePayload {
  ok: true;
  cached: boolean;
  report: DeepOnPageDeterministicReport;
  aiPatch: OnPageAiPatchV2;
  usedAi: boolean;
}

function buildFallbackAiPatch(
  report: DeepOnPageDeterministicReport,
): OnPageAiPatchV2 {
  const year = new Date().getUTCFullYear();
  const kw = report.inferredKeyword;
  return {
    targetKeyword: kw,
    recommendedTitle: (report.title || `${kw} — Practical Guide (${year})`).slice(
      0,
      60,
    ),
    recommendedMetaDescription: (
      report.metaDescription ||
      `Explore ${kw} with step-by-step checklists, real benchmarks, and clear answers updated for ${year}.`
    ).slice(0, 156),
    recommendedH1: report.currentH1 || report.title || kw,
    geoAnswerCapsule50Words: `${
      report.currentH1 || kw
    } delivers structured guidance on ${kw} with clear steps, verifiable criteria, and practical next actions designed for both readers and AI search citations.`,
    missingSubtopics: [
      `Key criteria and benchmarks for ${kw}`,
      `Common ${kw} mistakes and how to fix them`,
      `Step-by-step ${kw} checklist (${year})`,
    ],
    recommendedFaqs: [
      {
        question: `What matters most when optimizing ${kw}?`,
        answer: `Align your primary title, H1, opening summary, and structured schema with exact search intent, then connect related internal pages using descriptive anchors.`,
      },
      {
        question: `How can this page earn more AI Overview citations?`,
        answer: `Open each major H2 section with a concise 40–55 word direct answer, include concrete figures or checklists, and maintain valid JSON-LD structured data.`,
      },
    ],
  };
}

export async function POST(request: Request) {
  try {
    const edgeLimit = await enforceEdgeRateLimit(
      request,
      "STUDIO_API_RATELIMIT",
      "studio-onpage-v2",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "On-Page audit rate limit reached. Please retry in a moment.",
        429,
        { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
      );
    }

    const body = requestSchema.parse(await request.json());

    // 1. Strict Same-Domain Lock (blocks auditing arbitrary third-party domains)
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

    // 3. Hot KV Cache Check (<50ms, $0 AI cost on repeat loads)
    const cacheHash = createHash("sha256")
      .update(`${safeUrl.href}|${body.targetKeyword.trim().toLowerCase()}`)
      .digest("hex")
      .slice(0, 24);
    const kvKey = `studio:onpage:v2:${cacheHash}`;

    const cached = await readStudioKvJson<CachedOnPagePayload>(kvKey);
    if (cached && !body.forceRefresh) {
      return NextResponse.json(
        { ...cached, cached: true },
        { headers: STUDIO_SECURITY_HEADERS },
      );
    }

    // 4. Live SSRF-Hardened Fetch
    const pageRes = await safePublicFetch(safeUrl.href, {
      timeoutMs: 9500,
      maxBytes: 750_000,
      maxRedirects: 4,
    });
    if (pageRes.status < 200 || pageRes.status >= 400 || !pageRes.text) {
      return studioErrorResponse(
        "UPSTREAM_UNAVAILABLE",
        `Could not fetch live HTML from ${safeUrl.href} (HTTP ${pageRes.status || "timeout"}).`,
        502,
        { retryable: true },
      );
    }

    // 5. Deterministic 8-Category Rubric ($0 LLM cost)
    const report = runDeepOnPageRubric({
      pageUrl: pageRes.finalUrl || safeUrl.href,
      html: pageRes.text,
      explicitKeyword: body.targetKeyword,
      sitemapUrls: body.sitemapUrls,
    });

    // 6. Content-Hash Guard: Reuse cached AI patch if visible copy did not change!
    let aiPatch: OnPageAiPatchV2;
    let usedAi = false;

    if (
      cached &&
      cached.report.contentHash === report.contentHash &&
      cached.aiPatch
    ) {
      aiPatch = cached.aiPatch;
      usedAi = cached.usedAi;
    } else if (isStudioAiConfigured()) {
      try {
        const failedOrReview = report.categories
          .flatMap((c) => c.checks)
          .filter((chk) => chk.status === "critical" || chk.status === "review")
          .slice(0, 8)
          .map((chk) => `${chk.label}: ${chk.value}`);

        const { data } = await generateStudioStructured({
          schema: aiPatchSchema,
          schemaName: "studio_onpage_v2_patch",
          maxOutputTokens: 2000,
          timeoutMs: 24_000,
          temperature: 0.3,
          systemPrompt: `You are a Principal On-Page SEO & GEO Specialist. Generate a page-type-safe optimization patch for this ${report.pageType} page in ${new Date().getUTCFullYear()}.
RULES:
- Never turn a homepage, service, tool, or landing page into a generic blog post.
- Address the actual audit findings listed in auditIssues.
- Keep recommendedTitle <= 60 chars, recommendedMetaDescription 135-158 chars, and geoAnswerCapsule50Words 40-55 words.
- Return valid JSON only.`,
          userPrompt: JSON.stringify({
            url: report.pageUrl,
            pageType: report.pageType,
            siteName: body.siteName || undefined,
            niche: body.niche || undefined,
            audience: body.audience || undefined,
            inferredKeyword: report.inferredKeyword,
            currentTitle: report.title,
            currentMetaDescription: report.metaDescription,
            currentH1: report.currentH1,
            h2Headings: report.h2Headings.slice(0, 10),
            topicalNgrams: report.topicalNgrams.slice(0, 8).map((n) => n.phrase),
            auditIssues: failedOrReview,
            bodyExcerpt: report.bodyExcerpt.slice(0, 1200),
          }),
        });
        aiPatch = data;
        usedAi = true;
      } catch {
        aiPatch = buildFallbackAiPatch(report);
      }
    } else {
      aiPatch = buildFallbackAiPatch(report);
    }

    const payload: CachedOnPagePayload = {
      ok: true,
      cached: false,
      report,
      aiPatch,
      usedAi,
    };

    await writeStudioKvJson(kvKey, payload, 21_600); // 6 hours

    return NextResponse.json(payload, { headers: STUDIO_SECURITY_HEADERS });
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "On-Page audit request failed.",
      400,
      { retryable: true },
    );
  }
}
