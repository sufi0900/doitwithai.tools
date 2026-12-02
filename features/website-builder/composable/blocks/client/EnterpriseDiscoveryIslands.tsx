"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  ChevronDown,
  ShieldCheck,
  Boxes,
  Activity,
  Sparkles,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  Lock,
  Server,
  RotateCcw
} from "lucide-react";

export function safeHrefWave6(raw?: string): string {
  if (!raw || typeof raw !== "string") return "#";
  const trimmed = raw.trim();
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:")
  ) {
    return trimmed;
  }
  return "#";
}

/* ============================================================================
 * 1. InteractiveFaqCommandSearchIsland
 * ========================================================================== */

export interface FaqCommandItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  docHref?: string;
  docLabel?: string;
}

export interface InteractiveFaqCommandSearchIslandProps {
  searchPlaceholder?: string;
  items: FaqCommandItem[];
  isDarkSurface?: boolean;
}

export function InteractiveFaqCommandSearchIsland({
  searchPlaceholder = "Search architecture, pricing, security, or integration questions...",
  items,
  isDarkSurface = false
}: InteractiveFaqCommandSearchIslandProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [openId, setOpenId] = useState<string | null>(items[0]?.id || null);

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const item of items) {
      if (item.category) set.add(item.category);
    }
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCat =
        activeCategory === "All" || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [items, query, activeCategory]);

  const cardBg = isDarkSurface
    ? "border-slate-800 bg-slate-900/80 text-slate-100"
    : "border-slate-200 bg-white text-slate-900";
  const inputBg = isDarkSurface
    ? "border-slate-700 bg-slate-950 text-white placeholder:text-slate-400"
    : "border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-500";
  const mutedText = isDarkSurface ? "text-slate-300" : "text-slate-600";

  return (
    <div className="space-y-5">
      {/* Command Search Input + Category Filter Pills */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Filter FAQ items by keyword"
            className={`w-full rounded-xl border py-2.5 pr-4 pl-10 text-sm transition focus:border-emerald-500 focus:outline-none ${inputBg}`}
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="FAQ topic categories">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-500 text-slate-950 shadow-xs"
                    : isDarkSurface
                      ? "border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                      : "border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtered Accordion Results */}
      {filteredItems.length === 0 ? (
        <div className={`rounded-2xl border p-8 text-center ${cardBg}`}>
          <p className="text-sm font-semibold">
            No matching answers found for &ldquo;{query}&rdquo;
          </p>
          <p className={`mt-1 text-xs ${mutedText}`}>
            Try clearing your filter or browse another architecture category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveCategory("All");
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Search
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-2xl border transition ${cardBg}`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
                      {item.category}
                    </span>
                    <span className="text-sm font-semibold sm:text-base">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      isOpen ? "rotate-180 text-emerald-500" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className={`border-t px-5 pt-3 pb-4 text-sm leading-relaxed ${
                    isDarkSurface ? "border-slate-800 text-slate-300" : "border-slate-100 text-slate-600"
                  }`}>
                    <p>{item.answer}</p>
                    {item.docHref && (
                      <a
                        href={safeHrefWave6(item.docHref)}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500 hover:underline"
                      >
                        <span>{item.docLabel || "Read technical specification"}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 2. IntegrationEcosystemGridIsland
 * ========================================================================== */

export interface IntegrationConnectorItem {
  id: string;
  name: string;
  category: string;
  protocolBadge: string;
  summary: string;
  docsHref?: string;
}

export interface IntegrationEcosystemGridIslandProps {
  connectors: IntegrationConnectorItem[];
  isDarkSurface?: boolean;
}

export function IntegrationEcosystemGridIsland({
  connectors,
  isDarkSurface = false
}: IntegrationEcosystemGridIslandProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const c of connectors) {
      if (c.category) set.add(c.category);
    }
    return Array.from(set);
  }, [connectors]);

  const visibleConnectors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return connectors.filter((c) => {
      const catMatch =
        selectedCategory === "All" || c.category === selectedCategory;
      const queryMatch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.protocolBadge.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [connectors, selectedCategory, searchQuery]);

  const cardClass = isDarkSurface
    ? "border-slate-800 bg-slate-900/80 text-slate-100 hover:border-emerald-500/50"
    : "border-slate-200 bg-white text-slate-900 hover:border-emerald-500/60";

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Integration categories">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-emerald-500 text-slate-950"
                    : isDarkSurface
                      ? "border border-slate-800 bg-slate-900 text-slate-300 hover:text-white"
                      : "border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter connectors..."
            aria-label="Filter integrations"
            className={`w-full rounded-xl border py-1.5 pr-3 pl-8 text-xs focus:border-emerald-500 focus:outline-none ${
              isDarkSurface
                ? "border-slate-800 bg-slate-950 text-white"
                : "border-slate-300 bg-slate-50 text-slate-900"
            }`}
          />
        </div>
      </div>

      {/* Responsive Connector Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleConnectors.map((item) => (
          <div
            key={item.id}
            className={`flex flex-col justify-between rounded-2xl border p-5 shadow-xs transition ${cardClass}`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
                    <Boxes className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold">{item.name}</h3>
                    <span className="text-[11px] text-emerald-500">
                      {item.category}
                    </span>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-500">
                  {item.protocolBadge}
                </span>
              </div>
              <p
                className={`mt-3 text-xs leading-relaxed ${
                  isDarkSurface ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {item.summary}
              </p>
            </div>

            {item.docsHref && (
              <div className="mt-4 border-t border-slate-500/15 pt-3">
                <a
                  href={safeHrefWave6(item.docsHref)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500 hover:underline"
                >
                  <span>Inspect Connector Schema</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. LiveArchitectureSlaStatusIsland
 * ========================================================================== */

export interface ArchitectureSubsystemSpec {
  id: string;
  name: string;
  architectureNote: string;
  verificationMethod: string;
  statusLabel: "Operational" | "Degraded" | "Maintenance";
}

export interface SecurityCompliancePillar {
  id: string;
  title: string;
  summary: string;
  controls: string[];
}

export interface LiveArchitectureSlaStatusIslandProps {
  subsystems: ArchitectureSubsystemSpec[];
  securityPillars: SecurityCompliancePillar[];
  trustCenterHref?: string;
  isDarkSurface?: boolean;
}

export function LiveArchitectureSlaStatusIsland({
  subsystems,
  securityPillars,
  trustCenterHref = "/docs",
  isDarkSurface = true
}: LiveArchitectureSlaStatusIslandProps) {
  const [activePillarId, setActivePillarId] = useState<string>(
    securityPillars[0]?.id || "isolation"
  );

  const activePillar =
    securityPillars.find((p) => p.id === activePillarId) || securityPillars[0];

  const panelClass = isDarkSurface
    ? "border-slate-800 bg-slate-900/90 text-slate-100"
    : "border-slate-200 bg-white text-slate-900";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 7 Cols: Architecture Subsystem Readiness Board */}
      <div className={`rounded-2xl border p-6 lg:col-span-7 ${panelClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 pb-4">
          <div className="flex items-center gap-2.5">
            <Activity className="h-5 w-5 text-emerald-500" />
            <div>
              <h3 className="text-base font-bold">
                Runtime Subsystem Architecture & Health
              </h3>
              <p className="text-xs opacity-75">
                Deterministic health checks across edge compute, storage, and webhook workers
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            All Subsystems Verified
          </span>
        </div>

        <div className="mt-4 divide-y divide-slate-500/15">
          {subsystems.map((sub) => (
            <div
              key={sub.id}
              className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Server className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-sm font-semibold">{sub.name}</span>
                </div>
                <p className="mt-0.5 text-xs opacity-75">{sub.architectureNote}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="rounded-md border border-slate-500/25 px-2 py-0.5 font-mono text-[10px] opacity-80">
                  {sub.verificationMethod}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-500">
                  <CheckCircle2 className="h-3 w-3" />
                  {sub.statusLabel}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right 5 Cols: Interactive Security & Governance Pillar Inspector */}
      <div className={`flex flex-col justify-between rounded-2xl border p-6 lg:col-span-5 ${panelClass}`}>
        <div>
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Trust & Governance Controls
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5" role="tablist">
            {securityPillars.map((pillar) => {
              const active = pillar.id === activePillar?.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActivePillarId(pillar.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-emerald-500 text-slate-950"
                      : "border border-slate-500/25 opacity-80 hover:opacity-100"
                  }`}
                >
                  {pillar.title}
                </button>
              );
            })}
          </div>

          {activePillar && (
            <div className="mt-4">
              <h4 className="text-base font-bold">{activePillar.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed opacity-80">
                {activePillar.summary}
              </p>
              <ul className="mt-4 space-y-2">
                {activePillar.controls.map((ctrl, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{ctrl}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-6 border-t border-slate-500/20 pt-4">
          <a
            href={safeHrefWave6(trustCenterHref)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500 hover:underline"
          >
            <span>Inspect Security & Data Governance Specification</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. InteractivePlanRecommenderQuizIsland
 * ========================================================================== */

export interface PlanRecommendationSpec {
  tierId: string;
  tierName: string;
  tagline: string;
  priceSummary: string;
  matchedReasons: string[];
  ctaLabel: string;
  ctaHref: string;
}

export interface InteractivePlanRecommenderQuizIslandProps {
  ctaBaseHref?: string;
  isDarkSurface?: boolean;
}

export function InteractivePlanRecommenderQuizIsland({
  ctaBaseHref = "/pricing",
  isDarkSurface = false
}: InteractivePlanRecommenderQuizIslandProps) {
  const [teamScale, setTeamScale] = useState<"solo" | "team" | "enterprise">("team");
  const [workflowPattern, setWorkflowPattern] = useState<
    "prototyping" | "production" | "regulated"
  >("production");
  const [deploymentMode, setDeploymentMode] = useState<
    "cloud-shared" | "high-concurrency" | "custom-governance"
  >("high-concurrency");

  const recommendation = useMemo((): PlanRecommendationSpec => {
    if (
      teamScale === "enterprise" ||
      workflowPattern === "regulated" ||
      deploymentMode === "custom-governance"
    ) {
      return {
        tierId: "enterprise",
        tierName: "Enterprise & Custom Governance Tier",
        tagline: "Dedicated tenant isolation, custom schema guardrails, and priority architecture review.",
        priceSummary: "Custom annual commitment · Dedicated concurrency pool",
        matchedReasons: [
          "Supports role-based approvals and audit log retention",
          "Custom webhook security policies and SSO integration",
          "Direct solutions architect onboarding for distributed teams"
        ],
        ctaLabel: "Scope Enterprise Architecture",
        ctaHref: safeHrefWave6(ctaBaseHref)
      };
    }

    if (teamScale === "solo" && workflowPattern === "prototyping") {
      return {
        tierId: "starter",
        tierName: "Starter Sandbox Tier",
        tagline: "Fast browser-native prototyping with core blocks and instant preview links.",
        priceSummary: "$0 / month · Daily free sandbox runs",
        matchedReasons: [
          "Ideal for solo builders testing initial page & workflow concepts",
          "Includes all 59 Composable blocks and WCAG AA theme presets",
          "Upgrade anytime as your traffic or team collaborators grow"
        ],
        ctaLabel: "Launch Free Sandbox",
        ctaHref: safeHrefWave6(ctaBaseHref)
      };
    }

    return {
      tierId: "growth",
      tierName: "Growth Studio Tier",
      tagline: "Full multi-page blueprints, batch workflow queues, and custom domain publishing.",
      priceSummary: "$49 / month · High-concurrency team workspace",
      matchedReasons: [
        "Built for active product and marketing teams shipping weekly",
        "Unlocks multi-step intake wizards, ROI calculators, and batch queues",
        "Full SEO & 1200×630 OpenGraph control across unlimited pages"
      ],
      ctaLabel: "Start Growth Studio Plan",
      ctaHref: safeHrefWave6(ctaBaseHref)
    };
  }, [teamScale, workflowPattern, deploymentMode, ctaBaseHref]);

  const cardClass = isDarkSurface
    ? "border-slate-800 bg-slate-900/85 text-slate-100"
    : "border-slate-200 bg-white text-slate-900";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 7 Cols: 3 Interactive Selection Rows */}
      <div className={`space-y-5 rounded-2xl border p-6 lg:col-span-7 ${cardClass}`}>
        {/* Q1 */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            1. Team & Collaborator Size
          </label>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { id: "solo", label: "Solo Builder (1–2)" },
              { id: "team", label: "Growth Team (3–20)" },
              { id: "enterprise", label: "Org (20+ Seats)" }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTeamScale(opt.id as typeof teamScale)}
                className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  teamScale === opt.id
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-500"
                    : "border-slate-500/25 opacity-80 hover:opacity-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Q2 */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            2. Primary Workflow Stage
          </label>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { id: "prototyping", label: "Early Prototyping" },
              { id: "production", label: "Production Launch" },
              { id: "regulated", label: "Strict Compliance" }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setWorkflowPattern(opt.id as typeof workflowPattern)}
                className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  workflowPattern === opt.id
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-500"
                    : "border-slate-500/25 opacity-80 hover:opacity-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Q3 */}
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            3. Concurrency & Governance Requirement
          </label>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { id: "cloud-shared", label: "Standard Edge" },
              { id: "high-concurrency", label: "Batch Concurrency" },
              { id: "custom-governance", label: "Custom Audit & SLA" }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDeploymentMode(opt.id as typeof deploymentMode)}
                className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  deploymentMode === opt.id
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-500"
                    : "border-slate-500/25 opacity-80 hover:opacity-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right 5 Cols: Real-Time Matched Tier Card */}
      <div
        className={`flex flex-col justify-between rounded-2xl border-2 border-emerald-500/70 p-6 shadow-lg lg:col-span-5 ${cardClass}`}
      >
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-500">
            <Sparkles className="h-3.5 w-3.5" />
            Recommended Plan Match
          </span>
          <h3 className="mt-3 text-xl font-bold">{recommendation.tierName}</h3>
          <p className="mt-1 text-xs opacity-80">{recommendation.tagline}</p>

          <div className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 font-mono text-xs font-semibold text-emerald-500">
            {recommendation.priceSummary}
          </div>

          <ul className="mt-4 space-y-2">
            {recommendation.matchedReasons.map((reason, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>

        <a
          href={recommendation.ctaHref}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-bold text-slate-950 shadow-md transition hover:bg-emerald-400"
        >
          <span>{recommendation.ctaLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
