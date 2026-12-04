"use client";

import { ComposableSiteThemeScope } from "../composable/theme/ComposableSiteThemeScope";
import { MediaSlotField } from "../composable/media/MediaSlotField";
import { StorefrontTemplateHome } from "./StorefrontTemplateHome";
import type {
  TemplatePageV6,
  TemplateSiteDocumentV6,
} from "./curated-template-blueprints-v6";

interface TemplateDocumentCanvasV6Props {
  doc: TemplateSiteDocumentV6;
  activePage?: TemplatePageV6;
  presetId: string;
  mode: "light" | "dark";
  onPageChange: (id: string) => void;
  onChangeImage?: (id: string, url: string) => void;
}

export function TemplateDocumentCanvasV6({
  doc,
  activePage,
  presetId,
  mode,
  onPageChange,
  onChangeImage,
}: TemplateDocumentCanvasV6Props) {
  return (
    <ComposableSiteThemeScope presetId={presetId} mode={mode}>
      {/* Live Site Header */}
      <nav
        className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4"
        style={{
          backgroundColor: "var(--cw-bg)",
          borderColor: "var(--cw-border)",
          color: "var(--cw-text)",
        }}
      >
        <span className="text-sm font-bold">{doc.siteName}</span>
        <div className="flex flex-wrap gap-1.5">
          {doc.pages.map((p) => {
            const active = p.id === activePage?.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onPageChange(p.id)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                style={{
                  backgroundColor: active ? "var(--cw-accent)" : "transparent",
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

      {doc.templateSlug === "ecommerce-storefront" &&
      activePage?.id === "home" ? (
        <StorefrontTemplateHome
          page={activePage}
          onChangeImage={onChangeImage}
        />
      ) : (
        <>
          {/* Hero */}
          {activePage && (
            <section
              className="px-6 py-14 md:px-10"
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
                <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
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
          )}

          {/* Live Cards Grid with Direct Click-to-Replace Media */}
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
                  {activePage.cards.map((card) => (
                    <article
                      key={card.id}
                      className="overflow-hidden rounded-2xl p-3.5"
                      style={{
                        backgroundColor: "var(--cw-card)",
                        border: "1px solid var(--cw-border)",
                      }}
                    >
                      <MediaSlotField
                        src={card.imageUrl}
                        alt={card.title}
                        aspect="4:3"
                        presetFallbackId={
                          card.presetFallbackId || "minimal-watch"
                        }
                        onChangeImage={
                          onChangeImage
                            ? (url) => onChangeImage(card.id, url)
                            : undefined
                        }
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
                  ))}
                </div>
              </div>
            </section>
          )}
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
        {doc.siteName} · {doc.footerNote}
      </footer>
    </ComposableSiteThemeScope>
  );
}
