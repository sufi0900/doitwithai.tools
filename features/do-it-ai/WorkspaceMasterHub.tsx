"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Layers, Plus, RefreshCw, Sparkles } from "lucide-react";
import {
  listSavedBlogProjects,
  type BlogProjectMetaSummary,
} from "@/lib/blog-writer/project-storage-db";

export interface WorkspaceMasterHubProps {
  authenticated: boolean;
  userEmail?: string | null;
  onSignIn?: () => void;
  signingIn?: boolean;
  compact?: boolean;
  onOpenFullHub?: () => void;
  onWebsitesCountChange?: (count: number) => void;
}

export function WorkspaceMasterHub({
  authenticated,
  userEmail,
  onSignIn,
  signingIn,
  compact = false,
  onOpenFullHub,
  onWebsitesCountChange,
}: WorkspaceMasterHubProps) {
  const [articles, setArticles] = useState<BlogProjectMetaSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWorkspaceOverview = useCallback(async () => {
    setLoading(true);
    try {
      const localArticles = await listSavedBlogProjects().catch(
        () => [] as BlogProjectMetaSummary[],
      );
      setArticles(localArticles);
      onWebsitesCountChange?.(0);
    } finally {
      setLoading(false);
    }
  }, [onWebsitesCountChange]);

  useEffect(() => {
    void loadWorkspaceOverview();
  }, [authenticated, loadWorkspaceOverview]);

  if (compact) {
    return (
      <section
        aria-label="DoItWithAI Studio and AI Content Writer Hub"
        className="w-full max-w-3xl rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-[#0c132d]/95 via-[#091026]/95 to-[#060B19]/95 p-4 shadow-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              <Layers size={15} />
            </span>
            <div>
              <div className="text-xs font-bold text-white">
                Studio &amp; Content Ecosystem
              </div>
              <div className="text-[11px] text-slate-400">
                {loading
                  ? "Checking studio & articles…"
                  : `${articles.length} writer article${articles.length === 1 ? "" : "s"}`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/studio"
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-500 hover:bg-indigo-400 px-2.5 py-1.5 text-[11px] font-bold text-white transition"
            >
              <Plus size={12} />
              <span>My DIY Studio</span>
            </Link>
            <Link
              href="/ai-content-writer"
              className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 px-2.5 py-1.5 text-[11px] font-bold text-sky-300 transition"
            >
              <FileText size={12} />
              <span>AI Content Writer</span>
            </Link>
            {onOpenFullHub && (
              <button
                type="button"
                onClick={onOpenFullHub}
                className="rounded-lg border border-slate-700 bg-slate-900/90 hover:border-indigo-400/50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition"
              >
                Open Command Center →
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-[#0e1738] via-[#0a122b] to-[#081024] p-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">
            DOITWITHAI MASTER WORKSPACE · CONNECTED ECOSYSTEM
          </p>
          <h2 className="mt-1 text-2xl font-black text-white">
            SEO Studio &amp; Content Articles
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            {authenticated && userEmail
              ? `Signed in with Google (${userEmail}). Open My DIY Studio and draft authority articles in 1 click.`
              : "Launch the AI Content Writer with local saving, or open My DIY Studio to connect your domain."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadWorkspaceOverview()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-indigo-400/50 transition"
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-3.5 py-2 text-xs font-bold text-white transition"
          >
            <Plus size={14} />
            <span>Open Studio</span>
          </Link>
          <Link
            href="/ai-content-writer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 hover:bg-sky-500/25 px-3.5 py-2 text-xs font-bold text-sky-200 transition"
          >
            <FileText size={14} />
            <span>Write SEO Article</span>
          </Link>
        </div>
      </div>

      {!authenticated && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0B132B]/90 p-5">
          <div>
            <h3 className="text-base font-bold text-white">
              Choose How You Want to Start Today
            </h3>
            <p className="mt-1 text-xs text-slate-300 max-w-2xl">
              Launch the AI Content Writer with local IndexedDB saving, or sign in with Google
              to sync your sites and articles across My DIY Studio.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onSignIn && (
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 hover:bg-slate-100 transition"
              >
                {signingIn ? "Connecting Google…" : "Sign in with Google"}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-sky-500/30 bg-[#0B132B]/95 p-5">
        <div className="flex items-center gap-2 text-sky-300">
          <Sparkles size={16} />
          <span className="text-xs font-bold uppercase tracking-wider">
            Content Writer Studio
          </span>
        </div>
        <h4 className="mt-2 text-lg font-bold text-white">
          Write Authority Articles &amp; Section Infographics
        </h4>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
          Run multi-agent keyword research, Google SERP simulation, and
          exports in HTML, DOCX, PDF, and EPUB.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/ai-content-writer"
            className="rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400 transition"
          >
            Open AI Content Writer →
          </Link>
        </div>
      </div>

      {/* WRITER ARTICLES SECTION */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Saved Writer Studio Articles ({articles.length})
          </h3>
          <Link
            href="/ai-content-writer"
            className="text-xs font-semibold text-sky-300 hover:text-sky-200"
          >
            Open /ai-content-writer →
          </Link>
        </div>

        {articles.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 text-xs text-slate-300">
            No local articles in this browser yet. Open{" "}
            <Link
              href="/ai-content-writer"
              className="font-semibold text-sky-300 underline"
            >
              AI Content Writer Studio
            </Link>{" "}
            to draft your first article and sync it to any website.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {articles.slice(0, 9).map((article) => (
              <article
                key={article.projectId}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0B132B]/80 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-sky-300">
                      SEO {article.overallScore}/100
                    </span>
                    <span className="text-slate-400">
                      {article.wordCount} words
                    </span>
                  </div>
                  <h4 className="mt-2 line-clamp-2 text-sm font-bold text-white">
                    {article.projectTitle || "Untitled Article"}
                  </h4>
                  {article.primaryKeyword && (
                    <p className="mt-1 text-[11px] text-slate-400">
                      Keyword: {article.primaryKeyword}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-2.5">
                  <Link
                    href="/ai-content-writer"
                    className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/20 transition"
                  >
                    <FileText size={12} />
                    <span>Open in Writer</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
