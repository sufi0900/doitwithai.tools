import { NextResponse } from "next/server";
import { z } from "zod";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";
import { checkStudioRateLimit } from "@/lib/studio/studio-llm-gateway.server";
import { getStudioCacheKv } from "@/lib/studio/cloudflare-bindings.server";
import {
  inferWorkspaceExternalPolicy,
  partitionResearchSources,
  type WorkspaceExternalLinkPolicy,
} from "@/features/writer-workspace/external-linking-engine";
import {
  evaluateDeclaredCompetitors,
  verifyExternalEvidenceBatch,
} from "@/features/writer-workspace/external-evidence.server";
import {
  auditAndSanitizeExternalLinks,
  mapCompetitorGapsToArticlePlacements,
  runEditorialQaAndFreshnessAudit,
} from "@/features/writer-workspace/external-linking-verify.server";

export const dynamic = "force-dynamic";

const policyEnum = z.enum([
  "guide_tutorial",
  "comparison_review",
  "news_commentary",
  "consequential_ymyl",
]);

const commercialEnum = z.enum([
  "editorial",
  "affiliate",
  "sponsored",
  "ugc",
  "unendorsed",
]);

const requestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("verify_destinations"),
    ownSiteOrigin: z.string().max(300).optional(),
    declaredCompetitorDomains: z.array(z.string().max(200)).max(15).default([]),
    policy: policyEnum.optional(),
    archetype: z.string().max(80).optional(),
    topicQuery: z.string().min(2).max(400),
    candidates: z
      .array(
        z.object({
          url: z.string().url().max(1500),
          title: z.string().max(300).optional(),
          snippet: z.string().max(500).optional(),
          commercialRelation: commercialEnum.optional(),
        }),
      )
      .min(1)
      .max(6),
  }),
  z.object({
    action: z.literal("audit_draft"),
    content: z.string().min(20).max(80_000),
    ownSiteOrigin: z.string().max(300).optional(),
    declaredCompetitorDomains: z.array(z.string().max(200)).max(15).default([]),
    policy: policyEnum.optional(),
    archetype: z.string().max(80).optional(),
    topicQuery: z.string().max(400).default(""),
    approvedUrls: z
      .array(
        z.object({
          url: z.string().url().max(1500),
          title: z.string().max(300).optional(),
          snippet: z.string().max(500).optional(),
          commercialRelation: commercialEnum.optional(),
        }),
      )
      .max(20)
      .default([]),
  }),
  z.object({
    action: z.literal("evaluate_competitors"),
    competitorUrls: z.array(z.string().min(4).max(1500)).min(1).max(4),
    topicQuery: z.string().min(2).max(400),
    articleHeadings: z.array(z.string().max(200)).max(25).default([]),
    selectedSectionHeading: z.string().max(200).optional(),
  }),
]);

export async function POST(request: Request) {
  const auth = await getAuthenticatedStudioSupabase(request);
  if ("reason" in auth) {
    return NextResponse.json(
      { ok: false, error: auth.reason },
      { status: auth.status, headers: privateResponseHeaders },
    );
  }

  const rl = await checkStudioRateLimit(request, "studio-external-links", {
    dailyLimit: 120,
    burstLimit: 15,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded. Please wait briefly before re-running external link verification." },
      {
        status: 429,
        headers: {
          ...privateResponseHeaders,
          "Retry-After": String(rl.retryAfterSeconds),
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400, headers: privateResponseHeaders },
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid external-links request.",
      },
      { status: 422, headers: privateResponseHeaders },
    );
  }

  const kv = await getStudioCacheKv();
  const data = parsed.data;

  if (data.action === "verify_destinations") {
    const policy: WorkspaceExternalLinkPolicy = inferWorkspaceExternalPolicy({
      explicitPolicy: data.policy,
      archetype: data.archetype,
      topic: data.topicQuery,
    });
    const partitioned = partitionResearchSources({
      candidates: data.candidates,
      ownSiteOrigin: data.ownSiteOrigin,
      declaredCompetitorDomains: data.declaredCompetitorDomains,
      policy,
      topicQuery: data.topicQuery,
    });
    const verifiedBatch = await verifyExternalEvidenceBatch({
      records: partitioned.approvedExternalBucket,
      declaredCompetitorDomains: data.declaredCompetitorDomains,
      kv,
      signal: request.signal,
      maxLiveChecks: 4,
    });

    return NextResponse.json(
      {
        ok: true,
        policy,
        verified: verifiedBatch.verified,
        rejected: verifiedBatch.rejected,
        competitorIntelBucket: partitioned.competitorIntelBucket,
        suppressedOrHeld: partitioned.suppressedOrHeld,
        liveChecksUsed: verifiedBatch.liveChecksUsed,
      },
      { status: 200, headers: privateResponseHeaders },
    );
  }

  if (data.action === "audit_draft") {
    const policy: WorkspaceExternalLinkPolicy = inferWorkspaceExternalPolicy({
      explicitPolicy: data.policy,
      archetype: data.archetype,
      topic: data.topicQuery,
    });
    const partitioned = partitionResearchSources({
      candidates: data.approvedUrls,
      ownSiteOrigin: data.ownSiteOrigin,
      declaredCompetitorDomains: data.declaredCompetitorDomains,
      policy,
      topicQuery: data.topicQuery || "editorial verification",
    });
    const linkAudit = auditAndSanitizeExternalLinks({
      content: data.content,
      ownSiteOrigin: data.ownSiteOrigin,
      declaredCompetitorDomains: data.declaredCompetitorDomains,
      approvedEvidence: partitioned.approvedExternalBucket,
      policy,
    });
    const qaReport = runEditorialQaAndFreshnessAudit({
      content: linkAudit.sanitizedContent,
      policy,
      approvedEvidence: partitioned.approvedExternalBucket,
    });

    return NextResponse.json(
      {
        ok: true,
        policy,
        linkAudit,
        qaReport,
      },
      { status: 200, headers: privateResponseHeaders },
    );
  }

  // action === "evaluate_competitors"
  const insights = await evaluateDeclaredCompetitors({
    competitorUrls: data.competitorUrls,
    topicQuery: data.topicQuery,
    existingOutlineHeadings: data.articleHeadings,
    kv,
    signal: request.signal,
    maxLiveChecks: 2,
  });

  const placements = insights.flatMap((insight) =>
    insight.status === "accepted"
      ? mapCompetitorGapsToArticlePlacements({
          uniqueSubtopics: insight.uniqueSubtopics,
          articleHeadings: data.articleHeadings,
          selectedSectionHeading: data.selectedSectionHeading,
        }).map((placement) => ({
          ...placement,
          sourceDomain: insight.domain,
          sourceUrl: insight.url,
        }))
      : [],
  );

  return NextResponse.json(
    {
      ok: true,
      insights,
      placements,
    },
    { status: 200, headers: privateResponseHeaders },
  );
}
