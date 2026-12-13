"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  ChevronDown,
  HelpCircle,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import FAQCategorySection from "./FAQCategorySection";
import { FAQ_CATEGORIES, faqsData, type FaqCategory } from "./faqs";

type FilterValue = "All" | FaqCategory;

export default function FAQComponent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<FilterValue>("All");
  const [openQuestions, setOpenQuestions] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    faqsData.slice(0, 3).forEach((item) => {
      initial[item.question] = true;
    });
    return initial;
  });

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return faqsData.filter((faq) => {
      const matchesCategory =
        selectedCategory === "All" || faq.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q) ||
        faq.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<FilterValue, number> = {
      All: faqsData.length,
      "Platform & Vision": 0,
      "Studio & Content": 0,
      "SEO, AEO & GEO": 0,
      "Tools & Portable Apps": 0,
      "Pricing & Privacy": 0,
    };
    faqsData.forEach((faq) => {
      counts[faq.category] += 1;
    });
    return counts;
  }, []);

  const isSearching = searchQuery.trim().length > 0;
  const allVisibleOpen =
    filteredFaqs.length > 0 &&
    filteredFaqs.every((faq) => Boolean(openQuestions[faq.question]));

  const toggleFAQ = (question: string) => {
    setOpenQuestions((prev) => ({
      ...prev,
      [question]: !prev[question],
    }));
  };

  const toggleAllVisible = () => {
    const nextState = !allVisibleOpen;
    setOpenQuestions((prev) => {
      const updated = { ...prev };
      filteredFaqs.forEach((faq) => {
        updated[faq.question] = nextState;
      });
      return updated;
    });
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 py-14 sm:py-20">
      {/* Header */}
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/25 bg-[#5271FF]/10 px-3.5 py-1 text-xs font-bold tracking-[0.1em] text-[#4361EE] uppercase dark:border-[#5271FF]/35 dark:bg-[#5271FF]/15 dark:text-[#9aabff]">
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Knowledge &amp; Support</span>
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
          Clear, direct answers about Do It With AI Studio, Brand DNA, AEO &amp;
          GEO search visibility, our 90+ portable SEO tools, and privacy.
        </p>

        {/* Live Search Bar */}
        <div className="relative mx-auto mt-7 max-w-2xl">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions (e.g., GEO, llms.txt, Brand DNA, Google AI, BYOK)..."
            aria-label="Search frequently asked questions"
            className="w-full rounded-2xl border border-slate-200/90 bg-white py-3.5 pr-11 pl-11 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-[#5271FF] focus:ring-2 focus:ring-[#5271FF]/25 focus:outline-none dark:border-slate-700/90 dark:bg-[#0D1527] dark:text-white dark:placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills + Expand/Collapse Control */}
      <div className="mb-7 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div
          className="flex flex-wrap items-center justify-center gap-2 sm:justify-start"
          role="tablist"
          aria-label="Filter FAQs by category"
        >
          {(["All", ...FAQ_CATEGORIES] as FilterValue[]).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? "border-[#5271FF] bg-[#5271FF] text-white shadow-sm shadow-[#5271FF]/25"
                    : "border-slate-200/90 bg-white text-slate-700 hover:border-[#5271FF]/50 hover:text-[#4361EE] dark:border-slate-700/80 dark:bg-[#0D1527] dark:text-slate-300 dark:hover:border-[#5271FF]/60 dark:hover:text-[#9aabff]"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {categoryCounts[cat]}
                </span>
              </button>
            );
          })}
        </div>

        {filteredFaqs.length > 0 && (
          <button
            type="button"
            onClick={toggleAllVisible}
            className="shrink-0 text-xs font-bold text-[#4361EE] transition hover:underline dark:text-[#9aabff]"
          >
            {allVisibleOpen ? "Collapse all" : "Expand all"}
          </button>
        )}
      </div>

      {/* Main FAQ Accordion */}
      {filteredFaqs.length === 0 ? (
        <div className="mb-14 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-10 text-center dark:border-slate-800 dark:bg-[#0D1527]">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No matching questions found for &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Try a broader keyword or ask our Brand Strategist AI Agent directly.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-[#5271FF] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Reset Filters
            </button>
            <Link
              href="/studio/do-it-ai"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#4361EE]"
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ask Brand Strategist AI</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="mb-14 space-y-3.5">
          {filteredFaqs.map((faq) => {
            const isOpen = isSearching || Boolean(openQuestions[faq.question]);
            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-2xl border bg-white transition-all duration-200 dark:bg-[#0D1527] ${
                  isOpen
                    ? "border-[#5271FF]/45 shadow-md shadow-[#5271FF]/[0.06] dark:border-[#5271FF]/50"
                    : "border-slate-200/90 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleFAQ(faq.question)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <div className="min-w-0 flex-1">
                    <span className="mb-1.5 inline-flex items-center rounded-md bg-[#5271FF]/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#4361EE] uppercase dark:bg-[#5271FF]/20 dark:text-[#9aabff]">
                      {faq.category}
                    </span>
                    <h2 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                      {faq.question}
                    </h2>
                  </div>

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 ${
                      isOpen
                        ? "border-[#5271FF]/30 bg-[#5271FF]/10 text-[#5271FF] dark:bg-[#5271FF]/20 dark:text-[#9aabff]"
                        : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-400"
                    }`}
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6 sm:py-5 dark:border-slate-800/90 dark:bg-[#09101F]">
                    <p className="text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-slate-300">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Existing Topic Category Cards */}
      <FAQCategorySection />

      {/* Bottom Action Banner: Ask Brand Strategist AI or Contact Us */}
      <div className="mt-14 overflow-hidden rounded-3xl border border-[#5271FF]/25 bg-gradient-to-br from-[#5271FF]/[0.08] via-white to-sky-500/[0.06] p-8 text-center shadow-lg shadow-slate-900/[0.04] sm:p-10 dark:border-[#5271FF]/30 dark:from-[#5271FF]/15 dark:via-[#0D1527] dark:to-[#080E1C]">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5271FF]/15 px-3 py-1 text-xs font-bold text-[#4361EE] dark:text-[#9aabff]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Still Have Questions?
        </span>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Ask our Brand Strategist AI Agent—or reach our team directly
        </h2>
        <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Get instant, site-aware strategy answers inside Studio, or send us a
          note if you have a custom workflow, partnership, or account question.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/studio/do-it-ai"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5271FF] to-[#3B6EF5] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#5271FF]/25 transition hover:opacity-95"
          >
            <Bot className="h-4 w-4" aria-hidden="true" />
            <span>Open Brand Strategist AI</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-[#5271FF] dark:hover:text-[#9aabff]"
          >
            <span>Contact Us</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
