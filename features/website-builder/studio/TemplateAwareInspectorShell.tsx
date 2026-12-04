"use client";

import React, { useMemo } from "react";
import {
  FileText,
  LayoutTemplate,
  Mail,
  Palette,
  User,
  Wrench,
} from "lucide-react";
import {
  getTemplateStudioCapabilities,
  type TemplateStudioCapabilities,
} from "../domain/template-studio-capabilities";
import {
  STUDIO_INSPECTOR_SECTIONS,
  WebsiteStudioInspectorShell,
  type StudioInspectorSectionId,
  type StudioInspectorSectionMeta,
  type WebsiteStudioInspectorShellProps,
} from "./WebsiteStudioInspectorShell";

export interface TemplateAwareInspectorShellProps
  extends Omit<WebsiteStudioInspectorShellProps, "sections"> {
  templateId?: string | null;
}

/**
 * Phase V2-5 — Template-Aware Left Inspector Shell Adapter.
 *
 * Wraps `<WebsiteStudioInspectorShell />` and automatically filters the 48px
 * left icon rail using `getTemplateStudioCapabilities(templateId)` while
 * renaming the collection section label to match the active template family:
 * - Multi-Tool Directory -> `Tools`
 * - Single-Tool Website -> `Tool Widget & SEO`
 * - Portfolio -> `Projects & Case Studies`
 * - Blog / Newsletter -> hides collection tab entirely (shows `Hero`, `Blog Posts`, `About`, `Contact`, `Design & Theme`)
 * - SaaS / Startup -> `Products & Services`
 * - 3D Cinema -> `3D Showcase Items`
 */
export function TemplateAwareInspectorShell({
  templateId,
  activeSection,
  onSelectSection,
  ...rest
}: TemplateAwareInspectorShellProps) {
  const capabilities: TemplateStudioCapabilities = useMemo(
    () => getTemplateStudioCapabilities(templateId),
    [templateId]
  );

  const filteredSections: StudioInspectorSectionMeta[] = useMemo(() => {
    const allowedSet = new Set<StudioInspectorSectionId>(
      capabilities.inspectorSections
    );

    const baseIcons: Record<
      StudioInspectorSectionId,
      React.ComponentType<{ className?: string }>
    > = {
      hero: LayoutTemplate,
      about: User,
      projects: Wrench,
      blog: FileText,
      contact: Mail,
      theme: Palette,
    };

    return STUDIO_INSPECTOR_SECTIONS.filter((sec) => allowedSet.has(sec.id)).map(
      (sec) => {
        if (sec.id === "projects") {
          return {
            ...sec,
            label: capabilities.projectsSectionLabel,
            Icon: baseIcons.projects,
          };
        }
        return sec;
      }
    );
  }, [capabilities]);

  const safeActiveSection: StudioInspectorSectionId = filteredSections.some(
    (s) => s.id === activeSection
  )
    ? activeSection
    : filteredSections[0]?.id ?? "hero";

  return (
    <WebsiteStudioInspectorShell
      {...rest}
      sections={filteredSections}
      activeSection={safeActiveSection}
      onSelectSection={onSelectSection}
    />
  );
}
