"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import { CreationFlow } from "@/features/website-builder/start/creation-flow";
import type { WebsiteTypeCategory } from "@/features/website-builder/domain/prompt-hydration-contract";

const VALID_TYPES = new Set<WebsiteTypeCategory>([
  "multi-tool",
  "single-tool",
  "portfolio",
  "blog-newsletter",
  "saas-startup",
]);

function StartWebsiteInner() {
  const { user, ready, signIn } = useWorkspace();
  const searchParams = useSearchParams();

  const initialPrompt = searchParams?.get("prompt") ?? "";
  const rawType = searchParams?.get("type") ?? "";
  const initialWebsiteType: WebsiteTypeCategory = VALID_TYPES.has(
    rawType as WebsiteTypeCategory,
  )
    ? (rawType as WebsiteTypeCategory)
    : "multi-tool";
  const initialTemplateId = searchParams?.get("template") ?? "auto";

  const metaName =
    (typeof user?.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name) ||
    (typeof user?.user_metadata?.name === "string" && user.user_metadata.name) ||
    user?.email?.split("@")[0] ||
    "";

  const suggestedName = metaName.trim().slice(0, 60);

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-6 text-slate-900 dark:bg-[#0F1116] dark:text-slate-100 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 text-xs font-medium dark:border-white/[0.08]">
          <Link
            href="/ai-website-builder/studio/demo"
            className="text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            Try live demo
          </Link>
          <Link
            href="/ai-website-builder"
            className="text-xs font-semibold tracking-wider text-slate-900 dark:text-white"
          >
            DOITWITHAI STUDIO
          </Link>
          {user ? (
            <Link
              href="/do-it-ai"
              className="text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              My workspace
            </Link>
          ) : (
            <button
              type="button"
              className="text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              onClick={() => void signIn()}
            >
              Sign in with Google
            </button>
          )}
        </header>

        <div className="mx-auto mt-8 mb-8 max-w-2xl text-center">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-slate-900 dark:text-white sm:text-3xl">
            Describe your website. Launch in 60 seconds.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Pick a website type, describe what you want in plain English, and
            we&apos;ll map your details into a clean, SEO-ready Studio prototype.
          </p>
        </div>

        {!ready ? (
          <div className="mx-auto max-w-2xl rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-white/[0.08] dark:bg-[#181C24]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Loading your DoItWithAI session…
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Checking workspace credentials.
            </p>
          </div>
        ) : (
          <CreationFlow
            authenticated={Boolean(user)}
            suggestedName={suggestedName}
            ownerId={user?.id ?? "guest"}
            initialPrompt={initialPrompt}
            initialWebsiteType={initialWebsiteType}
            initialTemplateId={initialTemplateId}
          />
        )}
      </div>
    </main>
  );
}

export default function StartWebsitePage() {
  return (
    <Suspense
      fallback={
        <main className="website-builder-scope flow-page wide">
          <div className="empty-projects">
            <h2>Loading website builder…</h2>
          </div>
        </main>
      }
    >
      <StartWebsiteInner />
    </Suspense>
  );
}
