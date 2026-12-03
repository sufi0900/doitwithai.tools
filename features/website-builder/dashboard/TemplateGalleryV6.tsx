"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, LayoutTemplate } from "lucide-react";
import { FLAGSHIP_TEMPLATE_GALLERY } from "../start/WebsiteBuilderFlagshipLanding";
import type { TemplateGalleryCardItem } from "../start/TemplateMiniPreviewCard";

const ALL_DASHBOARD_TEMPLATES: TemplateGalleryCardItem[] = [
  ...FLAGSHIP_TEMPLATE_GALLERY,
  {
    id: "ecommerce-storefront",
    name: "E-Commerce Storefront",
    categoryLabel: "E-Commerce",
    filterGroup: "saas-3d",
    summary:
      "Curated online store with split media hero, interactive product grid, category filters, and live slide-over cart drawer.",
    archetype: "warm-paper",
    useHref: "/studio/website-builder/templates/ecommerce-storefront",
    demoHref: "/studio/website-builder/templates/ecommerce-storefront",
  },
];

const FILTER_TABS = [
  { id: "all", label: "All Templates" },
  { id: "tools", label: "Tool Websites" },
  { id: "blogs", label: "Blogs & SEO" },
  { id: "portfolios", label: "Portfolios" },
  { id: "saas-3d", label: "SaaS, 3D & E-Commerce" },
] as const;

/**
 * Dashboard Template Gallery (V6):
 * Displays ALL 12 real existing flagship templates from FLAGSHIP_TEMPLATE_GALLERY
 * plus the new E-Commerce Storefront — opening each template's real live preview
 * at a fixed URL (/studio/website-builder/templates/[templateSlug]) without creating a draft.
 */
export function TemplateGalleryV6() {
  const [activeFilter, setActiveFilter] = useState<
    "all" | "tools" | "blogs" | "portfolios" | "saas-3d"
  >("all");

  const visibleTemplates = useMemo(() => {
    if (activeFilter === "all") return ALL_DASHBOARD_TEMPLATES;
    return ALL_DASHBOARD_TEMPLATES.filter((t) => t.filterGroup === activeFilter);
  }, [activeFilter]);

  return (
    <div
      data-testid="v6-template-gallery"
      className="mx-auto max-w-6xl px-4 py-8 text-slate-100 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <Link
            href="/studio/website-builder"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to My Websites</span>
          </Link>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white">
            All Website Templates ({ALL_DASHBOARD_TEMPLATES.length})
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Preview any real Multi-Tool, Single-Tool, Blog, Portfolio, 3D, SaaS, or E-Commerce template live first — no draft is created until you click{" "}
            <strong className="text-slate-200">Use &amp; Edit This Template</strong>.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#10141D] px-3 py-1.5 text-xs font-semibold text-slate-300">
          <LayoutTemplate className="h-3.5 w-3.5 text-sky-400" />
          <span>{ALL_DASHBOARD_TEMPLATES.length} Real Templates</span>
        </span>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = tab.id === activeFilter;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-sky-500 bg-[#3B5BDB] text-white"
                  : "border-white/10 bg-[#10141D] text-slate-300 hover:border-white/25 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Real Templates Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visibleTemplates.map((tpl) => (
          <article
            key={tpl.id}
            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#10141D] p-5 transition hover:border-sky-500/50"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-sky-300">
                  {tpl.categoryLabel}
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  {tpl.archetype}
                </span>
              </div>

              <h2 className="mt-3 text-base font-bold text-white">{tpl.name}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {tpl.summary}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3.5">
              <span className="truncate font-mono text-[10px] text-slate-500">
                /templates/{tpl.id}
              </span>
              <Link
                href={`/studio/website-builder/templates/${tpl.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B5BDB] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#324EC2]"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Live Preview</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
