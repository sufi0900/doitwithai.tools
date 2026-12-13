import assert from "node:assert/strict";
import { accountLocalStorage, setAccountStorageIdentity } from "../lib/auth/session-isolation";
import { test } from "node:test";
import { blankProject, workspace } from "../features/writer-workspace/model";
import { bindStudioWriterWebsite } from "../features/writer-workspace/studio-website";
import { saveBlogProject } from "../lib/blog-writer/project-storage-db";
import {
  loadStudioArticleLibrary, readActiveWriterProject, reconcileKeywordStatuses,
  setActiveWriterProject, toggleArticlePublished, STUDIO_PUBLISHED_ARTICLES_KEY,
} from "../lib/studio/article-library";
import { deleteLocalAuditSnapshot, readLocalAuditHistory, saveLocalAuditSnapshot } from "../lib/studio/seo-audit-history";
import { studioArticleOwner, studioSiteKey, studioSwitchDestination } from "../lib/studio/site-scope";
import { loadStandaloneCampaigns, saveStandaloneCampaign, deleteStandaloneCampaign } from "../lib/studio/social-infographic-bridge";
import { createDefaultStudioState, loadStudioState, saveStudioStateOptimistic, STUDIO_STORAGE_KEY, upsertConnectedSite } from "../lib/studio/store";
import type { ConnectedStudioSite, SavedKeywordItem } from "../lib/studio/types";

function website(id: string, url: string): ConnectedStudioSite {
  return {
    id, url, name: id, niche: "", audience: "", primaryGoal: "",
    brandColorHex: "#5271FF", sitemapUrls: [], auditSnapshot: null,
    sourceType: "external-url", createdAtIso: "", updatedAtIso: "",
  };
}

function storage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    get length() { return values.size; },
    key: (index: number) => [...values.keys()][index] ?? null,
  };
}

test("site switch destinations clear the old resource; recovery adds only the approved article", () => {
  for (const section of ["writer", "keywords", "social", "on-page", "technical", "off-page"]) {
    assert.equal(studioSwitchDestination(`/studio/${section}?articleId=old&mode=editor&postId=old&url=old#details`), `/studio/${section}`);
  }
  assert.equal(studioSwitchDestination("/studio/writer?postId=old", "id&a=b"), "/studio/writer?mode=editor&articleId=id%26a%3Db");
  assert.notEqual(studioSiteKey(null, "writer:published"), studioSiteKey("@unassigned", "writer:published"));
});

test("explicit article ownership wins, and legacy drafts match only a unique website", () => {
  const root = website("root", "https://www.test.example");
  const journal = website("journal", "https://test.example/p/journal");
  const other = website("other", "https://test.example/p/other");
  const sites = [root, journal, other];
  assert.equal(studioArticleOwner({ siteId: "other", siteUrl: journal.url }, sites), other.id);
  assert.equal(studioArticleOwner({ siteUrl: journal.url + "/post" }, sites), journal.id);
  assert.equal(studioArticleOwner({ siteUrl: "http://test.example/about" }, sites), root.id);
  assert.equal(studioArticleOwner({ siteUrl: "https://test.example/p/disconnected-project" }, sites), undefined);
  assert.equal(studioArticleOwner({ siteUrl: journal.url }, [journal, { ...journal, id: "duplicate" }]), undefined);
  assert.equal(studioArticleOwner({}, sites), undefined);
});

test("legacy Studio data migrates by site ID and article, keyword, social, and audit records stay isolated", async () => {
  const originalWindow = globalThis.window;
  const localStorage = storage();
  const sessionStorage = storage();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage, sessionStorage, dispatchEvent: () => true },
  });
  setAccountStorageIdentity("site-test-user");
  try {
    const first = website("site-a", "https://alpha.example");
    const second = website("site-b", "https://beta.example");
    const sites = [first, second];
    const keywords = sites.map((site): SavedKeywordItem => ({
      id: "term-" + site.id, siteId: site.id, keyword: "shared keyword",
      status: "backlog", intent: "informational", clusterName: "Cluster",
      kdEstimate: 5, suggestedTitle: "", suggestedSlug: "", createdAtIso: "",
    }));
    accountLocalStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify({
      ...createDefaultStudioState(), activeSiteId: first.id, sites, keywords,
    }));
    saveStudioStateOptimistic((state) => ({ ...state, activeSiteId: second.id }));
    assert.equal(loadStudioState().activeSiteId, second.id);
    assert.deepEqual(loadStudioState().keywords.map((item) => item.id), keywords.map((item) => item.id));
    assert.doesNotMatch(accountLocalStorage.getItem(STUDIO_STORAGE_KEY)!, /shared keyword|alpha\.example/);
    assert.doesNotMatch(accountLocalStorage.getItem(studioSiteKey(first.id, "workspace"))!, /beta\.example|term-site-b/);
    assert.doesNotMatch(accountLocalStorage.getItem(studioSiteKey(second.id, "workspace"))!, /alpha\.example|term-site-a/);

    const draft = blankProject();
    draft.keywordCluster.primaryKeyword = "shared keyword";
    const article = bindStudioWriterWebsite(draft, first);
    assert.equal(workspace(article).studioWebsite?.id, first.id);
    await saveBlogProject(article);
    setActiveWriterProject(article.projectId, first.id);
    assert.equal(readActiveWriterProject(first.id), article.projectId);
    assert.equal(readActiveWriterProject(second.id), "");
    assert.equal(accountLocalStorage.getItem("prism-writer-active-v1"), null);
    assert.equal(accountLocalStorage.getItem("doitwithai_blog_active_project_v1"), null);
    assert.equal(accountLocalStorage.getItem("doitwithai_blog_projects_index_v1"), null);
    assert.ok(accountLocalStorage.getItem(studioSiteKey(first.id, "writer:projectIndex"))?.includes(article.projectId));

    accountLocalStorage.setItem(STUDIO_PUBLISHED_ARTICLES_KEY, JSON.stringify([article.projectId]));
    const firstArticles = await loadStudioArticleLibrary(first, sites);
    assert.equal(firstArticles[0]?.status, "published");
    assert.deepEqual(await loadStudioArticleLibrary(second, sites), []);
    const linked = reconcileKeywordStatuses(keywords, firstArticles, sites);
    assert.equal(linked?.[0]?.articleProjectId, article.projectId);
    assert.equal(linked?.[1]?.articleProjectId, undefined);
    toggleArticlePublished(article.projectId, false, first.id);
    assert.notEqual((await loadStudioArticleLibrary(first, sites))[0]?.status, "published");

    saveStandaloneCampaign({
      id: "camp-a", siteId: first.id, keyword: "topic", title: "Campaign",
      angle: "", points: [], createdAtIso: "", updatedAtIso: "",
    });
    deleteStandaloneCampaign("camp-a", second.id);
    assert.equal(loadStandaloneCampaigns(first.id).length, 1);
    assert.deepEqual(loadStandaloneCampaigns(second.id), []);

    for (const pillar of ["on-page", "technical", "off-page"] as const) {
      saveLocalAuditSnapshot({
        pillar, siteId: first.id, connectedSiteUrl: first.url,
        pageUrl: first.url, overallScore: 76, payload: {},
      });
      assert.equal(readLocalAuditHistory(pillar, first.url, first.id)[0]?.overallScore, 76);
      assert.deepEqual(readLocalAuditHistory(pillar, first.url, second.id), []);
      deleteLocalAuditSnapshot(pillar, first.url, first.url, second.id);
      assert.equal(readLocalAuditHistory(pillar, first.url, first.id).length, 1);
    }
  } finally {
    setAccountStorageIdentity(undefined);
    Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
  }
});

test("refresh replaces junk Brand DNA and unused starter ideas for only the refreshed site", (t) => {
  const originalWindow = globalThis.window;
  const localStorage = storage();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage, sessionStorage: storage(), dispatchEvent: () => true },
  });
  setAccountStorageIdentity("site-test-user");
  t.after(() => {
    setAccountStorageIdentity(undefined);
    Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
  });
  const ai = { ...website("ai", "https://doitwithai.tools"), niche: "Join our newsletter" };
  const rugs = { ...website("rugs", "https://brooklynarearugcleaning.com"), niche: "Area rug cleaning services" };
  const legacy: SavedKeywordItem = {
    id: "legacy", siteId: ai.id, keyword: "join our newsletter maintenance tips",
    status: "backlog", intent: "informational", clusterName: "Care & Maintenance",
    suggestedTitle: "", suggestedSlug: "", createdAtIso: "",
  };
  const planned = { ...legacy, id: "kept-plan", keyword: "planned keyword", status: "planned" as const };
  const other = { ...legacy, id: "other-site-keyword", siteId: rugs.id };
  accountLocalStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify({
    ...createDefaultStudioState(), activeSiteId: rugs.id, sites: [ai, rugs],
    keywords: [legacy, planned, other],
  }));

  const newIdea = { ...legacy, id: "real-idea", siteId: "pending", keyword: "website schema workflows", clusterName: "Technical SEO" };
  upsertConnectedSite(
    { ...ai, niche: "AI tools for SEO and content" },
    [newIdea, { ...planned, id: "duplicate-of-plan", siteId: "pending", status: "backlog" }],
    { activate: false, refreshBrandDna: true },
  );
  const updated = loadStudioState();
  assert.equal(updated.activeSiteId, rugs.id);
  assert.equal(updated.sites.find((site) => site.id === ai.id)?.niche, "AI tools for SEO and content");
  assert.deepEqual(updated.keywords.map(({ id }) => id).sort(), ["kept-plan", "other-site-keyword", "real-idea"]);
  assert.equal(updated.keywords.find(({ id }) => id === "real-idea")?.siteId, ai.id);
});
