"use client";

import React, { useState } from "react";
import { CalendarDays, CheckCircle2, Clock, FileText, Sparkles } from "lucide-react";

interface ScheduledPost {
  day: number;
  title: string;
  keyword: string;
  status: "Published" | "Drafting" | "Queued";
  words: string;
}

const SCHEDULED_POSTS: ScheduledPost[] = [
  { day: 2, title: "AI Meta Description Tutorial", keyword: "ai meta description generator", status: "Published", words: "2,658w" },
  { day: 5, title: "Internal Link Architecture Audit", keyword: "internal linking strategy", status: "Published", words: "2,140w" },
  { day: 8, title: "B2B SaaS Onboarding Checklist", keyword: "saas onboarding checklist", status: "Drafting", words: "1,980w" },
  { day: 11, title: "Google AI Overviews Playbook", keyword: "rank in google ai overviews", status: "Queued", words: "2,400w target" },
  { day: 15, title: "FAQPage JSON-LD Schema Guide", keyword: "faqpage schema json-ld", status: "Queued", words: "1,850w target" },
  { day: 18, title: "Content Decay Refresh Sprint", keyword: "content decay seo audit", status: "Queued", words: "2,100w target" },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAYS = Array.from({ length: 21 }, (_, idx) => idx + 1);

export function KeywordCalendarSection() {
  const [selectedDay, setSelectedDay] = useState<number>(8);
  const selectedPost =
    SCHEDULED_POSTS.find((p) => p.day === selectedDay) ?? SCHEDULED_POSTS[2];

  return (
    <section
      aria-labelledby="calendar-section-heading"
      className="rounded-[24px] border border-slate-300/80 bg-white p-5 shadow-[0_18px_46px_-18px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <CalendarDays className="h-3.5 w-3.5" />
            Editorial Content Calendar
          </span>
          <h2
            id="calendar-section-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Plan weeks of search-backed articles on one visual calendar
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Turn tracked keywords into scheduled briefs across your monthly publishing sprint. Click
            any scheduled slot below to inspect its brief status and target keyword.
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Published
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#5271FF]" /> Drafting
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> Queued
          </span>
        </div>
      </div>

      {/* True 7-Column Monthly Calendar Grid */}
      <div className="mt-6 overflow-x-auto">
        <div className="min-w-[640px] overflow-hidden rounded-xl border border-slate-300/80 dark:border-slate-800">
          {/* Weekday Header */}
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-100/90 text-center text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-400">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-2.5">
                {wd}
              </div>
            ))}
          </div>

          {/* 3-Week Date Cells */}
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-[#0F1523]">
            {DAYS.map((day) => {
              const post = SCHEDULED_POSTS.find((p) => p.day === day);
              const isSelected = post && selectedDay === day;
              return (
                <div
                  key={day}
                  className={`min-h-[86px] p-2 transition ${
                    isSelected
                      ? "bg-[#5271FF]/[0.08] dark:bg-[#5271FF]/12"
                      : "hover:bg-slate-50 dark:hover:bg-slate-900/50"
                  }`}
                >
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-500">
                    {day}
                  </span>

                  {post && (
                    <button
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={`mt-1.5 w-full rounded-lg border p-1.5 text-left transition ${
                        post.status === "Published"
                          ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
                          : post.status === "Drafting"
                            ? "border-[#5271FF]/45 bg-[#5271FF]/15 text-[#2E48C7] dark:text-[#C7D6FF]"
                            : "border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200"
                      }`}
                    >
                      <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase">
                        {post.status === "Published" ? (
                          <CheckCircle2 className="h-2.5 w-2.5 shrink-0" />
                        ) : post.status === "Drafting" ? (
                          <Sparkles className="h-2.5 w-2.5 shrink-0" />
                        ) : (
                          <Clock className="h-2.5 w-2.5 shrink-0" />
                        )}
                        {post.status}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-[10.5px] font-bold leading-tight">
                        {post.title}
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Calendar Brief Inspector Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/95 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-[#0B101D]">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]">
            <FileText className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              Day {selectedPost.day}: {selectedPost.title}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Target keyword:{" "}
              <strong className="text-slate-700 dark:text-slate-200">{selectedPost.keyword}</strong>{" "}
              · {selectedPost.words}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold text-[#4A6CF7] dark:text-[#93B4FF]">
          Status: {selectedPost.status}
        </span>
      </div>
    </section>
  );
}
