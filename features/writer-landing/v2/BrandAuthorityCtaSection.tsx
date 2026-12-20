"use client";

import React, { useState } from "react";
import { ArrowUpRight, Building2, Globe, Link2, MousePointerClick } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type LayerId = "brand" | "sitemap" | "cta";

interface AuthorityLayer {
  id: LayerId;
  step: string;
  title: string;
  summary: string;
  metric: string;
  icon: LucideIcon;
}

const LAYERS: AuthorityLayer[] = [
  {
    id: "brand",
    step: "01",
    title: "Brand DNA & Business Context",
    summary:
      "Reads your live website once to capture your positioning, product terminology, and editorial tone—so every draft sounds like your team wrote it.",
    metric: "Voice + Offers Synced",
    icon: Building2,
  },
  {
    id: "sitemap",
    step: "02",
    title: "Automatic XML Sitemap Internal Links",
    summary:
      "Maps real URLs from your connected sitemap and weaves natural, varied anchor text straight into relevant paragraphs—no invented links or manual hunting.",
    metric: "4 Verified URLs Linked",
    icon: Link2,
  },
  {
    id: "cta",
    step: "03",
    title: "Built-In Contextual Business CTAs",
    summary:
      "Places a conversion-focused callout tied directly to the reader's problem and your actual offer, turning organic search traffic into qualified leads.",
    metric: "Offer-Matched Lead Block",
    icon: MousePointerClick,
  },
];

const SITEMAP_LINKS = [
  { anchor: "SaaS onboarding checklist", path: "/guides/saas-onboarding-checklist" },
  { anchor: "automated lifecycle templates", path: "/templates/onboarding-emails" },
  { anchor: "team pricing plans", path: "/pricing" },
];

export function BrandAuthorityCtaSection() {
  const [activeLayer, setActiveLayer] = useState<LayerId>("brand");

  return (
    <section
      aria-labelledby="brand-authority-cta-heading"
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0F172A] sm:p-8 lg:p-10"
    >
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-semibold tracking-wide text-[#4361EE] dark:text-[#93B4FF]">
          Website-Grounded Writing
        </p>
        <h2
          id="brand-authority-cta-heading"
          className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl"
        >
          Every article writes for your real business—with{" "}
          <span className="text-[#5271FF] dark:text-[#93B4FF]">
            sitemap links and built-in CTAs
          </span>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          Generic AI drafts sound interchangeable because they know nothing about your company.
          Connect your domain once so every draft reflects your product, links your priority pages,
          and guides readers toward your offer.
        </p>
      </div>

      {/* Main Split Canvas */}
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: 3 Interactive Layer Selectors */}
        <div className="space-y-3 lg:col-span-5">
          {LAYERS.map((layer) => {
            const Icon = layer.icon;
            const isActive = activeLayer === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveLayer(layer.id)}
                className={`group w-full rounded-2xl border p-5 text-left transition duration-200 will-change-transform ${
                  isActive
                    ? "border-[#5271FF] bg-[#5271FF]/5 shadow-sm dark:border-[#5271FF] dark:bg-[#5271FF]/15"
                    : "border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-[#0B1222] dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition ${
                        isActive
                          ? "bg-[#5271FF] text-white"
                          : "bg-slate-200/80 text-slate-600 group-hover:bg-[#5271FF]/15 group-hover:text-[#4361EE] dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {layer.step}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                        {layer.title}
                      </h3>
                    </div>
                  </div>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                  {layer.summary}
                </p>
                <p
                  className={`mt-3 text-xs font-semibold ${
                    isActive
                      ? "text-[#3B5BDB] dark:text-[#93B4FF]"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {layer.metric}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right: Live Editorial Draft Canvas */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-[#0B1120] lg:col-span-7">
          {/* Document Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Globe className="h-4 w-4 text-[#5271FF]" aria-hidden="true" />
              <span>northstarops.io</span>
              <span className="text-slate-300 dark:text-slate-600">/</span>
              <span className="text-slate-500 dark:text-slate-400">
                reduce-saas-churn-onboarding
              </span>
            </div>
            <span className="font-mono text-[11px] font-semibold text-[#3B5BDB] dark:text-[#93B4FF]">
              {activeLayer === "brand"
                ? "Brand DNA Active"
                : activeLayer === "sitemap"
                  ? "Sitemap Synced · 64 URLs"
                  : "CTA Block Active"}
            </span>
          </div>

          {/* Live Article Body */}
          <div className="space-y-5 p-6 sm:p-7">
            {/* Layer 1: Brand DNA Voice Block */}
            <div
              className={`rounded-xl border-l-4 pl-4 pr-3 py-2 transition duration-200 ${
                activeLayer === "brand"
                  ? "border-[#5271FF] bg-[#5271FF]/5 dark:bg-[#5271FF]/15"
                  : "border-transparent"
              }`}
            >
              <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-xl">
                How B2B Teams Cut First-Month Churn with Day-3 Activation Emails
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Most trial drop-off happens before a customer connects their first workflow. Instead
                of sending generic product tours,{" "}
                <span
                  className={`rounded px-1 font-semibold transition ${
                    activeLayer === "brand"
                      ? "bg-[#5271FF]/15 text-[#3B5BDB] dark:bg-[#5271FF]/30 dark:text-[#BFD4FF]"
                      : "text-slate-900 dark:text-white"
                  }`}
                >
                  Northstar Ops
                </span>{" "}
                triggers milestone check-ins based on real workspace events—keeping messaging direct,
                practical, and aligned with how operations leads actually evaluate software.
              </p>
            </div>

            {/* Layer 2: Sitemap Internal Links Block */}
            <div
              className={`rounded-xl border-l-4 pl-4 pr-3 py-2 transition duration-200 ${
                activeLayer === "sitemap"
                  ? "border-[#5271FF] bg-[#5271FF]/5 dark:bg-[#5271FF]/15"
                  : "border-transparent"
              }`}
            >
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                Before rewriting your welcome sequence, benchmark your current setup against our{" "}
                <span
                  className={`inline-flex items-center gap-0.5 rounded px-1 font-semibold underline decoration-[#5271FF] underline-offset-4 transition ${
                    activeLayer === "sitemap"
                      ? "bg-[#5271FF]/15 text-[#3B5BDB] dark:bg-[#5271FF]/30 dark:text-[#BFD4FF]"
                      : "text-[#4361EE] dark:text-[#93B4FF]"
                  }`}
                >
                  SaaS onboarding checklist
                </span>{" "}
                and pull proven triggers from our{" "}
                <span
                  className={`inline-flex items-center gap-0.5 rounded px-1 font-semibold underline decoration-[#5271FF] underline-offset-4 transition ${
                    activeLayer === "sitemap"
                      ? "bg-[#5271FF]/15 text-[#3B5BDB] dark:bg-[#5271FF]/30 dark:text-[#BFD4FF]"
                      : "text-[#4361EE] dark:text-[#93B4FF]"
                  }`}
                >
                  automated lifecycle templates
                </span>
                . When you are ready to scale across client accounts, compare usage limits on our{" "}
                <span
                  className={`inline-flex items-center gap-0.5 rounded px-1 font-semibold underline decoration-[#5271FF] underline-offset-4 transition ${
                    activeLayer === "sitemap"
                      ? "bg-[#5271FF]/15 text-[#3B5BDB] dark:bg-[#5271FF]/30 dark:text-[#BFD4FF]"
                      : "text-[#4361EE] dark:text-[#93B4FF]"
                  }`}
                >
                  team pricing plans
                </span>
                .
              </p>

              {activeLayer === "sitemap" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {SITEMAP_LINKS.map((item) => (
                    <span
                      key={item.path}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#5271FF]/30 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 dark:border-[#5271FF]/40 dark:bg-[#0F172A] dark:text-slate-200"
                    >
                      <Link2 className="h-3 w-3 text-[#5271FF]" aria-hidden="true" />
                      {item.path}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Layer 3: Built-In Contextual Business CTA */}
            <div
              className={`rounded-2xl border p-5 transition duration-200 ${
                activeLayer === "cta"
                  ? "border-[#5271FF] bg-white shadow-md shadow-[#5271FF]/10 dark:border-[#5271FF] dark:bg-[#111B33]"
                  : "border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-[#0F172A]/80"
              }`}
            >
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-[#4361EE] dark:text-[#93B4FF]">
                    Built-In Article CTA · Northstar Ops
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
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
