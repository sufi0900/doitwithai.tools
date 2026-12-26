/**
 * Mega Pack Modular Handler — Blog Section Infographic Generator (/api/ai-tools/infographic-plan)
 * Isolated in its own module so other social/visual tools never bundle blog-infographic-studio.
 */
import { jsonResponse, registerPortableApiHandler } from "../starter-pack-runtime";
import { buildAllArticleSectionVisuals } from "@/lib/blog-infographic-studio/visual-brief";
import type { ArticleSourceSection } from "@/lib/blog-infographic-studio/article-source";

export function registerInfographicPlanHandler(): void {
  registerPortableApiHandler("/api/ai-tools/infographic-plan", async (body) => {
    const rawSections = Array.isArray(body.sections)
      ? (body.sections as ArticleSourceSection[])
      : [];
    const targetSectionIds = Array.isArray(body.targetSectionIds)
      ? (body.targetSectionIds as string[]).filter((s) => typeof s === "string")
      : [];
    const targetSet = targetSectionIds.length > 0 ? new Set(targetSectionIds) : null;
    const sections = targetSet
      ? rawSections.filter((s) => targetSet.has(s.id))
      : rawSections;

    const visuals = buildAllArticleSectionVisuals(sections, {
      sourceUrl: typeof body.sourceUrl === "string" ? body.sourceUrl : undefined,
      domain: typeof body.domain === "string" ? body.domain : undefined,
      articleTitle: typeof body.articleTitle === "string" ? body.articleTitle : undefined,
      baseConfig: body.baseConfig as never,
      brandTheme: body.brandTheme as never,
      includeUniversalOverview: false,
    });
    return jsonResponse({
      visuals,
      providerUsed: "deterministic-baseline",
      cached: false,
      ...(targetSectionIds.length ? { targetedSectionIds: targetSectionIds } : {}),
    });
  });
}
