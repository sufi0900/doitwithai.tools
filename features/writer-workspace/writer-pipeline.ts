import { getStudioPlanPolicy } from "@/lib/billing/studio-plans";
import { formatSiteEditorialDnaForPrompt } from "./competitor-tools/brand-voice-dna";
import {
  buildArticleFactLedger,
  formatFactLedgerForPrompt,
} from "./fact-ledger";
import {
  capArticleBlockquotes,
  deduplicateArticleImages,
  detectTruncatedEnding,
  lintSectionMarkdown,
} from "./markdown-linter";
import type {
  PipelineStageId,
  PipelineStageRecord,
  Plan,
  Project,
  ResearchPacket,
} from "./types";
import {
  applyPlan,
  articleMarkdown,
  articleRevision,
  bodyOf,
  defaultFeaturedBanner,
  evaluateAltText,
  id,
  inputRevision,
  parseBrief,
  parseBriefDirectives,
  patchWorkspace,
  resolveCompetitorDomains,
  safeUrl,
  setSectionBody,
  synthesizeGroundedFaqs,
  workspace,
} from "./model";
import { canApplyResponse, draftPendingSections, pendingSections } from "./jobs";
import {
  classifyInternalPageType,
  normalizeUrlKey,
  sanitizeProjectInternalLinks,
} from "./internal-link-rules";
import {
  buildBrandContextBundle,
  formatBrandContextBundleForWriter,
} from "./brand-context-bundle";
import { inferPrimaryCtaFromLinks } from "./competitor-tools/brand-voice-dna";
import { inferWorkspaceExternalPolicy } from "./external-linking-engine";
import { mergeStudioInternalLinks, writerSiteContains } from "./studio-website";
import {
  allocateRoleWeightedSectionBudgets,
  auditAndRepairArticleFactualIntegrity,
  matchSectionLinksByCapability,
} from "./niche-policies";
import {
  auditArticleClaimsDeterministically,
  formatInformationGainPromptBlock,
} from "@/lib/studio/knowledge-vault.types";

export const INITIAL_PIPELINE_STAGES: PipelineStageRecord[] = [
  { id: "analyze", label: "Deep Brief & Prompt Analyzer", status: "pending" },
  { id: "internal_links", label: "Website Internal Link Discovery", status: "pending" },
  { id: "web_research", label: "Live Web & Authority Source Research", status: "pending" },
  { id: "keywords", label: "Keyword, Intent & Entity Strategist", status: "pending" },
  { id: "serp_meta", label: "SERP Meta Titles, Descriptions & Slug", status: "pending" },
  { id: "outline", label: "Semantic Outline & 50-Word AEO Box", status: "pending" },
  { id: "featured_image", label: "16:9 Featured Banner + Alt Text Agent", status: "pending" },
  { id: "sections", label: "Section-by-Section Content Writer", status: "pending" },
  { id: "infographics", label: "Visual Infographics + WCAG Alt Text", status: "pending" },
  { id: "readability_eeat", label: "Readability, FAQ & E-E-A-T Reviewer", status: "pending" },
  { id: "social_video", label: "Omnichannel Social & Video Scripts", status: "pending" },
];

function buildStageList(
  current: PipelineStageRecord[] | undefined,
  updates: Partial<Record<PipelineStageId, { status: PipelineStageRecord["status"]; detail?: string }>>,
): PipelineStageRecord[] {
  const base = current?.length ? current : INITIAL_PIPELINE_STAGES;
  return base.map((s) => (updates[s.id] ? { ...s, ...updates[s.id] } : s));
}

export function generationContext(p: Project) {
  const w = workspace(p);
  const research = w.research;
  const linkMetaByUrl = new Map<string, string>();
  for (const rl of research?.internalLinks || []) {
    if (rl.snippet) linkMetaByUrl.set(rl.url, rl.snippet);
  }
  const scoped = w.studioWebsite;
  const inScope = (url: string) => !scoped || writerSiteContains(scoped.url, url);
  const internalFromProject = (p.internalLinks || []).filter((l) => inScope(l.targetUrl)).slice(0, 12).map((l) => ({
    url: l.targetUrl,
    title: l.targetTitle || l.anchorText,
    kind: "internal" as const,
    ...(linkMetaByUrl.get(l.targetUrl)
      ? { snippet: linkMetaByUrl.get(l.targetUrl)!.slice(0, 220) }
      : {}),
  }));
  const internalFromResearch = (research?.internalLinks || []).filter((l) => inScope(l.url)).slice(0, 12).map((l) => ({
    url: l.url,
    title: l.title,
    kind: "internal" as const,
    ...(l.snippet ? { snippet: l.snippet.slice(0, 220) } : {}),
  }));
  const dedupedInternal = [...internalFromResearch, ...internalFromProject].filter(
    (item, idx, arr) => arr.findIndex((o) => o.url === item.url) === idx,
  );
  // Diversify the internal link pool across page types (editorial guides/blogs/hubs + tools/services + money pages)
  // so a tool-heavy research fallback never crowds out relevant editorial guides/prompts.
  const mergedInternal: typeof dedupedInternal = [];
  const mergedSeen = new Set<string>();
  const typeBuckets = new Map<string, typeof dedupedInternal>();
  for (const item of dedupedInternal) {
    const pt = classifyInternalPageType(item.url, item.title);
    const bucket = typeBuckets.get(pt) || [];
    bucket.push(item);
    typeBuckets.set(pt, bucket);
  }
  const priorityTypes = [
    "blog_guide",
    "pillar_hub",
    "tool_app",
    "service_solution",
    "landing_overview",
    "pricing_conversion",
    "resource_guide",
  ];
  for (let round = 0; round < 6 && mergedInternal.length < 16; round++) {
    for (const pt of priorityTypes) {
      if (mergedInternal.length >= 16) break;
      const item = typeBuckets.get(pt)?.[round];
      if (!item || mergedSeen.has(item.url)) continue;
      mergedSeen.add(item.url);
      mergedInternal.push(item);
    }
  }
  for (const item of dedupedInternal) {
    if (mergedInternal.length >= 16) break;
    if (mergedSeen.has(item.url)) continue;
    mergedSeen.add(item.url);
    mergedInternal.push(item);
  }
  const verifiedLinks = [
    ...mergedInternal,
    ...(research?.externalLinks || []).slice(0, 4).map((l) => ({
      url: l.url,
      title: l.title,
      kind: "external" as const,
      ...(l.snippet ? { snippet: l.snippet.slice(0, 220) } : {}),
    })),
  ]
    .filter((l) => Boolean(safeUrl(l.url)) && l.url.length <= 1500)
    .map((l) => ({
      ...l,
      title: (l.title || l.url).trim().slice(0, 290),
      ...(l.snippet ? { snippet: l.snippet.slice(0, 300) } : {}),
    }))
    .slice(0, 20);

  const sampledBrandVoice = p.brandSiteUrl.trim()
    ? w.brandVoiceOverride?.voiceSummary ||
      research?.brandVoice?.voiceSummary
      ? [
          w.brandVoiceOverride?.voiceSummary ||
            research?.brandVoice?.voiceSummary ||
            "",
          w.brandVoiceOverride?.pointOfView ||
            research?.brandVoice?.pointOfView ||
            "",
          w.brandVoiceOverride?.sentenceRhythm ||
            research?.brandVoice?.sentenceRhythm ||
            "",
        ]
          .filter(Boolean)
          .join(" · ")
          .slice(0, 800)
      : ""
    : "";

  const v2Bundle = scoped?.brandProfileV2
    ? buildBrandContextBundle({
        profile: scoped.brandProfileV2,
        topic: p.metaPack.h1Title || p.projectTitle || p.keywordCluster.primaryKeyword,
        primaryKeyword: p.keywordCluster.primaryKeyword,
        searchIntent: research?.searchIntent,
        language: w.language || "English",
      })
    : null;
  const formattedV2 = v2Bundle ? formatBrandContextBundleForWriter(v2Bundle) : null;

  const brandVoice = (
    formattedV2?.brandVoiceSummary ||
    [scoped?.brandDna, sampledBrandVoice].filter(Boolean).join("\n")
  ).slice(0, 800);
  let siteEditorialDnaSummary = [
    formattedV2?.siteEditorialDnaSummary || "",
    formatSiteEditorialDnaForPrompt(research?.siteEditorialDna),
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 1500);
  // Fallback for already-connected sites whose homepage crawl skipped/timed out:
  // derive conversion CTA URL + site page-type summary from synced sitemap/internal links (0 HTTP, 0 LLM, browser-safe)
  if (!siteEditorialDnaSummary && dedupedInternal.length > 0 && (scoped?.url || p.brandSiteUrl)) {
    const inferredCta = inferPrimaryCtaFromLinks(dedupedInternal, "saas-product");
    const typeCounts = new Map<string, number>();
    for (const item of dedupedInternal) {
      const pt = classifyInternalPageType(item.url, item.title);
      typeCounts.set(pt, (typeCounts.get(pt) || 0) + 1);
    }
    const archParts = [...typeCounts.entries()]
      .filter(([, count]) => count > 0)
      .map(([pt, count]) => `${pt}: ${count}`);
    const fallbackLines = [
      "Site Editorial & Conversion DNA:",
      inferredCta ? `- Closing CTA Link: ${inferredCta.label} (${inferredCta.url})` : "",
      archParts.length ? `- Site Architecture Map: ${archParts.join(", ")}` : "",
    ].filter(Boolean);
    if (fallbackLines.length > 1) {
      siteEditorialDnaSummary = fallbackLines.join("\n");
    }
  }
  const effectiveFactLedger =
    research?.factLedger ||
    buildArticleFactLedger({
      topic: p.metaPack.h1Title || p.projectTitle || p.keywordCluster.primaryKeyword,
      primaryKeyword: p.keywordCluster.primaryKeyword,
      brief: p.rawUserBriefOrSourceText,
      groundedSummary: research?.groundedSummary,
      authoritySources: research?.authoritySources || research?.externalLinks,
      webResearchSources: research?.webResearchSources || research?.researchedWebSources,
      lsiEntities: research?.lsiEntities || p.keywordCluster.lsiEntities,
    });
  const factLedgerSummary = formatFactLedgerForPrompt(effectiveFactLedger);
  const contract = research?.briefContract;
  const resolvedTargetWords =
    w.lengthMode !== "custom" && contract
      ? contract.recommendedTargetWords
      : w.targetWords;
  const resolvedTone =
    w.toneMode !== "custom" && contract
      ? contract.resolvedTone
      : p.keywordCluster.toneOfVoice;

  const briefContractSummary = (
    contract
      ? `Format: ${contract.archetypeLabel} | Niche: ${contract.nicheLabel} (${contract.editorialStrictness} accuracy) | Auto Length: ${contract.targetWordsMin}-${contract.targetWordsMax}w | Tone: ${resolvedTone} | Qualifiers: ${contract.requiredQualifiers.join("; ")} | Avoid: ${contract.prohibitedClaims.join("; ")}`
      : ""
  ).slice(0, 1550);

  const evidenceLines = (research?.evidencePassages || [])
    .slice(0, 8)
    .map((ev) => `- ${ev.claimOrFact} (${ev.sourceTitle})`)
    .join("\n");

  const researchSummary = [
    research?.analyzedIntent || "",
    research?.groundedSummary
      ? `Live Web Findings:\n${research.groundedSummary.slice(0, 2800)}`
      : "",
    evidenceLines ? `Extracted Source Passages:\n${evidenceLines}` : "",
    research?.competitorAngles?.length
      ? `Information Gain Angles: ${research.competitorAngles.slice(0, 5).join(" | ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 6000);

  const refreshSource = w.briefMode === "refresh" ? w.refreshSource : undefined;

  // Prioritize external/primary evidence first so internal site links never crowd out research
  const prioritizedSources = [
    ...w.references.filter(
      (r) => r.purpose !== "voice" && (
        !p.brandSiteUrl || !r.url.startsWith(p.brandSiteUrl.replace(/\/+$/, ""))
      ),
    ),
    ...w.references.filter(
      (r) =>
        r.purpose !== "voice" && Boolean(p.brandSiteUrl) &&
        r.url.startsWith(p.brandSiteUrl.replace(/\/+$/, "")),
    ),
  ].filter((reference) => reference.url !== refreshSource?.url);

  const competitorDomains = resolveCompetitorDomains(w)
    .map((d) => d.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, 10);
  const safeBrief = (
    p.rawUserBriefOrSourceText ||
    `Write an article titled ${p.metaPack.h1Title || p.projectTitle || "Guide"}.`
  )
    .trim()
    .slice(0, 30_000);
  const validRefreshUrl =
    refreshSource?.url && safeUrl(refreshSource.url) && refreshSource.url.length <= 1500
      ? refreshSource.url
      : undefined;
  return {
    brief: safeBrief.length >= 3 ? safeBrief : "Write a comprehensive practical guide.",
    keyword: (p.keywordCluster.primaryKeyword || "").trim().slice(0, 220),
    audience: (p.keywordCluster.targetAudience || "").trim().slice(0, 680),
    tone: (resolvedTone || "Clear and helpful").trim().slice(0, 180),
    language: (w.language || "English").trim().slice(0, 58),
    targetWords: Math.max(500, Math.min(6000, Math.round(resolvedTargetWords || 1600))),
    outline: p.sections.slice(0, 12).map((s, idx) => ({
      id: (s.id || `sec-${idx + 1}`).slice(0, 96),
      heading: (s.h2Text || `Section ${idx + 1}`).trim().slice(0, 235) || `Section ${idx + 1}`,
      subheadings: s.subHeadings
        .map((h) => h.h3Text.trim().slice(0, 235))
        .filter(Boolean)
        .slice(0, 8),
      words: Math.max(100, Math.min(1800, Math.round(s.targetWordCount || 300))),
    })),
    ...(validRefreshUrl ? { refreshUrl: validRefreshUrl } : {}),
    sources: (refreshSource ? [refreshSource, ...prioritizedSources] : prioritizedSources)
      .filter((r) => Boolean(safeUrl(r.url)) && r.url.length <= 1500)
      .slice(0, 8)
      .map((r) => ({
        url: r.url,
        title: (r.title || r.url).trim().slice(0, 290),
        text: (r.text || "").slice(0, 7500),
      })),
    verifiedLinks,
    researchSummary,
    briefContractSummary,
    archetype: (contract?.archetype || "").slice(0, 75),
    semanticTerms: (research?.semanticTerms || [])
      .map((t) => t.term.trim().slice(0, 135))
      .filter(Boolean)
      .slice(0, 20),
    brandVoiceSummary: brandVoice.slice(0, 850),
    ...(siteEditorialDnaSummary
      ? { siteEditorialDnaSummary: siteEditorialDnaSummary.slice(0, 1500) }
      : {}),
    ...(factLedgerSummary
      ? { factLedgerSummary: factLedgerSummary.slice(0, 1750) }
      : {}),
    ...(research?.serpPlanGated ? { serpPlanGated: true } : {}),
    ...(competitorDomains.length
      ? { declaredCompetitorDomains: competitorDomains }
      : {}),
    ...(scoped
      ? {
          siteId: scoped.id.slice(0, 120),
          websiteUrl: scoped.url.slice(0, 490),
          brandName: scoped.brandName.slice(0, 155),
        }
      : {}),
    ...(w.humanEdge?.excludedVaultAssetIds?.length
      ? { excludedVaultAssetIds: w.humanEdge.excludedVaultAssetIds.slice(0, 50) }
      : {}),
    ...(research?.globalBrandRulesBlock
      ? { globalBrandRules: research.globalBrandRulesBlock.slice(0, 1750) }
      : {}),
    ...(research?.informationGainMatrix
      ? {
          informationGainSummary: formatInformationGainPromptBlock(
            research.informationGainMatrix,
          ).slice(0, 2100),
        }
      : {}),
    ...(() => {
      const attachmentImgs = (w.humanEdge?.articleAttachments || [])
        .filter((a) => a.kind === "image" && a.allowImagePlacement && a.imageUrl)
        .map((a, idx) => ({
          tag: `AIMG${idx + 1}`,
          title: a.title.slice(0, 160),
          url: a.imageUrl!,
          altText: (a.imageAltText || a.title).slice(0, 220),
          caption: (a.imageCaption || a.title).slice(0, 280),
        }));
      const vaultImgs = (research?.vaultPlacementImages || []).map((img) => ({
        tag: img.tag,
        title: img.title.slice(0, 160),
        url: img.url,
        altText: img.altText.slice(0, 220),
        caption: img.caption.slice(0, 280),
      }));
      const mergedImgs = [...attachmentImgs, ...vaultImgs]
        .filter((img, idx, arr) => arr.findIndex((o) => o.url === img.url) === idx)
        .slice(0, 4);
      return mergedImgs.length > 0 ? { vaultPlacementImages: mergedImgs } : {};
    })(),
    instruction: (p.customUserInstructions || "").slice(0, 1950),
  };
}

async function request(
  transport: WriterTransport,
  p: Project,
  operation: "plan" | "section" | "rewrite" | "enrichment" | "proofread",
  signal: AbortSignal,
  extra: Record<string, unknown> = {},
) {
  const requestId = id();
  const res = await transport("/api/writer-workspace/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.any([signal, AbortSignal.timeout(55000)]),
    body: JSON.stringify({
      ...generationContext(p),
      operation,
      requestId,
      ...extra,
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok || data.requestId !== requestId) {
    const err = new Error(
      data?.error ||
        "The writing service did not return a valid response. Retry this step.",
    ) as Error & {
      errorCode?: string;
      diagnosticReason?: string;
      retryAfterSeconds?: number;
    };
    if (typeof data?.errorCode === "string" && data.errorCode) {
      err.errorCode = data.errorCode;
    }
    if (typeof data?.diagnosticReason === "string" && data.diagnosticReason) {
      err.diagnosticReason = data.diagnosticReason;
    }
    if (typeof data?.retryAfterSeconds === "number" && data.retryAfterSeconds > 0) {
      err.retryAfterSeconds = data.retryAfterSeconds;
    }
    throw err;
  }
  return data;
}

async function requestWithAutoRetry(
  transport: WriterTransport,
  retries: boolean,
  p: Project,
  operation: "plan" | "section" | "rewrite" | "enrichment" | "proofread",
  signal: AbortSignal,
  extra: Record<string, unknown> = {},
  onRetryNotice?: (attempt: number, maxAttempts: number) => void,
) {
  const maxAttempts = retries ? 3 : 1;
  const retryDelaysMs = [2200, 3800];
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await request(transport, p, operation, signal, {
        ...extra,
        ...(operation === "section" && attempt > 1 ? { sectionRetry: true } : {}),
      });
    } catch (err) {
      lastError = err;
      if (!retries || signal.aborted || attempt >= maxAttempts) throw err;
      const msg = err instanceof Error ? err.message : "";
      if (/not configured|usage limit|sign in with Google/i.test(msg)) throw err;
      onRetryNotice?.(attempt + 1, maxAttempts);
      const pauseMs = retryDelaysMs[attempt - 1] ?? 2500;
      await new Promise((r) => setTimeout(r, pauseMs));
      if (signal.aborted) throw err;
    }
  }
  throw lastError;
}

export type WriterTransport = (path: string, init: RequestInit) => Promise<Response>;

export function createWriterPipeline(
  store: {
    current: { current: Project };
    update: (patch: Project | ((project: Project) => Project)) => Project;
    save: (project: Project) => Promise<unknown>;
  },
  transport: WriterTransport,
  epoch: () => number,
  retries = true,
) {
  const { current, update, save } = store;
  const status = (patch: Partial<ReturnType<typeof workspace>["run"]>) =>
    update((p) =>
      patchWorkspace(p, { run: { ...workspace(p).run, ...patch } }),
    );

  const runResearchStep = async (
    abort: AbortController,
    ticket: number,
    strict = false,
  ) => {
    const p = current.current;
    const directives = parseBriefDirectives(p.rawUserBriefOrSourceText);
    const wCurrent = workspace(p);
    const targetSite = (wCurrent.studioWebsite?.url || directives.websiteUrl || p.brandSiteUrl || "").trim();
    status({
      status: "planning",
      stage: "analyze",
      stageLabel: "Classifying intent, checking primary sources & matching internal tool capabilities...",
      stages: buildStageList(INITIAL_PIPELINE_STAGES, {
        analyze: { status: "active", detail: "Classifying format & niche policy" },
        keywords: { status: "active", detail: "Mapping primary & LSI entities" },
        web_research: { status: "active", detail: "Gathering live grounded web sources" },
        internal_links: {
          status: "active",
          detail: targetSite ? `Scanning ${targetSite}` : "No website supplied",
        },
      }),
    });

    try {
      const requestId = id();
      const res = await transport("/api/writer-workspace/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.any([abort.signal, AbortSignal.timeout(42000)]),
        body: JSON.stringify({
          requestId,
          brief: (
            p.rawUserBriefOrSourceText ||
            `Write an article titled ${p.metaPack.h1Title || p.projectTitle}.`
          ).slice(0, 31_000),
          keyword: (p.keywordCluster.primaryKeyword || "").slice(0, 230),
          websiteUrl: targetSite.slice(0, 490),
          ...(wCurrent.studioWebsite ? { workspaceSiteLocked: true } : {}),
          ...(resolveCompetitorDomains(wCurrent).length
            ? { declaredCompetitorDomains: resolveCompetitorDomains(wCurrent).slice(0, 10) }
            : {}),
          audience: (p.keywordCluster.targetAudience || "").slice(0, 680),
          tone: (
            wCurrent.toneMode === "custom"
              ? p.keywordCluster.toneOfVoice
              : "auto"
          ).slice(0, 180),
          language: (wCurrent.language || "English").slice(0, 58),
          targetWords: Math.max(500, Math.min(6000, Math.round(wCurrent.targetWords || 1600))),
          lengthMode: wCurrent.lengthMode || "auto",
          toneMode: wCurrent.toneMode || "auto",
          includeWebResearch: true,
          refreshSource: wCurrent.briefMode === "refresh" ? wCurrent.refreshSource : undefined,
          ...(wCurrent.studioWebsite?.id ? { siteId: wCurrent.studioWebsite.id } : {}),
          ...(wCurrent.humanEdge?.excludedVaultAssetIds?.length
            ? { excludedVaultAssetIds: wCurrent.humanEdge.excludedVaultAssetIds.slice(0, 50) }
            : {}),
        }),
      });
      const json = await res.json().catch(() => null);
      if (ticket !== epoch()) return false;
      if (!res.ok || !json?.ok || !json.packet) {
        throw new Error("Research unavailable");
      }
      if (json.packet) {
        const packet = json.packet as ResearchPacket;
        update((now) => {
          const w = workspace(now);
          const mergedRefs = [...w.references];
          for (const ext of packet.externalLinks || []) {
            const validUrl = safeUrl(ext.url);
            if (validUrl && !mergedRefs.some((r) => r.url === validUrl)) {
              const richText = ext.snippet || "";
              mergedRefs.push({
                id: id(),
                url: validUrl,
                title: ext.title || validUrl,
                text: richText,
              });
            }
          }
          const isLive =
            packet.researchMode === "live-google-grounding" ||
            packet.researchMode === "live-serp-api";
          const nextTargetWords =
            w.lengthMode !== "custom" && packet.briefContract
              ? packet.briefContract.recommendedTargetWords
              : w.targetWords;
          const foundInternalLinks = (packet.internalLinks || []).map((l) => ({
            id: id(), anchorText: l.anchorText || l.title, targetTitle: l.title,
            targetUrl: l.url, category: "pillar-guide" as const,
          }));
          return {
            ...now,
            brandSiteUrl: w.studioWebsite?.url || targetSite || now.brandSiteUrl || packet.siteScanned || "",
            keywordCluster: {
              ...now.keywordCluster,
              primaryKeyword:
                now.keywordCluster.primaryKeyword || packet.primaryKeyword || "",
              secondaryKeywords: now.keywordCluster.secondaryKeywords.length
                ? now.keywordCluster.secondaryKeywords
                : packet.secondaryKeywords || [],
              lsiEntities: now.keywordCluster.lsiEntities.length
                ? now.keywordCluster.lsiEntities
                : packet.lsiEntities || [],
            },
            internalLinks: w.studioWebsite
              ? mergeStudioInternalLinks(w.studioWebsite.url, foundInternalLinks, now.internalLinks)
              : foundInternalLinks,
            writerWorkspace: {
              ...w,
              targetWords: nextTargetWords,
              research: packet,
              references: mergedRefs.slice(0, 10),
              run: {
                ...w.run,
                stages: buildStageList(w.run.stages, {
                  analyze: {
                    status: "done",
                    detail: packet.briefContract
                      ? `${packet.briefContract.archetypeLabel} · ${packet.briefContract.nicheLabel}`
                      : packet.searchIntent,
                  },
                  keywords: {
                    status: "done",
                    detail: `${packet.secondaryKeywords.length} related keywords`,
                  },
                  web_research: {
                    status: isLive ? "done" : packet.externalLinks.length ? "done" : "skipped",
                    detail: isLive
                      ? `${packet.externalLinks.length} live web sources · ${(packet.evidencePassages || []).length} passages`
                      : packet.externalLinks.length
                        ? `${packet.externalLinks.length} public fallback refs (verify facts)`
                        : "Brief-only mode (no live web search)",
                  },
                  internal_links: {
                    status: targetSite ? "done" : "skipped",
                    detail: targetSite ? `${packet.internalLinks.length} site links indexed` : "No website supplied",
                  },
                }),
              },
            },
          };
        });
        await save(current.current);
      }
    } catch (error) {
      if (ticket !== epoch()) return false;
      if (strict) throw error;
      status({
        stages: buildStageList(workspace(current.current).run.stages, {
          analyze: { status: "done", detail: "Brief parsed" },
          keywords: { status: "done", detail: "Focus keyword active" },
          web_research: { status: "skipped", detail: "Offline fallback" },
          internal_links: { status: "skipped", detail: "Offline fallback" },
        }),
      });
    }
    return true;
  };

  const runPlanStep = async (
    abort: AbortController,
    ticket: number,
    pid: string,
  ) => {
    const p = current.current,
      fingerprint = inputRevision(p),
      revision = articleRevision(p);
    status({
      status: "planning",
      inputHash: fingerprint,
      error: undefined,
      completed: [],
      stage: "serp_meta",
      stageLabel: "Designing SERP titles, featured banner & semantic outline...",
      stages: buildStageList(workspace(p).run.stages, {
        analyze: { status: "done" },
        keywords: { status: "done" },
        serp_meta: { status: "active", detail: "Generating 4 title & 3 description options" },
        featured_image: { status: "active", detail: "Preparing 16:9 horizontal hero" },
        outline: { status: "active", detail: "Structuring H2/H3 flow & AEO box" },
      }),
    });
    const wPlan = workspace(p);
    const tierPolicy = wPlan.planTier ? getStudioPlanPolicy(wPlan.planTier) : null;
    const rawSupplied = p.sections.length
      ? generationContext(p).outline
      : parseBrief(p.rawUserBriefOrSourceText).outline;
    const supplied = tierPolicy && rawSupplied.length > tierPolicy.limits.maxArticleSections
      ? [
          ...rawSupplied.slice(0, Math.max(1, tierPolicy.limits.maxArticleSections - 1)),
          rawSupplied[rawSupplied.length - 1]!,
        ]
      : rawSupplied;
    const res = await requestWithAutoRetry(
      transport,
      retries,
      p,
      "plan",
      abort.signal,
      {
        outline: supplied,
        ...(wPlan.research?.vaultOutlineBlock
          ? { vaultContextBlock: wPlan.research.vaultOutlineBlock.slice(0, 4800) }
          : {}),
        ...(tierPolicy
          ? {
              maxSections: tierPolicy.limits.maxArticleSections,
              maxSubheadingsPerSection: tierPolicy.limits.maxSubheadingsPerSection,
              tierWordsMin: tierPolicy.limits.articleWordsMin,
              tierWordsMax: tierPolicy.limits.articleWordsMax,
              tierWordsSoftCeiling: tierPolicy.limits.articleWordsSoftCeiling,
            }
          : {}),
      },
      (nextAttempt, total) => {
        status({
          stageLabel: `Retrying automatically (attempt ${nextAttempt}/${total})...`,
          error: undefined,
        });
      },
    );
    if (ticket !== epoch()) return false;
    if (!canApplyResponse(current.current, pid, fingerprint, revision))
      throw new Error(
        "Your brief or article changed while planning. The response was left unapplied; review your changes and retry.",
      );
    const planPayload = res.data as Plan;
    const next = applyPlan(current.current, planPayload, supplied);
    const wApplied = workspace(next);
    const appliedTierPolicy = wApplied.planTier ? getStudioPlanPolicy(wApplied.planTier) : null;
    if (appliedTierPolicy) {
      const cap = appliedTierPolicy.limits.maxArticleSections;
      const subCap = appliedTierPolicy.limits.maxSubheadingsPerSection;
      if (next.sections.length > cap) {
        next.sections = [
          ...next.sections.slice(0, Math.max(1, cap - 1)),
          next.sections[next.sections.length - 1]!,
        ];
      }
      next.sections = next.sections.map((s) => ({
        ...s,
        subHeadings: s.subHeadings.slice(0, subCap),
      }));
    }
    const rawPlanWordTarget =
      wApplied.lengthMode !== "custom" && wApplied.research?.briefContract
        ? wApplied.research.briefContract.recommendedTargetWords
        : wApplied.targetWords;
    const planWordTarget = appliedTierPolicy
      ? Math.max(
          appliedTierPolicy.limits.articleWordsMin,
          Math.min(appliedTierPolicy.limits.articleWordsMax, rawPlanWordTarget),
        )
      : rawPlanWordTarget;
    next.sections = allocateRoleWeightedSectionBudgets(
      next.sections,
      planWordTarget,
    );
    const wNext = workspace(next);
    const banner = defaultFeaturedBanner(next);
    const bannerAltCheck = evaluateAltText(banner.altText, banner.headline);
    const withMeta = patchWorkspace(next, {
      serpTitles: planPayload.titles,
      quickAnswerBox: planPayload.introduction || next.metaPack.aeoDirectAnswer50Words,
      featuredBanner: {
        ...banner,
        altScore: bannerAltCheck.score,
        altVerdict: bannerAltCheck.verdict,
      },
      run: {
        ...wNext.run,
        stage: "sections",
        stageLabel: `Outlined ${next.sections.length} sections — starting section writer...`,
        stages: buildStageList(wNext.run.stages, {
          serp_meta: { status: "done", detail: `${planPayload.titles.length} title variations` },
          featured_image: { status: "done", detail: "1200×630 banner drafted" },
          outline: { status: "done", detail: `${next.sections.length} sections` },
        }),
      },
    });
    update(withMeta);
    await save(current.current);
    return true;
  };

  const runDraftStep = async (abort: AbortController, ticket: number, limit?: number) => {
    update((now) => ({
      ...now,
      sections: now.sections.map((s) => ({
        ...s,
        h2Text: s.h2Text.trim(),
        subHeadings: s.subHeadings
          .map((h) => ({ ...h, h3Text: h.h3Text.trim() }))
          .filter((h) => h.h3Text),
      })),
    }));
    const fingerprint = inputRevision(current.current);
    status({
      status: "drafting",
      inputHash: fingerprint,
      error: undefined,
      stage: "sections",
      stageLabel: "Writing sections & designing inline infographics...",
      stages: buildStageList(workspace(current.current).run.stages, {
        sections: { status: "active", detail: `${current.current.sections.length - pendingSections(current.current).length} / ${current.current.sections.length} sections` },
      }),
      completed: current.current.sections
        .filter(
          (s) =>
            s.bodyMarkdown.trim() ||
            s.subHeadings.some((h) => h.bodyMarkdown.trim()),
        )
        .map((s) => s.id),
    });
    await draftPendingSections({
      limit,
      get: () => current.current,
      commit: update,
      save,
      signal: abort.signal,
      active: () => ticket === epoch(),
      request: (p, section, previousEnding) => {
        const wNow = workspace(p);
        const secIdx = Math.max(0, p.sections.findIndex((x) => x.id === section.id));
        const livePersistedLinks = p.sections
          .filter((ps) => ps.id !== section.id)
          .flatMap((ps) =>
            [...bodyOf(ps).matchAll(/(?<!!)\[[^\]]+\]\((https?:\/\/[^)]+)\)/g)].flatMap(
              (match) => [match[1], normalizeUrlKey(match[1])],
            ),
          );
        const alreadyPlacedImageUrls = Array.from(
          new Set(
            p.sections
              .filter((ps) => ps.id !== section.id)
              .flatMap((ps) =>
                [...bodyOf(ps).matchAll(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g)].map((m) =>
                  m[1]!.trim(),
                ),
              ),
          ),
        );
        const usedInternalUrls = new Set(livePersistedLinks);
        const usedExternalUrls = new Set(livePersistedLinks);

        const projectInternal = p.internalLinks.map((link) => ({
          url: link.targetUrl, title: link.targetTitle || link.anchorText,
          anchorText: link.anchorText, sourceKind: "internal" as const,
        }));
        const siteResearchLinks = wNow.research?.internalLinks || [];
        const scopedUrl = wNow.studioWebsite?.url;
        const researchInternal = (
          scopedUrl
            ? [...siteResearchLinks, ...projectInternal].filter((item, index, links) =>
                writerSiteContains(scopedUrl, item.url) && links.findIndex((other) => other.url === item.url) === index)
            : siteResearchLinks.length ? siteResearchLinks : projectInternal
        ).filter(
          (item) =>
            !usedInternalUrls.has(item.url) &&
            !usedInternalUrls.has(normalizeUrlKey(item.url)),
        );
        const researchExternal = (wNow.research?.externalLinks || []).filter(
          (item) =>
            !usedExternalUrls.has(item.url) &&
            !usedExternalUrls.has(normalizeUrlKey(item.url)),
        );
        const sectionExternalPolicy = inferWorkspaceExternalPolicy({
          archetype: wNow.research?.briefContract?.archetype,
          topic: `${p.keywordCluster.primaryKeyword} ${p.projectTitle}`,
        });

        // Internal Linking Only: live SERP research stays active for 2026 facts & NLP terms,
        // while automatic external third-party link injection is disabled by product policy.
        const rawSectionLinks = matchSectionLinksByCapability({
          sectionHeading: section.h2Text,
          subheadings: section.subHeadings.map((h) => h.h3Text),
          topicText: `${p.keywordCluster.primaryKeyword} ${p.rawUserBriefOrSourceText.slice(0, 400)}`,
          internalPool: researchInternal,
          externalPool: [],
          usedInternalUrls,
          usedExternalUrls,
          externalPolicy: sectionExternalPolicy,
        });
        const sectionLinks = rawSectionLinks.filter((matched) => {
          const norm = normalizeUrlKey(matched.url);
          if (matched.kind === "internal") {
            return !usedInternalUrls.has(matched.url) && !usedInternalUrls.has(norm);
          }
          return !usedExternalUrls.has(matched.url) && !usedExternalUrls.has(norm);
        });

        const openingStyles = [
          "Open with a direct, plain-language explanation of the core mechanism or decision.",
          "Open with a concrete real-world scenario or operational trade-off readers actually face.",
          "Open by clarifying an important distinction or common mistake before explaining what works.",
          "Open directly with the first actionable premise and why sequence matters.",
          "Open with a verified technical or practical cause-and-effect observation.",
        ];
        const priorSecs = p.sections
          .slice(0, secIdx)
          .filter((ps) => ps.bodyMarkdown.trim() || ps.subHeadings.some((h) => h.bodyMarkdown.trim()))
          .map((ps) => {
            const fullSecText = [
              ps.bodyMarkdown,
              ...ps.subHeadings.map((h) => `${h.h3Text}\n${h.bodyMarkdown}`),
            ]
              .filter(Boolean)
              .join("\n");
            // Match prose hyperlinks ONLY — exclude Markdown images `![alt](url)` so long
            // WCAG image alt text & storage URLs never pollute anchor tracking or trip validation.
            const linkMatches = Array.from(
              fullSecText.matchAll(/(?<!!)\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g),
            );
            const linksInserted = linkMatches
              .map((m) => m[2].trim().slice(0, 1480))
              .filter(Boolean)
              .slice(0, 6);
            const anchorsUsed = linkMatches
              .map((m) => m[1].trim().slice(0, 220))
              .filter(Boolean)
              .slice(0, 6);
            // Capture the opening 4 words of each sentence containing a link so later sections
            // never repeat the same transition stem ("For teams...", "For example...", etc.).
            const linkLeadIns = Array.from(
              new Set(
                fullSecText
                  .split(/(?<=[.!?])\s+|\n+/)
                  .filter((sent) => /(?<!!)\[[^\]]+\]\(https?:\/\/[^)]+\)/.test(sent))
                  .map((sent) =>
                    sent
                      .replace(/^[#>*\-\d.\s]+/, "")
                      .replace(/(?<!!)\[([^\]]+)\]\([^)]+\)/g, "$1")
                      .trim()
                      .split(/\s+/)
                      .slice(0, 4)
                      .join(" ")
                      .slice(0, 120),
                  )
                  .filter((lead) => lead.length >= 6),
              ),
            ).slice(0, 6);
            const rawBody = fullSecText
              .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
              .replace(/[#*_`>]/g, "")
              .replace(/\s+/g, " ")
              .trim();
            const firstSent = rawBody.match(/^[^.!?]{12,240}[.!?]/)?.[0] || rawBody.slice(0, 180);
            return {
              heading: (ps.h2Text || "Section").trim().slice(0, 235),
              openingSentence: firstSent.slice(0, 280),
              summary: rawBody.slice(0, 360),
              coveredConcepts: ps.subHeadings
                .map((h) => h.h3Text.trim().slice(0, 140))
                .filter(Boolean)
                .slice(0, 5),
              linksInserted,
              anchorsUsed,
              ...(linkLeadIns.length ? { linkLeadIns } : {}),
            };
          })
          .slice(0, 12);

        const contract = wNow.research?.briefContract;
        const siteDna = wNow.research?.siteEditorialDna;
        const hasDownloadables = siteDna?.hasDownloadableAssets === true;
        const isLastSection = p.sections.length >= 3 && secIdx === p.sections.length - 1;
        const isTechnicalNiche =
          contract?.niche === "seo-marketing" || contract?.niche === "software-dev";
        const secLower = `${section.h2Text} ${section.subHeadings.map((h) => h.h3Text).join(" ")}`.toLowerCase();
        // NEVER inject body-section asset directives (schemas, checklists, worked examples) into the closing section!
        const sectionAssetDirective = isLastSection
          ? ""
          : contract
            ? /\b(workflow|step|prompt|export|diagnos|setup|audit|how to)\b/i.test(secLower)
              ? isTechnicalNiche
                ? `Present structured inputs, metrics, or field mappings as a clean 2–4 column Markdown table or crisp bullet list (NEVER dump raw comma-separated CSV strings).`
                : hasDownloadables
                  ? `Provide clear step-by-step actions and an inline worked example tailored to the reader.`
                  : `Provide clear step-by-step actions and a practical inline example or checklist — NEVER invent fake downloadable Excel/PDF templates or external platform links.`
              : /\b(matrix|compare|decision|merge|vs\.|trade|keep)\b/i.test(secLower)
                ? `Include explicit decision criteria and a worked counterexample showing when NOT to act or which option does not fit.`
                : /\b(checklist|verify|monitor|measure)\b/i.test(secLower)
                  ? `Provide a verifiable pre/post check so readers can confirm they met every requirement.`
                  : contract.requiredAssets[secIdx % contract.requiredAssets.length] || ""
            : "";

        const primaryKwLower = p.keywordCluster.primaryKeyword.trim().toLowerCase();
        const writtenBefore = [
          p.metaPack.aeoDirectAnswer50Words,
          ...p.sections.slice(0, secIdx).map((s) => `${s.h2Text}\n${s.bodyMarkdown}\n${s.subHeadings.map((h) => `${h.h3Text}\n${h.bodyMarkdown}`).join("\n")}`),
        ]
          .join("\n")
          .toLowerCase();
        let primaryKeywordUsesSoFar = 0;
        if (primaryKwLower.length >= 3) {
          let idx = 0;
          while ((idx = writtenBefore.indexOf(primaryKwLower, idx)) !== -1) {
            primaryKeywordUsesSoFar++;
            idx += primaryKwLower.length;
          }
        }

        const sectionTierPolicy = wNow.planTier ? getStudioPlanPolicy(wNow.planTier) : null;
        const wordsWrittenSoFar = writtenBefore
          .trim()
          .split(/\s+/)
          .filter(Boolean).length;
        return requestWithAutoRetry(
          transport,
          retries,
          p,
          "section",
          abort.signal,
          {
            section: {
              id: (section.id || "sec").slice(0, 96),
              heading: (section.h2Text || "Section").trim().slice(0, 235),
              subheadings: section.subHeadings
                .map((h) => h.h3Text.trim().slice(0, 235))
                .filter(Boolean)
                .slice(0, 8),
              words: Math.max(120, Math.min(1800, Math.round(section.targetWordCount || 300))),
            },
            wordsWrittenSoFar,
            ...(sectionTierPolicy
              ? {
                  maxSections: sectionTierPolicy.limits.maxArticleSections,
                  maxSubheadingsPerSection: sectionTierPolicy.limits.maxSubheadingsPerSection,
                  tierWordsMin: sectionTierPolicy.limits.articleWordsMin,
                  tierWordsMax: sectionTierPolicy.limits.articleWordsMax,
                  tierWordsSoftCeiling: sectionTierPolicy.limits.articleWordsSoftCeiling,
                }
              : {}),
            previousEnding: (previousEnding || "").slice(0, 1100),
            verifiedLinks: sectionLinks.slice(0, 20),
            priorSections: priorSecs,
            ...(alreadyPlacedImageUrls.length ? { usedImageUrls: alreadyPlacedImageUrls.slice(0, 20) } : {}),
            ...(secIdx === 0
              ? {
                  introduction: (
                    p.metaPack.aeoDirectAnswer50Words ||
                    wNow.quickAnswerBox ||
                    ""
                  ).slice(0, 2500),
                }
              : {}),
            openingStyle: openingStyles[secIdx % openingStyles.length]!,
            primaryKeywordUsesSoFar,
            sectionAssetDirective,
          },
          (nextAttempt, total) => {
            status({
              stageLabel: `Retrying automatically (attempt ${nextAttempt}/${total})...`,
              error: undefined,
            });
          },
        );
      },
    });
    if (ticket === epoch() && !pendingSections(current.current).length) {
      const linkSanitized = sanitizeProjectInternalLinks(current.current);
      let sectionsMutated = linkSanitized.strippedCount > 0;
      const nextSections = linkSanitized.sections.map((s) => ({ ...s }));

      // Silent End-of-Article Cutoff Gate: verify the final section finishes cleanly
      // (complete sentence punctuation, no dangling Step 1, no unclosed fence).
      // If truncated, trigger ONE targeted continuation of only the unfinished final fragment.
      if (nextSections.length > 0 && !abort.signal.aborted) {
        const lastIdx = nextSections.length - 1;
        const lastSec = nextSections[lastIdx]!;
        const targetSub = lastSec.subHeadings.length
          ? lastSec.subHeadings[lastSec.subHeadings.length - 1]!
          : null;
        const closingMd = (targetSub ? targetSub.bodyMarkdown : lastSec.bodyMarkdown) || "";
        const cutoff = detectTruncatedEnding(closingMd);
        if (cutoff.truncated && closingMd.trim().length > 20) {
          try {
            const cont = await requestWithAutoRetry(
              transport,
              false,
              current.current,
              "rewrite",
              abort.signal,
              {
                selection: closingMd.slice(-900),
                instruction:
                  "Complete this unfinished closing fragment cleanly so it ends with a complete, actionable concluding sentence. Preserve all existing facts, links, and tone. Return only the completed closing text.",
              },
            );
            const completedText = String(cont?.data?.text || "").trim();
            if (completedText.length >= closingMd.slice(-900).length) {
              const lintedCont = lintSectionMarkdown(completedText, {
                niche: workspace(current.current).research?.briefContract?.niche,
                topic: current.current.keywordCluster.primaryKeyword,
                isLastSection: true,
                siteHasDownloadables:
                  workspace(current.current).research?.siteEditorialDna?.hasDownloadableAssets,
              }).markdown;
              const prefix =
                closingMd.length > 900 ? closingMd.slice(0, closingMd.length - 900) : "";
              if (targetSub) {
                const subs = lastSec.subHeadings.map((h) => ({ ...h }));
                subs[subs.length - 1] = { ...targetSub, bodyMarkdown: `${prefix}${lintedCont}`.trim() };
                lastSec.subHeadings = subs;
              } else {
                lastSec.bodyMarkdown = `${prefix}${lintedCont}`.trim();
              }
              sectionsMutated = true;
            }
          } catch {
            // Non-fatal: keep existing closing draft if continuation fails
          }
        }
      }

      // Single-Pass Lightweight Final Proofreader (zero retry loops, fail-open):
      // Defaults to CLEAN; applies up to 3 surgical verbatim micro-patches for objective defects only.
      if (nextSections.length > 0 && !abort.signal.aborted) {
        try {
          const siteDna = workspace(current.current).research?.siteEditorialDna;
          const rawSiteOrigin = (
            workspace(current.current).studioWebsite?.url ||
            current.current.brandSiteUrl ||
            ""
          ).trim();
          const homepageFallbackUrl = rawSiteOrigin
            ? `${rawSiteOrigin.replace(/\/+$/, "")}/`
            : undefined;
          const resolvedClosingCtaUrl = siteDna?.primaryCtaUrl || homepageFallbackUrl;
          const resolvedClosingCtaLabel =
            siteDna?.primaryCtaLabel ||
            workspace(current.current).studioWebsite?.brandName ||
            "Contact our team";
          const proofRes = await requestWithAutoRetry(
            transport,
            false,
            current.current,
            "proofread",
            abort.signal,
            {
              proofreadSections: nextSections.map((s) => ({
                heading: s.h2Text,
                bodyMarkdown: bodyOf(s),
              })),
              ...(resolvedClosingCtaUrl
                ? {
                    primaryCtaUrl: resolvedClosingCtaUrl,
                    primaryCtaLabel: resolvedClosingCtaLabel,
                  }
                : {}),
              siteHasDownloadables: siteDna?.hasDownloadableAssets,
            },
          );
          const patchedSections = proofRes?.data?.sections as
            | Array<{ heading: string; bodyMarkdown: string }>
            | undefined;
          if (
            proofRes?.data?.status === "patched" &&
            Array.isArray(patchedSections) &&
            patchedSections.length === nextSections.length
          ) {
            for (let i = 0; i < nextSections.length; i++) {
              const patchedMd = patchedSections[i]?.bodyMarkdown;
              if (patchedMd && patchedMd !== bodyOf(nextSections[i]!)) {
                nextSections[i] = setSectionBody(nextSections[i]!, patchedMd);
                sectionsMutated = true;
              }
            }
          }
        } catch {
          // Fail-open cleanly: never block completion if proofreader errors or times out
        }
      }

      // Article-wide editorial callout cap: keep at most 2 callouts across the entire article
      // (zero in closing section) so every section does not end with a repetitive Key Takeaway box.
      if (nextSections.length >= 3) {
        const capped = capArticleBlockquotes(
          nextSections.map((s) => bodyOf(s)),
          2,
        );
        if (capped.demotedCount > 0) {
          for (let i = 0; i < nextSections.length; i++) {
            const nextMd = capped.sections[i];
            if (nextMd !== undefined && nextMd !== bodyOf(nextSections[i]!)) {
              nextSections[i] = setSectionBody(nextSections[i]!, nextMd);
              sectionsMutated = true;
            }
          }
        }
      }

      // Article-wide proof image deduplication: keep each uploaded/Vault image URL at most ONCE
      // in whichever single section has the strongest semantic match with that visual.
      if (nextSections.length >= 2) {
        const dedupImgs = deduplicateArticleImages(
          nextSections.map((s) => ({ heading: s.h2Text, bodyMarkdown: bodyOf(s) })),
        );
        if (dedupImgs.removedCount > 0) {
          for (let i = 0; i < nextSections.length; i++) {
            const nextMd = dedupImgs.sections[i];
            if (nextMd !== undefined && nextMd !== bodyOf(nextSections[i]!)) {
              nextSections[i] = setSectionBody(nextSections[i]!, nextMd);
              sectionsMutated = true;
            }
          }
        }
      }

      if (sectionsMutated) {
        update((now) => ({
          ...now,
          sections: nextSections,
        }));
      }
      status({
        stage: "infographics",
        stageLabel: "Scoring readability, alt texts & social distribution kit...",
        stages: buildStageList(workspace(current.current).run.stages, {
          sections: {
            status: "done",
            detail: `${current.current.sections.length} sections written`,
          },
          infographics: { status: "done", detail: "Section visuals synchronized" },
          readability_eeat: { status: "active", detail: "Generating FAQs & alt texts" },
          social_video: { status: "active", detail: "Adapting 9 social & video angles" },
        }),
      });
      if (sectionsMutated) {
        await save(current.current);
      }
    }
  };

  const runEnrichmentStep = async (abort: AbortController, ticket: number, strict = false) => {
    const initialP = current.current;
    const mode = workspace(initialP).research?.researchMode || "brief-only";
    const researchStatus =
      mode === "live-google-grounding" || mode === "live-serp-api"
        ? ("live-verified" as const)
        : mode === "public-reference"
          ? ("partial-web" as const)
          : ("brief-only" as const);
    const hasPending = initialP.sections.some(
      (s) =>
        !s.bodyMarkdown.trim() &&
        !s.subHeadings.some((h) => h.bodyMarkdown.trim()),
    );
    const draftStatus = hasPending ? ("partial" as const) : ("complete" as const);

    // Small pacing delay before enrichment so section_drafts & enrichment never collide on burst limits
    if (retries) {
      await new Promise((r) => setTimeout(r, 400));
      abort.signal.throwIfAborted();
      if (ticket !== epoch()) return;
    }

    // Whole-article factual verification & surgical auto-repair across 100% of sections (no 14k slicing!)
    const preLinkSanitize = sanitizeProjectInternalLinks(initialP);
    const projectForAudit =
      preLinkSanitize.strippedCount > 0
        ? { ...initialP, sections: preLinkSanitize.sections }
        : initialP;
    const auditResult = auditAndRepairArticleFactualIntegrity({
      project: projectForAudit,
      researchStatus,
      draftStatus,
      enrichmentStatus: "complete",
    });

    // Zero-LLM-Cost Deterministic Claim Verification Audit Gate:
    // Cross-checks quantitative claims against Brand Knowledge Vault, Expert Interview, and Research Ledger.
    const auditedSectionsForClaims =
      auditResult.repairedCount > 0 ? auditResult.updatedSections : projectForAudit.sections;
    const wAudit = workspace(projectForAudit);
    const claimAuditReport = auditArticleClaimsDeterministically({
      sections: auditedSectionsForClaims.map((sec) => ({
        heading: sec.h2Text,
        bodyMarkdown: bodyOf(sec),
      })),
      vaultEvidenceTexts: (wAudit.research?.vaultEvidenceChunks || []).map((c) => ({
        label: `Brand Vault: ${c.assetTitle}`,
        text: c.content,
      })),
      interviewAnswers: [
        ...(wAudit.humanEdge?.interviewQuestions || [])
          .filter((q) => (q.answer || "").trim().length >= 5)
          .map((q) => ({ label: `Expert Interview: ${q.label}`, text: q.answer || "" })),
        ...(wAudit.humanEdge?.realProofNote?.trim()
          ? [{ label: "Author Proof Note", text: wAudit.humanEdge.realProofNote }]
          : []),
        ...(wAudit.humanEdge?.personalTake?.trim()
          ? [{ label: "Author Directive", text: wAudit.humanEdge.personalTake }]
          : []),
        ...(wAudit.humanEdge?.articleAttachments || [])
          .filter((a) => a.textContent?.trim() || a.imageCaption?.trim())
          .map((a) => ({
            label: `Attachment: ${a.title}`,
            text: `${a.textContent || ""} ${a.imageCaption || ""}`.trim(),
          })),
      ],
      researchFacts: [
        ...(wAudit.research?.factLedger?.verifiedFacts || []).map((f) => ({
          label: f.sourceTitle || "Research Fact Ledger",
          text: `${f.fact} ${f.value || ""}`,
        })),
        ...(wAudit.research?.groundedSummary
          ? [{ label: "Live Research Summary", text: wAudit.research.groundedSummary }]
          : []),
        ...(wAudit.research?.evidencePassages || []).map((ev) => ({
          label: ev.sourceTitle || "Research Source",
          text: ev.claimOrFact,
        })),
      ],
    });

    if (auditResult.repairedCount > 0 || preLinkSanitize.strippedCount > 0) {
      update((now) => ({
        ...now,
        sections:
          auditResult.repairedCount > 0
            ? auditResult.updatedSections
            : preLinkSanitize.sections,
        writerWorkspace: {
          ...workspace(now),
          verificationLog: auditResult.report,
          claimAudit: claimAuditReport,
        },
      }));
    } else {
      update((now) => ({
        ...now,
        writerWorkspace: {
          ...workspace(now),
          verificationLog: auditResult.report,
          claimAudit: claimAuditReport,
        },
      }));
    }

    const p = current.current;
    try {
      const fullMd = articleMarkdown(p);
      // Build a compact heading+excerpt digest for enrichment (keeps request body tiny & 100% schema-safe)
      const enrichmentDigest = (() => {
        if (fullMd.length <= 3200) return fullMd;
        const lines = fullMd.split("\n");
        const out: string[] = [];
        let chars = 0;
        for (const line of lines) {
          const isHeading = /^#{1,3}\s+/.test(line.trim());
          const chunk = isHeading ? line.slice(0, 180) : line.slice(0, 220);
          if (chars + chunk.length > 3100 && !isHeading) continue;
          out.push(chunk);
          chars += chunk.length + 1;
          if (chars >= 3200) break;
        }
        return out.join("\n").slice(0, 3200);
      })();
      const res = await requestWithAutoRetry(
        transport,
        retries,
        p,
        "enrichment",
        abort.signal,
        {
          selection: enrichmentDigest,
          // Enrichment only uses keyword, audience, tone, language, brandName, factLedger, outline & selection.
          // Stripping heavy section-only fields guarantees zero 422 payload/length rejections on long articles.
          sources: [],
          verifiedLinks: [],
          researchSummary: "",
          briefContractSummary: "",
          declaredCompetitorDomains: [],
          priorSections: [],
        },
        (nextAttempt, total) => {
          status({
            stageLabel: `Retrying automatically (attempt ${nextAttempt}/${total})...`,
            error: undefined,
          });
        },
      );
      if (ticket !== epoch()) return;
      const data = res.data as {
        quickAnswer50Words?: string;
        featuredBanner?: {
          headline: string;
          subheadline: string;
          badge: string;
          altText: string;
        };
        faqs?: Array<{ question: string; answer: string }>;
        sectionAltTexts?: Array<{ heading: string; altText: string }>;
        socialPack?: {
          hook: string;
          keyTakeaway: string;
          discussionPrompt: string;
          thumbnailHeadline: string;
          shortVideoScript: string;
          youtubeLongOutline: string;
        };
      };
      update((now) => {
        const w = workspace(now);
        const rev = articleRevision(now);
        const bannerAlt =
          data.featuredBanner?.altText || defaultFeaturedBanner(now).altText;
        const altEval = evaluateAltText(
          bannerAlt,
          data.featuredBanner?.headline || now.metaPack.h1Title,
        );
        const sectionAltTexts = { ...(w.sectionAltTexts || {}) };
        const updatedSections = now.sections.map((sec) => {
          const match = data.sectionAltTexts?.find(
            (x) => x.heading.toLowerCase() === sec.h2Text.toLowerCase(),
          );
          const candidateAlt =
            match?.altText ||
            sec.infographicConfig.altText ||
            `Visual diagram illustrating ${sec.h2Text}`;
          const secEval = evaluateAltText(candidateAlt, sec.h2Text);
          sectionAltTexts[sec.id] = {
            altText: candidateAlt,
            score: secEval.score,
            verdict: secEval.verdict,
          };
          return {
            ...sec,
            infographicConfig: {
              ...sec.infographicConfig,
              altText: candidateAlt,
            },
          };
        });

        const nextSocial = { ...w.social };
        if (data.socialPack?.hook && !nextSocial.X?.caption) {
          nextSocial.X = {
            ...(nextSocial.X || {}),
            headline: now.metaPack.h1Title || now.projectTitle,
            caption: `${data.socialPack.hook}\n\n${data.socialPack.keyTakeaway}`,
            sourceRevision: rev,
          };
        }
        if (data.socialPack?.discussionPrompt && !nextSocial.LinkedIn?.caption) {
          nextSocial.LinkedIn = {
            ...(nextSocial.LinkedIn || {}),
            headline: now.metaPack.h1Title || now.projectTitle,
            caption: `${data.socialPack.keyTakeaway}\n\n${data.socialPack.discussionPrompt}`,
            sourceRevision: rev,
          };
        }
        if (data.socialPack?.hook && !nextSocial.Instagram?.caption) {
          nextSocial.Instagram = {
            ...(nextSocial.Instagram || {}),
            headline:
              data.socialPack.thumbnailHeadline ||
              now.metaPack.h1Title ||
              now.projectTitle,
            body: data.socialPack.keyTakeaway,
            caption: `${data.socialPack.hook}\n\n${data.socialPack.keyTakeaway}\n\n${data.socialPack.discussionPrompt}`,
            sourceRevision: rev,
          };
        }
        if (data.socialPack?.hook && !nextSocial.Facebook?.caption) {
          nextSocial.Facebook = {
            ...(nextSocial.Facebook || {}),
            headline:
              data.socialPack.thumbnailHeadline ||
              now.metaPack.h1Title ||
              now.projectTitle,
            body: data.socialPack.keyTakeaway,
            caption: `${data.socialPack.hook}\n\n${data.socialPack.keyTakeaway}\n\n${data.socialPack.discussionPrompt}`,
            sourceRevision: rev,
          };
        }

        const existingBanner = w.featuredBanner;
        const baseBanner = defaultFeaturedBanner(now);
        const preservedAltText =
          existingBanner?.altText?.trim() &&
          !/^Editorial featured banner illustrating/i.test(existingBanner.altText)
            ? existingBanner.altText
            : bannerAlt;

        const mergedFaqs = (() => {
          const fromAi = (data.faqs || [])
            .filter((f) => f.question?.trim() && f.answer?.trim())
            .map((f) => ({
              id: id(),
              question: f.question.trim(),
              answer: f.answer.trim(),
            }));
          const base = fromAi.length ? fromAi : now.faqs;
          if (base.length >= 3) return base;
          return synthesizeGroundedFaqs({ ...now, faqs: base, sections: updatedSections }, 4);
        })();

        return {
          ...now,
          sections: updatedSections,
          metaPack: {
            ...now.metaPack,
            aeoDirectAnswer50Words:
              data.quickAnswer50Words || now.metaPack.aeoDirectAnswer50Words,
          },
          faqs: mergedFaqs,
          writerWorkspace: {
            ...w,
            studioUnlocked: true,
            quickAnswerBox: data.quickAnswer50Words || w.quickAnswerBox,
            featuredBanner: {
              ...baseBanner,
              headline:
                existingBanner?.headline?.trim()
                  ? existingBanner.headline
                  : data.featuredBanner?.headline || baseBanner.headline,
              subheadline:
                existingBanner?.subheadline?.trim()
                  ? existingBanner.subheadline
                  : data.featuredBanner?.subheadline || baseBanner.subheadline,
              badge:
                existingBanner?.badge?.trim()
                  ? existingBanner.badge
                  : data.featuredBanner?.badge || baseBanner.badge,
              altText: preservedAltText,
              altScore: altEval.score,
              altVerdict: altEval.verdict,
              sourceRevision: rev,
            },
            sectionAltTexts,
            social: nextSocial,
            videoScripts: data.socialPack
              ? {
                  thumbnailHeadline: data.socialPack.thumbnailHeadline,
                  shortForm: data.socialPack.shortVideoScript,
                  youtubeLong: data.socialPack.youtubeLongOutline,
                }
              : w.videoScripts,
            run: {
              ...w.run,
              status: "done",
              current: undefined,
              error: undefined,
              stage: "social_video",
              stageLabel:
                auditResult.repairedCount > 0
                  ? `Reviewed & repaired ${auditResult.repairedCount} factual check(s) — article ready for final human review.`
                  : auditResult.report.status === "needs-review"
                    ? "Draft ready — inspect flagged verification items in Brief & Log."
                    : "Reviewed draft complete — inspect Research Brief & Log before publishing.",
              stages: buildStageList(w.run.stages, {
                infographics: { status: "done", detail: "All visuals + WCAG alt text scored" },
                readability_eeat: {
                  status: "done",
                  detail: `${(auditResult.report.fullTextCharsAudited).toLocaleString()} chars audited · ${auditResult.repairedCount} auto-repairs · ${mergedFaqs.length} FAQs`,
                },
                social_video: { status: "done", detail: "All 9 channels + video ready" },
              }),
            },
          },
        };
      });
      await save(current.current);
    } catch (error) {
      if (ticket !== epoch()) return;
      if (strict) throw error;
      const errCode = (error as { errorCode?: string } | null)?.errorCode || "";
      const errMsg = error instanceof Error ? error.message : "";
      const isRateLimited =
        errCode === "RATE_LIMIT_429" || /\b429\b|rate.?limit/i.test(errMsg);
      const isTimedOut =
        errCode === "TIMEOUT" || /timed out|abort|timeout/i.test(errMsg);
      const enrichmentError = isRateLimited
        ? "AI provider rate limit delayed FAQs & social pack enrichment; your article and visuals were saved safely. Click Retry enrichment to populate FAQs & social angles."
        : isTimedOut
          ? "FAQs & social pack enrichment timed out; your article and visuals were saved safely. Click Retry enrichment to populate FAQs & social angles."
          : "FAQs & social pack enrichment could not finish; your article and visuals were saved safely. Click Retry enrichment to populate FAQs & social angles.";
      const failedAudit = auditAndRepairArticleFactualIntegrity({
        project: current.current,
        researchStatus,
        draftStatus,
        enrichmentStatus: "failed",
      });
      const doneProject = status({
        status: "done",
        current: undefined,
        error: enrichmentError,
        stage: "readability_eeat",
        stageLabel: isRateLimited
          ? "Draft saved & verified — enrichment rate-limited (ready to retry)."
          : "Draft saved & locally verified — enrichment incomplete (ready to retry).",
        stages: buildStageList(workspace(current.current).run.stages, {
          infographics: { status: "done", detail: "Section diagrams ready" },
          readability_eeat: {
            status: "done",
            detail: `${failedAudit.report.fullTextCharsAudited.toLocaleString()} chars audited · ${failedAudit.repairedCount} auto-repairs`,
          },
          social_video: { status: "skipped", detail: "Enrichment failed — using offline channel templates" },
        }),
      });
      const unlockedBase = patchWorkspace(
        {
          ...doneProject,
          sections:
            failedAudit.repairedCount > 0
              ? failedAudit.updatedSections
              : doneProject.sections,
        },
        {
          studioUnlocked: true,
          verificationLog: failedAudit.report,
          claimAudit: claimAuditReport,
        },
      );
      const linkChecked = sanitizeProjectInternalLinks(unlockedBase);
      const withSections =
        linkChecked.strippedCount > 0
          ? { ...unlockedBase, sections: linkChecked.sections }
          : unlockedBase;
      const unlocked =
        withSections.faqs.length < 3
          ? { ...withSections, faqs: synthesizeGroundedFaqs(withSections, 4) }
          : withSections;
      update(unlocked);
      await save(unlocked);
    }
  };

  return { status, runResearchStep, runPlanStep, runDraftStep, runEnrichmentStep };
}
