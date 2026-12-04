"use client";

import React, { useState } from "react";
import {
  Play,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  Cpu,
  ShieldCheck,
  Terminal,
  Layers,
  ArrowRight,
  CheckCircle2,
  Users,
  Code2,
  Lock
} from "lucide-react";

export function safeHrefWave9(raw?: string): string {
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
 * 1. InteractiveProductTourTabsIsland
 * ========================================================================== */

export interface ProductTourStepSpec {
  id: string;
  stepNumber: string;
  title: string;
  summary: string;
  windowUrl: string;
  hotspotTitle: string;
  hotspotDetail: string;
  commandSnippet: string;
  deliverableBadge: string;
}

export interface InteractiveProductTourTabsIslandProps {
  steps: ProductTourStepSpec[];
  ctaLabel?: string;
  ctaHref?: string;
  isDarkSurface?: boolean;
}

export function InteractiveProductTourTabsIsland({
  steps,
  ctaLabel = "Launch Interactive Sandbox",
  ctaHref = "/pricing",
  isDarkSurface = true
}: InteractiveProductTourTabsIslandProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = steps[activeIndex] || steps[0];

  const cardBg = isDarkSurface
    ? "border-slate-800 bg-slate-900/90 text-slate-100"
    : "border-slate-200 bg-white text-slate-900";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 5 Cols: Step Selector Tabs */}
      <div className="flex flex-col justify-between space-y-3 lg:col-span-5">
        <div className="space-y-2.5" role="tablist" aria-label="Interactive product tour steps">
          {steps.map((step, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-emerald-500 bg-emerald-500/15 shadow-md"
                    : `${cardBg} opacity-80 hover:opacity-100`
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-500">
                    <Play className="h-3 w-3" />
                    STEP {step.stepNumber}
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-500">
                    {step.deliverableBadge}
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-bold sm:text-base">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed opacity-80">
                  {step.summary}
                </p>
              </button>
            );
          })}
        </div>

        {/* Step Navigation & Primary CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-35 ${cardBg}`}
              aria-label="Previous tour step"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={activeIndex >= steps.length - 1}
              onClick={() =>
                setActiveIndex((i) => Math.min(steps.length - 1, i + 1))
              }
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-35 ${cardBg}`}
              aria-label="Next tour step"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <a
            href={safeHrefWave9(ctaHref)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-emerald-400"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Right 7 Cols: Simulated Interactive Browser Frame (CLS-safe min-h-[340px]) */}
      {current && (
        <div
          className={`flex min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border shadow-xl lg:col-span-7 ${cardBg}`}
        >
          {/* Window Chrome Bar */}
          <div className="flex items-center justify-between border-b border-slate-500/20 bg-slate-950/80 px-4 py-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            </div>
            <code className="rounded bg-slate-900 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
              {current.windowUrl}
            </code>
            <span className="font-mono text-[10px] text-slate-400">
              {activeIndex + 1} / {steps.length}
            </span>
          </div>

          {/* Interactive Hotspot & Live Output Preview */}
          <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-500">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
                <span>ACTIVE HOTSPOT · {current.hotspotTitle}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed opacity-90 sm:text-sm">
                {current.hotspotDetail}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-300">
              <div className="mb-1.5 flex items-center justify-between text-[10px] text-slate-400">
                <span>VERIFIED RUNTIME STATE</span>
                <span>WCAG AA · 0-CLS</span>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed">
                <code>{current.commandSnippet}</code>
              </pre>
            </div>
          </div>

          {/* Bottom Progress Bar */}
          <div className="h-1.5 w-full bg-slate-800">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{
                width: `${Math.round(((activeIndex + 1) / steps.length) * 100)}%`
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 2. BeforeAfterArchitectureSliderIsland
 * ========================================================================== */

export interface BeforeAfterSideSpec {
  badge: string;
  title: string;
  summary: string;
  bulletPoints: string[];
  codeOrMetricLabel: string;
}

export interface BeforeAfterArchitectureSliderIslandProps {
  beforeSide: BeforeAfterSideSpec;
  afterSide: BeforeAfterSideSpec;
  initialPosition?: number;
  isDarkSurface?: boolean;
}

export function BeforeAfterArchitectureSliderIsland({
  beforeSide,
  afterSide,
  initialPosition = 55,
  isDarkSurface = false
}: BeforeAfterArchitectureSliderIslandProps) {
  const [splitPercent, setSplitPercent] = useState<number>(
    Math.max(10, Math.min(90, initialPosition))
  );

  const frameClass = isDarkSurface
    ? "border-slate-800 bg-slate-900 text-slate-100"
    : "border-slate-200 bg-white text-slate-900";

  return (
    <div className={`rounded-2xl border p-6 shadow-md ${frameClass}`}>
      {/* Interactive Range Control Header */}
      <div className="flex flex-col gap-3 border-b border-slate-500/20 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-emerald-500" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
            Drag or use arrow keys to compare Before vs. After Architecture ({splitPercent}%)
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium opacity-75">Legacy Before</span>
          <input
            type="range"
            min={10}
            max={90}
            value={splitPercent}
            aria-label="Before and after architecture comparison slider"
            aria-valuemin={10}
            aria-valuemax={90}
            aria-valuenow={splitPercent}
            onChange={(e) => setSplitPercent(Number(e.target.value))}
            className="h-2 w-40 cursor-pointer accent-emerald-500 sm:w-56"
          />
          <span className="text-xs font-bold text-emerald-500">
            Composable V4 After
          </span>
        </div>
      </div>

      {/* Responsive Split Comparison Cards */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Before Side */}
        <div
          className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 transition-all lg:col-span-5"
          style={{ opacity: splitPercent > 75 ? 0.65 : 1 }}
        >
          <span className="inline-flex rounded-full bg-rose-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-rose-400">
            {beforeSide.badge}
          </span>
          <h3 className="mt-2.5 text-base font-bold">{beforeSide.title}</h3>
          <p className="mt-1 text-xs leading-relaxed opacity-80">
            {beforeSide.summary}
          </p>
          <ul className="mt-4 space-y-2 text-xs">
            {beforeSide.bulletPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2 opacity-85">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl border border-rose-500/20 bg-slate-950/80 px-3 py-2 font-mono text-[11px] text-rose-300">
            {beforeSide.codeOrMetricLabel}
          </div>
        </div>

        {/* After Side (Weighted 7 columns for high-priority target state) */}
        <div
          className="rounded-2xl border-2 border-emerald-500/60 bg-emerald-500/10 p-5 shadow-md transition-all lg:col-span-7"
          style={{
            transform: splitPercent >= 50 ? "scale(1.01)" : "scale(0.99)"
          }}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex rounded-full bg-emerald-500 px-2.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
              {afterSide.badge}
            </span>
            <span className="font-mono text-xs font-bold text-emerald-500">
              Reveal Weight: {splitPercent}%
            </span>
          </div>
          <h3 className="mt-2.5 text-lg font-bold">{afterSide.title}</h3>
          <p className="mt-1 text-xs leading-relaxed opacity-90 sm:text-sm">
            {afterSide.summary}
          </p>
          <ul className="mt-4 space-y-2 text-xs sm:text-sm">
            {afterSide.bulletPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-slate-950 px-3.5 py-2.5 font-mono text-xs text-emerald-300">
            {afterSide.codeOrMetricLabel}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. ArchitectureDiagramFlowIsland (Flow-First Progressive Disclosure Pipeline)
 * ========================================================================== */

export interface ArchitectureFlowNodeSpec {
  id: string;
  stageLabel: string;
  title: string;
  subtitle: string;
  inputContract: string;
  outputContract: string;
  securityGuardrail: string;
  failureRecovery: string;
}

export interface ArchitectureDiagramFlowIslandProps {
  nodes: ArchitectureFlowNodeSpec[];
  isDarkSurface?: boolean;
}

export function ArchitectureDiagramFlowIsland({
  nodes,
  isDarkSurface = true
}: ArchitectureDiagramFlowIslandProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    nodes[0]?.id || "node-1"
  );

  const activeNode =
    nodes.find((n) => n.id === selectedNodeId) || nodes[0];

  const cardClass = isDarkSurface
    ? "border-slate-800 bg-slate-900/90 text-slate-100"
    : "border-slate-200 bg-white text-slate-900";

  return (
    <div className="space-y-6">
      {/* Horizontal Connected Pipeline Nodes */}
      <div
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        role="tablist"
        aria-label="Architecture execution pipeline stages"
      >
        {nodes.map((node, idx) => {
          const isSelected = node.id === activeNode?.id;
          return (
            <button
              key={node.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedNodeId(node.id)}
              className={`relative flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                isSelected
                  ? "border-emerald-500 bg-emerald-500/15 shadow-lg"
                  : `${cardClass} opacity-80 hover:opacity-100`
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-emerald-500">
                    {node.stageLabel}
                  </span>
                  <Cpu className="h-4 w-4 text-emerald-500" />
                </div>
                <h3 className="mt-2 text-sm font-bold">{node.title}</h3>
                <p className="mt-1 text-xs opacity-75">{node.subtitle}</p>
              </div>
              <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
                <span>Inspect Node Contract</span>
                {idx < nodes.length - 1 && (
                  <ArrowRight className="h-3 w-3" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Progressive Disclosure Node Specification Drawer Panel */}
      {activeNode && (
        <div className={`rounded-2xl border p-6 shadow-md ${cardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-500/20 pb-4">
            <div>
              <span className="font-mono text-xs font-bold text-emerald-500">
                SELECTED PIPELINE STAGE · {activeNode.stageLabel}
              </span>
              <h4 className="mt-0.5 text-lg font-bold">{activeNode.title}</h4>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Deterministic Boundary Active
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-500/20 bg-slate-950/40 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-emerald-400">
                <Terminal className="h-3.5 w-3.5" />
                INPUT SCHEMA
              </div>
              <p className="mt-1.5 font-mono text-xs opacity-90">
                {activeNode.inputContract}
              </p>
            </div>

            <div className="rounded-xl border border-slate-500/20 bg-slate-950/40 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-emerald-400">
                <Layers className="h-3.5 w-3.5" />
                OUTPUT CONTRACT
              </div>
              <p className="mt-1.5 font-mono text-xs opacity-90">
                {activeNode.outputContract}
              </p>
            </div>

            <div className="rounded-xl border border-slate-500/20 bg-slate-950/40 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-emerald-400">
                <Lock className="h-3.5 w-3.5" />
                SECURITY GUARDRAIL
              </div>
              <p className="mt-1.5 text-xs opacity-90">
                {activeNode.securityGuardrail}
              </p>
            </div>

            <div className="rounded-xl border border-slate-500/20 bg-slate-950/40 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                FALLBACK & RECOVERY
              </div>
              <p className="mt-1.5 text-xs opacity-90">
                {activeNode.failureRecovery}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. PersonaAdaptiveHeroSwitcherIsland
 * ========================================================================== */

export interface BuyerPersonaViewSpec {
  id: string;
  roleLabel: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  valueBullets: string[];
  codeOrArchitectureTitle: string;
  codeOrArchitectureSnippet: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
}

export interface PersonaAdaptiveHeroSwitcherIslandProps {
  personas: BuyerPersonaViewSpec[];
  isDarkSurface?: boolean;
}

export function PersonaAdaptiveHeroSwitcherIsland({
  personas,
  isDarkSurface = true
}: PersonaAdaptiveHeroSwitcherIslandProps) {
  const [activePersonaId, setActivePersonaId] = useState<string>(
    personas[0]?.id || "developer"
  );

  const current =
    personas.find((p) => p.id === activePersonaId) || personas[0];

  const cardClass = isDarkSurface
    ? "border-slate-800 bg-slate-900/90 text-slate-100"
    : "border-slate-200 bg-white text-slate-900";

  return (
    <div className="space-y-8">
      {/* Top Buyer Role Switcher Pills */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Select your role">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-500">
          <Users className="h-3.5 w-3.5" />
          Tailor view for:
        </span>
        {personas.map((persona) => {
          const active = persona.id === current?.id;
          return (
            <button
              key={persona.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActivePersonaId(persona.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-emerald-500 text-slate-950 shadow-sm"
                  : `${cardClass} opacity-80 hover:opacity-100`
              }`}
            >
              {persona.roleLabel}
            </button>
          );
        })}
      </div>

      {/* Split Persona Hero Content */}
      {current && (
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs font-bold text-emerald-500">
              {current.eyebrow}
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {current.headline}
            </h2>
            <p className="text-sm leading-relaxed opacity-85 sm:text-base">
              {current.subheadline}
            </p>
            <ul className="space-y-2">
              {current.valueBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <a
                href={safeHrefWave9(current.primaryCtaHref)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-bold text-slate-950 shadow-lg transition hover:bg-emerald-400"
              >
                <span>{current.primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 shadow-xl lg:col-span-5 ${cardClass}`}>
            <div className="flex items-center justify-between border-b border-slate-500/20 pb-3">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-emerald-500" />
                <span className="text-xs font-bold">
                  {current.codeOrArchitectureTitle}
                </span>
              </div>
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-500">
                {current.roleLabel}
              </span>
            </div>
            <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300">
              <code>{current.codeOrArchitectureSnippet}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
