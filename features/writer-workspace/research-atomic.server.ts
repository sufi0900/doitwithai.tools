import { z } from "zod";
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
import type { StudioGroundedSearchResult } from "@/lib/studio/studio-llm-gateway.server";
import {
  getCachedDomainResearch,
  getCachedTopicSearch,
  setCachedDomainResearch,
  setCachedTopicSearch,
  withHardTimeout,
} from "@/lib/studio/writer-kv-resilience.server";
import {
  classifyInternalPageType,
  cleanNaturalTitle,
  discoverBalancedSitemapLinks,
} from "./internal-linking-engine";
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
  ResearchCompetitorBenchmarks,
  ResearchLinkItem,
  ResearchPacket,
  SemanticTermTarget,
} from "./types";

const atomicResearchSchema = z.object({
  requestId: z.string().min(6).max(100),
  stage: z
    .enum(["brief_policy", "internal_links", "web_research", "keyword_intent"])
    .default("brief_policy"),
  existingPacket: z.record(z.string(), z.unknown()).optional(),
  brief: z.string().min(3).max(16000),
  keyword: z.string().max(160).default(""),
  websiteUrl: z.string().max(500).default(""),
  workspaceSiteLocked: z.boolean().default(false),
  declaredCompetitorDomains: z.array(z.string().max(250)).max(15).default([]),
  audience: z.string().max(500).default(""),
  tone: z.string().max(100).default("auto"),
  language: z.string().max(60).default("English"),
  targetWords: z.number().min(500).max(4000).default(1600),
  lengthMode: z.enum(["auto", "custom"]).default("auto"),
  toneMode: z.enum(["auto", "custom"]).default("auto"),
  includeWebResearch: z.boolean().default(true),
  refreshSource: writerRefreshSourceSchema.optional(),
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
  groundedSearch?: (params: {
    query: string;
    brief: string;
    language?: string;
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
 * Writer Engine V4 — Atomic Micro-Step Research Handler
 */
export function createAtomicResearchHandler(deps: AtomicResearchDeps = {}) {
  return async (req: Request) => {
    let release: (() => Promise<void>) | undefined;
    try {
      const data = atomicResearchSchema.parse(await readBoundedJson(req, 128_000));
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
          warnings: overrides.warnings ?? prev.warnings ?? [],
        };
      };

      if (data.stage === "brief_policy") {
        return Response.json(
          {
            ok: true,
            stage: data.stage,
            provider: "deterministic",
            cacheHit: false,
            packet: makeBasePacket({ briefContract: initialContract }),
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      }

      if (data.stage === "internal_links") {
        const internalLinksMs = deps.timeouts?.internalLinksMs ?? 15_000;
        let links: ResearchLinkItem[] = prev.internalLinks || [];
        let origin = prev.siteScanned;
        let warnings = [...(prev.warnings || [])];
        let cacheHit = false;
        let fellBack = false;

        if (targetSite) {
          try {
            await runBoundedStep({
              outerSignal: req.signal,
              timeoutMs: internalLinksMs,
              label: "internal_links",
              run: async (stepSignal) => {
                const cached = await getCachedDomainResearch<ResearchLinkItem>(targetSite, deps.kv);
                if (cached && cached.links.length > 0) {
                  cacheHit = true;
                  links = cached.links;
                  origin = cached.origin;
                  return;
                }
                // Phase 1 Universal Balanced Discovery: reads sitemap / sitemapindex across ALL
                // page types (blogs, guides, pillars, services, tools) without the legacy >=25 skip.
                const balanced = await discoverBalancedSitemapLinks({
                  rawSiteUrl: targetSite,
                  topic,
                  keyword: focusKw,
                  signal: stepSignal,
                  fetcher,
                  maxResults: 36,
                }).catch(() => ({ links: [] as ResearchLinkItem[], warnings: [] as string[], origin: undefined }));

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
                  origin = scanned.origin;
                  warnings = [...warnings, ...scanned.warnings];
                }

                if (origin && links.length > 0) {
                  await setCachedDomainResearch(
                    targetSite,
                    { origin, links, warnings, cachedAt: new Date().toISOString() },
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
            provider: cacheHit
              ? "kv-cache"
              : fellBack
                ? "graceful-fallback"
                : "balanced-sitemap-crawl",
            cacheHit,
            packet: makeBasePacket({ internalLinks: cleanedLinks, siteScanned: origin, warnings }),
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
                const cached = await getCachedTopicSearch<
                  StudioGroundedSearchResult,
                  { links: ResearchLinkItem[]; snippets: string[]; warnings: string[] }
                >(focusKw, data.language, deps.kv).catch(() => null);

                if (cached && cached.groundedResult) {
                  cacheHit = true;
                  grounded = cached.groundedResult;
                  webRes = cached.webResult || webRes;
                } else {
                  grounded = deps.groundedSearch
                    ? await runBoundedStep({
                        outerSignal: stageSignal,
                        timeoutMs: searchMs,
                        label: "grounded_search",
                        run: (s) =>
                          deps.groundedSearch!({
                            query: focusKw,
                            brief: data.brief,
                            language: data.language,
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

                  // Cost & Cloudflare subrequest guardrail: only query public Wikipedia/DDG fallback
                  // if live grounded search returned fewer than 2 usable URLs.
                  if ((grounded.groundedSources?.length ?? 0) < 2 && !stageSignal.aborted) {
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

                  if (grounded.groundedSources.length > 0) {
                    await setCachedTopicSearch(
                      focusKw,
                      data.language,
                      {
                        groundedResult: grounded,
                        webResult: webRes,
                        cachedAt: new Date().toISOString(),
                      },
                      deps.kv,
                    ).catch(() => {});
                  }
                }
              }

              const rawExternal: ResearchLinkItem[] = [];
              const seen = new Set<string>();
              const isValidPublicCandidate = (rawUrl: string): boolean => {
                if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) return false;
                if (/vertexaisearch\.cloud\.google\.com\/grounding-api-redirect/i.test(rawUrl)) {
                  return false;
                }
                if (data.websiteUrl && domainsMatch(rawUrl, data.websiteUrl)) {
                  return false;
                }
                return true;
              };

              for (const gs of grounded.groundedSources || []) {
                if (isValidPublicCandidate(gs.url) && !seen.has(gs.url)) {
                  seen.add(gs.url);
                  rawExternal.push({
                    url: gs.url,
                    title: gs.title,
                    snippet: gs.snippet,
                    sourceKind: "external",
                    relevanceScore: 10,
                  });
                }
              }
              for (const wl of webRes.links) {
                if (isValidPublicCandidate(wl.url) && !seen.has(wl.url)) {
                  seen.add(wl.url);
                  rawExternal.push(wl);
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
                competitorCandidateUrls.length > 0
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
                grounded.provider === "gemini-google-search"
                  ? "live-google-grounding"
                  : grounded.provider === "serper" || grounded.provider === "tavily"
                    ? "live-serp-api"
                    : mergedExternal.length > 0
                      ? "public-reference"
                      : "brief-only";

              return Response.json(
                {
                  ok: true,
                  stage: data.stage,
                  provider: cacheHit ? "kv-cache" : grounded.provider || "public-reference",
                  cacheHit,
                  packet: makeBasePacket({
                    externalLinks: mergedExternal,
                    researchedWebSources: rawExternal.slice(0, 8),
                    researchMode,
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
