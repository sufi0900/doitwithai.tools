"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Database,
  FileText,
  Globe,
  Image as ImageIcon,
  Loader2,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  RefreshCw,
  ScrollText,
  Sparkles,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import type { ConnectedStudioSite } from "@/lib/studio/types";
import {
  buildDeterministicInterviewQuestions,
  type ArticleContextAttachment,
  type AuthorityInterviewQuestion,
} from "@/lib/studio/knowledge-vault.types";
import type { WriterHumanEdge } from "./types";
import {
  extractDocumentTextInBrowser,
  readImageFileAsDataUrl,
} from "@/lib/studio/client-doc-extractor";
import { onNetworkRestored } from "@/lib/studio/network-resilience";
import { writerAuthorizedFetch } from "./writer-auth-client";
import s from "./workspace.module.css";

interface MatchedVaultItem {
  assetId: string;
  title: string;
  assetKind: string;
  matchedChunks: number;
  previewSnippet: string;
  allowImagePlacement: boolean;
  publicImageUrl: string | null;
  relevanceScore: number;
}

type AttachmentTab = "document" | "url" | "video" | "image" | "instruction";

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (
    (w.SpeechRecognition as (new () => SpeechRecognitionLike) | undefined) ||
    (w.webkitSpeechRecognition as (new () => SpeechRecognitionLike) | undefined) ||
    null
  );
}

export function AuthorityInterviewPanel({
  keyword,
  topic,
  language,
  studioWorkspaceSite,
  humanEdge,
  maxAttachments = 5,
  maxFileMb = 10,
  onUpdateHumanEdge,
}: {
  keyword: string;
  topic: string;
  language: string;
  studioWorkspaceSite?: ConnectedStudioSite | null;
  humanEdge?: WriterHumanEdge;
  maxAttachments?: number;
  maxFileMb?: number;
  onUpdateHumanEdge: (updater: (prev: WriterHumanEdge) => WriterHumanEdge) => void;
}) {
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionsKeywordLoaded, setQuestionsKeywordLoaded] = useState("");
  const lastAutoQuestionKwRef = useRef("");
  const interviewReqSeqRef = useRef(0);

  // Native Web Speech API dictation state
  const [speechSupported, setSpeechSupported] = useState(false);
  const [listeningQuestionId, setListeningQuestionId] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Matched Brand Vault preview state
  const [vaultMatches, setVaultMatches] = useState<MatchedVaultItem[]>([]);
  const [loadingVault, setLoadingVault] = useState(false);
  const lastVaultQueryRef = useRef("");

  // Per-article attachments drawer state
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [attTab, setAttTab] = useState<AttachmentTab>("document");
  const [attTitle, setAttTitle] = useState("");
  const [attText, setAttText] = useState("");
  const [attUrl, setAttUrl] = useState("");
  const [attAllowCite, setAttAllowCite] = useState(false);
  const [attImageBase64, setAttImageBase64] = useState("");
  const [attImageMime, setAttImageMime] = useState("");
  const [attImageFileName, setAttImageFileName] = useState("");
  const [attImageCaption, setAttImageCaption] = useState("");
  const [attAllowPlace, setAttAllowPlace] = useState(true);
  const [attDocMeta, setAttDocMeta] = useState<{ name: string; chars: number } | null>(null);
  const [saveToVault, setSaveToVault] = useState(false);
  const [attBusy, setAttBusy] = useState(false);
  const [attBusyLabel, setAttBusyLabel] = useState("Processing...");
  const [attError, setAttError] = useState("");
  const [attNotice, setAttNotice] = useState("");
  const docFileInputRef = useRef<HTMLInputElement | null>(null);
  const imgFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionCtor()));
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        /* ignore */
      }
    };
  }, []);

  const edge = humanEdge || {};
  const questions = edge.interviewQuestions || [];
  const attachments = edge.articleAttachments || [];
  const excludedIds = new Set(edge.excludedVaultAssetIds || []);

  const hasTypedAnswers = questions.some((q) => (q.answer || "").trim().length > 0);
  const hasTypedAnswersRef = useRef(hasTypedAnswers);
  hasTypedAnswersRef.current = hasTypedAnswers;
  const existingQuestionCountRef = useRef(questions.length);
  existingQuestionCountRef.current = questions.length;

  const fetchInterviewQuestions = useCallback(
    async (explicitKeyword?: string, forceRefresh = false) => {
      const cleanKw = (explicitKeyword ?? keyword).trim();
      if (cleanKw.length < 3) return;
      if (!forceRefresh && lastAutoQuestionKwRef.current === cleanKw.toLowerCase() && existingQuestionCountRef.current >= 3) {
        return;
      }

      const seq = ++interviewReqSeqRef.current;
      lastAutoQuestionKwRef.current = cleanKw.toLowerCase();
      setLoadingQuestions(true);
      try {
        const res = await writerAuthorizedFetch(
          "/api/writer-workspace/interview-questions",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              keyword: cleanKw,
              topic: topic.slice(0, 240) || cleanKw,
              siteId: studioWorkspaceSite?.id || undefined,
              siteUrl: studioWorkspaceSite?.url || undefined,
              siteName: studioWorkspaceSite?.name || undefined,
              niche: studioWorkspaceSite?.niche || undefined,
              language,
            }),
          },
          undefined,
          { timeoutMs: 12_000 },
        );
        const data = await res.json().catch(() => ({}));
        if (seq !== interviewReqSeqRef.current) return;

        const incoming: AuthorityInterviewQuestion[] =
          res.ok && Array.isArray(data.questions) && data.questions.length >= 3
            ? (data.questions as AuthorityInterviewQuestion[]).map((q) => ({
                ...q,
                answer: "",
              }))
            : buildDeterministicInterviewQuestions(cleanKw, 4).map((q) => ({
                ...q,
                answer: "",
              }));

        setQuestionsKeywordLoaded(cleanKw);
        onUpdateHumanEdge((prev) => ({
          ...prev,
          interviewQuestions: incoming,
        }));
      } catch {
        if (seq !== interviewReqSeqRef.current) return;
        // Zero-failure fallback: always display crisp keyword-specific authority prompts immediately
        const fallbackQs = buildDeterministicInterviewQuestions(cleanKw, 4).map((q) => ({
          ...q,
          answer: "",
        }));
        setQuestionsKeywordLoaded(cleanKw);
        onUpdateHumanEdge((prev) => ({
          ...prev,
          interviewQuestions: fallbackQs,
        }));
      } finally {
        if (seq === interviewReqSeqRef.current) {
          setLoadingQuestions(false);
        }
      }
    },
    [keyword, topic, studioWorkspaceSite, language, onUpdateHumanEdge],
  );

  // Auto-generate 60-Second Expert Interview questions automatically whenever a keyword is present
  // (e.g., arriving from Keyword Research, Planner, or typing a new keyword — never wipes typed answers!)
  useEffect(() => {
    const cleanKw = keyword.trim();
    if (cleanKw.length < 3) return;
    if (lastAutoQuestionKwRef.current === cleanKw.toLowerCase()) return;
    // If the user already typed answers for this article, let them click Refresh manually rather than wiping answers
    if (existingQuestionCountRef.current >= 3 && hasTypedAnswersRef.current) return;
    // If questions were already loaded on a previous visit and match the current keyword, remember it
    if (existingQuestionCountRef.current >= 3 && !questionsKeywordLoaded) {
      lastAutoQuestionKwRef.current = cleanKw.toLowerCase();
      setQuestionsKeywordLoaded(cleanKw);
      return;
    }

    const delayMs = existingQuestionCountRef.current === 0 && !lastAutoQuestionKwRef.current ? 150 : 750;
    const timer = window.setTimeout(() => {
      void fetchInterviewQuestions(cleanKw, false);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [keyword, questionsKeywordLoaded, fetchInterviewQuestions]);

  // Debounced live Brand Knowledge Vault preview when keyword changes
  useEffect(() => {
    const cleanKw = keyword.trim();
    if (!studioWorkspaceSite?.id || cleanKw.length < 3) {
      setVaultMatches([]);
      return;
    }
    const queryKey = `${studioWorkspaceSite.id}:${cleanKw.toLowerCase()}`;
    if (queryKey === lastVaultQueryRef.current) return;

    const timer = window.setTimeout(async () => {
      lastVaultQueryRef.current = queryKey;
      setLoadingVault(true);
      try {
        const res = await writerAuthorizedFetch(
          "/api/studio/knowledge-vault/preview-matches",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              siteId: studioWorkspaceSite.id,
              keyword: cleanKw,
              topic: topic.slice(0, 240),
            }),
          },
          undefined,
          { timeoutMs: 10_000 },
        );
        const data = await res.json().catch(() => ({}));
        if (res.ok && Array.isArray(data.matches)) {
          const matches = data.matches as MatchedVaultItem[];
          setVaultMatches(matches);
          onUpdateHumanEdge((prev) => {
            const excl = new Set(prev.excludedVaultAssetIds || []);
            const activeCount = matches.filter((m) => !excl.has(m.assetId)).length;
            if (activeCount === (prev.matchedVaultCount || 0)) return prev;
            return { ...prev, matchedVaultCount: activeCount };
          });
        }
      } catch {
        /* non-blocking preview */
      } finally {
        setLoadingVault(false);
      }
    }, 550);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword, studioWorkspaceSite?.id]);

  // Auto-recover interview questions & Brand Vault matches if internet dropped while loading
  useEffect(() => {
    return onNetworkRestored(() => {
      const cleanKw = keyword.trim();
      if (cleanKw.length < 3) return;
      if (existingQuestionCountRef.current === 0) {
        lastAutoQuestionKwRef.current = "";
        void fetchInterviewQuestions(cleanKw, false);
      }
      if (studioWorkspaceSite?.id) {
        lastVaultQueryRef.current = "";
      }
    });
  }, [keyword, studioWorkspaceSite?.id, fetchInterviewQuestions]);

  const updateQuestionAnswer = (questionId: string, answer: string) => {
    onUpdateHumanEdge((prev) => ({
      ...prev,
      interviewQuestions: (prev.interviewQuestions || []).map((q) =>
        q.id === questionId ? { ...q, answer } : q,
      ),
    }));
  };

  const toggleVoiceDictation = (questionId: string) => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    if (listeningQuestionId === questionId) {
      try {
        recognitionRef.current?.stop();
      } catch {
        /* ignore */
      }
      setListeningQuestionId(null);
      return;
    }

    try {
      recognitionRef.current?.stop();
    } catch {
      /* ignore */
    }

    const recognition = new Ctor();
    recognition.lang = language.toLowerCase().includes("urdu")
      ? "ur-PK"
      : language.toLowerCase().includes("hindi")
        ? "hi-IN"
        : language.toLowerCase().includes("spanish")
          ? "es-ES"
          : language.toLowerCase().includes("french")
            ? "fr-FR"
            : language.toLowerCase().includes("german")
              ? "de-DE"
              : "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const chunks: string[] = [];
      for (let i = 0; i < event.results.length; i++) {
        const transcript = event.results[i]?.[0]?.transcript?.trim();
        if (transcript) chunks.push(transcript);
      }
      const spoken = chunks.join(" ").trim();
      if (!spoken) return;
      onUpdateHumanEdge((prev) => ({
        ...prev,
        interviewQuestions: (prev.interviewQuestions || []).map((q) => {
          if (q.id !== questionId) return q;
          const current = q.answer || "";
          const merged = current ? `${current.trim()} ${spoken}` : spoken;
          return { ...q, answer: merged.slice(0, 600) };
        }),
      }));
    };

    recognition.onerror = () => setListeningQuestionId(null);
    recognition.onend = () => setListeningQuestionId(null);

    recognitionRef.current = recognition;
    setListeningQuestionId(questionId);
    try {
      recognition.start();
    } catch {
      setListeningQuestionId(null);
    }
  };

  const toggleVaultMatchSelection = (assetId: string) => {
    onUpdateHumanEdge((prev) => {
      const nextExcluded = new Set(prev.excludedVaultAssetIds || []);
      if (nextExcluded.has(assetId)) nextExcluded.delete(assetId);
      else nextExcluded.add(assetId);
      const activeCount = vaultMatches.filter((m) => !nextExcluded.has(m.assetId)).length;
      return {
        ...prev,
        excludedVaultAssetIds: Array.from(nextExcluded),
        matchedVaultCount: activeCount,
      };
    });
  };

  const handleAttachmentDocFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setAttBusy(true);
    setAttBusyLabel(`Reading ${file.name}...`);
    setAttError("");
    setAttNotice("");
    try {
      const extracted = await extractDocumentTextInBrowser(file, maxFileMb);
      setAttText(extracted.text);
      setAttDocMeta({ name: extracted.fileName, chars: extracted.extractedChars });
      if (!attTitle.trim()) setAttTitle(extracted.title);
      setAttNotice(
        `Loaded ${extracted.fileName} (${extracted.extractedChars.toLocaleString()} chars${extracted.wasTruncated ? " · truncated to opening sections" : ""}) — click "Attach to Article" below.`,
      );
    } catch (err) {
      setAttDocMeta(null);
      setAttError(err instanceof Error ? err.message : "Could not read file.");
    } finally {
      setAttBusy(false);
      setAttBusyLabel("Processing...");
    }
  };

  const handleAttachmentImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setAttBusy(true);
    setAttBusyLabel(`Loading ${file.name}...`);
    setAttError("");
    setAttNotice("");
    try {
      const img = await readImageFileAsDataUrl(file, Math.min(maxFileMb, 5));
      setAttImageBase64(img.base64DataUrl);
      setAttImageMime(img.mimeType);
      setAttImageFileName(img.fileName);
      if (!attTitle.trim()) setAttTitle(img.title);
      setAttNotice(
        `Image "${img.fileName}" ready${img.compressed ? " (auto-optimized for fast upload)" : ""} — click "Attach to Article" to analyze & embed.`,
      );
    } catch (err) {
      setAttError(err instanceof Error ? err.message : "Could not read image.");
    } finally {
      setAttBusy(false);
      setAttBusyLabel("Processing...");
    }
  };

  const handleAddAttachment = async () => {
    setAttError("");
    setAttNotice("");
    if (attachments.length >= maxAttachments) {
      setAttError(`Up to ${maxAttachments} per-article attachments are supported on your current plan.`);
      return;
    }

    if ((attTab === "document" || attTab === "instruction") && attText.trim().length < 20) {
      setAttError("Provide at least 20 characters of text or upload a file.");
      return;
    }
    if ((attTab === "url" || attTab === "video") && !/^https?:\/\//i.test(attUrl.trim())) {
      setAttError("Enter a valid https:// URL.");
      return;
    }
    if (attTab === "image" && !attImageBase64) {
      setAttError("Upload a PNG, JPEG, or WebP image first.");
      return;
    }

    setAttBusy(true);
    setAttBusyLabel(
      attTab === "image"
        ? "Uploading & analyzing image..."
        : attTab === "url"
          ? "Extracting page content..."
          : attTab === "video"
            ? "Extracting YouTube transcript..."
            : saveToVault
              ? "Indexing into Brand Vault..."
              : "Attaching...",
    );

    try {
      let resolvedTitle = attTitle.trim();
      let resolvedImageUrl: string | undefined;
      let resolvedAlt: string | undefined;
      let resolvedCaption = attImageCaption.trim() || undefined;
      let resolvedText = attText.trim() || undefined;
      let resolvedUrl = attUrl.trim() || undefined;

      // Call server whenever:
      // 1) User checked "Also save permanently to Brand Knowledge Vault", OR
      // 2) Attachment is an Image (needs storage + Gemini Vision), URL (needs page scraping),
      //    or Video without pasted transcript (needs YouTube transcript extraction).
      const needsServerProcessing =
        Boolean(studioWorkspaceSite?.id) &&
        (saveToVault ||
          attTab === "image" ||
          attTab === "url" ||
          (attTab === "video" && (!resolvedText || resolvedText.length < 40)));

      if (needsServerProcessing && studioWorkspaceSite?.id) {
        const res = await writerAuthorizedFetch(
          "/api/studio/knowledge-vault",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              siteId: studioWorkspaceSite.id,
              siteUrl: studioWorkspaceSite.url || undefined,
              siteNiche: studioWorkspaceSite.niche || undefined,
              assetKind: attTab,
              title: resolvedTitle || undefined,
              scope: saveToVault
                ? attTab === "instruction"
                  ? "always_on"
                  : "topic_scoped"
                : "article_only",
              extractOnly: !saveToVault,
              rawText: attText.trim() || undefined,
              sourceUrl: attUrl.trim() || undefined,
              allowUrlCitation: attAllowCite,
              imageBase64: attTab === "image" ? attImageBase64 : undefined,
              imageMimeType: attTab === "image" ? attImageMime : undefined,
              allowImagePlacement: attTab === "image" ? attAllowPlace : false,
              imageNotes: attImageCaption.trim() || undefined,
            }),
          },
          undefined,
          {
            timeoutMs: 30_000,
            resumeLabel:
              attTab === "image"
                ? "Uploading visual proof"
                : saveToVault
                  ? "Indexing into Brand Vault"
                  : "Extracting attachment",
            onWaitingForReconnect: () =>
              setAttBusyLabel("Connection lost — waiting to reconnect & resume..."),
            onResumed: () =>
              setAttBusyLabel("Connection restored — resuming attachment..."),
          },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setAttError(
            data?.error ||
              data?.message ||
              (saveToVault
                ? "Could not save attachment to Brand Knowledge Vault."
                : "Could not process this attachment. Check the input and try again."),
          );
          return;
        }

        if (data.asset) {
          if (!resolvedTitle && data.asset.title) resolvedTitle = String(data.asset.title);
          resolvedImageUrl = data.asset.publicImageUrl || undefined;
          resolvedAlt = data.asset.imageAltText || undefined;
          resolvedCaption = resolvedCaption || data.asset.imageCaption || data.asset.assetSummary;
          if (!resolvedText) {
            const parts: string[] = [];
            if (data.asset.assetSummary) parts.push(String(data.asset.assetSummary));
            if (Array.isArray(data.asset.atomicFacts) && data.asset.atomicFacts.length > 0) {
              parts.push(data.asset.atomicFacts.join(" • "));
            }
            if (parts.length > 0) resolvedText = parts.join("\n");
          }
          // Refresh live vault preview chips since a new asset was saved
          lastVaultQueryRef.current = "";
        } else if (data.extracted) {
          if (!resolvedTitle && data.extracted.title) resolvedTitle = String(data.extracted.title);
          if (data.extracted.sourceUrl) resolvedUrl = String(data.extracted.sourceUrl);
          resolvedImageUrl = data.extracted.publicImageUrl || undefined;
          resolvedAlt = data.extracted.imageAltText || undefined;
          resolvedCaption =
            resolvedCaption || data.extracted.imageCaption || data.extracted.assetSummary;
          if (data.extracted.extractedText) {
            resolvedText = String(data.extracted.extractedText);
          }
        }
      }

      const nextItem: ArticleContextAttachment = {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind: attTab,
        title:
          resolvedTitle ||
          (attTab === "url" || attTab === "video"
            ? (resolvedUrl || "").slice(0, 80)
            : `Article ${attTab}`),
        ...(resolvedText ? { textContent: resolvedText.slice(0, 4500) } : {}),
        ...(resolvedUrl ? { sourceUrl: resolvedUrl } : {}),
        ...(attTab === "url" || attTab === "video" ? { allowUrlCitation: attAllowCite } : {}),
        ...(resolvedImageUrl ? { imageUrl: resolvedImageUrl } : {}),
        ...(resolvedAlt ? { imageAltText: resolvedAlt } : {}),
        ...(resolvedCaption ? { imageCaption: resolvedCaption } : {}),
        ...(attTab === "image" ? { allowImagePlacement: attAllowPlace } : {}),
        saveToBrandVault: saveToVault,
      };

      onUpdateHumanEdge((prev) => ({
        ...prev,
        articleAttachments: [...(prev.articleAttachments || []), nextItem],
      }));

      setAttTitle("");
      setAttText("");
      setAttUrl("");
      setAttDocMeta(null);
      setAttImageBase64("");
      setAttImageMime("");
      setAttImageFileName("");
      setAttImageCaption("");
      setSaveToVault(false);
      setAttNotice(
        saveToVault
          ? `Attached "${nextItem.title}" & saved to Brand Knowledge Vault.`
          : `Attached "${nextItem.title}" to this article.`,
      );
    } catch (err) {
      setAttError(err instanceof Error ? err.message : "Could not attach context.");
    } finally {
      setAttBusy(false);
      setAttBusyLabel("Processing...");
    }
  };

  const removeAttachment = (id: string) => {
    onUpdateHumanEdge((prev) => ({
      ...prev,
      articleAttachments: (prev.articleAttachments || []).filter((a) => a.id !== id),
    }));
  };

  const answeredCount = questions.filter((q) => (q.answer || "").trim().length >= 5).length;
  const keywordChangedSinceLoad =
    Boolean(questionsKeywordLoaded) &&
    keyword.trim().length >= 3 &&
    questionsKeywordLoaded.toLowerCase() !== keyword.trim().toLowerCase();

  return (
    <div className="space-y-4">
      {/* 1. Auto-Loaded 60-Second Keyword Authority Interview */}
      <div className="rounded-xl border border-[#3B5BDB]/20 bg-[#3B5BDB]/[0.03] p-3.5 dark:border-[#5271FF]/25 dark:bg-[#5271FF]/[0.06]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Sparkles size={13} className="shrink-0 text-[#3B5BDB] dark:text-[#7E96FF]" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                60-Second Expert Interview
              </span>
              {loadingQuestions && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-semibold text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#93A8FF]">
                  <Loader2 size={10} className="animate-spin" />
                  Tailoring for keyword...
                </span>
              )}
              {!loadingQuestions && answeredCount > 0 && (
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                  {answeredCount}/{questions.length} answered
                </span>
              )}
              {speechSupported && (
                <span className="rounded-full border border-slate-200/80 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  Voice-to-Text ready
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {keyword.trim().length >= 3
                ? `Answer 1–2 quick prompts below (type or speak) to ground "${keyword.trim()}" in real human authority.`
                : "Enter a Primary SEO Keyword above — tailored authority prompts will load automatically here."}
            </p>
          </div>

          {keyword.trim().length >= 3 && (
            <button
              type="button"
              disabled={loadingQuestions}
              onClick={() => void fetchInterviewQuestions(keyword.trim(), true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#3B5BDB]/30 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#3B5BDB] transition hover:bg-[#3B5BDB] hover:text-white disabled:opacity-50 dark:border-[#5271FF]/40 dark:bg-[#14171D] dark:text-[#93A8FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
            >
              {loadingQuestions ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <RefreshCw size={12} />
              )}
              <span>
                {loadingQuestions
                  ? "Generating..."
                  : keywordChangedSinceLoad
                    ? "Refresh for New Keyword"
                    : questions.length > 0
                      ? "Regenerate"
                      : "Generate Questions"}
              </span>
            </button>
          )}
        </div>

        {/* Loading Skeleton when auto-tailoring on arrival */}
        {loadingQuestions && questions.length === 0 && (
          <div className="mt-3 space-y-2" aria-busy="true">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="animate-pulse rounded-lg border border-slate-200/70 bg-white/80 p-3 dark:border-white/[0.08] dark:bg-[#14171D]/80"
              >
                <div className="h-3 w-3/4 rounded bg-slate-200 dark:bg-white/10" />
                <div className="mt-2 h-8 w-full rounded bg-slate-100 dark:bg-white/[0.05]" />
              </div>
            ))}
          </div>
        )}

        {questions.length > 0 && (
          <div className="mt-3 space-y-2.5">
            {questions.map((q) => {
              const listening = listeningQuestionId === q.id;
              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-slate-200/80 bg-white p-2.5 dark:border-white/10 dark:bg-[#14171D]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <label
                      htmlFor={`interview-${q.id}`}
                      className="text-[11px] font-medium leading-snug text-slate-800 dark:text-slate-100"
                    >
                      <span className="mr-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">
                        {q.label}
                      </span>
                      {q.question}
                    </label>
                    {speechSupported && (
                      <button
                        type="button"
                        onClick={() => toggleVoiceDictation(q.id)}
                        title={listening ? "Stop voice dictation" : "Speak your answer"}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold transition ${
                          listening
                            ? "border-rose-500 bg-rose-500 text-white animate-pulse"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                        }`}
                      >
                        {listening ? <MicOff size={11} /> : <Mic size={11} />}
                        <span>{listening ? "Listening..." : "Speak"}</span>
                      </button>
                    )}
                  </div>
                  <textarea
                    id={`interview-${q.id}`}
                    rows={2}
                    value={q.answer || ""}
                    onChange={(e) => updateQuestionAnswer(q.id, e.target.value)}
                    placeholder={q.placeholder}
                    className={`${s.area} mt-1.5 min-h-[54px] text-xs`}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Auto-Matched Brand Knowledge Vault Proof Chips */}
      {studioWorkspaceSite?.id && (
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 dark:border-white/10 dark:bg-white/[0.02]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <Database size={13} className="text-[#3B5BDB] dark:text-[#7E96FF]" />
              <span>Matched Brand Knowledge Vault</span>
              {loadingVault && <Loader2 size={11} className="animate-spin text-slate-400" />}
            </div>
            <Link
              href="/studio/overview"
              className="text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#93A8FF]"
            >
              Manage Vault →
            </Link>
          </div>

          {vaultMatches.length > 0 ? (
            <div className="mt-2 space-y-1.5">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Selective RAG matched these assets for <strong>{keyword.trim()}</strong>. Uncheck any item to exclude it from this draft:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {vaultMatches.map((m) => {
                  const selected = !excludedIds.has(m.assetId);
                  return (
                    <button
                      key={m.assetId}
                      type="button"
                      onClick={() => toggleVaultMatchSelection(m.assetId)}
                      title={m.previewSnippet}
                      className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                        selected
                          ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200"
                          : "border-slate-200 bg-white text-slate-400 line-through dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-500"
                      }`}
                    >
                      <Check size={11} className={selected ? "opacity-100" : "opacity-25"} />
                      <span className="truncate max-w-[200px]">{m.title}</span>
                      <span className="rounded bg-black/5 px-1 text-[9px] uppercase dark:bg-white/10">
                        {m.assetKind}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              {keyword.trim().length < 3
                ? "Enter a keyword above to preview matching Brand Vault documents, videos, and proof images."
                : "No Vault assets matched this exact keyword — Writer will stay lean with zero unrelated context."}
            </p>
          )}
        </div>
      )}

      {/* 3. Per-Article Context Attachments Drawer */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
            <Paperclip size={13} className="text-slate-500 dark:text-slate-400" />
            <span>Article-Specific Proof &amp; Attachments</span>
            {attachments.length > 0 && (
              <span className="rounded-full bg-[#3B5BDB]/10 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#93A8FF]">
                {attachments.length}/{maxAttachments}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setAttachmentsOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-[#14171D] dark:text-slate-200"
          >
            <Plus size={11} />
            <span>{attachmentsOpen ? "Hide Drawer" : "Attach PDF, URL, Video or Image"}</span>
          </button>
        </div>

        {attachments.length > 0 && (
          <div className="mt-2 space-y-1.5">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-[11px] dark:border-white/10 dark:bg-[#14171D]"
              >
                  <div className="flex min-w-0 items-center gap-2">
                    {att.kind === "image" && att.imageUrl && (
                      <img
                        src={att.imageUrl}
                        alt={att.imageAltText || att.title}
                        className="h-7 w-9 shrink-0 rounded border border-slate-200 object-cover dark:border-white/15"
                      />
                    )}
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
                      {att.kind}
                    </span>
                    <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                      {att.title}
                    </span>
                    {att.textContent && (
                      <span className="hidden shrink-0 text-[10px] tabular-nums text-slate-400 sm:inline">
                        {att.textContent.length.toLocaleString()} chars
                      </span>
                    )}
                    {att.saveToBrandVault && (
                      <span className="shrink-0 rounded bg-[#3B5BDB]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#3B5BDB] dark:bg-[#5271FF]/20 dark:text-[#93A8FF]">
                        In Vault
                      </span>
                    )}
                    {att.allowImagePlacement && att.imageUrl && (
                      <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                        Auto-Place
                      </span>
                    )}
                  </div>
                <button
                  type="button"
                  onClick={() => removeAttachment(att.id)}
                  className="text-slate-400 hover:text-rose-500"
                  aria-label={`Remove ${att.title}`}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        {attachmentsOpen && (
          <div className="mt-3 space-y-2.5 rounded-lg border border-slate-200/80 bg-white p-3 dark:border-white/10 dark:bg-[#14171D]">
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: "document", label: "Doc / PDF", icon: FileText },
                  { id: "url", label: "URL", icon: Globe },
                  { id: "video", label: "YouTube", icon: Video },
                  { id: "image", label: "Image", icon: ImageIcon },
                  { id: "instruction", label: "Article Rules", icon: ScrollText },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = attTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setAttTab(tab.id);
                      setAttError("");
                    }}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                      active
                        ? "bg-[#3B5BDB] text-white dark:bg-[#5271FF]"
                        : "bg-slate-100 text-slate-600 hover:text-slate-900 dark:bg-white/[0.05] dark:text-slate-300"
                    }`}
                  >
                    <Icon size={11} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={attTitle}
              onChange={(e) => setAttTitle(e.target.value)}
              placeholder="Short label (e.g., Q4 Survey Results or Dashboard Screenshot)"
              className={s.input}
            />

            {(attTab === "document" || attTab === "instruction") && (
              <div className="space-y-2">
                {attTab === "document" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={docFileInputRef}
                      type="file"
                      accept=".pdf,.docx,.md,.markdown,.txt,.csv"
                      className="hidden"
                      tabIndex={-1}
                      onChange={handleAttachmentDocFile}
                    />
                    <button
                      type="button"
                      disabled={attBusy}
                      onClick={() => docFileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-50 dark:border-white/15 dark:bg-white/[0.03] dark:text-slate-200"
                    >
                      <Upload size={12} />
                      <span>
                        {attDocMeta ? "Replace PDF / DOCX / MD / TXT" : "Upload PDF, DOCX, MD, or TXT"}
                      </span>
                    </button>
                    {attDocMeta && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                        <Check size={10} />
                        {attDocMeta.name} ({attDocMeta.chars.toLocaleString()} chars)
                      </span>
                    )}
                  </div>
                )}
                <textarea
                  rows={3}
                  value={attText}
                  onChange={(e) => setAttText(e.target.value)}
                  placeholder={
                    attTab === "instruction"
                      ? "Rules for this article only (e.g., Compare Option A vs B directly in H2 #2, skip beginner definitions)..."
                      : "Paste notes, data table, or upload a file above..."
                  }
                  className={s.area}
                />
              </div>
            )}

            {(attTab === "url" || attTab === "video") && (
              <div className="space-y-2">
                <input
                  type="url"
                  value={attUrl}
                  onChange={(e) => setAttUrl(e.target.value)}
                  placeholder={
                    attTab === "video"
                      ? "https://www.youtube.com/watch?v=..."
                      : "https://example.com/research-report"
                  }
                  className={s.input}
                />
                {attTab === "video" && (
                  <textarea
                    rows={2}
                    value={attText}
                    onChange={(e) => setAttText(e.target.value)}
                    placeholder="Optional: paste transcript manually only if this YouTube video has captions disabled..."
                    className={s.area}
                  />
                )}
                <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={attAllowCite}
                    onChange={(e) => setAttAllowCite(e.target.checked)}
                  />
                  <span>Allow citing this URL inside the article</span>
                </label>
              </div>
            )}

            {attTab === "image" && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    ref={imgFileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    tabIndex={-1}
                    onChange={handleAttachmentImageFile}
                  />
                  {attImageBase64 && (
                    <img
                      src={attImageBase64}
                      alt="Attachment preview"
                      className="h-11 w-16 rounded-lg border border-slate-200 object-cover dark:border-white/15"
                    />
                  )}
                  <button
                    type="button"
                    disabled={attBusy}
                    onClick={() => imgFileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-50 dark:border-white/15 dark:bg-white/[0.03] dark:text-slate-200"
                  >
                    <Upload size={12} />
                    <span>
                      {attImageBase64
                        ? `Replace (${attImageFileName || "image"})`
                        : "Upload Screenshot or Chart (PNG/JPG/WebP)"}
                    </span>
                  </button>
                </div>
                <input
                  type="text"
                  value={attImageCaption}
                  onChange={(e) => setAttImageCaption(e.target.value)}
                  placeholder="Optional caption / data callout (e.g., Organic clicks rose 61% in 60 days)"
                  className={s.input}
                />
                <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={attAllowPlace}
                    onChange={(e) => setAttAllowPlace(e.target.checked)}
                  />
                  <span>Auto-place this real image inside the most relevant article section</span>
                </label>
              </div>
            )}

            {studioWorkspaceSite?.id && (
              <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={saveToVault}
                  onChange={(e) => setSaveToVault(e.target.checked)}
                />
                <span>Also save permanently to Brand Knowledge Vault for future articles</span>
              </label>
            )}

            {attNotice && !attError && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400">{attNotice}</p>
            )}

            {attError && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">{attError}</p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                disabled={attBusy}
                onClick={() => void handleAddAttachment()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#364FC7] disabled:opacity-50 dark:bg-[#5271FF]"
              >
                {attBusy ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
                <span>{attBusy ? attBusyLabel : "Attach to Article"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
