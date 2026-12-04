"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Layers, Plus, Sparkles } from "lucide-react";
import {
  categories as CATALOG_CATEGORIES,
  tools as CATALOG_TOOLS,
} from "@/features/tool-catalog/catalog";
import type { SiteCommand } from "@/features/website-builder/domain/commands";
import type { SiteDocument } from "@/features/website-builder/domain/site-document";
import {
  BUILDER_48_MICROTOOLS_CATALOG,
  MICROTOOL_VERTICALS,
  type MicroToolVerticalId,
} from "@/features/website-builder/tools/microtool-catalog-48";
import { hasTransferredToolComponent } from "@/features/website-builder/tools/transferred-tool-registry";
import { CustomToolSubmissionPanel } from "./CustomToolSubmissionModal";

type CatalogSourceTab = "doitwithai" | "microtools";

const TRANSFERABLE_CATALOG_TOOLS = CATALOG_TOOLS.filter(
  (tool) => tool.status !== "planned" && hasTransferredToolComponent(tool.slug),
);

const CATEGORY_LABEL_BY_SLUG = new Map(
  CATALOG_CATEGORIES.map((category) => [category.slug, category.name]),
);

export function CatalogToolInstaller({
  document,
  execute,
}: {
  document: SiteDocument;
  execute: (command: SiteCommand) => void;
}) {
  const [sourceTab, setSourceTab] = useState<CatalogSourceTab>("doitwithai");
  const [selectedCatalogCategory, setSelectedCatalogCategory] = useState<string>("all");
  const [selectedVertical, setSelectedVertical] = useState<MicroToolVerticalId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCatalogSlug, setSelectedCatalogSlug] = useState<string>(
    TRANSFERABLE_CATALOG_TOOLS[0]?.slug ?? "",
  );
  const [selectedMicrotoolSlug, setSelectedMicrotoolSlug] = useState<string>(
    BUILDER_48_MICROTOOLS_CATALOG[0]?.slug ?? "",
  );
  const [includeCompanionPost, setIncludeCompanionPost] = useState(true);
  const [justInstalledTitle, setJustInstalledTitle] = useState("");

  const installedSlugs = useMemo(
    () => new Set(document.content.projects.map((p) => p.caseStudySlug)),
    [document.content.projects],
  );

  const filteredCatalogTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TRANSFERABLE_CATALOG_TOOLS.filter((tool) => {
      const matchesCategory =
        selectedCatalogCategory === "all" ||
        tool.categories.includes(selectedCatalogCategory);
      const matchesQuery =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.slug.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.kind.toLowerCase().includes(q) ||
        tool.tags.some((t) => t.toLowerCase().includes(q)) ||
        (tool.topics ?? []).some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [selectedCatalogCategory, searchQuery]);

  const activeCatalogTool = useMemo(
    () =>
      filteredCatalogTools.find((t) => t.slug === selectedCatalogSlug) ??
      filteredCatalogTools[0] ??
      TRANSFERABLE_CATALOG_TOOLS[0],
    [filteredCatalogTools, selectedCatalogSlug],
  );

  const filteredMicrotools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BUILDER_48_MICROTOOLS_CATALOG.filter((tool) => {
      const matchesVertical =
        selectedVertical === "all" || tool.vertical === selectedVertical;
      const matchesQuery =
        !q ||
        tool.title.toLowerCase().includes(q) ||
        tool.slug.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q) ||
        tool.verticalLabel.toLowerCase().includes(q) ||
        tool.badges.some((b) => b.toLowerCase().includes(q));
      return matchesVertical && matchesQuery;
    });
  }, [selectedVertical, searchQuery]);

  const activeMicrotool = useMemo(
    () =>
      filteredMicrotools.find((t) => t.slug === selectedMicrotoolSlug) ??
      filteredMicrotools[0] ??
      BUILDER_48_MICROTOOLS_CATALOG[0],
    [filteredMicrotools, selectedMicrotoolSlug],
  );

  const activeToolSpec = useMemo(() => {
    if (sourceTab === "doitwithai") {
      if (!activeCatalogTool) return null;
      const categoryLabel =
        activeCatalogTool.categories
          .map((slug) => CATEGORY_LABEL_BY_SLUG.get(slug) ?? slug)
          .slice(0, 2)
          .join(" · ") || "AI SEO & Content Tool";
      return {
        source: "doitwithai" as const,
        slug: activeCatalogTool.slug,
        title: activeCatalogTool.name,
        summary: activeCatalogTool.description,
        role: categoryLabel,
        period: activeCatalogTool.kind
          ? `${activeCatalogTool.kind} · 1:1 Live Tool`
          : "Live on DoItWithAI · 1:1 Transfer",
        technologies: [
          ...activeCatalogTool.tags,
          ...(activeCatalogTool.topics ?? []),
        ],
        link: `https://doitwithai.tools/tools/${activeCatalogTool.slug}`,
        badgeLabel: "1:1 Live DoItWithAI Tool",
        isAuthenticCatalog: true,
      };
    }

    if (!activeMicrotool) return null;
    return {
      source: "microtools" as const,
      slug: activeMicrotool.slug,
      title: activeMicrotool.title,
      summary: activeMicrotool.summary,
      role: activeMicrotool.verticalLabel,
      period: activeMicrotool.eyebrow,
      technologies: activeMicrotool.badges,
      link: "",
      badgeLabel: activeMicrotool.exclusiveToBuilder
        ? "Builder-Exclusive Niche Tool"
        : "100% White-Label Agency Tool",
      isAuthenticCatalog: false,
      exclusiveToBuilder: activeMicrotool.exclusiveToBuilder,
    };
  }, [sourceTab, activeCatalogTool, activeMicrotool]);

  const isSingleToolMode =
    document.design.template === "micro-saas-launchpad" &&
    document.content.projects.length > 0;
  const maxToolsReached =
    !isSingleToolMode && document.content.projects.length >= 8;

  function installSelectedTool() {
    if (!activeToolSpec || maxToolsReached) return;
    const replaceFlagshipId = isSingleToolMode
      ? document.content.projects[0]?.id
      : undefined;

    const command: SiteCommand = {
      type: "project.installCatalogTool",
      slug: activeToolSpec.slug.trim().slice(0, 80),
      title: activeToolSpec.title.trim().slice(0, 100),
      summary: activeToolSpec.summary.trim().slice(0, 500),
      role: activeToolSpec.role.trim().slice(0, 100),
      period: activeToolSpec.period.trim().slice(0, 80),
      technologies: Array.from(
        new Set(
          activeToolSpec.technologies
            .map((badge) => badge.trim().slice(0, 32))
            .filter(Boolean),
        ),
      ).slice(0, 6),
      link: activeToolSpec.link,
      challenge: "",
      approach: "",
      outcome: "",
      includeCompanionPost,
      ...(replaceFlagshipId ? { replaceItemId: replaceFlagshipId.slice(0, 80) } : {}),
    };

    execute(command);
    setJustInstalledTitle(activeToolSpec.title);
  }

  return (
    <div style={{ display: "grid", gap: "12px" }}>
      <section
        aria-label="Catalog Tool Library Installer"
        style={{
          borderRadius: "12px",
          border: "1px solid rgba(56, 189, 248, 0.3)",
          background: "rgba(15, 23, 42, 0.86)",
          padding: "14px",
          display: "grid",
          gap: "10px",
        }}
      >
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <div style={{ display: "grid", gap: "2px" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "10px", fontWeight: 800, color: "#34d399", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              <Sparkles size={11} />
              1-CLICK 1:1 TOOL TRANSFER · {TRANSFERABLE_CATALOG_TOOLS.length + BUILDER_48_MICROTOOLS_CATALOG.length}+ TOOLS
            </span>
            <strong style={{ fontSize: "13px", color: "#f8fafc" }}>
              Add Tools From Live &amp; Niche Catalogs
            </strong>
          </div>
          <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600 }}>
            {document.content.projects.length}/8 Installed
          </span>
        </header>

        <div
          role="tablist"
          aria-label="Catalog Source"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "6px",
            padding: "4px",
            borderRadius: "8px",
            background: "rgba(9, 14, 28, 0.85)",
            border: "1px solid rgba(148, 163, 184, 0.2)",
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={sourceTab === "doitwithai"}
            onClick={() => setSourceTab("doitwithai")}
            style={{
              padding: "6px 8px",
              borderRadius: "6px",
              border: "none",
              background: sourceTab === "doitwithai" ? "#2563eb" : "transparent",
              color: sourceTab === "doitwithai" ? "#ffffff" : "#94a3b8",
              fontSize: "11.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            DoItWithAI Tools ({TRANSFERABLE_CATALOG_TOOLS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sourceTab === "microtools"}
            onClick={() => setSourceTab("microtools")}
            style={{
              padding: "6px 8px",
              borderRadius: "6px",
              border: "none",
              background: sourceTab === "microtools" ? "#2563eb" : "transparent",
              color: sourceTab === "microtools" ? "#ffffff" : "#94a3b8",
              fontSize: "11.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {BUILDER_48_MICROTOOLS_CATALOG.length} Niche Microtools
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
          {sourceTab === "doitwithai" ? (
            <label style={{ display: "grid", gap: "4px", fontSize: "11px", fontWeight: 700, color: "#cbd5e1" }}>
              <span>Filter by Category</span>
              <select
                value={selectedCatalogCategory}
                onChange={(e) => setSelectedCatalogCategory(e.target.value)}
                style={{
                  padding: "7px 9px",
                  borderRadius: "7px",
                  border: "1px solid rgba(148, 163, 184, 0.28)",
                  background: "rgba(9, 14, 28, 0.9)",
                  color: "#f8fafc",
                  fontSize: "11.5px",
                }}
              >
                <option value="all">
                  All Categories ({TRANSFERABLE_CATALOG_TOOLS.length} Tools)
                </option>
                {CATALOG_CATEGORIES.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label style={{ display: "grid", gap: "4px", fontSize: "11px", fontWeight: 700, color: "#cbd5e1" }}>
              <span>Filter by Industry Vertical</span>
              <select
                value={selectedVertical}
                onChange={(e) => {
                  const next = e.target.value as MicroToolVerticalId | "all";
                  setSelectedVertical(next);
                }}
                style={{
                  padding: "7px 9px",
                  borderRadius: "7px",
                  border: "1px solid rgba(148, 163, 184, 0.28)",
                  background: "rgba(9, 14, 28, 0.9)",
                  color: "#f8fafc",
                  fontSize: "11.5px",
                }}
              >
                <option value="all">
                  All {MICROTOOL_VERTICALS.length} Industries ({BUILDER_48_MICROTOOLS_CATALOG.length} Tools)
                </option>
                {MICROTOOL_VERTICALS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label} ({v.badge})
                  </option>
                ))}
              </select>
            </label>
          )}

          <label style={{ display: "grid", gap: "4px", fontSize: "11px", fontWeight: 700, color: "#cbd5e1" }}>
            <span>Search Tools</span>
            <input
              type="search"
              value={searchQuery}
              placeholder={
                sourceTab === "doitwithai"
                  ? "Robots, H1, schema, keyword..."
                  : "Solar, mortgage, macro, ROAS..."
              }
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: "7px 9px",
                borderRadius: "7px",
                border: "1px solid rgba(148, 163, 184, 0.28)",
                background: "rgba(9, 14, 28, 0.9)",
                color: "#f8fafc",
                fontSize: "11.5px",
              }}
            />
          </label>
        </div>

        <label style={{ display: "grid", gap: "4px", fontSize: "11px", fontWeight: 700, color: "#cbd5e1" }}>
          <span>
            Select {sourceTab === "doitwithai" ? "Live DoItWithAI Tool" : "Pre-Built Tool"} (
            {sourceTab === "doitwithai"
              ? filteredCatalogTools.length
              : filteredMicrotools.length}{" "}
            matching)
          </span>
          {sourceTab === "doitwithai" ? (
            <select
              value={activeCatalogTool?.slug ?? ""}
              onChange={(e) => setSelectedCatalogSlug(e.target.value)}
              style={{
                padding: "8px 10px",
                borderRadius: "7px",
                border: "1px solid rgba(56, 189, 248, 0.35)",
                background: "rgba(9, 14, 28, 0.92)",
                color: "#f8fafc",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              {filteredCatalogTools.map((t) => {
                const catName =
                  CATEGORY_LABEL_BY_SLUG.get(t.categories[0] ?? "") ??
                  t.categories[0] ??
                  "Tools";
                const installedMark = installedSlugs.has(t.slug) ? " ✓ Installed" : "";
                return (
                  <option key={t.slug} value={t.slug}>
                    [1:1 Live] {t.name} — ({catName}){installedMark}
                  </option>
                );
              })}
            </select>
          ) : (
            <select
              value={activeMicrotool?.slug ?? ""}
              onChange={(e) => setSelectedMicrotoolSlug(e.target.value)}
              style={{
                padding: "8px 10px",
                borderRadius: "7px",
                border: "1px solid rgba(56, 189, 248, 0.35)",
                background: "rgba(9, 14, 28, 0.92)",
                color: "#f8fafc",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              {filteredMicrotools.map((t) => (
                <option key={t.slug} value={t.slug}>
                  [{t.exclusiveToBuilder ? "Exclusive" : "White-Label"}] {t.title} — ({t.verticalLabel})
                </option>
              ))}
            </select>
          )}
        </label>

        {activeToolSpec && (
          <div
            style={{
              padding: "10px 12px",
              borderRadius: "9px",
              background: "rgba(9, 14, 28, 0.72)",
              border: "1px solid rgba(148, 163, 184, 0.18)",
              display: "grid",
              gap: "6px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
              <strong style={{ fontSize: "12.5px", color: "#ffffff" }}>
                {activeToolSpec.title}
              </strong>
              <span
                style={{
                  fontSize: "10px",
                  padding: "2px 8px",
                  borderRadius: "999px",
                  background: activeToolSpec.isAuthenticCatalog || activeToolSpec.exclusiveToBuilder
                    ? "rgba(16, 185, 129, 0.16)"
                    : "rgba(56, 189, 248, 0.16)",
                  color: activeToolSpec.isAuthenticCatalog || activeToolSpec.exclusiveToBuilder
                    ? "#34d399"
                    : "#7dd3fc",
                  fontWeight: 700,
                }}
              >
                {activeToolSpec.badgeLabel}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: "11.5px", color: "#94a3b8", lineHeight: 1.45 }}>
              {activeToolSpec.summary}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
              {activeToolSpec.technologies.slice(0, 6).map((b) => (
                <span
                  key={b}
                  style={{
                    fontSize: "10px",
                    padding: "2px 7px",
                    borderRadius: "5px",
                    background: "rgba(30, 41, 59, 0.9)",
                    color: "#cbd5e1",
                  }}
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        )}

        <label style={{ display: "flex", alignItems: "center", gap: "7px", fontSize: "11.5px", color: "#cbd5e1", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={includeCompanionPost}
            onChange={(e) => setIncludeCompanionPost(e.target.checked)}
          />
          <span>Auto-create a companion SEO blog post linking internally to this tool</span>
        </label>

        <button
          type="button"
          disabled={!activeToolSpec || maxToolsReached}
          onClick={installSelectedTool}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            padding: "9px 14px",
            borderRadius: "8px",
            border: "none",
            background: maxToolsReached ? "rgba(148, 163, 184, 0.2)" : "#2563eb",
            color: "#ffffff",
            fontSize: "12px",
            fontWeight: 700,
            cursor: maxToolsReached ? "not-allowed" : "pointer",
          }}
        >
          {isSingleToolMode ? <Layers size={14} /> : <Plus size={14} />}
          {isSingleToolMode
            ? `Replace Flagship Tool With "${activeToolSpec?.title}"`
            : maxToolsReached
              ? "Maximum 8 Tools Installed"
              : `Install "${activeToolSpec?.title}" Into Website`}
        </button>

        {justInstalledTitle && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11.5px", color: "#34d399", fontWeight: 600 }}>
            <CheckCircle2 size={14} /> Installed <strong>{justInstalledTitle}</strong> — click it below to customize.
          </div>
        )}
      </section>

      <CustomToolSubmissionPanel
        workspaceId={document.projectId}
        projectId={document.projectId}
      />
    </div>
  );
}
