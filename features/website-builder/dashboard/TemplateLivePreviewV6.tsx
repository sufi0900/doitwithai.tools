"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Monitor,
  Pencil,
  Smartphone,
  Tablet,
} from "lucide-react";
import { getTemplate } from "../domain/templates";
import { StudioResponsiveViewportFrame } from "../studio/StudioResponsiveViewportFrame";
import { TemplateDocumentCanvasV6 } from "./TemplateDocumentCanvasV6";
import { createTemplateDraftV6 } from "./website-projects-store-v6";
import { getCuratedTemplateBlueprintV6 } from "./curated-template-blueprints-v6";

export interface TemplateLivePreviewV6Props {
  templateSlug: string;
}

const TemplateStudioPreview = dynamic(
  () => import("../studio/portfolio-studio").then((module) => module.PortfolioStudio),
  { ssr: false, loading: () => <p className="p-4 text-sm">Loading template…</p> },
);

export function TemplateLivePreviewV6({
  templateSlug,
}: TemplateLivePreviewV6Props) {
  const router = useRouter();
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [storefrontPageId, setStorefrontPageId] = useState("home");
  const [isCloning, setIsCloning] = useState(false);
  const [cloneError, setCloneError] = useState("");

  const template = getTemplate(templateSlug);
  const storefront = templateSlug === "ecommerce-storefront"
    ? getCuratedTemplateBlueprintV6(templateSlug)
    : undefined;
  const displayName = template?.name || (storefront ? "E-Commerce Storefront" : templateSlug);

  const handleUseAndEditTemplate = () => {
    if (isCloning) return;
    setIsCloning(true);
    setCloneError("");
    try {
      const draft = createTemplateDraftV6({
        templateSlug,
        title: displayName,
        documentJson: storefront ? { ...storefront } : undefined,
      });
      router.push(`/studio/website-builder/draft/${draft.id}`);
    } catch (error) {
      setCloneError(error instanceof Error ? error.message : "Couldn’t create this draft.");
      setIsCloning(false);
    }
  };

  return (
    <div
      data-testid="v6-template-readonly-preview"
      className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-[#080B10] text-slate-100"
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
          onClick={handleUseAndEditTemplate}
          disabled={isCloning || (!template && !storefront)}
          data-testid="v6-use-and-edit-template-btn"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#3B5BDB] px-4 text-xs font-bold text-white transition hover:bg-[#324EC2] disabled:opacity-60"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>
            {isCloning ? "Creating Draft..." : "Use & Edit This Template"}
          </span>
        </button>
      </header>

      {cloneError && <p role="alert" className="px-4 py-2 text-sm text-rose-300">{cloneError}</p>}

      {/* Live Preview Stage */}
      <main className="flex flex-1 justify-center overflow-hidden bg-[#080B10] p-3 md:p-4">
        <div
          className="h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0B0E14] shadow-2xl transition-all duration-200"
        >
          {storefront ? (
            <StudioResponsiveViewportFrame device={viewport} themeMode="light">
              <TemplateDocumentCanvasV6
                doc={storefront}
                activePage={storefront.pages.find((page) => page.id === storefrontPageId) ?? storefront.pages[0]}
                presetId="editorial-paper"
                mode="light"
                onPageChange={setStorefrontPageId}
              />
            </StudioResponsiveViewportFrame>
          ) : template ? (
            <TemplateStudioPreview
              key={templateSlug}
              initialDocument={template.document}
              projectName={template.name}
              isDemoMode
              isEmbeddedPreview
              previewDevice={viewport}
            />
          ) : <p className="p-6 text-sm">This website template is no longer available.</p>}
        </div>
      </main>
    </div>
  );
}
