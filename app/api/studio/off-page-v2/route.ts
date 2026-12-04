import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  STUDIO_SECURITY_HEADERS,
  studioErrorResponse,
} from "@/lib/studio/security-guard.server";
import {
  enforceEdgeRateLimit,
  readStudioKvJson,
  writeStudioKvJson,
} from "@/lib/studio/cloudflare-bindings.server";
import { assertUrlMatchesConnectedSite } from "@/lib/studio/domain-lock";
import {
  buildSmartProspectingQueries,
  fetchOpenPageRankScores,
  parseGscBacklinksCsv,
  verifyBacklinksBatch,
} from "@/lib/studio/off-page-audit.server";
import {
  generateStudioStructured,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";

export const dynamic = "force-dynamic";
export const maxDuration = 40;

const requestSchema = z.object({
  mode: z.enum(["authority-baseline", "verify-backlinks", "pr-outreach"]),
  connectedSiteUrl: z.string().min(3).max(500),
  siteName: z.string().max(160).default(""),
  niche: z.string().max(240).default("Digital Business"),
  targetPageUrl: z.string().max(800).optional(),
  competitorDomains: z.array(z.string().max(200)).max(3).default([]),
  referringUrls: z.array(z.string().max(800)).max(25).default([]),
  gscCsvText: z.string().max(200_000).optional(),
  maxUrls: z.number().int().min(1).max(25).default(25),
});

const prOutreachSchema = z.object({
  linkableAssets: z
    .array(
      z.object({
        title: z.string().min(8).max(120),
        assetFormat: z.string().min(4).max(60),
        whyPublishersLink: z.string().min(15).max(260),
        targetLinkerPersona: z.string().min(5).max(120),
      }),
    )
    .min(3)
    .max(4),
  guestPostPitches: z
    .array(
      z.object({
        workingTitle: z.string().min(10).max(120),
        hostAudienceFit: z.string().min(10).max(200),
        uniqueAngle: z.string().min(15).max(240),
      }),
    )
    .min(3)
    .max(5),
  outreachTemplates: z
    .array(
      z.object({
        scenario: z.string().min(5).max(90),
        subjectLine: z.string().min(8).max(110),
        bodyTemplate: z.string().min(50).max(950),
      }),
    )
    .min(2)
    .max(4),
});

export type OffPagePrOutreachPack = z.infer<typeof prOutreachSchema>;

export async function POST(request: Request) {
  try {
    const edgeLimit = await enforceEdgeRateLimit(
      request,
      "STUDIO_API_RATELIMIT",
      "studio-offpage-v2",
    );
    if (!edgeLimit.allowed) {
      return studioErrorResponse(
        "RATE_LIMITED",
        "Off-Page SEO rate limit reached. Please retry in a moment.",
        429,
        { retryable: true, retryAfterSec: edgeLimit.retryAfterSec ?? 60 },
      );
    }

    const body = requestSchema.parse(await request.json());
    const brandName = body.siteName.trim() || body.connectedSiteUrl;

    if (body.mode === "authority-baseline") {
      const hash = createHash("sha256")
        .update(
          `${body.connectedSiteUrl}|${body.competitorDomains.join(",")}|${body.niche}`,
        )
        .digest("hex")
        .slice(0, 24);
      const kvKey = `studio:offpage:authority:${hash}`;
      const cached = await readStudioKvJson<Record<string, unknown>>(kvKey);
      if (cached) {
        return NextResponse.json(
          { ...cached, cached: true },
          { headers: STUDIO_SECURITY_HEADERS },
        );
      }

      const [authority, prospectingQueries] = await Promise.all([
        fetchOpenPageRankScores({
          ownDomain: body.connectedSiteUrl,
          competitorDomains: body.competitorDomains,
        }),
        Promise.resolve(
          buildSmartProspectingQueries({
            brandName,
            connectedSiteUrl: body.connectedSiteUrl,
            niche: body.niche,
          }),
        ),
      ]);

      const payload = {
        ok: true,
        cached: false,
        authority,
        prospectingQueries,
      };
      await writeStudioKvJson(kvKey, payload, 86_400);
      return NextResponse.json(payload, { headers: STUDIO_SECURITY_HEADERS });
    }

    if (body.mode === "verify-backlinks") {
      const csvUrls = body.gscCsvText
        ? parseGscBacklinksCsv(body.gscCsvText, body.maxUrls)
        : [];
      const combined = [...body.referringUrls, ...csvUrls];
      if (combined.length === 0) {
        return studioErrorResponse(
          "INVALID_INPUT",
          "Paste at least one referring URL or upload a Google Search Console Links CSV.",
          400,
          { retryable: false },
        );
      }

      const result = await verifyBacklinksBatch({
        referringUrls: combined,
        connectedSiteUrl: body.connectedSiteUrl,
        brandName,
        maxUrls: body.maxUrls,
      });

      return NextResponse.json(
        {
          ok: true,
          importedFromCsvCount: csvUrls.length,
          ...result,
        },
        { headers: STUDIO_SECURITY_HEADERS },
      );
    }

    // Mode 3: AI Digital PR, Guest Posting & Outreach Campaign Pack
    let targetAssetUrl = body.connectedSiteUrl;
    if (body.targetPageUrl && body.targetPageUrl.trim()) {
      const check = assertUrlMatchesConnectedSite(
        body.targetPageUrl,
        body.connectedSiteUrl,
      );
      if ("reason" in check) {
        return studioErrorResponse("FORBIDDEN", check.reason, 403, {
          retryable: false,
        });
      }
      targetAssetUrl = check.normalizedUrl;
    }

    let pack: OffPagePrOutreachPack | null = null;
    if (isStudioAiConfigured()) {
      try {
        const { data } = await generateStudioStructured({
          schema: prOutreachSchema,
          schemaName: "studio_offpage_pr_outreach_v2",
          maxOutputTokens: 2600,
          timeoutMs: 26_000,
          temperature: 0.35,
          systemPrompt:
            "You are a White-Hat Digital PR & Off-Page SEO Strategist. Produce linkable asset ideas, high-acceptance guest post pitches, and concise human outreach email templates (never spam or paid link schemes) tailored to the brand and target page. Return valid JSON only.",
          userPrompt: JSON.stringify({
            brandName,
            connectedSiteUrl: body.connectedSiteUrl,
            targetPageUrl: targetAssetUrl,
            niche: body.niche,
            competitorDomains: body.competitorDomains,
          }),
        });
        pack = data;
      } catch {
        // Fallback below
      }
    }

    if (!pack) {
      pack = {
        linkableAssets: [
          {
            title: `${body.niche} Interactive Cost & ROI Calculator`,
            assetFormat: "Free Interactive Micro-Tool",
            whyPublishersLink:
              "Bloggers and journalists prefer linking to interactive calculators rather than explaining raw formulas.",
            targetLinkerPersona: `${body.niche} editors, newsletters, and educators`,
          },
          {
            title: `2026 ${body.niche} Benchmark Checklist & Scorecard`,
            assetFormat: "Original Research + Visual Infographic",
            whyPublishersLink:
              "Structured checklists and embeddable visual diagrams earn organic editorial citations and AI references.",
            targetLinkerPersona: "Industry bloggers and B2B content managers",
          },
          {
            title: `Free ${body.niche} Templates & Verification Kit`,
            assetFormat: "Ungated Resource Hub",
            whyPublishersLink:
              "Resource roundups consistently link to practical, no-signup practitioner templates.",
            targetLinkerPersona: "Resource page curators and community leads",
          },
        ],
        guestPostPitches: [
          {
            workingTitle: `What Actually Works in ${body.niche} in 2026 (Field Benchmarks)`,
            hostAudienceFit: "Industry publications and practitioner blogs",
            uniqueAngle: "First-hand lessons and real metrics instead of generic tips.",
          },
          {
            workingTitle: `7 Costly ${body.niche} Mistakes We Audited This Year`,
            hostAudienceFit: "Founder and marketing operations blogs",
            uniqueAngle: "Before-and-after teardown format editors love publishing.",
          },
          {
            workingTitle: `Step-by-Step ${body.niche} Playbook for Lean Teams`,
            hostAudienceFit: "SaaS and small-business growth newsletters",
            uniqueAngle: "Actionable 30-minute workflow with a clear checklist.",
          },
        ],
        outreachTemplates: [
          {
            scenario: "Unlinked Brand Mention Reclamation",
            subjectLine: `Quick note on your ${brandName} mention`,
            bodyTemplate: `Hi {{FirstName}},\n\nThanks for referencing ${brandName} in your piece on {{ArticleTopic}}.\n\nIf it helps your readers explore the full resource, feel free to link the mention to ${targetAssetUrl}. Either way, appreciate the shoutout!\n\nBest,\n${brandName}`,
          },
          {
            scenario: "Value-First Guest Post Pitch",
            subjectLine: `Original ${body.niche} teardown idea for {{PublicationName}}`,
            bodyTemplate: `Hi {{FirstName}},\n\nI've been following {{PublicationName}}'s coverage on ${body.niche}. I'd love to contribute a practical, zero-fluff guide based on our real workflow at ${brandName} (${targetAssetUrl}).\n\nWould you be open to 2–3 tailored headline ideas?\n\nCheers,\n${brandName}`,
          },
        ],
      };
    }

    return NextResponse.json(
      { ok: true, targetPageUrl: targetAssetUrl, pack },
      { headers: STUDIO_SECURITY_HEADERS },
    );
  } catch (err) {
    return studioErrorResponse(
      "INVALID_INPUT",
      err instanceof Error ? err.message : "Off-Page SEO request failed.",
      400,
      { retryable: true },
    );
  }
}
