"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, ChevronsUpDown, LayoutGrid, Plus, Search, Sparkles } from "lucide-react";
import { isBrandProfileSite, studioSiteDomain } from "@/lib/studio/site-scope";
import type { ConnectedStudioSite } from "@/lib/studio/types";

function SiteMark({ name, brandColorHex }: { name: string; brandColorHex?: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => word.charAt(0)).join("");
  return (
    <span
      aria-hidden="true"
      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#4f6bff]/15 text-[11px] font-bold uppercase text-[#344dca] dark:text-[#adbbff]"
      style={brandColorHex ? { backgroundColor: `${brandColorHex}22`, color: brandColorHex } : undefined}
    >
      {initials || "W"}
    </span>
  );
}

function siteSubtitle(site: ConnectedStudioSite): string {
  if (isBrandProfileSite(site)) {
    return site.niche ? `Custom · ${site.niche}` : "Custom Workspace";
  }
  return studioSiteDomain(site);
}

export default function StudioWebsiteSwitcher({ sites, activeSite, compact, onSelect }: {
  sites: readonly ConnectedStudioSite[];
  activeSite: ConnectedStudioSite;
  compact: boolean;
  onSelect: (id: string) => void;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  const [search, setSearch] = useState("");
  const [cursor, setCursor] = useState(-1);
  const query = search.trim().toLowerCase();
  const rows = sites.filter((site) =>
    `${site.name} ${studioSiteDomain(site)} ${site.niche || ""} ${isBrandProfileSite(site) ? "custom workspace brand profile" : ""}`
      .toLowerCase()
      .includes(query),
  );

  function show() {
    const box = trigger.current?.getBoundingClientRect();
    if (!box) return;
    setSearch("");
    setCursor(-1);
    setPosition({ left: Math.max(8, Math.min(box.left, window.innerWidth - 336)), top: box.bottom + 6 });
  }

  function close(restoreFocus = false) {
    setPosition(null);
    if (restoreFocus) trigger.current?.focus();
  }

  function choose(id: string) {
    close(true);
    onSelect(id);
  }

  useEffect(() => {
    if (!position) return;
    input.current?.focus();
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panel.current?.contains(target) && !trigger.current?.contains(target)) setPosition(null);
    };
    const resize = () => setPosition(null);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", resize);
    };
  }, [position]);

  function handleSearchKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (rows.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      const next = cursor < 0 ? (event.key === "ArrowDown" ? 0 : rows.length - 1)
        : (cursor + (event.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length;
      setCursor(next);
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && rows.length) {
      event.preventDefault();
      choose(rows[Math.max(0, cursor)]!.id);
    }
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={`Switch workspace, current workspace ${activeSite.name}`}
        aria-haspopup="listbox"
        aria-expanded={Boolean(position)}
        aria-controls={position ? listId : undefined}
        onClick={() => position ? close() : show()}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !position) {
            event.preventDefault();
            show();
          }
        }}
        title={compact ? activeSite.name : undefined}
        className={`flex w-full min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white text-left transition hover:border-[#4f6bff]/60 dark:border-white/10 dark:bg-white/[0.04] ${compact ? "justify-center p-1" : "px-2.5 py-2"}`}
      >
        <SiteMark name={activeSite.name} brandColorHex={activeSite.brandColorHex} />
        {!compact && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-slate-900 dark:text-white">{activeSite.name}</span>
              <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">{siteSubtitle(activeSite)}</span>
            </span>
            <ChevronsUpDown size={14} className="shrink-0 text-slate-500" aria-hidden="true" />
          </>
        )}
      </button>
      {position && createPortal(
        <div
          ref={panel}
          className="fixed z-[1100] flex w-[328px] max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-[0_16px_48px_#0a102035] dark:border-white/10 dark:bg-[#191d25] dark:text-slate-100"
          style={{ ...position, maxHeight: `calc(100dvh - ${position.top + 8}px)` }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              close(true);
            }
          }}
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node) && event.relatedTarget !== trigger.current) close();
          }}
        >
          <div className="flex shrink-0 items-center gap-2 border-b border-slate-100 px-3 dark:border-white/10">
            <Search size={15} className="shrink-0 text-slate-500" aria-hidden="true" />
            <input
              ref={input}
              role="combobox"
              aria-label="Search workspaces, domains, or profiles"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={rows[cursor] ? `${listId}-${cursor}` : undefined}
              value={search}
              onChange={(event) => { setSearch(event.target.value); setCursor(-1); }}
              onKeyDown={handleSearchKeys}
              placeholder="Search websites or workspaces…"
              className="h-11 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-500 dark:placeholder:text-slate-400"
            />
          </div>
          <div id={listId} role="listbox" aria-label="Connected workspaces" className="min-h-0 max-h-72 overflow-y-auto overscroll-contain p-1.5">
            {rows.map((site, index) => {
              const isProfile = isBrandProfileSite(site);
              return (
                <div
                  key={site.id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={site.id === activeSite.id}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(site.id)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 ${cursor === index ? "bg-[#4f6bff]/15" : "hover:bg-slate-100 dark:hover:bg-white/[0.06]"}`}
                >
                  <SiteMark name={site.name} brandColorHex={site.brandColorHex} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold">{site.name}</span>
                    <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">{siteSubtitle(site)}</span>
                  </span>
                  {isProfile ? (
                    <span title="Custom Workspace (no website attached)" className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                      <Sparkles size={9} aria-hidden="true" />
                      Custom
                    </span>
                  ) : (
                    <span title="Synced URLs" className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] tabular-nums text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">
                      {site.sitemapUrls.length.toLocaleString()} URLs
                    </span>
                  )}
                  <Check size={14} className={`shrink-0 text-[#4f6bff] dark:text-[#adbbff] ${site.id === activeSite.id ? "" : "invisible"}`} aria-hidden="true" />
                </div>
              );
            })}
          </div>
          {!rows.length && <p role="status" className="px-3 pb-3 text-xs text-slate-500 dark:text-slate-400">No workspaces match your search.</p>}
          <div className="flex shrink-0 flex-wrap gap-1 border-t border-slate-100 p-1.5 dark:border-white/10">
            <Link href="/studio/onboarding" onClick={() => close()} className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/[0.07]"><Plus size={13} /> Connect Website</Link>
            <Link href="/studio/onboarding?mode=brand-profile" onClick={() => close()} className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/[0.07]"><Sparkles size={13} /> Custom Workspace</Link>
            <Link href="/studio" onClick={() => close()} className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/[0.07]"><LayoutGrid size={13} /> Hub</Link>
          </div>
        </div>,
        trigger.current?.closest("dialog") || document.body,
      )}
    </>
  );
}
