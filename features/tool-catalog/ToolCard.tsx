import Link from "next/link";
import { ToolActions } from "../tools-workspace/ToolActions";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { toolPath, type CatalogTool } from "./catalog";
import { getTopicMeta } from "./discovery";
import { getRelevantToolGuide, getRelevantToolPrompt } from "./tool-relevance";
import { PlatformBrandIcon } from "../tool-ui/PlatformBrandIcon";

export default function ToolCard({
  tool,
  headingLevel = 2,
  homepage = false,
  workspace = false,
  list = false,
}: {
  tool: CatalogTool;
  headingLevel?: 2 | 3;
  homepage?: boolean;
  workspace?: boolean;
  list?: boolean;
}) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const primaryTopic = tool.topics?.[0] ? getTopicMeta(tool.topics[0]) : null;
  const disciplineLabel = primaryTopic?.shortName || tool.kind;
  const workflowBadge = tool.kind ? tool.kind.toUpperCase() : "AI-ASSISTED";
  const tags = (tool.tags ?? []).slice(0, 3);
  const relevantGuide = getRelevantToolGuide(tool);
  const relevantPrompt = getRelevantToolPrompt(tool);

  if (list) {
    return (
      <article
        data-tool-slug={tool.slug}
        className={`${workspace ? "workspace-topic-card" : ""} group relative grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 transition hover:bg-slate-50/90 dark:hover:bg-slate-800/40 sm:grid-cols-[minmax(0,1fr)_160px_auto] sm:gap-4`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            data-topic-icon
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-slate-200/80 bg-slate-50 dark:border-slate-700/80 dark:bg-slate-800/80"
          >
            <PlatformBrandIcon slug={tool.slug} size={17} />
          </div>
          <div className="min-w-0 flex-1">
            <Heading className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Link
                prefetch={false}
                href={toolPath(tool.slug)}
                className="rounded transition after:absolute after:inset-0 group-hover:text-[#4A6CF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5271FF] dark:group-hover:text-[#93B4FF]"
              >
                {tool.name}
              </Link>
            </Heading>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {tool.description}
            </p>
          </div>
        </div>
        <span className="hidden truncate text-xs font-medium text-slate-500 dark:text-slate-400 sm:block">
          {disciplineLabel}
        </span>
        <div className="flex shrink-0 items-center justify-end gap-2">
          {workspace && (
            <div className="relative z-10 shrink-0">
              <ToolActions id={tool.id} compact />
            </div>
          )}
          <span
            data-open-tool
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition group-hover:text-[#4A6CF7] dark:text-slate-400 dark:group-hover:text-[#93B4FF]"
          >
            Open
            <ArrowRight
              aria-hidden
              className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 motion-reduce:transform-none"
            />
          </span>
        </div>
      </article>
    );
  }

  return (
    <article
      data-tool-slug={tool.slug}
      className={`${workspace ? "workspace-topic-card" : ""} ${
        homepage ? "home-tool-card" : ""
      } group relative flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#5271FF]/45 hover:shadow-lg hover:shadow-[#5271FF]/5 dark:border-slate-800/90 dark:bg-[#111827] dark:hover:border-[#5271FF]/50 dark:hover:bg-[#141d31]`}
    >
      {/* Top Row: Brand Icon + Category Badge + Workflow Badge */}
      <div className="flex items-start justify-between gap-2.5">
        <div
          data-topic-icon
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200/80 bg-slate-50 dark:border-slate-700/70 dark:bg-slate-800/80"
        >
          <PlatformBrandIcon slug={tool.slug} size={22} />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <span className="rounded-md border border-[#5271FF]/25 bg-[#5271FF]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4A6CF7] dark:border-[#5271FF]/35 dark:bg-[#5271FF]/15 dark:text-[#AEBBFF]">
            {disciplineLabel}
          </span>
          <span className="rounded-md border border-slate-200 bg-slate-100/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/90 dark:text-slate-300">
            {workflowBadge}
          </span>
        </div>
      </div>

      {/* Title & Description */}
      <Heading className="mt-4 text-base font-bold leading-snug tracking-tight text-slate-900 dark:text-white">
        <Link
          prefetch={false}
          href={toolPath(tool.slug)}
          className="rounded transition group-hover:text-[#4A6CF7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5271FF] dark:group-hover:text-[#93B4FF]"
        >
          {tool.name}
        </Link>
      </Heading>

      <p className="mt-2 line-clamp-3 flex-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
        {tool.description}
      </p>

      {/* Hashtag Pills */}
      {tags.length > 0 && (
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Primary Open Tool CTA */}
      <div className="mt-4">
        <Link
          prefetch={false}
          href={toolPath(tool.slug)}
          data-open-tool
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#5271FF] px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-[#5271FF]/25 transition hover:bg-[#415ee6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5271FF] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          <span>Open tool</span>
          <ArrowRight
            aria-hidden
            className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 motion-reduce:transform-none"
          />
        </Link>
      </div>

      {/* Engagement & Proof Row: Save + Likes + Live Runs Counter */}
      {workspace && (
        <div className="mt-3">
          <ToolActions id={tool.id} />
        </div>
      )}

      {/* Conditional Footer: Category + Verified Relevant Guide / Prompts (hidden when none match) */}
      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800/80">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {disciplineLabel}
          </span>

          {(relevantGuide || relevantPrompt) && (
            <div className="flex flex-wrap items-center gap-3">
              {relevantGuide && (
                <Link
                  prefetch={false}
                  href={relevantGuide.href}
                  title={relevantGuide.title}
                  className="inline-flex items-center gap-1 font-semibold text-slate-600 transition hover:text-[#4A6CF7] dark:text-slate-300 dark:hover:text-[#93B4FF]"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#5271FF] dark:text-[#93B4FF]" aria-hidden="true" />
                  <span>{relevantGuide.label}</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}

              {relevantPrompt && (
                <Link
                  prefetch={false}
                  href={relevantPrompt.href}
                  title={relevantPrompt.title}
                  className="inline-flex items-center gap-1 font-semibold text-slate-600 transition hover:text-[#4A6CF7] dark:text-slate-300 dark:hover:text-[#93B4FF]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                  <span>{relevantPrompt.label}</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
