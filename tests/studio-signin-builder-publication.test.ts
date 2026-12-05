import assert from "node:assert/strict";
import { test } from "node:test";
import { safeReturnPath } from "../features/tools-workspace/supabase";
import { buildV6PublicSnapshot } from "../features/website-builder/dashboard/public-snapshot";
import { buildPublicationSnapshot, homePublicationGroups } from "../features/website-builder/domain/publication-selection";
import { getTemplateDefaultDocument } from "../features/website-builder/domain/template-defaults";
import { POST as publish } from "../app/api/website-builder/publication/route";

test("default Google sign-in opens Studio and authorized deep links survive", () => {
  assert.equal(safeReturnPath(null), "/studio");
  assert.equal(safeReturnPath("/"), "/studio");
  assert.equal(safeReturnPath("//external.example"), "/studio");
  assert.equal(safeReturnPath("/studio/../tools/../../admin"), "/studio");
  const editor = "/studio/website-builder/edit/template-123";
  assert.equal(safeReturnPath(editor), editor);
});

test("published template keeps public content and strips private draft fields", () => {
  const snapshot = buildV6PublicSnapshot({
    id: "draft-1",
    title: "Public site",
    builderMode: "template",
    themePresetId: "cobalt-slate",
    themeMode: "dark",
    prompt: "private editor prompt",
    documentJson: {
      siteName: "Public site",
      pages: [{ id: "home", heroTitle: "Public heading", cards: [{ id: "c", title: "Card", description: "Description", privateNote: "private card note" }] }],
      internalNotes: "private draft notes",
    },
  }, "public-site");
  assert.equal(snapshot.documentJson.pages[0].heroTitle, "Public heading");
  assert.doesNotMatch(JSON.stringify(snapshot), /private/);
});

test("native publication keeps unselected posts out of the public version", () => {
  const draft = getTemplateDefaultDocument("doitwithai-flagship");
  assert.ok(draft.publishing.posts.length);
  const snapshot = buildPublicationSnapshot(draft, undefined, [...homePublicationGroups]);
  assert.deepEqual(snapshot.publishing.posts, []);
  assert.ok(draft.publishing.posts.length);
});

test("signed-out visitors cannot publish a saved website", async () => {
  const result = await publish(new Request("https://preview.example/api/website-builder/publication", { method: "POST" }));
  assert.equal(result.status, 401);
  assert.match(result.headers.get("cache-control") ?? "", /private, no-store/);
});
