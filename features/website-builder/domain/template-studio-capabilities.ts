/**
 * Phase V2-1 — Template-Specific Studio Capabilities Registry
 *
 * Single source of truth ensuring every template has ONLY its own relevant
 * pages in the top-bar dropdown and ONLY its own sections in the Left Inspector
 * (e.g., zero "Tools" pages leaking into Portfolio or Blog templates).
 */

import type { StudioInspectorSectionId } from "../studio/WebsiteStudioInspectorShell";

export type TemplateFamily =
  | "multi-tool"
  | "single-tool"
  | "portfolio"
  | "blog-newsletter"
  | "saas-startup"
  | "cinema-3d";

export interface TemplateStudioCapabilities {
  family: TemplateFamily;
  hasToolsDirectory: boolean;
  hasSingleToolHero: boolean;
  /** Label shown in the left inspector rail for the "projects" slot */
  projectsSectionLabel: string;
  /** Label shown in the top-bar page dropdown for the collection index page */
  collectionPageLabel: string | null;
  /** Exact left-rail inspector sections allowed for this template */
  inspectorSections: StudioInspectorSectionId[];
  /** Exact top-level static pages allowed in the top-bar page switcher */
  allowedStaticPages: Array<"home" | "tools" | "projects" | "blog" | "about">;
}

const MULTI_TOOL_IDS = new Set([
  "doitwithai-flagship",
  "doitwithai-multi-tool",
]);

const SINGLE_TOOL_IDS = new Set([
  "micro-saas-launchpad",
  "single-tool-launchpad",
]);

const BLOG_NEWSLETTER_IDS = new Set([
  "authority-niche-blog",
  "olive-editorial",
  "creator-newsletter",
]);

const PORTFOLIO_IDS = new Set([
  "founder-authority",
  "consultant-agency",
  "rose-creative",
  "executive-editorial",
]);

const SAAS_STARTUP_IDS = new Set([
  "midnight-bento",
  "small-business-startup",
]);

export function resolveTemplateFamily(templateId?: string | null): TemplateFamily {
  const id = (templateId ?? "").trim().toLowerCase();
  if (!id) return "portfolio";
  if (MULTI_TOOL_IDS.has(id) || id.includes("multi-tool") || id.includes("flagship")) {
    return "multi-tool";
  }
  if (SINGLE_TOOL_IDS.has(id) || id.includes("single-tool") || id.includes("micro-saas")) {
    return "single-tool";
  }
  if (BLOG_NEWSLETTER_IDS.has(id) || id.includes("blog") || id.includes("journal") || id.includes("newsletter")) {
    return "blog-newsletter";
  }
  if (SAAS_STARTUP_IDS.has(id) || id.includes("bento") || id.includes("startup")) {
    return "saas-startup";
  }
  if (id.includes("3d") || id.includes("orbit") || id.includes("cinema") || id.includes("kinetic") || id.includes("architectural") || id.includes("depth")) {
    return "cinema-3d";
  }
  if (PORTFOLIO_IDS.has(id)) {
    return "portfolio";
  }
  return "portfolio";
}

export function getTemplateStudioCapabilities(
  templateId?: string | null
): TemplateStudioCapabilities {
  const family = resolveTemplateFamily(templateId);

  switch (family) {
    case "multi-tool":
      return {
        family,
        hasToolsDirectory: true,
        hasSingleToolHero: false,
        projectsSectionLabel: "Tools",
        collectionPageLabel: "Tools",
        inspectorSections: ["hero", "projects", "blog", "about", "contact", "theme"],
        allowedStaticPages: ["home", "tools", "blog", "about"],
      };

    case "single-tool":
      return {
        family,
        hasToolsDirectory: false,
        hasSingleToolHero: true,
        projectsSectionLabel: "Tool Widget & SEO",
        collectionPageLabel: null,
        inspectorSections: ["hero", "projects", "blog", "about", "contact", "theme"],
        allowedStaticPages: ["home", "blog", "about"],
      };

    case "blog-newsletter":
      return {
        family,
        hasToolsDirectory: false,
        hasSingleToolHero: false,
        projectsSectionLabel: "Featured Series",
        collectionPageLabel: null,
        inspectorSections: ["hero", "blog", "about", "contact", "theme"],
        allowedStaticPages: ["home", "blog", "about"],
      };

    case "saas-startup":
      return {
        family,
        hasToolsDirectory: false,
        hasSingleToolHero: false,
        projectsSectionLabel: "Products & Services",
        collectionPageLabel: "Products",
        inspectorSections: ["hero", "projects", "blog", "about", "contact", "theme"],
        allowedStaticPages: ["home", "projects", "blog", "about"],
      };

    case "cinema-3d":
      return {
        family,
        hasToolsDirectory: false,
        hasSingleToolHero: false,
        projectsSectionLabel: "3D Showcase Items",
        collectionPageLabel: "Showcase",
        inspectorSections: ["hero", "projects", "about", "contact", "theme"],
        allowedStaticPages: ["home", "projects", "about"],
      };

    case "portfolio":
    default:
      return {
        family: "portfolio",
        hasToolsDirectory: false,
        hasSingleToolHero: false,
        projectsSectionLabel: "Projects & Case Studies",
        collectionPageLabel: "Projects",
        inspectorSections: ["hero", "about", "projects", "blog", "contact", "theme"],
        allowedStaticPages: ["home", "projects", "blog", "about"],
      };
  }
}
