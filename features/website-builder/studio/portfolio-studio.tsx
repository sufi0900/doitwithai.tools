"use client";

import { publishSavedWebsite, unpublishSavedWebsite } from "../lib/builder-publication-client";
import { accountLocalStorage, accountSessionStorage } from "@/lib/auth/session-isolation";
import { Code2, Copy, RotateCcw, Volume2, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { SiteCommand } from "@/features/website-builder/domain/commands";
import type { PortfolioSection, SiteDocument } from "@/features/website-builder/domain/site-document";
import { hasPublicationChanges, publicationChoices } from "@/features/website-builder/domain/publication-selection";
import { useDraftSave, requestJson } from "./use-draft-save";
import { normalizePublicationSlug } from "@/features/website-builder/domain/publication";
import { guestClaimPath } from "@/features/website-builder/domain/user-lifecycle";
import { ManualControls, type PreviewTarget } from "./manual-controls";
import { initialStudioState, studioReducer } from "./studio-reducer";
import { useAssemblyAIAgent } from "@/features/website-builder/voice/use-assemblyai-agent";
import type { VoiceToolResult } from "@/features/website-builder/voice/voice-tools";
import { VoicePanel } from "@/features/website-builder/voice/voice-panel";
import { RevisionHistory } from "./revision-history";
import { PortfolioNavigation, PortfolioSections } from "@/features/website-builder/portfolio/portfolio-sections";
import { StructuredContent } from "@/features/website-builder/public/public-content";
import Image from "next/image";
import { scrollPreviewContainer } from "./preview-navigation";
import { SceneRenderer } from "@/features/website-builder/scene/scene-renderer";
import { isFlatTemplate, isCollectionTemplate, isLightTemplate, TEMPLATE_CONTRACTS, type TemplateId } from "@/features/website-builder/domain/template-contracts";
import { getTemplate } from "@/features/website-builder/domain/templates";
import { DEFAULT_WEBSITE_TEMPLATE_ID } from "@/features/website-builder/ecosystem-bridge";
import { CollectionHero } from "@/features/website-builder/portfolio/collection-templates";
import { EditorialFlagshipHero, isEditorialFlagshipTemplate } from "@/features/website-builder/portfolio/editorial-flagship-hero";
import { ProfessionalHeroAside } from "@/features/website-builder/portfolio/professional-hero-aside";
import {
  createLocalWebsiteProject,
  DEMO_STUDIO_STORAGE_KEY,
  isLocalPreviewAuthBypassEnabled,
  publishLocalWebsiteProject,
  rememberWebsitePublication,
  saveLocalWebsiteDraft,
  unpublishLocalWebsiteProject,
} from "@/features/website-builder/lib/local-websites-store";
import { FlagshipSiteHeader, type FlagshipPage } from "../portfolio/FlagshipSiteHeader";
import { toFlagshipToolCardItems } from "../portfolio/V2MultiToolDirectoryHub";
import { FlagshipMultiToolHeroShowcase } from "../portfolio/FlagshipMultiToolHeroShowcase";
import { ToolPageCanvasEditor } from "./tool-page-canvas-editor";
import { V2ToolLandingSection } from "../portfolio/V2ToolLandingSection";
import { TemplateDemoPreviewBar, type DemoTemplateOption } from "../start/TemplateDemoPreviewBar";
import { getTemplateStudioCapabilities } from "../domain/template-studio-capabilities";
import { buildCleanTemplateSwitchState, sanitizePageForTemplate } from "../domain/template-route-guard";
import { LockedTemplatePreviewFallback } from "./LockedTemplatePreviewFallback";
import { navigateOrScrollToTemplateSection } from "../portfolio/template-section-scroll";
import {
  WebsiteStudioDirectorDrawer,
  type HeldOnboardingItem,
} from "./WebsiteStudioDirectorDrawer";
import { WebsiteStudioTopBar, type StudioViewportDevice } from "./WebsiteStudioTopBar";
import { StudioResponsiveViewportFrame } from "./StudioResponsiveViewportFrame";
import { canHydrateStudioAgentContext, isWebsiteVoiceAgentEnabled } from "../voice/voice-feature-flag";
import type { BuilderBlogPostRecord, SiteBlueprintV2 } from "@/lib/website-builder/section-schema";
import { createDefaultMultiToolBlueprint } from "@/lib/website-builder/preset-registry";
import { getStudioAccessToken } from "@/lib/studio/cloud-sync-client";
import styles from "./website-studio.module.css";

const ModularSiteInspector = dynamic(
  () => import("../ModularSiteInspector").then((m) => m.ModularSiteInspector),
  { ssr: false },
);
const MultiToolSiteRenderer = dynamic(
  () => import("../MultiToolSiteRenderer").then((m) => m.MultiToolSiteRenderer),
  { ssr: false },
);
const AiDirectorPanel = dynamic(
  () => import("../AiDirectorPanel").then((m) => m.AiDirectorPanel),
  { ssr: false },
);
const CustomToolSubmissionModal = dynamic(
  () => import("../CustomToolSubmissionModal").then((m) => m.CustomToolSubmissionModal),
  { ssr: false },
);
const BlogPostArticleRenderer = dynamic(
  () => import("../BlogPostArticleRenderer").then((m) => m.BlogPostArticleRenderer),
  { ssr: false },
);

type Publication = { slug: string; revision: number; published_at: string; document?: SiteDocument };

export function PortfolioStudio({ initialDocument, projectName = "Demo portfolio", persistence = "local", initialPublication, authenticated = false, userEmail, welcomeFromVox = false, isDemoMode = false, isEmbeddedPreview = false, previewDevice, workspaceHref }: { initialDocument?: SiteDocument; projectName?: string; persistence?: "local" | "server"; initialPublication?: Publication; authenticated?: boolean; userEmail?: string; welcomeFromVox?: boolean; isDemoMode?: boolean; isEmbeddedPreview?: boolean; previewDevice?: StudioViewportDevice; workspaceHref?: string }) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const voiceEnabled = isWebsiteVoiceAgentEnabled();
  const [state, dispatch] = useReducer(studioReducer, initialDocument, (document) =>
    document ? { ...initialStudioState, present: document } : initialStudioState,
  );
  const hydratedDocument = useRef(initialDocument);
  const { saved, error: saveError, flush, revision: serverRevision, acceptExternal } = useDraftSave(state.present, state.hydrated, persistence === "server", initialDocument?.revision ?? 0);
  const latestDraft = useRef(state.present);
  latestDraft.current = state.present;
  const siteDocument = state.hydrated ? state.present : undefined;
  const projectId = siteDocument?.projectId;
  const contextReady = canHydrateStudioAgentContext(projectId, Boolean(siteDocument));
  const [heldItems, setHeldItems] = useState<HeldOnboardingItem[]>([]);

  useEffect(() => {
    if (!contextReady) return;
    try {
      const raw =
        accountSessionStorage.getItem(`wb_held_items:${projectId}`) ||
        accountLocalStorage.getItem(`wb_held_items:${projectId}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setHeldItems(parsed);
      }
    } catch {}
  }, [contextReady, projectId]);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [previewOnly, setPreviewOnly] = useState(isDemoMode);
  const effectivePreviewOnly = isDemoMode || previewOnly;
  const [publishOpen, setPublishOpen] = useState(false);
  const publishBusy = useRef(false);
  const [publishing, setPublishing] = useState(false);
  const [publication, setPublication] = useState<Publication | undefined>(initialPublication);
  const [publishedDocument, setPublishedDocument] = useState<SiteDocument | undefined>(initialPublication?.document);
  const [selectedPublication, setSelectedPublication] = useState<string[]>([]);
  const voiceReviewRef = useRef<{ id: string; selection: string[]; draft: string; slug: string } | null>(null);
  const [publishingItemId, setPublishingItemId] = useState("");

  const [publishError, setPublishError] = useState("");
  const [slug, setSlug] = useState(initialPublication?.slug ?? normalizePublicationSlug(projectName));
  const [historyOpen, setHistoryOpen] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget>({ section: "hero" });
  const [editorWidth, setEditorWidth] = useState(360);
  const [studioDevice, setDevice] = useState<StudioViewportDevice>("desktop");
  const device = previewDevice ?? studioDevice;
  const [isDirectorOpen, setDirectorOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"canvas" | "editor">("canvas");
  const [blogNotesSeed, setBlogNotesSeed] = useState<{ id: number; text: string }>();
  const [showVoiceWelcome, setShowVoiceWelcome] = useState(voiceEnabled && persistence === "server");
  const autoWelcomeAttempted = useRef(false);
  const [itemPublishError, setItemPublishError] = useState("");
  const [dismissedError, setDismissedError] = useState("");
  const visibleError = state.lastCommandError || itemPublishError || saveError;

  const isMultiToolFlagship = state.present.design.template === "doitwithai-flagship";
  const templateIsLight = isLightTemplate(state.present.design.template);
  const [blueprint, setBlueprint] = useState<SiteBlueprintV2>(() =>
    createDefaultMultiToolBlueprint({
      brandName: initialDocument?.identity.name || projectName,
      niche: initialDocument?.identity.role,
      accentHex: "#4F6BFF",
    }),
  );
  const [customToolModalOpen, setCustomToolModalOpen] = useState(false);
  const [builderBlogPosts, setBuilderBlogPosts] = useState<BuilderBlogPostRecord[]>([]);
  const [selectedBlogPost, setSelectedBlogPost] = useState<BuilderBlogPostRecord | null>(null);

  useEffect(() => {
    if (!isMultiToolFlagship || isEmbeddedPreview) return;
    const pid = state.present.projectId;
    try {
      const savedBp = accountLocalStorage.getItem(`wb_blueprint_v2:${pid}`);
      if (savedBp) {
        const parsed = JSON.parse(savedBp) as SiteBlueprintV2;
        if (parsed && parsed.schemaVersion === 2) {
          setBlueprint(parsed);
        }
      }
    } catch {
      // Ignore invalid cached blueprint
    }

    let cancelled = false;
    void (async () => {
      try {
        const token = await getStudioAccessToken();
        if (!token || cancelled) return;
        const res = await fetch(
          `/api/website-builder/posts?siteId=${encodeURIComponent(pid)}&page=1`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (!res.ok || cancelled) return;
        const json = (await res.json()) as { posts?: BuilderBlogPostRecord[] };
        if (Array.isArray(json.posts) && !cancelled) {
          setBuilderBlogPosts(json.posts);
        }
      } catch {
        // Non-blocking fallback to blueprint sample posts
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isEmbeddedPreview, isMultiToolFlagship, state.present.projectId]);

  const handleBlueprintChange = useCallback(
    (next: SiteBlueprintV2) => {
      setBlueprint(next);
      try {
        accountLocalStorage.setItem(
          `wb_blueprint_v2:${state.present.projectId}`,
          JSON.stringify(next),
        );
      } catch {
        // Ignore storage quota errors
      }
    },
    [state.present.projectId],
  );

  const activeTemplate = useMemo(
    () => getTemplate(state.present.design.template),
    [state.present.design.template],
  );
  const templateCaps = useMemo(
    () => getTemplateStudioCapabilities(state.present.design.template),
    [state.present.design.template],
  );
  const demoTemplateOptions: DemoTemplateOption[] = useMemo(
    () =>
      TEMPLATE_CONTRACTS.map((t) => ({
        id: t.id,
        label: t.name,
        group: t.categoryLabel,
      })),
    [],
  );

  const displayedProjectName = useMemo(() => {
    if (
      isDemoMode ||
      state.present.projectId === "demo-portfolio" ||
      state.present.projectId === "demo-local-site"
    ) {
      return (
        activeTemplate?.name ||
        state.present.identity.name ||
        projectName ||
        "Interactive Flagship Demo"
      );
    }
    return (workspaceHref ? state.present.identity.name : projectName) || projectName || "My Website";
  }, [
    isDemoMode,
    state.present.projectId,
    activeTemplate,
    state.present.identity.name,
    projectName,
    workspaceHref,
  ]);

  const handleSelectDemoTemplate = useCallback((nextTemplateId: string) => {
    const clean = buildCleanTemplateSwitchState(nextTemplateId);
    const tpl =
      getTemplate(clean.templateId) ??
      getTemplate(DEFAULT_WEBSITE_TEMPLATE_ID);
    if (tpl) {
      dispatch({ type: "hydrate", document: tpl.document });
    }
    setPreviewTarget({ section: "hero" });
    setMobileView("canvas");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("template", tpl?.id ?? clean.templateId);
      window.history.replaceState(null, "", url.toString());
    }
  }, []);

  const handleEditThisWebsite = useCallback(
    (templateId: string) => {
      const tpl =
        getTemplate(templateId) ??
        getTemplate(state.present.design.template) ??
        getTemplate(DEFAULT_WEBSITE_TEMPLATE_ID);
      const chosenId = (tpl?.id ?? DEFAULT_WEBSITE_TEMPLATE_ID) as TemplateId;
      const doc =
        tpl?.id === state.present.design.template
          ? state.present
          : tpl?.document ?? state.present;
      const created = createLocalWebsiteProject({
        name: tpl?.name || doc.identity.name || "My AI Website",
        templateId: chosenId,
        creationMode: "template",
        document: doc,
        autoPublish: true,
      });
      router.push(`/ai-website-builder/studio/${created.id}`);
    },
    [router, state.present],
  );

  const selectPreviewTarget = useCallback((next: PreviewTarget) => {
    let resolved = next;
    if (
      next.section === "projects" &&
      next.itemId === "__index__" &&
      !templateCaps.hasToolsDirectory
    ) {
      const sanitized = sanitizePageForTemplate(
        state.present.design.template,
        "tools",
        next.itemId,
      );
      resolved = sanitized.activePage === "home" ? { section: "hero" } : next;
    } else if (
      next.section === "projects" &&
      !next.itemId &&
      !templateCaps.allowedStaticPages.includes("projects")
    ) {
      resolved = { section: "hero" };
    } else if (
      next.section === "blog posts" &&
      !templateCaps.allowedStaticPages.includes("blog")
    ) {
      resolved = { section: "hero" };
    }

    setPreviewTarget(resolved);
    // Only exit preview mode and open inspector if NOT in preview/demo mode
    if (!effectivePreviewOnly && resolved.section === "projects" && resolved.itemId && resolved.itemId !== "__index__" && resolved.property) {
      setPreviewOnly(false);
      dispatch({ type: "selectPanel", panel: "content" });
      if (typeof window !== "undefined" && window.innerWidth <= 900) {
        setMobileView("editor");
      }
    }
  }, [effectivePreviewOnly, state.present.design.template, templateCaps.allowedStaticPages, templateCaps.hasToolsDirectory]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    let stored: unknown = hydratedDocument.current;
    if (!stored) {
      try {
        stored = JSON.parse(accountLocalStorage.getItem(DEMO_STUDIO_STORAGE_KEY) ?? "null");
      } catch {
        stored = undefined;
      }
    }
    dispatch({ type: "hydrate", document: stored });
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    if (persistence === "local" && !isDemoMode) {
      if (!workspaceHref && state.present.projectId === "demo-portfolio") {
        try {
          accountLocalStorage.setItem(DEMO_STUDIO_STORAGE_KEY, JSON.stringify(state.present));
        } catch {}
      }
      if (workspaceHref || isLocalPreviewAuthBypassEnabled()) {
        saveLocalWebsiteDraft(state.present.projectId, state.present, displayedProjectName);
      }
    }
  }, [persistence, isDemoMode, displayedProjectName, state.hydrated, state.present, workspaceHref]);

  useEffect(() => {
    const existing = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const link = existing ?? document.head.appendChild(document.createElement("link"));
    const previous = link.href;
    link.rel = "icon";
    link.href = state.present.media.headshotUrl || initialsFavicon(state.present.identity.name, state.present.design.accent);
    return () => { link.href = previous; if (!existing) link.remove(); };
  }, [state.present.design.accent, state.present.identity.name, state.present.media.headshotUrl]);

  useEffect(() => {
    if (persistence !== "server" || !state.hydrated || !saved || saveError) return;
    const timer = window.setInterval(async () => {
      if (document.visibilityState !== "visible" || document.activeElement?.matches("input,textarea,[contenteditable=true]")) return;
      const before = latestDraft.current;
      try {
        const result = await requestJson(`/api/projects/${before.projectId}`, { cache: "no-store" });
        if (result.project.revision <= serverRevision.current || latestDraft.current !== before) return;
        acceptExternal(result.project.document, result.project.revision);
        dispatch({ type: "hydrate", document: result.project.document });
      } catch { /* Retry external refresh later; local edits are retained. */ }
    }, 12000);
    return () => window.clearInterval(timer);
  }, [persistence, state.hydrated, saved, saveError, acceptExternal, serverRevision]);

  const executeManual = useCallback((command: SiteCommand) => dispatch({ type: "execute", command, source: "manual" }), []);
  const executeVoice = useCallback((command: SiteCommand, next?: SiteDocument) => dispatch({ type: "execute", command, source: "voice", next }), []);
  const undoVoice = useCallback(() => dispatch({ type: "undo", source: "voice" }), []);
  const navigateFromAssistant = useCallback((target: { section: string; itemId?: string; panel?: "content" | "design" | "scene" | "opportunity" }) => {
    setPreviewOnly(false);
    setPreviewTarget({ section: target.section, ...(target.itemId ? { itemId: target.itemId } : {}) });
    dispatch({ type: "selectPanel", panel: target.panel ?? "content" });
  }, []);

  async function voicePublication(action: "review" | "confirm", values: Record<string, unknown>): Promise<VoiceToolResult> {
    const canLocalPublish = persistence === "local" && (isLocalPreviewAuthBypassEnabled() || Boolean(workspaceHref && authenticated));
    if ((persistence !== "server" || !authenticated) && !canLocalPublish) {
      return { ok: false, error: "Sign in and save the portfolio before publishing." };
    }
    if (action === "review") {
      voiceReviewRef.current = null;
      const document = latestDraft.current;
      if (document.opportunity.status !== "canonical" && document.opportunity.visibility === "private") {
        return { ok: false, error: "This opportunity is private. Choose Shared or Public in its review panel before publishing." };
      }
      const scope = values.scope;
      if (scope !== "website" && scope !== "post" && scope !== "page") {
        return { ok: false, error: "Choose website, post, or page to publish." };
      }
      const choices = publicationChoices(document, publishedDocument);
      let selection: string[];
      if (scope === "website") selection = choices.filter(row => !row.missing.length).map(row => row.key);
      else {
        const key = `${scope}:${String(values.item_id ?? "")}`;
        const row = choices.find(item => item.key === key);
        if (!row) return { ok: false, error: `Choose an existing ${scope} by its ID first.` };
        if (row.missing.length) {
          navigateFromAssistant({ section: scope === "post" ? "blog posts" : "site pages", itemId: String(values.item_id), panel: "content" });
          return { ok: false, error: `Complete ${row.missing.join(", ")} for ${row.label} before publishing.` };
        }
        selection = publishedDocument ? [key] : [...choices.filter(item => item.required).map(item => item.key), key];
      }
      if (selection.length === 0 || normalizePublicationSlug(slug).length < 3) {
        return { ok: false, error: "Select publishable content and a valid public URL before reviewing." };
      }
      const id = crypto.randomUUID();
      voiceReviewRef.current = { id, selection, draft: JSON.stringify(document), slug: normalizePublicationSlug(slug) };
      setSelectedPublication(selection);
      setPublishOpen(true);
      return {
        ok: true,
        reviewId: id,
        message: `Publication review ${id}. The public URL is /p/${normalizePublicationSlug(slug)}. Selected: ${selection.map(key => choices.find(row => row.key === key)?.label ?? key).join(", ")}. ${choices.filter(row => row.missing.length).length} incomplete items remain private. Ask for explicit confirmation of exactly this selection on a separate turn.`,
      };
    }
    const review = voiceReviewRef.current;
    if (!review || values.review_id !== review.id) {
      return { ok: false, error: "The publication review expired. Review the items again before publishing." };
    }
    if (JSON.stringify(latestDraft.current) !== review.draft || normalizePublicationSlug(slug) !== review.slug || JSON.stringify(selectedPublication) !== JSON.stringify(review.selection)) {
      voiceReviewRef.current = null;
      return { ok: false, error: "The draft, URL, or selected items changed. Review the new publication before confirming." };
    }
    voiceReviewRef.current = null;
    return performPublication(review.selection);
  }

  const voice = useAssemblyAIAgent({ document: state.present, contextReady, execute: executeVoice, undo: undoVoice, navigate: navigateFromAssistant, publication: voicePublication, focus: { section: previewTarget.section, panel: state.selectedPanel, itemId: previewTarget.itemId }, welcomeToStudio: welcomeFromVox });

  useEffect(() => {
    if (!voiceEnabled || !contextReady || !welcomeFromVox || autoWelcomeAttempted.current) return;
    autoWelcomeAttempted.current = true;
    if (!navigator.permissions?.query) return;
    void navigator.permissions.query({ name: "microphone" as PermissionName }).then(permission => {
      const audioPolicy = (navigator as Navigator & { getAutoplayPolicy?: (type: "audiocontext") => string }).getAutoplayPolicy?.("audiocontext");
      if (permission.state === "granted" && (navigator.userActivation?.isActive || audioPolicy === "allowed")) void voice.start();
    }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceEnabled, contextReady, welcomeFromVox]);

  useEffect(() => {
    if (!voiceEnabled || !contextReady || !welcomeFromVox || !("speechSynthesis" in window)) return;
    const announcement = new SpeechSynthesisUtterance("Congratulations! Your private portfolio draft is ready.");
    announcement.lang = "en-US";
    window.speechSynthesis.speak(announcement);
    return () => window.speechSynthesis.cancel();
  }, [voiceEnabled, contextReady, welcomeFromVox]);

  useEffect(() => {
    if (!showVoiceWelcome || !["listening", "speaking", "processing"].includes(voice.status)) return;
    const timer = window.setTimeout(() => setShowVoiceWelcome(false), reducedMotion ? 250 : 1900);
    return () => window.clearTimeout(timer);
  }, [showVoiceWelcome, voice.status, reducedMotion]);

  const focusedSkill = useMemo(() => state.present.skills.find((skill) => skill.id === state.present.scene.focusedSkill), [state.present]);
  const portfolioHasUnpublishedChanges = useMemo(() => Boolean(publication && hasPublicationChanges(state.present, publishedDocument)), [publication, publishedDocument, state.present]);

  const publishChoices = publicationChoices(state.present, publishedDocument);
  function openPublication() {
    voiceReviewRef.current = null;
    setPublishError("");
    setSelectedPublication(publicationChoices(latestDraft.current, publishedDocument).filter(row => !row.missing.length).map(row => row.key));
    setPublishOpen(true);
  }

  async function performPublication(selection: string[], itemAction?: { kind: "page" | "post"; id: string; status: "draft" | "published" }): Promise<VoiceToolResult> {
    if (publishBusy.current) return { ok: false, error: "Publication is already in progress." };
    voiceReviewRef.current = null;
    publishBusy.current = true;
    setPublishing(true);
    setPublishError("");
    setItemPublishError("");
    if (itemAction) setPublishingItemId(itemAction.id);
    try {
      const targetSlug = normalizePublicationSlug(slug);
      if (persistence !== "server") {
        let nextDoc = latestDraft.current;
        if (itemAction) {
          nextDoc = {
            ...nextDoc,
            publishing: {
              ...nextDoc.publishing,
              pages: itemAction.kind === "page"
                ? nextDoc.publishing.pages.map(p => p.id === itemAction.id ? { ...p, status: itemAction.status } : p)
                : nextDoc.publishing.pages,
              posts: itemAction.kind === "post"
                ? nextDoc.publishing.posts.map(p => p.id === itemAction.id ? { ...p, status: itemAction.status } : p)
                : nextDoc.publishing.posts,
            },
          };
          dispatch({ type: "hydrate", document: nextDoc });
        }
        const targetId = nextDoc.projectId === "demo-portfolio" ? "demo-local-site" : nextDoc.projectId;
        const record = saveLocalWebsiteDraft(targetId, { ...nextDoc, projectId: targetId }, displayedProjectName);
        const localResult = authenticated
          ? await publishSavedWebsite("builder_site", record, targetSlug, { selection, itemAction })
              .then((result) => {
                const publication = { slug: result.slug, revision: result.document.revision, published_at: result.published_at, document: result.document };
                rememberWebsitePublication(targetId, publication);
                return { publication, document: result.document };
              })
          : publishLocalWebsiteProject(targetId, targetSlug, selection, itemAction);
        setPublishedDocument(localResult.document);
        setPublication({ ...localResult.publication, document: localResult.document });
        setPublishOpen(false);
        return { ok: true, message: authenticated
          ? `Published at /p/${localResult.publication.slug}.`
          : `Saved a browser preview at /p/${localResult.publication.slug}.` };
      }
      const confirmedRevision = await flush();
      const result = await requestJson(`/api/projects/${latestDraft.current.projectId}/publish`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug: targetSlug, expectedRevision: confirmedRevision, selection, itemAction }),
      });
      setPublishedDocument(result.document);
      setPublication({ ...result.publication, document: result.document });
      setPublishOpen(false);
      if (result.warning) setItemPublishError(result.warning);
      return { ok: true, message: `Published the confirmed selection at /p/${targetSlug}.${result.warning ? ` Warning: ${result.warning}` : ""}` };
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Publishing failed. Please retry.";
      if (itemAction) setItemPublishError(message); else setPublishError(message);
      return { ok: false, error: message };
    } finally {
      publishBusy.current = false;
      setPublishing(false);
      setPublishingItemId("");
    }
  }

  function publishItem(kind: "page" | "post", itemId: string, status: "draft" | "published") {
    const canLocalPublish = persistence === "local" && (isLocalPreviewAuthBypassEnabled() || Boolean(workspaceHref && authenticated));
    if (persistence !== "server" && !canLocalPublish) return setItemPublishError("Sign in and save this portfolio first.");
    if (!publishedDocument) {
      openPublication();
      setItemPublishError("Publish the portfolio once using the main dialog, then publish individual articles independently.");
      return;
    }
    void performPublication([`${kind}:${itemId}`], { kind, id: itemId, status });
  }

  async function unpublish() {
    setPublishing(true);
    setPublishError("");
    try {
      if (persistence !== "server") {
        if (authenticated) await unpublishSavedWebsite("builder_site", state.present.projectId);
        unpublishLocalWebsiteProject(state.present.projectId);
        setPublication(undefined);
        setPublishedDocument(undefined);
        setPublishOpen(false);
        return;
      }
      await requestJson(`/api/projects/${state.present.projectId}/publish`, { method: "DELETE" });
      setPublication(undefined);
      setPublishedDocument(undefined);
      setPublishOpen(false);
    } catch (cause) {
      setPublishError(cause instanceof Error ? cause.message : "Could not unpublish. Please retry.");
    } finally {
      setPublishing(false);
    }
  }

  const editorPanelRef = useRef<HTMLElement>(null);
  useEffect(() => {
    editorPanelRef.current?.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }, [state.selectedPanel, previewTarget.section, previewTarget.itemId, reducedMotion]);

  const localPublishing = isLocalPreviewAuthBypassEnabled() || Boolean(workspaceHref && authenticated);
  const canPublishInStudio = persistence === "server" || localPublishing;
  const hasWorkspace = authenticated || localPublishing;
  const pages = useMemo(() => {
    const allowed = new Set(templateCaps.allowedStaticPages);
    const list: { id: string; label: string; target: PreviewTarget }[] = [
      { id: "home", label: "Home", target: { section: "hero" } },
    ];
    if (allowed.has("about")) {
      list.push({ id: "about", label: "About", target: { section: "about" } });
    }
    if (allowed.has("tools")) {
      list.push({
        id: "tools",
        label: templateCaps.collectionPageLabel ?? "Tools",
        target: { section: "projects", itemId: "__index__" },
      });
      for (const { id, title } of state.present.content.projects) {
        list.push({ id: `tool:${id}`, label: title, target: { section: "projects", itemId: id } });
      }
    } else if (allowed.has("projects")) {
      list.push({
        id: "projects",
        label: templateCaps.collectionPageLabel ?? "Projects",
        target: { section: "projects" },
      });
    }
    if (allowed.has("blog")) {
      list.push({ id: "blog", label: "Blog", target: { section: "blog posts", itemId: "__index__" } });
      for (const { id, title } of state.present.publishing.posts) {
        list.push({ id: `post:${id}`, label: title, target: { section: "blog posts", itemId: id } });
      }
    }
    for (const { id, title } of state.present.publishing.pages) {
      list.push({ id: `page:${id}`, label: title, target: { section: "site pages", itemId: id } });
    }
    return list;
  }, [templateCaps, state.present.content.projects, state.present.publishing.posts, state.present.publishing.pages]);
  const activePage = pages.find(({ target }) =>
    target.section === previewTarget.section && target.itemId === previewTarget.itemId,
  )?.id ?? "home";
  const writeBlogHref = `/studio/writer?${new URLSearchParams({
    targetSiteId: state.present.projectId,
    targetSiteName: state.present.identity.name,
    targetSiteSlug: publication?.slug || slug,
  })}`;

  return (
    <main className={`website-builder-scope studio studio-workspace ${styles.studioRoot} ${isEmbeddedPreview ? styles.embeddedPreview : ""} ${effectivePreviewOnly ? "preview-only" : ""} ${templateIsLight ? "light-theme" : ""}`} data-template={state.present.design.template} data-accent={state.present.design.accent} data-mobile-view={mobileView}>
      {!isDemoMode && voiceEnabled && contextReady && showVoiceWelcome && <div className="vox-studio-welcome" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="vox-welcome-title"><div className="vox-celebration" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span><span>✧</span><span>✦</span></div><p className="eyebrow">{welcomeFromVox ? "YOUR PRIVATE DRAFT IS READY" : "WELCOME BACK TO YOUR STUDIO"}</p><h2 id="vox-welcome-title">{welcomeFromVox ? "Congratulations! Your private draft is ready." : "Continue your website with Do It AI Agent"}</h2><p>{welcomeFromVox ? "Your website is saved privately. Explore the editor on the left, your live canvas in the center and Do It AI Agent on the right." : "Do It AI Agent can help with the section you are viewing. Start the microphone to give it permission, or continue editing on your own."}</p>{voice.error && <p role="alert">{voice.error}</p>}<div className="vox-welcome-actions"><button className="primary-action" type="button" disabled={voice.status === "connecting"} onClick={() => { if (welcomeFromVox && "speechSynthesis" in window) window.speechSynthesis.cancel(); setDirectorOpen(true); if (!voice.active || voice.status === "error") void voice.start(); else setShowVoiceWelcome(false); }}>{voice.status === "connecting" ? "Connecting AI Agent…" : "Continue with Do It AI Agent 🎙"}</button><button className="secondary-action" type="button" onClick={() => setShowVoiceWelcome(false)}>Explore Studio</button></div><small>Microphone access starts only when you press Continue with Do It AI Agent. Publishing publicly is a separate step.</small></section></div>}
      {isDemoMode ? (
        isEmbeddedPreview ? null : (
          <TemplateDemoPreviewBar
            templates={demoTemplateOptions}
            activeTemplateId={state.present.design.template}
            onSelectTemplate={handleSelectDemoTemplate}
            device={device}
            onDeviceChange={(nextDevice) => {
              setDevice(nextDevice);
              setMobileView("canvas");
            }}
            themeMode={resolvedTheme === "dark" ? "dark" : "light"}
            onToggleTheme={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            onEditThisWebsite={handleEditThisWebsite}
            backHref="/ai-website-builder"
          />
        )
      ) : (
        <WebsiteStudioTopBar
          projectName={displayedProjectName}
          saveStatus={saveError ? "error" : saved ? "saved" : "saving"}
          revisionNumber={state.present.revision}
          backHref={workspaceHref ?? (hasWorkspace ? "/do-it-ai" : "/do-it-ai?signin=1")}
          backLabel={hasWorkspace ? "My Websites" : "Sign in"}
          accountEmail={authenticated ? userEmail : undefined}
          onOpenHistory={persistence === "server" ? () => setHistoryOpen(true) : undefined}
          device={device}
          onDeviceChange={(nextDevice) => { setDevice(nextDevice); setMobileView("canvas"); }}
          pages={pages}
          activePageId={activePage}
          onPageChange={(id) => {
            const page = pages.find((option) => option.id === id);
            if (!page) return;
            setMobileView("canvas");
            selectPreviewTarget(page.target);
          }}
          canUndo={state.past.length > 0}
          canRedo={state.future.length > 0}
          onUndo={() => dispatch({ type: "undo", source: "manual" })}
          onRedo={() => dispatch({ type: "redo" })}
          isPreviewMode={previewOnly}
          onTogglePreview={() => {
            setDirectorOpen(false);
            setPreviewOnly(!previewOnly);
          }}
          isDirectorOpen={isDirectorOpen}
          onToggleDirector={() => {
            setPreviewOnly(false);
            setDirectorOpen(!isDirectorOpen);
          }}
          writeBlogHref={writeBlogHref}
          onToggleTheme={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          isPublishing={publishing}
          publishLabel={canPublishInStudio ? "Publish" : "Save & publish"}
          publishStatus={publication ? (portfolioHasUnpublishedChanges ? "Unpublished changes" : `Live at /p/${publication.slug}`) : undefined}
          onPublish={() => canPublishInStudio ? openPublication() : router.push(guestClaimPath(authenticated))}
        />
      )}

      {!effectivePreviewOnly && (
        <nav className={styles.mobileNav} aria-label="Mobile Studio workspace">
          <button type="button" aria-pressed={mobileView === "canvas"} onClick={() => setMobileView("canvas")}>Canvas</button>
          <button type="button" aria-pressed={mobileView === "editor"} onClick={() => setMobileView("editor")}>Edit</button>
        </nav>
      )}
      <div className={styles.studioBody}>
        <div className={styles.workspaceGrid} style={{ "--editor-width": `${editorWidth}px` } as CSSProperties}>
          {!isDemoMode && (
            <aside className="editor-panel" ref={editorPanelRef} style={{ padding: 0, gap: 0, overflow: "hidden" }}>
              {state.lastCommandError && <p className="form-message m-2" role="alert">{state.lastCommandError}</p>}
              {isMultiToolFlagship && (
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-white/[0.08] dark:bg-[#14171D]">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Multi-Tool Engine
                  </span>
                  <button
                    type="button"
                    onClick={() => setCustomToolModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 transition hover:bg-indigo-500/20 dark:text-indigo-300"
                  >
                    <Code2 size={12} />
                    <span>Submit Custom Tool</span>
                  </button>
                </div>
              )}
              <div className="min-h-0 flex-1 flex overflow-hidden">
                {isMultiToolFlagship ? (
                  <ModularSiteInspector
                    blueprint={blueprint}
                    onChange={handleBlueprintChange}
                  />
                ) : (
                  <ManualControls
                    ensureSaved={flush}
                    document={state.present}
                    publishedDocument={publishedDocument}
                    execute={executeManual}
                    panel={state.selectedPanel}
                    onSelectPanel={(panel) => dispatch({ type: "selectPanel", panel })}
                    canUploadMedia={persistence === "server" && authenticated}
                    previewTarget={previewTarget}
                    onPreviewTarget={selectPreviewTarget}
                    onPublishItem={publishItem}
                    publishingItemId={publishingItemId || (publishing ? "__snapshot__" : "")}
                    itemPublishError={itemPublishError}
                    canDirectPublish={canPublishInStudio && slug.length >= 3}
                    blogNotesSeed={blogNotesSeed}
                    publicSiteSlug={publication?.slug || slug}
                  />
                )}
              </div>
              {persistence !== "server" && !workspaceHref && (
                <div className="border-t border-slate-200 bg-white px-3 py-2 dark:border-white/[0.08] dark:bg-[#14171D]">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    onClick={() => {
                      if (window.confirm("Reset demo changes?")) {
                        dispatch({ type: "reset" });
                      }
                    }}
                  >
                    <RotateCcw size={12} /> Reset demo
                  </button>
                </div>
              )}
            </aside>
          )}

          {!effectivePreviewOnly && (
            <button
              type="button"
              className={`panel-resizer editor-resizer ${styles.editorResizer}`}
              aria-label="Resize content editor"
              onPointerDown={(event) => beginResize(event, editorWidth, setEditorWidth, 336, Math.max(336, Math.min(540, Math.round(window.innerWidth * 0.3))), 1)}
            />
          )}
          <section className="preview-shell" data-device={device} aria-label="Live portfolio preview">
            <StudioResponsiveViewportFrame device={device} themeMode={(isMultiToolFlagship ? blueprint.theme.surfaceMode === "light" : templateIsLight) ? "light" : "dark"}>
              {isMultiToolFlagship ? (
                selectedBlogPost ? (
                  <BlogPostArticleRenderer
                    post={selectedBlogPost}
                    accentHex={blueprint.theme.accentHex}
                    surfaceMode={blueprint.theme.surfaceMode === "light" ? "light" : "dark"}
                    onBackToBlog={() => setSelectedBlogPost(null)}
                  />
                ) : (
                  <MultiToolSiteRenderer
                    blueprint={blueprint}
                    blogPosts={builderBlogPosts}
                    editMode={!effectivePreviewOnly}
                    onOpenBlogPost={(post) => setSelectedBlogPost(post)}
                  />
                )
              ) : (
                <StudioPreview document={state.present} target={previewTarget} focusedSkill={focusedSkill} execute={executeManual} reducedMotion={reducedMotion} onNavigate={selectPreviewTarget} isPreviewMode={effectivePreviewOnly} isDemoMode={isDemoMode} />
              )}
            </StudioResponsiveViewportFrame>
          </section>
        </div>

        {!isDemoMode && (
          <WebsiteStudioDirectorDrawer
            open={isDirectorOpen}
            onClose={() => setDirectorOpen(false)}
            heldItems={heldItems}
            onDismissHeldItems={() => {
              setHeldItems([]);
              try {
                const pid = state.present.projectId;
                accountSessionStorage.removeItem(`wb_held_items:${pid}`);
                accountLocalStorage.removeItem(`wb_held_items:${pid}`);
              } catch {}
            }}
          >
            {isMultiToolFlagship ? (
              <div className="p-3">
                <AiDirectorPanel
                  blueprint={blueprint}
                  onApplyBlueprint={handleBlueprintChange}
                />
              </div>
            ) : (
              contextReady && <VoicePanel
                {...voice}
                embedded
                contextHint={state.selectedPanel === "content" && previewTarget.section === "blog posts" ? "Tell Do It AI Agent your article idea or open it directly in the AI Content Writer Studio for deep SEO generation." : state.selectedPanel === "opportunity" ? "Do It AI Agent can explain this opportunity variant and open its source review." : state.selectedPanel === "design" ? "Describe the visual mood or template category you want. Do It AI Agent can switch templates and accents." : state.selectedPanel === "content" && previewTarget.section === "site pages" ? "Do It AI Agent can help structure your page and navigate to the details you want to edit." : undefined}
                suggestedRequest={state.selectedPanel === "opportunity" ? "Show the opportunity source review" : state.selectedPanel === "design" ? "Show the design panel" : state.selectedPanel === "content" && previewTarget.section === "blog posts" ? "Open in AI Content Writer" : undefined}
                onUseConversationNotes={state.selectedPanel === "content" && previewTarget.section === "blog posts" ? () => { const notes = voice.transcript.filter(item => item.speaker === "user" && item.final).slice(-8).map(item => item.text).join("\n").slice(0, 3000); if (notes) setBlogNotesSeed({ id: Date.now(), text: notes }); } : undefined}
              />
            )}
          </WebsiteStudioDirectorDrawer>
        )}
      </div>
      {visibleError && visibleError !== dismissedError && <div className="studio-error-toast" role="alert"><strong>Action needs attention</strong><button type="button" aria-label="Dismiss notification" onClick={() => setDismissedError(visibleError)}>Dismiss</button><p>{visibleError}</p>{saveError && <button type="button" onClick={() => void flush().catch(() => undefined)}>Retry saving</button>}</div>}
      {publishOpen && <div className="publish-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { voiceReviewRef.current = null; setPublishOpen(false); } }}>
        <section className="publish-dialog" role="dialog" aria-modal="true" aria-labelledby="publish-title">
          <header><div><span className="eyebrow">IMMUTABLE PUBLICATION</span><h2 id="publish-title">Choose what goes live</h2></div><button type="button" aria-label="Close publishing dialog" onClick={() => { voiceReviewRef.current = null; setPublishOpen(false); }}><X size={18} /></button></header>
          <p>Selected items update the live website. Unselected items keep their current live version; new unselected drafts stay private.</p>
          {state.present.opportunity.status !== "canonical" && <div className="publication-guidance"><strong>You are editing an independent opportunity page.</strong><p>Hero and About edits here belong to this opportunity, not your main portfolio.</p>{state.present.opportunity.canonicalProjectId && <Link href={`/do-it-ai/website-studio/${state.present.opportunity.canonicalProjectId}`}>Open main portfolio</Link>}{state.present.opportunity.visibility === "private" && <><p>This opportunity is private. Choose its visibility before publishing.</p><button type="button" onClick={() => { setPublishOpen(false); dispatch({ type: "selectPanel", panel: "opportunity" }); }}>Review visibility and approval</button></>}</div>}
          <div className="publication-selection"><button type="button" disabled={publishing} onClick={() => setSelectedPublication(publishChoices.filter(row => !row.missing.length).map(row => row.key))}>Select all ready items</button><button type="button" disabled={publishing} onClick={() => setSelectedPublication(publishChoices.filter(row => row.required).map(row => row.key))}>Clear optional items</button>{publishChoices.map(row => <label key={row.key}><input type="checkbox" disabled={publishing || row.required || Boolean(row.missing.length)} checked={selectedPublication.includes(row.key)} onChange={event => setSelectedPublication(current => event.target.checked ? [...current, row.key] : current.filter(key => key !== row.key))} /><span>{row.label}{row.missing.length > 0 && <small>Complete: {row.missing.join(", ")} <button type="button" onClick={event => { event.preventDefault(); setPublishOpen(false); setPreviewOnly(false); dispatch({ type: "selectPanel", panel: "content" }); const [kind, itemId] = row.key.split(":"); setPreviewTarget({ section: kind === "post" ? "blog posts" : "site pages", itemId }); }}>Review fields</button></small>}</span></label>)}</div>
          <label>Public URL slug<div className="slug-field"><span>/p/</span><input value={slug} maxLength={64} onChange={(event) => setSlug(normalizePublicationSlug(event.target.value))} /></div></label>
          {publication && <div className="live-publication"><strong>Currently live</strong><a href={`/p/${publication.slug}`} target="_blank" rel="noreferrer">/p/{publication.slug}</a><span>Revision {publication.revision}</span><button type="button" aria-label="Copy public URL" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/p/${publication.slug}`)}><Copy size={15} /> Copy URL</button></div>}
          {publishError && <p className="form-message">{publishError}</p>}
          <footer><button type="button" className="secondary-action" onClick={() => { voiceReviewRef.current = null; setPublishOpen(false); }}>Cancel</button>{publication && <button type="button" className="danger-action" disabled={publishing} onClick={unpublish}>Unpublish</button>}<button type="button" className="primary-action" disabled={publishing || slug.length < 3 || !selectedPublication.length || (state.present.opportunity.status !== "canonical" && state.present.opportunity.visibility === "private")} onClick={() => void performPublication(selectedPublication)}>{publishing ? "Saving & publishing…" : "Publish selected items"}</button></footer>
          {!saved && !saveError && <small>Your latest edits will save first, then your selected items will publish.</small>}
          {saveError && <small>The last save failed. “Publish selected items” will retry it before publishing.</small>}
        </section>
      </div>}
      {historyOpen && <RevisionHistory projectId={state.present.projectId} currentRevision={serverRevision.current} onClose={() => setHistoryOpen(false)} onRestored={() => window.location.reload()} />}
      {isMultiToolFlagship && (
        <CustomToolSubmissionModal
          open={customToolModalOpen}
          siteId={state.present.projectId}
          onClose={() => setCustomToolModalOpen(false)}
        />
      )}
    </main>
  );
}

function StudioPreview({ document, target, focusedSkill, execute, reducedMotion, onNavigate, isPreviewMode = false, isDemoMode = false }: { document: SiteDocument; target: PreviewTarget; focusedSkill?: SiteDocument["skills"][number]; execute: (command: SiteCommand) => void; reducedMotion: boolean; onNavigate: (target: PreviewTarget) => void; isPreviewMode?: boolean; isDemoMode?: boolean }) {
  const previewRef = useRef<HTMLDivElement>(null);
  const templateCaps = useMemo(
    () => getTemplateStudioCapabilities(document.design.template),
    [document.design.template],
  );
  const templateLabel = useMemo(
    () => getTemplate(document.design.template)?.name || document.identity.name || "Website",
    [document.design.template, document.identity.name],
  );
  const currentModeKey =
    target.section === "site pages" || target.section === "blog posts"
      ? `${document.design.template}:standalone:${target.section}:${target.itemId ?? ""}`
      : target.section === "projects" && target.itemId
        ? `${document.design.template}:tool:${target.itemId}`
        : `${document.design.template}:home`;
  const previousPreviewMode = useRef(currentModeKey);
  const isFlagship = document.design.template === "doitwithai-flagship";
  const flagshipTargets: Record<FlagshipPage, PreviewTarget> = {
    home: { section: "hero" },
    tools: { section: "projects", itemId: "__index__" },
    blog: { section: "blog posts", itemId: "__index__" },
    about: { section: "about" },
    contact: { section: "contact" },
  };
  const activeFlagshipPage = (Object.keys(flagshipTargets) as FlagshipPage[]).find((page) => {
    const destination = flagshipTargets[page];
    return destination.section === target.section && destination.itemId === target.itemId;
  });

  function renderCanvas(children: ReactNode, viewClass = "") {
    const templateClasses = `bg-${document.design.background} template-${document.design.template} ${isCollectionTemplate(document.design.template) ? "collection-theme" : ""} ${isLightTemplate(document.design.template) ? "light-theme" : ""}`;
    return (
      <div
        ref={previewRef}
        className={`website-builder-scope portfolio-preview ${styles.studioPreviewCanvas} ${templateClasses} ${viewClass} ${isFlagship ? styles.flagshipCanvas : ""}`}
        data-accent={document.design.accent}
      >
        {isFlagship && (
          <FlagshipSiteHeader
            document={document}
            activePage={activeFlagshipPage}
            onNavigate={(page) => onNavigate(flagshipTargets[page])}
          />
        )}
        {children}
      </div>
    );
  }

  useLayoutEffect(() => {
    const container = previewRef.current;
    if (!container) return;
    const changedRoute = previousPreviewMode.current !== currentModeKey;
    previousPreviewMode.current = currentModeKey;
    if (currentModeKey.includes(":tool:")) {
      if (changedRoute) {
        container.scrollTo({ top: 0, behavior: "auto" });
        container.ownerDocument.defaultView?.scrollTo({ top: 0, behavior: "auto" });
      }
      return;
    }
    const view = container.ownerDocument.defaultView;
    if (!view) return;
    const frame = view.requestAnimationFrame(() =>
      scrollPreviewContainer(
        container,
        target,
        reducedMotion || changedRoute ? "auto" : "smooth",
        isFlagship ? container.querySelector<HTMLElement>("[data-flagship-header]")?.offsetHeight : undefined,
      ),
    );
    return () => view.cancelAnimationFrame(frame);
  }, [currentModeKey, isFlagship, reducedMotion, target]);

  if (target.section === "blog posts" && target.itemId === "__index__") {
    return renderCanvas(<StudioBlogIndex document={document} onNavigate={onNavigate} />, "studio-blog-index");
  }
  if (target.section === "projects" && target.itemId === "__index__") {
    if (!templateCaps.hasToolsDirectory) {
      return renderCanvas(
        <LockedTemplatePreviewFallback
          templateName={templateLabel}
          sectionLabel={templateCaps.collectionPageLabel ?? "Overview"}
          isStudioEditMode={!isPreviewMode && !isDemoMode}
          onReturnHome={() => onNavigate({ section: "hero" })}
        />,
      );
    }
    const studioEditable = !isPreviewMode && !isDemoMode;
    return renderCanvas(
      <div className="w-full bg-white dark:bg-[#14171D]">
        <FlagshipMultiToolHeroShowcase
          brandName={document.identity.name}
          title="Tools"
          subtitle="Find a tool by name, task, or category."
          tools={toFlagshipToolCardItems(document)}
          onOpenTool={(tool) => onNavigate({ section: "projects", itemId: tool.id })}
          onQuickLaunchTool={(tool) => onNavigate({ section: "projects", itemId: tool.id })}
          isStudioEditMode={studioEditable}
          onCustomizeTool={
            studioEditable
              ? (tool) => onNavigate({ section: "projects", itemId: tool.id, property: "title" })
              : undefined
          }
        />
      </div>,
    );
  }
  if (target.section === "projects" && target.itemId && target.itemId !== "__index__") {
    const selectedTool =
      document.content.projects.find((p) => p.id === target.itemId) ??
      document.content.projects[0];
    const toolRunnerStateKey = selectedTool
      ? JSON.stringify({
          id: selectedTool.id,
          title: selectedTool.title,
          summary: selectedTool.summary,
          role: selectedTool.role,
          period: selectedTool.period,
          technologies: selectedTool.technologies,
          heroHighlights: selectedTool.heroHighlights,
          customCtaLabel: selectedTool.customCtaLabel,
          inputLabel: selectedTool.inputLabel,
          defaultInput: selectedTool.defaultInput,
          secondaryInputLabel: selectedTool.secondaryInputLabel,
          defaultSecondaryInput: selectedTool.defaultSecondaryInput,
          toolAccentHex: selectedTool.toolAccentHex,
          toolSecondaryAccentHex: selectedTool.toolSecondaryAccentHex,
          toolBackgroundHex: selectedTool.toolBackgroundHex,
          toolSurfaceHex: selectedTool.toolSurfaceHex,
          toolGradientPreset: selectedTool.toolGradientPreset,
          toolThemeMode: selectedTool.toolThemeMode,
          hideEducationSection: selectedTool.hideEducationSection,
          hideFaqSection: selectedTool.hideFaqSection,
          customFaqs: selectedTool.customFaqs,
          challenge: selectedTool.challenge,
          approach: selectedTool.approach,
          outcome: selectedTool.outcome,
          installedToolVersion: selectedTool.installedToolVersion,
          accent: document.design.accent,
          background: document.design.background,
        })
      : "empty";

    return renderCanvas(
      selectedTool ? (
        <V2ToolLandingSection
          key={toolRunnerStateKey}
          tool={selectedTool}
          siteName={document.identity.name}
          siteSlug={document.projectId}
          siteAccent={document.design.accent}
          siteBackground={document.design.background}
          backLabel={
            document.content.projects.length > 1
              ? `All ${document.content.projects.length} Tools`
              : "Homepage"
          }
          onBack={() =>
            onNavigate(
              document.content.projects.length > 1
                ? { section: "projects", itemId: "__index__" }
                : { section: "hero" },
            )
          }
          wrapRunner={(runner) => (
            <ToolPageCanvasEditor
              tool={selectedTool}
              selectedField={target.property}
              onSelectProperty={(property) =>
                onNavigate({
                  section: "projects",
                  itemId: selectedTool.id,
                  property,
                })
              }
              isPreviewMode={isPreviewMode}
            >
              {runner}
            </ToolPageCanvasEditor>
          )}
        />
      ) : (
        <LockedTemplatePreviewFallback
          templateName={templateLabel}
          sectionLabel={templateCaps.collectionPageLabel ?? "Tools"}
          isStudioEditMode={!isPreviewMode && !isDemoMode}
          onReturnHome={() => onNavigate({ section: "hero" })}
          onAddFirstItem={!isPreviewMode && !isDemoMode ? () => onNavigate({ section: "hero" }) : undefined}
        />
      ),
      "focused-tool-preview",
    );
  }

  const item = target.section === "site pages" ? document.publishing.pages.find((entry) => entry.id === target.itemId) : target.section === "blog posts" ? document.publishing.posts.find((entry) => entry.id === target.itemId) : undefined;
  if (target.section === "site pages" || target.section === "blog posts") {
    const cover = item ? document.media.assets.find((asset) => asset.id === item.coverMediaId) : undefined;
    return renderCanvas(
      item ? (
        <article>
          <p className="section-eyebrow">{target.section === "blog posts" ? "BLOG ARTICLE PREVIEW" : "SITE PAGE PREVIEW"}</p>
          <h1>{item.title}</h1>
          {"excerpt" in item && item.excerpt && <p className="draft-excerpt">{item.excerpt}</p>}
          {cover && <figure className="published-content-cover draft-cover"><Image src={cover.url} alt={cover.alt} fill sizes="(max-width: 900px) 94vw, 900px" unoptimized /></figure>}
          <StructuredContent document={document} blocks={item.blocks} richContent={item.richContent} />
        </article>
      ) : (
        <LockedTemplatePreviewFallback
          templateName={templateLabel}
          sectionLabel={target.section === "blog posts" ? "Blog Post" : "Site Page"}
          isStudioEditMode={!isPreviewMode && !isDemoMode}
          onReturnHome={() => onNavigate({ section: "hero" })}
          onAddFirstItem={!isPreviewMode && !isDemoMode ? () => onNavigate({ section: "hero" }) : undefined}
        />
      ),
      "content-draft-preview",
    );
  }

  const navigateSection = (section: PortfolioSection) => {
    onNavigate({ section });
    navigateOrScrollToTemplateSection({
      sectionId: section,
      containerElement: previewRef.current,
      onFallbackPageNavigate: (normalized) => {
        if (normalized === "home") onNavigate({ section: "hero" });
        else if (normalized === "blog" && templateCaps.allowedStaticPages.includes("blog")) {
          onNavigate({ section: "blog posts", itemId: "__index__" });
        } else if (normalized === "tools" && templateCaps.hasToolsDirectory) {
          onNavigate({ section: "projects", itemId: "__index__" });
        } else {
          onNavigate({ section: normalized as PortfolioSection });
        }
      },
    });
  };
  const sceneHint = document.scene.family === "kinetic-gallery" ? "Move to shift perspective · Select a skill" : document.scene.family === "velocity-roadster" ? "Move to steer the light · Watch the road flow" : document.scene.family === "professional-2d" || document.scene.family === "doitwithai-editorial-grid" ? "" : "Drag to orbit · Scroll to zoom · Select a skill";

  return renderCanvas(
    <>
      {!isFlagship && <PortfolioNavigation
        document={document}
        onNavigateSection={navigateSection}
        onNavigatePage={(itemId) => onNavigate({ section: "site pages", itemId })}
        onNavigateBlog={templateCaps.allowedStaticPages.includes("blog") ? () => onNavigate({ section: "blog posts", itemId: "__index__" }) : undefined}
        onNavigateTools={templateCaps.hasToolsDirectory ? () => onNavigate({ section: "projects", itemId: "__index__" }) : undefined}
      />}
      {isEditorialFlagshipTemplate(document.design.template) ? (
        <EditorialFlagshipHero
          document={document}
          navigate={(section) => section === "blog" ? onNavigate({ section: "blog posts", itemId: "__index__" }) : onNavigate({ section })}
          onOpenPost={(itemId) => onNavigate({ section: "blog posts", itemId })}
          onOpenTool={(itemId) => onNavigate({ section: "projects", itemId })}
          onOpenToolsIndex={() => onNavigate({ section: "projects", itemId: "__index__" })}
          onSelectToolProperty={(itemId, property) => onNavigate({ section: "projects", itemId, property })}
          isPreviewMode={isPreviewMode}
          isDemoMode={isDemoMode}
        />
      ) : isCollectionTemplate(document.design.template) ? (
        <CollectionHero document={document} navigate={navigateSection} />
      ) : (
        <div className={`portfolio-hero align-${document.design.heroAlignment}`}>
          <div className="ambient-grid" />
          <div className="portfolio-copy">
            <p className="availability"><i />{document.identity.availability}</p>
            <p className="kicker">DESIGNING USEFUL DIGITAL SYSTEMS</p>
            <h2>{document.identity.name}</h2>
            <h3>{document.identity.role}</h3>
            <p className="intro">{document.identity.intro}</p>
            <div className="hero-actions">
              <button type="button" onClick={() => navigateSection("projects")}>View selected work</button>
              <button type="button" className="ghost" onClick={() => navigateSection("contact")}>Start a conversation</button>
            </div>
            {focusedSkill && <div className="focus-card"><span>SCENE FOCUS</span><strong>{focusedSkill.label}</strong><p>Capability level {focusedSkill.level}/5</p></div>}
          </div>
          {document.design.template === "professional-2d" && <ProfessionalHeroAside document={document} />}
          {!isFlatTemplate(document.design.template) && (
            <div className="scene-stage">
              <SceneRenderer document={document} execute={execute} reducedMotion={reducedMotion} />
              {sceneHint && <div className="scene-caption"><Volume2 size={14} /><span>{sceneHint}</span></div>}
            </div>
          )}
        </div>
      )}
      <PortfolioSections
        document={document}
        onOpenPost={(itemId) => onNavigate({ section: "blog posts", itemId })}
        onOpenPage={(itemId) => onNavigate({ section: "site pages", itemId })}
        onOpenTool={(itemId) => onNavigate({ section: "projects", itemId })}
      />
    </>
  );
}

function StudioBlogIndex({ document, onNavigate }: { document: SiteDocument; onNavigate: (target: PreviewTarget) => void }) {
  return <section className="blog-index"><header><p className="section-eyebrow">BLOG LISTING PREVIEW</p><h1>Ideas, process and field notes</h1><p>Draft and published articles by {document.identity.name}</p></header>{document.publishing.posts.length ? <div>{document.publishing.posts.map((post) => { const cover = document.media.assets.find((asset) => asset.id === post.coverMediaId); return <article key={post.id}>{cover && <div className="blog-card-cover"><Image src={cover.url} alt={cover.alt} fill sizes="430px" unoptimized /></div>}<div><span>{post.status}</span><h2>{post.title}</h2><p>{post.excerpt || "Add an excerpt to introduce this article."}</p><button type="button" onClick={() => onNavigate({ section: "blog posts", itemId: post.id })}>Open article preview</button></div></article>; })}</div> : <div className="portfolio-empty-state">Create an article to populate this Blog listing.</div>}</section>;
}

function beginResize(event: React.PointerEvent, initial: number, update: (value: number) => void, min: number, max: number, direction: 1 | -1) {
  event.preventDefault();
  const origin = event.clientX;
  const move = (pointer: PointerEvent) => update(Math.min(max, Math.max(min, initial + (pointer.clientX - origin) * direction)));
  const stop = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); };
  window.addEventListener("pointermove", move); window.addEventListener("pointerup", stop);
}

function Tab({ active, label, icon, onClick }: { active: boolean; label: string; icon: React.ReactNode; onClick: () => void }) {
  return <button type="button" className={active ? "active" : ""} onClick={onClick}>{icon}{label}</button>;
}

function initialsFavicon(name: string, accent: string) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "VF";
  const colors: Record<string, string> = { cyan: "#4deeea", violet: "#a78bfa", coral: "#fb7185", lime: "#a3e635", rose: "#d94c89", blue: "#75aaff", olive: "#78834b", indigo: "#6366f1" };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${colors[accent] ?? colors.cyan}"/><text x="32" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" font-weight="800" fill="#061013">${initials}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
