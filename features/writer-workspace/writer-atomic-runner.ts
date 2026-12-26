import { getStudioPlanPolicy } from "@/lib/billing/studio-plans";
import { withHardTimeout } from "@/lib/studio/writer-kv-resilience.server";
import {
  defaultFeaturedBanner,
  evaluateAltText,
  id,
  parseBriefDirectives,
  patchWorkspace,
  resolveCompetitorDomains,
  safeUrl,
  workspace,
} from "./model";
import { mergeStudioInternalLinks } from "./studio-website";
import type { PipelineStageId, PipelineStageRecord, Project, ResearchPacket } from "./types";
import { INITIAL_PIPELINE_STAGES, type WriterTransport } from "./writer-pipeline";

export type AtomicResearchSubStep =
  | "brief_policy"
  | "internal_links"
  | "web_research"
  | "keyword_intent";

function updateStageList(
  current: PipelineStageRecord[] | undefined,
  updates: Partial<Record<PipelineStageId, { status: PipelineStageRecord["status"]; detail?: string }>>,
): PipelineStageRecord[] {
  const base = current?.length ? current : INITIAL_PIPELINE_STAGES;
  return base.map((s) => (updates[s.id] ? { ...s, ...updates[s.id] } : s));
}

/**
 * Writer Engine V4 — Atomic Micro-Step Runner
 * Ensures strictly ONE stage box is `"active"` at a time and checkpoints immediately
 * after every atomic step into Durable Object storage.
 */
export function createAtomicRunner(
  store: {
    current: { current: Project };
    update: (patch: Project | ((project: Project) => Project)) => Project;
    save: (project: Project) => Promise<unknown>;
  },
  transport: WriterTransport,
  epoch: () => number,
  timeouts?: Partial<Record<AtomicResearchSubStep | "featured_image", number>>,
) {
  const { current, update, save } = store;

  const setStatus = (patch: Partial<ReturnType<typeof workspace>["run"]>) =>
    update((p) => patchWorkspace(p, { run: { ...workspace(p).run, ...patch } }));

  const runResearchSubStep = async (
    subStep: AtomicResearchSubStep,
    abort: AbortController,
    ticket: number,
  ): Promise<{ ok: boolean; provider?: string; cacheHit?: boolean }> => {
    const p = current.current;
    const directives = parseBriefDirectives(p.rawUserBriefOrSourceText);
    const wCurrent = workspace(p);
    const targetSite = (
      wCurrent.studioWebsite?.url ||
      directives.websiteUrl ||
      p.brandSiteUrl ||
      ""
    ).trim();

    const metaByStep: Record<
      AtomicResearchSubStep,
      { stageId: PipelineStageId; label: string; detail: string; timeoutMs: number }
    > = {
      brief_policy: {
        stageId: "analyze",
        label: "Classifying article format, niche policy & word budget...",
        detail: "Classifying format & niche policy",
        timeoutMs: timeouts?.brief_policy ?? 12_000,
      },
      internal_links: {
        stageId: "internal_links",
        label: targetSite
          ? `Scanning ${targetSite} for verified internal links...`
          : "Checking workspace internal link index...",
        detail: targetSite ? `Scanning ${targetSite}` : "No website supplied",
        timeoutMs: timeouts?.internal_links ?? 18_000,
      },
      web_research: {
        stageId: "web_research",
        label: "Gathering grounded web sources & authority references...",
        detail: "Gathering live grounded web sources",
        timeoutMs: timeouts?.web_research ?? 28_000,
      },
      keyword_intent: {
        stageId: "keywords",
        label: "Mapping primary keyword, search intent & LSI entities...",
        detail: "Mapping primary & LSI entities",
        timeoutMs: timeouts?.keyword_intent ?? 18_000,
      },
    };

    const meta = metaByStep[subStep];
    setStatus({
      status: "planning",
      stage: meta.stageId,
      stageLabel: meta.label,
      stages: updateStageList(wCurrent.run.stages, {
        [meta.stageId]: { status: "active", detail: meta.detail },
      }),
    });

    const stepAbort = new AbortController();
    const onParentAbort = () => stepAbort.abort(abort.signal.reason);
    abort.signal.addEventListener("abort", onParentAbort, { once: true });
    try {
      const { res, json } = await withHardTimeout(
        (async () => {
          const res = await transport("/api/writer-workspace/research-atomic", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: stepAbort.signal,
            body: JSON.stringify({
              requestId: id(),
              stage: subStep,
              existingPacket: wCurrent.research || undefined,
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
              tone: (wCurrent.toneMode === "custom" ? p.keywordCluster.toneOfVoice : "auto").slice(0, 180),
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
          return { res, json };
        })(),
        meta.timeoutMs,
        subStep,
      );
      if (ticket !== epoch()) return { ok: false };
      if (!res.ok || !json?.ok || !json.packet) {
        throw new Error(json?.error || `Atomic research stage "${subStep}" unavailable`);
      }

      const rawPacket = json.packet as ResearchPacket;
      const tierPolicy = wCurrent.planTier ? getStudioPlanPolicy(wCurrent.planTier) : null;
      const packet: ResearchPacket =
        tierPolicy && rawPacket.briefContract
          ? {
              ...rawPacket,
              briefContract: (() => {
                const bc = rawPacket.briefContract;
                const tierMin = tierPolicy.limits.articleWordsMin;
                const tierMax = tierPolicy.limits.articleWordsMax;
                const clampedRec = Math.max(tierMin, Math.min(tierMax, bc.recommendedTargetWords));
                const wasClamped = clampedRec !== bc.recommendedTargetWords || bc.targetWordsMax > tierMax;
                return {
                  ...bc,
                  targetWordsMin: wasClamped ? Math.max(600, Math.min(tierMin, clampedRec)) : bc.targetWordsMin,
                  targetWordsMax: wasClamped ? tierMax : bc.targetWordsMax,
                  recommendedTargetWords: clampedRec,
                  lengthRationale: wasClamped
                    ? `Scope-calibrated to your ${tierPolicy.label} plan (${tierMin.toLocaleString()}–${tierMax.toLocaleString()} words, up to ${tierPolicy.limits.maxArticleSections} sections) for a complete, publication-grade article.`
                    : bc.lengthRationale,
                };
              })(),
            }
          : rawPacket;
      update((now) => {
        const w = workspace(now);
        const mergedRefs = [...w.references];
        for (const ext of packet.externalLinks || []) {
          const validUrl = safeUrl(ext.url);
          if (validUrl && !mergedRefs.some((r) => r.url === validUrl)) {
            mergedRefs.push({
              id: id(),
              url: validUrl,
              title: ext.title || validUrl,
              text: ext.snippet || "",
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
          id: id(),
          anchorText: l.anchorText || l.title,
          targetTitle: l.title,
          targetUrl: l.url,
          category: "pillar-guide" as const,
        }));

        const donePatch: Partial<
          Record<PipelineStageId, { status: PipelineStageRecord["status"]; detail?: string }>
        > =
          subStep === "brief_policy"
            ? {
                analyze: {
                  status: "done",
                  detail: packet.briefContract
                    ? `${packet.briefContract.archetypeLabel} · ${packet.briefContract.nicheLabel}`
                    : packet.searchIntent,
                },
              }
            : subStep === "internal_links"
              ? {
                  internal_links: {
                    status: targetSite ? "done" : "skipped",
                    detail: targetSite
                      ? `${packet.internalLinks.length} site links indexed${json.cacheHit ? " · cached" : ""}`
                      : "No website supplied",
                  },
                }
              : subStep === "web_research"
                ? {
                    web_research: {
                      status: isLive || packet.externalLinks.length ? "done" : "skipped",
                      detail: isLive
                        ? `${packet.externalLinks.length} live web sources${json.cacheHit ? " · cached" : ""}`
                        : packet.externalLinks.length
                          ? `${packet.externalLinks.length} verified authority refs`
                          : "Brief-only mode",
                    },
                  }
                : {
                    keywords: {
                      status: "done",
                      detail: `${packet.secondaryKeywords.length} keywords · ${packet.lsiEntities.length} entities`,
                    },
                  };

        return {
          ...now,
          brandSiteUrl:
            w.studioWebsite?.url || targetSite || now.brandSiteUrl || packet.siteScanned || "",
          keywordCluster: {
            ...now.keywordCluster,
            primaryKeyword: now.keywordCluster.primaryKeyword || packet.primaryKeyword || "",
            secondaryKeywords: packet.secondaryKeywords?.length
              ? packet.secondaryKeywords
              : now.keywordCluster.secondaryKeywords,
            lsiEntities: packet.lsiEntities?.length
              ? packet.lsiEntities
              : now.keywordCluster.lsiEntities,
          },
          internalLinks:
            subStep === "internal_links" && foundInternalLinks.length
              ? w.studioWebsite
                ? mergeStudioInternalLinks(w.studioWebsite.url, foundInternalLinks, now.internalLinks)
                : foundInternalLinks
              : now.internalLinks,
          writerWorkspace: {
            ...w,
            targetWords: nextTargetWords,
            research: packet,
            references: mergedRefs.slice(0, 10),
            run: {
              ...w.run,
              stages: updateStageList(w.run.stages, donePatch),
            },
          },
        };
      });
      await save(current.current).catch(() => {});
      return { ok: true, provider: json.provider, cacheHit: Boolean(json.cacheHit) };
    } catch {
      stepAbort.abort();
      if (ticket !== epoch()) return { ok: false };
      setStatus({
        stages: updateStageList(workspace(current.current).run.stages, {
          [meta.stageId]: { status: "skipped", detail: "Degraded gracefully — continuing" },
        }),
      });
      await withHardTimeout(
        save(current.current),
        Math.min(2_000, meta.timeoutMs),
        `${subStep}_fallback_save`,
      ).catch(() => {});
      return { ok: true, provider: "graceful-skip", cacheHit: false };
    } finally {
      abort.signal.removeEventListener("abort", onParentAbort);
    }
  };

  const runFeaturedImageStep = async (abort: AbortController, ticket: number) => {
    const featuredTimeoutMs = timeouts?.featured_image ?? 12_000;
    const p = current.current;
    const w = workspace(p);
    setStatus({
      status: "planning",
      stage: "featured_image",
      stageLabel: "Composing 16:9 featured hero banner & WCAG alt text...",
      stages: updateStageList(w.run.stages, {
        featured_image: { status: "active", detail: "Composing 16:9 hero banner & alt text" },
      }),
    });

    try {
      await withHardTimeout(
        (async () => {
          abort.signal.throwIfAborted();
          const banner = w.featuredBanner?.headline ? w.featuredBanner : defaultFeaturedBanner(p);
          const altCheck = evaluateAltText(banner.altText, banner.headline);
          const updated = patchWorkspace(p, {
            featuredBanner: {
              ...banner,
              altScore: altCheck.score,
              altVerdict: altCheck.verdict,
            },
            run: {
              ...workspace(p).run,
              stage: "sections",
              stageLabel: "Featured banner ready — starting section-by-section writer...",
              stages: updateStageList(workspace(p).run.stages, {
                featured_image: {
                  status: "done",
                  detail: `1200×630 banner ready · Alt ${altCheck.score}/100`,
                },
              }),
            },
          });
          if (ticket !== epoch()) return;
          update(updated);
          await save(current.current);
        })(),
        featuredTimeoutMs,
        "featured_image",
      );
      return true;
    } catch {
      if (ticket !== epoch()) return false;
      const fallbackBanner = w.featuredBanner?.headline ? w.featuredBanner : defaultFeaturedBanner(p);
      update(
        patchWorkspace(current.current, {
          featuredBanner: fallbackBanner,
          run: {
            ...workspace(current.current).run,
            stage: "sections",
            stageLabel: "Fallback banner ready — starting section-by-section writer...",
            stages: updateStageList(workspace(current.current).run.stages, {
              featured_image: {
                status: "skipped",
                detail: "Fallback banner ready — continuing",
              },
            }),
          },
        }),
      );
      await withHardTimeout(
        save(current.current),
        Math.min(2_000, featuredTimeoutMs),
        "featured_image_fallback_save",
      ).catch(() => {});
      return true;
    }
  };

  return { runResearchSubStep, runFeaturedImageStep };
}
