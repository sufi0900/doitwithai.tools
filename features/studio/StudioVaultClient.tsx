"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useId, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  Bot,
  Check,
  ChevronDown,
  Copy,
  Crown,
  Lock,
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioPageCanvas,
  StudioPageHeader,
} from "./ui";
import {
  createDefaultStudioState,
  dispatchStudioDrawer,
  loadStudioState,
  subscribeStudioDrawer,
  subscribeStudioState,
} from "@/lib/studio/store";
import {
  filterArticlesForSite,
  loadStudioArticleLibrary,
  type StudioArticleEntry,
} from "@/lib/studio/article-library";
import type { ConnectedStudioSite, StudioWorkspaceState } from "@/lib/studio/types";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import QuotaUpgradeModal from "./QuotaUpgradeModal";
import { resolveStudioToolPath } from "./StudioInlineEmbedPanel";

interface VaultPromptItem {
  id: string;
  category: string;
  title: string;
  prompt: string;
  hubUrl: string;
  toolName?: string;
  toolHref?: string;
  locked?: boolean;
  requiredTier?: string | null;
}

const UPPERCASE_WORDS = new Set([
  "ai",
  "seo",
  "geo",
  "aeo",
  "url",
  "urls",
  "faq",
  "html",
  "pdf",
  "utm",
  "nap",
  "cta",
  "pr",
  "eeat",
  "b2b",
  "roi",
  "serp",
]);

function formatSlugName(slug: string): string {
  return slug
    .replace(/-/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (lower === "llms" || lower === "llms.txt") return "LLMs.txt";
      if (UPPERCASE_WORDS.has(lower)) return lower.toUpperCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function formatCategoryLabel(raw: string): string {
  if (!raw || raw.includes(" ")) return raw;
  return formatSlugName(raw);
}

interface WorkspaceHydrationContext {
  site: ConnectedStudioSite | null;
  keywords: string[];
  articles: StudioArticleEntry[];
}

/**
 * Deterministic zero-token Brand & Dashboard Hydration Pipeline.
 * Replaces all 35+ template variables ({{Audience}}, {{Business}}, {{Topic}},
 * {{Proof}}, {{Inventory}}, {{Source}}, [MY INPUT], {{Reader}}, etc.) with live
 * connected website Brand DNA, tracked keywords, audit stats, and saved articles.
 */
function hydratePromptForWorkspace(
  rawPrompt: string,
  ctx: WorkspaceHydrationContext,
): { text: string; replacementsCount: number } {
  const { site, keywords, articles } = ctx;
  if (!site) return { text: rawPrompt, replacementsCount: 0 };

  const brandName = site.name || "our brand";
  const siteUrl = site.url || "";
  const niche = site.coreOfferSummary || site.niche || brandName;
  const audience = site.audience || `target customers of ${brandName}`;
  const primaryKw = keywords[0] || site.niche || brandName;
  const keywordList =
    keywords.length > 0 ? keywords.slice(0, 8).join(", ") : niche;

  const firstArticle = articles[0];
  const articleInventory =
    articles.length > 0
      ? articles
          .slice(0, 5)
          .map(
            (a) =>
              `"${a.title || a.metaTitle}"${a.metaTitle && a.metaTitle !== a.title ? ` (Meta: ${a.metaTitle})` : ""}${a.overallScore ? ` [Score ${a.overallScore}]` : ""}`,
          )
          .join("; ")
      : site.sitemapUrls.slice(0, 5).join(", ") || siteUrl;

  const openFindings = (site.auditSnapshot?.checks || [])
    .filter((c) => c.status !== "pass")
    .slice(0, 3)
    .map((c) => c.label)
    .join("; ");

  const proofContext = [
    `${brandName} (${siteUrl})`,
    site.auditSnapshot?.overallScore
      ? `SEO score ${site.auditSnapshot.overallScore}/100`
      : "",
    site.sitemapUrls.length ? `${site.sitemapUrls.length} indexed URLs` : "",
    articles.length ? `${articles.length} Studio articles saved` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  let replacementsCount = 0;
  const replaceToken = (
    source: string,
    pattern: RegExp,
    value: string,
  ): string => {
    return source.replace(pattern, () => {
      replacementsCount += 1;
      return value;
    });
  };

  let out = rawPrompt;
  out = replaceToken(
    out,
    /\{\{\s*(?:Domain|Website|URL|Site|Site context)\s*\}\}/gi,
    `${siteUrl}${site.sitemapUrls.length ? ` (${site.sitemapUrls.length} synced pages)` : ""}`,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Brand|Company|SiteName|Business|Entity|Profile)\s*\}\}/gi,
    `${brandName} (${siteUrl})`,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Audience|Persona|ICP|Reader|Viewer|Target reader|Audience and market)\s*\}\}|\[ICP\]/gi,
    audience,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Niche|Industry|Topic|Pillar|Market)\s*\}\}/gi,
    niche,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Keyword|Primary keyword|PrimaryKeyword|Query)\s*\}\}/gi,
    primaryKw,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Queries|Keywords)\s*\}\}/gi,
    keywordList,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Inventory|Source|Sources|Asset)\s*\}\}/gi,
    articleInventory,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Current title)\s*\}\}/gi,
    firstArticle?.metaTitle || firstArticle?.title || `${brandName} — ${niche}`,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Current description)\s*\}\}/gi,
    niche,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Proof|Evidence|Observed results)\s*\}\}/gi,
    proofContext,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Findings)\s*\}\}/gi,
    openFindings || `SEO score ${site.auditSnapshot?.overallScore ?? "baseline"} across ${site.sitemapUrls.length} URLs`,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Goals)\s*\}\}/gi,
    `Grow organic rankings, AI Overview citations, and qualified leads for ${brandName}`,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Channels)\s*\}\}/gi,
    "Website Blog, LinkedIn, X, Instagram, and Email Newsletter",
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Format)\s*\}\}/gi,
    "Structured, scannable SEO guide with clear H2/H3 hierarchy",
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Prospect)\s*\}\}/gi,
    `Relevant authority publications and industry directories in ${niche}`,
  );
  out = replaceToken(
    out,
    /\{\{\s*(?:Location)\s*\}\}/gi,
    `primary target market for ${brandName}`,
  );
  out = replaceToken(
    out,
    /\[MY INPUT\]/gi,
    `${brandName} (${siteUrl})`,
  );

  return { text: out, replacementsCount };
}

function cleanPromptTitle(rawTitle: string, site: ConnectedStudioSite | null): string {
  if (!site) return rawTitle;
  return rawTitle.replace(/['"]?\[MY INPUT\]['"]?/gi, site.name);
}

const AI_TARGETS = [
  {
    id: "doit-ai",
    label: "DoIt AI (Site-Aware)",
    hint: "Uses your live Brand DNA & saved articles",
    recommended: true,
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    hint: "Opens in chatgpt.com with prompt",
    recommended: false,
  },
  {
    id: "claude",
    label: "Claude",
    hint: "Opens in claude.ai with prompt",
    recommended: false,
  },
  {
    id: "gemini",
    label: "Gemini",
    hint: "Copies prompt & opens gemini.google.com",
    recommended: false,
  },
  {
    id: "perplexity",
    label: "Perplexity",
    hint: "Opens in perplexity.ai with prompt",
    recommended: false,
  },
] as const;

type AiTargetId = (typeof AI_TARGETS)[number]["id"];

function AiTargetLogo({ targetId }: { targetId: AiTargetId }) {
  const gradId = useId();

  if (targetId === "doit-ai") {
    return (
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#5271FF]/12 text-[#5271FF] ring-1 ring-[#5271FF]/25 dark:bg-[#5271FF]/20 dark:text-[#9aabff] dark:ring-[#5271FF]/35">
        <Bot size={15} aria-hidden="true" />
      </span>
    );
  }

  if (targetId === "chatgpt") {
    return (
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#10A37F]/10 text-[#10A37F] ring-1 ring-[#10A37F]/20 dark:bg-[#19C37D]/12 dark:text-[#19C37D] dark:ring-[#19C37D]/25">
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
          <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
        </svg>
      </span>
    );
  }

  if (targetId === "claude") {
    return (
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#D97757]/12 text-[#D97757] ring-1 ring-[#D97757]/25 dark:bg-[#D97757]/15 dark:text-[#E89578] dark:ring-[#D97757]/30">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <line x1="12" y1="2.75" x2="12" y2="21.25" />
          <line x1="2.75" y1="12" x2="21.25" y2="12" />
          <line x1="5.45" y1="5.45" x2="18.55" y2="18.55" />
          <line x1="18.55" y1="5.45" x2="5.45" y2="18.55" />
          <line x1="8.25" y1="3.6" x2="15.75" y2="20.4" />
          <line x1="20.4" y1="8.25" x2="3.6" y2="15.75" />
        </svg>
      </span>
    );
  }

  if (targetId === "gemini") {
    return (
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#4285F4]/10 ring-1 ring-[#4285F4]/20 dark:bg-[#4285F4]/15 dark:ring-[#4285F4]/30">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4285F4" />
              <stop offset="52%" stopColor="#9B72CB" />
              <stop offset="100%" stopColor="#D96570" />
            </linearGradient>
          </defs>
          <path
            d="M12 2C12.38 7.5 16.5 11.62 22 12C16.5 12.38 12.38 16.5 12 22C11.62 16.5 7.5 12.38 2 12C7.5 11.62 11.62 7.5 12 2Z"
            fill={`url(#${gradId})`}
          />
        </svg>
      </span>
    );
  }

  return (
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#20808D]/12 text-[#20808D] ring-1 ring-[#20808D]/25 dark:bg-[#22B8CF]/15 dark:text-[#22B8CF] dark:ring-[#22B8CF]/30">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2.5v19" />
        <path d="M6.5 4.75L12 9.5l5.5-4.75" />
        <path d="M6.5 4.75v5.5" />
        <path d="M17.5 4.75v5.5" />
        <path d="M4 9.5h16v6.5h-3.5" />
        <path d="M4 9.5v6.5h3.5" />
        <path d="M7.5 19.25L12 14.5l4.5 4.75" />
        <path d="M7.5 19.25V13" />
        <path d="M16.5 19.25V13" />
      </svg>
    </span>
  );
}

export default function StudioVaultClient() {
  const router = useRouter();
  const liveQuota = useStudioQuota();
  const [upgradeReason, setUpgradeReason] = useState("");
  const canOneClickRun =
    liveQuota.loading ||
    !liveQuota.enforcementEnabled ||
    liveQuota.isUnlimited ||
    liveQuota.policy.features.promptOneClickRun;
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [hydrateWithBrand, setHydrateWithBrand] = useState(true);
  const [loading, setLoading] = useState(true);

  const [totalPrompts, setTotalPrompts] = useState(0);
  const [promptCategories, setPromptCategories] = useState<string[]>([]);
  const [prompts, setPrompts] = useState<VaultPromptItem[]>([]);
  const [siteArticles, setSiteArticles] = useState<StudioArticleEntry[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [launchNotice, setLaunchNotice] = useState<string | null>(null);

  useEffect(() => {
    setStudio(loadStudioState());
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  useEffect(() => {
    return subscribeStudioDrawer((action) => {
      if (action.type === "open-tool") {
        router.push(resolveStudioToolPath(action.slug));
      }
    });
  }, [router]);

  // Close open AI dropdown when clicking outside
  useEffect(() => {
    if (!openMenuId) return;
    const onDocClick = () => setOpenMenuId(null);
    window.addEventListener("click", onDocClick);
    return () => window.removeEventListener("click", onDocClick);
  }, [openMenuId]);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  // Load saved articles for the connected site so prompts hydrate with real article/meta context
  useEffect(() => {
    let cancelled = false;
    void loadStudioArticleLibrary(activeSite, studio.sites)
      .then((all) => {
        if (cancelled) return;
        setSiteArticles(filterArticlesForSite(all, activeSite, studio.sites));
      })
      .catch(() => {
        if (!cancelled) setSiteArticles([]);
      });
    return () => {
      cancelled = true;
    };
  }, [activeSite, studio.sites]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams({
      q: searchQuery.trim(),
      category: selectedCategory,
      limit: "72",
    });

    const timer = setTimeout(() => {
      authorizedWebsiteFetch(`/api/studio/vault?${params.toString()}`, {
        credentials: "include",
        cache: "no-store",
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data) return;
          if (data.totals?.prompts) setTotalPrompts(data.totals.prompts);
          if (Array.isArray(data.promptCategories))
            setPromptCategories(data.promptCategories);
          if (Array.isArray(data.prompts)) setPrompts(data.prompts);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 160);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    searchQuery,
    selectedCategory,
    liveQuota.planTier,
    liveQuota.authenticated,
    liveQuota.loading,
  ]);

  const siteKeywords = useMemo(
    () =>
      activeSite
        ? studio.keywords
            .filter((k) => k.siteId === activeSite.id)
            .map((k) => k.keyword)
        : [],
    [activeSite, studio.keywords],
  );

  const hydrationCtx = useMemo<WorkspaceHydrationContext>(
    () => ({
      site: activeSite,
      keywords: siteKeywords,
      articles: siteArticles,
    }),
    [activeSite, siteKeywords, siteArticles],
  );

  const handleCopyPrompt = (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const handleLaunchInAi = (
    target: AiTargetId,
    promptId: string,
    hydratedPrompt: string,
  ) => {
    setOpenMenuId(null);

    if (target === "doit-ai") {
      if (!canOneClickRun) {
        setUpgradeReason(
          "1-Click Run in DoIt AI from the Prompts Vault is unlocked on Pro ($19/mo) and Agency ($49/mo). You can still copy any unlocked prompt manually or upgrade to launch directly in DoIt AI.",
        );
        return;
      }
      dispatchStudioDrawer({
        type: "open-copilot",
        prompt: hydratedPrompt,
        autoSend: true,
      });
      return;
    }

    // Always copy to clipboard first so long prompts are never lost by URL truncation
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(hydratedPrompt);
      setCopiedId(promptId);
      setTimeout(() => setCopiedId(null), 2000);
    }

    const q = encodeURIComponent(hydratedPrompt.slice(0, 1800));
    const urlMap: Record<Exclude<AiTargetId, "doit-ai">, string> = {
      chatgpt: `https://chatgpt.com/?q=${q}`,
      claude: `https://claude.ai/new?q=${q}`,
      gemini: "https://gemini.google.com/app",
      perplexity: `https://www.perplexity.ai/search?q=${q}`,
    };

    if (target === "gemini") {
      setLaunchNotice(
        "Prompt copied to clipboard — paste it directly into Gemini.",
      );
      setTimeout(() => setLaunchNotice(null), 4000);
    }

    window.open(urlMap[target], "_blank", "noopener,noreferrer");
  };

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Prompts"
        subtitle={
          activeSite
            ? `${totalPrompts || 952}+ brand-hydrated SEO & content prompts automatically customized for ${activeSite.name} (${siteArticles.length} articles · ${siteKeywords.length} keywords synced).`
            : "Ready-to-use SEO, content, and AI visibility prompts."
        }
        actions={
          <>
            <Link href="/tools#view=saved" className={STUDIO_TOKENS.secondaryBtn}>
              <Bookmark size={13} aria-hidden="true" /> Saved tools
            </Link>
            <Link href="/tools" className={STUDIO_TOKENS.secondaryBtn}>
              Browse free tools <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => dispatchStudioDrawer({ type: "open-copilot" })}
              className={STUDIO_TOKENS.primaryBtn}
            >
              <Bot size={13} />
              <span>Ask DoIt AI</span>
            </button>
          </>
        }
      />

      {/* Filter & Brand-Hydration Control Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-white/[0.08] dark:bg-[#111520]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF]/12 px-2.5 py-1 text-xs font-bold text-[#5271FF] dark:text-[#9aabff]">
            <Terminal size={13} />
            <span>{totalPrompts || prompts.length} Prompts</span>
          </span>

          {activeSite && (
            <button
              type="button"
              onClick={() => setHydrateWithBrand((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                hydrateWithBrand
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-slate-200 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
              }`}
              title="Toggle automatic Brand DNA variable replacement"
            >
              <Sparkles size={12} />
              <span>
                {hydrateWithBrand
                  ? `Auto-filled for ${activeSite.name}`
                  : "Showing raw templates"}
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-initial">
          <div className="relative flex-1 sm:w-60 sm:flex-initial">
            <Search
              size={13}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search prompts..."
              className={`${STUDIO_TOKENS.input} w-full pl-8`}
            />
          </div>

          {promptCategories.length > 0 && (
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={STUDIO_TOKENS.select}
            >
              <option value="all">All Categories</option>
              {promptCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {formatCategoryLabel(cat)}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {launchNotice && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
        >
          {launchNotice}
        </div>
      )}

      {/* TERMINAL-STYLE BRAND-HYDRATED PROMPT CARDS */}
      {loading ? (
        <div className={`${STUDIO_TOKENS.card} flex items-center justify-center py-14`}>
          <Loader2
            size={20}
            className="animate-spin text-[#3B5BDB] dark:text-[#4F6BFF]"
          />
        </div>
      ) : prompts.length === 0 ? (
        <div className={`${STUDIO_TOKENS.card} p-8 text-center text-xs text-slate-500 dark:text-slate-400`}>
          No matching prompts found. Try clearing your search or category filter.
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {prompts.map((item) => {
            if (item.locked) {
              const targetLabel = item.requiredTier === "starter" ? "Starter ($9/mo)" : "Pro ($19/mo)";
              return (
                <article
                  key={item.id}
                  className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-500/35 bg-white p-5 shadow-xs dark:border-amber-400/30 dark:bg-[#111520]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-300">
                        {formatCategoryLabel(item.category)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                        <Lock size={10} />
                        Locked
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-[15px] font-bold leading-snug text-slate-900 dark:text-white">
                      {item.title}
                    </h2>
                    <div className="mt-3 rounded-xl border border-amber-500/25 bg-slate-950/90 p-4">
                      <div className="space-y-2 select-none opacity-35 blur-[3px]" aria-hidden="true">
                        <div className="h-2.5 w-11/12 rounded bg-slate-400" />
                        <div className="h-2.5 w-9/12 rounded bg-slate-400" />
                        <div className="h-2.5 w-10/12 rounded bg-slate-500" />
                      </div>
                      <p className="mt-3 text-center text-[11px] font-semibold text-amber-300">
                        Upgrade to {targetLabel} to unlock and run this prompt in DoIt AI
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <Link
                      href="/studio/usage"
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                    >
                      View Plan Limits
                    </Link>
                    <Link
                      href="/pricing"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
                    >
                      <Crown size={12} />
                      Unlock Prompt
                    </Link>
                  </div>
                </article>
              );
            }
            const hydrated = hydrateWithBrand
              ? hydratePromptForWorkspace(item.prompt, hydrationCtx)
              : { text: item.prompt, replacementsCount: 0 };
            const displayTitle = hydrateWithBrand
              ? cleanPromptTitle(item.title, activeSite)
              : item.title;
            const isExpanded = Boolean(expandedCards[item.id]);
            const isMenuOpen = openMenuId === item.id;

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#5271FF]/40 dark:border-white/[0.08] dark:bg-[#111520]"
              >
                <div>
                  {/* Card Meta Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-[#5271FF]/12 px-2 py-0.5 text-[10.5px] font-bold text-[#5271FF] dark:text-[#9aabff]">
                      {formatCategoryLabel(item.category)}
                    </span>
                    {hydrateWithBrand && hydrated.replacementsCount > 0 && activeSite && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <Sparkles size={10} />
                        Brand-Hydrated ({hydrated.replacementsCount})
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2.5 text-[15px] font-bold leading-snug text-slate-900 dark:text-white">
                    {displayTitle}
                  </h2>

                  {/* Terminal-Style Prompt Window */}
                  <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-white/[0.09] dark:bg-[#070B14]">
                    <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0D1322] px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-500/75" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/75" />
                        <span className="ml-2 font-mono text-[10.5px] font-medium text-slate-400">
                          prompt.md
                          {activeSite && hydrateWithBrand
                            ? ` · ${activeSite.name}`
                            : ""}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCards((prev) => ({
                            ...prev,
                            [item.id]: !prev[item.id],
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
                      >
                        {isExpanded ? (
                          <>
                            <Minimize2 size={10} />
                            <span>Collapse</span>
                          </>
                        ) : (
                          <>
                            <Maximize2 size={10} />
                            <span>Full View</span>
                          </>
                        )}
                      </button>
                    </div>

                    <pre
                      className={`overflow-y-auto whitespace-pre-wrap px-3.5 py-3 font-mono text-[12px] leading-[1.68] text-slate-200 ${
                        isExpanded ? "max-h-[480px]" : "h-[188px]"
                      }`}
                    >
                      {hydrated.text}
                    </pre>
                  </div>
                </div>

                {/* Action Footer: Copy + Multi-AI Launcher Dropdown */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3.5 dark:border-white/[0.07]">
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(item.id, hydrated.text)}
                    className={`${STUDIO_TOKENS.secondaryBtn} h-8`}
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check size={13} className="text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>Copy Prompt</span>
                      </>
                    )}
                  </button>

                  {/* Multi-AI Split Action Menu */}
                  <div
                    className="relative inline-flex items-stretch"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex h-8 items-stretch overflow-hidden rounded-lg bg-[#5271FF] shadow-xs">
                      <button
                        type="button"
                        onClick={() =>
                          handleLaunchInAi("doit-ai", item.id, hydrated.text)
                        }
                        className="inline-flex h-full items-center gap-1.5 px-3 text-xs font-bold leading-none text-white transition hover:bg-[#4361EE]"
                      >
                        <Bot size={14} aria-hidden="true" />
                        <span>Run in DoIt AI</span>
                        {!canOneClickRun && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                            <Lock size={9} aria-hidden="true" />
                            Pro+
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label="Choose AI model"
                        aria-expanded={isMenuOpen}
                        onClick={() =>
                          setOpenMenuId((cur) => (cur === item.id ? null : item.id))
                        }
                        className="inline-flex h-full w-8 items-center justify-center border-l border-white/20 text-white transition hover:bg-[#4361EE]"
                      >
                        <ChevronDown
                          size={14}
                          className={`transition-transform duration-150 ${
                            isMenuOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    {isMenuOpen && (
                      <div className="absolute right-0 bottom-full z-30 mb-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#0D1526]">
                        <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Run Customized Prompt In
                        </p>
                        {AI_TARGETS.map((target) => (
                          <button
                            key={target.id}
                            type="button"
                            onClick={() =>
                              handleLaunchInAi(target.id, item.id, hydrated.text)
                            }
                            className="group flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <AiTargetLogo targetId={target.id} />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                    {target.label}
                                  </span>
                                  {target.recommended && (
                                    <span className="shrink-0 rounded bg-[#5271FF]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#5271FF] dark:text-[#9aabff]">
                                      Best
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 truncate text-[10.5px] text-slate-500 dark:text-slate-400">
                                  {target.hint}
                                </p>
                              </div>
                            </div>
                            {target.id === "doit-ai" ? (
                              <ArrowUpRight
                                size={13}
                                className="shrink-0 text-[#5271FF] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-[#9aabff]"
                                aria-hidden="true"
                              />
                            ) : (
                              <ExternalLink
                                size={12}
                                className="shrink-0 text-slate-400 transition-colors group-hover:text-slate-600 dark:group-hover:text-slate-200"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <QuotaUpgradeModal
        open={Boolean(upgradeReason)}
        reason={upgradeReason}
        onClose={() => setUpgradeReason("")}
      />
    </StudioPageCanvas>
  );
}
