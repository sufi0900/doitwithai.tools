/**
 * Phase V2-5 — Safe Section Anchor & 3D Orbital / Editorial Nav Scroll Helper
 *
 * Fixes the top-nav click defect observed in the walkthrough video (where clicking
 * `About`, `Experience`, `Capabilities`, `Projects`, `Contact`, or `Specs` on
 * `Cinematic Orbit (3D)` and editorial templates failed to scroll or switch view).
 *
 * Works seamlessly both inside the main Studio document and inside the isolated
 * Tablet (`768px`) / Mobile (`390px`) `<StudioResponsiveViewportFrame>` iframe.
 */

export interface SectionAnchorScrollOptions {
  /** Target section ID or nav label (e.g. "about", "experience", "capabilities", "projects", "contact") */
  sectionId: string;
  /** Optional reference to the container element inside the preview canvas or iframe */
  containerElement?: HTMLElement | null;
  /** Optional fallback callback when the section is a separate virtual page rather than an on-page anchor */
  onFallbackPageNavigate?: (normalizedPageId: string) => void;
}

const SECTION_ID_ALIASES: Record<string, string[]> = {
  home: ["home", "hero", "top", "overview"],
  about: [
    "about",
    "about-platform",
    "profile",
    "bio",
    "executive-bio",
    "colophon",
    "the-dispatch",
  ],
  experience: ["experience", "career", "timeline", "methodology", "how-it-works"],
  capabilities: ["capabilities", "services", "service-scope", "specs", "tech-specs"],
  projects: [
    "projects",
    "tools",
    "work",
    "selected-work",
    "case-studies",
    "monographs",
    "showcase",
  ],
  blog: ["blog", "journal", "articles", "dispatches", "latest-articles"],
  contact: ["contact", "correspond", "book", "get-in-touch", "subscribe"],
};

function normalizeAnchorKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^#/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Resolves and scrolls smoothly to a target section inside the active preview
 * document (or responsive iframe document), falling back to virtual page navigation
 * when the link represents a distinct sub-page (`home`, `tools`, `projects`, `blog`, `about`).
 */
export function navigateOrScrollToTemplateSection({
  sectionId,
  containerElement,
  onFallbackPageNavigate,
}: SectionAnchorScrollOptions): boolean {
  const key = normalizeAnchorKey(sectionId);
  if (!key) return false;

  const ownerDoc = containerElement?.ownerDocument ?? (typeof document !== "undefined" ? document : null);
  if (!ownerDoc) return false;

  const candidateIds = new Set<string>([
    key,
    `section-${key}`,
    `portfolio-${key}`,
    ...(SECTION_ID_ALIASES[key] ?? []),
  ]);

  // Also check if `key` matches any alias list entry
  for (const [canonical, aliases] of Object.entries(SECTION_ID_ALIASES)) {
    if (aliases.includes(key)) {
      candidateIds.add(canonical);
      for (const a of aliases) candidateIds.add(a);
    }
  }

  const rootScope: ParentNode = containerElement ?? ownerDoc;

  for (const candidate of candidateIds) {
    const byId =
      ownerDoc.getElementById(candidate) ??
      rootScope.querySelector?.(
        `[data-section-id="${candidate}"], [data-nav-target="${candidate}"], #${CSS.escape(candidate)}`
      );

    if (byId && typeof (byId as HTMLElement).scrollIntoView === "function") {
      const prefersReducedMotion =
        ownerDoc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)")
          ?.matches ?? false;

      (byId as HTMLElement).scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
      return true;
    }
  }

  if (onFallbackPageNavigate) {
    if (candidateIds.has("tools")) {
      onFallbackPageNavigate("tools");
      return true;
    }
    if (candidateIds.has("projects")) {
      onFallbackPageNavigate("projects");
      return true;
    }
    if (candidateIds.has("blog")) {
      onFallbackPageNavigate("blog");
      return true;
    }
    if (candidateIds.has("about")) {
      onFallbackPageNavigate("about");
      return true;
    }
    if (candidateIds.has("home")) {
      onFallbackPageNavigate("home");
      return true;
    }
  }

  return false;
}
