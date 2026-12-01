"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Render, type Data } from "@puckeditor/core";
import { composableEditorConfig } from "./editor-config";
import { getComposableSiteBySlug } from "./local-composable-store";
import { ComposableSiteChrome } from "./registry";
import { sanitizePuckData, type ComposableSiteDocument } from "./schema";

export function LocalComposablePublicFallback({
  slug,
  pageSlug,
}: {
  slug: string;
  pageSlug: string;
}) {
  const [site, setSite] = useState<ComposableSiteDocument | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSite(getComposableSiteBySlug(slug));
    setReady(true);
  }, [slug]);

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white text-sm text-slate-600 dark:bg-[#0F1116] dark:text-slate-300">
        Loading site…
      </main>
    );
  }

  if (!site) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900 dark:bg-[#0F1116] dark:text-slate-100">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-[#14171D]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#3B5BDB] dark:text-[#60A5FA]">
            Composable Website Not Found
          </p>
          <h1 className="mt-2 text-2xl font-bold">
            This page has not been published yet
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Open the Composable Studio to create blocks and preview your site locally or publish it.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/ai-website-builder/custom/demo"
              className="rounded-lg bg-[#3B5BDB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#324EC2]"
            >
              Open Composable Demo Studio
            </Link>
            <Link
              href="/ai-website-builder"
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.06]"
            >
              Back to Website Builder
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const page =
    site.pages.find((candidate) => candidate.slug === pageSlug) ??
    site.pages[0];
  const safeData = sanitizePuckData(page.data);

  return (
    <ComposableSiteChrome site={site} activePageSlug={page.slug}>
      <Render config={composableEditorConfig} data={safeData as Data} />
    </ComposableSiteChrome>
  );
}
