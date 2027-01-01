"use client";

import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import {
  invalidateStudioQuotaCache,
  useStudioQuota,
} from "@/lib/billing/use-studio-quota";
import AiFeedbackBar from "@/features/studio/AiFeedbackBar";
import { accountLocalStorage } from "@/lib/auth/session-isolation";
import React, { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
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
  LayoutDashboard,
  Loader2,
  Mail,
  Maximize2,
  MessageSquare,
  Paperclip,
  Plus,
  Radar,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Wrench,
  X,
  ZoomIn,
} from "lucide-react";
import {
  appendCopilotMessages,
  createDefaultStudioState,
  dispatchStudioDrawer,
  loadStudioState,
  subscribeStudioDrawer,
  subscribeStudioState,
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
  StudioWorkspaceState,
} from "@/lib/studio/types";

interface Props {
  activeSite: ConnectedStudioSite | null;
}

interface DashboardActionItem {
  label: string;
  href: string;
  description?: string;
}

interface WorkspaceHighlights {
  siteName: string;
  articleCount: number;
  keywordCount: number;
  seoScore?: number;
  sitemapCount?: number;
}

interface RecommendedToolCard {
  slug: string;
  name: string;
  shortDescription?: string;
  category?: string;
  href?: string;
}

interface RecommendedArticleItem {
  slug: string;
  title: string;
  url: string;
  summary: string;
  image?: string;
  badge?: string;
  category?: string;
  ctaLabel?: string;
}

interface RecommendedVisualItem {
  id: string;
  title: string;
  imageUrl: string;
  caption?: string;
  category?: string;
  articleUrl: string;
}

interface RecommendedPromptItem {
  id: string;
  title: string;
  category?: string;
  task?: string;
  prompt: string;
  hubUrl?: string;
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
  workspaceHighlights?: WorkspaceHighlights;
  improvedCopy?: ImprovedCopyBlock;
  selectableItems?: SelectableItemChip[];
  dashboardActions?: DashboardActionItem[];
  recommendedToolCards?: RecommendedToolCard[];
  recommendedArticles?: RecommendedArticleItem[];
  recommendedVisuals?: RecommendedVisualItem[];
  recommendedPrompts?: RecommendedPromptItem[];
  liveWebSources?: LiveWebSourceItem[];
  evalLogId?: string;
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
  evalLogId?: string;
  error?: string;
  reply?: string;
  updatedThreadSummary?: string;
  workspaceHighlights?: WorkspaceHighlights;
  improvedCopy?: ImprovedCopyBlock;
  selectableItems?: SelectableItemChip[];
  dashboardActions?: DashboardActionItem[];
  recommendedTools?: RecommendedToolCard[];
  recommendedArticles?: RecommendedArticleItem[];
  recommendedPrompts?: RecommendedPromptItem[];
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
      project.metaPack?.metaTitle
        ? `Meta Title: ${project.metaPack.metaTitle}`
        : "",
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

/**
 * Animated Multi-Stage Thinking / Researching / Exploring Indicator
 */
function DoItAiThinkingCard({
  siteName,
  loadingItem,
  canUseLiveWeb = true,
}: {
  siteName?: string;
  loadingItem: boolean;
  canUseLiveWeb?: boolean;
}) {
  const [stepIdx, setStepIdx] = useState(0);

  const stages = loadingItem
    ? [
        "Reading selected workspace item (read-only)...",
        "Extracting structure, headings & metadata...",
      ]
    : [
        `Reading ${siteName || "workspace"} Brand DNA, articles & keywords`,
        "Exploring DoItWithAI guides, tools & visual frameworks",
        canUseLiveWeb
          ? "Researching live web & SERP signals"
          : "Cross-checking SEO, AEO & Brand DNA signals",
        "Synthesizing tailored strategy & action cards",
      ];

  useEffect(() => {
    setStepIdx(0);
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev < stages.length - 1 ? prev + 1 : prev));
    }, 1650);
    return () => window.clearInterval(timer);
  }, [loadingItem, stages.length]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full rounded-2xl border border-[#5271FF]/30 bg-gradient-to-br from-[#5271FF]/[0.07] via-white to-indigo-500/[0.04] p-4 shadow-xs dark:border-[#5271FF]/30 dark:from-[#5271FF]/[0.12] dark:via-[#0D1628] dark:to-[#0A1324]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#4361EE] dark:text-[#9aabff]">
          <style>{`
            @keyframes studioCopilotSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            @keyframes studioCopilotDot { 0%, 80%, 100% { opacity: 0.25; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
          `}</style>
          <Radar size={14} style={{ animation: "studioCopilotSpin 2.4s linear infinite" }} />
          <span>DoIt AI is working</span>
          <span className="inline-flex items-center gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" style={{ animation: "studioCopilotDot 1.1s ease-in-out 0ms infinite" }} />
            <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" style={{ animation: "studioCopilotDot 1.1s ease-in-out 180ms infinite" }} />
            <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" style={{ animation: "studioCopilotDot 1.1s ease-in-out 360ms infinite" }} />
          </span>
        </div>
        <span className="rounded-full bg-[#5271FF]/15 px-2 py-0.5 text-xs font-bold tabular-nums text-[#5271FF] dark:text-[#9aabff]">
          Step {stepIdx + 1}/{stages.length}
        </span>
      </div>

      <ul className="mt-3 space-y-1.5">
        {stages.map((label, idx) => {
          const done = idx < stepIdx;
          const active = idx === stepIdx;
          return (
            <li
              key={label}
              className={`flex items-center gap-2 text-xs transition-opacity ${
                done
                  ? "text-emerald-600 dark:text-emerald-400"
                  : active
                    ? "font-semibold text-slate-900 dark:text-white"
                    : "text-slate-400 opacity-55 dark:text-slate-500"
              }`}
            >
              {done ? (
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                  <Check size={11} strokeWidth={2.6} />
                </span>
              ) : active ? (
                <Loader2
                  size={14}
                  className="shrink-0 text-[#5271FF]"
                  style={{ animation: "studioCopilotSpin 0.85s linear infinite" }}
                />
              ) : (
                <span className="inline-block h-1.5 w-1.5 shrink-0 translate-x-1 rounded-full bg-slate-400/50" />
              )}
              <span>{label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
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
            className="inline-flex items-center gap-0.5 font-semibold text-[#5271FF] underline decoration-[#5271FF]/45 underline-offset-2 hover:text-[#3b5bdb] dark:text-[#9aabff]"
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
            target="_blank"
            rel="noreferrer noopener"
            className="font-semibold text-emerald-600 underline decoration-emerald-500/45 underline-offset-2 hover:text-emerald-500 dark:text-emerald-400"
          >
            {label} →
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
          className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[12px] text-slate-800 dark:bg-white/10 dark:text-indigo-200"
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
        className={`my-2.5 space-y-2 pl-5 text-[13.5px] leading-[1.65] ${
          listItems.ordered ? "list-decimal" : "list-disc"
        } marker:text-[#5271FF] dark:marker:text-[#8ba0ff]`}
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
          className="mt-4 mb-2 text-[15px] font-bold tracking-tight text-slate-900 first:mt-0 dark:text-white"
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
        className="my-2 text-[13.5px] leading-[1.68] first:mt-0 last:mb-0"
      >
        {renderInlineMarkdown(line, onInternalNavigate)}
      </p>,
    );
  }

  flushList();
  return <div className="space-y-1">{blocks}</div>;
}

/**
 * Shared DoIt AI Agent Workspace — powers both the quick slide-over drawer
 * (`mode="drawer"`) and the dedicated full-page `/studio/do-it-ai` route (`mode="page"`).
 */
export function DoItAiWorkspace({
  activeSite,
  mode,
  initialThreadId,
  initialPrompt,
  autoSendInitial,
  onCloseDrawer,
}: {
  activeSite: ConnectedStudioSite | null;
  mode: "drawer" | "page";
  initialThreadId?: string | null;
  initialPrompt?: string | null;
  autoSendInitial?: boolean;
  onCloseDrawer?: () => void;
}) {
  const router = useRouter();
  const liveQuota = useStudioQuota();
  const canUseLiveWeb = liveQuota.policy.features.liveWebSerpResearch;
  const [lightboxVisual, setLightboxVisual] =
    useState<RecommendedVisualItem | null>(null);
  const [threads, setThreads] = useState<DoItAiThreadRecord[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [messages, setMessages] = useState<EnrichedCopilotMessage[]>([]);
  const [threadSummary, setThreadSummary] = useState<string | undefined>(
    undefined,
  );
  const [aiLoggingEnabled, setAiLoggingEnabled] = useState<boolean>(true);
  const [savingPrivacy, setSavingPrivacy] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    authorizedWebsiteFetch("/api/studio/privacy-settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { aiQualityLoggingEnabled?: boolean } | null) => {
        if (active && data && typeof data.aiQualityLoggingEnabled === "boolean") {
          setAiLoggingEnabled(data.aiQualityLoggingEnabled);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  async function toggleAiQualityLogging() {
    if (savingPrivacy) return;
    const next = !aiLoggingEnabled;
    setSavingPrivacy(true);
    setAiLoggingEnabled(next);
    try {
      const res = await authorizedWebsiteFetch("/api/studio/privacy-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aiQualityLoggingEnabled: next }),
      });
      if (!res.ok) setAiLoggingEnabled(!next);
    } catch {
      setAiLoggingEnabled(!next);
    } finally {
      setSavingPrivacy(false);
    }
  }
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
    const matched = initialThreadId
      ? loadedThreads.find((t) => t.id === initialThreadId)
      : loadedThreads[0];
    if (matched) {
      setActiveThreadId(matched.id);
      setMessages(matched.messages);
      setThreadSummary(matched.summary);
    } else {
      setActiveThreadId(null);
      setMessages([]);
      setThreadSummary(undefined);
    }
    setAttachedItem(null);
    setHistoryOpen(false);
  }, [siteKey, initialThreadId]);

  useEffect(() => {
    if (initialPrompt) {
      if (autoSendInitial) {
        setPendingPrompt(initialPrompt);
      } else {
        setInput(initialPrompt);
      }
    }
  }, [initialPrompt, autoSendInitial]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, loadingItem]);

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
    onCloseDrawer?.();
    router.push(href);
  };

  const handleOpenFullPage = () => {
    onCloseDrawer?.();
    const target = activeThreadId
      ? `/studio/do-it-ai?thread=${encodeURIComponent(activeThreadId)}`
      : "/studio/do-it-ai";
    router.push(target);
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
            content: (m.content || "").slice(0, 3800),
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
          ...(itemToSend ? { selectedItemContext: { ...itemToSend, content: (itemToSend.content || "").slice(0, 3800) } } : {}),
        }),
      });

      const rawText = await res.text();
      let payload: CopilotApiResponse = {};
      try {
        payload = (rawText ? JSON.parse(rawText) : {}) as CopilotApiResponse;
      } catch {
        payload = {};
      }
      if (!res.ok) {
        const fallbackErr =
          res.status === 502 || res.status === 504 || res.status === 524
            ? "DoIt AI took too long to respond. Your message credit was not charged — please retry."
            : "DoIt AI is temporarily unavailable. Your message credit was not charged — please retry.";
        const errReply: EnrichedCopilotMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: payload.error || payload.reply || fallbackErr,
          createdAtIso: new Date().toISOString(),
        };
        const updated = [...nextHistory, errReply];
        setMessages(updated);
        persistActiveThread(targetThreadId, updated, threadSummary, trimmed);
        return;
      }
      if (payload.reply) {
        invalidateStudioQuotaCache();
      }
      const replyMsg: EnrichedCopilotMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content:
          payload.reply ||
          payload.error ||
          "Unable to generate a response right now.",
        createdAtIso: new Date().toISOString(),
        workspaceHighlights: payload.workspaceHighlights,
        improvedCopy: payload.improvedCopy,
        selectableItems: payload.selectableItems,
        dashboardActions: payload.dashboardActions,
        recommendedToolCards: payload.recommendedTools,
        recommendedToolSlugs: payload.recommendedTools?.map(
          (t) => `${t.slug}::${t.name}`,
        ),
        recommendedArticles: payload.recommendedArticles,
        recommendedVisuals: payload.recommendedVisuals,
        recommendedPrompts: payload.recommendedPrompts,
        liveWebSources: payload.liveWebSources,
        followUps: payload.followUps,
        evalLogId: payload.evalLogId,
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
    if (pendingPrompt && !sending) {
      const promptToRun = pendingPrompt;
      setPendingPrompt(null);
      void sendQuestion(promptToRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt, sending]);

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

  const isFullPage = mode === "page";

  return (
    <div
      className={
        isFullPage
          ? "flex h-[calc(100vh-8.5rem)] min-h-[620px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm dark:border-white/[0.08] dark:bg-[#080F1E] dark:text-slate-100"
          : "flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-[#080F1E] dark:text-slate-100"
      }
    >
      {/* Left Persistent History Rail (Full-Page Mode Only) */}
      {isFullPage && (
        <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-200 bg-slate-50/70 md:flex dark:border-white/[0.08] dark:bg-[#0A1120]">
          <div className="border-b border-slate-200 p-4 dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5271FF]/15 text-[#5271FF] dark:text-[#9aabff]">
                <Bot size={18} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-bold">DoIt AI</span>
                  <span className="rounded-full bg-[#5271FF]/15 px-2 py-0.5 text-xs font-bold text-[#5271FF] dark:text-[#9aabff]">
                    Studio
                  </span>
                </div>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {activeSite ? activeSite.name : "Site-Aware SEO Agent"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#5271FF] px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#4361EE]"
            >
              <Plus size={14} />
              <span>New Chat</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Saved Chats ({threads.length})
            </p>
            {threads.length > 0 ? (
              <div className="space-y-1.5">
                {threads.map((thr) => {
                  const isCurrent = thr.id === activeThreadId;
                  return (
                    <div
                      key={thr.id}
                      className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs transition ${
                        isCurrent
                          ? "border-[#5271FF] bg-[#5271FF]/10 text-slate-900 dark:text-white"
                          : "border-transparent bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.04]"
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
                          <p className="text-xs text-slate-500 dark:text-slate-400">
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
                        className="rounded p-1 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="px-2 text-xs text-slate-500 dark:text-slate-400">
                Your saved strategy chats for this site will appear here.
              </p>
            )}
          </div>
        </aside>
      )}

      {/* Main Chat Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800/90">
          <div className="flex min-w-0 items-center gap-2.5">
            {!isFullPage && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5271FF]/15 text-[#5271FF] dark:text-[#9aabff]">
                <Bot size={18} />
              </span>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate text-sm font-bold">
                  {isFullPage
                    ? activeSite
                      ? `DoIt AI · ${activeSite.name}`
                      : "DoIt AI Workspace"
                    : "DoIt AI"}
                </h2>
                <span className="rounded-full bg-[#5271FF]/15 px-2 py-0.5 text-xs font-bold text-[#5271FF] dark:text-[#9aabff]">
                  Studio
                </span>
              </div>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {activeSite
                  ? `${activeSite.url || "Custom Workspace"} · ${canUseLiveWeb ? "Brand DNA, Saved Articles & Live Web" : "Brand DNA & Saved Articles"}`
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
                isFullPage ? "md:hidden" : ""
              } ${
                historyOpen
                  ? "border-[#5271FF] bg-[#5271FF]/10 text-[#5271FF] dark:text-[#9aabff]"
                  : "border-slate-200 text-slate-600 hover:border-[#5271FF]/40 hover:text-[#5271FF] dark:border-slate-700 dark:text-slate-300 dark:hover:text-[#9aabff]"
              }`}
            >
              <History size={13} />
              <span className="hidden sm:inline">History</span>
              {threads.length > 0 && (
                <span className="rounded-full bg-slate-200 px-1.5 text-xs font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                  {threads.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleNewChat}
              title="Start a new chat"
              className={`inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-[#5271FF]/40 hover:text-[#5271FF] dark:border-slate-700 dark:text-slate-300 dark:hover:text-[#9aabff] ${
                isFullPage ? "md:hidden" : ""
              }`}
            >
              <Plus size={13} />
              <span className="hidden sm:inline">New</span>
            </button>

            {!isFullPage && (
              <button
                type="button"
                onClick={handleOpenFullPage}
                title="Open DoIt AI in full-page workspace (/studio/do-it-ai)"
                className="inline-flex items-center gap-1 rounded-lg border border-[#5271FF]/35 bg-[#5271FF]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#5271FF] transition hover:bg-[#5271FF] hover:text-white dark:text-[#9aabff]"
              >
                <Maximize2 size={12} />
                <span>Full Page</span>
              </button>
            )}

            {!isFullPage && onCloseDrawer && (
              <button
                type="button"
                onClick={onCloseDrawer}
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                aria-label="Close DoIt AI"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Collapsible History Drawer (Drawer & Mobile Full-Page) */}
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
                          <p className="text-xs text-slate-500 dark:text-slate-400">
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

        {/* Messages Stream */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-5 py-6 sm:px-6"
        >
          <div className="mx-auto max-w-4xl space-y-6">
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-[13px] leading-relaxed text-slate-700 dark:border-white/[0.08] dark:bg-[#0D1628] dark:text-slate-300">
                  <div className="mb-2 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <Sparkles size={15} className="text-[#5271FF]" />
                    <span>Your Site-Aware DoIt AI Agent</span>
                  </div>
                  Connected to your workspace Brand DNA, saved articles,
                  {canUseLiveWeb
                    ? "keywords, live web research, and DoItWithAI\u2019s SEO guides, "
                    : "keywords, Brand DNA intelligence, and DoItWithAI\u2019s SEO guides, "}
                  tools, prompts, and visual frameworks. Attach any article,
                  social post, or email newsletter below for a read-only
                  critique and copy-paste rewrite.
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Quick Questions
                  </p>
                  <div className="grid gap-2">
                    {starterQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendQuestion(q)}
                        className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-[13px] font-medium text-slate-700 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-white/[0.08] dark:bg-[#0D1628] dark:text-slate-200"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((msg) => {
              const toolCards: RecommendedToolCard[] =
                msg.recommendedToolCards?.length
                  ? msg.recommendedToolCards
                  : (msg.recommendedToolSlugs || [])
                      .map((raw) => {
                        const [slug, name] = raw.split("::");
                        return slug ? { slug, name: name || slug } : null;
                      })
                      .filter((t): t is RecommendedToolCard => Boolean(t));

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  {msg.role === "user" ? (
                    <div className="max-w-[85%] rounded-2xl bg-[#5271FF] px-4 py-3 text-[13.5px] font-medium leading-relaxed text-white shadow-sm">
                      <span className="whitespace-pre-wrap">{msg.content}</span>
                    </div>
                  ) : (
                    <div className="w-full space-y-4">
                      {/* 1. Editorial Markdown Response */}
                      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 px-5 py-4 text-slate-800 dark:border-white/[0.08] dark:bg-[#0D1628] dark:text-slate-200">
                        <RichMarkdownBody
                          content={msg.content}
                          onInternalNavigate={navigateStudio}
                        />
                      </div>

                      {/* 2. Copyable Improved Copy Card */}
                      {msg.improvedCopy && (
                        <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/[0.06] p-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                              {msg.improvedCopy.label}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  `copy-${msg.id}`,
                                  msg.improvedCopy!.text,
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-700"
                            >
                              {copiedId === `copy-${msg.id}` ? (
                                <>
                                  <Check size={12} /> Copied
                                </>
                              ) : (
                                <>
                                  <Copy size={12} /> Copy Improved Copy
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-emerald-500/20 bg-white p-3.5 font-sans text-[13px] leading-relaxed text-slate-800 dark:bg-[#080F1E] dark:text-slate-200">
                            {msg.improvedCopy.text}
                          </pre>
                        </div>
                      )}

                      {/* 3. On-Demand Read-Only Item Picker */}
                      {msg.selectableItems &&
                        msg.selectableItems.length > 0 && (
                          <div className="rounded-2xl border border-[#5271FF]/30 bg-[#5271FF]/[0.06] p-4">
                            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#5271FF] dark:text-[#9aabff]">
                              Pick an item to read &amp; improve (read-only)
                            </p>
                            <div className="grid gap-2 sm:grid-cols-2">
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
                                  className="flex items-center gap-2 rounded-xl border border-[#5271FF]/30 bg-white px-3 py-2.5 text-left text-xs font-semibold text-slate-800 transition hover:border-[#5271FF] hover:text-[#5271FF] disabled:opacity-50 dark:bg-[#0B1324] dark:text-slate-200 dark:hover:text-[#9aabff]"
                                >
                                  {item.kind === "email" ? (
                                    <Mail
                                      size={14}
                                      className="shrink-0 text-[#5271FF]"
                                    />
                                  ) : item.kind === "social" ? (
                                    <Share2
                                      size={14}
                                      className="shrink-0 text-[#5271FF]"
                                    />
                                  ) : (
                                    <FileText
                                      size={14}
                                      className="shrink-0 text-[#5271FF]"
                                    />
                                  )}
                                  <span className="truncate">
                                    {item.channel ? `${item.channel}: ` : ""}
                                    {item.title}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* 4. Studio Workspace Intelligence & Navigation Card */}
                      {((msg.dashboardActions &&
                        msg.dashboardActions.length > 0) ||
                        msg.workspaceHighlights) && (
                        <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/[0.04] p-4 dark:bg-[#0B1426]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5271FF] dark:text-[#9aabff]">
                              <LayoutDashboard size={13} />
                              Studio Workspace &amp; Quick Navigation
                            </span>
                            {msg.workspaceHighlights && (
                              <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                                <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
                                  {msg.workspaceHighlights.articleCount}{" "}
                                  Articles
                                </span>
                                <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200">
                                  {msg.workspaceHighlights.keywordCount}{" "}
                                  Keywords
                                </span>
                                {typeof msg.workspaceHighlights.seoScore ===
                                  "number" && (
                                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
                                    SEO Score {msg.workspaceHighlights.seoScore}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          {msg.dashboardActions &&
                            msg.dashboardActions.length > 0 && (
                              <div
                                className={`mt-3 grid gap-2 ${
                                  isFullPage
                                    ? "sm:grid-cols-3"
                                    : "sm:grid-cols-2"
                                }`}
                              >
                                {msg.dashboardActions.map((act) => (
                                  <button
                                    key={`${act.href}-${act.label}`}
                                    type="button"
                                    onClick={() => navigateStudio(act.href)}
                                    className="group flex flex-col justify-between rounded-xl border border-[#5271FF]/30 bg-white p-3 text-left transition hover:border-[#5271FF] hover:shadow-sm dark:bg-[#0D1830]"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 group-hover:text-[#5271FF] dark:text-white dark:group-hover:text-[#9aabff]">
                                        <Compass
                                          size={13}
                                          className="shrink-0 text-[#5271FF]"
                                        />
                                        <span className="truncate">
                                          {act.label}
                                        </span>
                                      </span>
                                      <ArrowUpRight
                                        size={13}
                                        className="shrink-0 text-[#5271FF]"
                                      />
                                    </div>
                                    {act.description && (
                                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                                        {act.description}
                                      </p>
                                    )}
                                  </button>
                                ))}
                              </div>
                            )}
                        </div>
                      )}

                      {/* 5. Recommended Studio Tools */}
                      {toolCards.length > 0 && (
                        <div className="space-y-2.5">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            <Wrench size={12} className="text-[#5271FF]" />
                            Recommended Studio Tools
                          </p>
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            {toolCards.map((tool) => (
                              <div
                                key={tool.slug}
                                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-[#5271FF]/50 dark:border-white/[0.08] dark:bg-[#0D1628]"
                              >
                                <div>
                                  {tool.category && (
                                    <span className="inline-block rounded-md bg-[#5271FF]/12 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-[#5271FF] dark:text-[#9aabff]">
                                      {tool.category}
                                    </span>
                                  )}
                                  <h4 className="mt-1.5 text-xs font-bold text-slate-900 dark:text-white">
                                    {tool.name}
                                  </h4>
                                  {tool.shortDescription && (
                                    <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                                      {tool.shortDescription}
                                    </p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    dispatchStudioDrawer({
                                      type: "open-tool",
                                      slug: tool.slug,
                                      title: tool.name,
                                    })
                                  }
                                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#5271FF] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#4361EE]"
                                >
                                  <span>Run Tool</span>
                                  <ArrowRight size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 6. Featured DoItWithAI.tools Blog Guides */}
                      {msg.recommendedArticles &&
                        msg.recommendedArticles.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                <BookOpen
                                  size={12}
                                  className="text-emerald-500"
                                />
                                Featured DoItWithAI.tools Guides
                              </p>
                              <a
                                href="/guides"
                                target="_blank"
                                rel="noreferrer noopener"
                                className="text-[11px] font-semibold text-[#5271FF] hover:underline dark:text-[#9aabff]"
                              >
                                Browse All Guides →
                              </a>
                            </div>
                            <div className="space-y-2.5">
                              {msg.recommendedArticles.map((art) => (
                                <div
                                  key={art.slug}
                                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-[#5271FF]/50 sm:flex-row dark:border-white/[0.08] dark:bg-[#0D1628]"
                                >
                                  {art.image ? (
                                    <div className="h-32 w-full shrink-0 overflow-hidden bg-slate-900 sm:h-auto sm:w-44">
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={art.image}
                                        alt={art.title}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                      />
                                    </div>
                                  ) : null}
                                  <div className="flex flex-1 flex-col justify-between p-3.5">
                                    <div>
                                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                        {art.badge || "Do It With AI Tools"}
                                      </span>
                                      <h4 className="mt-1 text-[13px] font-bold leading-snug text-slate-900 dark:text-white">
                                        {art.title}
                                      </h4>
                                      {art.summary && (
                                        <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                                          {art.summary}
                                        </p>
                                      )}
                                    </div>
                                    <div className="mt-2.5">
                                      <a
                                        href={art.url}
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF]/12 px-3 py-1.5 text-[11px] font-bold text-[#5271FF] transition hover:bg-[#5271FF] hover:text-white dark:text-[#9aabff]"
                                      >
                                        <span>
                                          {art.ctaLabel ||
                                            "Read the step-by-step guide"}
                                        </span>
                                        <ArrowRight size={12} />
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* 7. Visual Infographics & Diagrams Gallery */}
                      {msg.recommendedVisuals &&
                        msg.recommendedVisuals.length > 0 && (
                          <div className="space-y-2.5">
                            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              <ImageIcon size={12} className="text-sky-500" />
                              Visual Infographics &amp; Diagrams (
                              {msg.recommendedVisuals.length})
                            </p>
                            <div className="grid gap-3 sm:grid-cols-2">
                              {msg.recommendedVisuals.map((vis) => (
                                <div
                                  key={vis.id}
                                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-[#5271FF]/50 dark:border-white/[0.08] dark:bg-[#0D1628]"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setLightboxVisual(vis)}
                                    className="relative block h-36 w-full overflow-hidden bg-slate-950 text-left"
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={vis.imageUrl}
                                      alt={vis.title}
                                      loading="lazy"
                                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                    />
                                    <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-slate-950/75 px-2 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                                      <ZoomIn size={11} />
                                      Enlarge
                                    </span>
                                  </button>
                                  <div className="p-3">
                                    <p className="line-clamp-1 text-xs font-bold text-slate-900 dark:text-white">
                                      {vis.title}
                                    </p>
                                    {vis.caption && (
                                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                                        {vis.caption}
                                      </p>
                                    )}
                                    <div className="mt-2 flex items-center justify-between border-t border-slate-200/70 pt-2 dark:border-white/[0.06]">
                                      <button
                                        type="button"
                                        onClick={() => setLightboxVisual(vis)}
                                        className="text-[11px] font-semibold text-slate-600 hover:text-[#5271FF] dark:text-slate-300"
                                      >
                                        Enlarge
                                      </button>
                                      <a
                                        href={vis.articleUrl}
                                        target="_blank"
                                        rel="noreferrer noopener"
                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5271FF] hover:underline dark:text-[#9aabff]"
                                      >
                                        <span>Source Guide</span>
                                        <ArrowUpRight size={11} />
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* 8. Full Copy-Paste Prompt Cards */}
                      {msg.recommendedPrompts &&
                        msg.recommendedPrompts.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                <Sparkles
                                  size={12}
                                  className="text-amber-500"
                                />
                                Copy-Paste Prompts From Our Library
                              </p>
                              <a
                                href="/prompts"
                                target="_blank"
                                rel="noreferrer noopener"
                                className="text-[11px] font-semibold text-[#5271FF] hover:underline dark:text-[#9aabff]"
                              >
                                Explore All Prompts →
                              </a>
                            </div>
                            <div className="space-y-2.5">
                              {msg.recommendedPrompts.map((p, idx) => (
                                <div
                                  key={p.id}
                                  className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-white/[0.08] dark:bg-[#0D1628]"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-2">
                                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-500/15 text-xs font-bold text-amber-600 dark:text-amber-400">
                                          {idx + 1}
                                        </span>
                                        <h4 className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                          {p.title}
                                        </h4>
                                      </div>
                                      {p.category && (
                                        <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                                          {p.category}
                                        </span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopy(
                                          `${msg.id}-${p.id}`,
                                          p.prompt,
                                        )
                                      }
                                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#5271FF] px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#4361EE]"
                                    >
                                      {copiedId === `${msg.id}-${p.id}` ? (
                                        <>
                                          <Check size={12} /> Copied
                                        </>
                                      ) : (
                                        <>
                                          <Copy size={12} /> Copy Prompt
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <pre className="mt-2.5 max-h-36 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200/80 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-700 dark:border-white/[0.06] dark:bg-[#070C18] dark:text-slate-300">
                                    {p.prompt}
                                  </pre>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* 9. Live Web Grounded Sources */}
                      {msg.liveWebSources && msg.liveWebSources.length > 0 && (
                        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-3">
                          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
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
                                className="inline-flex max-w-full items-center gap-1 rounded-md border border-emerald-500/25 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 dark:bg-[#0D1526] dark:text-slate-300 dark:hover:text-emerald-300"
                              >
                                <span className="max-w-[240px] truncate">
                                  {src.title}
                                </span>
                                <ArrowUpRight size={11} className="shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      <AiFeedbackBar evalLogId={msg.evalLogId} compact />

                      {/* 10. Follow-Up Chips */}
                      {msg.followUps && msg.followUps.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {msg.followUps.map((f) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => void sendQuestion(f)}
                              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-left text-[11.5px] font-medium text-slate-600 transition hover:border-[#5271FF] hover:text-[#5271FF] dark:border-white/[0.08] dark:bg-[#0D1628] dark:text-slate-300 dark:hover:text-[#9aabff]"
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {(sending || loadingItem) && (
              <DoItAiThinkingCard
                siteName={activeSite?.name}
                loadingItem={loadingItem}
                canUseLiveWeb={canUseLiveWeb}
              />
            )}
          </div>
        </div>

        {/* Read-Only Item Picker Popover */}
        {pickerOpen && (
          <div className="border-t border-slate-200 bg-slate-50/95 px-5 py-3 dark:border-slate-800 dark:bg-[#0D1526]">
            <div className="mx-auto max-w-4xl">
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
                          className="rounded border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600 hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:text-slate-300"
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
                          className="rounded border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600 hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:text-slate-300"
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
                          className="rounded border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600 hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:text-slate-300"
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
          </div>
        )}

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(input);
          }}
          className="border-t border-slate-200 px-5 py-3.5 dark:border-slate-800/90"
        >
          <div className="mb-2 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
            <span>PII-scrubbed quality logs help improve AI accuracy (30-day retention).</span>
            <button
              type="button"
              disabled={savingPrivacy}
              onClick={() => void toggleAiQualityLogging()}
              className={`ml-2 shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold transition ${
                aiLoggingEnabled
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                  : "border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
              }`}
              title="Toggle AI quality evaluation logging for your account"
            >
              {aiLoggingEnabled ? "Quality logs: On" : "Quality logs: Off"}
            </button>
          </div>
          <div className="mx-auto max-w-4xl">
            {attachedItem && (
              <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-[#5271FF]/35 bg-[#5271FF]/10 px-2.5 py-1.5 text-[11px] text-[#4361EE] dark:text-[#9aabff]">
                <span className="flex min-w-0 items-center gap-1.5 truncate font-semibold">
                  <Paperclip size={12} className="shrink-0" />
                  <span className="truncate">
                    Inspecting: {attachedItem.title}
                  </span>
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
                className={`inline-flex items-center justify-center rounded-xl border px-3 transition ${
                  pickerOpen || attachedItem
                    ? "border-[#5271FF] bg-[#5271FF]/10 text-[#5271FF] dark:text-[#9aabff]"
                    : "border-slate-300 bg-white text-slate-500 hover:border-[#5271FF] hover:text-[#5271FF] dark:border-slate-700 dark:bg-[#0D1628] dark:text-slate-400"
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
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[13px] text-slate-900 focus:border-[#5271FF] focus:outline-none dark:border-slate-700 dark:bg-[#0D1628] dark:text-white"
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
          </div>
        </form>
      </div>

      {/* Visual Diagram Enlarge Lightbox */}
      {lightboxVisual && (
        <div
          className="fixed inset-0 z-[10060] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm animate-studioBackdropIn motion-reduce:animate-none"
          onClick={() => setLightboxVisual(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#0B1222] shadow-2xl animate-studioModalIn motion-reduce:animate-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">
                  {lightboxVisual.title}
                </p>
                {lightboxVisual.caption && (
                  <p className="truncate text-xs text-slate-400">
                    {lightboxVisual.caption}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxVisual.articleUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#5271FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4361EE]"
                >
                  <span>Source Guide</span>
                  <ArrowUpRight size={13} />
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxVisual(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Close lightbox"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex max-h-[76vh] items-center justify-center overflow-auto bg-slate-950 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxVisual.imageUrl}
                alt={lightboxVisual.title}
                className="max-h-[70vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Full-Page Studio DoIt AI Route Client (`/studio/do-it-ai`)
 */
export function StudioDoItAiPageClient() {
  const searchParams = useSearchParams();
  const [studio, setStudio] = useState<StudioWorkspaceState>(
    createDefaultStudioState,
  );

  useEffect(() => {
    setStudio(loadStudioState());
    return subscribeStudioState(() => setStudio(loadStudioState()));
  }, []);

  const activeSite =
    studio.sites.find((s) => s.id === studio.activeSiteId) ||
    studio.sites[0] ||
    null;

  const initialThreadId = searchParams?.get("thread") || null;
  const initialPrompt = searchParams?.get("prompt") || null;

  return (
    <DoItAiWorkspace
      activeSite={activeSite}
      mode="page"
      initialThreadId={initialThreadId}
      initialPrompt={initialPrompt}
      autoSendInitial={Boolean(initialPrompt)}
    />
  );
}

/**
 * Slide-Over Quick Drawer (triggered from top-bar DoIt AI or prompt launchers)
 */
export default function StudioGlobalDrawer({ activeSite }: Props) {
  const [drawer, setDrawer] = useState<StudioDrawerAction>({ type: "close" });

  useEffect(() => {
    return subscribeStudioDrawer((action) => {
      if (action.type === "open-copilot") {
        setDrawer(action);
        return;
      }
      setDrawer({ type: "close" });
    });
  }, []);

  if (drawer.type !== "open-copilot") return null;

  return (
    <div
      className="fixed inset-0 z-[10040] flex justify-end bg-slate-950/60 backdrop-blur-xs animate-studioBackdropIn motion-reduce:animate-none"
      onClick={() => setDrawer({ type: "close" })}
    >
      <div
        className="flex h-full w-full justify-end animate-studioDrawerIn motion-reduce:animate-none"
        onClick={(e) => e.stopPropagation()}
      >
        <DoItAiWorkspace
          activeSite={activeSite}
          mode="drawer"
          initialPrompt={drawer.prompt || null}
          autoSendInitial={Boolean(drawer.autoSend)}
          onCloseDrawer={() => setDrawer({ type: "close" })}
        />
      </div>
    </div>
  );
}
