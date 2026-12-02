import React, { type ReactNode } from "react";
import Link from "next/link";
import type { Config } from "@puckeditor/core";
import type { ComposablePuckData, ComposableSiteDocument } from "./schema";
import {
  layoutRenderComponents,
  type LayoutBlockComponents,
} from "./blocks/layout-blocks";
import {
  heroRenderComponents,
  type HeroBlockComponents,
} from "./blocks/hero-blocks";
import {
  marketingRenderComponents,
  type MarketingBlockComponents,
} from "./blocks/marketing-blocks";
import {
  toolRenderComponents,
  type ToolBlockComponents,
} from "./blocks/tool-blocks";
import {
  mediaRenderComponents,
  type MediaBlockComponents,
} from "./blocks/media-blocks";
import {
  dataRenderComponents,
  type DataBlockComponents,
} from "./blocks/data-blocks";
import {
  formRenderComponents,
  type FormBlockComponents,
} from "./blocks/form-blocks";
import {
  V4_LIGHTWEIGHT_RENDER_REGISTRY,
  ComposableSiteThemeScope,
  type V4RuntimeBlockTypeName,
} from "./v4-render-registry";

export { safeHref } from "./tokens";

export type ComposableBlockComponents = LayoutBlockComponents &
  HeroBlockComponents &
  MarketingBlockComponents &
  MediaBlockComponents &
  DataBlockComponents &
  FormBlockComponents &
  ToolBlockComponents &
  Record<V4RuntimeBlockTypeName, Record<string, unknown>>;

export const composableRenderConfig: Config<ComposableBlockComponents> = {
  components: {
    ...layoutRenderComponents,
    ...heroRenderComponents,
    ...marketingRenderComponents,
    ...mediaRenderComponents,
    ...dataRenderComponents,
    ...formRenderComponents,
    ...toolRenderComponents,
    ...(V4_LIGHTWEIGHT_RENDER_REGISTRY as unknown as Pick<
      Config<ComposableBlockComponents>["components"],
      V4RuntimeBlockTypeName
    >),
  },
};

export function ComposableBlocksRenderer({
  data,
}: {
  data: ComposablePuckData;
}) {
  return (
    <>
      {data.content.map((block, index) => {
        const entry = (
          composableRenderConfig.components as Record<
            string,
            { render?: (props: Record<string, unknown>) => ReactNode } | undefined
          >
        )[block.type];
        if (!entry?.render) return null;
        const blockId =
          typeof block.props?.id === "string" && block.props.id
            ? block.props.id
            : `${block.type}-${index}`;
        return (
          <React.Fragment key={blockId}>
            {entry.render({ ...(block.props || {}), id: blockId })}
          </React.Fragment>
        );
      })}
    </>
  );
}

function resolvePresetFromTheme(theme: ComposableSiteDocument["theme"]): string {
  if (theme.accent === "emerald") return "emerald-fintech";
  if (theme.accent === "indigo") return "indigo-studio";
  if (theme.surface === "warm-paper") return "editorial-paper";
  if (theme.mode === "dark" && theme.surface === "matte-dark") return "obsidian-noir";
  return "cobalt-slate";
}

export function ComposableSiteChrome({
  site,
  activePageSlug,
  hideDefaultHeader = false,
  hideDefaultFooter = false,
  children,
}: {
  site: ComposableSiteDocument;
  activePageSlug: string;
  hideDefaultHeader?: boolean;
  hideDefaultFooter?: boolean;
  children: ReactNode;
}) {
  const isDark = site.theme.mode === "dark";
  const presetId = resolvePresetFromTheme(site.theme);

  return (
    <ComposableSiteThemeScope
      presetId={presetId}
      mode={isDark ? "dark" : "light"}
    >
      <div data-composable-site={site.slug}>
      {!hideDefaultHeader ? (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-white/[0.08] dark:bg-[#14171D]/95">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
            <Link
              href={`/c/${site.slug}`}
              className="flex min-w-0 flex-1 items-center gap-2 text-sm font-bold tracking-tight sm:gap-2.5 sm:text-base"
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B5BDB] text-xs font-extrabold text-white">
                {site.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="truncate">{site.name}</span>
            </Link>

            <nav
              aria-label="Composable site pages"
              className="flex max-w-[65%] shrink-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:max-w-none sm:gap-2"
            >
              {site.pages.map((page) => {
                const href =
                  page.slug === "home"
                    ? `/c/${site.slug}`
                    : `/c/${site.slug}/${page.slug}`;
                const active = page.slug === activePageSlug;
                return (
                  <Link
                    key={page.slug}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                      active
                        ? "bg-slate-100 text-slate-950 dark:bg-white/10 dark:text-white"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    }`}
                  >
                    {page.title}
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>
      ) : null}

      <div className="min-h-[calc(100vh-9rem)]">{children}</div>

      {!hideDefaultFooter ? (
        <footer className="border-t border-slate-200 bg-slate-50 px-4 py-8 text-xs text-slate-500 dark:border-white/[0.08] dark:bg-[#11141B] dark:text-slate-400 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
            <span>
              {site.name} · Built with DoItWithAI Composable Engine
            </span>
            <div className="flex items-center gap-4">
              <Link
                href={`/ai-website-builder/custom/${site.projectId}`}
                className="font-medium text-slate-700 hover:underline dark:text-slate-300"
              >
                Edit in Studio
              </Link>
              <Link
                href="/ai-website-builder"
                className="hover:underline"
              >
                DoItWithAI Builder
              </Link>
            </div>
          </div>
        </footer>
      ) : null}
      </div>
    </ComposableSiteThemeScope>
  );
}
