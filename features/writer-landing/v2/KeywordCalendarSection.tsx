"use client";

import React, { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";

type PostStatus = "Published" | "Written" | "In Progress" | "Drafting" | "Queued";

interface ScheduledPost {
  day: number;
  title: string;
  keyword: string;
  status: PostStatus;
  words: string;
}

const STATUS_ORDER: PostStatus[] = [
  "Queued",
  "Drafting",
  "In Progress",
  "Written",
  "Published",
];

const STATUS_META: Record<
  PostStatus,
  {
    dot: string;
    card: string;
    badge: string;
    filterActive: string;
  }
> = {
  Published: {
    dot: "bg-emerald-500",
    card: "border-emerald-500/40 bg-emerald-500/10 text-emerald-900 hover:border-emerald-500/70 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-200",
    badge:
      "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
    filterActive:
      "border-emerald-500/60 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
  },
  Written: {
    dot: "bg-[#5271FF]",
    card: "border-[#5271FF]/45 bg-[#5271FF]/10 text-[#2641C2] hover:border-[#5271FF]/80 dark:border-[#5271FF]/45 dark:bg-[#5271FF]/20 dark:text-[#C7D6FF]",
    badge:
      "border-[#5271FF]/35 bg-[#5271FF]/10 text-[#3B5BDB] dark:border-[#5271FF]/40 dark:bg-[#5271FF]/20 dark:text-[#93B4FF]",
    filterActive:
      "border-[#5271FF]/70 bg-[#5271FF]/15 text-[#2E48C7] dark:text-[#C7D6FF]",
  },
  "In Progress": {
    dot: "bg-sky-500",
    card: "border-sky-500/40 bg-sky-500/10 text-sky-900 hover:border-sky-500/70 dark:border-sky-400/35 dark:bg-sky-500/15 dark:text-sky-200",
    badge:
      "border-sky-500/35 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300",
    filterActive:
      "border-sky-500/60 bg-sky-500/15 text-sky-800 dark:text-sky-200",
  },
  Drafting: {
    dot: "bg-teal-500",
    card: "border-teal-500/40 bg-teal-500/10 text-teal-900 hover:border-teal-500/70 dark:border-teal-400/35 dark:bg-teal-500/15 dark:text-teal-200",
    badge:
      "border-teal-500/35 bg-teal-500/10 text-teal-700 dark:border-teal-400/30 dark:bg-teal-500/15 dark:text-teal-300",
    filterActive:
      "border-teal-500/60 bg-teal-500/15 text-teal-800 dark:text-teal-200",
  },
  Queued: {
    dot: "bg-amber-500",
    card: "border-amber-500/40 bg-amber-500/10 text-amber-900 hover:border-amber-500/70 dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-200",
    badge:
      "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
    filterActive:
      "border-amber-500/60 bg-amber-500/15 text-amber-800 dark:text-amber-200",
  },
};

const INITIAL_POSTS: ScheduledPost[] = [
  {
    day: 2,
    title: "AI Meta Description Tutorial",
    keyword: "ai meta description generator",
    status: "Published",
    words: "2,658w",
  },
  {
    day: 5,
    title: "Internal Link Architecture Audit",
    keyword: "internal linking strategy",
    status: "Published",
    words: "2,140w",
  },
  {
    day: 8,
    title: "B2B SaaS Onboarding Checklist",
    keyword: "saas onboarding checklist",
    status: "Written",
    words: "2,240w ready",
  },
  {
    day: 11,
    title: "Google AI Overviews Playbook",
    keyword: "rank in google ai overviews",
    status: "Written",
    words: "2,480w ready",
  },
  {
    day: 14,
    title: "Core Web Vitals INP Fix Guide",
    keyword: "fix inp core web vitals",
    status: "In Progress",
    words: "1,620w / 2,200w",
  },
  {
    day: 17,
    title: "Programmatic SEO Landing Pages",
    keyword: "programmatic seo templates",
    status: "In Progress",
    words: "1,410w / 2,100w",
  },
  {
    day: 20,
    title: "FAQPage JSON-LD Schema Guide",
    keyword: "faqpage schema json-ld",
    status: "Drafting",
    words: "1,850w target",
  },
  {
    day: 23,
    title: "E-E-A-T Author Bio Templates",
    keyword: "eeat author schema examples",
    status: "Drafting",
    words: "1,950w target",
  },
  {
    day: 26,
    title: "Content Decay Refresh Sprint",
    keyword: "content decay seo audit",
    status: "Queued",
    words: "2,100w target",
  },
  {
    day: 29,
    title: "Competitor Backlink Gap Workflow",
    keyword: "competitor backlink gap analysis",
    status: "Queued",
    words: "2,300w target",
  },
];

const QUICK_DROP_TOPICS = [
  {
    title: "Topical Map Architecture Guide",
    keyword: "how to build a topical map",
    words: "2,200w target",
  },
  {
    title: "Log File Crawl Budget Audit",
    keyword: "seo log file analysis guide",
    words: "1,900w target",
  },
  {
    title: "Zero-Click SERP Citation Checklist",
    keyword: "geo citation optimization",
    words: "2,050w target",
  },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Full 30-day month (5 calendar rows across 7 columns; 5 trailing muted cells keep the grid balanced)
const CALENDAR_CELLS = Array.from({ length: 35 }, (_, idx) =>
  idx < 30 ? idx + 1 : null,
);

function StatusIcon({ status, className }: { status: PostStatus; className?: string }) {
  switch (status) {
    case "Published":
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case "Written":
      return <FileCheck2 className={className} aria-hidden="true" />;
    case "In Progress":
      return <Loader2 className={className} aria-hidden="true" />;
    case "Drafting":
      return <Sparkles className={className} aria-hidden="true" />;
    case "Queued":
      return <Clock className={className} aria-hidden="true" />;
  }
}

export function KeywordCalendarSection() {
  const [posts, setPosts] = useState<ScheduledPost[]>(INITIAL_POSTS);
  const [selectedDay, setSelectedDay] = useState<number>(14);
  const [statusFilter, setStatusFilter] = useState<PostStatus | "All">("All");
  const [quickIdx, setQuickIdx] = useState<number>(0);

  const selectedPost = posts.find((p) => p.day === selectedDay) ?? null;

  const handleCycleStatus = (day: number) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.day !== day) return post;
        const nextIdx = (STATUS_ORDER.indexOf(post.status) + 1) % STATUS_ORDER.length;
        return { ...post, status: STATUS_ORDER[nextIdx] };
      }),
    );
  };

  const handleScheduleEmptyDay = (day: number) => {
    const template = QUICK_DROP_TOPICS[quickIdx % QUICK_DROP_TOPICS.length];
    setQuickIdx((i) => i + 1);
    setPosts((prev) => [
      ...prev,
      {
        day,
        title: template.title,
        keyword: template.keyword,
        status: "Queued",
        words: template.words,
      },
    ]);
    setSelectedDay(day);
  };

  return (
    <section
      aria-labelledby="calendar-section-heading"
      className="rounded-[24px] border border-slate-300/80 bg-white p-5 shadow-[0_18px_46px_-18px_rgba(15,23,42,0.14),0_2px_10px_-2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/[0.03] dark:border-slate-800 dark:bg-[#111827] dark:shadow-none sm:p-8"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5271FF]/30 bg-[#5271FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A6CF7] dark:text-[#93B4FF]">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            30-Day Editorial Content Calendar
          </span>
          <h2
            id="calendar-section-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl"
          >
            Plan a full month of search-backed articles on one visual calendar
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Filter by workflow stage, click any scheduled card to inspect or advance its status, or
            click an open date to drop a new brief onto the sprint.
          </p>
        </div>

        {/* Clickable Interactive Status Filter Pills */}
        <div
          role="group"
          aria-label="Filter calendar by article status"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => setStatusFilter("All")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
              statusFilter === "All"
                ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-[#0B101D] dark:text-slate-300"
            }`}
          >
            All ({posts.length})
          </button>

          {(["Published", "Written", "In Progress", "Drafting", "Queued"] as PostStatus[]).map(
            (st) => {
              const count = posts.filter((p) => p.status === st).length;
              const isActive = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(isActive ? "All" : st)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                    isActive
                      ? STATUS_META[st].filterActive
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-[#0B101D] dark:text-slate-300"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${STATUS_META[st].dot}`} />
                  <span>
                    {st} ({count})
                  </span>
                </button>
              );
            },
          )}
        </div>
      </div>

      {/* Full 30-Day 7-Column Monthly Calendar Grid (5 Rows) */}
      <div className="mt-6 overflow-x-auto">
        <div className="min-w-[680px] overflow-hidden rounded-xl border border-slate-300/80 dark:border-slate-800">
          {/* Weekday Header */}
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-100/90 text-center text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-[#0B101D] dark:text-slate-400">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-2.5">
                {wd}
              </div>
            ))}
          </div>

          {/* 5-Row Full 30-Day Grid */}
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-[#0F1523]">
            {CALENDAR_CELLS.map((day, cellIdx) => {
              if (day === null) {
                return (
                  <div
                    key={`pad-${cellIdx}`}
                    aria-hidden="true"
                    className="min-h-[84px] bg-slate-50/70 p-2 dark:bg-[#0A0F1B]/70"
                  >
                    <span className="text-[11px] font-semibold text-slate-300 dark:text-slate-700">
                      {cellIdx - 29}
                    </span>
                  </div>
                );
              }

              const post = posts.find((p) => p.day === day);
              const isSelected = selectedDay === day;
              const dimmed =
                Boolean(post) && statusFilter !== "All" && post?.status !== statusFilter;

              return (
                <div
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`group relative min-h-[84px] cursor-pointer p-2 transition ${
                    isSelected
                      ? "bg-[#5271FF]/10 ring-1 ring-inset ring-[#5271FF]/50 dark:bg-[#5271FF]/15"
                      : "hover:bg-slate-50 dark:hover:bg-slate-900/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[11px] font-bold ${
                        isSelected
                          ? "text-[#4361EE] dark:text-[#93B4FF]"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {day}
                    </span>
                    {!post && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleScheduleEmptyDay(day);
                        }}
                        aria-label={`Schedule brief on Day ${day}`}
                        className="inline-flex h-5 w-5 items-center justify-center rounded-md text-slate-400 opacity-0 transition hover:bg-[#5271FF]/15 hover:text-[#4361EE] group-hover:opacity-100 focus:opacity-100 dark:text-slate-500 dark:hover:text-[#93B4FF]"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {post && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedDay(day);
                      }}
                      className={`mt-1.5 w-full rounded-lg border p-1.5 text-left transition ${
                        STATUS_META[post.status].card
                      } ${dimmed ? "opacity-30" : "opacity-100"}`}
                    >
                      <span className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wide">
                        <StatusIcon status={post.status} className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{post.status}</span>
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

      {/* Selected Calendar Brief Inspector Bar (Interactive Status Advance OR Quick Schedule) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/95 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-[#0B101D]">
        {selectedPost ? (
          <>
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#5271FF]/15 text-[#4A6CF7] dark:text-[#93B4FF]">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Day {selectedPost.day}: {selectedPost.title}
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Target keyword:{" "}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {selectedPost.keyword}
                  </strong>{" "}
                  · {selectedPost.words}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${
                  STATUS_META[selectedPost.status].badge
                }`}
              >
                <StatusIcon status={selectedPost.status} className="h-3 w-3" />
                {selectedPost.status}
              </span>
              <button
                type="button"
                onClick={() => handleCycleStatus(selectedPost.day)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#5271FF] hover:text-[#4361EE] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-200 dark:hover:border-[#5271FF]"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Advance Status
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Day {selectedDay}: Open publishing slot
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Add a search-backed brief directly to Day {selectedDay} to test the sprint flow.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleScheduleEmptyDay(selectedDay)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5271FF] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#415FE8]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Schedule Brief on Day {selectedDay}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
