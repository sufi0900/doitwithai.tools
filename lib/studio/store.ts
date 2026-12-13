"use client";

import { accountLocalStorage, accountSessionStorage, scopedBrowserKey } from "@/lib/auth/session-isolation";
import type {
  ConnectedStudioSite,
  EditorialPlannerItem,
  ExistingPageOptimizationPlan,
  PlanTierId,
  SavedKeywordItem,
  StudioCopilotMessage,
  StudioWorkspaceState,
} from "./types";

import { isObsoleteOnboardingKeyword, sanitizeSiteNiche } from "./brand-dna-cleaner";
import { studioSiteKey } from "./site-scope";

export const STUDIO_STORAGE_KEY = "doitwithai_diy_studio_v1";
const TAB_SITE_KEY = "studio:activeSiteId";
const STUDIO_EVENT = "doitwithai:studio-updated";
const STUDIO_DRAWER_EVENT = "doitwithai:studio-drawer";

export type StudioDrawerAction =
  | { type: "open-copilot"; prompt?: string; autoSend?: boolean }
  | { type: "open-tool"; slug: string; title?: string }
  | {
      type: "open-playbook";
      slug: string;
      title: string;
      url: string;
      summary?: string;
      relatedTools?: Array<{ slug: string; name: string }>;
    }
  | { type: "close" };

export function dispatchStudioDrawer(action: StudioDrawerAction) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(STUDIO_DRAWER_EVENT, { detail: action }));
}

export function subscribeStudioDrawer(
  listener: (action: StudioDrawerAction) => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<StudioDrawerAction>;
    if (custom.detail) listener(custom.detail);
  };
  window.addEventListener(STUDIO_DRAWER_EVENT, handler);
  return () => window.removeEventListener(STUDIO_DRAWER_EVENT, handler);
}

export function currentUtcMonthKey(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function createDefaultStudioState(): StudioWorkspaceState {
  return {
    version: 1,
    guestPassActive: false,
    planTier: "free",
    billingCycle: "yearly",
    activeSiteId: null,
    sites: [],
    keywords: [],
    plannerItems: [],
    savedPromptIds: [],
    pageOptimizations: [],
    completedPlaybookSlugs: [],
    copilotMessagesBySite: {},
    usage: {
      monthKey: currentUtcMonthKey(),
      articlesGenerated: 0,
      auditsRun: 0,
      keywordBatchesRun: 0,
    },
  };
}

export function rememberActiveStudioSite(siteId: string | null): void {
  try {
    if (siteId) accountSessionStorage.setItem(TAB_SITE_KEY, siteId);
    else accountSessionStorage.removeItem(TAB_SITE_KEY);
  } catch {}
}

const PLANNER_STATUS_RANK: Record<EditorialPlannerItem["status"], number> = {
  idea: 0,
  outlined: 1,
  drafting: 2,
  review: 3,
  scheduled: 4,
  published: 5,
};

function normalizePlannerIdentity(value: string | undefined): string {
  return (value || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function mergePlannerItems(
  existing: EditorialPlannerItem,
  incoming: EditorialPlannerItem,
): EditorialPlannerItem {
  const incomingNewer = (incoming.updatedAtIso || "") >= (existing.updatedAtIso || "");
  const primary = incomingNewer ? incoming : existing;
  const secondary = incomingNewer ? existing : incoming;
  const status =
    PLANNER_STATUS_RANK[primary.status] >= PLANNER_STATUS_RANK[secondary.status]
      ? primary.status
      : secondary.status;

  return {
    ...secondary,
    ...primary,
    id: existing.id,
    title: primary.title || secondary.title,
    targetKeyword: primary.targetKeyword || secondary.targetKeyword,
    dueDate: primary.dueDate || secondary.dueDate,
    status,
    scheduleMode: primary.scheduleMode || secondary.scheduleMode,
    scheduledRunAtIso: primary.scheduledRunAtIso || secondary.scheduledRunAtIso,
    ianaTimeZone: primary.ianaTimeZone || secondary.ianaTimeZone,
    clusterRole: primary.clusterRole || secondary.clusterRole,
    jobStatus: primary.jobStatus || secondary.jobStatus,
    publishedAtIso: primary.publishedAtIso || secondary.publishedAtIso,
    writerUrl: primary.writerUrl || secondary.writerUrl,
    articleProjectId: primary.articleProjectId || secondary.articleProjectId,
    sourceKeywordId: primary.sourceKeywordId || secondary.sourceKeywordId,
    notes: primary.notes || secondary.notes,
    checklist: {
      keywordLocked: Boolean(existing.checklist?.keywordLocked || incoming.checklist?.keywordLocked),
      outlineReviewed: Boolean(existing.checklist?.outlineReviewed || incoming.checklist?.outlineReviewed),
      eeatAdded: Boolean(existing.checklist?.eeatAdded || incoming.checklist?.eeatAdded),
      infographicReady: Boolean(existing.checklist?.infographicReady || incoming.checklist?.infographicReady),
      internalLinksChecked: Boolean(existing.checklist?.internalLinksChecked || incoming.checklist?.internalLinksChecked),
      publishedManually: Boolean(existing.checklist?.publishedManually || incoming.checklist?.publishedManually),
    },
    updatedAtIso: incomingNewer ? incoming.updatedAtIso : existing.updatedAtIso,
  };
}

/**
 * Guarantees that each article/keyword appears at most once per site in the Editorial Planner.
 * Deduplicates by:
 * 1) `articleProjectId`
 * 2) `sourceKeywordId`
 * 3) normalized `(siteId, targetKeyword || title)`
 */
export function dedupePlannerItems(
  items: EditorialPlannerItem[],
): EditorialPlannerItem[] {
  const result: EditorialPlannerItem[] = [];
  const byProject = new Map<string, number>();
  const byKeywordId = new Map<string, number>();
  const byTopic = new Map<string, number>();

  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const siteKey = item.siteId || "general";
    const projectKey = item.articleProjectId ? `${siteKey}::proj::${item.articleProjectId}` : "";
    const keywordIdKey = item.sourceKeywordId ? `${siteKey}::kwid::${item.sourceKeywordId}` : "";
    const normalizedTopic = normalizePlannerIdentity(item.targetKeyword || item.title);
    const topicKey = normalizedTopic ? `${siteKey}::topic::${normalizedTopic}` : "";

    let matchIndex: number | undefined;
    if (projectKey && byProject.has(projectKey)) matchIndex = byProject.get(projectKey);
    else if (keywordIdKey && byKeywordId.has(keywordIdKey)) matchIndex = byKeywordId.get(keywordIdKey);
    else if (topicKey && byTopic.has(topicKey)) matchIndex = byTopic.get(topicKey);

    if (matchIndex !== undefined) {
      const merged = mergePlannerItems(result[matchIndex]!, item);
      result[matchIndex] = merged;
      if (merged.articleProjectId) byProject.set(`${siteKey}::proj::${merged.articleProjectId}`, matchIndex);
      if (merged.sourceKeywordId) byKeywordId.set(`${siteKey}::kwid::${merged.sourceKeywordId}`, matchIndex);
      const mergedTopic = normalizePlannerIdentity(merged.targetKeyword || merged.title);
      if (mergedTopic) byTopic.set(`${siteKey}::topic::${mergedTopic}`, matchIndex);
    } else {
      const idx = result.length;
      result.push(item);
      if (projectKey) byProject.set(projectKey, idx);
      if (keywordIdKey) byKeywordId.set(keywordIdKey, idx);
      if (topicKey) byTopic.set(topicKey, idx);
    }
  }
  return result;
}

export function loadStudioState(): StudioWorkspaceState {
  if (typeof window === "undefined") return createDefaultStudioState();
  try {
    const raw = accountLocalStorage.getItem(STUDIO_STORAGE_KEY);
    if (!raw) return createDefaultStudioState();
    const parsed = JSON.parse(raw) as Partial<StudioWorkspaceState> & { scopedSiteIds?: string[] };
    if (Array.isArray(parsed.scopedSiteIds)) {
      const scopes = [...parsed.scopedSiteIds, null].map((id) => {
        try {
          return JSON.parse(accountLocalStorage.getItem(studioSiteKey(id, "workspace")) || "{}") as Partial<StudioWorkspaceState>;
        } catch {
          return {};
        }
      });
      parsed.sites = scopes.flatMap((scope) => scope.sites || []);
      parsed.keywords = scopes.flatMap((scope) => scope.keywords || []);
      parsed.plannerItems = scopes.flatMap((scope) => scope.plannerItems || []);
      parsed.pageOptimizations = scopes.flatMap((scope) => scope.pageOptimizations || []);
      parsed.copilotMessagesBySite = Object.assign({}, ...scopes.map((scope) => scope.copilotMessagesBySite));
    }
    let tabSite: string | null = null;
    try { tabSite = accountSessionStorage.getItem(TAB_SITE_KEY); } catch {}
    if (tabSite && parsed.sites?.some((site) => site.id === tabSite)) parsed.activeSiteId = tabSite;
    const defaults = createDefaultStudioState();
    const monthKey = currentUtcMonthKey();
    const usage =
      parsed.usage && parsed.usage.monthKey === monthKey
        ? parsed.usage
        : defaults.usage;
    return {
      ...defaults,
      ...parsed,
      sites: Array.isArray(parsed.sites) ? parsed.sites : [],
      keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
      plannerItems: Array.isArray(parsed.plannerItems) ? dedupePlannerItems(parsed.plannerItems) : [],
      savedPromptIds: Array.isArray(parsed.savedPromptIds)
        ? parsed.savedPromptIds
        : [],
      pageOptimizations: Array.isArray(parsed.pageOptimizations)
        ? parsed.pageOptimizations
        : [],
      completedPlaybookSlugs: Array.isArray(parsed.completedPlaybookSlugs)
        ? parsed.completedPlaybookSlugs
        : [],
      copilotMessagesBySite:
        parsed.copilotMessagesBySite &&
        typeof parsed.copilotMessagesBySite === "object"
          ? parsed.copilotMessagesBySite
          : {},
      usage,
    };
  } catch {
    return createDefaultStudioState();
  }
}

/**
 * Optimistic instant persistence (<2ms localStorage write + custom event broadcast)
 */
export function saveStudioStateOptimistic(
  updater:
    | StudioWorkspaceState
    | ((prev: StudioWorkspaceState) => StudioWorkspaceState),
): StudioWorkspaceState {
  const prev = loadStudioState();
  const rawNext = typeof updater === "function" ? updater(prev) : updater;
  if (rawNext === prev) return prev;
  const dedupedPlanner = dedupePlannerItems(rawNext.plannerItems);
  const next =
    dedupedPlanner.length === rawNext.plannerItems.length &&
    dedupedPlanner.every((item, idx) => item === rawNext.plannerItems[idx])
      ? rawNext
      : { ...rawNext, plannerItems: dedupedPlanner };
  if (typeof window !== "undefined") {
    if (next.activeSiteId !== prev.activeSiteId) rememberActiveStudioSite(next.activeSiteId);
    try {
      const { sites, keywords, plannerItems, pageOptimizations, copilotMessagesBySite, ...preferences } = next;
      const ids = new Set(sites.map((site) => site.id));
      const scopeIds = new Set([
        ...ids,
        ...keywords.map((item) => item.siteId),
        ...plannerItems.map((item) => item.siteId),
        ...pageOptimizations.map((item) => item.siteId),
        ...Object.keys(copilotMessagesBySite),
      ].filter((id) => id && id !== "general"));
      const scopes = new Map<string | null, Pick<StudioWorkspaceState, "sites" | "keywords" | "plannerItems" | "pageOptimizations" | "copilotMessagesBySite">>();
      for (const id of [...scopeIds, null]) {
        scopes.set(id, { sites: [], keywords: [], plannerItems: [], pageOptimizations: [], copilotMessagesBySite: {} });
      }
      const scope = (id: string) => scopes.get(scopeIds.has(id) ? id : null)!;
      for (const site of sites) scope(site.id).sites.push(site);
      for (const item of keywords) scope(item.siteId).keywords.push(item);
      for (const item of plannerItems) scope(item.siteId).plannerItems.push(item);
      for (const item of pageOptimizations) scope(item.siteId).pageOptimizations.push(item);
      for (const [id, messages] of Object.entries(copilotMessagesBySite)) scope(id).copilotMessagesBySite[id] = messages;
      for (const [id, data] of scopes) {
        const key = studioSiteKey(id, "workspace");
        const value = JSON.stringify(data);
        if (accountLocalStorage.getItem(key) !== value) accountLocalStorage.setItem(key, value);
      }
      accountLocalStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify({ ...preferences, scopedSiteIds: [...scopeIds] }));
      for (const site of prev.sites) {
        if (!scopeIds.has(site.id)) accountLocalStorage.removeItem(studioSiteKey(site.id, "workspace"));
      }
      window.dispatchEvent(new CustomEvent(STUDIO_EVENT));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }
  return next;
}

export function subscribeStudioState(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e: StorageEvent) => {
    const workspacePrefix = scopedBrowserKey("studio:");
    if (e.key === scopedBrowserKey(STUDIO_STORAGE_KEY) || (workspacePrefix && e.key?.startsWith(workspacePrefix) && e.key.endsWith(":workspace"))) listener();
  };
  window.addEventListener(STUDIO_EVENT, listener);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(STUDIO_EVENT, listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function upsertConnectedSite(
  site: ConnectedStudioSite,
  seedKeywords: SavedKeywordItem[] = [],
  options: { activate?: boolean; refreshBrandDna?: boolean } = {},
): StudioWorkspaceState {
  return saveStudioStateOptimistic((prev) => {
    const normalizedIncomingUrl = (site.url || "").trim().toLowerCase();
    const existingIdx = prev.sites.findIndex(
      (s) =>
        s.id === site.id ||
        (Boolean(normalizedIncomingUrl) &&
          Boolean(s.url?.trim()) &&
          s.url.trim().toLowerCase() === normalizedIncomingUrl),
    );
    const nextSites = [...prev.sites];
    const effectiveSite = {
      ...site,
      id: existingIdx >= 0 ? nextSites[existingIdx]!.id : site.id,
      niche: sanitizeSiteNiche(site.niche, false) || "Unclassified online business",
    };
    if (existingIdx >= 0) {
      nextSites[existingIdx] = effectiveSite;
    } else {
      nextSites.unshift(effectiveSite);
    }

    const retainedExisting = options.refreshBrandDna
      ? prev.keywords.filter((item) => item.siteId !== effectiveSite.id || !isObsoleteOnboardingKeyword(item))
      : prev.keywords;
    const saved = new Set(retainedExisting
      .filter((item) => item.siteId === effectiveSite.id)
      .map((item) => item.keyword.trim().toLowerCase()));
    const incoming = seedKeywords.filter((item) => !saved.has(item.keyword.trim().toLowerCase()));
    const mergedKeywords = [
      ...incoming.map((item) => ({ ...item, siteId: effectiveSite.id })),
      ...retainedExisting,
    ];

    return {
      ...prev,
      activeSiteId: options.activate === false ? prev.activeSiteId : effectiveSite.id,
      sites: nextSites,
      keywords: mergedKeywords,
    };
  });
}

export function upsertPageOptimizationPlan(
  plan: ExistingPageOptimizationPlan,
): StudioWorkspaceState {
  return saveStudioStateOptimistic((prev) => {
    const filtered = prev.pageOptimizations.filter(
      (p) =>
        !(
          p.siteId === plan.siteId &&
          p.pageUrl.toLowerCase() === plan.pageUrl.toLowerCase()
        ),
    );
    return {
      ...prev,
      pageOptimizations: [plan, ...filtered].slice(0, 40),
    };
  });
}

export function appendCopilotMessages(
  siteKey: string,
  messages: StudioCopilotMessage[],
): StudioWorkspaceState {
  return saveStudioStateOptimistic((prev) => ({
    ...prev,
    copilotMessagesBySite: {
      ...prev.copilotMessagesBySite,
      [siteKey]: messages.slice(-30),
    },
  }));
}

export function togglePlaybookCompleted(slug: string): StudioWorkspaceState {
  return saveStudioStateOptimistic((prev) => {
    const exists = prev.completedPlaybookSlugs.includes(slug);
    return {
      ...prev,
      completedPlaybookSlugs: exists
        ? prev.completedPlaybookSlugs.filter((s) => s !== slug)
        : [...prev.completedPlaybookSlugs, slug],
    };
  });
}

export function setPlanTierOptimistic(
  planTier: PlanTierId,
  billingCycle: "monthly" | "yearly" = "yearly",
): StudioWorkspaceState {
  return saveStudioStateOptimistic((prev) => ({
    ...prev,
    planTier,
    billingCycle,
  }));
}

export function addPlannerItemOptimistic(
  item: EditorialPlannerItem,
): StudioWorkspaceState {
  return saveStudioStateOptimistic((prev) => ({
    ...prev,
    plannerItems: dedupePlannerItems([item, ...prev.plannerItems]),
  }));
}

export function removeConnectedSite(siteId: string): StudioWorkspaceState {
  return saveStudioStateOptimistic((prev) => {
    const nextSites = prev.sites.filter((s) => s.id !== siteId);
    const nextActive =
      prev.activeSiteId === siteId ? nextSites[0]?.id || null : prev.activeSiteId;
    return {
      ...prev,
      activeSiteId: nextActive,
      sites: nextSites,
      keywords: prev.keywords.filter((k) => k.siteId !== siteId),
      plannerItems: prev.plannerItems.filter((p) => p.siteId !== siteId),
      pageOptimizations: prev.pageOptimizations.filter((p) => p.siteId !== siteId),
    };
  });
}
