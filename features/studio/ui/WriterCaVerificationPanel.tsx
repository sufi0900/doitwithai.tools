"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { authorizedWebsiteFetch } from "@/lib/supabase/browser";
import {
  computeContentAuthorityScore,
  computeEditDelta,
  countWords,
  type CaMediaProvenanceKind,
} from "@/lib/content-authority/ca-engine";
import {
  downscaleImageFileForVision,
  type ExtractedVisualFrame,
} from "@/lib/studio/video-keyframe-extractor";
import { STUDIO_TOKENS } from "./StudioPrimitives";

/**
 * Neutral Content Authority (CA 0-100) Verification Panel for `/studio/writer`.
 * Captures the active article's live body vs. initial baseline (`edit_delta`),
 * 60-Second Expert Interview answers, Knowledge Vault / Per-Article proof count,
 * and optional external AI chat transcript / screenshots (Hybrid Mode) to issue an
 * immutable `/ca/r/[code]` receipt and update creator Bayesian `PCA (0-100)`.
 */
export function WriterCaVerificationPanel({
  siteId,
  articleTitle,
  articleText,
  sourceUrl,
  interviewText,
  proofAttachmentsCount,
}: {
  siteId?: string;
  articleTitle: string;
  articleText: string;
  sourceUrl?: string;
  interviewText?: string;
  proofAttachmentsCount?: number;
}) {
  // Capture the first non-empty article draft seen for this article title as baseline for edit_delta
  const baselineMapRef = useRef<Map<string, string>>(new Map());
  const baselineKey = `${articleTitle.slice(0, 80)}::${siteId || "default"}`;
  if (articleText.trim().length > 100 && !baselineMapRef.current.has(baselineKey)) {
    baselineMapRef.current.set(baselineKey, articleText);
  }
  const initialBaseline = baselineMapRef.current.get(baselineKey) || articleText;

  const [expanded, setExpanded] = useState(false);
  const [externalTranscript, setExternalTranscript] = useState("");
  const [chatFrames, setChatFrames] = useState<ExtractedVisualFrame[]>([]);
  const [mediaProvenance, setMediaProvenance] = useState<CaMediaProvenanceKind>(
    (proofAttachmentsCount || 0) > 0 ? "original_screenshot_or_chart" : "none",
  );
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [receipt, setReceipt] = useState<{
    receiptCode: string;
    receiptUrl: string;
    caScore: number;
    verificationTier: string;
    proofSnippet: string;
    pcaScore: number;
  } | null>(null);

  const interviewWords = useMemo(() => countWords(interviewText || ""), [interviewText]);
  const editDelta = useMemo(
    () => computeEditDelta(initialBaseline, articleText),
    [initialBaseline, articleText],
  );

  const livePreview = useMemo(() => {
    if (articleText.trim().length < 60) return null;
    const interviewTurns =
      interviewWords >= 45 ? Math.min(5, Math.max(2, Math.ceil(interviewWords / 35))) : 0;
    return computeContentAuthorityScore({
      platform: "blog",
      contentFormat: "article",
      publishedText: articleText,
      initialAiDraft: initialBaseline,
      sourceOrigin:
        externalTranscript.trim().length > 120 || chatFrames.length > 0
          ? "hybrid_studio_and_external"
          : "studio_writer",
      humanWordCount: interviewWords,
      substantiveTurns: interviewTurns,
      explicitEditDelta: editDelta,
      authorOAuthConnected: true,
      brandDnaAligned: Boolean(siteId),
      mediaProvenance,
      mediaCount: Math.max(1, proofAttachmentsCount || 0),
    });
  }, [
    articleText,
    initialBaseline,
    interviewWords,
    editDelta,
    externalTranscript,
    chatFrames.length,
    siteId,
    mediaProvenance,
    proofAttachmentsCount,
  ]);

  if (!articleText || articleText.trim().length < 80) return null;

  const handleChatScreenshots = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    if (files.length === 0) return;
    try {
      const processed: ExtractedVisualFrame[] = [];
      for (const f of files) {
        processed.push(await downscaleImageFileForVision(f));
      }
      setChatFrames(processed);
    } catch {
      setError("Could not process screenshot image.");
    } finally {
      e.target.value = "";
    }
  };

  const handleVerify = async () => {
    setVerifying(true);
    setError("");
    try {
      const interviewTurns =
        interviewWords >= 45 ? Math.min(5, Math.max(2, Math.ceil(interviewWords / 35))) : 0;
      const res = await authorizedWebsiteFetch("/api/studio/content-authority/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "blog",
          contentFormat: "article",
          title: articleTitle || "Studio Article",
          publishedText: articleText,
          initialAiDraft: initialBaseline,
          sourceUrl: sourceUrl || undefined,
          siteId: siteId || null,
          sourceOrigin:
            externalTranscript.trim().length > 120 || chatFrames.length > 0
              ? "hybrid_studio_and_external"
              : "studio_writer",
          humanWordCount: interviewWords,
          substantiveTurns: interviewTurns,
          activeWritingMins: Math.max(4, Math.round(countWords(articleText) / 80)),
          explicitEditDelta: editDelta,
          externalTranscript: externalTranscript.trim() || undefined,
          chatScreenshots:
            chatFrames.length > 0
              ? chatFrames.map((f) => ({ mimeType: f.mimeType, base64: f.base64 }))
              : undefined,
          mediaProvenance,
          mediaCount: Math.max(1, proofAttachmentsCount || 0),
          issueReceipt: true,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        receipt?: {
          receiptCode: string;
          receiptUrl: string;
          pcaRollup?: { pcaScore: number };
        };
        evaluation?: {
          caScore: number;
          verificationTier: string;
          proofSnippet: string;
        };
      };
      if (!res.ok || !data.ok || !data.receipt || !data.evaluation) {
        setError(
          data.error ||
            (res.status === 503 || res.status === 504
              ? "Server took too long to respond. Please click retry in a moment."
              : `Could not issue Content Authority receipt (HTTP ${res.status}).`),
        );
        return;
      }
      setReceipt({
        receiptCode: data.receipt.receiptCode,
        receiptUrl: data.receipt.receiptUrl,
        caScore: data.evaluation.caScore,
        verificationTier: data.evaluation.verificationTier,
        proofSnippet: data.evaluation.proofSnippet.replace(
          "https://doitwithai.tools/ca/r/[receipt]",
          data.receipt.receiptUrl,
        ),
        pcaScore: data.receipt.pcaRollup?.pcaScore ?? 62,
      });
    } catch {
      setError("Network error while verifying Content Authority.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className={`mt-4 p-4 ${STUDIO_TOKENS.card}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 text-[#5271FF] dark:text-[#9aabff]">
            <ShieldCheck size={16} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                Content Authority (CA 0–100) &amp; Verified Proof Receipt
              </h4>
              {livePreview && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                    livePreview.caScore >= 80
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : livePreview.caScore >= 60
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  Live Estimate: CA {livePreview.caScore}/100 ({livePreview.verificationTier})
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Interview input: <strong>{interviewWords}w</strong> · Live voice edit delta:{" "}
              <strong>{Math.round(editDelta * 100)}%</strong> · Zero Self-Dealing V8.6 Rubric
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#5271FF] dark:border-white/[0.1] dark:bg-slate-900 dark:text-slate-200"
          >
            {expanded ? "Hide Proof Options" : "Add External Chat / Proof"}
          </button>
          <button
            type="button"
            onClick={() => void handleVerify()}
            disabled={verifying}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#415ce0] disabled:opacity-60"
          >
            {verifying ? <Loader2 size={13} className="animate-spin" /> : <ShieldCheck size={13} />}
            <span>Issue Official CA Receipt</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 grid gap-3 border-t border-slate-200/70 pt-3 md:grid-cols-2 dark:border-white/[0.06]">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Optional Hybrid Proof: External ChatGPT / Claude / Gemini Transcript
            </label>
            <textarea
              rows={3}
              value={externalTranscript}
              onChange={(e) => setExternalTranscript(e.target.value)}
              placeholder="Paste external AI research turns to merge verified effort with your Studio draft..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div className="space-y-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Visual Proof Provenance in This Article
              </label>
              <select
                value={mediaProvenance}
                onChange={(e) =>
                  setMediaProvenance(e.target.value as CaMediaProvenanceKind)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
              >
                <option value="none">No original visual proof attached</option>
                <option value="original_screenshot_or_chart">
                  Original UI Screenshots / Data Charts / Vault Proof
                </option>
                <option value="c2pa_hardware_verified">
                  C2PA Hardware Camera / Signed Proof Photos
                </option>
                <option value="c2pa_ai_disclosed">
                  AI-Assisted Editorial Diagrams (Disclosed · Zero Penalty)
                </option>
              </select>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-dashed border-slate-300 p-2.5 dark:border-slate-700">
              <span className="text-[11px] text-slate-500">
                Optional: 1–3 External AI Chat Screenshots ({chatFrames.length}/3)
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Upload size={11} />
                <span>Attach</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={handleChatScreenshots}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
          <AlertCircle size={13} />
          <span>{error}</span>
        </div>
      )}

      {receipt && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
          <div className="flex flex-wrap items-center gap-2">
            <CheckCircle2 size={14} />
            <strong>
              Verified CA {receipt.caScore}/100 ({receipt.verificationTier}) · Creator PCA: {receipt.pcaScore}/100
            </strong>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(receipt.proofSnippet).catch(() => {});
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 px-2.5 py-1 text-[11px] font-semibold"
            >
              {copied ? <Check size={11} /> : <Copy size={11} />}
              <span>{copied ? "Copied Colophon!" : "Copy Proof Colophon"}</span>
            </button>
            <Link
              href={`/ca/r/${receipt.receiptCode}`}
              target="_blank"
              className="inline-flex items-center gap-1 font-bold underline"
            >
              <span>/ca/r/{receipt.receiptCode}</span>
              <ExternalLink size={11} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
