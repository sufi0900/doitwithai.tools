"use client";

import { useState } from "react";

export interface CaseStudyFaqItem {
  q: string;
  a: string;
}

interface CaseStudyFaqProps {
  items: CaseStudyFaqItem[];
}

export function CaseStudyFaq({ items }: CaseStudyFaqProps) {
  const [openIndices, setOpenIndices] = useState<Set<number>>(
    () => new Set(items.map((_, index) => index))
  );

  const toggleItem = (idx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndices.has(idx);
        const panelId = `case-study-faq-panel-${idx}`;

        return (
          <div
            key={item.q}
            className={`overflow-hidden rounded-2xl border transition-colors duration-200 ease-out ${
              isOpen
                ? "border-[#5271FF]/35 bg-[#5271FF]/[0.03] dark:border-[#5271FF]/40 dark:bg-[#111827]"
                : "border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827] dark:hover:border-slate-700"
            }`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleItem(idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5271FF]/50"
            >
              <span className="text-base font-semibold leading-snug text-slate-900 dark:text-white">
                {item.q}
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ease-out ${
                  isOpen
                    ? "border-[#5271FF]/30 bg-[#5271FF]/10 text-[#5271FF] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/20 dark:text-[#8198FF]"
                    : "border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-[#0F1523] dark:text-slate-400"
                }`}
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  className={`h-4 w-4 transition-transform duration-300 ease-out motion-reduce:transition-none ${
                    isOpen ? "rotate-180" : "rotate-0"
                  }`}
                >
                  <path
                    d="M5.5 7.75L10 12.25L14.5 7.75"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>

            <div
              id={panelId}
              aria-hidden={!isOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-slate-200/80 px-5 pb-5 pt-3.5 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {item.a}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
