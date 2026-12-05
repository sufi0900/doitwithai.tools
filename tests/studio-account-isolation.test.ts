import assert from "node:assert/strict";
import { test } from "node:test";
import { accountLocalStorage, accountSessionStorage, setAccountStorageIdentity } from "../lib/auth/session-isolation";
import { createDefaultStudioState, loadStudioState, saveStudioStateOptimistic, STUDIO_STORAGE_KEY } from "../lib/studio/store";
import { blankProject } from "../features/writer-workspace/model";
import { loadBlogProjectById, saveBlogProject } from "../lib/blog-writer/project-storage-db";
import { GET as readStudioKeywords } from "../app/api/studio/cloud/keywords/route";
import { GET as readBuilderPosts, DELETE as deleteBuilderPost } from "../app/api/website-builder/posts/route";
import { POST as runStudioSnapshot } from "../app/api/studio/snapshot/route";

function storage() {
  const entries = new Map<string, string>();
  return {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
    removeItem: (key: string) => entries.delete(key),
    get length() { return entries.size; },
    key: (index: number) => [...entries.keys()][index] ?? null,
  };
}

test("sign-out and a second sign-in never hydrate the first account's cached workspace", async (t) => {
  const localStorage = storage();
  const sessionStorage = storage();
  const before = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", {
    configurable: true, value: { localStorage, sessionStorage, dispatchEvent: () => true },
  });
  t.after(() => {
    setAccountStorageIdentity(undefined);
    if (before) Object.defineProperty(globalThis, "window", before);
    else Reflect.deleteProperty(globalThis, "window");
  });
  const site = {
    id: "site-a", url: "https://owner.example", name: "Owner workspace", audience: "",
    niche: "", primaryGoal: "", brandColorHex: "#4F6BFF", sitemapUrls: [], auditSnapshot: null,
    sourceType: "external-url" as const, createdAtIso: "", updatedAtIso: "",
  };
  localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify({ ...createDefaultStudioState(), sites: [site] }));
  setAccountStorageIdentity("account-a");
  assert.deepEqual(loadStudioState().sites, []);
  saveStudioStateOptimistic({ ...createDefaultStudioState(), sites: [site] });
  accountLocalStorage.setItem("doitwithai.website_projects.v6", "[{\"id\":\"owner-draft\"}]");
  accountSessionStorage.setItem("studio:activeSiteId", site.id);
  const article = await saveBlogProject(blankProject());
  assert.equal(loadStudioState().sites[0]?.id, site.id);
  assert.equal((await loadBlogProjectById(article.projectId)).projectId, article.projectId);

  setAccountStorageIdentity(undefined);
  assert.deepEqual(loadStudioState().sites, []);
  assert.equal(sessionStorage.length, 0);
  await assert.rejects(loadBlogProjectById(article.projectId), /was not found/);
  setAccountStorageIdentity(null);
  assert.equal(accountLocalStorage.getItem("doitwithai.website_projects.v6"), null);

  setAccountStorageIdentity("account-b");
  assert.equal(accountLocalStorage.getItem("doitwithai.website_projects.v6"), null);
  assert.equal(accountSessionStorage.getItem("studio:activeSiteId"), null);
  assert.deepEqual(loadStudioState().sites, []);
  await assert.rejects(loadBlogProjectById(article.projectId), /was not found/);
});

test("private Studio and Builder routes reject missing authentication and prevent shared caching", async () => {
  for (const response of await Promise.all([
    readStudioKeywords(new Request("https://preview.example/api/studio/cloud/keywords")),
    readBuilderPosts(new Request("https://preview.example/api/website-builder/posts")),
    runStudioSnapshot(new Request("https://preview.example/api/studio/snapshot", { method: "POST" })),
  ])) {
    assert.equal(response.status, 401);
    assert.match(response.headers.get("cache-control") ?? "", /private, no-store/);
    assert.equal(response.headers.get("vary"), "Cookie, Authorization");
    assert.equal(response.headers.get("cloudflare-cdn-cache-control"), "private, no-store");
  }
});

test("a verified account cannot access a site or delete a post outside its ownership query", async (t) => {
  const oldFetch = globalThis.fetch;
  const urlEnv = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const keyEnv = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://supabase.test";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-publishable";
  t.after(() => {
    globalThis.fetch = oldFetch;
    if (urlEnv === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = urlEnv;
    if (keyEnv === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = keyEnv;
  });
  const ownerChecks: string[] = [];
  globalThis.fetch = async (input) => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (url.pathname === "/auth/v1/user") {
      return Response.json({ id: "account-b", aud: "authenticated", role: "authenticated", is_anonymous: false });
    }
    if (url.pathname === "/rest/v1/studio_sites" || url.pathname === "/rest/v1/builder_site_posts") {
      assert.equal(url.searchParams.get("user_id"), "eq.account-b");
    } else if (url.pathname === "/rest/v1/website_projects") {
      assert.equal(url.searchParams.get("owner_id"), "eq.account-b");
    } else {
      assert.fail(`Unexpected request to ${url.pathname}`);
    }
    ownerChecks.push(url.pathname);
    return Response.json([]);
  };

  const headers = { Authorization: "Bearer fixture-token" };
  const id = "00000000-0000-4000-8000-000000000001";
  assert.equal((await readStudioKeywords(new Request(`https://preview.example/api/studio/cloud/keywords?siteId=${id}`, { headers }))).status, 403);
  assert.equal((await readBuilderPosts(new Request(`https://preview.example/api/website-builder/posts?siteId=${id}`, { headers }))).status, 403);
  assert.equal((await deleteBuilderPost(new Request(`https://preview.example/api/website-builder/posts?id=${id}`, { method: "DELETE", headers }))).status, 403);
  assert.equal(ownerChecks.length, 3);
});
