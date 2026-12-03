"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Box, Eye, LayoutTemplate } from "lucide-react";
import { TEMPLATE_CONTRACTS } from "../domain/template-contracts";

interface DashboardTemplateCard {
  id: string;
  name: string;
  categoryLabel: string;
  filterGroup: "tools" | "blogs" | "portfolios" | "business-ecom";
  mode: "2d" | "3d";
  summary: string;
  audience: string;
}

function classifyTemplateFilterGroup(tpl: {
  id: string;
  category: string;
  categoryLabel: string;
  mode: "2d" | "3d";
}): DashboardTemplateCard["filterGroup"] {
  const hay = `${tpl.id} ${tpl.category} ${tpl.categoryLabel}`.toLowerCase();
  if (
    tpl.id === "doitwithai-flagship" ||
    tpl.id === "micro-saas-launchpad" ||
    hay.includes("tool") ||
    hay.includes("saas")
  ) {
    return "tools";
  }
  if (
    hay.includes("blog") ||
    hay.includes("editorial") ||
    hay.includes("newsletter") ||
    hay.includes("journal")
  ) {
    return "blogs";
  }
  if (
    tpl.mode === "3d" ||
    hay.includes("portfolio") ||
    hay.includes("orbit") ||
    hay.includes("kinetic") ||
    hay.includes("founder") ||
    hay.includes("personal") ||
    hay.includes("creative") ||
    hay.includes("bento") ||
    hay.includes("executive") ||
    hay.includes("architectural")
  ) {
    return "portfolios";
  }
  return "business-ecom";
}

const ALL_DASHBOARD_TEMPLATES: DashboardTemplateCard[] = [
  ...TEMPLATE_CONTRACTS.map((tpl) => ({
    id: tpl.id,
    name: tpl.name,
    categoryLabel: tpl.categoryLabel,
    filterGroup: classifyTemplateFilterGroup(tpl),
    mode: tpl.mode,
    summary: tpl.description,
    audience: tpl.audience,
  })),
  {
    id: "ecommerce-storefront",
    name: "E-Commerce Storefront",
    categoryLabel: "E-Commerce",
    filterGroup: "business-ecom",
    mode: "2d",
    summary:
      "Curated online store with split media hero, interactive product grid, category filters, and live slide-over cart drawer.",
    audience: "DTC brands, physical product stores, and curated digital shops",
  },
];

const FILTER_TABS = [
  { id: "all", label: "All Templates" },
  { id: "tools", label: "Tool & SaaS Websites" },
  { id: "blogs", label: "Blogs & Newsletters" },
  { id: "portfolios", label: "Portfolios & 3D" },
  { id: "business-ecom", label: "Agency, Business & E-Commerce" },
] as const;

/**
 * Dashboard Template Gallery (V6):
 * Displays ALL 16 real default templates from TEMPLATE_CONTRACTS
 * (including Multi-Tool, Single-Tool, Blogs, all Portfolio variants,
 * Kinetic Orbital 3D, Cinematic Orbit 3D, etc.) plus E-Commerce Storefront.
 * Each card opens a fixed-URL live read-only preview without creating a draft.
 */
export function TemplateGalleryV6() {
  const [activeFilter, setActiveFilter] = useState<
    "all" | "tools" | "blogs" | "portfolios" | "business-ecom"
  >("all");

  const counts = useMemo(() => {
    const map = { all: ALL_DASHBOARD_TEMPLATES.length, tools: 0, blogs: 0, portfolios: 0, "business-ecom": 0 };
    for (const tpl of ALL_DASHBOARD_TEMPLATES) {
      map[tpl.filterGroup] += 1;
    }
    return map;
  }, []);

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
            Browse and preview every Multi-Tool, Single-Tool, Blog, Portfolio, 3D Interactive, Agency, and E-Commerce template live — no draft is created until you click{" "}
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
              {tab.label}{" "}
              <span className="ml-1 opacity-75 tabular-nums">
                ({counts[tab.id]})
              </span>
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
                {tpl.mode === "3d" ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-indigo-400/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                    <Box className="h-3 w-3" />
                    <span>3D Interactive</span>
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-slate-500">
                    2D Editorial
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-base font-bold text-white">{tpl.name}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {tpl.summary}
              </p>
              <p className="mt-2.5 text-[11px] text-slate-500">
                Best for: {tpl.audience}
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
