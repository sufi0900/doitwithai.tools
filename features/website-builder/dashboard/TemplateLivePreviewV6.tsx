"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Monitor,
  Pencil,
  Smartphone,
  Tablet,
} from "lucide-react";
import { FLAGSHIP_TEMPLATE_GALLERY } from "../start/WebsiteBuilderFlagshipLanding";
import { ComposableSiteThemeScope } from "../composable/theme/ComposableSiteThemeScope";
import {
  EcommerceProductGridBlock,
  FeaturedProductSpotlightBlock,
  HeroSplitMediaBlock,
  ImageBentoGalleryBlock,
} from "../composable/blocks/ecommerce-media-blocks";
import { createTemplateDraftV6 } from "./website-projects-store-v6";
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
 * Fixed-URL Read-Only Live Template Preview (V6):
 * - For all 12 real flagship templates (doitwithai-flagship, micro-saas-launchpad,
 *   authority-niche-blog, olive-editorial, creator-newsletter, founder-authority,
 *   consultant-agency, rose-creative, executive-editorial, midnight-bento,
 *   small-business-startup, cinematic-orbit-3d), renders the ACTUAL production
 *   template preview inside the responsive viewport frame (zero generic wireframe!).
 * - For ecommerce-storefront, renders the real interactive E-Commerce block suite.
 * - Zero draft is created until the user explicitly clicks "Use & Edit This Template".
 */
export function TemplateLivePreviewV6({
  templateSlug,
}: TemplateLivePreviewV6Props) {
  const router = useRouter();
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [isCloning, setIsCloning] = useState(false);

  const flagshipTemplate = useMemo(
    () => FLAGSHIP_TEMPLATE_GALLERY.find((t) => t.id === templateSlug) || null,
    [templateSlug],
  );

  const isEcommerce = templateSlug === "ecommerce-storefront";
  const displayName =
    flagshipTemplate?.name ||
    (isEcommerce ? "E-Commerce Storefront" : templateSlug);

  const handleUseAndEditTemplate = () => {
    if (isCloning) return;
    setIsCloning(true);
    const blueprint = getCuratedTemplateBlueprintV6(templateSlug);
    const draft = createTemplateDraftV6({
      templateSlug,
      title: displayName,
      documentJson: {
        ...blueprint,
        siteName: displayName,
      } as unknown as Record<string, unknown>,
    });
    router.push(`/studio/website-builder/edit/${draft.id}`);
  };

  return (
    <div
      data-testid="v6-template-readonly-preview"
      className="flex h-screen flex-col overflow-hidden bg-[#080B10] text-slate-100"
    >
      {/* Slim 52px Read-Only Preview Bar */}
      <header className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#10141D] px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/studio/website-builder/templates"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">All Templates</span>
          </Link>
          <span className="text-slate-600">/</span>
          <span className="truncate text-xs font-bold text-white">
            {displayName}
          </span>
          <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-400 md:inline">
            Live Read-Only Preview
          </span>
        </div>

        {/* Center Responsive Viewport Switcher */}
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
      <main className="flex flex-1 justify-center overflow-hidden bg-[#080B10] p-3 md:p-4">
        <div
          className="h-full overflow-hidden rounded-2xl border border-white/10 bg-[#0B0E14] shadow-2xl transition-all duration-200"
          style={{ width: VIEWPORT_WIDTHS[viewport], maxWidth: "100%" }}
        >
          {isEcommerce ? (
            <div className="h-full overflow-y-auto">
              <ComposableSiteThemeScope presetId="editorial-paper" mode="light">
                <HeroSplitMediaBlock
                  eyebrow="E-COMMERCE STOREFRONT"
                  heading="Atelier Everyday Goods — Engineered for daily carry."
                  subheading="Preview interactive category filters, product variants, and the slide-over cart drawer."
                  primaryCtaLabel="Shop Collection"
                  secondaryCtaLabel="Flagship Edition"
                />
                <EcommerceProductGridBlock />
                <FeaturedProductSpotlightBlock />
                <ImageBentoGalleryBlock />
              </ComposableSiteThemeScope>
            </div>
          ) : (
            <iframe
              key={templateSlug}
              title={`Live Preview: ${displayName}`}
              src={`/ai-website-builder/studio/demo?template=${encodeURIComponent(
                flagshipTemplate?.id || templateSlug,
              )}`}
              className="h-full w-full border-0 bg-white"
            />
          )}
        </div>
      </main>
    </div>
  );
}
