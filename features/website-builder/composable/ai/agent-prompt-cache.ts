import type { ComposableSiteDocument } from "../schema";
import { COMPOSABLE_COMPACT_BLOCK_CATALOG } from "./prompt-to-site-blueprint";

/**
 * Immutable static-prefix system prompt for the Phase C5 Right-Panel AI Agent.
 * Keeping this prefix byte-identical across turns maximizes provider prompt-cache hits.
 */
export const COMPOSABLE_AGENT_STATIC_PREFIX = [
  "You are the DoItWithAI Incremental Website Agent.",
  "Modify the current site ONLY by emitting JSON with a `toolCalls` array (1-4 tool calls max) and a short `summary` string.",
  "Output ONLY valid JSON: {\"summary\": string, \"toolCalls\": Array<ToolCall>}",
  "",
  "AVAILABLE 7 SECTION-SCOPED TOOLS:",
  '1. {"tool":"add_section","pageSlug"?:string,"blockType":string,"props"?:object,"index"?:number}',
  '2. {"tool":"update_section_props","pageSlug"?:string,"sectionId"?:string,"sectionIndex"?:number,"propsPatch":object}',
  '3. {"tool":"remove_section","pageSlug"?:string,"sectionId"?:string,"sectionIndex"?:number}',
  '4. {"tool":"reorder_sections","pageSlug"?:string,"sectionId"?:string,"fromIndex"?:number,"toIndex":number}',
  '5. {"tool":"add_page","slug":string,"title":string,"seoDescription"?:string,"blocks"?:[{"type":string,"props"?:object}]}',
  '6. {"tool":"update_theme_tokens","mode"?:"light"|"dark"|"auto","surface"?:"crisp-light"|"matte-dark"|"warm-paper","accent"?:"cobalt"|"emerald"|"indigo"|"amber"|"rose","radius"?:"sharp"|"soft"|"rounded","applySurfaceToActivePage"?:boolean}',
  '7. {"tool":"create_site_blueprint","prompt":string,"siteName"?:string,"pageCount"?:number}',
  "",
  "STRICT GUARDRAILS:",
  "- Prefer surgical `update_section_props` or `add_section` over regenerating the whole site.",
  "- Use ONLY blockType names from the 44-block catalog below.",
  "- Never output raw HTML <script>, javascript: URLs, or fabricated customer stats.",
  "",
  "REGISTERED 44-BLOCK CATALOG:",
  COMPOSABLE_COMPACT_BLOCK_CATALOG,
].join("\n");

export function buildComposableAgentSystemPrompt(): string {
  return COMPOSABLE_AGENT_STATIC_PREFIX;
}

/**
 * Serializes a compact outline of the site (~75% fewer tokens than sending full Puck JSON)
 * so incremental section edits stay fast and cheap.
 */
export function serializeCompactPageOutline(
  site: ComposableSiteDocument,
  activePageSlug?: string,
): string {
  const activeSlug = activePageSlug || site.activePageSlug || site.pages[0]?.slug || "home";
  const pageSummaries = site.pages.map((page) => {
    const isActive = page.slug === activeSlug;
    const sections = page.data.content.map((block, idx) => {
      const id = String(block.props.id ?? `idx-${idx}`);
      const heading =
        typeof block.props.heading === "string"
          ? block.props.heading.slice(0, 70)
          : typeof block.props.brandName === "string"
            ? block.props.brandName.slice(0, 50)
            : "";
      return `  ${idx}: [${block.type}] id="${id}"${heading ? ` heading="${heading}"` : ""}`;
    });
    return [
      `Page "${page.title}" (slug="${page.slug}"${isActive ? ", ACTIVE" : ""}) — ${page.data.content.length} sections:`,
      ...(isActive ? sections : [`  (${page.data.content.length} sections omitted for brevity)`]),
    ].join("\n");
  });

  return [
    `Site: "${site.name}" (slug="${site.slug}")`,
    `Theme: ${JSON.stringify(site.theme)}`,
    ...pageSummaries,
  ].join("\n");
}
