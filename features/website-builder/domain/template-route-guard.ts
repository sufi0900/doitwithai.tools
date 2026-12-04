/**
 * Phase V2-5 — Safe Route Normalization & 16-Template Isolation Invariant Guard
 *
 * Guarantees that:
 * 1. Switching templates in Demo Mode ALWAYS resets to `"home"` with `selectedItemId: null`,
 *    preventing `"Create an item to preview it here."` blank states.
 * 2. Navigating to any static page not supported by the active template's family
 *    (e.g., `"tools"` on a Portfolio or Blog template) automatically falls back to `"home"`.
 * 3. Every one of the 16 templates has an explicit, deterministic verification profile.
 */

import {
  getTemplateStudioCapabilities,
  type TemplateFamily,
} from "./template-studio-capabilities";

export type StudioPreviewStaticPage =
  | "home"
  | "tools"
  | "projects"
  | "blog"
  | "about";

export interface NormalizedTemplatePreviewState {
  templateId: string;
  activePage: StudioPreviewStaticPage;
  selectedItemId: string | null;
}

/**
 * Call whenever a user switches templates inside the Read-Only Live Demo Bar.
 * Strictly resets `activePage` to `"home"` and clears `selectedItemId`.
 */
export function buildCleanTemplateSwitchState(
  nextTemplateId: string
): NormalizedTemplatePreviewState {
  return {
    templateId: nextTemplateId.trim() || "doitwithai-flagship",
    activePage: "home",
    selectedItemId: null,
  };
}

/**
 * Sanitizes any requested static page against the active template's capability
 * profile so non-tool templates can never get stuck on `"tools"`, and blog-only
 * templates never get stuck on `"projects"` with an empty item selection.
 */
export function sanitizePageForTemplate(
  templateId: string | null | undefined,
  requestedPage: string | null | undefined,
  selectedItemId?: string | null
): { activePage: StudioPreviewStaticPage; selectedItemId: string | null } {
  const caps = getTemplateStudioCapabilities(templateId);
  const page = (requestedPage ?? "home").trim().toLowerCase();

  const isAllowed = (
    caps.allowedStaticPages as readonly string[]
  ).includes(page);

  if (!isAllowed) {
    return { activePage: "home", selectedItemId: null };
  }

  const validPage = page as StudioPreviewStaticPage;

  // Prevent blank "Create an item to preview it here." screens when no valid item ID is selected
  if (
    (validPage === "projects" || validPage === "tools") &&
    selectedItemId !== undefined &&
    selectedItemId !== null &&
    selectedItemId.trim() === ""
  ) {
    return { activePage: "home", selectedItemId: null };
  }

  return {
    activePage: validPage,
    selectedItemId: selectedItemId ?? null,
  };
}

export interface TemplateVerificationSpec {
  id: string;
  label: string;
  family: TemplateFamily;
  mustNotShowToolsPage: boolean;
  mustAllowLockedStudioEdit: boolean;
}

export const ALL_16_TEMPLATE_VERIFICATION_MATRIX: TemplateVerificationSpec[] = [
  {
    id: "doitwithai-flagship",
    label: "DoItWithAI Multi-Tool Directory & Publication",
    family: "multi-tool",
    mustNotShowToolsPage: false,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "authority-niche-blog",
    label: "Authority Niche Blog & Review Hub",
    family: "blog-newsletter",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "olive-editorial",
    label: "Olive Editorial Journal",
    family: "blog-newsletter",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "creator-newsletter",
    label: "Creator Newsletter & Knowledge Hub",
    family: "blog-newsletter",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "founder-authority",
    label: "Founder Authority & Advisory Hub",
    family: "portfolio",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "consultant-agency",
    label: "Consultant & Agency Lead Engine",
    family: "portfolio",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "rose-creative",
    label: "Rose Creative Studio",
    family: "portfolio",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "executive-editorial",
    label: "Executive Editorial 2D",
    family: "portfolio",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "micro-saas-launchpad",
    label: "Single-Tool AI Website & Micro-SaaS Launchpad",
    family: "single-tool",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "midnight-bento",
    label: "Midnight Bento Product Hub",
    family: "saas-startup",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "small-business-startup",
    label: "Small Business & Service Startup",
    family: "saas-startup",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "cinematic-orbit-3d",
    label: "Cinematic Orbit (3D)",
    family: "cinema-3d",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "architectural-grid-3d",
    label: "Architectural Grid (3D)",
    family: "cinema-3d",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "editorial-depth-3d",
    label: "Editorial Depth (3D)",
    family: "cinema-3d",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "kinetic-gallery-3d",
    label: "Kinetic Gallery (3D)",
    family: "cinema-3d",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
  {
    id: "spatial-monolith-3d",
    label: "Spatial Monolith (3D)",
    family: "cinema-3d",
    mustNotShowToolsPage: true,
    mustAllowLockedStudioEdit: true,
  },
];
