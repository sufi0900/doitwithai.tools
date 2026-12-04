"use client";

import React, { useState } from "react";
import { CheckCircle2, Code2, Loader2, ShieldCheck, X } from "lucide-react";
import { getStudioAccessToken } from "@/lib/studio/cloud-sync-client";
import { studioApiPost } from "@/lib/studio/studio-api-client";

export interface CustomToolSubmissionModalProps {
  open: boolean;
  siteId?: string;
  onClose: () => void;
}

/**
 * Safe "Submit Custom Tool" Modal (Intent B):
 * Allows users to upload custom HTML/JS, React, or Next.js tool code for admin
 * security review and conversion into a native, unlocked Multi-Tool widget.
 */
export function CustomToolSubmissionModal({
  open,
  siteId,
  onClose,
}: CustomToolSubmissionModalProps) {
  const [toolName, setToolName] = useState("");
  const [desiredSlug, setDesiredSlug] = useState("");
  const [category, setCategory] = useState("Utility");
  const [sourceFramework, setSourceFramework] = useState<
    "html-js" | "react-tsx" | "nextjs" | "python-script" | "other"
  >("html-js");
  const [description, setDescription] = useState("");
  const [sourceCode, setSourceCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const token = await getStudioAccessToken();
      if (!token) {
        setErrorMsg("Sign in with your Google account to submit a custom tool.");
        return;
      }

      const res = await studioApiPost<{ ok: boolean; message?: string }>(
        "/api/website-builder/custom-tools",
        {
          siteId,
          toolName: toolName.trim(),
          desiredSlug:
            desiredSlug.trim() ||
            toolName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
          category,
          sourceFramework,
          description: description.trim(),
          sourceCode,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if ("error" in res) {
        setErrorMsg(res.error.message);
        return;
      }

      setSuccessMsg(
        res.data.message ||
          "Custom tool submitted! Our team will review and convert it to a live widget.",
      );
      setToolName("");
      setDesiredSlug("");
      setDescription("");
      setSourceCode("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="custom-tool-submission-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-900 shadow-2xl dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B5BDB]/10 text-[#3B5BDB] dark:bg-[#4F6BFF]/15 dark:text-[#4F6BFF]">
              <Code2 size={16} />
            </span>
            <div>
              <h2 className="text-sm font-semibold">
                Submit a Custom Tool for Your Website
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Upload HTML/JS, React, or Next.js code — we audit, convert, and
                unlock it in your catalog.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Tool Name *</label>
              <input
                type="text"
                required
                value={toolName}
                onChange={(e) => setToolName(e.target.value)}
                placeholder="e.g. Mortgage EMI Calculator"
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-white/10 dark:bg-[#14171D]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Source Format *</label>
              <select
                value={sourceFramework}
                onChange={(e) =>
                  setSourceFramework(
                    e.target.value as
                      | "html-js"
                      | "react-tsx"
                      | "nextjs"
                      | "python-script"
                      | "other",
                  )
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-white/10 dark:bg-[#14171D]"
              >
                <option value="html-js">HTML / CSS / Vanilla JS</option>
                <option value="react-tsx">React / TSX Component</option>
                <option value="nextjs">Next.js App Router</option>
                <option value="python-script">Python Logic (convert to Web)</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="SEO, Finance, Converter..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-white/10 dark:bg-[#14171D]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Desired URL Slug</label>
              <input
                type="text"
                value={desiredSlug}
                onChange={(e) => setDesiredSlug(e.target.value)}
                placeholder="mortgage-emi-calculator"
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-white/10 dark:bg-[#14171D]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold">
              What does this tool do? *
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary of inputs, calculations, and outputs"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-white/10 dark:bg-[#14171D]"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold">Tool Source Code *</label>
            <textarea
              rows={6}
              required
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              placeholder="Paste your tool HTML/JS/React code here..."
              className="w-full rounded-lg border border-slate-200 bg-white p-3 font-mono text-[11px] dark:border-white/10 dark:bg-[#14171D]"
            />
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-rose-600 dark:text-rose-300">
              {errorMsg}
            </p>
          )}
          {successMsg && (
            <p className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={14} className="shrink-0" />
              <span>{successMsg}</span>
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck size={13} className="text-emerald-500" />
              Security-reviewed before live publishing
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#364FC7] disabled:opacity-60 dark:bg-[#4F6BFF]"
            >
              {submitting && <Loader2 size={13} className="animate-spin" />}
              <span>Submit for Review</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
