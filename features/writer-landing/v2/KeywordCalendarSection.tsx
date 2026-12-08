"use client";

import React, { useState } from "react";
import { CalendarDays, CheckCircle2, Clock, Search, Sparkles } from "lucide-react";

type ClusterFilter = "all" | "ai-search" | "technical" | "guides";

interface CalendarItem {
  day: string;
  title: string;
  cluster: Exclude<ClusterFilter, "all">;
  status: "Published" | "Drafting" | "Scheduled";
  intent: string;
}

const CALENDAR_ITEMS: CalendarItem[] = [
  { day: "Mon 02", title: "AI Overviews Citation Playbook", cluster: "ai-search", status: "Published", intent: "Informational" },
  { day: "Wed 04", title: "Internal Link Architecture Audit", cluster: "technical", status: "Published", intent: "Guide" },
  { day: "Fri 06", title: "B2B SaaS Onboarding Checklist", cluster: "guides", status: "Drafting", intent: "Commercial" },
  { day: "Mon 09", title: "GEO vs. Traditional SEO Metrics", cluster: "ai-search", status: "Scheduled", intent: "Comparison" },
  { day: "Thu 12", title: "FAQPage & Article JSON-LD Guide", cluster: "technical", status: "Scheduled", intent: "Technical" },
  { day: "Mon 16", title: "Content Brief Template for Teams", cluster: "guides", status: "Scheduled", intent: "Commercial" },
];

const FILTERS: { id: ClusterFilter; label: string }[] = [
  { id: "all", label: "All Clusters" },
  { id: "ai-search", label: "AI Search & GEO" },
  { id: "technical", label: "Technical SEO" },
  { id: "guides", label: "Product Guides" },
];

export function KeywordCalendarSection() {
  const [filter, setFilter] = useState<ClusterFilter>("all");

  const visibleItems =
    filter === "all"
      ? CALENDAR_ITEMS
      : CALENDAR_ITEMS.filter((item) => item.cluster === filter);

  return (
    <section
      aria-labelledby="calendar-section-heading"
      className="rounded-2xl border border-white/[0.09] bg-[#0b1020] p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
            <CalendarDays className="h-3.5 w-3.5" />
            Keyword Research &amp; Editorial Calendar
          </span>
          <h2
            id="calendar-section-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            Turn keyword gaps into a consistent publishing calendar
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Discover commercial and informational keyword opportunities inside Studio, group them
            into topical clusters, and queue every brief directly into your Editorial Planner.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                filter === f.id
                  ? "border-indigo-400/50 bg-indigo-500/20 text-white"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((slot) => {
          const isPublished = slot.status === "Published";
          const isDrafting = slot.status === "Drafting";
          return (
            <div
              key={slot.title}
              className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0e1529] p-4 transition hover:border-indigo-400/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-slate-400">
                    {slot.day}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isPublished
                        ? "bg-emerald-500/15 text-emerald-300"
                        : isDrafting
                          ? "bg-indigo-500/20 text-indigo-200"
                          : "bg-violet-500/15 text-violet-200"
                    }`}
                  >
                    {isPublished ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : isDrafting ? (
                      <Sparkles className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {slot.status}
                  </span>
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-white">{slot.title}</h3>
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Search className="h-3 w-3 text-indigo-300" />
                  {slot.intent}
                </span>
                <span className="text-indigo-300">Open in Writer →</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
