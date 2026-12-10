"use client";

import { useState } from "react";
import { ChevronDown, MessageCircleQuestion } from "lucide-react";

export default function ToolFaq({
  title = "Frequently asked questions",
  faqs,
}: {
  title?: string;
  faqs: { question: string; answer: string }[];
}) {
  const [openIndices, setOpenIndices] = useState<Record<number, boolean>>({});

  const toggleItem = (index: number) => {
    setOpenIndices((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <section className="border-t border-slate-200 bg-slate-50 py-16 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#5271ff]/10 text-[#5271ff]">
            <MessageCircleQuestion />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#5271ff]">
              Questions and answers
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-950 dark:text-white sm:text-3xl">
              {title}
            </h2>
          </div>
        </div>
        <div className="space-y-3">
          {faqs.map((f, i) => {
            const isOpen = Boolean(openIndices[i]);
            const panelId = `tool-faq-panel-${i}`;
            const buttonId = `tool-faq-trigger-${i}`;

            return (
              <div
                key={f.question}
                className={`rounded-2xl border bg-white shadow-sm transition-colors duration-200 dark:bg-slate-900 ${
                  isOpen
                    ? "border-[#5271ff]/45 shadow-md shadow-[#5271ff]/5 dark:border-[#5271ff]/50"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                }`}
              >
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(i)}
                    className="flex w-full cursor-pointer items-center gap-4 rounded-2xl p-5 text-left text-sm font-bold text-slate-950 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#5271ff] dark:text-white"
                  >
                    <span
                      aria-hidden
                      className="text-xs font-black tabular-nums text-[#5271ff]"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">{f.question}</span>
                    <ChevronDown
                      aria-hidden
                      className={`h-4 w-4 shrink-0 text-[#5271ff] transition-transform duration-300 ease-out motion-reduce:transition-none ${
                        isOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-5">
                      <p
                        className={`border-t border-slate-100 pt-4 text-sm leading-7 text-slate-600 transition-transform duration-300 ease-out motion-reduce:transition-none dark:border-slate-800 dark:text-slate-300 ${
                          isOpen ? "translate-y-0" : "-translate-y-1"
                        }`}
                      >
                        {f.answer}
                      </p>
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
