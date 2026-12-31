import { fetchBlogCategorySlugs, fetchURLs } from "./lib/sanity";
import { publishedPrompts, promptDetails, promptPath } from "../features/prompts/details";
import registry from "../features/tool-catalog/registry.json";
import { contentSitemapEntries, toolSitemapEntries } from "../features/guides/content-routes.mjs";
import { CASE_STUDIES } from "../lib/case-studies/registry";
import { SOCIAL_HUB_ARTICLES } from "../lib/social-hub/articles";

const baseURL = "https://doitwithai.tools";
export const revalidate = 3600;
const toolEntries = toolSitemapEntries(registry, baseURL);
const retiredToolURLs = new Set([
  ...registry.tools.filter((tool) => tool.legacyPath).map((tool) => `${baseURL}${tool.legacyPath}`),
  `${baseURL}/ai-seo-tools`,
]);
// Resource documents are downloads, not editorial detail pages.
const staticPaths = [
  "",
  "/features",
  "/pricing",
  "/prompts",
  "/tools",
  "/tools/categories",
  "/ai-tools",
  "/ai-seo",
  "/ai-code",
  "/ai-learn-earn",
  "/free-ai-resources",
  "/case-studies",
  "/digital-marketing-ai-glossary",
  "/social-media-marketing",
  "/social-tracker/sufian-mustafa",
  "/blogs",
  "/about",
  "/contact",
  "/navigation",
  "/author/sufian-mustafa",
  "/faq",
  "/categories",
  "/privacy",
  "/terms-and-conditions",
  "/brand-assets",
];

export default async function sitemap() {
  const [posts, blogCategories] = await Promise.all([fetchURLs(), fetchBlogCategorySlugs()]);
  const dynamicEntries = contentSitemapEntries(posts, baseURL);
  const guides = dynamicEntries.some((entry) => entry.url.startsWith(`${baseURL}/guides/`)) ? [{ url: `${baseURL}/guides` }] : [];
  const categoryEntries = blogCategories.map((category) => ({
    url: `${baseURL}/blogs/category/${category.slug}`,
    ...(category._updatedAt ? { lastModified: new Date(category._updatedAt) } : {}),
  }));
  const promptEntries = publishedPrompts.map((prompt) => {
    const detail = promptDetails[prompt.id];
    return {
      url: `${baseURL}${promptPath(prompt.id)}`,
      ...(detail?.publishedAt ? { lastModified: new Date(detail.publishedAt) } : {}),
    };
  });
  const caseStudyEntries = CASE_STUDIES.map((study) => {
    const modDate = study.updatedAt || study.publishedAt;
    return {
      url: `${baseURL}/case-studies/${study.slug}`,
      ...(modDate ? { lastModified: new Date(modDate) } : {}),
    };
  });
  const socialHubEntries = SOCIAL_HUB_ARTICLES.map((article) => {
    const modDate = article.updatedAt || article.publishedAt;
    return {
      url: `${baseURL}/social-media-marketing/${article.slug}`,
      ...(modDate ? { lastModified: new Date(modDate) } : {}),
    };
  });
  const entries = [
    ...staticPaths.map((path) => ({ url: `${baseURL}${path}` })),
    ...caseStudyEntries,
    ...socialHubEntries,
    ...toolEntries,
    ...promptEntries,
    ...guides,
    ...dynamicEntries,
    ...categoryEntries,
  ].filter((entry) => !retiredToolURLs.has(entry.url));
  return [...new Map(entries.map((entry) => [entry.url, entry])).values()];
}
