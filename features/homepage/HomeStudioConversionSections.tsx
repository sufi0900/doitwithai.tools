"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Plus, Wrench } from "lucide-react";
import { HOMEPAGE_FAQS } from "./content";

const PRICING_TIERS = [
  {
    name: "Free",
    price: "$0",
    cadence: "/mo forever",
    tagline: "Test the complete Studio loop on 1 website — renews monthly.",
    popular: false,
    ctaLabel: "Open Studio Free",
    ctaHref: "/studio",
    highlights: [
      "1 connected website & Brand Knowledge Vault",
      "2 full articles & 6 AI visuals / mo",
      "2 active social studio channels + 1-click WordPress",
      "Core AI Team Feed + GSC & Growth Tracker sync",
    ],
  },
  {
    name: "Starter",
    price: "$9",
    cadence: "/mo",
    tagline: "5× more writing, guided social channels, and keyword intelligence.",
    popular: false,
    ctaLabel: "View Starter Plan",
    ctaHref: "/pricing",
    highlights: [
      "1 connected website (10 Vault assets · Hybrid RAG)",
      "10 full articles & 30 AI visuals / mo",
      "3 active social channels (30 guided drafts & live posts)",
      "AI Team Feed, 15 keyword runs & 5 SEO audits / mo",
    ],
  },
  {
    name: "Pro",
    price: "$19",
    cadence: "/mo",
    tagline: "Full Studio unlocked: all 14+ platforms, 22-agent Team Feed & Proof Embeds.",
    popular: true,
    ctaLabel: "Get Pro Access",
    ctaHref: "/pricing",
    highlights: [
      "3 connected websites & Live Google SERP research",
      "25 full articles & 75 AI visuals / mo",
      "All 14+ social modes + 8-channel OAuth (incl. MP4 Shorts/TikTok)",
      "Full 22-agent AI Team Feed + verifiable Growth Proof Embeds",
    ],
  },
  {
    name: "Agency",
    price: "$49",
    cadence: "/mo",
    tagline: "Multi-site authority scale built for SEO agencies and content teams.",
    popular: false,
    ctaLabel: "Explore Agency Plan",
    ctaHref: "/pricing",
    highlights: [
      "15 connected websites (100 Vault assets per domain)",
      "75 full articles & 225 AI visuals / mo",
      "All 14+ social modes (500 live posts & 50 MP4s / mo)",
      "15 isolated 22-agent AI Teams + agency Growth Proof Embeds",
    ],
  },
];

export function HomePricingPreview() {
  return (
    <section
      id="pricing-preview"
      aria-labelledby="pricing-preview-title"
      className="border-b border-slate-200/90 bg-white py-20 sm:py-24 dark:border-slate-800/80 dark:bg-[#0D1426]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#4A6CF7] uppercase dark:text-[#93B4FF]">
            Simple, Transparent Pricing
          </p>
          <h2
            id="pricing-preview-title"
            className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Start free, upgrade only when your growth scales
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Every plan includes your connected website workspace, WordPress
            publishing, and daily growth tracking—no credit card required.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`relative flex flex-col rounded-2xl border p-6 transition-all duration-200 hover:-translate-y-0.5 ${
                tier.popular
                  ? "border-[#5271FF] bg-gradient-to-b from-[#5271FF]/[0.07] via-white to-white shadow-[0_20px_48px_-20px_rgba(82,113,255,0.45)] dark:border-[#6E8BFF] dark:from-[#5271FF]/20 dark:via-[#111B33] dark:to-[#0F172A]"
                  : "border-slate-200/95 bg-white shadow-[0_8px_24px_-14px_rgba(15,23,42,0.12)] hover:border-slate-300 dark:border-slate-800 dark:bg-[#11192E]/90 dark:shadow-none dark:hover:border-slate-700"
              }`}
            >
              {tier.popular && (
                <span className="absolute -top-3 right-5 rounded-full bg-[#5271FF] px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase shadow-sm">
                  Most Popular
                </span>
              )}
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {tier.name}
                </h3>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white">
                    {tier.price}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {tier.cadence}
                  </span>
                </div>
                <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {tier.tagline}
                </p>
              </div>

              <ul className="mt-5 flex-1 space-y-2.5 border-t border-slate-200/80 pt-5 dark:border-slate-800">
                {tier.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[13px] leading-snug text-slate-700 dark:text-slate-200"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#5271FF] dark:text-[#93B4FF]"
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={tier.ctaHref}
                className={`mt-6 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition ${
                  tier.popular
                    ? "bg-[#5271FF] text-white shadow-sm hover:bg-[#415FE8]"
                    : "border border-slate-300 bg-white text-slate-800 hover:border-[#5271FF]/60 hover:text-[#4A6CF7] dark:border-slate-700 dark:bg-[#0D1426] dark:text-slate-100 dark:hover:border-[#6E8BFF]"
                }`}
              >
                <span>{tier.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>

        {/* Compact Standalone Free Tools Utility Strip */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-slate-50/90 px-5 py-4 sm:flex-row sm:px-6 dark:border-slate-800 dark:bg-[#111B33]/80">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <span className="hidden h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF]/12 text-[#4A6CF7] sm:grid dark:bg-[#5271FF]/20 dark:text-[#93B4FF]">
              <Wrench className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              <strong className="font-semibold text-slate-900 dark:text-white">
                Just need a quick standalone check?
              </strong>{" "}
              Use our library of 100+ free browser SEO and content utilities—no
              signup required.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#5271FF]/30 bg-[#5271FF]/10 px-4 py-2 text-xs font-semibold text-[#3B5BDB] transition hover:bg-[#5271FF] hover:text-white dark:border-[#6E8BFF]/35 dark:bg-[#5271FF]/20 dark:text-[#93B4FF] dark:hover:bg-[#5271FF] dark:hover:text-white"
          >
            <span>Explore 100+ Free Tools</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomeStudioFaq() {
  const [openRows, setOpenRows] = useState<Set<number>>(() => new Set([0]));

  const toggleRow = (rowIndex: number) => {
    setOpenRows((prev) => {
      const next = new Set(prev);
      if (next.has(rowIndex)) {
        next.delete(rowIndex);
      } else {
        next.add(rowIndex);
      }
      return next;
    });
  };

  return (
    <section
      id="studio-faq"
      aria-labelledby="studio-faq-title"
      className="border-b border-slate-200/90 bg-[#F6F8FD] py-20 sm:py-24 dark:border-slate-800/80 dark:bg-[#090F1E]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#4361EE] uppercase dark:text-[#93B4FF]">
            FAQ · Everything You Need to Know
          </p>
          <h2
            id="studio-faq-title"
            className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            Frequently asked questions
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-400">
            Clear answers on website-connected SEO, brand-personalized writing,
            guided 14+ social workflows, your 22-agent AI Team, and daily growth tracking.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {HOMEPAGE_FAQS.map((item, idx) => {
            const rowIndex = Math.floor(idx / 2);
            const isOpen = openRows.has(rowIndex);
            const panelId = `home-studio-faq-panel-${idx}`;

            return (
              <div
                key={item.question}
                className={`flex flex-col rounded-2xl border transition-all duration-300 ease-out ${
                  isOpen
                    ? "border-[#5271FF]/60 bg-white shadow-[0_12px_28px_-14px_rgba(82,113,255,0.28)] dark:border-[#5271FF]/50 dark:bg-[#11192D] dark:shadow-black/30"
                    : "border-slate-300/95 bg-white shadow-[0_6px_16px_-10px_rgba(15,23,42,0.16)] hover:-translate-y-0.5 hover:border-[#5271FF]/55 hover:shadow-md dark:border-slate-800 dark:bg-[#0D1424] dark:shadow-none dark:hover:border-[#5271FF]/40 dark:hover:bg-[#10182B]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleRow(rowIndex)}
                  className="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left sm:p-6"
                >
                  <span className="text-[15px] font-bold leading-snug text-slate-900 sm:text-base dark:text-white">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-all duration-300 ease-out ${
                      isOpen
                        ? "rotate-45 border-[#5271FF]/50 bg-[#5271FF]/15 text-[#4361EE] dark:border-[#7C9AFF]/50 dark:bg-[#5271FF]/20 dark:text-[#93B4FF]"
                        : "rotate-0 border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300"
                    }`}
                  >
                    <Plus className="h-4 w-4" strokeWidth={2.25} />
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                      <div className="border-t border-slate-200 pt-4 dark:border-slate-800/90">
                        <p className="text-sm leading-relaxed text-slate-700 sm:text-[15px] dark:text-slate-300">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
