"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Monitor,
  Moon,
  Pencil,
  Smartphone,
  Sun,
  Tablet,
} from "lucide-react";
import { ComposableSiteThemeScope } from "../composable/theme/ComposableSiteThemeScope";
import { CURATED_MEDIA_PRESETS_V5 } from "../composable/media/MediaSlotField";
import {
  CURATED_TEMPLATES_V6,
  createTemplateDraftV6,
} from "./website-projects-store-v6";
import { getCuratedTemplateBlueprintV6 } from "./curated-template-blueprints-v6";

export interface TemplateLivePreviewV6Props {
  templateSlug: string;
}

const VIEWPORT_WIDTHS = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
} as const;

/**
 * Fixed-URL Read-Only Template Preview (V6 Phase 3):
 * - Zero studio chrome open.
 * - Zero draft created while previewing.
 * - Clicking "Use & Edit This Template" clones into a Dashboard Draft and navigates to /edit/[draftId].
 */
export function TemplateLivePreviewV6({
  templateSlug,
}: TemplateLivePreviewV6Props) {
  const router = useRouter();
  const meta = useMemo(
    () =>
      CURATED_TEMPLATES_V6.find((t) => t.slug === templateSlug) ||
      CURATED_TEMPLATES_V6[0],
    [templateSlug],
  );
  const blueprint = useMemo(
    () => getCuratedTemplateBlueprintV6(meta.slug),
    [meta.slug],
  );

  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [mode, setMode] = useState<"light" | "dark">(meta.defaultThemeMode);
  const [activePageId, setActivePageId] = useState(blueprint.pages[0]?.id || "home");
  const [isCloning, setIsCloning] = useState(false);

  const activePage =
    blueprint.pages.find((p) => p.id === activePageId) || blueprint.pages[0];

  const handleUseAndEditTemplate = () => {
    if (isCloning) return;
    setIsCloning(true);
    const draft = createTemplateDraftV6({
      templateSlug: meta.slug,
      title: blueprint.siteName,
      documentJson: blueprint as unknown as Record<string, unknown>,
    });
    router.push(`/studio/website-builder/edit/${draft.id}`);
  };

  return (
    <div
      data-testid="v6-template-readonly-preview"
      className="flex min-h-screen flex-col bg-[#080B10] text-slate-100"
    >
      {/* Slim 52px Read-Only Preview Bar */}
      <header className="sticky top-0 z-40 flex h-[52px] items-center justify-between gap-3 border-b border-white/[0.08] bg-[#10141D] px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/studio/website-builder/templates"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Templates</span>
          </Link>
          <span className="text-slate-600">/</span>
          <span className="truncate text-xs font-bold text-white">
            {meta.name}
          </span>
          <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-400 md:inline">
            Read-Only Preview
          </span>
        </div>

        {/* Center Viewport & Light/Dark Controls */}
        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center rounded-lg border border-white/10 bg-[#0B0E14] p-0.5">
            {(
              [
                { id: "desktop", label: "Desktop", Icon: Monitor },
                { id: "tablet", label: "Tablet", Icon: Tablet },
                { id: "mobile", label: "Mobile", Icon: Smartphone },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setViewport(id)}
                aria-pressed={viewport === id}
                title={label}
                className={`inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-semibold transition ${
                  viewport === id
                    ? "bg-[#3B5BDB] text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMode((m) => (m === "dark" ? "light" : "dark"))}
            title="Preview Light / Dark Mode"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 text-[11px] font-semibold text-slate-200 hover:bg-white/[0.08]"
          >
            {mode === "dark" ? (
              <Moon className="h-3.5 w-3.5 text-sky-400" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            )}
            <span className="hidden sm:inline">
              {mode === "dark" ? "Dark" : "Light"}
            </span>
          </button>
        </div>

        {/* Right Primary CTA — Only Action That Creates a Draft */}
        <button
          type="button"
          data-testid="v6-use-and-edit-template-btn"
          disabled={isCloning}
          onClick={handleUseAndEditTemplate}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 text-xs font-bold text-white transition hover:bg-[#324EC2] disabled:opacity-50"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>{isCloning ? "Creating Draft..." : "Use & Edit This Template"}</span>
        </button>
      </header>

      {/* Live Preview Stage */}
      <main className="flex flex-1 justify-center overflow-y-auto p-4 md:p-6">
        <div
          className="h-fit overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-all duration-200"
          style={{ width: VIEWPORT_WIDTHS[viewport], maxWidth: "100%" }}
        >
          <ComposableSiteThemeScope
            presetId={meta.defaultThemePresetId}
            mode={mode}
          >
            {/* Simulated Site Navigation */}
            <nav
              className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4"
              style={{
                backgroundColor: "var(--cw-bg)",
                borderColor: "var(--cw-border)",
                color: "var(--cw-text)",
              }}
            >
              <span className="text-sm font-bold tracking-tight">
                {blueprint.siteName}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {blueprint.pages.map((p) => {
                  const active = p.id === activePage?.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePageId(p.id)}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                      style={{
                        backgroundColor: active
                          ? "var(--cw-accent)"
                          : "transparent",
                        color: active
                          ? "var(--cw-accent-fg)"
                          : "var(--cw-text-muted)",
                      }}
                    >
                      {p.navLabel}
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Hero */}
            {activePage && (
              <section
                className="px-6 py-14 md:px-10 md:py-16"
                style={{
                  backgroundColor: "var(--cw-bg)",
                  color: "var(--cw-text)",
                }}
              >
                <div className="mx-auto max-w-4xl">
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
                  <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                    {activePage.heroTitle}
                  </h1>
                  <p
                    className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-base"
                    style={{ color: "var(--cw-text-muted)" }}
                  >
                    {activePage.heroSubtitle}
                  </p>
                  <button
                    type="button"
                    onClick={handleUseAndEditTemplate}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition hover:opacity-90"
                    style={{
                      backgroundColor: "var(--cw-accent)",
                      color: "var(--cw-accent-fg)",
                    }}
                  >
                    <span>{activePage.primaryCtaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </section>
            )}

            {/* Cards Section */}
            {activePage && (
              <section
                className="px-6 py-12 md:px-10"
                style={{
                  backgroundColor: "var(--cw-surface-alt)",
                  color: "var(--cw-text)",
                }}
              >
                <div className="mx-auto max-w-5xl">
                  <h2 className="text-lg font-bold">{activePage.cardsHeading}</h2>
                  <div className="mt-5 grid grid-cols-1 gap-5 @[640px]/site:grid-cols-2 @[920px]/site:grid-cols-3">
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
                          className="overflow-hidden rounded-2xl p-3.5"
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
            )}

            {/* Footer */}
            <footer
              className="border-t px-6 py-6 text-center text-xs"
              style={{
                backgroundColor: "var(--cw-bg)",
                borderColor: "var(--cw-border)",
                color: "var(--cw-text-muted)",
              }}
            >
              {blueprint.siteName} · {blueprint.footerNote}
            </footer>
          </ComposableSiteThemeScope>
        </div>
      </main>
    </div>
  );
}
