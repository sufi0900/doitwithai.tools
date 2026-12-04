"use client";

import { getTemplateStudioCapabilities } from "../domain/template-studio-capabilities";
import type { PortfolioSection } from "../domain/site-document";
import {
  STUDIO_INSPECTOR_SECTIONS,
  WebsiteStudioInspectorShell,
  type StudioInspectorSectionId,
  type WebsiteStudioInspectorShellProps,
} from "./WebsiteStudioInspectorShell";

interface TemplateAwareInspectorShellProps extends WebsiteStudioInspectorShellProps {
  templateId: string;
  contentSections: PortfolioSection[];
  hasEducation: boolean;
}

export function TemplateAwareInspectorShell({
  templateId,
  contentSections,
  hasEducation,
  ...props
}: TemplateAwareInspectorShellProps) {
  const capabilities = getTemplateStudioCapabilities(templateId);
  const allowed = new Set(capabilities.inspectorSections);
  const ids: StudioInspectorSectionId[] = [
    "navbar",
    "hero",
    ...contentSections.filter((id) => id === "experience" || id === "skills" || allowed.has(id)),
    ...(hasEducation ? ["education" as const] : []),
    ...(capabilities.hasSingleToolHero && !contentSections.includes("projects") ? ["projects" as const] : []),
    ...(["blog", "pages", "theme"] as const).filter((id) => id === "pages" || allowed.has(id)),
  ];
  const sections = ids.map((id) => {
    const section = STUDIO_INSPECTOR_SECTIONS.find((entry) => entry.id === id)!;
    return id === "projects" ? { ...section, label: capabilities.projectsSectionLabel } : section;
  });
  return <WebsiteStudioInspectorShell {...props} sections={sections} />;
}
