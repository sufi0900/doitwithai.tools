import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { getCuratedTemplateBlueprintV6 } from "../features/website-builder/dashboard/curated-template-blueprints-v6";
import {
  createTemplateDraftV6,
  deleteWebsiteProjectV6,
  duplicateWebsiteProjectV6,
  getEditorHrefForProjectV6,
  getWebsiteProjectByIdV6,
} from "../features/website-builder/dashboard/website-projects-store-v6";
import { TEMPLATE_CONTRACTS } from "../features/website-builder/domain/template-contracts";
import { getTemplate } from "../features/website-builder/domain/templates";
import {
  getLocalWebsiteRecord,
  saveLocalWebsiteDraft,
  WRITER_TARGET_SITE_STORAGE_KEY,
} from "../features/website-builder/lib/local-websites-store";

const originalWindow = globalThis.window;
let values: Map<string, string>;

beforeEach(() => {
  values = new Map();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
      },
      dispatchEvent: () => true,
    },
  });
});

afterEach(() => {
  Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
});

test("every gallery template retains its exact slug and opens with its own defaults", () => {
  const urls = new Set<string>();
  values.set(WRITER_TARGET_SITE_STORAGE_KEY, "connected-site");
  for (const contract of TEMPLATE_CONTRACTS) {
    const draft = createTemplateDraftV6({ templateSlug: contract.id });
    const url = getEditorHrefForProjectV6(draft);
    assert.equal(getWebsiteProjectByIdV6(draft.id)?.templateSlug, contract.id);
    assert.equal(url, `/studio/website-builder/edit/${draft.id}`);
    assert.ok(!urls.has(url));
    urls.add(url);
    if (contract.id === "doitwithai-flagship") {
      assert.equal(draft.nativeStudio, false);
      const blueprint = draft.documentJson.blueprintV2 as { templateId: string; sectionOrder: { type: string }[] };
      assert.equal(blueprint.templateId, contract.id);
      assert.ok(blueprint.sectionOrder.some(({ type }) => type === "tool-directory"));
      continue;
    }
    assert.equal(draft.nativeStudio, true, contract.id);
    const native = getLocalWebsiteRecord(draft.id);
    const defaults = getTemplate(contract.id);
    assert.ok(native && defaults, contract.id);
    assert.equal(native.document.projectId, draft.id);
    assert.equal(native.document.design.template, contract.id);
    assert.deepEqual(native.document.scene, defaults.document.scene);
    assert.deepEqual(native.document.content, defaults.document.content);
    assert.deepEqual(native.document.publishing, JSON.parse(JSON.stringify(defaults.document.publishing)));
    assert.equal(native.publication, null);
  }
  const storefront = getCuratedTemplateBlueprintV6("ecommerce-storefront");
  const draft = createTemplateDraftV6({ templateSlug: storefront.templateSlug, documentJson: { ...storefront } });
  assert.equal(getWebsiteProjectByIdV6(draft.id)?.templateSlug, "ecommerce-storefront");
  assert.deepEqual(draft.documentJson.pages, storefront.pages);
  assert.equal(draft.documentJson.blueprintV2, undefined);
  assert.equal(values.get(WRITER_TARGET_SITE_STORAGE_KEY), "connected-site");
});

test("Velocity opens as a 3D scene with portfolio sections and draft edits stay with the same project", () => {
  const template = getTemplate("velocity-atelier");
  assert.equal(template?.mode, "3d");
  const draft = createTemplateDraftV6({ templateSlug: "velocity-atelier" });
  const record = getLocalWebsiteRecord(draft.id);
  assert.ok(record);
  assert.deepEqual(record.document.content.order.filter((id) => record.document.content.visibility[id]), [
    "about", "experience", "skills", "projects", "contact",
  ]);

  saveLocalWebsiteDraft(draft.id, { ...record.document, identity: { ...record.document.identity, name: "Updated studio" } });
  assert.equal(getWebsiteProjectByIdV6(draft.id)?.title, "Updated studio");
  const copy = duplicateWebsiteProjectV6(draft.id);
  assert.ok(copy);
  assert.equal(getLocalWebsiteRecord(copy.id)?.document.identity.name, "Updated studio (Copy)");
  assert.equal(getLocalWebsiteRecord(copy.id)?.templateId, "velocity-atelier");
  deleteWebsiteProjectV6(draft.id);
  assert.equal(getLocalWebsiteRecord(draft.id), null);
  assert.equal(getWebsiteProjectByIdV6(draft.id), null);
  assert.ok(getLocalWebsiteRecord(copy.id));
});

test("an unknown gallery slug can never create a fallback tool directory", () => {
  assert.throws(() => createTemplateDraftV6({ templateSlug: "nonexistent-portfolio" }), /no longer available/);
  assert.equal(values.size, 0);
});
