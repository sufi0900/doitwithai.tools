"use client";

import React from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Files,
  GraduationCap,
  Layers,
  ListTree,
  FileText,
  LayoutTemplate,
  Mail,
  Palette,
  RotateCcw,
  User,
  Wrench,
} from "lucide-react";

export type StudioInspectorSectionId =
  | "navbar"
  | "hero"
  | "experience"
  | "skills"
  | "education"
  | "pages"
  | "about"
  | "projects"
  | "blog"
  | "contact"
  | "theme";

export interface StudioInspectorSectionMeta {
  id: StudioInspectorSectionId;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}

export const STUDIO_INSPECTOR_SECTIONS: StudioInspectorSectionMeta[] = [
  { id: "navbar", label: "Navbar", Icon: ListTree },
  { id: "hero", label: "Hero", Icon: LayoutTemplate },
  { id: "about", label: "About", Icon: User },
  { id: "experience", label: "Experience", Icon: BriefcaseBusiness },
  { id: "skills", label: "Capabilities", Icon: Layers },
  { id: "education", label: "Education", Icon: GraduationCap },
  { id: "projects", label: "Projects", Icon: Wrench },
  { id: "blog", label: "Blog Posts", Icon: FileText },
  { id: "contact", label: "Contact", Icon: Mail },
  { id: "pages", label: "Site Pages", Icon: Files },
  { id: "theme", label: "Design & Theme", Icon: Palette },
];

/** Gestalt spacing & flat input tokens (4px label-to-input, 24px group gap, zero nested card walls) */
export const INSPECTOR_INPUT_CLASS =
  "w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-[#3B5BDB] dark:border-white/10 dark:bg-[#0F1116] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#4F6BFF]";

export const INSPECTOR_TEXTAREA_CLASS =
  "w-full resize-y rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none transition-colors focus:border-[#3B5BDB] dark:border-white/10 dark:bg-[#0F1116] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#4F6BFF]";

export function InspectorFieldGroup({
  label,
  hint,
  counter,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  counter?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="text-[11px] font-medium text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
        {counter ? (
          <span className="text-[10px] tabular-nums text-slate-400 dark:text-slate-500">
            {counter}
          </span>
        ) : null}
      </div>
      {children}
      {hint ? (
        <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function InspectorSectionDivider({ title }: { title?: string }) {
  if (!title) {
    return <div className="my-5 h-px w-full bg-slate-200/80 dark:bg-white/[0.07]" />;
  }
  return (
    <div className="my-5 flex items-center gap-2">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {title}
      </span>
      <span className="h-px flex-1 bg-slate-200/80 dark:bg-white/[0.07]" />
    </div>
  );
}

export interface WebsiteStudioInspectorShellProps {
  activeSection: StudioInspectorSectionId;
  onSelectSection: (section: StudioInspectorSectionId) => void;
  /** Optional drill-down header (e.g. when editing an individual Tool Landing Page) */
  drilldownTitle?: string;
  drilldownBackLabel?: string;
  onDrilldownBack?: () => void;
  /** Optional section reset action */
  onResetSection?: () => void;
  sections?: StudioInspectorSectionMeta[];
  children: React.ReactNode;
}

export function WebsiteStudioInspectorShell({
  activeSection,
  onSelectSection,
  drilldownTitle,
  drilldownBackLabel = "Back",
  onDrilldownBack,
  onResetSection,
  sections = STUDIO_INSPECTOR_SECTIONS,
  children,
}: WebsiteStudioInspectorShellProps) {
  const activeMeta =
    sections.find((s) => s.id === activeSection) ?? sections[0];

  return (
    <aside
      aria-label="Website section inspector"
      className="flex h-full min-h-0 w-full overflow-hidden border-r border-slate-200 bg-white text-slate-900 dark:border-white/[0.08] dark:bg-[#14171D] dark:text-slate-100"
    >
      <nav
        aria-label="Website sections"
        className="flex w-28 shrink-0 flex-col gap-1 overflow-y-auto border-r border-slate-200 bg-slate-50/70 p-2 dark:border-white/[0.08] dark:bg-[#0F1116]"
      >
        {sections.map(({ id, label, Icon }) => {
          const active = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSection(id)}
              title={label}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-9 shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-left text-[11px] font-medium leading-tight transition-colors ${
                active
                  ? "bg-[#3B5BDB]/12 text-[#3B5BDB] dark:bg-[#4F6BFF]/20 dark:text-[#8BA3FF]"
                  : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
              }`}
            >
              {active ? (
                <span
                  className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[#3B5BDB] dark:bg-[#4F6BFF]"
                  aria-hidden="true"
                />
              ) : null}
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-3.5 dark:border-white/[0.08]">
          {drilldownTitle && onDrilldownBack ? (
            <button
              type="button"
              onClick={onDrilldownBack}
              className="inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-[#3B5BDB] dark:text-slate-100 dark:hover:text-[#8BA3FF]"
              title={drilldownBackLabel}
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{drilldownTitle}</span>
            </button>
          ) : (
            <h2 className="truncate text-xs font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {activeMeta?.label ?? "Inspector"}
            </h2>
          )}

          {onResetSection ? (
            <button
              type="button"
              onClick={onResetSection}
              title="Reset section defaults"
              className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-[11px] font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-4 space-y-6">
          {children}
        </div>
      </div>
    </aside>
  );
}
