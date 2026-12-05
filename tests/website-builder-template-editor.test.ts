import { accountLocalStorage, setAccountStorageIdentity } from "../lib/auth/session-isolation";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, test } from "node:test";
import { getCuratedTemplateBlueprintV6 } from "../features/website-builder/dashboard/curated-template-blueprints-v6";
import {
  createTemplateDraftV6,
  deleteWebsiteProjectV6,
  duplicateWebsiteProjectV6,
  getEditorHrefForProjectV6,
  getWebsiteProjectByIdV6,
} from "../features/website-builder/dashboard/website-projects-store-v6";
import { getTemplateDefaultDocument, repairLegacyTemplateSeedPages } from "../features/website-builder/domain/template-defaults";
import { validateSiteDocument } from "../features/website-builder/domain/site-document";
import { TEMPLATE_CONTRACTS, isLightTemplate } from "../features/website-builder/domain/template-contracts";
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
  setAccountStorageIdentity(null);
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
  setAccountStorageIdentity(undefined);
  Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });
});

test("every gallery template retains its exact slug and opens with its own defaults", () => {
  const urls = new Set<string>();
  accountLocalStorage.setItem(WRITER_TARGET_SITE_STORAGE_KEY, "connected-site");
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
  assert.equal(accountLocalStorage.getItem(WRITER_TARGET_SITE_STORAGE_KEY), "connected-site");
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

test("gallery and editor load the same complete template stylesheet entry", () => {
  for (const route of ["ai-website-builder", "studio/website-builder"]) {
    const layout = readFileSync(new URL(`../app/${route}/layout.tsx`, import.meta.url), "utf8");
    assert.match(layout, /website-builder\/styles\/template-styles/);
  }
  const entry = readFileSync(new URL("../features/website-builder/styles/template-styles.ts", import.meta.url), "utf8");
  for (const filename of ["website-builder.css", "website-builder-polish.css", "collection-templates.css", "section-cinema.css", "section-cinema-velocity.css"]) {
    assert.ok(entry.includes(filename), filename);
  }
  assert.equal(isLightTemplate("consultant-lead-engine"), true);
  assert.equal(isLightTemplate("rose-studio"), true);
  assert.equal(isLightTemplate("midnight-bento"), false);
});

test("default pages use the selected site's copy and keep the correct industry", () => {
  const wrongBrand = /About DoItWithAI Tools & Editorial SEO Hub|An Integrated AI Tools Directory|About MetaCraft AI/;
  for (const { id } of TEMPLATE_CONTRACTS) {
    if (id === "doitwithai-flagship" || id === "micro-saas-launchpad") continue;
    const site = getTemplateDefaultDocument(id);
    assert.doesNotMatch(JSON.stringify(site.publishing.pages), wrongBrand, id);
  }
  const advisory = getTemplateDefaultDocument("consultant-lead-engine");
  assert.equal(advisory.publishing.pages[0]?.title, "About Apex Signal Advisory");
  assert.ok(advisory.publishing.pages[0]?.blocks.some(({ text }) => text === advisory.content.about.body));
});

test("existing drafts repair only unedited leaked starter pages without changing their URL", () => {
  const advisory = getTemplateDefaultDocument("consultant-lead-engine");
  const directory = getTemplateDefaultDocument("doitwithai-flagship");
  const [about, methodology] = directory.publishing.pages;
  assert.ok(about && methodology);
  const renamed = { ...methodology, title: "Our custom research process" };
  const legacy = validateSiteDocument({
    ...advisory,
    publishing: { ...advisory.publishing, pages: [about, renamed] },
  });
  const repaired = repairLegacyTemplateSeedPages(legacy);
  assert.equal(repaired.publishing.pages[0]?.title, "About Apex Signal Advisory");
  assert.equal(repaired.publishing.pages[0]?.id, about.id);
  assert.equal(repaired.publishing.pages[0]?.slug, about.slug);
  assert.deepEqual(repaired.publishing.pages[1], legacy.publishing.pages[1]);
  assert.equal(repairLegacyTemplateSeedPages(directory), directory);
});
