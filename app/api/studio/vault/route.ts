import { NextResponse } from "next/server";
import { privateResponseHeaders } from "@/lib/auth/private-response";
import {
  ALL_LIVE_TOOLS,
  ALL_PUBLISHED_ARTICLES,
} from "@/features/do-it-ai/server-knowledge";
import { STUDIO_VAULT_PROMPTS } from "@/lib/studio/studio-prompts";
import {
  STUDIO_PLAN_POLICIES,
  type StudioPlanTier,
} from "@/lib/billing/studio-plans";
import { getStudioQuotaSnapshotForUser } from "@/lib/billing/studio-entitlements.server";
import { getAuthenticatedStudioSupabase } from "@/lib/studio/supabase-auth.server";

export const dynamic = "force-dynamic";

function mapArticleToTrack(category: string, tags: string[]): string {
  const hay = `${category} ${tags.join(" ")}`.toLowerCase();
  if (/keyword|cluster|topical|intent/.test(hay))
    return "Track 1 · Keyword & Topical Authority";
  if (/schema|technical|crawl|robot|speed|vital|index/.test(hay))
    return "Track 4 · Technical SEO & Schema";
  if (/backlink|link|outreach|pr|authority/.test(hay))
    return "Track 5 · Off-Page & Digital PR";
  if (/on-page|meta|heading|readability|internal/.test(hay))
    return "Track 3 · On-Page & Internal Linking";
  return "Track 2 · AI Content Writing & GEO";
}

function formatSlugFallbackName(slug: string): string {
  return slug
    .replace(/-/g, " ")
    .replace(/\b(ai|seo|geo|aeo|url|urls|faq|html|pdf|utm|nap|cta)\b/gi, (m) =>
      m.toUpperCase(),
    )
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const category = (url.searchParams.get("category") || "all").trim();
  const limit = Math.min(
    120,
    Math.max(12, Number(url.searchParams.get("limit") || 60)),
  );

  // Zero-trust plan resolution: unauthenticated defaults strictly to Free (10 prompts)
  let planTier: StudioPlanTier = "free";
  let enforcementEnabled = true;
  const auth = await getAuthenticatedStudioSupabase(request);
  if (!("reason" in auth)) {
    const snap = await getStudioQuotaSnapshotForUser(auth.userId);
    planTier = snap.planTier;
    enforcementEnabled = snap.enforcementEnabled;
  }

  const promptsVisibleLimit = enforcementEnabled
    ? STUDIO_PLAN_POLICIES[planTier].limits.promptsVisibleCount
    : -1;
  // Deterministic global unlocked allowlist computed BEFORE any category or search filter
  // so users cannot bypass Free (10) / Starter (50) limits by filtering categories or searching.
  const unlockedPromptIds =
    promptsVisibleLimit >= 0
      ? new Set(STUDIO_VAULT_PROMPTS.slice(0, promptsVisibleLimit).map((p) => p.id))
      : null;

  const toolNameBySlug = new Map(ALL_LIVE_TOOLS.map((t) => [t.slug, t.name]));

  const promptCategories = Array.from(
    new Set(STUDIO_VAULT_PROMPTS.map((p) => p.category)),
  );
  const mappedPlaybooks = ALL_PUBLISHED_ARTICLES.map((art) => ({
    slug: art.slug,
    title: art.title,
    url: art.url,
    summary: art.summary,
    track: mapArticleToTrack(art.category, art.topicTags),
    topicTags: art.topicTags.slice(0, 4),
    relatedToolSlugs: art.relatedToolSlugs.slice(0, 3),
    relatedTools: art.relatedToolSlugs.slice(0, 3).map((slug) => ({
      slug,
      name: toolNameBySlug.get(slug) || formatSlugFallbackName(slug),
    })),
  }));

  const playbookTracks = Array.from(
    new Set(mappedPlaybooks.map((p) => p.track)),
  ).sort();

  const matchingPrompts = STUDIO_VAULT_PROMPTS.filter((p) => {
    if (
      category !== "all" &&
      promptCategories.includes(category) &&
      p.category !== category
    ) {
      return false;
    }
    if (!q) return true;
    const isUnlocked = !unlockedPromptIds || unlockedPromptIds.has(p.id);
    if (isUnlocked) {
      return (
        p.title.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    // Never search inside locked prompt bodies (prevents oracle leakage via ?q=)
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }).slice(0, limit);

  // Server-side redaction: locked prompts never include raw prompt body in JSON
  const requiredTier: StudioPlanTier = planTier === "free" ? "starter" : "pro";
  let visibleCount = 0;
  let lockedCount = 0;
  const combinedPrompts = matchingPrompts.map((item) => {
    const isUnlocked = !unlockedPromptIds || unlockedPromptIds.has(item.id);
    if (isUnlocked) {
      visibleCount += 1;
      return {
        ...item,
        locked: false,
        requiredTier: null as StudioPlanTier | null,
      };
    }
    lockedCount += 1;
    return {
      id: item.id,
      title: item.title,
      category: item.category,
      prompt: "",
      locked: true,
      requiredTier,
    };
  });
  const totalMatching = matchingPrompts.length;

  const playbooks = mappedPlaybooks
    .filter((pb) => {
      if (
        category !== "all" &&
        playbookTracks.includes(category) &&
        pb.track !== category
      ) {
        return false;
      }
      if (!q) return true;
      return (
        pb.title.toLowerCase().includes(q) ||
        pb.summary.toLowerCase().includes(q) ||
        pb.topicTags.some((tag) => tag.toLowerCase().includes(q))
      );
    })
    .slice(0, 80);

  return NextResponse.json(
    {
      ok: true,
      planTier,
      visibilityGate: {
        visibleLimit: promptsVisibleLimit,
        visibleCount,
        lockedCount,
        totalMatching,
        requiredTier: lockedCount > 0 ? requiredTier : null,
      },
      totals: {
        prompts: STUDIO_VAULT_PROMPTS.length,
        playbooks: ALL_PUBLISHED_ARTICLES.length,
      },
      promptCategories,
      playbookTracks,
      prompts: combinedPrompts,
      playbooks,
    },
    {
      headers: privateResponseHeaders,
    },
  );
}
