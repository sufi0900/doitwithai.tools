"use client";

import React from "react";
import { ArrowRight, ExternalLink } from "lucide-react";

export type TemplatePreviewArchetype =
  | "multi-tool"
  | "single-tool"
  | "editorial-dark"
  | "editorial-light"
  | "warm-paper"
  | "bento-dark"
  | "cinema-3d";

export interface TemplateGalleryCardItem {
  id: string;
  name: string;
  categoryLabel: string;
  filterGroup: "tools" | "blogs" | "portfolios" | "saas-3d";
  summary: string;
  archetype: TemplatePreviewArchetype;
  useHref: string;
  demoHref: string;
}

function MiniWireframePreview({
  archetype,
}: {
  archetype: TemplatePreviewArchetype;
}) {
  if (archetype === "multi-tool") {
    return (
      <div className="flex h-full w-full flex-col bg-[#F8FAFC] dark:bg-[#0F1116]">
        <div className="bg-[#14171D] px-3.5 pt-3 pb-3.5">
          <div className="h-2 w-24 rounded bg-white/90" />
          <div className="mt-1.5 h-1.5 w-36 rounded bg-white/30" />
          <div className="mt-2.5 h-4 w-full rounded border border-white/15 bg-[#1B202A]" />
        </div>
        <div className="grid flex-1 grid-cols-3 gap-2 p-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-md border border-slate-200 bg-white p-2 dark:border-white/10 dark:bg-[#181C24]"
            >
              <div className="h-2.5 w-2.5 rounded bg-[#4F6BFF]/30" />
              <div className="mt-1.5 h-1.5 w-10 rounded bg-slate-700/70 dark:bg-slate-200/70" />
              <div className="mt-1 h-1 w-full rounded bg-slate-300 dark:bg-white/15" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (archetype === "single-tool") {
    return (
      <div className="flex h-full w-full flex-col bg-[#F8FAFC] dark:bg-[#0F1116]">
        <div className="bg-[#14171D] px-4 pt-3 pb-6">
          <div className="h-2 w-28 rounded bg-white/90" />
          <div className="mt-1.5 h-1.5 w-40 rounded bg-white/30" />
        </div>
        <div className="mx-3.5 -mt-4 flex-1 rounded-lg border border-slate-200 bg-white p-3 shadow-xs dark:border-white/10 dark:bg-[#181C24]">
          <div className="flex gap-1.5">
            <div className="h-2 w-12 rounded bg-slate-200 dark:bg-white/10" />
            <div className="h-2 w-12 rounded bg-slate-200 dark:bg-white/10" />
          </div>
          <div className="mt-2.5 h-5 w-full rounded border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-[#0F1116]" />
          <div className="mt-2 h-3.5 w-16 rounded bg-[#4F6BFF]" />
        </div>
        <div className="h-2.5" />
      </div>
    );
  }

  if (archetype === "warm-paper") {
    return (
      <div className="flex h-full w-full flex-col bg-[#F7F4EE] p-4 text-stone-800">
        <div className="flex items-center justify-between border-b border-stone-300/80 pb-2">
          <div className="h-2 w-14 rounded bg-stone-800" />
          <div className="flex gap-2">
            <div className="h-1.5 w-6 rounded bg-stone-400" />
            <div className="h-1.5 w-6 rounded bg-stone-400" />
          </div>
        </div>
        <div className="mt-3 grid flex-1 grid-cols-5 gap-3">
          <div className="col-span-3 space-y-1.5">
            <div className="h-3 w-4/5 rounded bg-stone-800" />
            <div className="h-3 w-3/5 rounded bg-stone-800" />
            <div className="mt-2 h-1.5 w-full rounded bg-stone-400/80" />
            <div className="h-1.5 w-4/5 rounded bg-stone-400/60" />
          </div>
          <div className="col-span-2 rounded border border-stone-300/80 bg-[#EFEAE0]" />
        </div>
      </div>
    );
  }

  if (archetype === "editorial-light") {
    return (
      <div className="flex h-full w-full flex-col bg-white p-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div className="h-2 w-16 rounded bg-slate-900" />
          <div className="h-3 w-12 rounded bg-[#3B5BDB]" />
        </div>
        <div className="mt-3 space-y-2">
          <div className="h-2.5 w-3/4 rounded bg-slate-900" />
          <div className="h-1.5 w-2/3 rounded bg-slate-400" />
        </div>
        <div className="mt-3 grid flex-1 grid-cols-2 gap-2">
          <div className="rounded border border-slate-200 bg-slate-50 p-2" />
          <div className="rounded border border-slate-200 bg-slate-50 p-2" />
        </div>
      </div>
    );
  }

  if (archetype === "bento-dark") {
    return (
      <div className="flex h-full w-full flex-col bg-[#0F1116] p-3.5">
        <div className="h-2 w-24 rounded bg-white/90" />
        <div className="mt-2.5 grid flex-1 grid-cols-3 gap-2">
          <div className="col-span-2 rounded-md border border-white/10 bg-[#181C24] p-2">
            <div className="h-2 w-16 rounded bg-[#4F6BFF]/70" />
            <div className="mt-1.5 h-1.5 w-full rounded bg-white/15" />
          </div>
          <div className="rounded-md border border-white/10 bg-[#181C24]" />
          <div className="rounded-md border border-white/10 bg-[#181C24]" />
          <div className="col-span-2 rounded-md border border-white/10 bg-[#181C24]" />
        </div>
      </div>
    );
  }

  if (archetype === "cinema-3d") {
    return (
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#10131A] p-4">
        <div className="h-1.5 w-16 rounded bg-white/30" />
        <div className="mx-auto my-auto h-12 w-24 rounded-full border border-white/20 bg-white/[0.04]" />
        <div className="flex items-center justify-between">
          <div className="h-2 w-24 rounded bg-white/85" />
          <div className="h-2 w-8 rounded bg-[#4F6BFF]" />
        </div>
      </div>
    );
  }

  // Default: editorial-dark (Linear / monochrome dark editorial)
  return (
    <div className="flex h-full w-full flex-col bg-[#14171D] p-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="h-2 w-16 rounded bg-white/90" />
        <div className="h-1.5 w-10 rounded bg-white/30" />
      </div>
      <div className="mt-3 space-y-1.5">
        <div className="h-2.5 w-3/4 rounded bg-white/90" />
        <div className="h-1.5 w-1/2 rounded bg-white/35" />
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
        <div className="h-7 rounded border border-white/10 bg-white/[0.04]" />
        <div className="h-7 rounded border border-white/10 bg-white/[0.04]" />
      </div>
    </div>
  );
}

/**
 * Phase W5 — Visual 16:10 Mini-Preview Template Card.
 * Replaces text-only template cards and 32 competing buttons with an instant
 * visual preview and quiet hover actions.
 */
export function TemplateMiniPreviewCard({
  item,
}: {
  item: TemplateGalleryCardItem;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#181C24] dark:hover:border-white/20">
      {/* 16:10 Visual Mini-Preview with quiet hover actions */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-slate-200 dark:border-white/[0.08]">
        <MiniWireframePreview archetype={item.archetype} />

        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-[#0F1116]/65 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
          <a
            href={item.useHref}
            className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#4F6BFF] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#3F5AEF]"
          >
            Use Template
            <ArrowRight className="h-3 w-3" />
          </a>
          <a
            href={item.demoHref}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/20 bg-[#14171D]/90 px-2.5 text-xs font-medium text-white transition-colors hover:bg-[#1E232E]"
          >
            Demo
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Clean 3-line card metadata */}
      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {item.categoryLabel}
        </span>
        <h3 className="mt-1 text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {item.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {item.summary}
        </p>

        {/* Mobile/touch accessible quiet footer links */}
        <div className="mt-3 flex items-center gap-3 pt-1 text-xs md:hidden">
          <a
            href={item.useHref}
            className="font-semibold text-[#3B5BDB] dark:text-[#8BA3FF]"
          >
            Use Template →
          </a>
          <a
            href={item.demoHref}
            className="text-slate-500 dark:text-slate-400"
          >
            Live Demo
          </a>
        </div>
      </div>
    </article>
  );
}
