"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Monitor,
  Moon,
  Smartphone,
  Sun,
  Tablet,
} from "lucide-react";
import type { StudioViewportDevice } from "../studio/WebsiteStudioTopBar";

export interface DemoTemplateOption {
  id: string;
  label: string;
  group: string;
}

export interface TemplateDemoPreviewBarProps {
  templates: DemoTemplateOption[];
  activeTemplateId: string;
  /** Parent handler MUST reset preview route to "home" on template switch */
  onSelectTemplate: (templateId: string) => void;
  device: StudioViewportDevice;
  onDeviceChange: (device: StudioViewportDevice) => void;
  themeMode?: "light" | "dark";
  onToggleTheme?: () => void;
  /** Creates/opens a locked single-template Studio project for this template */
  onEditThisWebsite: (templateId: string) => void;
  backHref?: string;
}

/**
 * Phase V2-1 — Read-Only Live Template Demo Bar.
 * Lets visitors explore all 16 templates live (zero editing panels, zero
 * cross-template state collisions) with a single clear `Use & Edit This Website →`
 * button that launches a locked single-template Studio project.
 */
export function TemplateDemoPreviewBar({
  templates,
  activeTemplateId,
  onSelectTemplate,
  device,
  onDeviceChange,
  themeMode,
  onToggleTheme,
  onEditThisWebsite,
  backHref = "/ai-website-builder",
}: TemplateDemoPreviewBarProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const grouped = templates.reduce<Record<string, DemoTemplateOption[]>>(
    (acc, tpl) => {
      if (!acc[tpl.group]) acc[tpl.group] = [];
      acc[tpl.group].push(tpl);
      return acc;
    },
    {}
  );

  return (
    <header className="sticky top-0 z-40 flex h-[52px] w-full shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100">
      {/* Left: Back to templates + Read-only Template Switcher */}
      <div className="flex min-w-0 items-center gap-2.5">
        <a
          href={backHref}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">All Templates</span>
        </a>

        <span
          className="h-4 w-px bg-slate-200 dark:bg-white/10"
          aria-hidden="true"
        />

        <label htmlFor="demo-template-select" className="sr-only">
          Choose template to preview
        </label>
        <select
          id="demo-template-select"
          value={activeTemplateId}
          onChange={(e) => onSelectTemplate(e.target.value)}
          className="h-8 max-w-[240px] truncate rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-800 outline-none transition-colors hover:border-slate-300 focus:border-[#3B5BDB] dark:border-white/10 dark:bg-[#181C24] dark:text-slate-100 dark:focus:border-[#4F6BFF]"
        >
          {Object.entries(grouped).map(([groupName, items]) => (
            <optgroup key={groupName} label={groupName}>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        <span className="hidden rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:border-white/10 dark:text-slate-400 lg:inline-block">
          Live Preview
        </span>
      </div>

      {/* Center: Responsive Device Switcher */}
      <div
        role="group"
        aria-label="Preview viewport size"
        className="hidden items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-white/10 dark:bg-[#0F1116] md:flex"
      >
        {(
          [
            { id: "desktop", label: "Desktop", Icon: Monitor },
            { id: "tablet", label: "Tablet", Icon: Tablet },
            { id: "mobile", label: "Mobile", Icon: Smartphone },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = device === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onDeviceChange(id)}
              title={label}
              aria-label={label}
              aria-pressed={active}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                active
                  ? "bg-white text-slate-900 shadow-xs dark:bg-[#1E232E] dark:text-white"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
            </button>
          );
        })}
      </div>

      {/* Right: Theme toggle + Primary `Use & Edit This Website →` CTA */}
      <div className="flex items-center gap-2">
        {onToggleTheme ? (
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Switch theme"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
          >
            {mounted && themeMode === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => onEditThisWebsite(activeTemplateId)}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#324EC2] dark:bg-[#4F6BFF] dark:hover:bg-[#3F5AEF]"
        >
          <span>Use &amp; Edit This Website</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
