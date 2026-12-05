import { syncPrivateDocumentList } from "@/lib/studio/private-documents";
import { accountLocalStorage } from "@/lib/auth/session-isolation";
import { getTemplate } from "../domain/templates";
import { createDefaultMultiToolBlueprint } from "@/lib/website-builder/preset-registry";
import type { SiteDocument } from "../domain/site-document";
import { createLocalWebsiteProject, deleteLocalWebsiteRecord, getLocalWebsiteRecord, listLocalWebsiteRecords } from "../lib/local-websites-store";

export type WebsiteBuilderModeV6 = "template" | "visual";
export type WebsiteProjectStatusV6 = "draft" | "published";

export interface WebsiteProjectRecordV6 {
  id: string;
  title: string;
  builderMode: WebsiteBuilderModeV6;
  templateSlug?: string;
  nativeStudio?: boolean;
  status: WebsiteProjectStatusV6;
  publicSlug: string | null;
  themePresetId: string;
  themeMode: "light" | "dark";
  prompt?: string;
  documentJson: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface CuratedTemplateMetaV6 {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  pagesCount: number;
  defaultThemePresetId: string;
  defaultThemeMode: "light" | "dark";
  highlights: string[];
}

export const CURATED_TEMPLATES_V6: CuratedTemplateMetaV6[] = [
  {
    slug: "multi-tool-directory",
    name: "Multi-Tool Directory & Hub",
    category: "Tools & SEO",
    tagline: "SEO-ready tool hub with searchable cards, category filters, and companion guides.",
    pagesCount: 4,
    defaultThemePresetId: "indigo-studio",
    defaultThemeMode: "dark",
    highlights: ["Searchable tool cards", "Custom pages & guides", "Image cards supported"],
  },
  {
    slug: "ecommerce-storefront",
    name: "E-Commerce Storefront",
    category: "E-Commerce",
    tagline: "Curated online store with product grid, category filters, cart drawer, and spotlight page.",
    pagesCount: 4,
    defaultThemePresetId: "editorial-paper",
    defaultThemeMode: "light",
    highlights: ["Interactive cart preview", "Local WebP product uploads", "4 storefront pages"],
  },
  {
    slug: "single-tool-website",
    name: "Single-Tool Website",
    category: "Utility App",
    tagline: "Zero-click focused landing page for one flagship AI or calculator utility.",
    pagesCount: 3,
    defaultThemePresetId: "cobalt-slate",
    defaultThemeMode: "dark",
    highlights: ["Interactive hero widget", "FAQ & schema ready", "Fast edge load"],
  },
  {
    slug: "portfolio-personal-brand",
    name: "Portfolio & Personal Brand",
    category: "Portfolio",
    tagline: "Editorial showcase for founders, consultants, developers, and creative studios.",
    pagesCount: 4,
    defaultThemePresetId: "editorial-paper",
    defaultThemeMode: "light",
    highlights: ["Case study cards", "Custom project images", "About & Contact pages"],
  },
  {
    slug: "authority-blog-newsletter",
    name: "Authority Blog & Newsletter",
    category: "Publishing",
    tagline: "Clean publication hub with featured articles, topic tags, and newsletter capture.",
    pagesCount: 3,
    defaultThemePresetId: "cobalt-slate",
    defaultThemeMode: "light",
    highlights: ["Editorial card grid", "Topic categories", "Newsletter signup"],
  },
  {
    slug: "startup-saas-product",
    name: "Startup SaaS & Product",
    category: "SaaS",
    tagline: "High-converting product launch site with feature cards, pricing tiers, and changelog.",
    pagesCount: 4,
    defaultThemePresetId: "emerald-fintech",
    defaultThemeMode: "dark",
    highlights: ["Pricing comparison", "Feature cards", "Custom subpages"],
  },
];

const STORAGE_KEY = "doitwithai.website_projects.v6";

export function slugifySiteTitleV6(title: string): string {
  const base = (title || "my-website")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "my-website";
}

function generateDraftId(prefix: "tpl" | "vis"): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function listWebsiteProjectsV6(): WebsiteProjectRecordV6[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = accountLocalStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const native = parsed.some((project) => project.nativeStudio)
      ? new Map(listLocalWebsiteRecords().map((record) => [record.id, record]))
      : new Map();
    return (parsed as WebsiteProjectRecordV6[]).map((project) => {
      const record = project.nativeStudio ? native.get(project.id) : undefined;
      return record ? {
        ...project,
        title: record.document.identity.name || record.name,
        updatedAt: record.updatedAt,
        status: record.publication ? "published" as const : "draft" as const,
        publicSlug: record.publication?.slug ?? null,
        publishedAt: record.publication?.published_at ?? null,
      } : project;
    }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

function writeProjects(projects: WebsiteProjectRecordV6[]): void {
  if (typeof window === "undefined") return;
  try {
    const previous = listWebsiteProjectsV6();
    accountLocalStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    syncPrivateDocumentList("builder_index", previous, projects, (record) => record.id);
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getWebsiteProjectByIdV6(
  id: string,
): WebsiteProjectRecordV6 | null {
  return listWebsiteProjectsV6().find((p) => p.id === id) || null;
}

export function saveWebsiteProjectV6(
  project: WebsiteProjectRecordV6,
): WebsiteProjectRecordV6 {
  const all = listWebsiteProjectsV6();
  const updated: WebsiteProjectRecordV6 = {
    ...project,
    updatedAt: new Date().toISOString(),
  };
  const idx = all.findIndex((p) => p.id === project.id);
  if (idx >= 0) {
    all[idx] = updated;
  } else {
    all.unshift(updated);
  }
  writeProjects(all);
  return updated;
}

export function createTemplateDraftV6(input: {
  templateSlug: string;
  title?: string;
  documentJson?: Record<string, unknown>;
  sourceDocument?: SiteDocument;
}): WebsiteProjectRecordV6 {
  const template = getTemplate(input.templateSlug);
  const isFlagship = input.templateSlug === "doitwithai-flagship";
  const nativeTemplate = isFlagship ? undefined : template;
  const meta =
    CURATED_TEMPLATES_V6.find((t) => t.slug === input.templateSlug);
  if (!template && !meta) throw new Error("This website template is no longer available.");
  const now = new Date().toISOString();
  const record: WebsiteProjectRecordV6 = {
    id: generateDraftId("tpl"),
    title: (input.title || template?.name || meta?.name || "").trim(),
    builderMode: "template",
    templateSlug: input.templateSlug,
    nativeStudio: Boolean(nativeTemplate),
    status: "draft",
    publicSlug: null,
    themePresetId: meta?.defaultThemePresetId || "cobalt-slate",
    themeMode: meta?.defaultThemeMode ?? "dark",
    documentJson: isFlagship && template ? {
      ...input.documentJson,
      blueprintV2: createDefaultMultiToolBlueprint({
        brandName: template.document.identity.name,
        niche: template.document.identity.role,
      }),
    } : input.documentJson || {},
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
  };
  if (nativeTemplate) {
    const document = input.sourceDocument ?? nativeTemplate.document;
    createLocalWebsiteProject({
      id: record.id,
      name: record.title,
      templateId: nativeTemplate.document.design.template,
      document: { ...document, identity: { ...document.identity, name: input.sourceDocument ? record.title : document.identity.name } },
      autoPublish: false,
      selectForWriter: false,
    });
    if (!getLocalWebsiteRecord(record.id)) throw new Error("Browser storage couldn’t save your website draft.");
  }
  saveWebsiteProjectV6(record);
  if (!getWebsiteProjectByIdV6(record.id)) {
    if (nativeTemplate) deleteLocalWebsiteRecord(record.id);
    throw new Error("Browser storage couldn’t save your website draft.");
  }
  return record;
}

export function createVisualDraftV6(input: {
  title: string;
  prompt?: string;
  themePresetId?: string;
  themeMode?: "light" | "dark";
  documentJson?: Record<string, unknown>;
}): WebsiteProjectRecordV6 {
  const now = new Date().toISOString();
  const record: WebsiteProjectRecordV6 = {
    id: generateDraftId("vis"),
    title: (input.title || "Untitled Visual Site").trim(),
    builderMode: "visual",
    status: "draft",
    publicSlug: null,
    themePresetId: input.themePresetId || "cobalt-slate",
    themeMode: input.themeMode || "dark",
    prompt: input.prompt?.trim() || undefined,
    documentJson: input.documentJson || {},
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
  };
  return saveWebsiteProjectV6(record);
}

export function publishWebsiteProjectV6(
  id: string,
  requestedSlug?: string,
): WebsiteProjectRecordV6 | null {
  const existing = getWebsiteProjectByIdV6(id);
  if (!existing) return null;
  const all = listWebsiteProjectsV6();
  const baseSlug = slugifySiteTitleV6(requestedSlug || existing.publicSlug || existing.title);
  let candidate = baseSlug;
  let counter = 2;
  while (
    all.some((p) => p.id !== id && p.publicSlug && p.publicSlug === candidate)
  ) {
    candidate = `${baseSlug}-${counter++}`;
  }
  return saveWebsiteProjectV6({
    ...existing,
    status: "published",
    publicSlug: candidate,
    publishedAt: new Date().toISOString(),
  });
}

export function duplicateWebsiteProjectV6(
  id: string,
): WebsiteProjectRecordV6 | null {
  const existing = getWebsiteProjectByIdV6(id);
  if (!existing) return null;
  if (existing.nativeStudio) {
    const native = getLocalWebsiteRecord(id);
    if (!native || !existing.templateSlug) return null;
    return createTemplateDraftV6({
      templateSlug: existing.templateSlug,
      title: `${existing.title} (Copy)`,
      sourceDocument: native.document,
    });
  }
  const now = new Date().toISOString();
  const copy: WebsiteProjectRecordV6 = {
    ...existing,
    id: generateDraftId(existing.builderMode === "visual" ? "vis" : "tpl"),
    title: `${existing.title} (Copy)`,
    status: "draft",
    publicSlug: null,
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
  };
  return saveWebsiteProjectV6(copy);
}

export function deleteWebsiteProjectV6(id: string): void {
  const all = listWebsiteProjectsV6();
  if (all.some((project) => project.id === id && project.nativeStudio)) {
    deleteLocalWebsiteRecord(id);
  }
  writeProjects(all.filter((p) => p.id !== id));
}

export function getEditorHrefForProjectV6(project: WebsiteProjectRecordV6): string {
  return project.builderMode === "visual"
    ? `/studio/website-builder/visual/${project.id}`
    : `/studio/website-builder/edit/${project.id}`;
}

export function getPublishedHrefForProjectV6(project: WebsiteProjectRecordV6) {
  return project.publicSlug ? `${project.nativeStudio ? "/p" : "/sites"}/${encodeURIComponent(project.publicSlug)}` : null;
}
