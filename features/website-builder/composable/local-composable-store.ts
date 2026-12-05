"use client";

import { syncPrivateDocumentList } from "@/lib/studio/private-documents";
import { accountLocalStorage } from "@/lib/auth/session-isolation";
import { browserAccounts } from "@/features/tools-workspace/supabase";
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
export const COMPOSABLE_CREDITS_STORAGE_KEY = "doitwithai-composable-credits-v1";

export interface ComposableUsageState {
  monthKey: string;
  creditsUsed: number;
  freeDraftsUsed: number;
}

function currentMonthKey(): string {
  return new Date().toISOString().slice(0, 7);
}

export function loadComposableUsageState(): ComposableUsageState {
  const monthKey = currentMonthKey();
  if (typeof window === "undefined") {
    return { monthKey, creditsUsed: 0, freeDraftsUsed: 0 };
  }
  try {
    const raw = accountLocalStorage.getItem(COMPOSABLE_CREDITS_STORAGE_KEY);
    if (!raw) return { monthKey, creditsUsed: 0, freeDraftsUsed: 0 };
    const parsed = JSON.parse(raw) as Partial<ComposableUsageState>;
    if (parsed.monthKey !== monthKey) {
      return { monthKey, creditsUsed: 0, freeDraftsUsed: 0 };
    }
    return {
      monthKey,
      creditsUsed: Math.max(0, Math.floor(Number(parsed.creditsUsed) || 0)),
      freeDraftsUsed: Math.max(0, Math.floor(Number(parsed.freeDraftsUsed) || 0)),
    };
  } catch {
    return { monthKey, creditsUsed: 0, freeDraftsUsed: 0 };
  }
}

export function recordComposableUsageDelta(delta: {
  credits?: number;
  isDraft?: boolean;
}): ComposableUsageState {
  const current = loadComposableUsageState();
  const next: ComposableUsageState = {
    monthKey: current.monthKey,
    creditsUsed: current.creditsUsed + Math.max(0, Math.floor(delta.credits || 0)),
    freeDraftsUsed: current.freeDraftsUsed + (delta.isDraft ? 1 : 0),
  };
  if (typeof window !== "undefined") {
    try {
      accountLocalStorage.setItem(
        COMPOSABLE_CREDITS_STORAGE_KEY,
        JSON.stringify(next),
      );
    } catch {
      // Ignore storage quota errors cleanly.
    }
  }
  return next;
}

export async function getComposableRequestHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  try {
    const client = await browserAccounts();
    const result = await client?.auth.getSession();
    const token = result?.data?.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Unauthenticated preview sessions work cleanly without Bearer auth.
  }
  return headers;
}

export function listComposableSites(): ComposableSiteDocument[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = accountLocalStorage.getItem(COMPOSABLE_SITES_STORAGE_KEY);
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
    const previous = listComposableSites();
    accountLocalStorage.setItem(
      COMPOSABLE_SITES_STORAGE_KEY,
      JSON.stringify(sites),
    );
    syncPrivateDocumentList("composable_site", previous, sites, (record) => record.projectId);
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
