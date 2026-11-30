import { test } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { POST as relayWebhook } from "@/app/api/writer-workspace/cms-webhook/route";
import { cmsArticleHtml, cmsArticlePayload } from "@/features/writer-workspace/assets";
import { cmsWebhookPayload, cmsWebhookUrl } from "@/features/writer-workspace/cms-webhook";
import { writerCitationReadiness } from "@/features/writer-workspace/citation-readiness";
import { blankProject, markdownNodes, patchWorkspace, projectDocument } from "@/features/writer-workspace/model";
import { calendarDateKey, plannerMonthDays } from "@/features/studio/planner-calendar";
import type { ResearchPacket } from "@/features/writer-workspace/types";

test("citation readiness checks the draft against captured source URLs and complete FAQs", () => {
  let project = blankProject();
  project.metaPack.aeoDirectAnswer50Words = "Direct answer ".repeat(25);
  project.faqs = [{ question: "What should I do?", answer: "Do this ".repeat(20) }];
  const link = "https://example.org/source";
  const doc = projectDocument(project);
  doc.content?.push(...markdownNodes(`## Steps\n\n1. First step\n2. Second step\n\nSee [source](${link}#details).`));
  project = patchWorkspace(project, { document: doc, research: {
    internalLinks: [],
    externalLinks: [{ url: link + "/", sourceKind: "external", title: "Source" }],
  } as unknown as ResearchPacket });
  assert.equal(writerCitationReadiness(project).passed, 4);
  const withoutLinks = projectDocument(project);
  const withoutCitation = patchWorkspace(project, {
    document: { ...withoutLinks, content: withoutLinks.content?.slice(0, -1) },
  });
  assert.equal(writerCitationReadiness(withoutCitation).checks.find((check) => check.id === "sources")?.passed, false);
  assert.equal(writerCitationReadiness({ ...project, faqs: [{ question: "What now?", answer: "Too short." }] }).passed, 3);
});

test("CMS export escapes copied markup, keeps hosted images, and serializes multiline metadata", () => {
  let project = blankProject();
  project.metaPack.h1Title = "A <B> guide";
  project.metaPack.metaTitle = '"Guide"\n---\nextra: true';
  project.faqs = [{ question: "What <tag>?", answer: "An & B" }];
  project = patchWorkspace(project, { document: { type: "doc", content: [
    { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "A <B> guide" }] },
    { type: "articleImage", attrs: { src: "https://example.org/photo.png", alt: "Photo" } },
    { type: "articleImage", attrs: { src: "data:image/png;base64,AAAA", alt: "Local image" } },
  ] } });
  const html = cmsArticleHtml(project);
  assert.match(html, /^<h1>A &lt;B&gt; guide<\/h1>/);
  assert.match(html, /https:\/\/example\.org\/photo\.png/);
  assert.match(html, /<h3>What &lt;tag&gt;\?<\/h3><p>An &amp; B<\/p>/);
  assert.doesNotMatch(html, /data:image|class=|<script/i);
  const payload = cmsArticlePayload(project);
  assert.equal(cmsWebhookPayload.safeParse(payload).success, true);
  assert.ok(payload.markdown.startsWith('---\ntitle: "A <B> guide"\nmetaTitle: "\\"Guide\\"\\n---\\nextra: true"\n'));
  assert.match(payload.markdown, /!\[Photo\]\(https:\/\/example\.org\/photo\.png\)/);
  assert.doesNotMatch(payload.markdown, /writer-image:|Local image/);
});

test("webhook validation accepts only direct hosted workflow URLs", () => {
  for (const url of [
    "https://hooks.zapier.com/hooks/catch/123/abc/",
    "https://hook.eu1.make.com/exampleToken",
    "https://my-team.app.n8n.cloud/webhook-test/import/draft",
  ]) assert.equal(cmsWebhookUrl(url)?.href, url);
  for (const url of [
    "http://hook.eu1.make.com/exampleToken", "https://hooks.zapier.com.evil.test/hooks/catch/123/abc/",
    "https://hooks.zapier.com:8443/hooks/catch/123/abc/", "https://user:secret@hook.eu1.make.com/exampleToken",
    "https://127.0.0.1/webhook/a", "https://my-team.app.n8n.cloud/rest/workflows", "https://hooks.zapier.com/hooks/catch/123/../abc/",
  ]) assert.equal(cmsWebhookUrl(url), null, url);
});

test("calendar uses complete Monday-first weeks across month and leap-day boundaries", () => {
  const february = plannerMonthDays(new Date(2028, 1, 4));
  assert.equal(february.length % 7, 0);
  assert.equal(february[0].getDay(), 1);
  assert.equal(calendarDateKey(february[0]), "2028-01-31");
  assert.ok(february.some((day) => calendarDateKey(day) === "2028-02-29"));
  const january = plannerMonthDays(new Date(2027, 0, 1));
  assert.equal(calendarDateKey(january[0]), "2026-12-28");
  assert.equal(january.at(-1)?.getDay(), 0);
});


test("the authenticated webhook route only posts the export, checks acceptance and rejects redirects", async (t) => {
  const config = {
    NEXT_PUBLIC_SUPABASE_URL: "https://writer-f2-test.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "fixture",
  };
  const previous = Object.fromEntries(Object.keys(config).map((key) => [key, process.env[key]]));
  Object.assign(process.env, config);
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  const project = blankProject();
  project.metaPack.h1Title = "Basil guide";
  project.metaPack.aeoDirectAnswer50Words = "Use a container that drains well.";
  const article = cmsArticlePayload(project);
  const destination = "https://hook.eu1.make.com/test-endpoint";
  const responses = [new Response(null, { status: 302, headers: { location: "https://example.org/redirect" } }),
    new Response(null, { status: 202 })];
  let deliveries = 0;
  t.mock.method(globalThis, "fetch", async (input: string | URL, init?: RequestInit) => {
    if (String(input).startsWith(config.NEXT_PUBLIC_SUPABASE_URL + "/auth/v1/user"))
      return Response.json({ id: "writer-f2-test-owner", is_anonymous: false });
    assert.equal(String(input), destination);
    assert.equal(init?.method, "POST");
    assert.equal(init?.redirect, "manual");
    assert.deepEqual(JSON.parse(String(init?.body)), article);
    assert.equal(new Headers(init?.headers).get("Authorization"), null);
    deliveries++;
    return responses.shift()!;
  });
  const request = (url: string, signedIn = true) => new NextRequest("https://example.org/api/writer-workspace/cms-webhook", {
    method: "POST", headers: signedIn ? { Authorization: "Bearer cms.fixture.token" } : {},
    body: JSON.stringify({ url, article }),
  });
  assert.equal((await relayWebhook(request(destination, false))).status, 401);
  assert.equal((await relayWebhook(request("https://example.org/webhook"))).status, 422);
  assert.equal(deliveries, 0);
  assert.equal((await relayWebhook(request(destination))).status, 422);
  assert.deepEqual(await (await relayWebhook(request(destination))).json(), { accepted: true });
  assert.equal(deliveries, 2);
});
