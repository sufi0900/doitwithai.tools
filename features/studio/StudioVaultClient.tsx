"use client";

import React, { useEffect, useState } from "react";
import {
  Bot,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Loader2,
  Search,
  Wrench,
} from "lucide-react";
import {
  STUDIO_TOKENS,
  StudioFilterBar,
  StudioPageCanvas,
  StudioPageHeader,
} from "./ui";
import {
  createDefaultStudioState,
  dispatchStudioDrawer,
  loadStudioState,
  subscribeStudioDrawer,
  subscribeStudioState,
  togglePlaybookCompleted,
} from "@/lib/studio/store";
import type { ConnectedStudioSite, StudioWorkspaceState } from "@/lib/studio/types";
import StudioInlineEmbedPanel, {
  type StudioInlineItem,
} from "./StudioInlineEmbedPanel";

interface VaultPromptItem {
  id: string;
  category: string;
  title: string;
  prompt: string;
  hubUrl: string;
  toolName?: string;
  toolHref?: string;
}

interface VaultToolItem {
  slug: string;
  name: string;
  shortDescription: string;
  category: string;
  tags: string[];
}

interface VaultPlaybookItem {
  slug: string;
  title: string;
  url: string;
  summary: string;
  track: string;
  topicTags: string[];
  relatedToolSlugs: string[];
  relatedTools?: Array<{ slug: string; name: string }>;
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

function injectConnectedSiteVariables(
  rawPrompt: string,
  site: ConnectedStudioSite | null,
  topKeyword?: string,
): string {
  if (!site) return rawPrompt;
  return rawPrompt
    .replace(/\{\{\s*(?:Domain|Website|URL|Site)\s*\}\}/gi, site.url)
    .replace(/\{\{\s*(?:Brand|Company|SiteName)\s*\}\}/gi, site.name)
    .replace(
      /\{\{\s*(?:Niche|Industry|Topic|Pillar)\s*\}\}/gi,
      site.coreOfferSummary || site.niche,
    )
    .replace(/\{\{\s*(?:Persona|Audience|ICP)\s*\}\}/gi, site.audience)
    .replace(
      /\{\{\s*(?:Keyword|PrimaryKeyword|Query)\s*\}\}/gi,
      topKeyword || site.niche,
    );
}

export default function StudioVaultClient() {
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );
  const [activeTab, setActiveTab] = useState<"prompts" | "tools" | "playbooks">(
    "prompts",
  );
  const [activeInlineItem, setActiveInlineItem] =
    useState<StudioInlineItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  const [totals, setTotals] = useState({ prompts: 0, tools: 0, playbooks: 0 });
  const [promptCategories, setPromptCategories] = useState<string[]>([]);
  const [toolCategories, setToolCategories] = useState<string[]>([]);
  const [playbookTracks, setPlaybookTracks] = useState<string[]>([]);
  const [prompts, setPrompts] = useState<VaultPromptItem[]>([]);
  const [tools, setTools] = useState<VaultToolItem[]>([]);
  const [playbooks, setPlaybooks] = useState<VaultPlaybookItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setStudio(loadStudioState());
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  // Capture open-tool / open-playbook actions (e.g. from Brand AI Strategist) inline inside the Vault
  useEffect(() => {
    return subscribeStudioDrawer((action) => {
      if (action.type === "open-tool") {
        setActiveTab("tools");
        setActiveInlineItem({
          type: "tool",
          slug: action.slug,
          title: action.title || formatSlugName(action.slug),
        });
      } else if (action.type === "open-playbook") {
        setActiveTab("playbooks");
        setActiveInlineItem({
          type: "playbook",
          slug: action.slug,
          title: action.title,
          url: action.url,
          relatedTools: action.relatedTools,
        });
      }
    });
  }, []);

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
          if (data.totals) setTotals(data.totals);
          if (Array.isArray(data.promptCategories))
            setPromptCategories(data.promptCategories);
          if (Array.isArray(data.toolCategories))
            setToolCategories(data.toolCategories);
          if (Array.isArray(data.playbookTracks))
            setPlaybookTracks(data.playbookTracks);
          if (Array.isArray(data.prompts)) setPrompts(data.prompts);
          if (Array.isArray(data.tools)) setTools(data.tools);
          if (Array.isArray(data.playbooks)) setPlaybooks(data.playbooks);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 160);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, selectedCategory]);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  const topSiteKeyword = activeSite
    ? studio.keywords.find((k) => k.siteId === activeSite.id)?.keyword
    : undefined;

  const openInlineItem = (next: StudioInlineItem) => {
    setActiveInlineItem(next);
    if (typeof window !== "undefined") {
      const scrollArea = document.querySelector<HTMLElement>("[data-studio-scroll]");
      (scrollArea || window).scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleCopyPrompt = (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const categoryList =
    activeTab === "prompts"
      ? promptCategories
      : activeTab === "tools"
        ? toolCategories
        : playbookTracks;

  const categoryLabelAll =
    activeTab === "playbooks" ? "All Tracks" : "All Categories";

  const backLabel =
    activeTab === "tools"
      ? "Back to Tools"
      : activeTab === "playbooks"
        ? "Back to Playbooks"
        : "Back to Prompts";

  return (
    <StudioPageCanvas>
      <StudioPageHeader
        title="Prompts, Tools & Playbooks"
        subtitle={`Ready-to-use prompts tailored to ${activeSite ? activeSite.name : "your site"}, interactive SEO tools, and step-by-step playbooks.`}
        actions={
          <button
            type="button"
            onClick={() => dispatchStudioDrawer({ type: "open-copilot" })}
            className={STUDIO_TOKENS.secondaryBtn}
          >
            <Bot size={13} />
            <span>Ask Article AI</span>
          </button>
        }
      />

      <StudioFilterBar
        tabs={[
          {
            id: "prompts",
            label: "Prompts",
            count: totals.prompts || undefined,
          },
          {
            id: "tools",
            label: "Tools",
            count: totals.tools || undefined,
          },
          {
            id: "playbooks",
            label: "Playbooks",
            count: totals.playbooks || undefined,
          },
        ]}
        activeTabId={activeTab}
        onTabChange={(id) => {
          setActiveTab(id as "prompts" | "tools" | "playbooks");
          setSelectedCategory("all");
          setActiveInlineItem(null);
        }}
        rightControls={
          activeInlineItem === null ? (
            <>
              <div className="relative flex-1 sm:w-56 sm:flex-initial">
                <Search
                  size={13}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeTab}...`}
                  className={`${STUDIO_TOKENS.input} w-full pl-8`}
                />
              </div>

              {categoryList.length > 0 && (
                <select
                  aria-label={
                    activeTab === "playbooks"
                      ? "Filter by track"
                      : "Filter by category"
                  }
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className={STUDIO_TOKENS.select}
                >
                  <option value="all">{categoryLabelAll}</option>
                  {categoryList.map((cat) => (
                    <option key={cat} value={cat}>
                      {formatCategoryLabel(cat)}
                    </option>
                  ))}
                </select>
              )}
            </>
          ) : undefined
        }
      />

      {/* INLINE TOOL / PLAYBOOK WORKSPACE OR LISTING CARDS */}
      {activeInlineItem !== null ? (
        <StudioInlineEmbedPanel
          item={activeInlineItem}
          activeSite={activeSite}
          backLabel={backLabel}
          completedPlaybookSlugs={studio.completedPlaybookSlugs}
          onBack={() => setActiveInlineItem(null)}
          onSwitchItem={(next) => openInlineItem(next)}
        />
      ) : loading ? (
        <div className={`${STUDIO_TOKENS.card} flex items-center justify-center py-14`}>
          <Loader2
            size={20}
            className="animate-spin text-[#3B5BDB] dark:text-[#4F6BFF]"
          />
        </div>
      ) : activeTab === "prompts" ? (
        /* TAB 1: SITE-AWARE PROMPT VAULT */
        prompts.length === 0 ? (
          <div className={`${STUDIO_TOKENS.card} p-8 text-center text-xs text-slate-500 dark:text-slate-400`}>
            No matching prompts found. Try clearing your search or category
            filter.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {prompts.map((item) => {
              const customized = injectConnectedSiteVariables(
                item.prompt,
                activeSite,
                topSiteKeyword,
              );

              return (
                <div
                  key={item.id}
                  className={`${STUDIO_TOKENS.card} flex flex-col justify-between p-5`}
                >
                  <div>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {formatCategoryLabel(item.category)}
                    </span>
                    <h2 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h2>
                    <p className="mt-2.5 line-clamp-2 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 font-mono text-[11.5px] leading-relaxed text-slate-700 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-300">
                      {customized}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3 dark:border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(item.id, customized)}
                      className={STUDIO_TOKENS.secondaryBtn}
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check size={12} className="text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copy Prompt</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        dispatchStudioDrawer({
                          type: "open-copilot",
                          prompt: customized,
                          autoSend: true,
                        })
                      }
                      className="text-xs font-medium text-[#3B5BDB] transition hover:underline dark:text-[#8DA2FF]"
                    >
                      Run in AI →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : activeTab === "tools" ? (
        /* TAB 2: INTERACTIVE SEO TOOLS (Opens Inline) */
        tools.length === 0 ? (
          <div className={`${STUDIO_TOKENS.card} p-8 text-center text-xs text-slate-500 dark:text-slate-400`}>
            No matching tools found. Try clearing your search or category
            filter.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <div
                key={tool.slug}
                className={`${STUDIO_TOKENS.card} flex flex-col justify-between p-5`}
              >
                <div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#3B5BDB] dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-[#4F6BFF]">
                    <Wrench size={14} />
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                    {tool.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {tool.shortDescription}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-200/80 pt-3 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() =>
                      openInlineItem({
                        type: "tool",
                        slug: tool.slug,
                        title: tool.name,
                      })
                    }
                    className="text-xs font-medium text-[#3B5BDB] transition hover:underline dark:text-[#8DA2FF]"
                  >
                    Open Tool →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : /* TAB 3: ACTION PLAYBOOKS (Opens Inline) */
      playbooks.length === 0 ? (
        <div className={`${STUDIO_TOKENS.card} p-8 text-center text-xs text-slate-500 dark:text-slate-400`}>
          No matching playbooks found.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {playbooks.map((pb) => {
            const completed = studio.completedPlaybookSlugs.includes(pb.slug);
            const relatedToolsList =
              pb.relatedTools && pb.relatedTools.length > 0
                ? pb.relatedTools
                : pb.relatedToolSlugs.map((slug) => ({
                    slug,
                    name: formatSlugName(slug),
                  }));

            return (
              <div
                key={pb.slug}
                className={`${STUDIO_TOKENS.card} flex flex-col justify-between p-5`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {pb.track}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePlaybookCompleted(pb.slug)}
                      aria-label={
                        completed
                          ? `Mark ${pb.title} incomplete`
                          : `Mark ${pb.title} complete`
                      }
                      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium transition ${
                        completed
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <Circle size={14} />
                      )}
                      <span>{completed ? "Done" : "Mark done"}</span>
                    </button>
                  </div>

                  <h2 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                    {pb.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {pb.summary}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-200/80 pt-3 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() =>
                      openInlineItem({
                        type: "playbook",
                        slug: pb.slug,
                        title: pb.title,
                        url: pb.url,
                        track: pb.track,
                        relatedTools: relatedToolsList,
                      })
                    }
                    className="text-xs font-medium text-[#3B5BDB] transition hover:underline dark:text-[#8DA2FF]"
                  >
                    Open Playbook →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </StudioPageCanvas>
  );
}
