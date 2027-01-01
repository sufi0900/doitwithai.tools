import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse } from "next/server";
import type {
  StudioAnalyticsEngineBinding,
  StudioKvBinding,
} from "@/lib/studio/cloudflare-bindings.server";
import { runWithTelemetryScope } from "@/lib/studio/telemetry.server";
import { wrapResilientGatewayClient } from "@/lib/studio/writer-kv-resilience.server";
import {
  checkStudioRateLimit,
  executeStudioGroundedSearch,
  getStudioGeminiClient,
  isStudioAiConfigured,
} from "@/lib/studio/studio-llm-gateway.server";
import {
  querySiteInventoryRagLite,
  siteHasReadyKnowledgeVaultAssetsLite,
} from "@/lib/studio/do-rag-lite.server";
import {
  chargeArticleQuotaInDurableObject,
  checkArticleQuotaInDurableObject,
} from "@/lib/billing/studio-quota-do.server";
import { createAtomicResearchHandler } from "@/features/writer-workspace/research-atomic.server";
import { createGenerationHandler } from "@/features/writer-workspace/generation.server";
import { enhanceSectionLinkingPayload } from "@/features/writer-workspace/internal-linking-engine";

export const dynamic = "force-dynamic";

function timingSafeEqualStr(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getRuntimeEnv(): Record<string, unknown> {
  try {
    const { env } = getCloudflareContext();
    return (env && typeof env === "object" ? env : {}) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function resolveInternalSecret(env: Record<string, unknown>): string {
  const procSecret =
    typeof process !== "undefined" && process.env
      ? process.env.WRITER_DO_INTERNAL_SECRET
      : "";
  return String(env.WRITER_DO_INTERNAL_SECRET || procSecret || "").trim();
}

function compactGeneratePayload(
  rawBody: string,
  isRetrySection: boolean,
  ragInternalLinks?: Array<{ url: string; title: string; snippet?: string }>,
  sectionVault?: {
    promptBlock?: string;
    placementImages?: Array<{
      tag?: string;
      title: string;
      url: string;
      altText: string;
      caption?: string;
    }>;
  },
): string {
  try {
    const payload = JSON.parse(rawBody) as Record<string, unknown>;
    if (isRetrySection) payload.sectionRetry = true;

    if (Array.isArray(payload.sources)) {
      payload.sources = payload.sources.slice(0, 3).map((src: any) => ({
        ...src,
        text: typeof src?.text === "string" ? src.text.slice(0, 1400) : "",
      }));
    }
    if (typeof payload.researchSummary === "string" && payload.researchSummary.length > 2200) {
      payload.researchSummary = payload.researchSummary.slice(0, 2200);
    }
    if (Array.isArray(payload.declaredCompetitorDomains)) {
      payload.declaredCompetitorDomains = payload.declaredCompetitorDomains
        .filter((d): d is string => typeof d === "string" && d.trim().length > 0)
        .slice(0, 10);
    }
    if (payload.operation === "section") {
      if (ragInternalLinks?.length) {
        const existingLinks = Array.isArray(payload.verifiedLinks)
          ? (payload.verifiedLinks as Array<{
              url: string;
              title: string;
              kind: "internal" | "external";
              snippet?: string;
            }>)
          : [];
        const seen = new Set(
          existingLinks.map((l) => l.url.trim().replace(/\/+$/, "").toLowerCase()),
        );
        const merged = [...existingLinks];
        for (const rag of ragInternalLinks) {
          const cleanUrl = (rag.url || "").trim();
          if (!/^https?:\/\//i.test(cleanUrl)) continue;
          const norm = cleanUrl.replace(/\/+$/, "").toLowerCase();
          if (!norm || seen.has(norm)) continue;
          seen.add(norm);
          merged.push({
            url: cleanUrl.slice(0, 1480),
            title: (rag.title || "").slice(0, 280),
            kind: "internal",
            ...(rag.snippet ? { snippet: rag.snippet.slice(0, 220) } : {}),
          });
        }
        payload.verifiedLinks = merged;
      }
      enhanceSectionLinkingPayload(payload);
      if (typeof payload.sectionAssetDirective === "string" && payload.sectionAssetDirective.length > 640) {
        payload.sectionAssetDirective = payload.sectionAssetDirective.slice(0, 640);
      }
      if (typeof payload.siteEditorialDnaSummary === "string" && payload.siteEditorialDnaSummary.length > 2350) {
        payload.siteEditorialDnaSummary = payload.siteEditorialDnaSummary.slice(0, 2350);
      }
      if (typeof payload.factLedgerSummary === "string" && payload.factLedgerSummary.length > 2750) {
        payload.factLedgerSummary = payload.factLedgerSummary.slice(0, 2750);
      }
      if (typeof payload.briefContractSummary === "string" && payload.briefContractSummary.length > 2350) {
        payload.briefContractSummary = payload.briefContractSummary.slice(0, 2350);
      }
      if (typeof payload.introduction === "string" && payload.introduction.length > 2450) {
        payload.introduction = payload.introduction.slice(0, 2450);
      }
      if (sectionVault?.promptBlock) {
        payload.vaultContextBlock = sectionVault.promptBlock.slice(0, 4800);
      }
      const usedImgSet = new Set(
        Array.isArray(payload.usedImageUrls)
          ? (payload.usedImageUrls as unknown[])
              .filter((u): u is string => typeof u === "string")
              .map((u) => u.trim().replace(/\/+$/, "").toLowerCase())
          : [],
      );
      if (sectionVault?.placementImages?.length) {
        const existingImgs = Array.isArray(payload.vaultPlacementImages)
          ? (payload.vaultPlacementImages as Array<{ url?: string }>).filter(
              (e) => !e?.url || !usedImgSet.has(e.url.trim().replace(/\/+$/, "").toLowerCase()),
            )
          : [];
        const mergedImgs = [...existingImgs];
        for (const img of sectionVault.placementImages) {
          const norm = img.url.trim().replace(/\/+$/, "").toLowerCase();
          if (!usedImgSet.has(norm) && !mergedImgs.some((e) => e?.url === img.url)) {
            mergedImgs.push(img);
          }
        }
        payload.vaultPlacementImages = mergedImgs.slice(0, 6);
      } else if (Array.isArray(payload.vaultPlacementImages) && usedImgSet.size > 0) {
        payload.vaultPlacementImages = (payload.vaultPlacementImages as Array<{ url?: string }>).filter(
          (e) => !e?.url || !usedImgSet.has(e.url.trim().replace(/\/+$/, "").toLowerCase()),
        );
      }
      if (typeof payload.globalBrandRules === "string" && payload.globalBrandRules.length > 1750) {
        payload.globalBrandRules = payload.globalBrandRules.slice(0, 1750);
      }
      if (typeof payload.vaultContextBlock === "string" && payload.vaultContextBlock.length > 5000) {
        payload.vaultContextBlock = payload.vaultContextBlock.slice(0, 5000);
      }
      if (typeof payload.informationGainSummary === "string" && payload.informationGainSummary.length > 2100) {
        payload.informationGainSummary = payload.informationGainSummary.slice(0, 2100);
      }
      if (typeof payload.previousEnding === "string" && payload.previousEnding.length > 1150) {
        payload.previousEnding = payload.previousEnding.slice(0, 1150);
      }
      if (Array.isArray(payload.verifiedLinks) && payload.verifiedLinks.length > 20) {
        payload.verifiedLinks = payload.verifiedLinks.slice(0, 20);
      }
      if (Array.isArray(payload.priorSections)) {
        payload.priorSections = payload.priorSections.slice(0, 12).map((ps: any) => ({
          heading: typeof ps?.heading === "string" ? ps.heading.slice(0, 240) : "",
          openingSentence: typeof ps?.openingSentence === "string" ? ps.openingSentence.slice(0, 320) : "",
          summary: typeof ps?.summary === "string" ? ps.summary.slice(0, 450) : "",
          ...(Array.isArray(ps?.coveredConcepts)
            ? { coveredConcepts: ps.coveredConcepts.map((c: unknown) => String(c || "").slice(0, 160)).filter(Boolean).slice(0, 8) }
            : {}),
          ...(Array.isArray(ps?.linksInserted)
            ? { linksInserted: ps.linksInserted.map((u: unknown) => String(u || "").slice(0, 1500)).filter(Boolean).slice(0, 6) }
            : {}),
          ...(Array.isArray(ps?.anchorsUsed)
            ? { anchorsUsed: ps.anchorsUsed.map((a: unknown) => String(a || "").slice(0, 260)).filter(Boolean).slice(0, 6) }
            : {}),
          ...(Array.isArray(ps?.linkLeadIns)
            ? { linkLeadIns: ps.linkLeadIns.map((l: unknown) => String(l || "").slice(0, 140)).filter(Boolean).slice(0, 6) }
            : {}),
        }));
      }
    }
    if (payload.operation === "enrichment") {
      payload.sources = [];
      payload.verifiedLinks = [];
      payload.researchSummary = "";
      payload.briefContractSummary = "";
      payload.declaredCompetitorDomains = [];
      payload.priorSections = [];
      payload.vaultContextBlock = undefined;
      payload.globalBrandRules = undefined;
      payload.informationGainSummary = undefined;
      payload.vaultPlacementImages = undefined;
      if (typeof payload.siteEditorialDnaSummary === "string" && payload.siteEditorialDnaSummary.length > 2200) {
        payload.siteEditorialDnaSummary = payload.siteEditorialDnaSummary.slice(0, 2200);
      }
      if (typeof payload.factLedgerSummary === "string" && payload.factLedgerSummary.length > 2400) {
        payload.factLedgerSummary = payload.factLedgerSummary.slice(0, 2400);
      }
      if (typeof payload.selection === "string" && payload.selection.length > 3200) {
        payload.selection = payload.selection.slice(0, 3200);
      }
    }
    return JSON.stringify(payload);
  } catch {
    return rawBody;
  }
}

/**
 * Internal Worker-to-Worker execution endpoint called exclusively by the dedicated
 * lightweight `doitwithai-writer-do` Durable Object Worker over a Cloudflare Service Binding.
 */
export async function POST(request: Request) {
  const env = getRuntimeEnv();
  const expectedSecret = resolveInternalSecret(env);
  const suppliedSecret = (request.headers.get("x-writer-do-secret") || "").trim();

  if (!expectedSecret || !timingSafeEqualStr(suppliedSecret, expectedSecret)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const kind = (request.headers.get("x-writer-do-kind") || "").trim();
  const owner = (request.headers.get("x-studio-user-id") || "").trim();
  const siteId = (request.headers.get("x-studio-site-id") || "").trim();
  const projectId = (request.headers.get("x-writer-do-project-id") || "").trim();
  const isRetrySection = request.headers.get("x-writer-do-retry-section") === "1";

  const kv = (env.STUDIO_CACHE_KV as StudioKvBinding | undefined) ?? null;
  const telemetry = (env.STUDIO_TELEMETRY as StudioAnalyticsEngineBinding | undefined) ?? undefined;

  if (kind === "quota-check" || kind === "quota-charge") {
    const body = (await request.json().catch(() => ({}))) as {
      userId?: string;
      domain?: string | null;
    };
    const userId = body.userId || owner;
    const result =
      kind === "quota-charge"
        ? await chargeArticleQuotaInDurableObject({
            env,
            userId,
            domain: body.domain ?? null,
          })
        : await checkArticleQuotaInDurableObject({
            env,
            userId,
            domain: body.domain ?? null,
          });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const rawBody = await request.text();
  const path =
    kind === "research-atomic"
      ? "/api/writer-workspace/research-atomic"
      : "/api/writer-workspace/generate";

  let finalBody = rawBody;
  if (kind === "generate" && siteId && owner) {
    let ragLinks: Array<{ url: string; title: string; snippet?: string }> | undefined;
    let sectionVault:
      | {
          promptBlock?: string;
          placementImages?: Array<{
            tag?: string;
            title: string;
            url: string;
            altText: string;
            caption?: string;
          }>;
        }
      | undefined;
    try {
      const peek = JSON.parse(rawBody) as {
        operation?: string;
        keyword?: string;
        section?: { heading?: string; subheadings?: string[] };
        excludedVaultAssetIds?: string[];
      };
      if (peek.operation === "section" && peek.section?.heading) {
        const sectionQuery = [
          peek.section.heading,
          ...(peek.section.subheadings || []).slice(0, 3),
          peek.keyword || "",
        ]
          .filter(Boolean)
          .join(" ");
        const [hits, hasVault] = await Promise.all([
          querySiteInventoryRagLite({
            userId: owner,
            siteId,
            queryText: sectionQuery,
            limit: 16,
            timeoutMs: 2_000,
            env,
          }),
          siteHasReadyKnowledgeVaultAssetsLite({
            userId: owner,
            siteId,
            timeoutMs: 1_500,
            env,
          }),
        ]);
        if (hits.length > 0) ragLinks = hits;
        if (hasVault) {
          const vaultMod = await import("@/lib/studio/knowledge-vault.server");
          const vaultChunks = await vaultMod.retrieveVaultForServiceRole({
            userId: owner,
            siteId,
            queryText: sectionQuery,
            matchCount: 3,
            minSimilarity: 0.42,
            useVector: true,
            excludeAssetIds: peek.excludedVaultAssetIds,
            timeoutMs: 3_000,
          });
          if (vaultChunks.length > 0) {
            const packed = vaultMod.formatSelectiveVaultPromptBlock({
              chunks: vaultChunks,
              maxTokens: 650,
              mode: "section",
            });
            sectionVault = {
              promptBlock: packed.promptBlock || undefined,
              placementImages: packed.placementImages,
            };
          }
        }
      }
    } catch {
      // Non-fatal fallback
    }
    finalBody = compactGeneratePayload(rawBody, isRetrySection, ragLinks, sectionVault);
  } else if (kind === "generate") {
    finalBody = compactGeneratePayload(rawBody, isRetrySection);
  }

  const forwardedHeaders = new Headers();
  forwardedHeaders.set("Content-Type", "application/json");
  forwardedHeaders.set("x-real-ip", `writer-job:${owner || "anonymous"}`);
  if (owner) forwardedHeaders.set("x-studio-user-id", owner);
  if (siteId) forwardedHeaders.set("x-studio-site-id", siteId);
  const allowSerp = request.headers.get("x-studio-allow-live-serp");
  if (allowSerp) forwardedHeaders.set("x-studio-allow-live-serp", allowSerp);

  const innerReq = new Request(`https://writer.internal${path}`, {
    method: "POST",
    headers: forwardedHeaders,
    body: finalBody,
  });

  return runWithTelemetryScope(
    {
      userId: owner,
      scope: "studio",
      category: "articles",
      siteId,
      resourceId: projectId,
      routeGroup: "writer-api",
      pathname: path,
      telemetry,
    },
    async () => {
      if (kind === "research-atomic") {
        const atomicHandler = createAtomicResearchHandler({
          generate: wrapResilientGatewayClient(getStudioGeminiClient, kv, 28_000, 22_000),
          configured: isStudioAiConfigured,
          limit: checkStudioRateLimit,
          kv,
          groundedSearch: executeStudioGroundedSearch,
        });
        return atomicHandler(innerReq);
      }
      const genHandler = createGenerationHandler({
        generate: wrapResilientGatewayClient(getStudioGeminiClient, kv, 58_000, 44_000),
        configured: isStudioAiConfigured,
        limit: checkStudioRateLimit,
        search: executeStudioGroundedSearch,
      });
      return genHandler(innerReq);
    },
  );
}
