"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Globe,
  Link2,
  MousePointerClick,
  Pause,
  Play,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type SignalKey = "voice" | "sitemap" | "cta";

interface SourceNode {
  id: SignalKey;
  label: string;
  endpoint: string;
  detail: string;
  icon: LucideIcon;
}

const SOURCE_NODES: SourceNode[] = [
  {
    id: "voice",
    label: "Brand Voice",
    endpoint: "/about · Brand DNA",
    detail: "Direct B2B operator tone & product terminology",
    icon: Building2,
  },
  {
    id: "sitemap",
    label: "Live Sitemap",
    endpoint: "/sitemap.xml · 64 URLs",
    detail: "Verified internal links mapped to relevant anchors",
    icon: Link2,
  },
  {
    id: "cta",
    label: "Business Offer",
    endpoint: "/audit · Lead CTA",
    detail: "Topic-matched conversion block inside the article",
    icon: MousePointerClick,
  },
];

const SITEMAP_LINKS = [
  {
    id: "checklist",
    anchor: "SaaS onboarding checklist",
    path: "/guides/saas-onboarding-checklist",
    pageType: "Pillar Guide",
  },
  {
    id: "templates",
    anchor: "lifecycle email templates",
    path: "/templates/onboarding-emails",
    pageType: "Template Library",
  },
  {
    id: "pricing",
    anchor: "team pricing plans",
    path: "/pricing",
    pageType: "Commercial Page",
  },
];

export function BrandAuthorityCtaSection() {
  const [activeSignal, setActiveSignal] = useState<SignalKey>("voice");
  const [selectedLinkId, setSelectedLinkId] = useState<string>("checklist");
  const [autoPlay, setAutoPlay] = useState<boolean>(true);

  useEffect(() => {
    if (!autoPlay) return;
    const order: SignalKey[] = ["voice", "sitemap", "cta"];
    const timer = window.setInterval(() => {
      setActiveSignal((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const activeLink = SITEMAP_LINKS.find((l) => l.id === selectedLinkId) ?? SITEMAP_LINKS[0];

  return (
    <section
      aria-labelledby="brand-authority-cta-heading"
      className="rounded-[26px] border border-slate-300/85 bg-white p-6 shadow-[0_20px_54px_-24px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.04)] sm:p-8 lg:p-10 dark:border-white/[0.09] dark:bg-[#0F172A] dark:shadow-[0_26px_68px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      <style>{`
        @keyframes conduitFlow {
          from { stroke-dashoffset: 64; }
          to { stroke-dashoffset: 0; }
        }
        .brand-conduit-active {
          stroke-dasharray: 10 22;
          animation: conduitFlow 1.1s linear infinite;
          will-change: stroke-dashoffset;
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#4361EE] dark:text-[#93B4FF]">
            Website-Grounded Writing
          </p>
          <h2
            id="brand-authority-cta-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
          >
            Your website powers{" "}
            <span className="text-[#5271FF] dark:text-[#93B4FF]">
              brand voice, sitemap links, and business CTAs
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
            Connect your domain once. Studio reads your positioning, maps live URLs from your XML
            sitemap, and places offer-matched CTAs directly inside every article so organic traffic
            converts into real leads.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((prev) => !prev)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#0B1222] dark:text-slate-300"
        >
          {autoPlay ? (
            <>
              <Pause className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
              <span>Pause flow</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-[#5271FF]" aria-hidden="true" />
              <span>Resume flow</span>
            </>
          )}
        </button>
      </div>

      {/* Motion-Graphics Connected Architecture */}
      <div className="mx-auto mt-8 max-w-5xl">
        {/* Top Row: 3 Live Website Source Nodes */}
        <div className="grid gap-3 md:grid-cols-3">
          {SOURCE_NODES.map((node) => {
            const Icon = node.icon;
            const isActive = activeSignal === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => {
                  setActiveSignal(node.id);
                  setAutoPlay(false);
                }}
                className={`group relative rounded-2xl border p-4 text-left transition duration-200 will-change-transform ${
                  isActive
                    ? "border-[#5271FF] bg-[#5271FF]/5 shadow-md shadow-[#5271FF]/10 dark:bg-[#5271FF]/15"
                    : "border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-[#0B1222] dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl transition ${
                      isActive
                        ? "bg-[#5271FF] text-white"
                        : "bg-white text-slate-600 shadow-xs dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      isActive
                        ? "text-[#4361EE] dark:text-[#93B4FF]"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {node.endpoint}
                  </span>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {node.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {node.detail}
                </p>
              </button>
            );
          })}
        </div>

        {/* 60fps Animated SVG Converging Conduits (Desktop) */}
        <div className="relative hidden h-16 w-full md:block" aria-hidden="true">
          <svg
            viewBox="0 0 900 64"
            fill="none"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Base Subtle Tracks */}
            <path
              d="M 150 0 C 150 38, 450 22, 450 64"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="4 4"
              className="text-slate-300 dark:text-slate-700"
            />
            <path
              d="M 450 0 L 450 64"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="4 4"
              className="text-slate-300 dark:text-slate-700"
            />
            <path
              d="M 750 0 C 750 38, 450 22, 450 64"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="4 4"
              className="text-slate-300 dark:text-slate-700"
            />

            {/* Active Solid + Animated Liquid-Light Pulse */}
            {activeSignal === "voice" && (
              <>
                <path
                  d="M 150 0 C 150 38, 450 22, 450 64"
                  stroke="#5271FF"
                  strokeWidth="3"
                  opacity="0.35"
                />
                <path
                  d="M 150 0 C 150 38, 450 22, 450 64"
                  stroke="#5271FF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="brand-conduit-active"
                />
              </>
            )}
            {activeSignal === "sitemap" && (
              <>
                <path d="M 450 0 L 450 64" stroke="#5271FF" strokeWidth="3" opacity="0.35" />
                <path
                  d="M 450 0 L 450 64"
                  stroke="#5271FF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="brand-conduit-active"
                />
              </>
            )}
            {activeSignal === "cta" && (
              <>
                <path
                  d="M 750 0 C 750 38, 450 22, 450 64"
                  stroke="#5271FF"
                  strokeWidth="3"
                  opacity="0.35"
                />
                <path
                  d="M 750 0 C 750 38, 450 22, 450 64"
                  stroke="#5271FF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="brand-conduit-active"
                />
              </>
            )}
          </svg>
        </div>

        {/* Mobile Compact Connector */}
        <div className="flex justify-center py-2 md:hidden" aria-hidden="true">
          <div className="h-5 w-0.5 rounded-full bg-[#5271FF]" />
        </div>

        {/* Live Published Article Canvas */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md shadow-slate-900/5 dark:border-slate-800 dark:bg-[#0B1120]">
          {/* Browser Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Globe className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
              <span className="font-mono text-[11px] sm:text-xs">
                northstarops.io/blog/cut-first-month-saas-churn
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5271FF]" aria-hidden="true" />
              {activeSignal === "voice"
                ? "Injecting Brand Voice"
                : activeSignal === "sitemap"
                  ? "Mapping 3 Sitemap URLs"
                  : "Embedding Offer CTA"}
            </span>
          </div>

          {/* Editorial Body */}
          <div className="space-y-6 p-6 sm:p-8">
            <div
              className={`rounded-2xl p-4 transition duration-300 ${
                activeSignal === "voice"
                  ? "bg-[#5271FF]/5 ring-1 ring-[#5271FF]/40 dark:bg-[#5271FF]/15"
                  : "bg-transparent"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Northstar Ops Editorial
                </span>
                <span>·</span>
                <span>6 min read</span>
                <span className="font-mono text-[11px] text-[#4361EE] dark:text-[#93B4FF]">
                  · Voice Matched
                </span>
              </div>

              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                How B2B Teams Cut First-Month Churn with Day-3 Activation Emails
              </h3>

              <p className="mt-2.5 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
                Most trial drop-off happens before a new workspace connects its first integration.
                Instead of sending generic feature tours,{" "}
                <span
                  className={`rounded px-1.5 py-0.5 font-semibold transition ${
                    activeSignal === "voice"
                      ? "bg-[#5271FF] text-white"
                      : "text-slate-900 dark:text-white"
                  }`}
                >
                  Northstar Ops
                </span>{" "}
                triggers milestone check-ins from real account activity—matching the direct,
                practical voice operations leads expect.
              </p>
            </div>

            {/* Interactive Sitemap Linking Block */}
            <div
              className={`rounded-2xl p-4 transition duration-300 ${
                activeSignal === "sitemap"
                  ? "bg-[#5271FF]/5 ring-1 ring-[#5271FF]/40 dark:bg-[#5271FF]/15"
                  : "bg-transparent"
              }`}
            >
              <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
                Before rewriting your welcome sequence, benchmark your funnel with our{" "}
                <button
                  type="button"
                  onClick={() => {
                    setActiveSignal("sitemap");
                    setSelectedLinkId("checklist");
                    setAutoPlay(false);
                  }}
                  className={`inline font-semibold underline decoration-[#5271FF] underline-offset-4 transition ${
                    selectedLinkId === "checklist" && activeSignal === "sitemap"
                      ? "rounded bg-[#5271FF] px-1.5 py-0.5 text-white no-underline"
                      : "text-[#4361EE] hover:text-[#3B5BDB] dark:text-[#93B4FF]"
                  }`}
                >
                  SaaS onboarding checklist
                </button>{" "}
                and pull proven triggers from our{" "}
                <button
                  type="button"
                  onClick={() => {
                    setActiveSignal("sitemap");
                    setSelectedLinkId("templates");
                    setAutoPlay(false);
                  }}
                  className={`inline font-semibold underline decoration-[#5271FF] underline-offset-4 transition ${
                    selectedLinkId === "templates" && activeSignal === "sitemap"
                      ? "rounded bg-[#5271FF] px-1.5 py-0.5 text-white no-underline"
                      : "text-[#4361EE] hover:text-[#3B5BDB] dark:text-[#93B4FF]"
                  }`}
                >
                  lifecycle email templates
                </button>
                . When scaling across client accounts, compare usage tiers on our{" "}
                <button
                  type="button"
                  onClick={() => {
                    setActiveSignal("sitemap");
                    setSelectedLinkId("pricing");
                    setAutoPlay(false);
                  }}
                  className={`inline font-semibold underline decoration-[#5271FF] underline-offset-4 transition ${
                    selectedLinkId === "pricing" && activeSignal === "sitemap"
                      ? "rounded bg-[#5271FF] px-1.5 py-0.5 text-white no-underline"
                      : "text-[#4361EE] hover:text-[#3B5BDB] dark:text-[#93B4FF]"
                  }`}
                >
                  team pricing plans
                </button>
                .
              </p>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-[#0F172A]">
                <div className="flex items-center gap-2 font-mono text-[11px] text-slate-700 dark:text-slate-200">
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-[#5271FF]" aria-hidden="true" />
                  <span className="truncate">northstarops.io{activeLink.path}</span>
                </div>
                <span className="font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                  {activeLink.pageType} · Verified from sitemap.xml
                </span>
              </div>
            </div>

            {/* Embedded Business CTA Block */}
            <div
              onClick={() => {
                setActiveSignal("cta");
                setAutoPlay(false);
              }}
              className={`cursor-pointer rounded-2xl border p-5 transition duration-300 ${
                activeSignal === "cta"
                  ? "border-[#5271FF] bg-[#5271FF]/5 shadow-md shadow-[#5271FF]/15 ring-1 ring-[#5271FF]/40 dark:bg-[#5271FF]/15"
                  : "border-slate-200 bg-slate-50/80 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A]"
              }`}
            >
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                    Built-In Business CTA · Northstar Ops
                  </p>
                  <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                    Audit your trial onboarding flow in 10 minutes
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Connect your workspace and spot where new signups stall before Day 7.
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-[#5271FF]/25">
                  <span>Start Free Audit</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
