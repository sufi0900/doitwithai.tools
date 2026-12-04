import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { blankProject, patchWorkspace, workspace } from "../../features/writer-workspace/model";
import { bindStudioWriterWebsite, writerProjectConflictsWithSite, writerSiteContains } from "../../features/writer-workspace/studio-website";
import { createWriterPipeline, generationContext } from "../../features/writer-workspace/writer-pipeline";
import { createResearchHandler } from "../../features/writer-workspace/research.server";
import type { Project } from "../../features/writer-workspace/types";
import type { ConnectedStudioSite } from "../../lib/studio/types";

const studioSite: ConnectedStudioSite = {
  id: "thinkhigher",
  url: "https://thinkhigher.com.au/",
  name: "Think Higher Consultants",
  niche: "Australian education and migration",
  audience: "International students",
  primaryGoal: "Explain study pathways",
  brandColorHex: "#2563eb",
  sourceType: "external-url",
  coreOfferSummary: "Study and visa guidance",
  businessModel: "Consultancy",
  detectedContentPillars: ["Education", "Migration"],
  sitemapUrls: [
    { url: "https://thinkhigher.com.au/student-visas", title: "Student visas" },
    { url: "https://thinkhigher.com.au/student-visas#process", title: "Duplicate" },
    { url: "https://builder.example.com/p/duplicate", title: "Foreign draft" },
  ],
  auditSnapshot: null,
  createdAtIso: "2026-01-01",
  updatedAtIso: "2026-01-01",
};
const foreign = "https://builder.example.com/p/duplicate";
const link = (targetUrl: string) => ({
  id: "manual-" + targetUrl, targetUrl, targetTitle: "Manual", anchorText: "Manual", category: "pillar-guide" as const,
});

test("active website replaces neutral or stale Builder context; only its own links reach generation", () => {
  const old = patchWorkspace({
    ...blankProject(), brandSiteUrl: foreign,
    internalLinks: [link(foreign), link("https://www.thinkhigher.com.au/articles")],
  }, { brand: { name: "Stale Builder", color: "#000000" }, brandVoiceOverride: { voiceSummary: "Wrong brand" } });
  const bound = bindStudioWriterWebsite(old, studioSite);
  const payload = generationContext(bound);
  assert.equal(bound.brandSiteUrl, studioSite.url);
  assert.equal(workspace(bound).brand.name, studioSite.name);
  assert.equal(payload.websiteUrl, studioSite.url);
  assert.equal(payload.brandName, studioSite.name);
  assert.match(payload.brandVoiceSummary, /Study and visa guidance/);
  assert.match(payload.brandVoiceSummary, /International students/);
  assert.doesNotMatch(payload.brandVoiceSummary, /Wrong brand/);
  assert.deepEqual(payload.verifiedLinks.map((item) => item.url), [
    "https://thinkhigher.com.au/student-visas", "https://www.thinkhigher.com.au/articles",
  ]);
  assert.equal(bindStudioWriterWebsite(bound, studioSite), bound, "reapplying same workspace should not trigger updates");
  assert.equal(generationContext(blankProject()).brandName, undefined, "standalone stays neutral");
});

test("opening another workspace's article cannot silently reassign its site", () => {
  const other = { ...studioSite, id: "other-site", url: "https://other.example/", name: "Other site" };
  const alreadyBound = bindStudioWriterWebsite(blankProject(), other);
  assert.equal(writerProjectConflictsWithSite(alreadyBound, studioSite, [studioSite, other]), true);
  assert.equal(writerProjectConflictsWithSite({ ...blankProject(), brandSiteUrl: other.url }, studioSite, [studioSite, other]), true);
  assert.equal(writerProjectConflictsWithSite(boundCurrent(), studioSite, [studioSite, other]), false);
  assert.equal(writerSiteContains("https://platform.example/p/acme", "https://platform.example/p/acme/articles"), true);
  assert.equal(writerSiteContains("https://platform.example/p/acme", "https://platform.example/p/acme-other"), false);
});

function boundCurrent() {
  return bindStudioWriterWebsite({
    ...blankProject(), rawUserBriefOrSourceText: "Topic: Study in Australia\nTarget Website: " + foreign,
  }, studioSite);
}

test("research runs against the Studio site and retains seeded sitemap links", async () => {
  let current = { current: boundCurrent() };
  let requests: Array<Record<string, unknown>> = [];
  const update = (p: Project | ((previous: Project) => Project)) => {
    current.current = typeof p === "function" ? p(current.current) : p;
    return current.current;
  };
  const engine = createWriterPipeline({ current, update, save: async () => {} }, async (_path, init) => {
    requests.push(JSON.parse(String(init.body)));
    return Response.json({ ok: true, packet: {
      secondaryKeywords: [], externalLinks: [], researchMode: "brief-only",
      internalLinks: [{ url: foreign, title: "Unrelated" }, { url: studioSite.url + "contact", title: "Contact" }],
    } });
  }, () => 0, false);
  await engine.runResearchStep(new AbortController(), 0, true);
  assert.equal(requests[0].websiteUrl, studioSite.url);
  assert.equal(requests[0].workspaceSiteLocked, true);
  assert.equal(current.current.brandSiteUrl, studioSite.url);
  assert.deepEqual(current.current.internalLinks.map((l) => l.targetUrl), [
    studioSite.url + "contact", studioSite.url + "student-visas",
  ]);
});

test("the research endpoint cannot prefer a different brief URL in locked Studio mode", async () => {
  const fetched: string[] = [];
  const handler = createResearchHandler({
    configured: () => false,
    limit: async () => ({ allowed: true, remaining: 99, retryAfterSeconds: 0 }),
    fetchPage: async (url) => {
      fetched.push(String(url));
      return { url: String(url), status: 404, html: "" };
    },
  });
  const response = await handler(new Request("https://example.org/api/writer-workspace/research", {
    method: "POST",
    body: JSON.stringify({ requestId: "studio-scope-test", brief: "Topic: Study pathways\nTarget Website: " + foreign, websiteUrl: studioSite.url, workspaceSiteLocked: true, includeWebResearch: false }),
  }));
  assert.equal(response.status, 200);
  assert.ok(fetched.some((url) => url.startsWith(studioSite.url)));
  assert.equal(fetched.some((url) => url.includes("builder.example.com")), false);
});

test("Studio setup does not fetch Builder options and has one language control", () => {
  const read = (file: string) => readFileSync("features/writer-workspace/" + file, "utf8");
  const onboarding = read("OnboardingGate.tsx");
  const workspaceFile = read("WriterWorkspace.tsx");
  const picker = read("WriterBriefFields.tsx").split("export function WriterRefreshField")[0];
  assert.match(onboarding, /if \(managedStudioWriter\) return;[\s\S]*?authorizedWebsiteFetch\("\/api\/website-builder\/overview"/);
  assert.match(workspaceFile, /if \(managedStudioWriter\) return;[\s\S]*?authorizedWebsiteFetch\("\/api\/website-builder\/overview"/);
  assert.match(onboarding, /studioWorkspaceSite \? \([\s\S]*?Active Website[\s\S]*?Brand DNA & Sitemap Connected/);
  assert.match(onboarding, /!studioWorkspaceSite && <div>\s*<label[^>]*htmlFor="onboarding-website"/);
  assert.match(onboarding, /!studioWorkspaceSite && <div>\s*<label[^>]*htmlFor="onboarding-brand"/);
  assert.equal((picker.match(/<select\b/g) || []).length, 1);
  assert.doesNotMatch(picker, /<input\b/);
});
