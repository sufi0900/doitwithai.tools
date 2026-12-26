import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BrandProfileV2 } from "./brand-profile-v2";
import { normalizeApexHost } from "./domain-lock";
import {
  readStudioKvJson,
  writeStudioKvJson,
} from "./cloudflare-bindings.server";
import type { HarvestedKeywordCandidate } from "./keyword-harvester.server";
import { loadAlwaysOnBrandRulesBlock } from "./knowledge-vault.server";

/**
 * Canonical Studio-Wide "Site Brain" (Shared Website Memory) + 4-Layer Relevance Firewall.
 *
 * Solves two systemic failures across the entire Studio (Free, Starter, Pro, Agency & Unlimited):
 * 1. Shared Website Memory: Every Studio agent (Keyword Research, DoIt AI Strategist,
 *    On-Page, Off-Page, Social, Email) loads the exact same canonical website identity,
 *    verified topic pillars, offers, written articles, and out-of-scope boundaries —
 *    cached in Cloudflare STUDIO_CACHE_KV at $0 extra LLM cost.
 * 2. Universal 4-Layer Relevance Firewall: Prevents structural/taxonomy URL slugs
 *    (`/tools/categories`, `/pricing`, `/tags/`, `/about`) from ever poisoning Google Suggest
 *    or leaking unrelated consumer/software hijack terms ("categories game", "excel", "outlook")
 *    into ANY user's website, regardless of niche.
 */

export interface SiteBrainArticleSummary {
  title: string;
  keyword: string;
}

export interface SiteBrainContext {
  siteId: string;
  siteName: string;
  siteUrl: string;
  apexHost: string;
  businessModel: string;
  niche: string;
  coreOfferSummary: string;
  audience: string;
  primaryGoal: string;
  locale: string;
  verifiedPillars: string[];
  offerNames: string[];
  writtenArticles: SiteBrainArticleSummary[];
  /** Stemmed/lowercased domain vocabulary proving what this site actually covers */
  inScopeVocabulary: string[];
  /** Explicit negative boundaries — what this site does NOT publish about */
  outOfScopeRules: string[];
  /** Compact always-on custom brand/editorial rules from Brand Knowledge Vault (KV-cached) */
  globalEditorialRules?: string;
  /** Compact titles/summaries of topic-scoped Brand Knowledge Vault proof assets (zero chunk bloat) */
  vaultProofSummaries?: string[];
  /** Total enabled assets in the site's Brand Knowledge Vault */
  vaultAssetCount?: number;
  profileSource: "brand_profile_v2" | "studio_site" | "request_fallback";
}

export interface SiteBrainSummaryBadge {
  siteName: string;
  niche: string;
  pillarCount: number;
  writtenArticlesCount: number;
  profileSource: SiteBrainContext["profileSource"];
  topPillars: string[];
}

/**
 * Universal structural / taxonomy / CMS navigation segments that must NEVER
 * be treated as content topics or Google Suggest seeds on ANY website.
 */
export const NON_TOPIC_PATH_SEGMENTS = new Set([
  "categories",
  "category",
  "cats",
  "tags",
  "tag",
  "topics",
  "topic",
  "archive",
  "archives",
  "page",
  "pages",
  "author",
  "authors",
  "search",
  "login",
  "signin",
  "sign-in",
  "signup",
  "sign-up",
  "register",
  "auth",
  "cart",
  "checkout",
  "account",
  "profile",
  "dashboard",
  "studio",
  "admin",
  "privacy",
  "privacy-policy",
  "terms",
  "terms-of-service",
  "cookie",
  "cookies",
  "disclaimer",
  "legal",
  "contact",
  "contact-us",
  "about",
  "about-us",
  "pricing",
  "plans",
  "features",
  "navigation",
  "sitemap",
  "feed",
  "rss",
  "wp-content",
  "wp-admin",
  "wp-includes",
  "blog",
  "blogs",
  "news",
  "shop",
  "store",
  "products",
  "collections",
  "collection",
  "tools",
  "tool",
  "resources",
  "guides",
  "articles",
  "posts",
  "hub",
  "index",
  "home",
  "all",
  "new",
  "latest",
  "popular",
  "featured",
  "misc",
  "other",
  "untitled",
  "draft",
  "test",
  "demo",
  "changelog",
  "status",
  "support",
  "help",
  "faq",
  "faqs",
  "careers",
  "jobs",
  "press",
  "partners",
  "affiliates",
  "prompts",
  "prompt",
]);

/**
 * High-frequency Google Autocomplete hijack entities that commonly bleed into
 * generic seeds (e.g., "how to categories" -> "excel", "outlook", "game").
 * Universally allowed ONLY when the user's own Site Brain or focusTopic actually
 * contains that entity!
 */
export const FOREIGN_HIJACK_ENTITIES = new Set([
  "excel",
  "outlook",
  "powerpoint",
  "sharepoint",
  "onenote",
  "minecraft",
  "roblox",
  "fortnite",
  "valorant",
  "pokemon",
  "fifa",
  "gta",
  "game",
  "games",
  "gaming",
  "xbox",
  "playstation",
  "nintendo",
  "movie",
  "movies",
  "lyrics",
  "song",
  "songs",
  "recipe",
  "recipes",
  "horoscope",
  "zodiac",
  "lottery",
  "casino",
  "betting",
  "whatsapp",
  "snapchat",
  "telegram",
  "iphone",
  "ipad",
  "samsung",
  "walmart",
  "costco",
  "target",
  "netflix",
  "spotify",
  "hulu",
  "disney",
  "ebay",
  "craigslist",
  "zillow",
  "airbnb",
  "uber",
  "doordash",
  "gmail",
  "yahoo",
]);

const GENERIC_STOP_TOKENS = new Set([
  "a", "an", "the", "and", "or", "but", "for", "of", "to", "in", "on", "at",
  "by", "with", "from", "as", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could", "should",
  "can", "may", "might", "that", "this", "these", "those", "it", "its", "you",
  "your", "our", "we", "they", "their", "them", "not", "no", "yes", "all", "any",
  "more", "most", "other", "into", "out", "up", "down", "over", "under", "about",
  "what", "which", "who", "when", "where", "why", "how", "get", "make", "just",
  "also", "than", "then", "very", "such", "only", "new", "one", "two", "best",
  "top", "guide", "read", "learn", "free", "using", "used", "use", "like", "need",
  "want", "know", "help", "find", "page", "site", "website", "article", "blog",
  "post", "online", "tips", "ideas", "examples", "checklist", "mistakes", "cost",
  "pricing", "review", "reviews", "vs", "versus", "alternatives", "step", "steps",
  "beginners", "complete", "ultimate", "data", "list", "lists", "2024", "2025",
  "2026", "2027", "categories", "category", "tools", "tool", "hub", "home",
]);

export function tokenizeMeaningful(text: string): string[] {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !/^\d+$/.test(t) && !GENERIC_STOP_TOKENS.has(t));
}

/**
 * Returns true if a URL path is purely structural/navigation/taxonomy
 * (e.g. `/tools/categories`, `/ai-seo/categories/foo`, `/pricing`, `/about`, `/author/xyz`, `/page/2`).
 */
export function isStructuralNonTopicPath(rawPath: string): boolean {
  const clean = (rawPath || "")
    .replace(/^https?:\/\/[^/]+/i, "")
    .split(/[?#]/)[0]!
    .replace(/^\/+|\/+$/g, "")
    .toLowerCase();
  if (!clean) return true;
  if (/\.(?:pdf|jpe?g|png|webp|svg|xml|zip|json|txt|css|js)$/i.test(clean)) return true;

  const segments = clean.split("/").filter(Boolean);
  if (segments.length === 0) return true;

  const lastSeg = segments[segments.length - 1]!;
  if (NON_TOPIC_PATH_SEGMENTS.has(lastSeg)) return true;

  // Reject taxonomy archive paths like `/categories/...`, `/ai-seo/categories/...`, `/tag/...`, `/author/...`, `/page/2`
  if (
    segments.some((seg) =>
      /^(?:categories|category|tags|tag|author|authors|page|archive|archives|wp-content|wp-admin|cart|checkout|account|login|signup)$/i.test(
        seg,
      ),
    )
  ) {
    return true;
  }

  // Single-segment structural top-level routes (`/features`, `/pricing`, `/navigation`, `/tools`, `/blogs`)
  if (segments.length === 1 && NON_TOPIC_PATH_SEGMENTS.has(segments[0]!)) {
    return true;
  }

  return false;
}

/**
 * Returns true if a label/seed is too generic or purely a structural CMS word
 * (e.g., `"categories"`, `"tools"`, `"home"`, `"blog"`, `"services"`).
 */
export function isStructuralNonTopicLabel(label: string): boolean {
  const clean = (label || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  if (!clean || clean.length < 3) return true;
  const words = clean.split(" ").filter(Boolean);
  if (words.length === 1 && (NON_TOPIC_PATH_SEGMENTS.has(words[0]!) || words[0]!.length < 4)) {
    return true;
  }
  if (words.every((w) => NON_TOPIC_PATH_SEGMENTS.has(w) || GENERIC_STOP_TOKENS.has(w))) {
    return true;
  }
  return false;
}

/**
 * Builds a canonical SiteBrainContext from any combination of BrandProfileV2,
 * studio_sites record, recent written articles, sitemap URLs, and request metadata.
 * Pure & deterministic — safe to unit-test directly!
 */
export function buildSiteBrainContext(params: {
  siteId: string;
  siteName: string;
  siteUrl: string;
  niche?: string;
  audience?: string;
  coreOfferSummary?: string;
  businessModel?: string;
  primaryGoal?: string;
  coreTopics?: string[];
  brandProfileV2?: BrandProfileV2 | null;
  writtenArticles?: SiteBrainArticleSummary[];
  sitemapUrls?: Array<{ url: string; title: string }>;
  focusTopic?: string;
}): SiteBrainContext {
  const bp = params.brandProfileV2 ?? null;
  const apexHost = normalizeApexHost(params.siteUrl || "");

  const verifiedPillars = Array.from(
    new Set(
      [
        ...(bp?.topicPillars?.map((p) => p.label) || []),
        ...(params.coreTopics || []),
      ]
        .map((s) => s.replace(/\s+/g, " ").trim())
        .filter((s) => s.length >= 3 && !isStructuralNonTopicLabel(s)),
    ),
  ).slice(0, 8);

  const offerNames = Array.from(
    new Set(
      (bp?.offers || [])
        .map((o) => o.name.replace(/\s+/g, " ").trim())
        .filter((s) => s.length >= 3 && !isStructuralNonTopicLabel(s)),
    ),
  ).slice(0, 6);

  const writtenArticles = (params.writtenArticles || [])
    .filter((a) => a.title || a.keyword)
    .slice(0, 20);

  const bpPositioning = (bp?.identity?.positioning?.value || "").trim();
  const bpIndustry = [
    bp?.identity?.primaryIndustry?.value || "",
    bp?.identity?.subNiche?.value || "",
  ]
    .filter(Boolean)
    .join(" — ")
    .trim();

  const niche =
    (bp?.userOverrides?.niche || "").trim() ||
    (params.niche || "").trim() ||
    bpIndustry ||
    bpPositioning.slice(0, 120) ||
    verifiedPillars[0] ||
    "Digital Business";

  const coreOfferSummary =
    (bp?.userOverrides?.coreOfferSummary || "").trim() ||
    (params.coreOfferSummary || "").trim() ||
    bpPositioning ||
    niche;

  const audience =
    (bp?.userOverrides?.audience || "").trim() ||
    (params.audience || "").trim() ||
    bp?.audienceSegments?.[0]?.label ||
    "Target customers and readers";

  const businessModel =
    params.businessModel ||
    bp?.identity?.businessModels?.[0]?.type ||
    "website";

  // Build In-Scope Vocabulary from all trusted, non-structural site signals
  const vocabTokens = new Set<string>();
  const addTokens = (text?: string) => {
    if (!text) return;
    for (const tok of tokenizeMeaningful(text)) {
      vocabTokens.add(tok);
      // Simple singular normalization so "tools"/"tool", "rugs"/"rug", "audits"/"audit" match seamlessly
      if (tok.length >= 4 && tok.endsWith("s") && !tok.endsWith("ss")) {
        vocabTokens.add(tok.slice(0, -1));
      }
    }
  };

  addTokens(params.siteName);
  addTokens(niche);
  addTokens(coreOfferSummary);
  addTokens(audience);
  addTokens(params.primaryGoal);
  addTokens(params.focusTopic);
  for (const p of verifiedPillars) addTokens(p);
  for (const sub of bp?.topicPillars?.flatMap((p) => p.subtopics || []) || []) addTokens(sub);
  for (const o of bp?.offers || []) {
    addTokens(o.name);
    addTokens(o.description);
  }
  for (const art of writtenArticles) {
    addTokens(art.title);
    addTokens(art.keyword);
  }
  // Sample non-structural sitemap content titles/slugs (strictly skipping /categories, /tags, /pricing, etc.)
  for (const entry of (params.sitemapUrls || []).slice(0, 180)) {
    if (isStructuralNonTopicPath(entry.url)) continue;
    if (entry.title && !isStructuralNonTopicLabel(entry.title)) {
      addTokens(entry.title);
    } else {
      try {
        const seg = decodeURIComponent(new URL(entry.url).pathname)
          .replace(/^\/+|\/+$/g, "")
          .split("/")
          .pop() || "";
        const phrase = seg.replace(/[-_]+/g, " ").trim();
        if (phrase.split(" ").length >= 2 && !isStructuralNonTopicLabel(phrase)) {
          addTokens(phrase);
        }
      } catch {
        // ignore invalid URL
      }
    }
  }

  // Derive explicit negative / out-of-scope boundaries universally
  const outOfScopeRules: string[] = [
    "NEVER suggest keywords built around generic CMS/navigation words like 'categories', 'tags', 'sitemap', 'navigation', 'login', or 'archive'.",
    `Stay 100% strictly inside ${params.siteName || apexHost || "this website"}'s real domain (${niche}) and verified pillars.`,
  ];
  if (!vocabTokens.has("excel") && !vocabTokens.has("outlook") && !vocabTokens.has("spreadsheet")) {
    outOfScopeRules.push(
      "Do NOT suggest unrelated office-software tutorials (Excel, Outlook, PowerPoint) unless explicitly part of the site's core offer.",
    );
  }
  if (!vocabTokens.has("game") && !vocabTokens.has("gaming")) {
    outOfScopeRules.push(
      "Do NOT suggest unrelated gaming, entertainment, recipes, or consumer trivia keywords.",
    );
  }
  return {
    siteId: params.siteId,
    siteName: params.siteName || apexHost || "Connected Website",
    siteUrl: params.siteUrl,
    apexHost,
    businessModel,
    niche,
    coreOfferSummary,
    audience,
    primaryGoal: params.primaryGoal || "",
    locale: bp?.primaryLocale || "en",
    verifiedPillars,
    offerNames,
    writtenArticles,
    inScopeVocabulary: Array.from(vocabTokens).slice(0, 240),
    outOfScopeRules,
    profileSource: bp ? "brand_profile_v2" : params.coreOfferSummary || params.niche ? "studio_site" : "request_fallback",
  };
}

/**
 * Extracts strictly clean, multi-word semantic seeds for Google/YouTube Autocomplete & Serper.
 * NEVER returns a bare structural slug like `"categories"`, `"tools"`, `"pricing"`, or `"about"`.
 */
export function extractCleanSemanticSeeds(params: {
  brain: SiteBrainContext;
  focusTopic?: string;
  spotlight?: Array<{ path: string; title: string; kind: string }>;
}): { primarySeed: string; secondarySeeds: string[] } {
  const candidates: string[] = [];

  const pushIfClean = (raw?: string, requireMultiWord = true) => {
    const clean = (raw || "")
      .replace(/[|•·—–:]+.*$/, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60);
    if (!clean || isStructuralNonTopicLabel(clean)) return;
    const words = clean.split(" ").filter(Boolean);
    if (requireMultiWord && words.length < 2) return;
    if (words.length > 7) {
      const shortened = words.slice(0, 5).join(" ");
      if (!isStructuralNonTopicLabel(shortened)) candidates.push(shortened);
      return;
    }
    candidates.push(clean);
  };

  // 1. User's explicit Seed Angle / Focus Topic always comes first
  if (params.focusTopic?.trim()) {
    pushIfClean(params.focusTopic.trim(), false);
  }

  // 2. Verified Brand DNA topic pillars (highest-signal multi-word anchors!)
  for (const pillar of params.brain.verifiedPillars) {
    pushIfClean(pillar, true);
  }

  // 3. Explicit Niche (shortened cleanly if needed)
  pushIfClean(params.brain.niche, true);

  // 4. Offer names
  for (const offer of params.brain.offerNames) {
    pushIfClean(offer, true);
  }

  // 5. Written article primary keywords (real topics the site actively publishes!)
  for (const art of params.brain.writtenArticles.slice(0, 6)) {
    pushIfClean(art.keyword, true);
  }

  // 6. Non-structural spotlight content pages (ONLY multi-word real content titles/slugs!)
  for (const item of (params.spotlight || []).slice(0, 6)) {
    if (isStructuralNonTopicPath(item.path)) continue;
    const slugPhrase = item.path
      .split("/")
      .pop()
      ?.replace(/[-_]+/g, " ")
      .trim();
    const label =
      item.title && !isStructuralNonTopicLabel(item.title)
        ? item.title
        : slugPhrase || "";
    pushIfClean(label, true);
  }

  const deduped: string[] = [];
  const seen = new Set<string>();
  for (const c of candidates) {
    const k = c.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      deduped.push(c);
    }
  }

  const primarySeed =
    deduped[0] ||
    (params.brain.niche && !isStructuralNonTopicLabel(params.brain.niche)
      ? params.brain.niche.slice(0, 55)
      : params.brain.siteName);

  const secondarySeeds = deduped
    .filter((s) => s.toLowerCase() !== primarySeed.toLowerCase())
    .slice(0, 3);

  return { primarySeed, secondarySeeds };
}

/**
 * Universal Deterministic Relevance Gate (Layer 2 & Layer 4):
 * Verifies whether a keyword genuinely belongs to this website's Site Brain.
 * Zero hardcoded industry bias — works identically for AI SEO SaaS, local rug cleaning,
 * Excel tutorial blogs, law firms, e-commerce stores, or personal portfolios!
 */
export function isKeywordAlignedWithSiteBrain(params: {
  keyword: string;
  brain: SiteBrainContext;
  focusTopic?: string;
  sourceSignal?: string;
  clusterName?: string;
}): { aligned: boolean; reason?: string; overlapCount: number } {
  const kw = (params.keyword || "").toLowerCase().replace(/\s+/g, " ").trim();
  if (!kw || isStructuralNonTopicLabel(kw)) {
    return { aligned: false, reason: "structural_non_topic", overlapCount: 0 };
  }

  // Always trust real queries coming directly from the site's own connected Google Search Console
  if (params.sourceSignal === "gsc-live") {
    return { aligned: true, overlapCount: 2 };
  }

  const vocabSet = new Set(params.brain.inScopeVocabulary);
  if (params.focusTopic) {
    for (const tok of tokenizeMeaningful(params.focusTopic)) {
      vocabSet.add(tok);
      if (tok.length >= 4 && tok.endsWith("s") && !tok.endsWith("ss")) {
        vocabSet.add(tok.slice(0, -1));
      }
    }
  }

  const kwTokens = tokenizeMeaningful(kw);
  if (kwTokens.length === 0) {
    return { aligned: false, reason: "no_meaningful_tokens", overlapCount: 0 };
  }

  // Reject structural CMS words used as the subject of a query (e.g. "how to categories...", "categories game")
  if (
    /\b(?:how to categories|categories game|category game|categories list)\b/i.test(kw)
  ) {
    return { aligned: false, reason: "taxonomy_slug_poison", overlapCount: 0 };
  }

  // Check foreign high-hijack consumer/software entities:
  // ONLY allowed if that entity actually exists in THIS site's vocabulary or focusTopic!
  for (const tok of kwTokens) {
    const singular = tok.length >= 4 && tok.endsWith("s") && !tok.endsWith("ss") ? tok.slice(0, -1) : tok;
    if (
      (FOREIGN_HIJACK_ENTITIES.has(tok) || FOREIGN_HIJACK_ENTITIES.has(singular)) &&
      !vocabSet.has(tok) &&
      !vocabSet.has(singular)
    ) {
      return { aligned: false, reason: `foreign_hijack_entity:${tok}`, overlapCount: 0 };
    }
  }

  // Compute meaningful domain overlap against Site Brain vocabulary
  let overlapCount = 0;
  for (const tok of kwTokens) {
    const singular = tok.length >= 4 && tok.endsWith("s") && !tok.endsWith("ss") ? tok.slice(0, -1) : tok;
    if (vocabSet.has(tok) || vocabSet.has(singular)) {
      overlapCount += 1;
    }
  }

  // Also check clusterName tokens if provided for post-LLM check
  if (overlapCount === 0 && params.clusterName) {
    for (const tok of tokenizeMeaningful(params.clusterName)) {
      const singular = tok.length >= 4 && tok.endsWith("s") && !tok.endsWith("ss") ? tok.slice(0, -1) : tok;
      if (vocabSet.has(tok) || vocabSet.has(singular)) {
        overlapCount += 1;
      }
    }
  }

  if (vocabSet.size >= 4 && overlapCount === 0) {
    return { aligned: false, reason: "zero_site_brain_overlap", overlapCount: 0 };
  }

  return { aligned: true, overlapCount };
}

/**
 * Layer 2 Pre-LLM Candidate Firewall:
 * Drops off-topic autocomplete/harvested candidates BEFORE they ever reach the LLM prompt.
 */
export function filterHarvestCandidatesBySiteBrain(params: {
  candidates: HarvestedKeywordCandidate[];
  brain: SiteBrainContext;
  focusTopic?: string;
}): { kept: HarvestedKeywordCandidate[]; droppedCount: number } {
  const kept: HarvestedKeywordCandidate[] = [];
  let droppedCount = 0;

  for (const cand of params.candidates) {
    const check = isKeywordAlignedWithSiteBrain({
      keyword: cand.keyword,
      brain: params.brain,
      focusTopic: params.focusTopic,
      sourceSignal: cand.sourceSignal,
    });
    if (check.aligned) {
      kept.push(cand);
    } else {
      droppedCount += 1;
    }
  }

  return { kept, droppedCount };
}

/**
 * Formats a compact (~350-450 token) Shared Site Brain System Prompt Block
 * injected across Keyword Research, DoIt AI Strategist, On-Page, Off-Page, and Social.
 */
export function formatSiteBrainSystemBlock(brain: SiteBrainContext): string {
  const lines: string[] = [
    `CANONICAL SITE BRAIN (SHARED STUDIO MEMORY — STRICT GROUNDING):`,
    `- Brand & Website: ${brain.siteName}${brain.siteUrl ? ` (${brain.siteUrl})` : ""} | Business Model: ${brain.businessModel}`,
    `- Core Niche & Offer: ${brain.niche}${brain.coreOfferSummary && brain.coreOfferSummary !== brain.niche ? ` — ${brain.coreOfferSummary.slice(0, 260)}` : ""}`,
    `- Target Audience: ${brain.audience.slice(0, 180)}`,
  ];

  if (brain.verifiedPillars.length > 0) {
    lines.push(`- Verified In-Scope Topic Pillars: ${brain.verifiedPillars.slice(0, 6).join(" | ")}`);
  }
  if (brain.offerNames.length > 0) {
    lines.push(`- Core Products / Services: ${brain.offerNames.slice(0, 5).join(", ")}`);
  }
  if (brain.writtenArticles.length > 0) {
    const recentTitles = brain.writtenArticles
      .slice(0, 8)
      .map((a) => a.keyword || a.title)
      .filter(Boolean)
      .join("; ");
    if (recentTitles) {
      lines.push(`- Existing Studio Content Memory (${brain.writtenArticles.length} articles written): ${recentTitles.slice(0, 320)}`);
    }
  }
  if (brain.outOfScopeRules.length > 0) {
    lines.push(`- Out-of-Scope Boundaries: ${brain.outOfScopeRules.slice(0, 3).join(" ")}`);
  }
  if (brain.globalEditorialRules?.trim()) {
    lines.push(
      `- Brand Knowledge Vault Editorial Rules: ${brain.globalEditorialRules.replace(/\s+/g, " ").trim().slice(0, 650)}`,
    );
  }
  if (brain.vaultProofSummaries && brain.vaultProofSummaries.length > 0) {
    lines.push(
      `- Uploaded First-Party Proof Assets (${brain.vaultAssetCount || brain.vaultProofSummaries.length} indexed in Knowledge Vault): ${brain.vaultProofSummaries.slice(0, 5).join(" | ").slice(0, 620)}`,
    );
  }

  return lines.join("\n");
}

export function summarizeSiteBrainForUi(brain: SiteBrainContext): SiteBrainSummaryBadge {
  return {
    siteName: brain.siteName,
    niche: brain.niche.slice(0, 90),
    pillarCount: brain.verifiedPillars.length,
    writtenArticlesCount: brain.writtenArticles.length,
    profileSource: brain.profileSource,
    topPillars: brain.verifiedPillars.slice(0, 5),
  };
}

/**
 * Server-side Canonical Site Brain Loader (KV-cached 15 minutes per user+site, $0 LLM cost).
 * Reads `studio_sites` (including `audit_snapshot.brandProfileV2`) and lightweight
 * `writer_cloud_projects` metadata (title/keyword only — zero full article HTML egress).
 */
export async function loadCanonicalSiteBrain(params: {
  supabase: SupabaseClient;
  userId: string;
  siteId?: string;
  siteUrl?: string;
  fallback?: {
    siteName?: string;
    niche?: string;
    audience?: string;
    coreOfferSummary?: string;
    businessModel?: string;
    primaryGoal?: string;
    coreTopics?: string[];
    sitemapUrls?: Array<{ url: string; title: string }>;
    focusTopic?: string;
  };
}): Promise<SiteBrainContext> {
  const apexHost = normalizeApexHost(params.siteUrl || "");
  const cacheIdentity = `${params.userId}:${params.siteId || apexHost || "default"}`;
  const kvKey = `studio:sitebrain:v1:${createHash("sha256").update(cacheIdentity).digest("hex").slice(0, 24)}`;

  const cached = await readStudioKvJson<SiteBrainContext>(kvKey).catch(() => null);
  if (cached && cached.siteName && Array.isArray(cached.inScopeVocabulary)) {
    // Merge any fresh request-level focusTopic or sitemapUrls into cached brain cleanly
    if (params.fallback?.focusTopic || (params.fallback?.sitemapUrls?.length && cached.inScopeVocabulary.length < 10)) {
      const rebuilt = buildSiteBrainContext({
        siteId: cached.siteId,
        siteName: cached.siteName,
        siteUrl: cached.siteUrl,
        niche: cached.niche,
        audience: cached.audience,
        coreOfferSummary: cached.coreOfferSummary,
        businessModel: cached.businessModel,
        primaryGoal: cached.primaryGoal,
        coreTopics: cached.verifiedPillars,
        writtenArticles: cached.writtenArticles,
        sitemapUrls: params.fallback?.sitemapUrls,
        focusTopic: params.fallback?.focusTopic,
      });
      return {
        ...rebuilt,
        ...(cached.globalEditorialRules ? { globalEditorialRules: cached.globalEditorialRules } : {}),
        ...(cached.vaultProofSummaries?.length ? { vaultProofSummaries: cached.vaultProofSummaries } : {}),
        ...(typeof cached.vaultAssetCount === "number" ? { vaultAssetCount: cached.vaultAssetCount } : {}),
      };
    }
    return cached;
  }

  let dbSite: {
    id: string;
    name?: string | null;
    url?: string | null;
    niche?: string | null;
    audience?: string | null;
    core_offer_summary?: string | null;
    primary_goal?: string | null;
    content_pillars?: unknown;
    audit_snapshot?: Record<string, unknown> | null;
  } | null = null;

  try {
    const isUuid = Boolean(
      params.siteId &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.siteId),
    );
    if (isUuid) {
      const { data } = await params.supabase
        .from("studio_sites")
        .select("id,name,url,niche,audience,core_offer_summary,primary_goal,content_pillars,audit_snapshot")
        .eq("user_id", params.userId)
        .eq("id", params.siteId!)
        .maybeSingle();
      if (data) dbSite = data;
    }

    if (!dbSite && apexHost) {
      const { data: rows } = await params.supabase
        .from("studio_sites")
        .select("id,name,url,niche,audience,core_offer_summary,primary_goal,content_pillars,audit_snapshot")
        .eq("user_id", params.userId)
        .limit(20);
      if (Array.isArray(rows)) {
        dbSite =
          rows.find((r) => normalizeApexHost(String(r.url || "")) === apexHost) || null;
      }
    }
  } catch {
    // non-blocking fallback to request metadata
  }

  // Lightweight written-articles memory lookup (extracts only title, keyword, brandSiteUrl)
  const writtenArticles: SiteBrainArticleSummary[] = [];
  try {
    const { data: projectRows } = await params.supabase
      .from("writer_cloud_projects")
      .select("title:payload->>title,keyword:payload->>keyword,brandSiteUrl:payload->>brandSiteUrl,trashedAt:payload->>trashedAt")
      .eq("user_id", params.userId)
      .order("saved_at", { ascending: false })
      .limit(30);

    if (Array.isArray(projectRows)) {
      const targetApex = normalizeApexHost(String(dbSite?.url || params.siteUrl || ""));
      for (const row of projectRows as Array<Record<string, unknown>>) {
        if (row.trashedAt) continue;
        const rowApex = normalizeApexHost(String(row.brandSiteUrl || ""));
        if (targetApex && rowApex && rowApex !== targetApex) continue;
        const title = String(row.title || "").trim().slice(0, 120);
        const keyword = String(row.keyword || "").trim().slice(0, 90);
        if (title || keyword) {
          writtenArticles.push({ title, keyword });
          if (writtenArticles.length >= 16) break;
        }
      }
    }
  } catch {
    // non-blocking
  }

  const auditSnap =
    dbSite?.audit_snapshot && typeof dbSite.audit_snapshot === "object"
      ? (dbSite.audit_snapshot as Record<string, unknown>)
      : null;
  const brandProfileV2 =
    auditSnap?.brandProfileV2 && typeof auditSnap.brandProfileV2 === "object"
      ? (auditSnap.brandProfileV2 as BrandProfileV2)
      : null;

  const dbPillars = Array.isArray(dbSite?.content_pillars)
    ? (dbSite!.content_pillars as unknown[]).filter((x): x is string => typeof x === "string")
    : [];

  const resolvedSiteIdForVault = dbSite?.id || params.siteId || "";
  const vaultAlwaysOn =
    resolvedSiteIdForVault && resolvedSiteIdForVault !== "studio-site"
      ? await loadAlwaysOnBrandRulesBlock({
          supabase: params.supabase,
          userId: params.userId,
          siteId: resolvedSiteIdForVault,
        }).catch(() => ({ block: "", totalEnabledAssets: 0, topicSummaries: [] as string[] }))
      : { block: "", totalEnabledAssets: 0, topicSummaries: [] as string[] };

  const baseBrain = buildSiteBrainContext({
    siteId: dbSite?.id || params.siteId || "studio-site",
    siteName: String(dbSite?.name || params.fallback?.siteName || apexHost || "Connected Website"),
    siteUrl: String(dbSite?.url || params.siteUrl || ""),
    niche: String(dbSite?.niche || params.fallback?.niche || ""),
    audience: String(dbSite?.audience || params.fallback?.audience || ""),
    coreOfferSummary: String(
      dbSite?.core_offer_summary || params.fallback?.coreOfferSummary || "",
    ),
    businessModel: params.fallback?.businessModel,
    primaryGoal: String(dbSite?.primary_goal || params.fallback?.primaryGoal || ""),
    coreTopics: [...dbPillars, ...(params.fallback?.coreTopics || [])],
    brandProfileV2,
    writtenArticles,
    sitemapUrls: params.fallback?.sitemapUrls,
    focusTopic: params.fallback?.focusTopic,
  });

  const brain: SiteBrainContext = {
    ...baseBrain,
    ...(vaultAlwaysOn.block ? { globalEditorialRules: vaultAlwaysOn.block.slice(0, 900) } : {}),
    ...(vaultAlwaysOn.topicSummaries.length > 0
      ? { vaultProofSummaries: vaultAlwaysOn.topicSummaries.slice(0, 6) }
      : {}),
    ...(vaultAlwaysOn.totalEnabledAssets > 0
      ? { vaultAssetCount: vaultAlwaysOn.totalEnabledAssets }
      : {}),
  };

  await writeStudioKvJson(kvKey, brain, 900).catch(() => {}); // 15-minute KV cache
  return brain;
}
