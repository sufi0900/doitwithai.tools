"use client";

import {
  DEMO_COMPOSABLE_SLUG,
  createDefaultComposableSiteDocument,
  getDemoComposableSiteDocument,
  normalizeComposablePageSlug,
  safeValidateComposableSiteDocument,
  sanitizePuckData,
  validateComposableSiteDocument,
  type ComposablePageRecord,
  type ComposableSiteDocument,
} from "./schema";

export const COMPOSABLE_SITES_STORAGE_KEY = "doitwithai-composable-sites-v1";

export function listComposableSites(): ComposableSiteDocument[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(COMPOSABLE_SITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: ComposableSiteDocument[] = [];
    for (const item of parsed) {
      const checked = safeValidateComposableSiteDocument(item);
      if (checked.success) {
        valid.push(checked.data);
      }
    }
    return valid.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

function writeComposableSites(sites: ComposableSiteDocument[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      COMPOSABLE_SITES_STORAGE_KEY,
      JSON.stringify(sites),
    );
  } catch {
    // Ignore localStorage quota errors cleanly.
  }
}

export function getComposableSite(
  projectId: string,
): ComposableSiteDocument | null {
  return listComposableSites().find((site) => site.projectId === projectId) ?? null;
}

export function getComposableSiteBySlug(
  slug: string,
): ComposableSiteDocument | null {
  const sites = listComposableSites();
  const matched =
    sites.find((site) => site.slug === slug || site.projectId === slug) ?? null;
  if (matched) return matched;
  if (slug === DEMO_COMPOSABLE_SLUG || slug === "demo") {
    return getDemoComposableSiteDocument();
  }
  return null;
}

export function saveComposableSite(
  site: ComposableSiteDocument,
): ComposableSiteDocument {
  const sanitizedPages = site.pages.map((page) => ({
    ...page,
    data: sanitizePuckData(page.data),
  }));
  const validated = validateComposableSiteDocument({
    ...site,
    pages: sanitizedPages,
    updatedAt: new Date().toISOString(),
  });

  const existing = listComposableSites().filter(
    (entry) => entry.projectId !== validated.projectId,
  );
  writeComposableSites([validated, ...existing]);
  return validated;
}

export function ensureComposableSite(
  projectId: string,
): ComposableSiteDocument {
  const existing = getComposableSite(projectId);
  if (existing) {
    if (projectId === "demo") {
      const demo = getDemoComposableSiteDocument();
      const existingSlugs = new Set(existing.pages.map((page) => page.slug));
      const missingShowcasePages = demo.pages.filter(
        (page) => !existingSlugs.has(page.slug),
      );
      if (missingShowcasePages.length > 0) {
        return saveComposableSite({
          ...existing,
          pages: [...existing.pages, ...missingShowcasePages],
        });
      }
    }
    return existing;
  }

  const starter =
    projectId === "demo"
      ? getDemoComposableSiteDocument()
      : createDefaultComposableSiteDocument({
          projectId,
          name: "Custom Composable Website",
        });

  return saveComposableSite(starter);
}

export function addComposablePage(
  site: ComposableSiteDocument,
  { title, slug }: { title: string; slug?: string },
): ComposableSiteDocument {
  const cleanTitle = title.trim().slice(0, 120) || "New Page";
  const baseSlug = normalizeComposablePageSlug(slug || cleanTitle);
  const existingSlugs = new Set(site.pages.map((p) => p.slug));
  let finalSlug = baseSlug;
  let suffix = 2;
  while (existingSlugs.has(finalSlug)) {
    finalSlug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const newPage: ComposablePageRecord = {
    slug: finalSlug,
    title: cleanTitle,
    seoDescription: `${cleanTitle} — ${site.name}`,
    data: {
      root: { props: { title: `${site.name} — ${cleanTitle}` } },
      content: [
        {
          type: "HeroSection",
          props: {
            id: `hero-${finalSlug}-1`,
            variant: "crisp-light",
            align: "left",
            eyebrow: cleanTitle.toUpperCase(),
            heading: cleanTitle,
            subheading:
              "Edit this hero or drag additional blocks from the left panel to compose this page.",
            primaryCtaLabel: "Back to Home",
            primaryCtaHref: `/c/${site.slug}`,
            secondaryCtaLabel: "",
            secondaryCtaHref: "",
          },
        },
        {
          type: "RichTextBlock",
          props: {
            id: `richtext-${finalSlug}-1`,
            width: "narrow",
            surface: "crisp-light",
            heading: `${cleanTitle} Overview`,
            body: "Add structured paragraphs, features, or calls to action for visitors on this page.",
          },
        },
      ],
    },
  };

  return saveComposableSite({
    ...site,
    revision: site.revision + 1,
    activePageSlug: finalSlug,
    pages: [...site.pages, newPage],
  });
}
