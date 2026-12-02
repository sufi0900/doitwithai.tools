"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ComposableSiteThemeScope } from "../composable/theme/ComposableSiteThemeScope";
import { CURATED_MEDIA_PRESETS_V5 } from "../composable/media/MediaSlotField";
import {
  V4_UNIFIED_BLOCK_REGISTRY,
  renderV4BlockSafe,
} from "../composable/v4-unified-extension";
import { ECOMMERCE_MEDIA_BLOCKS_V5 } from "../composable/blocks/ecommerce-media-blocks";
import type { BlueprintPageSpec } from "../composable/blueprints/pro-industry-blueprints-v4";
import {
  listWebsiteProjectsV6,
  type WebsiteProjectRecordV6,
} from "./website-projects-store-v6";
import type { TemplateSiteDocumentV6 } from "./curated-template-blueprints-v6";

export interface PublishedSiteRendererV6Props {
  publicSlug: string;
}

/**
 * Public Live Website Renderer (V6 Phase 6):
 * Serves published sites at /sites/[publicSlug] for BOTH Pathway 1 (Template)
 * and Pathway 2 (Visual Drag & Drop) with zero editor chrome.
 */
export function PublishedSiteRendererV6({
  publicSlug,
}: PublishedSiteRendererV6Props) {
  const [project, setProject] = useState<WebsiteProjectRecordV6 | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [activePageId, setActivePageId] = useState<string>("home");

  useEffect(() => {
    const found =
      listWebsiteProjectsV6().find(
        (p) => p.status === "published" && p.publicSlug === publicSlug,
      ) || null;
    setProject(found);
    if (found) {
      const doc = found.documentJson as { pages?: Array<{ id: string }> };
      if (Array.isArray(doc?.pages) && doc.pages[0]?.id) {
        setActivePageId(doc.pages[0].id);
      }
    }
    setLoaded(true);
  }, [publicSlug]);

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080B10] text-xs text-slate-400">
        Loading published website...
      </div>
    );
  }

  if (!project) {
    return (
      <div
        data-testid="v6-published-not-found"
        className="flex min-h-screen flex-col items-center justify-center bg-[#080B10] px-6 text-center text-slate-100"
      >
        <h1 className="text-xl font-bold text-white">Site not published yet</h1>
        <p className="mt-2 max-w-md text-xs text-slate-400">
          No published site was found at <code className="font-mono text-sky-300">/sites/{publicSlug}</code>. Publish your draft inside Website Studio to make it live.
        </p>
        <Link
          href="/studio/website-builder"
          className="mt-5 rounded-xl bg-[#3B5BDB] px-4 py-2 text-xs font-bold text-white hover:bg-[#324EC2]"
        >
          Open Website Builder Dashboard
        </Link>
      </div>
    );
  }

  // Pathway 1: Published Curated Template Site
  if (project.builderMode === "template") {
    const doc = project.documentJson as unknown as TemplateSiteDocumentV6;
    const pages = Array.isArray(doc?.pages) ? doc.pages : [];
    const activePage = pages.find((p) => p.id === activePageId) || pages[0];

    return (
      <div data-testid="v6-published-site-live" className="min-h-screen">
        <ComposableSiteThemeScope
          presetId={project.themePresetId}
          mode={project.themeMode}
        >
          <nav
            className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4"
            style={{
              backgroundColor: "var(--cw-bg)",
              borderColor: "var(--cw-border)",
              color: "var(--cw-text)",
            }}
          >
            <span className="text-base font-bold">{doc.siteName || project.title}</span>
            <div className="flex flex-wrap gap-1.5">
              {pages.map((p) => {
                const active = p.id === activePage?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePageId(p.id)}
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                    style={{
                      backgroundColor: active ? "var(--cw-accent)" : "transparent",
                      color: active ? "var(--cw-accent-fg)" : "var(--cw-text-muted)",
                    }}
                  >
                    {p.navLabel}
                  </button>
                );
              })}
            </div>
          </nav>

          {activePage && (
            <>
              <section
                className="px-6 py-16 md:px-10"
                style={{ backgroundColor: "var(--cw-bg)", color: "var(--cw-text)" }}
              >
                <div className="mx-auto max-w-5xl">
                  <span
                    className="inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: "var(--cw-surface-alt)",
                      color: "var(--cw-accent-text)",
                      border: "1px solid var(--cw-border)",
                    }}
                  >
                    {activePage.heroEyebrow}
                  </span>
                  <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">
                    {activePage.heroTitle}
                  </h1>
                  <p
                    className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-base"
                    style={{ color: "var(--cw-text-muted)" }}
                  >
                    {activePage.heroSubtitle}
                  </p>
                  <span
                    className="mt-6 inline-flex rounded-xl px-5 py-2.5 text-xs font-bold"
                    style={{
                      backgroundColor: "var(--cw-accent)",
                      color: "var(--cw-accent-fg)",
                    }}
                  >
                    {activePage.primaryCtaLabel}
                  </span>
                </div>
              </section>

              <section
                className="px-6 py-14 md:px-10"
                style={{
                  backgroundColor: "var(--cw-surface-alt)",
                  color: "var(--cw-text)",
                }}
              >
                <div className="mx-auto max-w-5xl">
                  <h2 className="text-xl font-bold">{activePage.cardsHeading}</h2>
                  <div className="mt-6 grid grid-cols-1 gap-6 @[640px]/site:grid-cols-2 @[920px]/site:grid-cols-3">
                    {activePage.cards.map((card) => {
                      const img =
                        card.imageUrl ||
                        CURATED_MEDIA_PRESETS_V5.find(
                          (pr) => pr.id === card.presetFallbackId,
                        )?.url ||
                        CURATED_MEDIA_PRESETS_V5[0].url;
                      return (
                        <article
                          key={card.id}
                          className="overflow-hidden rounded-2xl p-4"
                          style={{
                            backgroundColor: "var(--cw-card)",
                            border: "1px solid var(--cw-border)",
                          }}
                        >
                          <img
                            src={img}
                            alt={card.title}
                            className="aspect-[16/10] w-full rounded-xl object-cover"
                          />
                          <div className="mt-3 flex items-center justify-between gap-2">
                            {card.badge && (
                              <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                                style={{
                                  backgroundColor: "var(--cw-surface-alt)",
                                  color: "var(--cw-accent-text)",
                                }}
                              >
                                {card.badge}
                              </span>
                            )}
                            {card.price && (
                              <span className="font-mono text-xs font-bold">
                                {card.price}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 text-sm font-bold">{card.title}</h3>
                          <p
                            className="mt-1 text-xs leading-relaxed"
                            style={{ color: "var(--cw-text-muted)" }}
                          >
                            {card.description}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </section>
            </>
          )}

          <footer
            className="border-t px-6 py-6 text-center text-xs"
            style={{
              backgroundColor: "var(--cw-bg)",
              borderColor: "var(--cw-border)",
              color: "var(--cw-text-muted)",
            }}
          >
            {doc.siteName || project.title} · {doc.footerNote || "Published live"}
          </footer>
        </ComposableSiteThemeScope>
      </div>
    );
  }

  // Pathway 2: Published Visual Drag & Drop Site
  const visualDoc = project.documentJson as {
    siteName?: string;
    pages?: BlueprintPageSpec[];
  };
  const visualPages = Array.isArray(visualDoc?.pages) ? visualDoc.pages : [];
  const activeVisualPage =
    visualPages.find((p) => p.id === activePageId) || visualPages[0];

  return (
    <div data-testid="v6-published-site-live" className="min-h-screen">
      <ComposableSiteThemeScope
        presetId={project.themePresetId}
        mode={project.themeMode}
      >
        {visualPages.length > 1 && (
          <nav
            className="flex flex-wrap items-center justify-center gap-2 border-b px-4 py-2.5 text-xs"
            style={{
              backgroundColor: "var(--cw-surface-alt)",
              borderColor: "var(--cw-border)",
              color: "var(--cw-text)",
            }}
          >
            {visualPages.map((p) => {
              const active = p.id === activeVisualPage?.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePageId(p.id)}
                  className="rounded-lg px-3 py-1 font-semibold transition"
                  style={{
                    backgroundColor: active ? "var(--cw-accent)" : "transparent",
                    color: active ? "var(--cw-accent-fg)" : "var(--cw-text-muted)",
                  }}
                >
                  {p.navLabel}
                </button>
              );
            })}
          </nav>
        )}

        {activeVisualPage?.blocks.map((block) => {
          const V5EcomComponent = (
            ECOMMERCE_MEDIA_BLOCKS_V5 as Record<
              string,
              React.ComponentType<Record<string, unknown>> | undefined
            >
          )[block.type];
          const hasV4Block = block.type in V4_UNIFIED_BLOCK_REGISTRY;

          return (
            <div key={block.id}>
              {V5EcomComponent ? (
                <V5EcomComponent
                  {...block.props}
                  themePresetId={project.themePresetId}
                  themeMode={project.themeMode}
                />
              ) : hasV4Block ? (
                renderV4BlockSafe(block.type, {
                  ...block.props,
                  themePresetId: project.themePresetId,
                  themeMode: project.themeMode,
                })
              ) : null}
            </div>
          );
        })}
      </ComposableSiteThemeScope>
    </div>
  );
}
