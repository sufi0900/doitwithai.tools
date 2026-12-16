import { getCloudflareContext } from "@opennextjs/cloudflare";
import { NextResponse, type NextRequest } from "next/server";
import { checkAiToolRateLimit } from "@/lib/ai-tools/rate-limit";
import { readBoundedJson } from "@/lib/ai-tools/request-body";
import {
  type StudioGroundedSearchResult,
  type executeStudioGroundedSearch,
} from "@/lib/studio/studio-llm-gateway.server";
import { safeUrl } from "./model";
import { analyzeCompetitorUrls, discoverPublicAuthorityLinks } from "./research.server";
import type { ResearchCompetitorBenchmarks, ResearchLinkItem } from "./types";
import { classifyBriefAndBuildContract } from "./niche-policies";
import { standaloneTopic, standaloneTopicLimit, type StandalonePreview } from "./standalone";

type Limiter = { limit(input: { key: string }): Promise<{ success: boolean }> };

async function limitPreview(request: NextRequest) {
  const { env } = await getCloudflareContext({ async: true }).catch(() => ({ env: {} }));
  const bindings = env as { WRITER_PREVIEW_PER_VISITOR?: Limiter; WRITER_PREVIEW_CAPACITY?: Limiter };
  if (bindings.WRITER_PREVIEW_PER_VISITOR && bindings.WRITER_PREVIEW_CAPACITY) {
    const key = request.headers.get("cf-connecting-ip") || "unknown";
    const visitor = await bindings.WRITER_PREVIEW_PER_VISITOR.limit({ key });
    if (!visitor.success) return false;
    return (await bindings.WRITER_PREVIEW_CAPACITY.limit({ key: "writer-preview" })).success;
  }
  const limit = await checkAiToolRateLimit(request, "writer-standalone-preview", { burstLimit: 3, dailyLimit: 12 });
  return limit.allowed;
}

function buildPreview(
  topic: string,
  result: StudioGroundedSearchResult | null,
  references: ResearchLinkItem[] = [],
  benchmarks?: ResearchCompetitorBenchmarks,
): StandalonePreview {
  const sources = [...new Map((result?.groundedSources.length ? result.groundedSources : references).flatMap((source) => {
    const url = safeUrl(source.url);
    return url ? [[url, { title: source.title.slice(0, 160), url, snippet: source.snippet?.slice(0, 260), sourceKind: "external" }] as const] : [];
  })).values()].slice(0, 5);
  const relatedQuestions = result?.peopleAlsoAsk || [];
  const contract = classifyBriefAndBuildContract({ topic, keyword: topic, brief: topic, competitorBenchmarks: benchmarks });
  const planningHeadings = contract.archetype === "comparison-versus"
    ? ["Options and who they suit", "How to compare cost, effort, and trade-offs", "Which option fits your situation?"]
    : contract.archetype === "how-to-tutorial"
      ? ["What you need before starting", "Step-by-step workflow", "Common mistakes and how to fix them"]
      : ["Core concepts and why they matter", "Practical example and use cases", "Limitations and next steps"];
  const outline = [
    ...new Set(relatedQuestions.slice(0, 4)),
    ...planningHeadings,
  ];
  const researchMode = sources.length && result
    ? result.provider === "gemini-google-search" ? "live-google-grounding" : "live-serp-api"
    : sources.length ? "public-reference" : "brief-only";
  return {
    topic, outline,
    research: {
      analyzedIntent: contract.archetypeLabel,
      searchIntent: ["how-to-tutorial", "conceptual-explainer"].includes(contract.archetype)
        ? "informational"
        : "mixed",
      primaryTopic: topic,
      primaryKeyword: topic,
      secondaryKeywords: [],
      lsiEntities: [],
      questionsToAnswer: relatedQuestions,
      observedQuestions: relatedQuestions,
      competitorAngles: [],
      eeatSignals: [],
      internalLinks: [],
      externalLinks: sources,
      researchMode,
      searchQueriesUsed: result?.searchQueries.slice(0, 3) || [],
      groundedSummary: sources.length ? result?.groundedSummary.slice(0, 1500) : undefined,
      briefContract: contract,
      competitorBenchmarks: benchmarks,
      fetchedAt: new Date().toISOString(),
    },
  };
}

export function createStandalonePreviewHandler({
  limit = limitPreview,
  // Public unauthenticated preview MUST NOT consume paid Serper/Tavily credits;
  // defaults to undefined (zero-cost Wikipedia/DDG public references + Niche Contract).
  search = undefined,
  references = discoverPublicAuthorityLinks,
  sample = analyzeCompetitorUrls,
}: {
  limit?: (request: NextRequest) => Promise<boolean>;
  search?: typeof executeStudioGroundedSearch;
  references?: typeof discoverPublicAuthorityLinks;
  sample?: typeof analyzeCompetitorUrls;
} = {}) {
  return async (request: NextRequest) => {
    const headers = { "Cache-Control": "no-store" };
    let raw: unknown;
    try {
      const body = await readBoundedJson(request, 1200);
      raw = (body as { topic?: unknown } | null)?.topic;
    } catch {
      return NextResponse.json({ error: "Enter a short keyword or topic." }, { status: 400, headers });
    }
    const topic = standaloneTopic(raw);
    if (typeof raw !== "string" || raw.length > standaloneTopicLimit || topic.length < 3) {
      return NextResponse.json({ error: "Enter a topic of 3–120 characters." }, { status: 400, headers });
    }
    let allowed: boolean;
    try {
      allowed = await limit(request);
    } catch {
      // Never spend the search budget without a functioning limiter.
      return NextResponse.json({ preview: buildPreview(topic, null) }, { headers });
    }
    if (!allowed) {
      return NextResponse.json({ error: "You’ve reached the preview limit. Try again shortly." }, {
        status: 429, headers: { ...headers, "Retry-After": "60" },
      });
    }
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(8500)]);
    const result = search
      ? await search({ query: topic, brief: topic, signal, timeoutMs: 5000, requireUsableSources: true }).catch(() => null)
      : null;
    if (result?.groundedSources.some((source) => safeUrl(source.url))) {
      const urls = result.groundedSources.map(({ url }) => safeUrl(url)).filter(Boolean).slice(0, 2);
      const sampleSignal = AbortSignal.any([request.signal, AbortSignal.timeout(2300)]);
      const benchmarks = await sample(urls, 1600, sampleSignal).catch(() => undefined);
      return NextResponse.json({ preview: buildPreview(topic, result, [], benchmarks) }, { headers });
    }
    const fallback = await references(topic, topic, "English", AbortSignal.any([request.signal, AbortSignal.timeout(3500)]))
      .catch(() => null);
    return NextResponse.json({ preview: buildPreview(topic, null, fallback?.links) }, { headers });
  };
}
