"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  Bot,
  Check,
  ChevronDown,
  Copy,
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
import { resolveStudioToolPath } from "./StudioInlineEmbedPanel";

interface VaultPromptItem {
  id: string;
  category: string;
  title: string;
  prompt: string;
  hubUrl: string;
  toolName?: string;
  toolHref?: string;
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

export default function StudioVaultClient() {
  const router = useRouter();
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
      fetch(`/api/studio/vault?${params.toString()}`, {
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
  }, [searchQuery, selectedCategory]);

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
                    className={STUDIO_TOKENS.secondaryBtn}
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
                    className="relative flex items-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handleLaunchInAi("doit-ai", item.id, hydrated.text)
                      }
                      className="inline-flex items-center gap-1.5 rounded-l-lg bg-[#5271FF] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#4361EE]"
                    >
                      <Bot size={13} />
                      <span>Run in DoIt AI</span>
                    </button>
                    <button
                      type="button"
                      aria-label="Choose AI model"
                      aria-expanded={isMenuOpen}
                      onClick={() =>
                        setOpenMenuId((cur) => (cur === item.id ? null : item.id))
                      }
                      className="inline-flex items-center justify-center rounded-r-lg border-l border-white/20 bg-[#5271FF] px-2 py-1.5 text-white transition hover:bg-[#4361EE]"
                    >
                      <ChevronDown size={14} />
                    </button>

                    {isMenuOpen && (
                      <div className="absolute right-0 bottom-full z-30 mb-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#0D1526]">
                        <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Run Customized Prompt In
                        </p>
                        {AI_TARGETS.map((target) => (
                          <button
                            key={target.id}
                            type="button"
                            onClick={() =>
                              handleLaunchInAi(target.id, item.id, hydrated.text)
                            }
                            className="flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-900 dark:text-white">
                                  {target.label}
                                </span>
                                {target.recommended && (
                                  <span className="rounded bg-[#5271FF]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#5271FF] dark:text-[#9aabff]">
                                    Best
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                                {target.hint}
                              </p>
                            </div>
                            {target.id === "doit-ai" ? (
                              <Bot
                                size={13}
                                className="mt-0.5 shrink-0 text-[#5271FF]"
                              />
                            ) : (
                              <ExternalLink
                                size={12}
                                className="mt-0.5 shrink-0 text-slate-400"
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
    </StudioPageCanvas>
  );
}
