"use client";

import { authorizedWebsiteFetch } from "@/features/website-builder/lib/supabase/browser";
import { accountLocalStorage } from "@/lib/auth/session-isolation";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Check,
  Compass,
  Copy,
  FileText,
  Globe,
  History,
  Image as ImageIcon,
  Loader2,
  Mail,
  MessageSquare,
  Paperclip,
  Plus,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import {
  appendCopilotMessages,
  dispatchStudioDrawer,
  loadStudioState,
  subscribeStudioDrawer,
  type StudioDrawerAction,
} from "@/lib/studio/store";
import {
  filterArticlesForSite,
  loadStudioArticleLibrary,
  type StudioArticleEntry,
} from "@/lib/studio/article-library";
import { loadBlogProjectById } from "@/lib/blog-writer/project-storage-db";
import { newsletter, socialDrafts } from "@/features/writer-workspace/assets";
import type {
  ConnectedStudioSite,
  StudioCopilotMessage,
} from "@/lib/studio/types";

interface Props {
  activeSite: ConnectedStudioSite | null;
}

interface DashboardActionItem {
  label: string;
  href: string;
}

interface RecommendedArticleItem {
  slug: string;
  title: string;
  url: string;
  summary: string;
}

interface RecommendedVisualItem {
  id: string;
  title: string;
  imageUrl: string;
  articleUrl: string;
}

interface ImprovedCopyBlock {
  label: string;
  text: string;
}

interface SelectableItemChip {
  kind: "article" | "social" | "email";
  articleId: string;
  title: string;
  channel?: string;
}

interface SelectedItemContext {
  kind: "article" | "social" | "email";
  id: string;
  title: string;
  channel?: string;
  content: string;
}

interface LiveWebSourceItem {
  title: string;
  url: string;
}

type EnrichedCopilotMessage = StudioCopilotMessage & {
  improvedCopy?: ImprovedCopyBlock;
  selectableItems?: SelectableItemChip[];
  dashboardActions?: DashboardActionItem[];
  recommendedArticles?: RecommendedArticleItem[];
  recommendedVisuals?: RecommendedVisualItem[];
  recommendedPrompts?: Array<{ id: string; title: string; prompt: string }>;
  liveWebSources?: LiveWebSourceItem[];
};

interface DoItAiThreadRecord {
  id: string;
  title: string;
  summary?: string;
  messages: EnrichedCopilotMessage[];
  updatedAtIso: string;
}

interface CopilotApiResponse {
  ok?: boolean;
  error?: string;
  reply?: string;
  updatedThreadSummary?: string;
  improvedCopy?: ImprovedCopyBlock;
  selectableItems?: SelectableItemChip[];
  dashboardActions?: DashboardActionItem[];
  recommendedTools?: Array<{ slug: string; name: string }>;
  recommendedArticles?: RecommendedArticleItem[];
  recommendedPrompts?: Array<{ id: string; title: string; prompt: string }>;
  recommendedVisuals?: RecommendedVisualItem[];
  liveWebSources?: LiveWebSourceItem[];
  followUps?: string[];
}

function threadsStorageKey(siteKey: string): string {
  return `diwa:doit-ai-threads:v1:${siteKey}`;
}

function loadThreadsForSite(
  siteKey: string,
  legacyMessages: EnrichedCopilotMessage[],
): DoItAiThreadRecord[] {
  try {
    const raw = accountLocalStorage.getItem(threadsStorageKey(siteKey));
    if (raw) {
      const parsed = JSON.parse(raw) as DoItAiThreadRecord[];
      if (Array.isArray(parsed)) {
        return parsed.slice(0, 25);
      }
    }
  } catch {}
  if (legacyMessages.length > 0) {
    const firstUser = legacyMessages.find((m) => m.role === "user");
    const migrated: DoItAiThreadRecord = {
      id: `thr-legacy-${siteKey}`,
      title: (firstUser?.content || "Previous Strategy Chat").slice(0, 64),
      messages: legacyMessages,
      updatedAtIso:
        legacyMessages.at(-1)?.createdAtIso || new Date().toISOString(),
    };
    saveThreadsForSite(siteKey, [migrated]);
    return [migrated];
  }
  return [];
}

function saveThreadsForSite(siteKey: string, threads: DoItAiThreadRecord[]) {
  try {
    accountLocalStorage.setItem(
      threadsStorageKey(siteKey),
      JSON.stringify(threads.slice(0, 25)),
    );
  } catch {}
}

function formatThreadTime(iso: string): string {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return "";
  const diffMin = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

async function readWorkspaceItemContent(
  kind: "article" | "social" | "email",
  articleId: string,
  fallbackTitle: string,
  preferredChannel?: string,
): Promise<SelectedItemContext | null> {
  try {
    const project = await loadBlogProjectById(articleId);
    if (!project) return null;
    const baseTitle =
      project.metaPack?.h1Title ||
      project.projectTitle ||
      fallbackTitle ||
      "Untitled Article";

    if (kind === "email") {
      const nl = newsletter(project);
      const body = [
        `Subject: ${nl.draft.selectedSubject || baseTitle}`,
        nl.draft.preheader ? `Preheader: ${nl.draft.preheader}` : "",
        nl.draft.intro ? `Intro:\n${nl.draft.intro}` : "",
        nl.draft.takeaways?.length
          ? `Key Points:\n${nl.draft.takeaways.map((t) => `- ${t}`).join("\n")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n\n")
        .slice(0, 3800);
      return {
        kind: "email",
        id: articleId,
        title: `${nl.draft.selectedSubject || baseTitle} (Email Newsletter)`,
        content: body || baseTitle,
      };
    }

    if (kind === "social") {
      const drafts = socialDrafts(project);
      const picked =
        (preferredChannel
          ? drafts.find(
              (d) =>
                d.channel.toLowerCase() === preferredChannel.toLowerCase(),
            )
          : null) || drafts[0];
      const text = picked
        ? `Channel: ${picked.channel}\n\n${picked.caption || picked.body || picked.headline || ""}`.slice(
            0,
            3800,
          )
        : `Article: ${baseTitle}\n${project.metaPack?.metaDescription || ""}`;
      return {
        kind: "social",
        id: articleId,
        title: `${picked?.channel || preferredChannel || "Social"} Post · ${baseTitle}`,
        channel: picked?.channel || preferredChannel,
        content: text,
      };
    }

    const sectionsText = (project.sections || [])
      .map((s) => `## ${s.h2Text}\n${(s.bodyMarkdown || "").slice(0, 600)}`)
      .join("\n\n");
    const articleText = [
      `Title: ${baseTitle}`,
      project.metaPack?.metaTitle ? `Meta Title: ${project.metaPack.metaTitle}` : "",
      project.metaPack?.metaDescription
        ? `Meta Description: ${project.metaPack.metaDescription}`
        : "",
      sectionsText,
    ]
      .filter(Boolean)
      .join("\n\n")
      .slice(0, 3800);

    return {
      kind: "article",
      id: articleId,
      title: baseTitle,
      content: articleText || baseTitle,
    };
  } catch {
    return null;
  }
}

function renderInlineMarkdown(
  text: string,
  onInternalNavigate: (href: string) => void,
): React.ReactNode[] {
  const tokenRegex =
    /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3];
      const isInternalStudio = href.startsWith("/studio/");
      if (isInternalStudio) {
        parts.push(
          <button
            key={`lnk-${keyIdx++}`}
            type="button"
            onClick={() => onInternalNavigate(href)}
            className="font-semibold text-[#5271FF] underline decoration-[#5271FF]/40 underline-offset-2 hover:text-[#3b5bdb] dark:text-[#9aabff]"
          >
            {label}
          </button>,
        );
      } else {
        const safeHref =
          href.startsWith("/") || /^https?:\/\//i.test(href) ? href : "#";
        parts.push(
          <a
            key={`lnk-${keyIdx++}`}
            href={safeHref}
            target={safeHref.startsWith("http") ? "_blank" : undefined}
            rel={safeHref.startsWith("http") ? "noreferrer noopener" : undefined}
            className="font-semibold text-[#5271FF] underline decoration-[#5271FF]/40 underline-offset-2 hover:text-[#3b5bdb] dark:text-[#9aabff]"
          >
            {label}
          </a>,
        );
      }
    } else if (match[4]) {
      parts.push(
        <strong
          key={`b-${keyIdx++}`}
          className="font-semibold text-slate-900 dark:text-white"
        >
          {match[4]}
        </strong>,
      );
    } else if (match[5]) {
      parts.push(
        <code
          key={`c-${keyIdx++}`}
          className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px] text-slate-800 dark:bg-white/10 dark:text-slate-100"
        >
          {match[5]}
        </code>,
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function RichMarkdownBody({
  content,
  onInternalNavigate,
}: {
  content: string;
  onInternalNavigate: (href: string) => void;
}) {
  const lines = (content || "").replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;
  let blockKey = 0;

  const flushList = () => {
    if (!listItems) return;
    const Tag = listItems.ordered ? "ol" : "ul";
    blocks.push(
      <Tag
        key={`list-${blockKey++}`}
        className={`my-2 space-y-1.5 pl-4 text-xs leading-relaxed ${
          listItems.ordered ? "list-decimal" : "list-disc"
        } marker:text-[#5271FF] dark:marker:text-[#9aabff]`}
      >
        {listItems.items.map((item, idx) => (
          <li key={idx}>{renderInlineMarkdown(item, onInternalNavigate)}</li>
        ))}
      </Tag>,
    );
    listItems = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      blocks.push(
        <h3
          key={`h-${blockKey++}`}
          className="mt-3 mb-1.5 text-[13px] font-bold tracking-tight text-slate-900 first:mt-0 dark:text-white"
        >
          {renderInlineMarkdown(headingMatch[2], onInternalNavigate)}
        </h3>,
      );
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (!listItems || listItems.ordered) {
        flushList();
        listItems = { ordered: false, items: [] };
      }
      listItems.items.push(bulletMatch[1]);
      continue;
    }

    const numMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (numMatch) {
      if (!listItems || !listItems.ordered) {
        flushList();
        listItems = { ordered: true, items: [] };
      }
      listItems.items.push(numMatch[1]);
      continue;
    }

    flushList();
    blocks.push(
      <p
        key={`p-${blockKey++}`}
        className="my-1.5 text-xs leading-relaxed first:mt-0 last:mb-0"
      >
        {renderInlineMarkdown(line, onInternalNavigate)}
      </p>,
    );
  }

  flushList();
  return <div className="space-y-1">{blocks}</div>;
}

export default function StudioGlobalDrawer({ activeSite }: Props) {
  const router = useRouter();
  const [drawer, setDrawer] = useState<StudioDrawerAction>({ type: "close" });
  const [threads, setThreads] = useState<DoItAiThreadRecord[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [messages, setMessages] = useState<EnrichedCopilotMessage[]>([]);
  const [threadSummary, setThreadSummary] = useState<string | undefined>(
    undefined,
  );
  const [input, setInput] = useState("");
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerArticles, setPickerArticles] = useState<StudioArticleEntry[]>([]);
  const [attachedItem, setAttachedItem] = useState<SelectedItemContext | null>(
    null,
  );
  const [loadingItem, setLoadingItem] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const siteKey = activeSite?.id || "global";

  useEffect(() => {
    const state = loadStudioState();
    const legacy = (state.copilotMessagesBySite[siteKey] ||
      []) as EnrichedCopilotMessage[];
    const loadedThreads = loadThreadsForSite(siteKey, legacy);
    setThreads(loadedThreads);
    if (loadedThreads.length > 0) {
      setActiveThreadId(loadedThreads[0].id);
      setMessages(loadedThreads[0].messages);
      setThreadSummary(loadedThreads[0].summary);
    } else {
      setActiveThreadId(null);
      setMessages([]);
      setThreadSummary(undefined);
    }
    setAttachedItem(null);
    setHistoryOpen(false);
  }, [siteKey]);

  useEffect(() => {
    return subscribeStudioDrawer((action) => {
      if (action.type === "open-copilot") {
        setDrawer(action);
        if (action.prompt) {
          if (action.autoSend) {
            setPendingPrompt(action.prompt);
          } else {
            setInput(action.prompt);
          }
        }
        return;
      }
      setDrawer({ type: "close" });
    });
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const persistActiveThread = (
    targetThreadId: string,
    nextMessages: EnrichedCopilotMessage[],
    nextSummary?: string,
    fallbackTitle?: string,
  ) => {
    const nowIso = new Date().toISOString();
    setThreads((prev) => {
      const existing = prev.find((t) => t.id === targetThreadId);
      const firstUserMsg = nextMessages.find((m) => m.role === "user");
      const title =
        existing?.title ||
        (fallbackTitle || firstUserMsg?.content || "Strategy Chat")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 64);
      const updatedRecord: DoItAiThreadRecord = {
        id: targetThreadId,
        title,
        summary: nextSummary ?? existing?.summary,
        messages: nextMessages,
        updatedAtIso: nowIso,
      };
      const nextList = [
        updatedRecord,
        ...prev.filter((t) => t.id !== targetThreadId),
      ].slice(0, 25);
      saveThreadsForSite(siteKey, nextList);
      return nextList;
    });
    appendCopilotMessages(siteKey, nextMessages);
  };

  const handleSelectThread = (thread: DoItAiThreadRecord) => {
    setActiveThreadId(thread.id);
    setMessages(thread.messages);
    setThreadSummary(thread.summary);
    setAttachedItem(null);
    setHistoryOpen(false);
  };

  const handleDeleteThread = (threadId: string) => {
    const nextList = threads.filter((t) => t.id !== threadId);
    setThreads(nextList);
    saveThreadsForSite(siteKey, nextList);
    if (activeThreadId === threadId) {
      if (nextList.length > 0) {
        setActiveThreadId(nextList[0].id);
        setMessages(nextList[0].messages);
        setThreadSummary(nextList[0].summary);
      } else {
        setActiveThreadId(null);
        setMessages([]);
        setThreadSummary(undefined);
        appendCopilotMessages(siteKey, []);
      }
    }
  };

  const openItemPicker = async () => {
    setPickerOpen((v) => !v);
    if (!pickerOpen) {
      try {
        const studio = loadStudioState();
        const all = await loadStudioArticleLibrary(activeSite, studio.sites);
        setPickerArticles(
          filterArticlesForSite(all, activeSite, studio.sites).slice(0, 8),
        );
      } catch {
        setPickerArticles([]);
      }
    }
  };

  const handleAttachItem = async (
    kind: "article" | "social" | "email",
    articleId: string,
    title: string,
    channel?: string,
    autoAsk?: boolean,
  ) => {
    setLoadingItem(true);
    setPickerOpen(false);
    const loaded = await readWorkspaceItemContent(
      kind,
      articleId,
      title,
      channel,
    );
    setLoadingItem(false);
    if (!loaded) return;
    if (autoAsk) {
      await sendQuestion(
        `Review and improve this ${kind === "social" ? `${loaded.channel || "social"} post` : kind === "email" ? "email newsletter" : "article"}: "${loaded.title}"`,
        loaded,
      );
    } else {
      setAttachedItem(loaded);
    }
  };

  const navigateStudio = (href: string) => {
    setDrawer({ type: "close" });
    router.push(href);
  };

  const handleNewChat = () => {
    setActiveThreadId(null);
    setMessages([]);
    setThreadSummary(undefined);
    setAttachedItem(null);
    setHistoryOpen(false);
  };

  const sendQuestion = async (
    rawQuestion: string,
    explicitItem?: SelectedItemContext | null,
  ) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || sending) return;

    const itemToSend = explicitItem !== undefined ? explicitItem : attachedItem;
    const targetThreadId = activeThreadId || `thr-${Date.now()}`;
    if (!activeThreadId) setActiveThreadId(targetThreadId);

    const userMsg: EnrichedCopilotMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: itemToSend
        ? `${trimmed}\n\n[Attached: ${itemToSend.title}]`
        : trimmed,
      createdAtIso: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setAttachedItem(null);
    setHistoryOpen(false);
    setSending(true);

    try {
      const studio = loadStudioState();
      const siteKeywords = activeSite
        ? studio.keywords.filter((k) => k.siteId === activeSite.id)
        : studio.keywords;
      const topKeywords = siteKeywords.slice(0, 12).map((k) => k.keyword);
      const sitePlanner = activeSite
        ? studio.plannerItems.filter((p) => p.siteId === activeSite.id)
        : studio.plannerItems;
      const siteOptimizations = activeSite
        ? studio.pageOptimizations.filter((p) => p.siteId === activeSite.id)
        : studio.pageOptimizations;

      let siteArticles: Array<{
        id: string;
        title: string;
        keyword?: string;
        score?: number;
        wordCount?: number;
        status?: string;
      }> = [];
      let articleCount = 0;

      try {
        const allArticles = await loadStudioArticleLibrary(
          activeSite,
          studio.sites,
        );
        const scoped = filterArticlesForSite(
          allArticles,
          activeSite,
          studio.sites,
        );
        articleCount = scoped.length;
        siteArticles = scoped.slice(0, 10).map((a) => ({
          id: a.projectId,
          title: a.title || a.metaTitle || "Untitled Article",
          keyword: a.primaryKeyword || undefined,
          score: a.overallScore,
          wordCount: a.wordCount,
          status: a.status,
        }));
      } catch {}

      const openAuditIssues = (activeSite?.auditSnapshot?.checks || [])
        .filter((c) => c.status !== "pass")
        .slice(0, 5)
        .map((c) => `${c.label}: ${c.value || c.recommendation}`.slice(0, 180));

      const res = await authorizedWebsiteFetch("/api/studio/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          ...(threadSummary ? { threadSummary } : {}),
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
          siteContext: activeSite
            ? {
                name: activeSite.name,
                url: activeSite.url,
                niche: activeSite.coreOfferSummary || activeSite.niche,
                audience: activeSite.audience,
                sitemapCount: activeSite.sitemapUrls.length,
                seoScore: activeSite.auditSnapshot?.overallScore,
                topKeywords,
                openAuditIssues,
              }
            : undefined,
          workspaceSnapshot: {
            articleCount,
            articles: siteArticles,
            keywordCount: siteKeywords.length,
            plannerCount: sitePlanner.length,
            plannerItems: sitePlanner.slice(0, 6).map((p) => ({
              title: p.title,
              keyword: p.targetKeyword,
              status: p.status,
            })),
            pageOptimizationCount: siteOptimizations.length,
          },
          ...(itemToSend ? { selectedItemContext: itemToSend } : {}),
        }),
      });

      const payload = (await res.json()) as CopilotApiResponse;
      const replyMsg: EnrichedCopilotMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content:
          payload.reply ||
          payload.error ||
          "Unable to generate a response right now.",
        createdAtIso: new Date().toISOString(),
        improvedCopy: payload.improvedCopy,
        selectableItems: payload.selectableItems,
        dashboardActions: payload.dashboardActions,
        recommendedToolSlugs: payload.recommendedTools?.map(
          (t) => `${t.slug}::${t.name}`,
        ),
        recommendedArticles: payload.recommendedArticles,
        recommendedVisuals: payload.recommendedVisuals,
        recommendedPrompts: payload.recommendedPrompts,
        liveWebSources: payload.liveWebSources,
        followUps: payload.followUps,
      };

      const nextSummary = payload.updatedThreadSummary || threadSummary;
      if (payload.updatedThreadSummary) {
        setThreadSummary(payload.updatedThreadSummary);
      }

      const updated = [...nextHistory, replyMsg];
      setMessages(updated);
      persistActiveThread(targetThreadId, updated, nextSummary, trimmed);
    } catch {
      const fallbackMsg: EnrichedCopilotMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content:
          "Connection interrupted. Please retry your question in a moment.",
        createdAtIso: new Date().toISOString(),
      };
      const updated = [...nextHistory, fallbackMsg];
      setMessages(updated);
      persistActiveThread(targetThreadId, updated, threadSummary, trimmed);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (drawer.type === "open-copilot" && pendingPrompt && !sending) {
      const promptToRun = pendingPrompt;
      setPendingPrompt(null);
      void sendQuestion(promptToRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawer.type, pendingPrompt, sending]);

  if (drawer.type !== "open-copilot") return null;

  const handleCopy = (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const starterQuestions = activeSite
    ? [
        `How many articles have I written for ${activeSite.name} and what should I optimize next?`,
        `How can I increase AI Search & Google AI Overview visibility for ${activeSite.name}?`,
        `Help me improve one of my email newsletters or LinkedIn posts.`,
      ]
    : [
        "How should I structure my first Pillar & Spoke topic cluster?",
        "Which DoItWithAI tools help audit an existing landing page?",
        "How can I increase my website's AI Search & GEO visibility?",
      ];

  return (
    <div className="fixed inset-0 z-[10040] flex justify-end bg-slate-950/55 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-100">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5271FF]/15 text-[#5271FF] dark:text-[#9aabff]">
              <Bot size={18} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate text-sm font-bold">DoIt AI</h2>
                <span className="rounded-full bg-[#5271FF]/12 px-1.5 py-0.5 text-[10px] font-semibold text-[#5271FF] dark:text-[#9aabff]">
                  Studio
                </span>
              </div>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {activeSite
                  ? `${activeSite.name} · Site-Aware SEO Agent`
                  : "Site-Aware SEO & Growth Agent"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setHistoryOpen((v) => !v)}
              title="Past chat sessions"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                historyOpen
                  ? "border-[#5271FF] bg-[#5271FF]/10 text-[#5271FF] dark:text-[#9aabff]"
                  : "border-slate-200 text-slate-600 hover:border-[#5271FF]/40 hover:text-[#5271FF] dark:border-slate-700 dark:text-slate-300 dark:hover:text-[#9aabff]"
              }`}
            >
              <History size={13} />
              <span>History</span>
              {threads.length > 0 && (
                <span className="rounded-full bg-slate-200 px-1.5 text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                  {threads.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleNewChat}
              title="Start a new chat"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-[#5271FF]/40 hover:text-[#5271FF] dark:border-slate-700 dark:text-slate-300 dark:hover:text-[#9aabff]"
            >
              <Plus size={13} />
              <span>New</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawer({ type: "close" })}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label="Close DoIt AI"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Multi-Thread History Panel */}
        {historyOpen && (
          <div className="border-b border-slate-200 bg-slate-50/95 px-5 py-3 dark:border-slate-800 dark:bg-[#0D1526]">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Saved Chats ({threads.length})
              </span>
              <button
                type="button"
                onClick={handleNewChat}
                className="text-[11px] font-semibold text-[#5271FF] hover:underline dark:text-[#9aabff]"
              >
                + Start New Chat
              </button>
            </div>
            {threads.length > 0 ? (
              <div className="max-h-52 space-y-1.5 overflow-y-auto">
                {threads.map((thr) => {
                  const isCurrent = thr.id === activeThreadId;
                  return (
                    <div
                      key={thr.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition ${
                        isCurrent
                          ? "border-[#5271FF] bg-[#5271FF]/10 text-slate-900 dark:text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/40 dark:border-slate-800 dark:bg-[#0B1222] dark:text-slate-300"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectThread(thr)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <MessageSquare
                          size={13}
                          className="shrink-0 text-[#5271FF]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{thr.title}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">
                            {thr.messages.length} msgs ·{" "}
                            {formatThreadTime(thr.updatedAtIso)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteThread(thr.id)}
                        title="Delete chat"
                        aria-label="Delete chat"
                        className="rounded p-1 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No saved chat sessions yet for this website.
              </p>
            )}
          </div>
        )}

        {/* SITE-AWARE DOIT AI CHAT */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto p-5">
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
                  <div className="mb-1.5 flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    <Sparkles size={14} className="text-[#5271FF]" />
                    <span>Your Site-Aware DoIt AI Agent</span>
                  </div>
                  Connected to your workspace Brand DNA, saved articles, keywords,
                  live web research, and DoItWithAI&apos;s SEO guides, prompts, and
                  visual library. Attach any article, social post, or email
                  newsletter below for a read-only critique and copy-paste rewrite.
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Quick Questions
                  </p>
                  {starterQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendQuestion(q)}
                      className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-800 dark:bg-[#0D1526] dark:text-slate-200"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[94%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#5271FF] font-medium text-white"
                      : "w-full border border-slate-200 bg-slate-50/90 text-slate-800 dark:border-slate-800 dark:bg-[#0D1526] dark:text-slate-200"
                  }`}
                >
                  {msg.role === "user" ? (
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  ) : (
                    <RichMarkdownBody
                      content={msg.content}
                      onInternalNavigate={navigateStudio}
                    />
                  )}
                </div>

                {/* On-Demand Selectable Workspace Items (Read-Only Load & Improve) */}
                {msg.selectableItems && msg.selectableItems.length > 0 && (
                  <div className="mt-2.5 w-full rounded-xl border border-[#5271FF]/25 bg-[#5271FF]/[0.05] p-3">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#5271FF] dark:text-[#9aabff]">
                      Pick an item to read &amp; improve (read-only)
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.selectableItems.map((item) => (
                        <button
                          key={`${item.kind}-${item.articleId}-${item.channel || ""}`}
                          type="button"
                          disabled={loadingItem || sending}
                          onClick={() =>
                            void handleAttachItem(
                              item.kind,
                              item.articleId,
                              item.title,
                              item.channel,
                              true,
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#5271FF]/35 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 transition hover:border-[#5271FF] hover:text-[#5271FF] disabled:opacity-50 dark:bg-[#0D1526] dark:text-slate-200 dark:hover:text-[#9aabff]"
                        >
                          {item.kind === "email" ? (
                            <Mail size={11} className="text-[#5271FF]" />
                          ) : item.kind === "social" ? (
                            <Share2 size={11} className="text-[#5271FF]" />
                          ) : (
                            <FileText size={11} className="text-[#5271FF]" />
                          )}
                          <span className="max-w-[260px] truncate">
                            {item.channel ? `${item.channel}: ` : ""}
                            {item.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Copyable Improved Copy Card */}
                {msg.improvedCopy && (
                  <div className="mt-2.5 w-full rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        {msg.improvedCopy.label}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(`copy-${msg.id}`, msg.improvedCopy!.text)
                        }
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-emerald-700"
                      >
                        {copiedId === `copy-${msg.id}` ? (
                          <>
                            <Check size={11} /> Copied
                          </>
                        ) : (
                          <>
                            <Copy size={11} /> Copy Improved Copy
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                      {msg.improvedCopy.text}
                    </p>
                  </div>
                )}

                {/* Dashboard Navigation Actions */}
                {msg.dashboardActions && msg.dashboardActions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.dashboardActions.map((act) => (
                      <button
                        key={`${act.href}-${act.label}`}
                        type="button"
                        onClick={() => navigateStudio(act.href)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-xs transition hover:bg-[#4361EE]"
                      >
                        <Compass size={11} />
                        <span>{act.label}</span>
                        <ArrowUpRight size={11} />
                      </button>
                    ))}
                  </div>
                )}

                {/* Recommended Studio Tools */}
                {msg.recommendedToolSlugs &&
                  msg.recommendedToolSlugs.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.recommendedToolSlugs.map((raw) => {
                        const [slug, name] = raw.split("::");
                        if (!slug) return null;
                        return (
                          <button
                            key={slug}
                            type="button"
                            onClick={() =>
                              dispatchStudioDrawer({
                                type: "open-tool",
                                slug,
                                title: name || slug,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[#5271FF]/30 bg-[#5271FF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#5271FF] transition hover:bg-[#5271FF] hover:text-white dark:text-[#9aabff]"
                          >
                            <Wrench size={11} />
                            <span>{name || slug}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                {/* Live Web Grounded Sources */}
                {msg.liveWebSources && msg.liveWebSources.length > 0 && (
                  <div className="mt-2.5 w-full rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-2.5">
                    <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      <Globe size={11} />
                      Live Web Grounded Sources
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.liveWebSources.map((src) => (
                        <a
                          key={src.url}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex max-w-full items-center gap-1 rounded-md border border-emerald-500/25 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 dark:bg-[#0D1526] dark:text-slate-300 dark:hover:text-emerald-300"
                        >
                          <span className="max-w-[220px] truncate">
                            {src.title}
                          </span>
                          <ArrowUpRight size={11} className="shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Deep-Dive Blog Guides */}
                {msg.recommendedArticles &&
                  msg.recommendedArticles.length > 0 && (
                    <div className="mt-2.5 w-full rounded-xl border border-slate-200/90 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <BookOpen size={11} className="text-[#5271FF]" />
                        Deep-Dive Guides
                      </p>
                      <div className="space-y-1.5">
                        {msg.recommendedArticles.map((art) => (
                          <a
                            key={art.slug}
                            href={art.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="group block rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 transition hover:border-[#5271FF]/50 dark:border-white/[0.06] dark:bg-[#0D1526]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-[11px] font-semibold text-slate-900 group-hover:text-[#5271FF] dark:text-slate-100 dark:group-hover:text-[#9aabff]">
                                {art.title}
                              </span>
                              <ArrowUpRight
                                size={12}
                                className="shrink-0 text-slate-400 group-hover:text-[#5271FF]"
                              />
                            </div>
                            {art.summary && (
                              <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                                {art.summary}
                              </p>
                            )}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Matched Visuals / Infographics Strip */}
                {msg.recommendedVisuals && msg.recommendedVisuals.length > 0 && (
                  <div className="mt-2.5 w-full rounded-xl border border-slate-200/90 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                    <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <ImageIcon size={11} className="text-[#5271FF]" />
                      Visual Frameworks &amp; Diagrams
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {msg.recommendedVisuals.map((vis) => (
                        <a
                          key={vis.id}
                          href={vis.articleUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="group overflow-hidden rounded-lg border border-slate-200 bg-slate-900 transition hover:border-[#5271FF] dark:border-white/10"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={vis.imageUrl}
                            alt={vis.title}
                            loading="lazy"
                            className="h-20 w-full object-cover transition group-hover:scale-105"
                          />
                          <p className="truncate bg-white px-2 py-1 text-[10px] font-medium text-slate-700 dark:bg-[#0D1526] dark:text-slate-300">
                            {vis.title}
                          </p>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Matched Prompts */}
                {msg.recommendedPrompts && msg.recommendedPrompts.length > 0 && (
                  <div className="mt-2.5 w-full rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Copyable Prompts
                    </p>
                    <div className="mt-2 space-y-1.5">
                      {msg.recommendedPrompts.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs dark:bg-[#0D1526]"
                        >
                          <span className="truncate font-medium">{p.title}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(`${msg.id}-${p.id}`, p.prompt)}
                            className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#5271FF] dark:text-[#9aabff]"
                          >
                            {copiedId === `${msg.id}-${p.id}` ? (
                              <>
                                <Check size={12} /> Copied
                              </>
                            ) : (
                              <>
                                <Copy size={12} /> Copy
                              </>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Follow-Up Chips */}
                {msg.followUps && msg.followUps.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {msg.followUps.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => void sendQuestion(f)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-left text-[11px] text-slate-600 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-800 dark:text-slate-400 dark:hover:text-[#9aabff]"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {(sending || loadingItem) && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <Loader2 size={13} className="animate-spin text-[#5271FF]" />
                <span>
                  {loadingItem
                    ? "Reading workspace item (read-only)..."
                    : "Analyzing workspace, guides & live web..."}
                </span>
              </div>
            )}
          </div>

          {/* Read-Only Item Picker Popover */}
          {pickerOpen && (
            <div className="border-t border-slate-200 bg-slate-50/95 px-4 py-3 dark:border-slate-800 dark:bg-[#0D1526]">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  Attach a saved Article, Social Post, or Email (read-only)
                </span>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X size={13} />
                </button>
              </div>
              {pickerArticles.length > 0 ? (
                <div className="max-h-44 space-y-1.5 overflow-y-auto">
                  {pickerArticles.map((art) => (
                    <div
                      key={art.projectId}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] dark:border-slate-800 dark:bg-[#0B1222]"
                    >
                      <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                        {art.title || art.metaTitle || "Untitled Article"}
                      </span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            void handleAttachItem(
                              "article",
                              art.projectId,
                              art.title,
                            )
                          }
                          className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:text-slate-300"
                        >
                          Article
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleAttachItem(
                              "social",
                              art.projectId,
                              art.title,
                              "LinkedIn",
                            )
                          }
                          className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:text-slate-300"
                        >
                          Social
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void handleAttachItem(
                              "email",
                              art.projectId,
                              art.title,
                            )
                          }
                          className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:text-slate-300"
                        >
                          Email
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-slate-500">
                  No saved articles found for this site yet.
                </p>
              )}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="border-t border-slate-200 p-4 dark:border-slate-800"
          >
            {attachedItem && (
              <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-[#5271FF]/35 bg-[#5271FF]/10 px-2.5 py-1.5 text-[11px] text-[#4361EE] dark:text-[#9aabff]">
                <span className="flex min-w-0 items-center gap-1.5 truncate font-semibold">
                  <Paperclip size={12} className="shrink-0" />
                  <span className="truncate">Inspecting: {attachedItem.title}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAttachedItem(null)}
                  className="shrink-0 hover:text-rose-500"
                  aria-label="Remove attached item"
                >
                  <X size={13} />
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void openItemPicker()}
                title="Attach an article, social post, or email to inspect (read-only)"
                className={`inline-flex items-center justify-center rounded-xl border px-2.5 transition ${
                  pickerOpen || attachedItem
                    ? "border-[#5271FF] bg-[#5271FF]/10 text-[#5271FF] dark:text-[#9aabff]"
                    : "border-slate-300 bg-white text-slate-500 hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
                }`}
              >
                <Paperclip size={15} />
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  attachedItem
                    ? `Ask DoIt AI how to improve this ${attachedItem.kind}...`
                    : activeSite
                      ? `Ask DoIt AI about ${activeSite.name}...`
                      : "Ask DoIt AI anything about SEO & your workspace..."
                }
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#4361EE] disabled:opacity-60"
              >
                <Send size={14} />
                <span>Ask</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
