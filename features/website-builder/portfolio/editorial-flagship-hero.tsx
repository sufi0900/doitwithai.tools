"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Layers3,
  Newspaper,
  Palette,
  Rocket,
  Search,
  Sparkles,
  UserCheck,
  Wrench,
} from "lucide-react";
import type { SiteDocument } from "@/features/website-builder/domain/site-document";
import { isBlogFirstTemplate } from "@/features/website-builder/domain/template-contracts";
import {
  InteractiveWebsiteToolRunner,
  resolveToolVisualPalette,
} from "@/features/website-builder/tools/InteractiveWebsiteToolRunner";
import { ToolPageCanvasEditor } from "@/features/website-builder/studio/tool-page-canvas-editor";
import type { ToolPageField } from "@/features/website-builder/domain/tool-page-properties";
import { getMultiWebsiteSignatureContract } from "@/features/website-builder/domain/multi-website-signature-templates";
import { MultiWebsiteSignatureHero } from "./MultiWebsiteSignatureHero";
import { getSingleWebsiteSignatureContract } from "@/features/website-builder/domain/single-website-signature-templates";
import { SingleWebsiteSignatureHero } from "./SingleWebsiteSignatureHero";
import { toFlagshipToolCardItems } from "./V2MultiToolDirectoryHub";
import { FlagshipMultiToolHeroShowcase } from "./FlagshipMultiToolHeroShowcase";
import { V2ToolLandingSection } from "./V2ToolLandingSection";

import { EditorialShowcaseHero, isEditorialShowcase } from "./editorial-showcase";

const FLAGSHIP_TEMPLATE_IDS = new Set([
  "doitwithai-flagship",
  "authority-niche-blog",
  "creator-newsletter-hub",
  "founder-authority-brand",
  "consultant-lead-engine",
  "micro-saas-launchpad",
  "startup-service-agency",
  "swiss-editorial-directory",
  "warm-architectural-studio",
  "crisp-saas-utility-hub",
  "modern-boutique-commerce",
  "trusted-local-service-pro",
  "editorial-magazine-journal",
  "minimalist-founder-monograph",
  "technical-newsletter-docs",
  "creator-lead-magnet-hub",
  "agency-flagship-showcase",
]);

export function isEditorialFlagshipTemplate(id: string): boolean {
  return FLAGSHIP_TEMPLATE_IDS.has(id);
}

export const TEMPLATE_META: Record<
  string,
  {
    kicker: string;
    primaryLabel: string;
    secondaryLabel: string;
    badge: string;
    accentColor: string;
    surfaceBg: string;
    cardBg: string;
    borderColor: string;
    isLight?: boolean;
  }
> = {
  "doitwithai-flagship": {
    kicker: "DOITWITHAI MULTI-TOOL DIRECTORY · 6 LIVE AI TOOLS + 5 PILLAR GUIDES",
    primaryLabel: "Explore 6 Live AI Tools & Guides",
    secondaryLabel: "Connect with Founder",
    badge: "Multi-Tool Directory & Publication",
    accentColor: "#2563eb",
    surfaceBg: "linear-gradient(145deg, #060a16 0%, #0b1329 55%, #080d1d 100%)",
    cardBg: "rgba(15, 23, 42, 0.9)",
    borderColor: "rgba(148, 163, 184, 0.22)",
  },
  "authority-niche-blog": {
    kicker: "CLASSIC BLOGGER & AUTHORITY MAGAZINE · 2-COLUMN EDITION",
    primaryLabel: "Read Latest Articles",
    secondaryLabel: "Subscribe to Updates",
    badge: "Classic Blog + Sticky Sidebar",
    accentColor: "#2563eb",
    surfaceBg: "#f8fafc",
    cardBg: "#ffffff",
    borderColor: "rgba(15, 23, 42, 0.12)",
    isLight: true,
  },
  "creator-newsletter-hub": {
    kicker: "CREATOR DISPATCH · SUBSTACK-STYLE NEWSLETTER & ESSAYS",
    primaryLabel: "Browse Issue Archive",
    secondaryLabel: "Sponsor an Issue",
    badge: "Reader-First Newsletter Hub",
    accentColor: "#be123c",
    surfaceBg: "linear-gradient(160deg, #12081c 0%, #1b0d29 100%)",
    cardBg: "rgba(30, 16, 46, 0.86)",
    borderColor: "rgba(251, 113, 133, 0.26)",
  },
  "founder-authority-brand": {
    kicker: "CREATOR & FOUNDER HUB · SUPPORT, SHOP & BLOG",
    primaryLabel: "Support & Explore Creations",
    secondaryLabel: "Book a 1:1 Session",
    badge: "Creator & Brand Studio",
    accentColor: "#6d28d9",
    surfaceBg: "linear-gradient(155deg, #090d1f 0%, #141936 100%)",
    cardBg: "rgba(22, 28, 58, 0.86)",
    borderColor: "rgba(167, 139, 250, 0.3)",
  },
  "consultant-lead-engine": {
    kicker: "STRATEGIC ADVISORY & ROI ENGINE",
    primaryLabel: "Review Client Case Studies",
    secondaryLabel: "Request Strategy Audit",
    badge: "B2B Advisory Funnel",
    accentColor: "#0284c7",
    surfaceBg: "linear-gradient(155deg, #050914 0%, #0d162a 100%)",
    cardBg: "rgba(15, 23, 42, 0.88)",
    borderColor: "rgba(56, 189, 248, 0.28)",
  },
  "micro-saas-launchpad": {
    kicker: "SINGLE-TOOL AI WEBSITE · INTERACTIVE STUDIO + 5 BLOG GUIDES",
    primaryLabel: "Try Live Tool",
    secondaryLabel: "Read 5 SEO Guides",
    badge: "Single-Tool Flagship Website",
    accentColor: "#2563eb",
    surfaceBg: "linear-gradient(150deg, #040914 0%, #0a192f 100%)",
    cardBg: "rgba(12, 26, 48, 0.88)",
    borderColor: "rgba(56, 189, 248, 0.24)",
  },
  "startup-service-agency": {
    kicker: "DIGITAL SERVICE STUDIO · PACKAGES, PROOF & SEO HUB",
    primaryLabel: "View Service Packages",
    secondaryLabel: "Scope Your Project",
    badge: "Agency & Small Business Funnel",
    accentColor: "#047857",
    surfaceBg: "linear-gradient(155deg, #060c09 0%, #0f1c14 100%)",
    cardBg: "rgba(16, 30, 22, 0.88)",
    borderColor: "rgba(52, 211, 153, 0.26)",
  },
};

export function estimateReadingMinutes(post: {
  blocks: Array<{ text?: string; items: string[] }>;
}): number {
  const words = post.blocks.reduce(
    (sum, b) =>
      sum +
      (b.text ? b.text.split(/\s+/).length : 0) +
      b.items.reduce((acc, item) => acc + item.split(/\s+/).length, 0),
    0,
  );
  return Math.max(2, Math.round(words / 180));
}

const ACCENT_PALETTE: Record<string, { primary: string; secondary: string; softBg: string; border: string; buttonBg: string; buttonFg: string }> = {
  cyan: { primary: "#0284c7", secondary: "#0369a1", softBg: "rgba(2, 132, 199, 0.14)", border: "rgba(56, 189, 248, 0.32)", buttonBg: "#0284c7", buttonFg: "#ffffff" },
  indigo: { primary: "#2563eb", secondary: "#1d4ed8", softBg: "rgba(37, 99, 235, 0.15)", border: "rgba(96, 165, 250, 0.32)", buttonBg: "#2563eb", buttonFg: "#ffffff" },
  violet: { primary: "#6d28d9", secondary: "#5b21b6", softBg: "rgba(109, 40, 217, 0.15)", border: "rgba(167, 139, 250, 0.32)", buttonBg: "#6d28d9", buttonFg: "#ffffff" },
  coral: { primary: "#c2410c", secondary: "#9a3412", softBg: "rgba(194, 65, 12, 0.15)", border: "rgba(251, 146, 60, 0.32)", buttonBg: "#c2410c", buttonFg: "#ffffff" },
  lime: { primary: "#047857", secondary: "#065f46", softBg: "rgba(4, 120, 87, 0.15)", border: "rgba(52, 211, 153, 0.32)", buttonBg: "#047857", buttonFg: "#ffffff" },
  rose: { primary: "#be123c", secondary: "#9f1239", softBg: "rgba(190, 18, 60, 0.15)", border: "rgba(251, 113, 133, 0.32)", buttonBg: "#be123c", buttonFg: "#ffffff" },
  blue: { primary: "#1d4ed8", secondary: "#1e40af", softBg: "rgba(29, 78, 216, 0.15)", border: "rgba(96, 165, 250, 0.32)", buttonBg: "#1d4ed8", buttonFg: "#ffffff" },
  olive: { primary: "#047857", secondary: "#065f46", softBg: "rgba(4, 120, 87, 0.15)", border: "rgba(52, 211, 153, 0.32)", buttonBg: "#047857", buttonFg: "#ffffff" },
};

const BG_SURFACE: Record<string, { heroBg: string; cardBg: string; textMain: string; textSub: string; isLight: boolean }> = {
  midnight: {
    heroBg: "radial-gradient(circle at 16% 16%, rgba(99, 102, 241, 0.22), transparent 46%), radial-gradient(circle at 84% 18%, rgba(34, 211, 238, 0.16), transparent 44%), linear-gradient(180deg, #050914 0%, #0b1329 100%)",
    cardBg: "rgba(15, 23, 42, 0.84)",
    textMain: "#f8fafc",
    textSub: "#cbd5e1",
    isLight: false,
  },
  obsidian: {
    heroBg: "radial-gradient(circle at 18% 18%, rgba(56, 189, 248, 0.18), transparent 45%), linear-gradient(180deg, #06080f 0%, #0d1322 100%)",
    cardBg: "rgba(13, 19, 34, 0.88)",
    textMain: "#f8fafc",
    textSub: "#cbd5e1",
    isLight: false,
  },
  slate: {
    heroBg: "radial-gradient(circle at 20% 20%, rgba(99, 102, 241, 0.2), transparent 48%), linear-gradient(180deg, #0f172a 0%, #1e293b 100%)",
    cardBg: "rgba(15, 23, 42, 0.82)",
    textMain: "#f8fafc",
    textSub: "#cbd5e1",
    isLight: false,
  },
  forest: {
    heroBg: "radial-gradient(circle at 20% 20%, rgba(16, 185, 129, 0.2), transparent 48%), linear-gradient(180deg, #04130e 0%, #092219 100%)",
    cardBg: "rgba(8, 28, 21, 0.86)",
    textMain: "#f8fafc",
    textSub: "#d1fae5",
    isLight: false,
  },
  ember: {
    heroBg: "radial-gradient(circle at 20% 20%, rgba(244, 63, 94, 0.18), transparent 48%), linear-gradient(180deg, #16070b 0%, #240c14 100%)",
    cardBg: "rgba(31, 11, 18, 0.86)",
    textMain: "#f8fafc",
    textSub: "#ffe4e6",
    isLight: false,
  },
  linen: {
    heroBg: "radial-gradient(circle at 18% 18%, rgba(99, 102, 241, 0.1), transparent 45%), linear-gradient(180deg, #faf8f5 0%, #f1ede4 100%)",
    cardBg: "rgba(255, 255, 255, 0.94)",
    textMain: "#0f172a",
    textSub: "#334155",
    isLight: true,
  },
  alabaster: {
    heroBg: "radial-gradient(circle at 18% 18%, rgba(56, 189, 248, 0.12), transparent 45%), linear-gradient(180deg, #f8fafc 0%, #eef2f6 100%)",
    cardBg: "rgba(255, 255, 255, 0.95)",
    textMain: "#0f172a",
    textSub: "#334155",
    isLight: true,
  },
  sage: {
    heroBg: "radial-gradient(circle at 18% 18%, rgba(16, 185, 129, 0.12), transparent 45%), linear-gradient(180deg, #f4f7f4 0%, #e7efe8 100%)",
    cardBg: "rgba(255, 255, 255, 0.94)",
    textMain: "#0f172a",
    textSub: "#334155",
    isLight: true,
  },
};

export function EditorialFlagshipHero({
  document,
  publicBasePath,
  navigate,
  onOpenPost,
  onOpenTool,
  onOpenToolsIndex,
  onSelectToolProperty,
  isPreviewMode = false,
  isDemoMode = false,
}: {
  document: SiteDocument;
  publicBasePath?: string;
  navigate?: (section: "projects" | "contact" | "blog") => void;
  onOpenPost?: (id: string) => void;
  onOpenTool?: (id: string) => void;
  onOpenToolsIndex?: () => void;
  onSelectToolProperty?: (toolId: string, property: ToolPageField) => void;
  isPreviewMode?: boolean;
  isDemoMode?: boolean;
}) {
  const router = useRouter();
  const template = document.design.template;
  const accentTheme = ACCENT_PALETTE[document.design.accent] ?? ACCENT_PALETTE.indigo;
  const bgTheme = BG_SURFACE[document.design.background] ?? BG_SURFACE.midnight;
  const Title = publicBasePath ? "h1" : "h2";

  const [dirSearch, setDirSearch] = useState("");
  const [dirCategory, setDirCategory] = useState("all");

  const posts = useMemo(
    () =>
      document.publishing.posts
        .filter((post) => !publicBasePath || post.status === "published")
        .slice(0, 5),
    [document.publishing.posts, publicBasePath],
  );

  const tools = document.content.projects;
  const primaryTool = tools[0];

  const categories = useMemo(() => {
    const s = new Set<string>();
    for (const t of tools) {
      if (t.role) s.add(t.role);
      for (const tech of t.technologies.slice(0, 2)) s.add(tech);
    }
    return ["all", ...Array.from(s).slice(0, 7)];
  }, [tools]);

  const filteredTools = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return tools.filter((t) => {
      const matchesQ =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.role.toLowerCase().includes(q) ||
        t.technologies.some((tag) => tag.toLowerCase().includes(q));
      const matchesCat =
        dirCategory === "all" ||
        t.role === dirCategory ||
        t.technologies.includes(dirCategory);
      return matchesQ && matchesCat;
    });
  }, [tools, dirSearch, dirCategory]);

  // 0. PHASE 4 SIGNATURE MULTI-WEBSITE TEMPLATES (5 DISTINCT ARCHITECTURAL SYSTEMS)
  const signatureContract = getMultiWebsiteSignatureContract(template);
  if (signatureContract) {
    return (
      <MultiWebsiteSignatureHero
        document={document}
        contract={signatureContract}
        publicBasePath={publicBasePath}
        navigate={navigate}
        onOpenTool={onOpenTool}
        onOpenPost={onOpenPost}
        isPreviewMode={isPreviewMode}
        isDemoMode={isDemoMode}
        onCustomizeTool={onSelectToolProperty ? (id) => onSelectToolProperty(id, "title") : undefined}
      />
    );
  }

  // 0b. PHASE 5 SIGNATURE SINGLE-WEBSITE TEMPLATES (BLOGGING, BRANDING & SOLO-TOOL FUNNELS)
  const singleSignatureContract = getSingleWebsiteSignatureContract(template);
  if (singleSignatureContract) {
    return (
      <SingleWebsiteSignatureHero
        document={document}
        contract={singleSignatureContract}
        publicBasePath={publicBasePath}
        navigate={navigate}
        onOpenTool={onOpenTool}
        onOpenPost={onOpenPost}
      />
    );
  }

  // 1. SINGLE-TOOL FLAGSHIP WEBSITE (micro-saas-launchpad)
  if (template === "micro-saas-launchpad") {
    return (
      <section id="hero" className="w-full">
        {primaryTool ? (
          <V2ToolLandingSection
            tool={primaryTool}
            siteName={document.identity.name}
            siteSlug={
              publicBasePath
                ? publicBasePath.replace(/^\/p\//, "")
                : document.projectId
            }
            publicBasePath={publicBasePath}
            siteAccent={document.design.accent}
            siteBackground={document.design.background}
            h1Title={document.identity.name || primaryTool.title}
            subtitle={document.identity.intro || primaryTool.summary}
            wrapRunner={
              onSelectToolProperty && !publicBasePath && !isPreviewMode
                ? (runner) => (
                    <ToolPageCanvasEditor
                      tool={primaryTool}
                      onSelectProperty={(property) =>
                        onSelectToolProperty(primaryTool.id, property)
                      }
                      isPreviewMode={isPreviewMode}
                    >
                      {runner}
                    </ToolPageCanvasEditor>
                  )
                : undefined
            }
          />
        ) : (
          <div className="mx-auto max-w-4xl px-5 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            Install or add a flagship tool in the left Tools &amp; Projects panel.
          </div>
        )}
      </section>
    );
  }

  // 2. MULTI-TOOL FLAGSHIP DIRECTORY & PUBLICATION (doitwithai-flagship)
  if (template === "doitwithai-flagship") {
    const flagshipTools = toFlagshipToolCardItems(document, publicBasePath);
    const studioEditable = !isPreviewMode && !isDemoMode && !publicBasePath;
    return (
      <section id="hero" className="w-full bg-white dark:bg-[#14171D]">
        <FlagshipMultiToolHeroShowcase
          brandName={document.identity.name}
          title={document.identity.name}
          subtitle={document.identity.intro || document.identity.role}
          tools={flagshipTools}
          onOpenTool={(tool) => {
            if (publicBasePath) {
              router.push(tool.href ?? `${publicBasePath}/projects/${tool.id}`);
            } else {
              onOpenTool?.(tool.id);
            }
          }}
          onQuickLaunchTool={(tool) => {
            if (publicBasePath) {
              router.push(tool.href ?? `${publicBasePath}/projects/${tool.id}`);
            } else {
              onOpenTool?.(tool.id);
            }
          }}
          isStudioEditMode={studioEditable}
          onCustomizeTool={
            studioEditable && onSelectToolProperty
              ? (tool) => onSelectToolProperty(tool.id, "title")
              : undefined
          }
        />
      </section>
    );
  }

  if (isEditorialShowcase(template)) {
    return <EditorialShowcaseHero document={document} publicBasePath={publicBasePath} navigate={navigate} onOpenPost={onOpenPost} />;
  }

  // 3. REMAINING 5 EDITORIAL FLAGSHIP TEMPLATES
  const blogFirst = isBlogFirstTemplate(template);
  const featuredPost = posts[0];
  const featuredCover = featuredPost
    ? document.media.assets.find((asset) => asset.id === featuredPost.coverMediaId)
    : undefined;

  return (
    <section
      className={`portfolio-hero flagship-hero flagship-${template} align-${document.design.heroAlignment}`}
      id="hero"
      style={{
        background: bgTheme.heroBg,
        borderBottom: `1px solid ${accentTheme.border}`,
      }}
    >
      <div className="ambient-grid" />
      <div className="portfolio-copy flagship-copy">
        <div className="flagship-meta-row">
          <p className="availability">
            <i />
            {document.identity.availability}
          </p>
          <span className="flagship-badge" style={{ borderColor: accentTheme.border, color: accentTheme.primary }}>
            {template === "authority-niche-blog" ? <BookOpen size={15} /> : template === "creator-newsletter-hub" ? <Newspaper size={15} /> : template === "founder-authority-brand" ? <UserCheck size={15} /> : template === "consultant-lead-engine" ? <Compass size={15} /> : <Layers3 size={15} />}
            {document.content.contact.location || "Editorial & Brand Hub"}
          </span>
        </div>
        <Title style={{ color: bgTheme.textMain }}>{document.identity.name}</Title>
        <h3 style={{ color: accentTheme.primary }}>{document.identity.role}</h3>
        <p className="intro" style={{ color: bgTheme.textSub }}>{document.identity.intro}</p>
        <div className="hero-actions">
          <button
            type="button"
            onClick={() => navigate?.(blogFirst ? "blog" : "projects")}
            style={{
              background: `linear-gradient(135deg, ${accentTheme.primary}, ${accentTheme.secondary})`,
              color: "#04101c",
              fontWeight: 800,
            }}
          >
            {blogFirst ? "Explore latest writing" : "Explore selected work"}
          </button>
          <button type="button" className="ghost" onClick={() => navigate?.("contact")}>
            Start a conversation
          </button>
        </div>
      </div>

      <aside className="flagship-aside">
        {featuredPost ? (
          <article className="flagship-featured-card" style={{ background: bgTheme.cardBg, borderColor: accentTheme.border }}>
            <div className="flagship-card-head">
              <span>FEATURED DISPATCH</span>
              <Sparkles size={15} />
            </div>
            {featuredCover && (
              <div className="flagship-card-image">
                <Image src={featuredCover.url} alt={featuredCover.alt} fill sizes="420px" unoptimized />
              </div>
            )}
            <h4>{featuredPost.title}</h4>
            <p>{featuredPost.excerpt}</p>
            {publicBasePath ? (
              <a className="flagship-card-cta" href={`${publicBasePath}/blog/${featuredPost.slug}`}>
                Read full article <ArrowUpRight size={15} />
              </a>
            ) : (
              <button type="button" className="flagship-card-cta" onClick={() => onOpenPost?.(featuredPost.id)}>
                Preview article <ArrowUpRight size={15} />
              </button>
            )}
          </article>
        ) : (
          <div className="flagship-featured-card flagship-stats-card" style={{ background: bgTheme.cardBg, borderColor: accentTheme.border }}>
            <div className="flagship-card-head">
              <span>PLATFORM OVERVIEW</span>
              <Sparkles size={15} />
            </div>
            <div className="flagship-stat-grid">
              <div>
                <strong>{document.publishing.posts.length}</strong>
                <span>Articles</span>
              </div>
              <div>
                <strong>{document.content.projects.length}</strong>
                <span>Tools &amp; Projects</span>
              </div>
              <div>
                <strong>{document.skills.length}</strong>
                <span>Core areas</span>
              </div>
              <div>
                <strong>{document.publishing.pages.length}</strong>
                <span>Custom pages</span>
              </div>
            </div>
          </div>
        )}
      </aside>
    </section>
  );
}
