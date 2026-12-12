"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FeatureFaqItem } from "./studio-features-data";

export function StudioFeaturesFaq({ faqs }: { faqs: FeatureFaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="studio-faq"
      className="mt-16 sm:mt-24"
      aria-labelledby="studio-faq-heading"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5271FF] dark:text-[#7c9aff]">
          Frequently Asked Questions
        </p>
        <h2
          id="studio-faq-heading"
          className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
        >
          Common Questions About Do It With AI Studio
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Clear answers on how Studio connects Brand DNA, keyword discovery, E-E-A-T article
          writing, 10-channel distribution, and live SEO audits.
        </p>
      </div>

      <div className="mt-8 grid gap-3.5 md:grid-cols-2">
        {faqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.question}
              className={`rounded-2xl border bg-white transition-all dark:bg-[#111827] ${
                isOpen
                  ? "border-[#5271FF]/45 shadow-sm ring-1 ring-[#5271FF]/15 dark:border-[#7c9aff]/45"
                  : "border-slate-200/90 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-start justify-between gap-4 p-5 text-left"
              >
                <span className="text-sm font-bold leading-snug text-slate-900 sm:text-[15px] dark:text-white">
                  {item.question}
                </span>
                <ChevronDown
                  className={`mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[#5271FF] dark:text-[#7c9aff]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-5 pb-5 pt-3.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:border-slate-800/80 dark:text-slate-300">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
