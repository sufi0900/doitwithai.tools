"use client";

import React, { useState } from "react";
import { ArrowUpRight, Building2, Globe, Link2, MousePointerClick } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type SignalKey = "voice" | "sitemap" | "cta";

interface SourceSignal {
  id: SignalKey;
  label: string;
  meta: string;
  icon: LucideIcon;
}

const SOURCE_SIGNALS: SourceSignal[] = [
  { id: "voice", label: "Brand Voice", meta: "Direct · B2B SaaS", icon: Building2 },
  { id: "sitemap", label: "Sitemap Links", meta: "64 live URLs", icon: Link2 },
  { id: "cta", label: "Business Offer CTA", meta: "10-Min Audit", icon: MousePointerClick },
];

const INLINE_LINKS = [
  {
    id: "checklist",
    anchor: "SaaS onboarding checklist",
    url: "northstarops.io/guides/saas-onboarding-checklist",
    role: "Pillar Guide",
  },
  {
    id: "templates",
    anchor: "lifecycle email templates",
    url: "northstarops.io/templates/onboarding-emails",
    role: "Resource Hub",
  },
  {
    id: "pricing",
    anchor: "team pricing plans",
    url: "northstarops.io/pricing",
    role: "Commercial Page",
  },
];

export function BrandAuthorityCtaSection() {
  const [activeSignal, setActiveSignal] = useState<SignalKey>("sitemap");
  const [selectedLinkId, setSelectedLinkId] = useState<string>("checklist");

  const activeLink = INLINE_LINKS.find((item) => item.id === selectedLinkId) ?? INLINE_LINKS[0];

  return (
    <section
      aria-labelledby="brand-authority-cta-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-8 lg:p-10"
    >
      {/* Centered Editorial Header */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold tracking-wide text-[#4361EE] dark:text-[#93B4FF]">
          Website-Grounded Writing
        </p>
        <h2
          id="brand-authority-cta-heading"
          className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
        >
          Your website feeds{" "}
          <span className="text-[#5271FF] dark:text-[#93B4FF]">
            voice, sitemap links, and business CTAs
          </span>{" "}
          straight into every article
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          Connect your domain once. Instead of publishing generic copy, Studio pulls your real
          positioning, links live pages from your XML sitemap, and places a contextual offer block
          where readers are ready to act.
        </p>
      </div>

      {/* Connected Source Strip -> Article Canvas */}
      <div className="mx-auto mt-8 max-w-4xl">
        {/* Top Connected Domain Hub */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0B1222] sm:p-4">
          <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
            <div className="flex items-center gap-2.5 px-1">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#5271FF] text-white">
                <Globe className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Connected Site · northstarops.io
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Select a synced layer to inspect it inside the article below
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {SOURCE_SIGNALS.map((sig) => {
                const Icon = sig.icon;
                const isSelected = activeSignal === sig.id;
                return (
                  <button
                    key={sig.id}
                    type="button"
                    onClick={() => setActiveSignal(sig.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition will-change-transform ${
                      isSelected
                        ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#5271FF]/50 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{sig.label}</span>
                    <span
                      className={`hidden font-mono text-[10px] sm:inline ${
                        isSelected ? "text-white/80" : "text-slate-400"
                      }`}
                    >
                      {sig.meta}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clean Vertical Flow Connector */}
        <div className="flex justify-center py-2" aria-hidden="true">
          <div className="flex flex-col items-center">
            <div className="h-5 w-0.5 bg-[#5271FF]/50" />
            <div className="h-2 w-2 rounded-full bg-[#5271FF]" />
          </div>
        </div>

        {/* Realistic Published Article Frame */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md shadow-slate-900/5 dark:border-slate-800 dark:bg-[#0B1120]">
          {/* Browser Chrome */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>
            <span className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
              https://northstarops.io/blog/cut-first-month-saas-churn
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#4361EE] dark:text-[#93B4FF]">
              Live Draft
            </span>
          </div>

          {/* Editorial Canvas */}
          <div className="space-y-6 p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Northstar Ops Editorial
                </span>
                <span>·</span>
                <span>6 min read</span>
                {activeSignal === "voice" && (
                  <span className="rounded-md bg-[#5271FF]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#3B5BDB] dark:bg-[#5271FF]/25 dark:text-[#BFD4FF]">
                    Tone: Direct B2B Operator
                  </span>
                )}
              </div>

              <h3 className="mt-2.5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                How B2B Teams Cut First-Month Churn with Day-3 Activation Emails
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
                Most trial drop-off happens before a new account connects its first workflow.
                Instead of blasting generic product tours,{" "}
                <span
                  className={`rounded px-1.5 py-0.5 font-semibold transition duration-200 ${
                    activeSignal === "voice"
                      ? "bg-[#5271FF]/15 text-[#3B5BDB] ring-1 ring-[#5271FF]/40 dark:bg-[#5271FF]/25 dark:text-[#BFD4FF]"
                      : "text-slate-900 dark:text-white"
                  }`}
                >
                  Northstar Ops
                </span>{" "}
                triggers milestone check-ins from real workspace activity—speaking directly to how
                operations leads evaluate retention software.
              </p>
            </div>

            {/* Paragraph with Interactive Sitemap Internal Links */}
            <div>
              <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 sm:text-base">
                Before rewriting your welcome sequence, benchmark your funnel with our{" "}
                <button
                  type="button"
                  onClick={() => {
                    setActiveSignal("sitemap");
                    setSelectedLinkId("checklist");
                  }}
                  className={`inline font-semibold underline decoration-[#5271FF] underline-offset-4 transition ${
                    activeSignal === "sitemap" && selectedLinkId === "checklist"
                      ? "rounded bg-[#5271FF]/15 px-1 text-[#3B5BDB] dark:bg-[#5271FF]/30 dark:text-[#BFD4FF]"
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
                  }}
                  className={`inline font-semibold underline decoration-[#5271FF] underline-offset-4 transition ${
                    activeSignal === "sitemap" && selectedLinkId === "templates"
                      ? "rounded bg-[#5271FF]/15 px-1 text-[#3B5BDB] dark:bg-[#5271FF]/30 dark:text-[#BFD4FF]"
                      : "text-[#4361EE] hover:text-[#3B5BDB] dark:text-[#93B4FF]"
                  }`}
                >
                  lifecycle email templates
                </button>
                . When you roll this out across client workspaces, compare seat limits on our{" "}
                <button
                  type="button"
                  onClick={() => {
                    setActiveSignal("sitemap");
                    setSelectedLinkId("pricing");
                  }}
                  className={`inline font-semibold underline decoration-[#5271FF] underline-offset-4 transition ${
                    activeSignal === "sitemap" && selectedLinkId === "pricing"
                      ? "rounded bg-[#5271FF]/15 px-1 text-[#3B5BDB] dark:bg-[#5271FF]/30 dark:text-[#BFD4FF]"
                      : "text-[#4361EE] hover:text-[#3B5BDB] dark:text-[#93B4FF]"
                  }`}
                >
                  team pricing plans
                </button>
                .
              </p>

              {/* Inline Sitemap Link Inspector Bar */}
              <div
                className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs transition duration-200 ${
                  activeSignal === "sitemap"
                    ? "border-[#5271FF]/40 bg-[#5271FF]/5 dark:bg-[#5271FF]/15"
                    : "border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-[#0F172A]/70"
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-[11px] text-slate-700 dark:text-slate-200">
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-[#5271FF]" aria-hidden="true" />
                  <span className="truncate">{activeLink.url}</span>
                </div>
                <span className="font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                  Verified Sitemap Match · {activeLink.role}
                </span>
              </div>
            </div>

            {/* Embedded Business CTA Block */}
            <div
              onClick={() => setActiveSignal("cta")}
              className={`cursor-pointer rounded-2xl border p-5 transition duration-200 ${
                activeSignal === "cta"
                  ? "border-[#5271FF] bg-[#5271FF]/5 ring-2 ring-[#5271FF]/20 dark:bg-[#5271FF]/15"
                  : "border-slate-200 bg-slate-50/80 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0F172A]"
              }`}
            >
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                    Embedded Business CTA · Matched to Article Topic
                  </p>
                  <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                    Audit your trial onboarding flow in 10 minutes
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Connect Northstar Ops to pinpoint where new signups stall before Day 7.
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
