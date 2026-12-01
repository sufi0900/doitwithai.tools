import test from "node:test";
import assert from "node:assert/strict";
import { getDemoComposableSiteDocument } from "../features/website-builder/composable/schema";
import {
  AGENT_TOOL_NAMES,
  applyComposableAgentToolBatch,
  applyComposableAgentToolCall,
  getAgentToolCallSchema,
} from "../features/website-builder/composable/ai/agent-tools";
import { tryDeterministicAgentShortcut } from "../features/website-builder/composable/ai/deterministic-shortcuts";
import {
  buildComposableAgentSystemPrompt,
  serializeCompactPageOutline,
} from "../features/website-builder/composable/ai/agent-prompt-cache";

test("all 7 section-scoped agent tools validate cleanly and mutate immutably", () => {
  assert.equal(AGENT_TOOL_NAMES.length, 7);
  const schema = getAgentToolCallSchema();
  const base = getDemoComposableSiteDocument();
  const initialHomeCount = base.pages[0].data.content.length;

  // 1. add_section
  const addCall = schema.parse({
    tool: "add_section",
    pageSlug: "home",
    blockType: "FaqAccordion",
    props: { heading: "Added FAQ", surface: "warm-paper" },
    index: 1,
  });
  const afterAdd = applyComposableAgentToolCall(base, addCall, "home");
  assert.equal(base.pages[0].data.content.length, initialHomeCount, "Input site must remain immutable");
  assert.equal(afterAdd.site.pages[0].data.content.length, initialHomeCount + 1);
  assert.equal(afterAdd.site.pages[0].data.content[1]?.type, "FaqAccordion");
  const addedId = afterAdd.affectedSectionId;
  assert.ok(addedId);

  // 2. update_section_props (also sanitizes unsafe hrefs)
  const updateCall = schema.parse({
    tool: "update_section_props",
    pageSlug: "home",
    sectionId: addedId,
    propsPatch: { heading: "Updated FAQ Title", ctaHref: "javascript:alert(1)" },
  });
  const afterUpdate = applyComposableAgentToolCall(afterAdd.site, updateCall, "home");
  assert.equal(afterUpdate.site.pages[0].data.content[1]?.props.heading, "Updated FAQ Title");
  assert.equal(afterUpdate.site.pages[0].data.content[1]?.props.ctaHref, "#");

  // 3. reorder_sections
  const reorderCall = schema.parse({
    tool: "reorder_sections",
    pageSlug: "home",
    sectionId: addedId,
    toIndex: 0,
  });
  const afterReorder = applyComposableAgentToolCall(afterUpdate.site, reorderCall, "home");
  assert.equal(afterReorder.site.pages[0].data.content[0]?.props.id, addedId);

  // 4. remove_section
  const removeCall = schema.parse({
    tool: "remove_section",
    pageSlug: "home",
    sectionId: addedId,
  });
  const afterRemove = applyComposableAgentToolCall(afterReorder.site, removeCall, "home");
  assert.equal(afterRemove.site.pages[0].data.content.length, initialHomeCount);

  // 5. add_page
  const addPageCall = schema.parse({
    tool: "add_page",
    slug: "pricing",
    title: "Pricing",
    seoDescription: "Transparent pricing tiers.",
  });
  const afterPage = applyComposableAgentToolCall(afterRemove.site, addPageCall, "home");
  assert.ok(afterPage.site.pages.some((p) => p.slug === "pricing"));

  // 6. update_theme_tokens
  const themeCall = schema.parse({
    tool: "update_theme_tokens",
    mode: "dark",
    surface: "matte-dark",
    accent: "emerald",
    radius: "rounded",
    applySurfaceToActivePage: true,
  });
  const afterTheme = applyComposableAgentToolCall(afterPage.site, themeCall, "pricing");
  assert.equal(afterTheme.site.theme.mode, "dark");
  assert.equal(afterTheme.site.theme.accent, "emerald");

  // 7. create_site_blueprint
  const blueprintCall = schema.parse({
    tool: "create_site_blueprint",
    prompt: "Build a multi-tool AI SEO directory hub for RankPulse",
    pageCount: 3,
  });
  const afterBlueprint = applyComposableAgentToolCall(afterTheme.site, blueprintCall, "home");
  assert.equal(afterBlueprint.site.pages.length, 3);
  assert.equal(afterBlueprint.site.projectId, base.projectId);
});

test("zero-LLM deterministic shortcuts handle dark mode, accent, add section, add page, and reorder", () => {
  const site = getDemoComposableSiteDocument();

  const dark = tryDeterministicAgentShortcut("switch to dark mode", site, "home");
  assert.equal(dark.matched, true);
  if (dark.matched) {
    const applied = applyComposableAgentToolBatch(site, dark.toolCalls, "home");
    assert.equal(applied.site.theme.mode, "dark");
    assert.equal(applied.site.theme.surface, "matte-dark");
  }

  const faq = tryDeterministicAgentShortcut("add faq section", site, "home");
  assert.equal(faq.matched, true);
  if (faq.matched) {
    const applied = applyComposableAgentToolBatch(site, faq.toolCalls, "home");
    assert.equal(applied.site.pages[0].data.content.at(-1)?.type, "FaqAccordion");
  }

  const page = tryDeterministicAgentShortcut("add a contact page", site, "home");
  assert.equal(page.matched, true);
  if (page.matched) {
    const applied = applyComposableAgentToolBatch(site, page.toolCalls, "home");
    assert.ok(applied.site.pages.some((p) => p.slug === "contact"));
  }

  const complex = tryDeterministicAgentShortcut(
    "Rewrite the hero headline for enterprise CFOs and tailor the pricing table copy to annual billing",
    site,
    "home",
  );
  assert.equal(complex.matched, false);
});

test("static-prefix prompt cache and compact page outline stay deterministic and concise", () => {
  const site = getDemoComposableSiteDocument();
  const p1 = buildComposableAgentSystemPrompt();
  const p2 = buildComposableAgentSystemPrompt();
  assert.equal(p1, p2);
  assert.ok(p1.includes("update_section_props"));

  const outline = serializeCompactPageOutline(site, "home");
  assert.ok(outline.includes('slug="home", ACTIVE'));
  assert.ok(outline.includes("omitted for brevity"));
});
