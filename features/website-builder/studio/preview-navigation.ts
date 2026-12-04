import type { PortfolioSection } from "@/features/website-builder/domain/site-document";
import type { PreviewTarget } from "./manual-controls";
import { navigateOrScrollToTemplateSection } from "../portfolio/template-section-scroll";

const homeSections = new Set(["about", "experience", "education", "skills", "projects", "contact"]);

export function previewSectionId(target: PreviewTarget): PortfolioSection | "hero" | undefined {
  if (target.section === "hero") return "hero";
  if (target.section === "education") return "experience";
  return homeSections.has(target.section) ? target.section as PortfolioSection : undefined;
}

export function scrollPreviewContainer(container: HTMLElement, target: PreviewTarget, behavior: ScrollBehavior = "smooth", sectionOffset = 44) {
  const ownerWin = container.ownerDocument?.defaultView;
  // Standalone pages reuse the scroll container; never inherit the previous tool's position.
  if ((target.section === "projects" && target.itemId) || target.section === "site pages" || target.section === "blog posts") {
    container.scrollTo({ top: 0, behavior: "auto" });
    ownerWin?.scrollTo({ top: 0, behavior: "auto" });
    return;
  }
  const section = previewSectionId(target);
  if (section === "hero" || (!section && target.section === "hero")) {
    container.scrollTo({ top: 0, behavior });
    ownerWin?.scrollTo({ top: 0, behavior });
    return;
  }
  const destination = section ? container.querySelector<HTMLElement>(`#${section}`) : null;
  if (destination && (!Number.isFinite(container.scrollHeight) || container.scrollHeight > container.clientHeight + 4)) {
    const containerTop = container.getBoundingClientRect().top;
    const destinationTop = destination.getBoundingClientRect().top;
    container.scrollTo({ top: Math.max(0, container.scrollTop + destinationTop - containerTop - sectionOffset), behavior });
    return;
  }
  navigateOrScrollToTemplateSection({
    sectionId: section ?? target.section,
    containerElement: container,
  });
}
