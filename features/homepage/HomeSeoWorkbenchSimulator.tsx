"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Gauge, Link2, TrendingUp } from "lucide-react";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Smooth SVG spline paths for the 90-day Organic Ranking & Clicks area chart (viewBox 0 0 600 185)
const CURVE_BEFORE =
  "M 24 148 C 96 146, 152 151, 216 144 C 282 138, 344 143, 412 139 C 476 135, 532 137, 576 132";
const AREA_BEFORE = `${CURVE_BEFORE} L 576 172 L 24 172 Z`;

const CURVE_AFTER =
  "M 24 148 C 92 145, 148 142, 216 130 C 284 114, 348 84, 412 62 C 476 42, 532 28, 576 20";
const AREA_AFTER = `${CURVE_AFTER} L 576 172 L 24 172 Z`;

const CHART_MONTHS = ["Oct", "Nov", "Dec", "Jan"];

const CWV_METRICS = [
  {
    code: "LCP",
    name: "Largest Contentful Paint",
    value: "1.1s",
    target: "Good < 2.5s",
    fillPct: 86,
    barColor: "bg-emerald-500",
  },
  {
    code: "INP",
    name: "Interaction to Next Paint",
    value: "42ms",
    target: "Good < 200ms",
    fillPct: 92,
    barColor: "bg-[#5271FF]",
  },
  {
    code: "CLS",
    name: "Cumulative Layout Shift",
    value: "0.01",
    target: "Good < 0.10",
    fillPct: 95,
    barColor: "bg-emerald-500",
  },
];

const AUTHORITY_MONTHS = [
  { month: "Jul", domains: 48, delta: "+7", dr: 38, heightPct: 36 },
  { month: "Aug", domains: 61, delta: "+13", dr: 43, heightPct: 46 },
  { month: "Sep", domains: 74, delta: "+13", dr: 48, heightPct: 55 },
  { month: "Oct", domains: 92, delta: "+18", dr: 53, heightPct: 69 },
  { month: "Nov", domains: 113, delta: "+21", dr: 58, heightPct: 84 },
  { month: "Dec", domains: 134, delta: "+21", dr: 62, heightPct: 100 },
];

export default function HomeSeoWorkbenchSimulator() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [viewMode, setViewMode] = useState<"after" | "before">("after");
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number>(
    AUTHORITY_MONTHS.length - 1,
  );

  const isAfter = viewMode === "after";
  const activeAuthority = AUTHORITY_MONTHS[hoveredMonthIdx];

  return (
    <section
      ref={sectionRef}
      id="seo-workbenches"
      aria-labelledby="seo-telemetry-heading"
      className="relative"
    >
      {/* Editorial Section Header */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
          On-Page, Technical &amp; Off-Page SEO
        </p>
        <h2
          id="seo-telemetry-heading"
          className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Live search telemetry across{" "}
          <span className="text-[#5271FF] dark:text-[#7C9AFF]">every ranking pillar</span>
        </h2>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Fix on-page content gaps, cut wasted Googlebot crawl hits, and compound referring-domain
          authority from one connected Studio workspace.
        </p>
      </div>

      {/* 3-Card Asymmetric Live Telemetry Bento Grid */}
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* CARD 1 (Full Width): ON-PAGE SEO — INTERACTIVE ORGANIC RANKING & TRAFFIC AREA CHART */}
        <div className="overflow-hidden rounded-3xl border border-slate-300/80 bg-white p-6 shadow-[0_18px_46px_-22px_rgba(15,23,42,0.12)] sm:p-8 lg:col-span-12 dark:border-slate-800 dark:bg-[#0B1224] dark:shadow-none">
          <div className="flex flex-col gap-4 border-b border-slate-200/90 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF]/15 text-[#4361EE] dark:text-[#93B4FF]">
                <TrendingUp className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  On-Page SEO &amp; AI Citations
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  36-factor content audit ·{" "}
                  <span className="font-mono text-slate-600 dark:text-slate-300">
                    /guides/technical-seo-audit
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Clean Segmented Toggle: Before vs After Studio Fix */}
              <div
                role="group"
                aria-label="Toggle before and after Studio optimization"
                className="inline-flex rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-[#080E1C]"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("before")}
                  aria-pressed={!isAfter}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    !isAfter
                      ? "bg-white text-slate-900 shadow-xs dark:bg-[#131F3A] dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  Before audit
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("after")}
                  aria-pressed={isAfter}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isAfter
                      ? "bg-[#5271FF] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  After Studio fix
                </button>
              </div>

              <Link
                href="/studio/on-page"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4361EE] transition-colors hover:text-[#2E48C7] dark:text-[#93B4FF] dark:hover:text-white"
              >
                <span>Open On-Page</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Left 4 Cols: Hairline-Divided KPI Rail (Zero Nested Boxes) */}
            <div className="grid grid-cols-3 gap-4 divide-slate-200/80 lg:col-span-4 lg:grid-cols-1 lg:gap-0 lg:divide-y dark:divide-slate-800">
              <div className="lg:pb-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Organic clicks (90d)
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                    {isAfter ? "4,820" : "1,695"}
                  </span>
                  <span
                    className={`font-mono text-xs font-semibold ${
                      isAfter
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {isAfter ? "+184%" : "flat"}
                  </span>
                </div>
              </div>

              <div className="lg:py-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Avg. Google position
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                    {isAfter ? "#3.2" : "#18.4"}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {isAfter ? "Top 3 + AI Overview" : "Page 2"}
                  </span>
                </div>
              </div>

              <div className="lg:pt-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  On-Page &amp; GEO score
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-extrabold text-[#4361EE] sm:text-3xl dark:text-[#93B4FF]">
                    {isAfter ? "94" : "61"}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                    / 100
                  </span>
                </div>
              </div>
            </div>

            {/* Right 8 Cols: 60fps Vector SVG Area Spline Graph */}
            <div className="lg:col-span-8">
              <div className="relative rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800/90 dark:bg-[#080E1C]">
                <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span>Search Console click velocity</span>
                  <span className="font-mono text-slate-600 dark:text-slate-300">
                    {isAfter
                      ? "GEO answer + 4 internal links deployed"
                      : "Pre-audit baseline (missing entities & schema)"}
                  </span>
                </div>

                <svg
                  viewBox="0 0 600 185"
                  className="h-44 w-full overflow-visible sm:h-52"
                  role="img"
                  aria-label="90-day organic search traffic growth chart before and after On-Page SEO fixes"
                >
                  <defs>
                    <linearGradient id="seoAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5271FF" stopOpacity="0.30" />
                      <stop offset="100%" stopColor="#5271FF" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Gridlines */}
                  {[35, 80, 125, 172].map((y) => (
                    <line
                      key={y}
                      x1="24"
                      y1={y}
                      x2="576"
                      y2={y}
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeDasharray={y === 172 ? undefined : "3 4"}
                      className="text-slate-200 dark:text-slate-800"
                    />
                  ))}

                  {/* Deployment Inflection Marker */}
                  <line
                    x1="216"
                    y1="22"
                    x2="216"
                    y2="172"
                    stroke="#5271FF"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    strokeOpacity={isAfter ? 0.55 : 0.2}
                  />

                  {/* Smooth Morphing Area Fill */}
                  <motion.path
                    d={isAfter ? AREA_AFTER : AREA_BEFORE}
                    animate={{ d: isAfter ? AREA_AFTER : AREA_BEFORE }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.45, ease: EASE_SMOOTH }
                    }
                    fill="url(#seoAreaFill)"
                  />

                  {/* Smooth Morphing Spline Line */}
                  <motion.path
                    d={isAfter ? CURVE_AFTER : CURVE_BEFORE}
                    animate={{ d: isAfter ? CURVE_AFTER : CURVE_BEFORE }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.45, ease: EASE_SMOOTH }
                    }
                    fill="none"
                    stroke="#5271FF"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />

                  {/* End Point Dot */}
                  <motion.circle
                    cx="576"
                    cy={isAfter ? 20 : 132}
                    animate={{ cy: isAfter ? 20 : 132 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.45, ease: EASE_SMOOTH }
                    }
                    r="5"
                    fill="#5271FF"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />

                  {/* X-Axis Month Labels */}
                  {CHART_MONTHS.map((m, i) => (
                    <text
                      key={m}
                      x={24 + i * 184}
                      y="184"
                      textAnchor={i === 0 ? "start" : i === 3 ? "end" : "middle"}
                      className="fill-slate-400 font-mono text-[11.5px] dark:fill-slate-500"
                    >
                      {m}
                    </text>
                  ))}
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* CARD 2 (Left Half): TECHNICAL SEO — CORE WEB VITALS & CRAWL BUDGET TELEMETRY */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-300/80 bg-white p-6 shadow-[0_18px_46px_-22px_rgba(15,23,42,0.12)] sm:p-7 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B1224] dark:shadow-none">
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/90 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF]/15 text-[#4361EE] dark:text-[#93B4FF]">
                  <Gauge className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Technical SEO &amp; Vitals
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Core Web Vitals, crawl efficiency &amp; schema graph
                  </p>
                </div>
              </div>

              <Link
                href="/studio/technical"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#4361EE] transition-colors hover:text-[#2E48C7] dark:text-[#93B4FF] dark:hover:text-white"
              >
                <span>Open Technical</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              </Link>
            </div>

            {/* Core Web Vitals Segmented Telemetry Bars */}
            <div className="mt-5 space-y-4">
              {CWV_METRICS.map((metric, idx) => (
                <div key={metric.code}>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {metric.code}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{metric.name}</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                        {metric.value}
                      </span>
                      <span className="hidden font-mono text-[11px] text-slate-400 sm:inline dark:text-slate-500">
                        {metric.target}
                      </span>
                    </div>
                  </div>

                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800/90">
                    <motion.div
                      initial={prefersReducedMotion ? false : { scaleX: 0 }}
                      animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
                      transition={{
                        duration: 0.55,
                        delay: prefersReducedMotion ? 0 : idx * 0.08,
                        ease: EASE_SMOOTH,
                      }}
                      style={{
                        width: `${metric.fillPct}%`,
                        transformOrigin: "0% 50%",
                      }}
                      className={`h-full rounded-full will-change-transform ${metric.barColor}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Crawl Waste Reduction Comparison */}
            <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Googlebot crawl efficiency
                </span>
                <span className="font-mono font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                  −41% wasted hits
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Before robots &amp; canonical cleanup</span>
                    <span className="font-mono">59% clean</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800/90">
                    <div className="h-full w-[59%] rounded-full bg-slate-400 dark:bg-slate-600" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-medium text-slate-700 dark:text-slate-200">
                    <span>After Studio technical rules</span>
                    <span className="font-mono font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                      96% clean
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800/90">
                    <motion.div
                      initial={prefersReducedMotion ? false : { scaleX: 0 }}
                      animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
                      transition={{ duration: 0.6, delay: 0.18, ease: EASE_SMOOTH }}
                      style={{ width: "96%", transformOrigin: "0% 50%" }}
                      className="h-full rounded-full bg-[#5271FF] will-change-transform"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 border-t border-slate-200/80 pt-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Valid <span className="font-mono text-slate-700 dark:text-slate-300">@graph</span>{" "}
            JSON-LD · <span className="font-mono text-slate-700 dark:text-slate-300">/llms.txt</span>{" "}
            indexed · 0 broken canonicals
          </p>
        </div>

        {/* CARD 3 (Right Half): OFF-PAGE SEO — INTERACTIVE REFERRING DOMAINS COLUMN CHART */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-300/80 bg-white p-6 shadow-[0_18px_46px_-22px_rgba(15,23,42,0.12)] sm:p-7 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B1224] dark:shadow-none">
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/90 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF]/15 text-[#4361EE] dark:text-[#93B4FF]">
                  <Link2 className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Off-Page Authority &amp; Links
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Referring domains, DR velocity &amp; link gap outreach
                  </p>
                </div>
              </div>

              <Link
                href="/studio/off-page"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#4361EE] transition-colors hover:text-[#2E48C7] dark:text-[#93B4FF] dark:hover:text-white"
              >
                <span>Open Off-Page</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
              </Link>
            </div>

            {/* Inline Live Readout Synced to Hovered Month */}
            <div className="mt-5 grid grid-cols-3 gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
              <div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Referring domains
                </p>
                <p className="mt-0.5 font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                  {activeAuthority.domains}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Domain Rating
                </p>
                <p className="mt-0.5 font-mono text-xl font-extrabold text-[#4361EE] dark:text-[#93B4FF]">
                  DR {activeAuthority.dr}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {activeAuthority.month} net growth
                </p>
                <p className="mt-0.5 font-mono text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {activeAuthority.delta}
                </p>
              </div>
            </div>

            {/* Interactive 6-Month Rising Column Graph */}
            <div className="mt-5">
              <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>6-month referring domain growth</span>
                <span>Hover a month to inspect</span>
              </div>

              <div
                className="grid h-40 grid-cols-6 items-end gap-3 border-b border-slate-200 pb-2 dark:border-slate-800"
                role="list"
                aria-label="Monthly referring domains growth"
              >
                {AUTHORITY_MONTHS.map((item, idx) => {
                  const isActive = idx === hoveredMonthIdx;
                  return (
                    <button
                      key={item.month}
                      type="button"
                      onMouseEnter={() => setHoveredMonthIdx(idx)}
                      onFocus={() => setHoveredMonthIdx(idx)}
                      onClick={() => setHoveredMonthIdx(idx)}
                      aria-label={`${item.month}: ${item.domains} referring domains, Domain Rating ${item.dr}`}
                      className="group flex h-full flex-col items-center justify-end gap-2 focus:outline-none"
                    >
                      <span
                        className={`font-mono text-[11px] font-semibold transition-colors ${
                          isActive
                            ? "text-[#4361EE] dark:text-[#93B4FF]"
                            : "text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300"
                        }`}
                      >
                        {item.domains}
                      </span>

                      <div className="flex h-28 w-full items-end">
                        <motion.span
                          initial={prefersReducedMotion ? false : { scaleY: 0 }}
                          animate={inView ? { scaleY: 1 } : { scaleY: 0 }}
                          transition={{
                            duration: 0.45,
                            delay: prefersReducedMotion ? 0 : idx * 0.06,
                            ease: EASE_SMOOTH,
                          }}
                          style={{
                            height: `${item.heightPct}%`,
                            transformOrigin: "50% 100%",
                          }}
                          className={`block w-full rounded-t-lg transition-colors duration-150 will-change-transform ${
                            isActive
                              ? "bg-[#5271FF]"
                              : "bg-slate-200 group-hover:bg-[#5271FF]/60 dark:bg-slate-800 dark:group-hover:bg-[#5271FF]/60"
                          }`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 grid grid-cols-6 text-center font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {AUTHORITY_MONTHS.map((item, idx) => (
                  <span
                    key={item.month}
                    className={
                      idx === hoveredMonthIdx
                        ? "font-bold text-slate-900 dark:text-white"
                        : undefined
                    }
                  >
                    {item.month}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-5 border-t border-slate-200/80 pt-3.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Competitor link-gap radar · Personalized white-hat outreach drafts · 28.4% reply rate
          </p>
        </div>
      </div>
    </section>
  );
}
