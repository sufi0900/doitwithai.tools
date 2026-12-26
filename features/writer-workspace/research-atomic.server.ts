import { z } from "zod";
import * as cheerio from "cheerio";
import { fetchPublic } from "@/features/backlink-verifier/fetch.server";
import {
  getGeminiClient,
  getGeminiModel,
  geminiTextFormat,
  isAiConfigured,
} from "@/lib/ai-tools/gemini";
import { checkAiToolRateLimit } from "@/lib/ai-tools/rate-limit";
import { BodyError, readBoundedJson } from "@/lib/ai-tools/request-body";
import type { StudioKvBinding } from "@/lib/studio/cloudflare-bindings.server";
import {
  isUnresolvedGroundingRedirect,
  type StudioGroundedSearchResult,
} from "@/lib/studio/studio-llm-gateway.server";
import {
  getCachedDomainResearch,
  getCachedTopicSearch,
  setCachedDomainResearch,
  setCachedTopicSearch,
  withHardTimeout,
} from "@/lib/studio/writer-kv-resilience.server";
import {
  extractSiteEditorialDnaFromPages,
  inferPrimaryCtaFromLinks,
  selectBestConversionLandingPageForTopic,
  type CrawledSitePageSample,
} from "./competitor-tools/brand-voice-dna";
import {
  inferSearchCountryCode,
  stripTrackingParams,
} from "@/lib/studio/url-hygiene";
import { buildArticleFactLedger } from "./fact-ledger";
import {
  buildSiteArchitectureMap,
  classifyInternalPageType,
  cleanNaturalTitle,
  discoverBalancedSitemapLinks,
  formatSiteArchitectureForPrompt,
  selectTopicRelevantSitemapLinks,
} from "./internal-linking-engine";
import {
  backfillSiteInventoryForService,
  getSiteInventoryStatsForService,
  querySiteInventoryRagForService,
} from "@/lib/studio/site-inventory.server";
import {
  formatSelectiveVaultPromptBlock,
  loadAlwaysOnBrandRulesForServiceRole,
  retrieveVaultForServiceRole,
} from "@/lib/studio/knowledge-vault.server";
import { buildInformationGainMatrix } from "@/lib/studio/knowledge-vault.types";
import { parseBrief, parseBriefDirectives } from "./model";
import {
  classifyBriefAndBuildContract,
  DOITWITHAI_CAPABILITY_CATALOG,
} from "./niche-policies";
import {
  domainsMatch,
  inferWorkspaceExternalPolicy,
  partitionResearchSources,
  toResearchExternalLinks,
} from "./external-linking-engine";
import { evaluateDeclaredCompetitors } from "./external-evidence.server";
import { writerRefreshSourceSchema } from "./refresh-source";
import {
  analyzeCompetitorUrls,
  buildQueryFanOutQuestions,
  discoverPublicAuthorityLinks,
  discoverSiteInternalLinks,
  matchVerifiedAuthorityReferences,
} from "./research.server";
import type {
  BrandVoiceProfile,
  ResearchCompetitorBenchmarks,
  ResearchCompetitorSource,
  ResearchLinkItem,
  ResearchPacket,
  SemanticTermTarget,
  SiteEditorialDna,
} from "./types";

const atomicResearchSchema = z.object({
  requestId: z.string().min(6).max(100),
  stage: z
    .enum(["brief_policy", "internal_links", "web_research", "keyword_intent"])
    .default("brief_policy"),
  existingPacket: z.record(z.string(), z.unknown()).optional(),
  brief: z.string().min(3).max(32000),
  keyword: z.string().max(240).default(""),
  websiteUrl: z.string().max(500).default(""),
  workspaceSiteLocked: z.boolean().default(false),
  forceRefreshSiteDna: z.boolean().default(false),
  conversionGoalOverride: z.string().max(240).optional(),
  declaredCompetitorDomains: z.array(z.string().max(250)).max(15).default([]),
  audience: z.string().max(700).default(""),
  tone: z.string().max(200).default("auto"),
  language: z.string().max(60).default("English"),
  targetWords: z.number().min(500).max(6000).default(1600),
  lengthMode: z.enum(["auto", "custom"]).default("auto"),
  toneMode: z.enum(["auto", "custom"]).default("auto"),
  includeWebResearch: z.boolean().default(true),
  refreshSource: writerRefreshSourceSchema.optional(),
  siteId: z.string().max(120).optional(),
  excludedVaultAssetIds: z.array(z.string().max(120)).max(50).optional(),
});

const aiKeywordSchema = z.object({
  analyzedIntent: z.string().min(10).max(600),
  searchIntent: z.enum([
    "informational",
    "commercial",
    "transactional",
    "navigational",
    "mixed",
  ]),
  primaryTopic: z.string().min(2).max(180),
  primaryKeyword: z.string().min(2).max(140),
  secondaryKeywords: z.array(z.string().min(2).max(120)).min(2).max(8),
  lsiEntities: z.array(z.string().min(2).max(120)).min(2).max(10),
  questionsToAnswer: z.array(z.string().min(5).max(200)).min(2).max(6),
  competitorAngles: z.array(z.string().min(5).max(240)).min(2).max(6),
  eeatSignals: z.array(z.string().min(5).max(220)).min(2).max(5),
});

export type AtomicResearchTimeouts = {
  internalLinksMs?: number;
  webResearchMs?: number;
  searchMs?: number;
  competitorInnerMs?: number;
  keywordIntentMs?: number;
};

export type AtomicResearchDeps = {
  generate?: typeof getGeminiClient;
  configured?: (model: string) => boolean;
  limit?: typeof checkAiToolRateLimit;
  fetchPage?: typeof fetchPublic;
  kv?: StudioKvBinding | null;
  timeouts?: AtomicResearchTimeouts;
  /** Optional explicit override for paid live SERP search (otherwise read from server-stamped DO header x-studio-allow-live-serp) */
  allowLiveSerp?: boolean;
  groundedSearch?: (params: {
    query: string;
    brief: string;
    language?: string;
    country?: string;
    timeoutMs?: number;
    signal?: AbortSignal;
  }) => Promise<StudioGroundedSearchResult>;
};

async function runBoundedStep<T>(opts: {
  outerSignal?: AbortSignal;
  timeoutMs: number;
  label: string;
  run: (signal: AbortSignal) => Promise<T>;
}): Promise<T> {
  if (opts.outerSignal?.aborted) {
    throw opts.outerSignal.reason instanceof Error
      ? opts.outerSignal.reason
      : new DOMException("Aborted", "AbortError");
  }
  const local = new AbortController();
  const onOuterAbort = () => local.abort(opts.outerSignal?.reason);
  opts.outerSignal?.addEventListener("abort", onOuterAbort, { once: true });
  try {
    return await withHardTimeout(
      opts.run(local.signal),
      opts.timeoutMs,
      opts.label,
    );
  } catch (err) {
    local.abort(err);
    throw err;
  } finally {
    opts.outerSignal?.removeEventListener("abort", onOuterAbort);
  }
}

function defaultBenchmarks(targetWords: number): ResearchCompetitorBenchmarks {
  return {
    targetWordsMin: Math.max(900, Math.round(targetWords * 0.85)),
    targetWordsMax: Math.min(3600, Math.round(targetWords * 1.15)),
    targetH2Min: Math.max(4, Math.round(targetWords / 350)),
    targetH2Max: Math.max(6, Math.round(targetWords / 220)),
    targetParagraphsMin: Math.max(12, Math.round(targetWords / 110)),
    targetParagraphsMax: Math.max(24, Math.round(targetWords / 65)),
    targetImagesMin: 2,
    targetImagesMax: 6,
    analyzedPages: [],
  };
}

function buildWeightedTerms(
  primary: string,
  secondary: string[],
  entities: string[],
): SemanticTermTarget[] {
  const out: SemanticTermTarget[] = [];
  const seen = new Set<string>();
  const add = (
    term: string,
    minCount: number,
    maxCount: number,
    category: SemanticTermTarget["category"],
  ) => {
    const clean = term.trim();
    if (!clean || seen.has(clean.toLowerCase())) return;
    seen.add(clean.toLowerCase());
    out.push({ term: clean, minCount, maxCount, category });
  };
  add(primary, 1, 3, "primary");
  for (const s of secondary.slice(0, 6)) add(s, 1, 3, "secondary");
  for (const e of entities.slice(0, 10)) add(e, 1, 2, "entity");
  return out;
}

function sanitizeInternalLinksList(items: ResearchLinkItem[]): ResearchLinkItem[] {
  const seen = new Set<string>();
  const out: ResearchLinkItem[] = [];
  for (const item of items) {
    const url = (item.url || "").trim();
    if (!url) continue;
    const norm = url.replace(/\/+$/, "").toLowerCase();
    if (seen.has(norm)) continue;
    const pageType = classifyInternalPageType(url, item.title || "", item.snippet || "");
    if (pageType === "utility") continue;
    seen.add(norm);
    const cleaned = cleanNaturalTitle(url, item.title || item.anchorText || url, pageType);
    out.push({
      ...item,
      title: cleaned,
      anchorText: cleanNaturalTitle(url, item.anchorText || cleaned, pageType),
    });
  }
  return out;
}

/**
 * Crawls homepage, 1 key service/about page, and up to 6 representative published blog posts
 * from the discovered sitemap to build a cached SiteEditorialDna profile (0 LLM tokens).
 */
async function crawlSiteEditorialDna(params: {
  origin: string;
  links: ResearchLinkItem[];
  userOverrideGoal?: string;
  signal?: AbortSignal;
  fetcher: typeof fetchPublic;
}): Promise<SiteEditorialDna | undefined> {
  const { origin, links, userOverrideGoal, signal, fetcher } = params;
  if (!origin) return undefined;

  const sampleTargets: Array<{ url: string; role: CrawledSitePageSample["pageRole"] }> = [
    { url: origin, role: "homepage" },
  ];
  const seen = new Set<string>([origin.replace(/\/+$/, "").toLowerCase()]);

  const servicePage = links.find((l) => {
    const t = classifyInternalPageType(l.url, l.title, l.snippet || "");
    return (t === "service_product" || /\/(about|services?|solutions?|consult)/i.test(l.url)) && !seen.has(l.url.replace(/\/+$/, "").toLowerCase());
  });
  if (servicePage) {
    seen.add(servicePage.url.replace(/\/+$/, "").toLowerCase());
    sampleTargets.push({ url: servicePage.url, role: "service_about" });
  }

  const blogPages = links.filter((l) => {
    const t = classifyInternalPageType(l.url, l.title, l.snippet || "");
    return (t === "blog_guide" || t === "pillar_hub") && !seen.has(l.url.replace(/\/+$/, "").toLowerCase());
  });
  for (const blog of blogPages.slice(0, 6)) {
    seen.add(blog.url.replace(/\/+$/, "").toLowerCase());
    sampleTargets.push({ url: blog.url, role: "blog" });
  }

  const sampled: CrawledSitePageSample[] = [];
  await Promise.all(
    sampleTargets.slice(0, 8).map(async (target) => {
      if (signal?.aborted) return;
      try {
        const res = await fetcher(target.url, { signal, html: true, timeout: 3500 });
        if (res.status < 200 || res.status >= 400 || !res.html) return;
        const $ = cheerio.load(res.html);
        const title = $("title").first().text().replace(/\s+/g, " ").trim();
        const pageLinks: Array<{ text: string; href: string }> = [];
        $("a[href]").each((_, el) => {
          const text = $(el).text().replace(/\s+/g, " ").trim();
          const rawHref = $(el).attr("href")?.trim();
          if (!text || !rawHref) return;
          try {
            const abs = new URL(rawHref, target.url).href;
            pageLinks.push({ text: text.slice(0, 100), href: abs });
          } catch {
            // ignore invalid href
          }
        });
        $("script,style,noscript,nav,footer,header").remove();
        const headings = $("h1,h2,h3")
          .map((_, el) => $(el).text().replace(/\s+/g, " ").trim())
          .get()
          .filter((h) => h.length >= 4 && h.length <= 140)
          .slice(0, 12);
        const paragraphs = $("p")
          .map((_, el) => $(el).text().replace(/\s+/g, " ").trim())
          .get()
          .filter((p) => p.length >= 40 && p.length <= 600)
          .slice(0, 10);
        sampled.push({
          url: res.url || target.url,
          pageRole: target.role,
          title,
          headings,
          paragraphs,
          closingParagraphs: paragraphs.slice(-2),
          links: pageLinks.slice(0, 40),
        });
      } catch {
        // Non-fatal: skip unreachable pages
      }
    }),
  );

  if (!sampled.length) return undefined;
  return extractSiteEditorialDnaFromPages({
    sourceDomain: origin,
    pages: sampled,
    sitemapLinks: links,
    userOverrideGoal,
  });
}

/**
 * Writer Engine V4 — Atomic Micro-Step Research Handler
 */
export function createAtomicResearchHandler(deps: AtomicResearchDeps = {}) {
  return async (req: Request) => {
    let release: (() => Promise<void>) | undefined;
    try {
      const rawResearch = (await readBoundedJson(req, 350_000)) as Record<string, unknown>;
      if (rawResearch && typeof rawResearch === "object") {
        if (typeof rawResearch.brief === "string") rawResearch.brief = rawResearch.brief.slice(0, 31_800);
        if (typeof rawResearch.keyword === "string") rawResearch.keyword = rawResearch.keyword.slice(0, 240);
        if (typeof rawResearch.audience === "string") rawResearch.audience = rawResearch.audience.slice(0, 700);
        if (typeof rawResearch.tone === "string") rawResearch.tone = rawResearch.tone.slice(0, 200);
        if (typeof rawResearch.targetWords === "number" && Number.isFinite(rawResearch.targetWords)) {
          rawResearch.targetWords = Math.max(500, Math.min(6000, Math.round(rawResearch.targetWords)));
        }
      }
      const data = atomicResearchSchema.parse(rawResearch);
      const limit = await (deps.limit || checkAiToolRateLimit)(
        req,
        "writer-workspace",
        { dailyLimit: 120, burstLimit: 24, refundFailures: true },
      );
      if (!limit.allowed) {
        return Response.json(
          { error: "Research rate limit reached; retry in a moment." },
          { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
        );
      }
      release = limit.release;

      const parsed = parseBrief(data.brief);
      const directives = parseBriefDirectives(data.brief);
      const targetSite = (
        data.workspaceSiteLocked ? data.websiteUrl : directives.websiteUrl || data.websiteUrl
      ).trim();
      const topic = parsed.topic || data.keyword || data.refreshSource?.title || "Article Topic";
      const focusKw = (data.keyword || parsed.keyword || topic).trim().slice(0, 120);
      const prev = (data.existingPacket || {}) as Partial<ResearchPacket>;
      const allowLiveSerp =
        deps.allowLiveSerp !== undefined
          ? deps.allowLiveSerp
          : req.headers.get("x-studio-allow-live-serp") !== "0";
      const serpPlanGated = !allowLiveSerp;
      const fanOutQuestions = buildQueryFanOutQuestions(focusKw, parsed.outline);
      const fetcher = deps.fetchPage || fetchPublic;

      const initialContract = classifyBriefAndBuildContract({
        topic,
        keyword: focusKw,
        brief: data.brief,
        audience: data.audience,
        lengthMode: data.lengthMode,
        customTargetWords: data.lengthMode === "custom" ? data.targetWords : undefined,
        toneMode: data.toneMode,
        customTone: data.toneMode === "custom" ? data.tone : undefined,
      });
      const effectiveTargetWords =
        data.lengthMode === "custom" ? data.targetWords : initialContract.recommendedTargetWords;

      const makeBasePacket = (overrides: Partial<ResearchPacket> = {}): ResearchPacket => {
        const secondaryKeywords = overrides.secondaryKeywords?.length
          ? overrides.secondaryKeywords
          : prev.secondaryKeywords?.length
            ? prev.secondaryKeywords
            : [
                `${focusKw} workflow`,
                `${focusKw} strategy`,
                `${focusKw} checklist`,
                `${focusKw} examples`,
              ];
        const lsiEntities = overrides.lsiEntities?.length
          ? overrides.lsiEntities
          : prev.lsiEntities?.length
            ? prev.lsiEntities
            : [focusKw, topic, `${focusKw} metrics`, `${focusKw} architecture`].slice(0, 6);
        const externalLinks = overrides.externalLinks ?? prev.externalLinks ?? [];
        const primaryKeyword = overrides.primaryKeyword || prev.primaryKeyword || focusKw;
        return {
          analyzedIntent:
            overrides.analyzedIntent ||
            prev.analyzedIntent ||
            `Target topic "${topic}" focused on "${focusKw}" in ${data.language}.`,
          searchIntent: overrides.searchIntent || prev.searchIntent || "informational",
          primaryTopic: overrides.primaryTopic || prev.primaryTopic || topic,
          primaryKeyword,
          secondaryKeywords,
          lsiEntities,
          questionsToAnswer: overrides.questionsToAnswer?.length
            ? overrides.questionsToAnswer
            : prev.questionsToAnswer?.length
              ? prev.questionsToAnswer
              : fanOutQuestions,
          observedQuestions: overrides.observedQuestions ?? prev.observedQuestions ?? [],
          refreshSourceUrl: data.refreshSource?.url,
          competitorAngles: overrides.competitorAngles?.length
            ? overrides.competitorAngles
            : prev.competitorAngles?.length
              ? prev.competitorAngles
              : [
                  `Compare real ${focusKw} workflows with explicit decision criteria`,
                  `Highlight failure modes, trade-offs, and practical edge cases`,
                ],
          eeatSignals: overrides.eeatSignals?.length
            ? overrides.eeatSignals
            : prev.eeatSignals?.length
              ? prev.eeatSignals
              : [
                  "Support technical claims with grounded documentation or verifiable benchmarks",
                  "State explicit scope, constraints, and decision thresholds",
                ],
          conclusionDirective: directives.conclusionStyle || undefined,
          visualDirectives: directives.visualHints,
          internalLinks: overrides.internalLinks ?? prev.internalLinks ?? [],
          externalLinks: externalLinks.slice(0, 8),
          researchedWebSources: (overrides.researchedWebSources ?? prev.researchedWebSources ?? []).slice(0, 8),
          authoritySources: (overrides.authoritySources ?? prev.authoritySources ?? externalLinks).slice(0, 8),
          competitorResearch: (overrides.competitorResearch ?? prev.competitorResearch ?? []).slice(0, 8),
          webResearchSources: (overrides.webResearchSources ?? overrides.researchedWebSources ?? prev.webResearchSources ?? prev.researchedWebSources ?? []).slice(0, 8),
          researchProvider: overrides.researchProvider ?? prev.researchProvider,
          researchFailureReason: overrides.researchFailureReason ?? prev.researchFailureReason,
          serpPlanGated: overrides.serpPlanGated ?? prev.serpPlanGated ?? serpPlanGated,
          factLedger: overrides.factLedger ?? prev.factLedger,
          siteEditorialDna: overrides.siteEditorialDna ?? prev.siteEditorialDna,
          quickAnswerTargetWords: 50,
          fetchedAt: new Date().toISOString(),
          siteScanned: overrides.siteScanned ?? prev.siteScanned,
          researchMode: overrides.researchMode ?? prev.researchMode ?? "brief-only",
          searchQueriesUsed: overrides.searchQueriesUsed ?? prev.searchQueriesUsed ?? [],
          groundedSummary: overrides.groundedSummary ?? prev.groundedSummary,
          competitorBenchmarks:
            overrides.competitorBenchmarks ??
            prev.competitorBenchmarks ??
            defaultBenchmarks(effectiveTargetWords),
          semanticTerms: buildWeightedTerms(primaryKeyword, secondaryKeywords, lsiEntities),
          evidencePassages: externalLinks
            .filter((l) => l.snippet)
            .slice(0, 10)
            .map((l) => ({
              claimOrFact: l.snippet!.slice(0, 450),
              sourceTitle: l.title,
              sourceUrl: l.url,
            })),
          brandVoice: overrides.brandVoice ?? prev.brandVoice,
          briefContract: overrides.briefContract ?? prev.briefContract ?? initialContract,
          capabilityLinks: DOITWITHAI_CAPABILITY_CATALOG,
          informationGainMatrix: overrides.informationGainMatrix ?? prev.informationGainMatrix,
          globalBrandRulesBlock: overrides.globalBrandRulesBlock ?? prev.globalBrandRulesBlock,
          vaultOutlineBlock: overrides.vaultOutlineBlock ?? prev.vaultOutlineBlock,
          vaultEvidenceChunks: overrides.vaultEvidenceChunks ?? prev.vaultEvidenceChunks,
          vaultPlacementImages: overrides.vaultPlacementImages ?? prev.vaultPlacementImages,
          warnings: overrides.warnings ?? prev.warnings ?? [],
        };
      };

      if (data.stage === "brief_policy") {
        const userIdHeader = req.headers.get("x-studio-user-id")?.trim() || "";
        const resolvedSiteId = (data.siteId || req.headers.get("x-studio-site-id") || "").trim();
        let globalBrandRulesBlock: string | undefined;
        let vaultOutlineBlock: string | undefined;
        let vaultEvidenceChunks: ResearchPacket["vaultEvidenceChunks"];
        let vaultPlacementImages: ResearchPacket["vaultPlacementImages"];

        if (userIdHeader && resolvedSiteId) {
          const [alwaysOn, vaultChunks] = await Promise.all([
            loadAlwaysOnBrandRulesForServiceRole({
              userId: userIdHeader,
              siteId: resolvedSiteId,
              timeoutMs: 3_000,
            }),
            retrieveVaultForServiceRole({
              userId: userIdHeader,
              siteId: resolvedSiteId,
              queryText: `${focusKw} ${topic}`.slice(0, 400),
              matchCount: 6,
              minSimilarity: 0.42,
              useVector: true,
              excludeAssetIds: data.excludedVaultAssetIds,
              timeoutMs: 4_000,
            }),
          ]);
          if (alwaysOn.block) globalBrandRulesBlock = alwaysOn.block;
          if (vaultChunks.length > 0) {
            const formatted = formatSelectiveVaultPromptBlock({
              chunks: vaultChunks,
              maxTokens: 1100,
              mode: "outline",
            });
            if (formatted.promptBlock) vaultOutlineBlock = formatted.promptBlock;
            vaultEvidenceChunks = vaultChunks.slice(0, 6);
            if (formatted.placementImages.length > 0) {
              vaultPlacementImages = formatted.placementImages;
            }
          }
        }

        const initialMatrix = buildInformationGainMatrix({
          keyword: focusKw,
          fanOutQuestions,
        });

        return Response.json(
          {
            ok: true,
            stage: data.stage,
            provider: "deterministic",
            cacheHit: false,
            packet: makeBasePacket({
              briefContract: initialContract,
              informationGainMatrix: initialMatrix,
              globalBrandRulesBlock,
              vaultOutlineBlock,
              vaultEvidenceChunks,
              vaultPlacementImages,
            }),
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      }

      if (data.stage === "internal_links") {
        const internalLinksMs = deps.timeouts?.internalLinksMs ?? 15_000;
        let links: ResearchLinkItem[] = prev.internalLinks || [];
        let origin = prev.siteScanned;
        let warnings = [...(prev.warnings || [])];
        let siteEditorialDna: SiteEditorialDna | undefined = prev.siteEditorialDna;
        let cacheHit = false;
        let ragHit = false;
        let fellBack = false;
        const userIdHeader = req.headers.get("x-studio-user-id")?.trim() || "";
        const siteIdHeader = req.headers.get("x-studio-site-id")?.trim() || "";

        const mergeUniqueLinks = (
          primary: ResearchLinkItem[],
          secondary: ResearchLinkItem[],
          cap = 48,
        ): ResearchLinkItem[] => {
          const seen = new Set<string>();
          const out: ResearchLinkItem[] = [];
          for (const item of [...primary, ...secondary]) {
            const key = item.url.trim().replace(/\/+$/, "").toLowerCase();
            if (!key || seen.has(key)) continue;
            seen.add(key);
            out.push(item);
            if (out.length >= cap) break;
          }
          return out;
        };

        const inferArchetypeFromInventory = (
          inventory: ReadonlyArray<{ url: string; title?: string; pageType?: string }>,
        ): SiteEditorialDna["businessArchetype"] => {
          const paths = inventory.map((i) => `${i.url} ${i.title || ""}`.toLowerCase());
          const hasPricingOrApp = paths.some((p) => /\/(pricing|tools|app|studio|features|platform|demo|signup)\b/.test(p));
          const hasShop = paths.some((p) => /\/(shop|products?|store|cart|checkout|collections)\b/.test(p));
          const hasConsult = paths.some((p) => /\/(services?|book|consult|appointment|contact-us|agency|solutions)\b/.test(p));
          const hasLocal = paths.some((p) => /\/(locations?|service-areas?|near-me|cities)\b/.test(p));
          if (hasShop) return "ecommerce";
          if (hasPricingOrApp) return "saas-product";
          if (hasLocal) return "local-business";
          if (hasConsult) return "consultancy-service";
          return "publisher-media";
        };

        const enrichDnaWithArchitectureAndMoneyPage = (
          baseDna: SiteEditorialDna | undefined,
          inventory: ReadonlyArray<{ url: string; title?: string; pageType?: string }>,
          extraMoneyPages: Array<{ url: string; title: string }> = [],
          fallbackOrigin?: string,
        ): SiteEditorialDna | undefined => {
          const arch = buildSiteArchitectureMap(inventory);
          const archSummary = formatSiteArchitectureForPrompt(arch);
          let resolvedBase = baseDna;
          if (!resolvedBase && fallbackOrigin && inventory.length > 0) {
            const archetype = inferArchetypeFromInventory(inventory);
            const inferredCta = inferPrimaryCtaFromLinks([...inventory], archetype);
            const domain = (() => {
              try {
                return new URL(fallbackOrigin).hostname.replace(/^www\./, "");
              } catch {
                return fallbackOrigin;
              }
            })();
            resolvedBase = {
              sourceDomain: domain,
              businessArchetype: archetype,
              primaryConversionGoal:
                data.conversionGoalOverride ||
                (archetype === "saas-product"
                  ? "Guide readers toward trying the platform's interactive tools or workspace"
                  : archetype === "ecommerce"
                    ? "Help shoppers choose the right product and explore the catalog"
                    : archetype === "consultancy-service"
                      ? "Invite readers to book a consultation or explore core services"
                      : "Deepen reader engagement across core guides and resources"),
              ...(inferredCta
                ? {
                    primaryCtaUrl: inferredCta.url,
                    primaryCtaLabel: inferredCta.label,
                    observedCtaPatterns: [
                      {
                        label: inferredCta.label,
                        targetUrl: inferredCta.url,
                        intent: inferredCta.intent,
                      },
                    ],
                  }
                : { observedCtaPatterns: [] }),
              editorialStyleReference: {
                tone: "Clear, authoritative, and practical",
                pointOfView: "Second-person practitioner guidance",
                headingCadence: "Task-specific H2/H3 structure",
                introHabit: "Direct answer followed by actionable roadmap",
                closingHabit: "Concise synthesis ending with a natural next-step CTA",
                avgWordsPerSentence: 17,
              },
              hasDownloadableAssets: false,
              sampledPages: [fallbackOrigin],
              sampledBlogCount: 0,
              extractedAt: new Date().toISOString(),
            };
          }
          if (!resolvedBase) return undefined;
          const bestMoneyPage = selectBestConversionLandingPageForTopic({
            dna: resolvedBase,
            topic,
            keyword: focusKw,
            moneyPages: [...arch.moneyPages, ...extraMoneyPages],
          });
          const nextDna: SiteEditorialDna = {
            ...resolvedBase,
            ...(archSummary ? { siteArchitectureSummary: archSummary } : {}),
            ...(bestMoneyPage
              ? {
                  primaryCtaUrl: bestMoneyPage.url,
                  primaryCtaLabel: bestMoneyPage.label,
                }
              : {}),
          };
          return data.conversionGoalOverride
            ? {
                ...nextDna,
                userOverrideGoal: data.conversionGoalOverride,
                primaryConversionGoal: data.conversionGoalOverride,
              }
            : nextDna;
        };

        if (targetSite) {
          try {
            await runBoundedStep({
              outerSignal: req.signal,
              timeoutMs: internalLinksMs,
              label: "internal_links",
              run: async (stepSignal) => {
                const cached = data.forceRefreshSiteDna
                  ? null
                  : await getCachedDomainResearch<
                      ResearchLinkItem,
                      BrandVoiceProfile,
                      SiteEditorialDna
                    >(targetSite, deps.kv);
                if (cached && ((cached.fullInventory && cached.fullInventory.length > 0) || cached.links.length > 0) && cached.siteEditorialDna) {
                  cacheHit = true;
                  // Freshly score the FULL cached domain inventory against THIS article's exact topic & keyword
                  // (0 extra HTTP requests, 0 LLM tokens — eliminates cross-article frozen-link bias!)
                  const inventorySource =
                    cached.fullInventory && cached.fullInventory.length > 0
                      ? cached.fullInventory
                      : cached.links;
                  const localScored = selectTopicRelevantSitemapLinks(inventorySource, {
                    topic,
                    keyword: focusKw,
                    maxResults: 48,
                  });
                  origin = cached.origin;

                  let ragLinks: ResearchLinkItem[] = [];
                  let dbMoneyPages: Array<{ url: string; title: string }> = [];
                  if (userIdHeader && siteIdHeader) {
                    const stats = await getSiteInventoryStatsForService({
                      userId: userIdHeader,
                      siteId: siteIdHeader,
                    });
                    dbMoneyPages = stats.moneyPages;
                    if (stats.eligibleCount > 0) {
                      ragLinks = await querySiteInventoryRagForService({
                        userId: userIdHeader,
                        siteId: siteIdHeader,
                        queryText: `${topic} ${focusKw}`,
                        limit: 48,
                      });
                      if (ragLinks.length > 0) ragHit = true;
                    } else if (origin && inventorySource.length > 0) {
                      // Auto-backfill existing connected site into Postgres GIN RAG index (0 extra HTTP!)
                      await backfillSiteInventoryForService({
                        userId: userIdHeader,
                        siteId: siteIdHeader,
                        siteOrigin: origin,
                        urls: inventorySource,
                      }).catch(() => {});
                    }
                  }

                  links = mergeUniqueLinks(ragLinks, localScored, 48);
                  let dna = cached.siteEditorialDna;
                  // Lightweight one-time lazy backfill for already-connected sites missing primaryCtaUrl
                  if (!dna.primaryCtaUrl) {
                    const inferredCta = inferPrimaryCtaFromLinks(inventorySource, dna.businessArchetype);
                    if (inferredCta) {
                      dna = {
                        ...dna,
                        primaryCtaUrl: inferredCta.url,
                        primaryCtaLabel: inferredCta.label,
                        observedCtaPatterns: [
                          {
                            label: inferredCta.label,
                            targetUrl: inferredCta.url,
                            intent: inferredCta.intent,
                          },
                          ...(dna.observedCtaPatterns || []),
                        ].slice(0, 6),
                      };
                      await setCachedDomainResearch(
                        targetSite,
                        { ...cached, siteEditorialDna: dna },
                        deps.kv,
                      ).catch(() => {});
                    }
                  }
                  siteEditorialDna = enrichDnaWithArchitectureAndMoneyPage(
                    dna,
                    inventorySource,
                    dbMoneyPages,
                  );
                  return;
                }
                // Phase 1 Universal Balanced Discovery: reads sitemap / sitemapindex across ALL
                // page types (blogs, guides, pillars, services, tools) and caches fullInventory.
                const balanced = await discoverBalancedSitemapLinks({
                  rawSiteUrl: targetSite,
                  topic,
                  keyword: focusKw,
                  signal: stepSignal,
                  fetcher,
                  maxResults: 48,
                }).catch(() => ({
                  links: [] as ResearchLinkItem[],
                  fullInventory: [] as Array<{ url: string; title: string; pageType?: string }>,
                  warnings: [] as string[],
                  origin: undefined,
                }));

                let fullInventory = balanced.fullInventory;
                if (balanced.links.length > 0) {
                  links = balanced.links;
                  origin = balanced.origin;
                  warnings = [...warnings, ...balanced.warnings];
                } else {
                  const scanned = await discoverSiteInternalLinks(
                    targetSite,
                    topic,
                    focusKw,
                    stepSignal,
                    fetcher,
                  ).catch(() => ({ links: [], warnings: ["Site crawl skipped"], origin: undefined }));
                  links = scanned.links;
                  fullInventory = scanned.links.map((l) => ({
                    url: l.url,
                    title: l.title,
                    pageType: classifyInternalPageType(l.url, l.title, l.snippet || ""),
                  }));
                  origin = scanned.origin;
                  warnings = [...warnings, ...scanned.warnings];
                }

                // Persist full sitemap inventory into Postgres GIN RAG index (0 extra HTTP fetches!)
                if (origin && userIdHeader && siteIdHeader && fullInventory.length > 0 && !stepSignal.aborted) {
                  await backfillSiteInventoryForService({
                    userId: userIdHeader,
                    siteId: siteIdHeader,
                    siteOrigin: origin,
                    urls: fullInventory,
                  }).catch(() => {});
                }

                // Phase 2: Extract & cache Site Editorial & Conversion DNA (0 LLM credits)
                if (origin && !stepSignal.aborted) {
                  const rawDna = await crawlSiteEditorialDna({
                    origin,
                    links,
                    userOverrideGoal: data.conversionGoalOverride,
                    signal: stepSignal,
                    fetcher,
                  }).catch(() => undefined);
                  siteEditorialDna = enrichDnaWithArchitectureAndMoneyPage(
                    rawDna,
                    fullInventory.length > 0 ? fullInventory : links,
                    [],
                    origin,
                  );
                }

                if (origin && (links.length > 0 || siteEditorialDna)) {
                  await setCachedDomainResearch(
                    targetSite,
                    {
                      origin,
                      links,
                      fullInventory,
                      warnings,
                      ...(siteEditorialDna ? { siteEditorialDna } : {}),
                      cachedAt: new Date().toISOString(),
                    },
                    deps.kv,
                  );
                }
              },
            });
          } catch {
            fellBack = true;
            warnings = [
              ...warnings,
              "Internal link scan timed out — continuing with saved links.",
            ];
          }
        }

        const cleanedLinks = sanitizeInternalLinksList(links);
        return Response.json(
          {
            ok: true,
            stage: data.stage,
            provider: ragHit
              ? "postgres-rag-fts"
              : cacheHit
                ? "kv-cache"
                : fellBack
                  ? "graceful-fallback"
                  : "balanced-sitemap-crawl",
            cacheHit,
            packet: makeBasePacket({
              internalLinks: cleanedLinks,
              siteScanned: origin,
              ...(siteEditorialDna ? { siteEditorialDna } : {}),
              warnings,
            }),
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      }

      if (data.stage === "web_research") {
        const webResearchMs = deps.timeouts?.webResearchMs ?? 24_000;
        const searchMs = deps.timeouts?.searchMs ?? 16_000;
        const competitorInnerMs = deps.timeouts?.competitorInnerMs ?? 5_500;

        let cacheHit = false;
        let grounded: StudioGroundedSearchResult = {
          groundedSummary: "",
          searchQueries: [],
          groundedSources: [],
          provider: "none",
          peopleAlsoAsk: [],
        };
        let webRes: { links: ResearchLinkItem[]; snippets: string[]; warnings: string[] } = {
          links: [],
          snippets: [],
          warnings: [],
        };
        const nonBlockingWarnings: string[] = [];

        try {
          return await runBoundedStep({
            outerSignal: req.signal,
            timeoutMs: webResearchMs,
            label: "web_research",
            run: async (stageSignal) => {
              const stageStartedAt = Date.now();
              if (data.includeWebResearch) {
                if (!allowLiveSerp) {
                  // Standard Studio Research (Free & Starter): 0 paid Serper/Tavily calls.
                  // Immediately run zero-cost Wikipedia/DuckDuckGo public reference lookup.
                  const remainingBudgetMs = Math.max(
                    3_500,
                    Math.min(searchMs, webResearchMs - (Date.now() - stageStartedAt) - 1_000),
                  );
                  webRes = await runBoundedStep({
                    outerSignal: stageSignal,
                    timeoutMs: remainingBudgetMs,
                    label: "public_authority_links",
                    run: (s) =>
                      discoverPublicAuthorityLinks(topic, focusKw, data.language, s, fetcher),
                  }).catch(() => {
                    return webRes;
                  });
                } else {
                  const cached = await getCachedTopicSearch<
                    StudioGroundedSearchResult,
                    { links: ResearchLinkItem[]; snippets: string[]; warnings: string[] }
                  >(focusKw, data.language, deps.kv).catch(() => null);

                  if (cached && cached.groundedResult) {
                    cacheHit = true;
                    grounded = cached.groundedResult;
                    webRes = cached.webResult || webRes;
                  } else {
                    // Universal search-query hygiene: if focusKw contains an unrecognized token
                    // missing from a clean, closely aligned topic title (e.g. a keyword typo),
                    // search with the clean topic title so web research stays strictly on-subject.
                    const kwTokens = focusKw.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
                    const topicLower = topic.toLowerCase();
                    const sharedKwTokens = kwTokens.filter((t) => topicLower.includes(t));
                    const cleanSearchQuery =
                      topic &&
                      topic.length >= 12 &&
                      topic.length <= 120 &&
                      kwTokens.length >= 3 &&
                      sharedKwTokens.length >= Math.ceil(kwTokens.length * 0.6) &&
                      sharedKwTokens.length < kwTokens.length
                        ? topic
                        : focusKw;
                    grounded = deps.groundedSearch
                      ? await runBoundedStep({
                          outerSignal: stageSignal,
                          timeoutMs: searchMs,
                          label: "grounded_search",
                          run: (s) =>
                            deps.groundedSearch!({
                              query: cleanSearchQuery,
                              brief: data.brief,
                              language: data.language,
                              country: inferSearchCountryCode({
                                websiteUrl: targetSite,
                                brief: data.brief,
                                query: cleanSearchQuery,
                              }),
                              timeoutMs: searchMs,
                              signal: s,
                            }),
                        }).catch(() => {
                          nonBlockingWarnings.push(
                            "Live grounded search timed out — using partial/fallback sources.",
                          );
                          return grounded;
                        })
                      : grounded;

                    // Filter out unresolved vertexaisearch redirect URLs BEFORE checking usableSources.length < 2
                    // so public fallback search is never skipped when Gemini redirects fail to resolve.
                    const usableGroundedSources = (grounded.groundedSources || []).filter(
                      (gs) =>
                        Boolean(gs.url) &&
                        /^https?:\/\//i.test(gs.url) &&
                        !isUnresolvedGroundingRedirect(gs.url) &&
                        (!data.websiteUrl || !domainsMatch(gs.url, data.websiteUrl)),
                    );

                    // Cost & Cloudflare subrequest guardrail: query public Wikipedia/DDG/official fallback
                    // whenever live grounded search returned fewer than 2 resolved public URLs.
                    if (usableGroundedSources.length < 2 && !stageSignal.aborted) {
                      const remainingBudgetMs = Math.max(
                        3_500,
                        Math.min(searchMs, webResearchMs - (Date.now() - stageStartedAt) - competitorInnerMs - 1_000),
                      );
                      webRes = await runBoundedStep({
                        outerSignal: stageSignal,
                        timeoutMs: remainingBudgetMs,
                        label: "public_authority_links",
                        run: (s) =>
                          discoverPublicAuthorityLinks(topic, focusKw, data.language, s, fetcher),
                      }).catch(() => {
                        nonBlockingWarnings.push(
                          "Public authority link scan timed out — continuing.",
                        );
                        return webRes;
                      });
                    }

                    if (usableGroundedSources.length > 0) {
                      await setCachedTopicSearch(
                        focusKw,
                        data.language,
                        {
                          groundedResult: {
                            ...grounded,
                            groundedSources: usableGroundedSources,
                          },
                          webResult: webRes,
                          cachedAt: new Date().toISOString(),
                        },
                        deps.kv,
                      ).catch(() => {});
                    }
                  }
                }
              }

              const rawExternal: ResearchLinkItem[] = [];
              const seen = new Set<string>();
              const isValidPublicCandidate = (rawUrl: string): boolean => {
                if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) return false;
                if (isUnresolvedGroundingRedirect(rawUrl)) {
                  return false;
                }
                if (data.websiteUrl && domainsMatch(rawUrl, data.websiteUrl)) {
                  return false;
                }
                return true;
              };

              for (const gs of grounded.groundedSources || []) {
                const cleanUrl = stripTrackingParams(gs.url);
                if (isValidPublicCandidate(cleanUrl) && !seen.has(cleanUrl)) {
                  seen.add(cleanUrl);
                  rawExternal.push({
                    url: cleanUrl,
                    title: gs.title,
                    snippet: gs.snippet,
                    sourceKind: "external",
                    relevanceScore: 10,
                  });
                }
              }
              for (const wl of webRes.links) {
                const cleanUrl = stripTrackingParams(wl.url);
                if (isValidPublicCandidate(cleanUrl) && !seen.has(cleanUrl)) {
                  seen.add(cleanUrl);
                  rawExternal.push({ ...wl, url: cleanUrl });
                }
              }

              const externalPolicy = inferWorkspaceExternalPolicy({
                topic: `${focusKw} ${topic}`,
              });
              const partitionedExternal = partitionResearchSources({
                candidates: rawExternal.map((l) => ({
                  url: l.url,
                  title: l.title,
                  snippet: l.snippet,
                })),
                ownSiteOrigin: data.websiteUrl,
                declaredCompetitorDomains: data.declaredCompetitorDomains,
                policy: externalPolicy,
                topicQuery: `${focusKw} ${topic}`,
              });
              const mergedExternal: ResearchLinkItem[] = toResearchExternalLinks(
                partitionedExternal.approvedExternalBucket,
              ).filter((l) => !data.websiteUrl || !domainsMatch(l.url, data.websiteUrl));

              if (mergedExternal.length < 2) {
                const seededAuthority = matchVerifiedAuthorityReferences(
                  `${focusKw} ${topic}`,
                  data.websiteUrl,
                  3,
                );
                const existingExtUrls = new Set(
                  mergedExternal.map((l) => l.url.trim().replace(/\/+$/, "").toLowerCase()),
                );
                for (const ref of seededAuthority) {
                  const key = ref.url.trim().replace(/\/+$/, "").toLowerCase();
                  if (!existingExtUrls.has(key)) {
                    existingExtUrls.add(key);
                    mergedExternal.push(ref);
                  }
                  if (mergedExternal.length >= 3) break;
                }
              }

              const competitorCandidateUrls = Array.from(
                new Set([
                  ...partitionedExternal.competitorIntelBucket.map((l) => l.url),
                  ...rawExternal.map((l) => l.url),
                  ...mergedExternal.map((l) => l.url),
                ]),
              )
                .filter(
                  (u) =>
                    u !== data.refreshSource?.url &&
                    (!data.websiteUrl || !domainsMatch(u, data.websiteUrl)),
                )
                .slice(0, 3);

              const [benchmarks, declaredInsights] = await Promise.all([
                allowLiveSerp && competitorCandidateUrls.length > 0
                  ? runBoundedStep({
                      outerSignal: stageSignal,
                      timeoutMs: competitorInnerMs,
                      label: "competitor_benchmarks",
                      run: (s) =>
                        analyzeCompetitorUrls(
                          competitorCandidateUrls,
                          effectiveTargetWords,
                          s,
                          fetcher,
                        ),
                    }).catch(() => {
                      nonBlockingWarnings.push(
                        "Competitor benchmark scan timed out at 5.5s — using default benchmarks.",
                      );
                      return defaultBenchmarks(effectiveTargetWords);
                    })
                  : Promise.resolve(defaultBenchmarks(effectiveTargetWords)),
                data.includeWebResearch && data.declaredCompetitorDomains.length > 0
                  ? runBoundedStep({
                      outerSignal: stageSignal,
                      timeoutMs: competitorInnerMs,
                      label: "declared_competitors",
                      run: (s) =>
                        evaluateDeclaredCompetitors({
                          competitorUrls: data.declaredCompetitorDomains,
                          topicQuery: `${focusKw} ${topic}`,
                          existingOutlineHeadings: parsed.outline.map((o) => o.heading),
                          kv: deps.kv,
                          signal: s,
                          maxLiveChecks: 2,
                          fetcher,
                        }),
                    }).catch(() => {
                      nonBlockingWarnings.push(
                        "Declared competitor check timed out at 5s — continuing.",
                      );
                      return [];
                    })
                  : Promise.resolve([]),
              ]);
              const declaredAngles = declaredInsights
                .filter((item) => item.status === "accepted")
                .flatMap((item) =>
                  item.uniqueSubtopics.map(
                    (subtopic) => `Differentiator vs. ${item.domain}: ${subtopic}`,
                  ),
                )
                .slice(0, 4);

              const researchMode: ResearchPacket["researchMode"] =
                grounded.provider === "gemini-google-search" && rawExternal.length > 0
                  ? "live-google-grounding"
                  : (grounded.provider === "serper" || grounded.provider === "tavily") &&
                      rawExternal.length > 0
                    ? "live-serp-api"
                    : mergedExternal.length > 0 || rawExternal.length > 0
                      ? "public-reference"
                      : "brief-only";

              // Build Track 2: Competitor Research (analyzed SERP pages + competitor intel bucket)
              const competitorResearchMap = new Map<string, ResearchCompetitorSource>();
              const hostOf = (rawUrl: string): string => {
                try {
                  return new URL(rawUrl).hostname.replace(/^www\./i, "").toLowerCase();
                } catch {
                  return rawUrl;
                }
              };
              for (const page of benchmarks.analyzedPages || []) {
                if (!page.url) continue;
                competitorResearchMap.set(page.url.replace(/\/+$/, "").toLowerCase(), {
                  url: page.url,
                  title: page.title || hostOf(page.url),
                  domain: hostOf(page.url),
                  wordCount: page.wordCount,
                  h2Headings: page.h2Headings,
                });
              }
              for (const comp of allowLiveSerp ? partitionedExternal.competitorIntelBucket || [] : []) {
                const key = comp.url.replace(/\/+$/, "").toLowerCase();
                const existing = competitorResearchMap.get(key);
                competitorResearchMap.set(key, {
                  url: comp.url,
                  title: existing?.title || comp.title || hostOf(comp.url),
                  domain: existing?.domain || hostOf(comp.url),
                  wordCount: existing?.wordCount,
                  h2Headings: existing?.h2Headings,
                  snippet: comp.excerpt,
                });
              }
              for (const insight of declaredInsights || []) {
                if (!insight.url) continue;
                const key = insight.url.replace(/\/+$/, "").toLowerCase();
                const existing = competitorResearchMap.get(key);
                competitorResearchMap.set(key, {
                  url: insight.url,
                  title: existing?.title || insight.domain,
                  domain: insight.domain,
                  wordCount: existing?.wordCount,
                  h2Headings: existing?.h2Headings,
                  snippet: existing?.snippet || insight.reason,
                  gapSummary: insight.uniqueSubtopics.slice(0, 3).join("; ") || undefined,
                });
              }
              const competitorResearch = Array.from(competitorResearchMap.values()).slice(0, 8);

              // Build Shared Article Fact & Entity Ledger + Universal YMYL Detector (0 LLM credits)
              const factLedger = buildArticleFactLedger({
                topic,
                primaryKeyword: focusKw,
                brief: data.brief,
                groundedSummary: grounded.groundedSummary,
                authoritySources: mergedExternal,
                webResearchSources: rawExternal.slice(0, 8),
                lsiEntities: prev.lsiEntities,
              });

              const informationGainMatrix = buildInformationGainMatrix({
                keyword: focusKw,
                competitorPages: competitorResearch,
                competitorAngles: [...declaredAngles, ...(prev.competitorAngles || [])],
                fanOutQuestions,
                observedQuestions: grounded.peopleAlsoAsk,
              });

              const resolvedProvider = serpPlanGated
                ? mergedExternal.length > 0
                  ? "public-reference"
                  : "standard-studio"
                : cacheHit
                  ? "kv-cache"
                  : grounded.provider && grounded.provider !== "none"
                    ? grounded.provider
                    : mergedExternal.length > 0 || rawExternal.length > 0
                      ? "public-reference"
                      : "none";

              return Response.json(
                {
                  ok: true,
                  stage: data.stage,
                  provider: resolvedProvider,
                  cacheHit,
                  packet: makeBasePacket({
                    externalLinks: mergedExternal,
                    authoritySources: mergedExternal,
                    competitorResearch,
                    researchedWebSources: rawExternal.slice(0, 8),
                    webResearchSources: rawExternal.slice(0, 8),
                    researchMode,
                    researchProvider: resolvedProvider,
                    serpPlanGated,
                    researchFailureReason: serpPlanGated
                      ? undefined
                      : researchMode === "brief-only" || (grounded.resolvedCount ?? 0) === 0
                        ? grounded.failureReason ||
                          (webRes.warnings.length ? webRes.warnings.join("; ") : undefined)
                        : undefined,
                    factLedger,
                    informationGainMatrix,
                    groundedSummary: grounded.groundedSummary || undefined,
                    searchQueriesUsed: grounded.searchQueries,
                    observedQuestions: grounded.peopleAlsoAsk,
                    competitorBenchmarks: benchmarks,
                    ...(declaredAngles.length
                      ? { competitorAngles: [...declaredAngles, ...(prev.competitorAngles || [])].slice(0, 6) }
                      : {}),
                    warnings: [
                      ...(prev.warnings || []),
                      ...webRes.warnings,
                      ...nonBlockingWarnings,
                    ],
                  }),
                },
                { headers: { "Cache-Control": "no-store" } },
              );
            },
          });
        } catch {
          const prevExternal = (prev.externalLinks || []).filter(
            (l) => !data.websiteUrl || !domainsMatch(l.url, data.websiteUrl),
          );
          const fallbackExternal =
            prevExternal.length > 0
              ? prevExternal
              : matchVerifiedAuthorityReferences(`${focusKw} ${topic}`, data.websiteUrl, 3);
          return Response.json(
            {
              ok: true,
              stage: data.stage,
              provider: "graceful-fallback",
              cacheHit: false,
              packet: makeBasePacket({
                externalLinks: fallbackExternal,
                researchMode: fallbackExternal.length
                  ? prev.researchMode || "public-reference"
                  : prev.researchMode || "brief-only",
                competitorBenchmarks:
                  prev.competitorBenchmarks || defaultBenchmarks(effectiveTargetWords),
                warnings: [
                  ...(prev.warnings || []),
                  ...webRes.warnings,
                  ...nonBlockingWarnings,
                  "Web research timed out — continuing with fallback metadata.",
                ],
              }),
            },
            { headers: { "Cache-Control": "no-store" } },
          );
        }
      }

      const keywordIntentMs = deps.timeouts?.keywordIntentMs ?? 15_000;
      const model = getGeminiModel("CONTENT_WRITER");
      if (!(deps.configured || isAiConfigured)(model)) {
        return Response.json(
          {
            ok: true,
            stage: data.stage,
            provider: "deterministic",
            cacheHit: false,
            packet: makeBasePacket(),
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      }

      try {
        const aiRes = await runBoundedStep({
          outerSignal: req.signal,
          timeoutMs: keywordIntentMs,
          label: "keyword_intent",
          run: (stageSignal) =>
            (deps.generate || getGeminiClient)().generate(
              {
                model,
                max_output_tokens: 1600,
                store: false,
                input: [
                  {
                    role: "system",
                    content:
                      "You are an SEO, AEO & Information Gain research strategist. Analyze the brief and grounded web findings to return primaryKeyword (2-6 words), searchIntent, secondaryKeywords, lsiEntities, 5-6 PAA questionsToAnswer ending with '?', competitorAngles, and eeatSignals. Never fabricate URLs or statistics. Return only requested JSON.",
                  },
                  {
                    role: "user",
                    content: JSON.stringify({
                      brief: data.brief,
                      topic,
                      keyword: focusKw,
                      audience: data.audience,
                      language: data.language,
                      groundedSummary: prev.groundedSummary?.slice(0, 2200) || "",
                      internalPagesFound: (prev.internalLinks || []).slice(0, 8).map((l) => l.title),
                    }),
                  },
                ],
                text: {
                  format: geminiTextFormat(aiKeywordSchema, "writer_keyword_intent"),
                },
              },
              { timeout: keywordIntentMs, maxRetries: 0, deadline: stageSignal } as {
                timeout?: number;
                maxRetries?: number;
                deadline?: AbortSignal;
              },
            ),
        });

        const parsedAi = aiKeywordSchema.parse(aiRes.output_parsed);
        const mergedQuestions = [...parsedAi.questionsToAnswer, ...fanOutQuestions]
          .filter(
            (q, i, arr) =>
              Boolean(q.trim()) &&
              arr.findIndex((o) => o.toLowerCase() === q.toLowerCase()) === i,
          )
          .slice(0, 6);

        return Response.json(
          {
            ok: true,
            stage: data.stage,
            provider: aiRes.provider || "studio-llm",
            cacheHit: false,
            packet: makeBasePacket({
              ...parsedAi,
              primaryKeyword:
                parsedAi.primaryKeyword.length <= 75 ? parsedAi.primaryKeyword : focusKw,
              questionsToAnswer: mergedQuestions,
            }),
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      } catch {
        return Response.json(
          {
            ok: true,
            stage: data.stage,
            provider: "deterministic-fallback",
            cacheHit: false,
            packet: makeBasePacket({
              warnings: [
                ...(prev.warnings || []),
                "Keyword LLM fell back to deterministic entity clustering.",
              ],
            }),
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      }
    } catch (error) {
      await release?.().catch(() => {});
      if (error instanceof z.ZodError || error instanceof BodyError) {
        return Response.json({ error: "Invalid atomic research payload." }, { status: 422 });
      }
      return Response.json(
        { error: "Could not complete atomic research stage." },
        { status: 503 },
      );
    }
  };
}
