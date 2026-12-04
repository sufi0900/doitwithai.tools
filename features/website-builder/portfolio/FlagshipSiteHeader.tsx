"use client";

import { Menu, X } from "lucide-react";
import type { SiteDocument } from "../domain/site-document";

const pages = [
  { id: "home", label: "Home", path: "" },
  { id: "tools", label: "Tools", path: "/projects" },
  { id: "blog", label: "Blog", path: "/blog" },
  { id: "about", label: "About", path: "#about" },
  { id: "contact", label: "Contact", path: "#contact" },
] as const;

export type FlagshipPage = (typeof pages)[number]["id"];

export function FlagshipSiteHeader({
  document,
  publicBasePath,
  activePage,
  onNavigate,
}: {
  document: SiteDocument;
  publicBasePath?: string;
  activePage?: FlagshipPage;
  onNavigate?: (page: FlagshipPage) => void;
}) {
  const name = document.identity.name;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const { visibility } = document.content;
  const destinations = pages.filter(({ id }) => (id !== "about" && id !== "contact") || visibility[id]);

  function renderLinks() {
    return destinations.map(({ id, label, path }) => (
      <a
        key={id}
        href={publicBasePath ? `${publicBasePath}${path}` : (path.startsWith("#") ? path : `#${id === "home" ? "hero" : id}`)}
        aria-current={activePage === id ? (id === "about" || id === "contact" ? "location" : "page") : undefined}
        className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 aria-[current]:bg-slate-100 aria-[current]:text-slate-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white dark:aria-[current]:bg-white/10 dark:aria-[current]:text-white"
        onClick={(event) => {
          if (onNavigate) {
            event.preventDefault();
            onNavigate(id);
          }
          const menu = event.currentTarget.closest("details");
          if (menu) {
            menu.open = false;
            menu.querySelector("summary")?.focus();
          }
        }}
      >
        {label}
      </a>
    ));
  }

  return (
    <header data-flagship-header className="relative z-20 border-b border-slate-200 bg-white text-slate-900 dark:border-white/10 dark:bg-[#14171D] dark:text-white">
      <div className="relative mx-auto flex min-h-14 max-w-5xl items-center justify-between gap-3 px-5 sm:px-8">
        <a
          href={publicBasePath || "#hero"}
          className="inline-flex min-w-0 items-center gap-2.5 text-sm font-semibold"
          onClick={onNavigate ? (event) => {
            event.preventDefault();
            onNavigate("home");
            const menu = event.currentTarget.parentElement?.querySelector("details");
            if (menu) menu.open = false;
          } : undefined}
        >
          <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#3B5BDB] text-[11px] font-bold tracking-wide text-white">
            {initials}
          </span>
          <span className="truncate">{name}</span>
        </a>
        <nav aria-label="Site navigation" className="hidden shrink-0 items-center gap-1 sm:flex">
          {renderLinks()}
        </nav>
        {/* The browser can open this disclosure before React hydrates. */}
        <details
          suppressHydrationWarning
          className="group shrink-0 sm:hidden"
          onKeyDown={(event) => {
            if (event.key === "Escape" && event.currentTarget.open) {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary aria-label="Site menu" className="grid h-9 w-9 cursor-pointer list-none place-items-center rounded-md border border-slate-200 dark:border-white/15 [&::-webkit-details-marker]:hidden">
            <Menu size={17} className="group-open:hidden" aria-hidden="true" />
            <X size={17} className="hidden group-open:block" aria-hidden="true" />
          </summary>
          <nav aria-label="Site navigation" className="absolute inset-x-0 top-full flex flex-col gap-1 border-b border-slate-200 bg-white p-2 shadow-sm dark:border-white/10 dark:bg-[#14171D]">
            {renderLinks()}
          </nav>
        </details>
      </div>
    </header>
  );
}
