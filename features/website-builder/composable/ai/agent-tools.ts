import { z } from "zod";
import {
  COMPOSABLE_ACCENT_OPTIONS,
  COMPOSABLE_RADIUS_OPTIONS,
  COMPOSABLE_SURFACE_OPTIONS,
  COMPOSABLE_THEME_MODES,
  REGISTERED_COMPOSABLE_BLOCK_TYPES,
  normalizeComposablePageSlug,
  sanitizePuckData,
  validateComposableSiteDocument,
  type ComposableBlockNode,
  type ComposablePageRecord,
  type ComposableSiteDocument,
  type ComposableThemeTokens,
} from "../schema";
import { resolveSafeVideoEmbedUrl, sanitizeEmbedHtml } from "../sanitize-html";
import { safeHref } from "../tokens";
import {
  buildDeterministicFallbackSite,
  classifyPromptIntent,
} from "./prompt-to-site-blueprint";

export const AGENT_TOOL_NAMES = [
  "add_section",
  "update_section_props",
  "remove_section",
  "reorder_sections",
  "add_page",
  "update_theme_tokens",
  "create_site_blueprint",
] as const;

export type AgentToolName = (typeof AGENT_TOOL_NAMES)[number];

export type ComposableAgentToolCall =
  | {
      tool: "add_section";
      pageSlug?: string;
      blockType: string;
      props?: Record<string, unknown>;
      index?: number;
    }
  | {
      tool: "update_section_props";
      pageSlug?: string;
      sectionId?: string;
      sectionIndex?: number;
      propsPatch: Record<string, unknown>;
    }
  | {
      tool: "remove_section";
      pageSlug?: string;
      sectionId?: string;
      sectionIndex?: number;
      allowEmpty?: boolean;
    }
  | {
      tool: "reorder_sections";
      pageSlug?: string;
      sectionId?: string;
      fromIndex?: number;
      toIndex: number;
    }
  | {
      tool: "add_page";
      slug: string;
      title: string;
      seoDescription?: string;
      blocks?: Array<{ type: string; props?: Record<string, unknown> }>;
    }
  | {
      tool: "update_theme_tokens";
      mode?: ComposableThemeTokens["mode"];
      surface?: ComposableThemeTokens["surface"];
      accent?: ComposableThemeTokens["accent"];
      radius?: ComposableThemeTokens["radius"];
      applySurfaceToActivePage?: boolean;
    }
  | {
      tool: "create_site_blueprint";
      prompt: string;
      siteName?: string;
      pageCount?: number;
    };

export interface ApplyToolResult {
  site: ComposableSiteDocument;
  summary: string;
  changedPageSlug: string;
  affectedSectionId?: string;
  warnings: string[];
}

let cachedToolCallSchema: z.ZodType<ComposableAgentToolCall> | null = null;

/**
 * Lazy Zod schema for all 7 Phase C5 section-scoped agent tools.
 */
export function getAgentToolCallSchema(): z.ZodType<ComposableAgentToolCall> {
  if (cachedToolCallSchema) {
    return cachedToolCallSchema;
  }

  cachedToolCallSchema = z.discriminatedUnion("tool", [
    z.object({
      tool: z.literal("add_section"),
      pageSlug: z.string().trim().min(1).max(80).optional(),
      blockType: z.string().trim().min(1).max(80),
      props: z.record(z.string(), z.unknown()).optional(),
      index: z.number().int().min(0).max(100).optional(),
    }),
    z.object({
      tool: z.literal("update_section_props"),
      pageSlug: z.string().trim().min(1).max(80).optional(),
      sectionId: z.string().trim().min(1).max(120).optional(),
      sectionIndex: z.number().int().min(0).max(100).optional(),
      propsPatch: z.record(z.string(), z.unknown()),
    }),
    z.object({
      tool: z.literal("remove_section"),
      pageSlug: z.string().trim().min(1).max(80).optional(),
      sectionId: z.string().trim().min(1).max(120).optional(),
      sectionIndex: z.number().int().min(0).max(100).optional(),
      allowEmpty: z.boolean().optional(),
    }),
    z.object({
      tool: z.literal("reorder_sections"),
      pageSlug: z.string().trim().min(1).max(80).optional(),
      sectionId: z.string().trim().min(1).max(120).optional(),
      fromIndex: z.number().int().min(0).max(100).optional(),
      toIndex: z.number().int().min(0).max(100),
    }),
    z.object({
      tool: z.literal("add_page"),
      slug: z.string().trim().min(1).max(80),
      title: z.string().trim().min(1).max(120),
      seoDescription: z.string().trim().max(320).optional(),
      blocks: z
        .array(
          z.object({
            type: z.string().trim().min(1).max(80),
            props: z.record(z.string(), z.unknown()).optional(),
          }),
        )
        .max(20)
        .optional(),
    }),
    z.object({
      tool: z.literal("update_theme_tokens"),
      mode: z.enum(COMPOSABLE_THEME_MODES).optional(),
      surface: z.enum(COMPOSABLE_SURFACE_OPTIONS).optional(),
      accent: z.enum(COMPOSABLE_ACCENT_OPTIONS).optional(),
      radius: z.enum(COMPOSABLE_RADIUS_OPTIONS).optional(),
      applySurfaceToActivePage: z.boolean().optional(),
    }),
    z.object({
      tool: z.literal("create_site_blueprint"),
      prompt: z.string().trim().min(6).max(2000),
      siteName: z.string().trim().min(1).max(120).optional(),
      pageCount: z.number().int().min(1).max(6).optional(),
    }),
  ]);

  return cachedToolCallSchema;
}

const REGISTERED_SET = new Set<string>(REGISTERED_COMPOSABLE_BLOCK_TYPES);
const HREF_KEY_RE = /(href|url)$/i;

function sanitizePatchValue(
  blockType: string,
  value: unknown,
  keyName?: string,
): unknown {
  if (typeof value === "string") {
    if (blockType === "CustomHtmlEmbed" && keyName === "html") {
      return sanitizeEmbedHtml(value);
    }
    if (blockType === "VideoEmbedCard" && keyName === "videoUrl") {
      const trimmed = value.trim();
      return trimmed && resolveSafeVideoEmbedUrl(trimmed) ? trimmed : "";
    }
    if (keyName && HREF_KEY_RE.test(keyName)) {
      return value.trim() ? safeHref(value) : "";
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizePatchValue(blockType, item));
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = sanitizePatchValue(blockType, v, k);
    }
    return out;
  }
  return value;
}

function findPageIndex(
  pages: ComposablePageRecord[],
  targetSlug: string | undefined,
  fallbackSlug: string,
): number {
  const desired = targetSlug?.trim() || fallbackSlug;
  const idx = pages.findIndex((p) => p.slug === desired);
  return idx >= 0 ? idx : 0;
}

function resolveSectionIndex(
  content: ComposableBlockNode[],
  sectionId?: string,
  sectionIndex?: number,
): number {
  if (sectionId) {
    const byId = content.findIndex((b) => String(b.props.id ?? "") === sectionId);
    if (byId >= 0) return byId;
  }
  if (
    typeof sectionIndex === "number" &&
    sectionIndex >= 0 &&
    sectionIndex < content.length
  ) {
    return sectionIndex;
  }
  return -1;
}

/**
 * Immutably applies a single section-scoped AI tool call to a ComposableSiteDocument.
 * Safe for Puck history / 1-click Undo because it never mutates the input object.
 */
export function applyComposableAgentToolCall(
  site: ComposableSiteDocument,
  call: ComposableAgentToolCall,
  activePageSlug?: string,
): ApplyToolResult {
  const warnings: string[] = [];
  const currentPageSlug = activePageSlug || site.activePageSlug || site.pages[0]?.slug || "home";
  const nextRevision = site.revision + 1;
  const now = new Date().toISOString();

  if (call.tool === "create_site_blueprint") {
    const intent = classifyPromptIntent({
      prompt: call.prompt,
      siteName: call.siteName || site.name,
      pageCount: call.pageCount,
      projectId: site.projectId,
    });
    const rebuilt = buildDeterministicFallbackSite(
      {
        prompt: call.prompt,
        projectId: site.projectId,
        siteName: call.siteName || site.name,
        pageCount: call.pageCount,
      },
      intent,
    );
    const nextSite = validateComposableSiteDocument({
      ...rebuilt,
      projectId: site.projectId,
      slug: site.slug,
      revision: nextRevision,
      updatedAt: now,
    });
    return {
      site: nextSite,
      summary: `Generated a ${nextSite.pages.length}-page ${intent.archetype} blueprint.`,
      changedPageSlug: nextSite.activePageSlug,
      warnings,
    };
  }

  if (call.tool === "update_theme_tokens") {
    const nextTheme: ComposableThemeTokens = {
      mode: call.mode ?? site.theme.mode,
      surface: call.surface ?? site.theme.surface,
      accent: call.accent ?? site.theme.accent,
      radius: call.radius ?? site.theme.radius,
    };

    const nextPages = site.pages.map((page) => {
      if (!call.applySurfaceToActivePage || !call.surface || page.slug !== currentPageSlug) {
        return page;
      }
      return {
        ...page,
        data: {
          ...page.data,
          content: page.data.content.map((block) => ({
            ...block,
            props: {
              ...block.props,
              ...("surface" in block.props ? { surface: call.surface } : {}),
              ...("variant" in block.props &&
              (block.props.variant === "crisp-light" ||
                block.props.variant === "matte-dark" ||
                block.props.variant === "warm-paper")
                ? { variant: call.surface }
                : {}),
            },
          })),
        },
      };
    });

    const nextSite = validateComposableSiteDocument({
      ...site,
      theme: nextTheme,
      pages: nextPages,
      revision: nextRevision,
      updatedAt: now,
    });
    return {
      site: nextSite,
      summary: `Updated theme tokens (${nextTheme.mode} / ${nextTheme.surface} / ${nextTheme.accent} / ${nextTheme.radius}).`,
      changedPageSlug: currentPageSlug,
      warnings,
    };
  }

  if (call.tool === "add_page") {
    let cleanSlug = normalizeComposablePageSlug(call.slug || call.title);
    const existingSlugs = new Set(site.pages.map((p) => p.slug));
    if (existingSlugs.has(cleanSlug)) {
      cleanSlug = `${cleanSlug}-${site.pages.length + 1}`;
      warnings.push(`Page slug already existed; created "${cleanSlug}" instead.`);
    }

    const rawBlocks =
      call.blocks && call.blocks.length > 0
        ? call.blocks.map((b, idx) => ({
            type: b.type,
            props: {
              id: `${b.type.toLowerCase()}-${cleanSlug}-${idx + 1}`,
              ...(sanitizePatchValue(b.type, b.props ?? {}) as Record<string, unknown>),
            },
          }))
        : [
            {
              type: "HeroCenteredEditorial",
              props: {
                id: `hero-${cleanSlug}-1`,
                variant: site.theme.surface,
                eyebrow: site.name.toUpperCase(),
                heading: call.title,
                subheading:
                  call.seoDescription ||
                  `Dedicated ${call.title} page built with composable blocks.`,
                primaryCtaLabel: "Back to Home",
                primaryCtaHref: `/c/${site.slug}`,
                secondaryCtaLabel: "",
                secondaryCtaHref: "",
              },
            },
          ];

    const sanitizedData = sanitizePuckData(
      {
        root: { props: { title: `${site.name} — ${call.title}` } },
        content: rawBlocks,
      },
      REGISTERED_COMPOSABLE_BLOCK_TYPES,
    );

    const newPage: ComposablePageRecord = {
      slug: cleanSlug,
      title: call.title.trim().slice(0, 120),
      seoDescription:
        call.seoDescription?.trim().slice(0, 320) || `${site.name} — ${call.title}`,
      data: sanitizedData,
    };

    const nextSite = validateComposableSiteDocument({
      ...site,
      activePageSlug: cleanSlug,
      pages: [...site.pages, newPage],
      revision: nextRevision,
      updatedAt: now,
    });

    return {
      site: nextSite,
      summary: `Added page "${newPage.title}" (/${cleanSlug}) with ${sanitizedData.content.length} section(s).`,
      changedPageSlug: cleanSlug,
      warnings,
    };
  }

  const pageIdx = findPageIndex(site.pages, call.pageSlug, currentPageSlug);
  const targetPage = site.pages[pageIdx];
  const currentContent = [...targetPage.data.content];

  if (call.tool === "add_section") {
    if (!REGISTERED_SET.has(call.blockType)) {
      warnings.push(`Blocked unregistered component "${call.blockType}".`);
      return {
        site,
        summary: `Skipped unregistered block "${call.blockType}".`,
        changedPageSlug: targetPage.slug,
        warnings,
      };
    }

    const cleanedProps = sanitizePatchValue(
      call.blockType,
      call.props ?? {},
    ) as Record<string, unknown>;
    const newId =
      typeof cleanedProps.id === "string" && cleanedProps.id.trim()
        ? cleanedProps.id.trim()
        : `${call.blockType.toLowerCase()}-${targetPage.slug}-${Date.now().toString(36)}`;
    cleanedProps.id = newId;

    const insertAt =
      typeof call.index === "number"
        ? Math.min(Math.max(call.index, 0), currentContent.length)
        : currentContent.length;

    currentContent.splice(insertAt, 0, {
      type: call.blockType,
      props: cleanedProps,
    });

    const nextPages = site.pages.map((p, i) =>
      i === pageIdx ? { ...p, data: { ...p.data, content: currentContent } } : p,
    );

    const nextSite = validateComposableSiteDocument({
      ...site,
      pages: nextPages,
      revision: nextRevision,
      updatedAt: now,
    });

    return {
      site: nextSite,
      summary: `Added ${call.blockType} to "${targetPage.title}" at position ${insertAt + 1}.`,
      changedPageSlug: targetPage.slug,
      affectedSectionId: newId,
      warnings,
    };
  }

  if (call.tool === "update_section_props") {
    const idx = resolveSectionIndex(currentContent, call.sectionId, call.sectionIndex);
    if (idx < 0) {
      warnings.push("Target section not found for update_section_props.");
      return {
        site,
        summary: `Could not locate target section on "${targetPage.title}".`,
        changedPageSlug: targetPage.slug,
        warnings,
      };
    }

    const existing = currentContent[idx];
    const sanitizedPatch = sanitizePatchValue(
      existing.type,
      call.propsPatch,
    ) as Record<string, unknown>;
    const preservedId = String(existing.props.id ?? `${existing.type.toLowerCase()}-${idx + 1}`);

    currentContent[idx] = {
      ...existing,
      props: {
        ...existing.props,
        ...sanitizedPatch,
        id: preservedId,
      },
    };

    const nextPages = site.pages.map((p, i) =>
      i === pageIdx ? { ...p, data: { ...p.data, content: currentContent } } : p,
    );

    const nextSite = validateComposableSiteDocument({
      ...site,
      pages: nextPages,
      revision: nextRevision,
      updatedAt: now,
    });

    return {
      site: nextSite,
      summary: `Updated ${existing.type} (#${preservedId}) on "${targetPage.title}".`,
      changedPageSlug: targetPage.slug,
      affectedSectionId: preservedId,
      warnings,
    };
  }

  if (call.tool === "remove_section") {
    const idx = resolveSectionIndex(currentContent, call.sectionId, call.sectionIndex);
    if (idx < 0) {
      warnings.push("Target section not found for remove_section.");
      return {
        site,
        summary: `No matching section found to remove on "${targetPage.title}".`,
        changedPageSlug: targetPage.slug,
        warnings,
      };
    }
    if (currentContent.length <= 1 && !call.allowEmpty) {
      warnings.push("Kept the last remaining section to avoid a blank page.");
      return {
        site,
        summary: `Cannot remove the only section on "${targetPage.title}" without allowEmpty.`,
        changedPageSlug: targetPage.slug,
        warnings,
      };
    }

    const [removed] = currentContent.splice(idx, 1);
    const nextPages = site.pages.map((p, i) =>
      i === pageIdx ? { ...p, data: { ...p.data, content: currentContent } } : p,
    );

    const nextSite = validateComposableSiteDocument({
      ...site,
      pages: nextPages,
      revision: nextRevision,
      updatedAt: now,
    });

    return {
      site: nextSite,
      summary: `Removed ${removed.type} from "${targetPage.title}".`,
      changedPageSlug: targetPage.slug,
      affectedSectionId: String(removed.props.id ?? ""),
      warnings,
    };
  }

  // reorder_sections
  const fromIdx = resolveSectionIndex(currentContent, call.sectionId, call.fromIndex);
  if (fromIdx < 0) {
    warnings.push("Target section not found for reorder_sections.");
    return {
      site,
      summary: `Could not locate section to reorder on "${targetPage.title}".`,
      changedPageSlug: targetPage.slug,
      warnings,
    };
  }

  const boundedTo = Math.min(Math.max(call.toIndex, 0), currentContent.length - 1);
  const [moved] = currentContent.splice(fromIdx, 1);
  currentContent.splice(boundedTo, 0, moved);

  const nextPages = site.pages.map((p, i) =>
    i === pageIdx ? { ...p, data: { ...p.data, content: currentContent } } : p,
  );

  const nextSite = validateComposableSiteDocument({
    ...site,
    pages: nextPages,
    revision: nextRevision,
    updatedAt: now,
  });

  return {
    site: nextSite,
    summary: `Moved ${moved.type} from position ${fromIdx + 1} to ${boundedTo + 1} on "${targetPage.title}".`,
    changedPageSlug: targetPage.slug,
    affectedSectionId: String(moved.props.id ?? ""),
    warnings,
  };
}

export function applyComposableAgentToolBatch(
  site: ComposableSiteDocument,
  calls: ComposableAgentToolCall[],
  activePageSlug?: string,
): ApplyToolResult {
  let workingSite = site;
  let lastPageSlug = activePageSlug || site.activePageSlug;
  let lastSectionId: string | undefined;
  const summaries: string[] = [];
  const warnings: string[] = [];

  for (const call of calls) {
    const step = applyComposableAgentToolCall(workingSite, call, lastPageSlug);
    workingSite = step.site;
    lastPageSlug = step.changedPageSlug;
    if (step.affectedSectionId) lastSectionId = step.affectedSectionId;
    summaries.push(step.summary);
    warnings.push(...step.warnings);
  }

  return {
    site: workingSite,
    summary: summaries.join(" "),
    changedPageSlug: lastPageSlug,
    affectedSectionId: lastSectionId,
    warnings,
  };
}
