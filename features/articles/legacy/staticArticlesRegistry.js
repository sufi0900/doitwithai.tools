// features/articles/legacy/staticArticlesRegistry.js
import {
  getMergedStaticArticlesMap as getBaseMergedStaticArticlesMap,
  CLUSTER_RELATED_SLUGS as BASE_CLUSTER_RELATED_SLUGS,
} from "./staticArticles";
import { howToChooseAiContentWriterArticle } from "./articles/howToChooseAiContentWriter";

const MODULAR_STATIC_ARTICLES = {
  "seo:how-to-choose-ai-content-writer": howToChooseAiContentWriterArticle,
};

export function getMergedStaticArticlesMap() {
  return {
    ...getBaseMergedStaticArticlesMap(),
    ...MODULAR_STATIC_ARTICLES,
  };
}

export function getStaticArticle(slug, schemaType = "seo") {
  if (!slug) return null;
  const allMap = getMergedStaticArticlesMap();
  const key = `${schemaType}:${slug}`;
  const doc = allMap[key];
  if (!doc) return null;
  return { ...doc, __source: "code-static" };
}

export function getStaticArticlesByType(schemaType = "seo") {
  const allMap = getMergedStaticArticlesMap();
  const types = Array.isArray(schemaType) ? schemaType : [schemaType];
  return Object.values(allMap)
    .filter((doc) => doc && types.includes(doc._type))
    .sort(
      (a, b) =>
        new Date(b.publishedAt || b._createdAt || 0).getTime() -
        new Date(a.publishedAt || a._createdAt || 0).getTime(),
    );
}

export function getStaticArticleSlugs(schemaType = "seo") {
  return getStaticArticlesByType(schemaType)
    .filter((doc) => doc?.slug?.current)
    .map((doc) => ({
      slug: doc.slug.current,
    }));
}

export function getAllStaticArticleSitemapEntries() {
  const allMap = getMergedStaticArticlesMap();
  return Object.values(allMap)
    .filter((doc) => doc?.slug?.current)
    .map((doc) => ({
      slug: doc.slug.current,
      title: doc.title,
      _type: doc._type,
      _updatedAt: doc._updatedAt,
      publishedAt: doc.publishedAt,
    }));
}

export const CLUSTER_RELATED_SLUGS = {
  ...BASE_CLUSTER_RELATED_SLUGS,
  "seo:how-to-choose-ai-content-writer": [
    "what-is-ai-seo",
    "what-to-do-after-keyword-research",
    "check-google-keyword-rankings",
    "meta-title",
    "h1-heading",
  ],
  "seo:what-is-ai-seo": [
    "how-to-choose-ai-content-writer",
    ...(BASE_CLUSTER_RELATED_SLUGS["seo:what-is-ai-seo"] || []),
  ],
};

export function getClusterRelatedArticles(slug, schemaType = "seo", limit = 3) {
  const allMap = getMergedStaticArticlesMap();
  const key = `${schemaType}:${slug}`;
  const preferredSlugs = CLUSTER_RELATED_SLUGS[key] || [];
  const results = [];
  const seen = new Set([slug]);

  for (const candSlug of preferredSlugs) {
    if (seen.has(candSlug)) continue;
    const doc = allMap[`${schemaType}:${candSlug}`];
    if (doc) {
      results.push({ ...doc, __source: "code-static" });
      seen.add(candSlug);
      if (results.length >= limit) return results;
    }
  }

  for (const doc of getStaticArticlesByType(schemaType)) {
    const docSlug = doc?.slug?.current;
    if (!docSlug || seen.has(docSlug)) continue;
    results.push({ ...doc, __source: "code-static" });
    seen.add(docSlug);
    if (results.length >= limit) break;
  }

  return results;
}
