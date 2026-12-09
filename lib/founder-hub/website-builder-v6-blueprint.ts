export interface WebsiteBuilderPhaseItem {
  id: string;
  phase: string;
  title: string;
  status: "Completed" | "Active";
  commit: string;
  summary: string;
  keyFiles: string[];
}

export interface FounderDecisionItem {
  id: string;
  topic: string;
  founderFeedback: string;
  rootCause: string;
  resolution: string;
  commitRef: string;
}

export interface PuckDrawerSpec {
  id: string;
  label: string;
  testId: string;
  component: string;
  purpose: string;
  dataBinding: string;
}

export interface PathwayRouteSpec {
  pathway: string;
  route: string;
  role: string;
  highlights: string[];
}

export const WEBSITE_BUILDER_V6_META = {
  title: "AI Website Builder V5–V6 Grand Consolidation Blueprint",
  subtitle:
    "Unified 2-Pathway Studio, All 16 Default + E-Commerce Templates, Full-Viewport Puck Canvas, and 4 Integrated V4 Power-Tool Drawers",
  branch: "codex/infographic-studio-redesign",
  productionBranchPolicy: "production-cloudflare strictly untouched",
  lastUpdated: "2026-12-03",
  stats: [
    { label: "Templates Live", value: "17", detail: "16 TEMPLATE_CONTRACTS + E-Commerce" },
    { label: "Puck Blocks", value: "63", detail: "Full-viewport fixed inset-0 z-[100]" },
    { label: "V4 Drawers in Puck", value: "4", detail: "Theme, SEO, Audit, Export (ssr: false)" },
    { label: "Pathways", value: "2", detail: "Templates + Visual Studio (zero 3rd studio)" },
  ],
} as const;

export const WEBSITE_BUILDER_PHASES: WebsiteBuilderPhaseItem[] = [
  {
    id: "v5-core",
    phase: "V5 Phases 1–5",
    title: "Responsive Tokens, Smart Prompt Architect, MediaSlotField & E-Commerce Blocks",
    status: "Completed",
    commit: "f061beb → 8c845e2",
    summary:
      "Introduced container-query responsive nav, --cw-* Light/Dark tokens, calm studio shell, WebP MediaSlotField uploads, 4 E-Commerce blocks, 4-page storefront blueprint, and Cloudflare Workers bundle audit.",
    keyFiles: [
      "features/website-builder/composable/",
      "tests/v5-*.test.mjs",
    ],
  },
  {
    id: "v6-p1-p2",
    phase: "V6 Phases 1–2",
    title: "Restore /ai-website-builder & Unified /studio/website-builder Hub",
    status: "Completed",
    commit: "9c85910 → 9fe7eee",
    summary:
      "Restored the public /ai-website-builder entry page and created the unified authenticated /studio/website-builder 2-pathway workspace hub.",
    keyFiles: [
      "app/ai-website-builder/page.tsx",
      "app/studio/website-builder/page.tsx",
    ],
  },
  {
    id: "v6-p3-p6",
    phase: "V6 Phases 3–6",
    title: "Template Gallery, Draft Studio, Visual Onboarding & /sites/[publicSlug]",
    status: "Completed",
    commit: "c2612fb → bedc565",
    summary:
      "Shipped Template Gallery & Read-Only Preview, structured Template Draft Studio with custom pages/cards/uploads, Pathway 2 Visual Onboarding, and the edge /sites/[publicSlug] renderer.",
    keyFiles: [
      "features/website-builder/dashboard/TemplateGalleryV6.tsx",
      "features/website-builder/dashboard/TemplateLivePreviewV6.tsx",
      "app/sites/[publicSlug]/page.tsx",
    ],
  },
  {
    id: "v6-p65",
    phase: "V6 Phase 6.5",
    title: "Real Production Template Preview Iframe & 63-Block Puck Wiring",
    status: "Completed",
    commit: "e4b4162",
    summary:
      "Replaced placeholder previews with real production template iframe previews and wired the full 63-block Puck ComposableStudioLoader.",
    keyFiles: [
      "features/website-builder/dashboard/TemplateLivePreviewV6.tsx",
      "features/website-builder/composable/ComposableStudioLoader.tsx",
    ],
  },
  {
    id: "v6-p68",
    phase: "V6 Phase 6.8",
    title: "Single-Button /studio Card, All 17 Templates, Full-Viewport Puck & V4 Removal",
    status: "Completed",
    commit: "83d31b3b",
    summary:
      "Converted the /studio bottom banner into a single-button card staying inside /studio/website-builder, exposed all 16 TEMPLATE_CONTRACTS + E-Commerce (including 3D Kinetic Orbital & Portfolios), expanded Puck to fixed inset-0 z-[100] with agentOpen: false, and retired the separate V4 Pro Studio 3rd studio.",
    keyFiles: [
      "features/studio/StudioWorkspaceHubClient.tsx",
      "features/website-builder/dashboard/TemplateGalleryV6.tsx",
      "app/studio/website-builder/visual/[draftId]/page.tsx",
      "features/website-builder/composable/ComposableStudioClient.tsx",
    ],
  },
  {
    id: "v6-p7",
    phase: "V6 Phase 7",
    title: "4 V4 Power-Tool Drawers Inside Puck + Founder Hub V5–V6 Blueprint",
    status: "Completed",
    commit: "Current Push",
    summary:
      "Integrated Theme & Fonts, Page SEO & OpenGraph, Pre-Publish Site Auditor, and Portable Code Exporter directly into the Puck toolbar on live ComposableSiteDocument, and documented the complete V5–V6 blueprint in /founder-hub.",
    keyFiles: [
      "features/website-builder/composable/ComposableStudioClient.tsx",
      "docs/AI_WEBSITE_BUILDER_V6_GRAND_CONSOLIDATION_BLUEPRINT.md",
      "features/founder-hub/WebsiteBuilderV6BlueprintSection.tsx",
      "app/founder-hub/page.tsx",
    ],
  },
];

export const FOUNDER_DECISIONS: FounderDecisionItem[] = [
  {
    id: "dec-studio-card",
    topic: "Single-Button /studio Website Builder Card",
    founderFeedback:
      "Remove the two external links (Open Website Builder Studio + Browse 16 Templates) and make a single card with one button that navigates inside the dashboard.",
    rootCause:
      "Legacy banner navigated users out of /studio to external routes and split attention across two buttons.",
    resolution:
      "Rebuilt the card in StudioWorkspaceHubClient.tsx with one primary CTA navigating directly into /studio/website-builder.",
    commitRef: "83d31b3b",
  },
  {
    id: "dec-all-templates",
    topic: "All 16 Default Templates + 3D Orbital + E-Commerce",
    founderFeedback:
      "Every template we built (Multi-Tool, Micro-Tool, Portfolios, 3D Kinetic Orbital, etc.) must appear in Browse Templates and open its actual live preview instead of defaulting to one template.",
    rootCause:
      "TemplateGalleryV6 only mapped a partial subset, causing clicks to fall back to a single default preview.",
    resolution:
      "Wired all 16 TEMPLATE_CONTRACTS + ecommerce-storefront (17 total) into TemplateGalleryV6.tsx and TemplateLivePreviewV6.tsx with real iframe previews.",
    commitRef: "e4b4162 / 83d31b3b",
  },
  {
    id: "dec-full-viewport-puck",
    topic: "Full-Viewport Uncluttered Visual Editor",
    founderFeedback:
      "The editor felt cramped with the outer dashboard header, left sidebar, left Puck panel, right inspector, and open AI Agent all squeezing the canvas.",
    rootCause:
      "Visual studio rendered inside the nested dashboard layout with AI Agent expanded by default.",
    resolution:
      "Mounted /studio/website-builder/visual/[draftId] as fixed inset-0 z-[100] full-viewport canvas and defaulted agentOpen to false.",
    commitRef: "83d31b3b",
  },
  {
    id: "dec-v4-drawers",
    topic: "Retire Separate V4 Pro Studio → Keep Its 4 Best Tools in Puck",
    founderFeedback:
      "Explain what V4 Pro Studio was, why it was separate, and whether users can still get its benefits inside the main building-blocks studio.",
    rootCause:
      "V4 Pro Studio ran on a separate SiteProjectV4 schema as a confusing 3rd studio modal alongside Puck.",
    resolution:
      "Removed the separate 3rd studio button and lazy-loaded its 4 highest-value tools (Theme, SEO, Audit, Export) directly inside Puck on the live ComposableSiteDocument.",
    commitRef: "83d31b3b + Phase 7",
  },
  {
    id: "dec-branch-isolation",
    topic: "Strict Branch & Parallel Studio Isolation",
    founderFeedback:
      "Keep all Website Builder & documentation updates isolated on the preview branch without disturbing social captions/email studio work or production.",
    rootCause:
      "Parallel feature streams share the repository while production-cloudflare serves live users.",
    resolution:
      "All pushes strictly target codex/infographic-studio-redesign; features/studio/ social & email modules and production-cloudflare remain untouched.",
    commitRef: "All V5–V6 commits",
  },
];

export const PUCK_INTEGRATED_DRAWERS: PuckDrawerSpec[] = [
  {
    id: "theme",
    label: "Theme",
    testId: "puck-drawer-theme-btn",
    component: "GlobalThemeFontSwitcherDrawer",
    purpose: "Switch global color palettes, typography pairings, and surface tokens live.",
    dataBinding: "Reads & mutates active ComposableSiteDocument theme tokens",
  },
  {
    id: "seo",
    label: "SEO",
    testId: "puck-drawer-seo-btn",
    component: "PageSeoOpenGraphDrawer",
    purpose: "Edit per-page meta title, description, canonical slug, and OpenGraph social card.",
    dataBinding: "Bound to active page metadata inside ComposableSiteDocument",
  },
  {
    id: "audit",
    label: "Audit",
    testId: "puck-drawer-audit-btn",
    component: "PrePublishSiteAuditorDrawer",
    purpose: "Run pre-publish checks for missing headings, alt text, SEO tags, and broken links.",
    dataBinding: "Inspects live ComposableSiteDocument pages & blocks before publishing",
  },
  {
    id: "export",
    label: "Export",
    testId: "puck-drawer-export-btn",
    component: "PortableSiteExporterModal",
    purpose: "Export portable static HTML/CSS/JSON bundle for self-hosting or handoff.",
    dataBinding: "Serializes current ComposableSiteDocument directly on client (ssr: false)",
  },
];

export const TWO_PATHWAY_ROUTES: PathwayRouteSpec[] = [
  {
    pathway: "Workspace Entry",
    route: "/studio",
    role: "Single-button AI Website & Blog Builder Studio card inside Workspace Hub",
    highlights: [
      "Replaces legacy 2-link external banner",
      "Keeps user inside /studio/website-builder",
    ],
  },
  {
    pathway: "Unified Hub",
    route: "/studio/website-builder",
    role: "Clean 2-pathway launcher + My Websites draft list",
    highlights: [
      "Pathway 1: Start from 17 Production Templates",
      "Pathway 2: Build Visually with 63-Block Puck Studio",
    ],
  },
  {
    pathway: "Pathway 1 — Templates",
    route: "/studio/website-builder/templates → /template/[draftId]",
    role: "Full 17-template gallery with real live iframe preview & structured draft editor",
    highlights: [
      "All 16 TEMPLATE_CONTRACTS + E-Commerce Storefront",
      "Includes 3D Kinetic Orbital, Portfolios, Multi-Tool, Micro-Tool, SaaS, Blog",
    ],
  },
  {
    pathway: "Pathway 2 — Visual Studio",
    route: "/studio/website-builder/visual/new → /visual/[draftId]",
    role: "Full-viewport (fixed inset-0 z-[100]) 63-block Puck drag-and-drop studio",
    highlights: [
      "AI Website Agent collapsed by default (agentOpen: false)",
      "4 integrated V4 drawers: Theme, SEO, Audit, Export",
    ],
  },
  {
    pathway: "Public Edge Renderer",
    route: "/sites/[publicSlug]",
    role: "Published site delivery on Cloudflare Workers edge",
    highlights: [
      "Renders published ComposableSiteDocument & template sites",
      "Zero paid UI libraries; MIT/Apache-2.0/ISC stack only",
    ],
  },
];
