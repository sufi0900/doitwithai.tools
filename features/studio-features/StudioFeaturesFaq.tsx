"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { FeatureFaqItem } from "./studio-features-data";
import s from "./studio-features.module.css";

export function StudioFeaturesFaq({ faqs }: { faqs: FeatureFaqItem[] }) {
  // Top row (first 2 FAQs) starts open by default; clicking either side toggles its paired row together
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
      className={`${s.sectionAnchor} mt-16 sm:mt-24`}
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
          Direct answers on how Studio connects Brand DNA, sitemap keyword discovery, AI content
          writing, WordPress publishing, 10-channel distribution, and live SEO audits.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        {faqs.map((item, idx) => {
          const rowIndex = Math.floor(idx / 2);
          const isOpen = openRows.has(rowIndex);
          const panelId = `studio-faq-panel-${idx}`;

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
                <span className="text-[15px] font-bold leading-snug text-slate-900 dark:text-white sm:text-base">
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
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-[15px]">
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
    </section>
  );
}
