"use client";

import { accountLocalStorage, accountSessionStorage } from "@/lib/auth/session-isolation";
import { authorizedWebsiteFetch } from "@/features/website-builder/lib/supabase/browser";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ToolUrlInput from "@/features/tool-ui/ToolUrlInput";
import { useWorkspace } from "@/features/tools-workspace/WorkspaceProvider";
import { getTemplatesByCategory, type WebsiteTemplateCategory } from "@/features/website-builder/ecosystem-bridge";
import { EditorialFlagshipHero, isEditorialFlagshipTemplate } from "@/features/website-builder/portfolio/editorial-flagship-hero";
import { PortfolioSections } from "@/features/website-builder/portfolio/portfolio-sections";
import { isCollectionTemplate, isLightTemplate } from "@/features/website-builder/domain/template-contracts";
import { CollectionHero, CollectionSections } from "@/features/website-builder/portfolio/collection-templates";
import { PORTFOLIO_TEMPLATES, buildGuidedDocument, getTemplate } from "@/features/website-builder/domain/templates";
import { createLocalWebsiteProject, isLocalPreviewAuthBypassEnabled } from "@/features/website-builder/lib/local-websites-store";
import type { TemplateId } from "@/features/website-builder/domain/template-contracts";
import type { CvCandidate } from "@/features/website-builder/domain/cv-ingestion";
import type { GuidedInterview } from "@/features/website-builder/domain/guided-interview";
import { GuidedInterviewPanel } from "./guided-interview";
import { completeGuidedDirection, GUIDED_INTERVIEW_STEPS } from "@/features/website-builder/domain/guided-interview";
import { VoxGuidedInterview } from "./vox-guided-interview";
import { PromptFirstOnboardingFlow } from "./PromptFirstOnboardingFlow";
import { isWebsiteVoiceAgentEnabled } from "@/features/website-builder/voice/voice-feature-flag";
import type {
  PromptHydrationResult,
  WebsiteTypeCategory,
} from "@/features/website-builder/domain/prompt-hydration-contract";
import {
  accentOptions,
  socialPlatformOptions,
  type SiteDocument,
} from "@/features/website-builder/domain/site-document";
import { emptyVoiceOnboarding, isVoiceDraftReady, parseCoreSkills, voiceOnboardingSchema, type VoiceOnboarding } from "@/features/website-builder/domain/voice-onboarding";
import { describeCreationIssue, guidedCreateSchema, selectedFirstProject } from "@/features/website-builder/domain/project-creation";

type Mode = "guided" | "manual" | "template";

const TEMPLATE_ID_ALIASES: Record<string, TemplateId> = {
  "founder-authority": "founder-authority-brand",
  "consultant-agency": "consultant-lead-engine",
  "rose-creative": "rose-studio",
  "executive-editorial": "professional-2d",
  "olive-editorial": "olive-journal",
  "creator-newsletter": "creator-newsletter-hub",
  "small-business-startup": "startup-service-agency",
};

function resolveHydratedTemplateId(rawId: string): TemplateId {
  const mapped = TEMPLATE_ID_ALIASES[rawId] ?? rawId;
  if (getTemplate(mapped as TemplateId)) {
    return mapped as TemplateId;
  }
  return "doitwithai-flagship";
}

function normalizeSocialPlatform(
  raw: string,
): (typeof socialPlatformOptions)[number] {
  const lower = raw.trim().toLowerCase();
  if (lower === "twitter" || lower === "x.com") return "x";
  if ((socialPlatformOptions as readonly string[]).includes(lower)) {
    return lower as (typeof socialPlatformOptions)[number];
  }
  return "website";
}

function hydrateSiteDocumentFromPrompt(
  projectId: string,
  templateId: TemplateId,
  result: PromptHydrationResult,
): SiteDocument {
  const base =
    getTemplate(templateId)?.document ?? PORTFOLIO_TEMPLATES[0].document;
  const flat = isLightTemplate(templateId) || templateId === "doitwithai-flagship" || templateId === "micro-saas-launchpad";

  const accent = (accentOptions as readonly string[]).includes(
    result.themeTokens.accent,
  )
    ? (result.themeTokens.accent as SiteDocument["design"]["accent"])
    : base.design.accent;

  const socials = (result.mappedSlots.contact?.socialLinks ?? [])
    .slice(0, 10)
    .map((s, idx) => ({
      id: `social-${idx + 1}`,
      platform: normalizeSocialPlatform(s.platform),
      url: s.url,
    }));

  const faqs = (result.mappedSlots.faqs ?? []).map((f) => ({
    question: f.question,
    answer: f.answer,
  }));

  const mappedTools = result.mappedSlots.toolsOrProjects ?? [];
  const nextProjects =
    mappedTools.length > 0
      ? mappedTools.map((t, idx) => {
          const existing = base.content.projects[idx] ?? base.content.projects[0];
          return {
            ...(existing ?? {
              id: `project-${idx + 1}`,
              title: t.title,
              role: "Interactive Tool",
              period: "",
              summary: t.summary,
              technologies: [],
              link: "",
              caseStudySlug: t.slug || `tool-${idx + 1}`,
              challenge: "",
              approach: "",
              outcome: "",
              mediaIds: [],
            }),
            id: existing?.id ?? `project-${idx + 1}`,
            title: t.title,
            summary: t.summary,
            caseStudySlug: t.slug || existing?.caseStudySlug || `tool-${idx + 1}`,
            ...(idx === 0 && faqs.length > 0 ? { customFaqs: faqs } : {}),
          };
        })
      : base.content.projects.map((p, idx) =>
          idx === 0 && faqs.length > 0 ? { ...p, customFaqs: faqs } : p,
        );

  return {
    ...base,
    projectId,
    updatedAt: new Date().toISOString(),
    identity: {
      ...base.identity,
      name: result.mappedSlots.hero.title,
      intro: result.mappedSlots.hero.subtitle,
    },
    design: {
      ...base.design,
      template: templateId,
      accent,
      background: flat
        ? base.design.background
        : result.themeTokens.mode === "light"
          ? "ivory"
          : "obsidian",
    },
    content: {
      ...base.content,
      about: {
        ...base.content.about,
        heading: result.mappedSlots.about?.heading ?? base.content.about.heading,
        body: result.mappedSlots.about?.bio ?? base.content.about.body,
      },
      projects: nextProjects,
      contact: {
        ...base.content.contact,
        email: result.mappedSlots.contact?.email ?? base.content.contact.email,
        location:
          result.mappedSlots.contact?.location ??
          result.mappedSlots.about?.location ??
          base.content.contact.location,
        cta: result.mappedSlots.hero.primaryCtaLabel || base.content.contact.cta,
        socials: socials.length > 0 ? socials : base.content.contact.socials,
      },
    },
  };
}

export function CreationFlow({
  authenticated,
  suggestedName = "",
  ownerId = "guest",
  initialPrompt = "",
  initialWebsiteType = "multi-tool",
  initialTemplateId = "auto",
}: {
  authenticated: boolean;
  suggestedName?: string;
  ownerId?: string;
  initialPrompt?: string;
  initialWebsiteType?: WebsiteTypeCategory;
  initialTemplateId?: string;
}) {
  const router = useRouter();
  const workspace = useWorkspace();
  const voiceEnabled = isWebsiteVoiceAgentEnabled();
  const isAuthed = authenticated || Boolean(workspace?.user);
  const [templateCategory, setTemplateCategory] = useState<WebsiteTemplateCategory | "all">("all");
  const visibleTemplates = PORTFOLIO_TEMPLATES.filter(
    (t) =>
      templateCategory === "all" ||
      getTemplatesByCategory(templateCategory).some((entry) => entry.id === t.id),
  );
  const [mode, setMode] = useState<Mode | null>(null);
  const [busy, setBusy] = useState(false);
  const [cvBusy, setCvBusy] = useState(false);
  const [error, setError] = useState("");
  const creating = useRef(false);
  const createdProject = useRef<string | null>(null);
  const [templateId, setTemplateId] = useState(PORTFOLIO_TEMPLATES[0].id);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [aiEnhanced, setAiEnhanced] = useState(false);
  const [cvNotice, setCvNotice] = useState("");
  const [cvSource, setCvSource] = useState<{ sourceId: string; fileName: string; mediaType: string } | null>(null);
  const [cvCandidates, setCvCandidates] = useState<Array<CvCandidate & { approved: boolean }>>([]);
  const [interview, setInterview] = useState<Partial<GuidedInterview>>({});
  const [voiceState, setVoiceState] = useState<VoiceOnboarding>(emptyVoiceOnboarding);
  const [manualSelection, setManualSelection] = useState<{ id: number; description: string }>();
  const [form, setForm] = useState({ projectName: suggestedName ? `${suggestedName} Portfolio`.slice(0,80) : "My portfolio", name: suggestedName, role: "", intro: "", skills: "", education: "", website: "" });
  const selectedTemplate = PORTFOLIO_TEMPLATES.find((template) => template.id === templateId) ?? PORTFOLIO_TEMPLATES[0];
  const voiceDesignReady = Boolean(voiceState.confirmed.name && voiceState.confirmed.role && voiceState.confirmed.intro && voiceState.confirmed.skills);
  const templateAnchor = useRef<HTMLDivElement>(null);
  const [skillsError, setSkillsError] = useState("");
  const [skillEntries, setSkillEntries] = useState<string[]>(["", ""]);
  const voiceTemplatesReady = voiceDesignReady && !!voiceState.direction.goal;
  const optionalAnchor = useRef<HTMLElement>(null);
  const [firstProjectTitle, setFirstProjectTitle] = useState("");
  const [firstProjectSummary, setFirstProjectSummary] = useState("");
  useEffect(() => {
    if (mode === "guided" && voiceTemplatesReady && !voiceState.selectedTemplate) templateAnchor.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [mode, voiceTemplatesReady, voiceState.selectedTemplate]);
  useEffect(() => {
    if (mode === "guided" && voiceState.selectedTemplate) optionalAnchor.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [mode, voiceState.selectedTemplate]);
  useEffect(() => {
    if (!voiceEnabled) return;
    try {
      const stored = accountSessionStorage.getItem(`voxfolio-creation:${ownerId}`);
      if (stored) {
        const parsed = (awaitVoiceState(JSON.parse(stored)));
        setVoiceState(parsed);
        setFirstProjectTitle(parsed.confirmed.projectTitle ?? "");
        setFirstProjectSummary(parsed.confirmed.projectSummary ?? "");
        if (parsed.confirmed.skills) setSkillEntries(parsed.confirmed.skills.split(",").map(skill => skill.trim()));
        if (parsed.selectedTemplate) setTemplateId(parsed.selectedTemplate);
        setInterview(parsed.direction);
        setForm(current => ({ ...current, ...Object.fromEntries(Object.entries(parsed.confirmed).filter(([key]) => ["name","role","intro","skills","education","website"].includes(key))) }));
      }
    } catch { /* A damaged temporary interview never overrides the creation form. */ }
  }, [ownerId, voiceEnabled]);
  function updateVoice(next: VoiceOnboarding) {
    const normalized = next.direction.goal ? { ...next, direction: completeGuidedDirection(next.direction)! } : next;
    setVoiceState(normalized);
    setError("");
    setSkillsError("");
    if (normalized.confirmed.skills) setSkillEntries(normalized.confirmed.skills.split(",").map(skill => skill.trim()));
    if (normalized.confirmed.projectTitle !== undefined) setFirstProjectTitle(normalized.confirmed.projectTitle);
    if (normalized.confirmed.projectSummary !== undefined) setFirstProjectSummary(normalized.confirmed.projectSummary);
    if (next.selectedTemplate) setTemplateId(next.selectedTemplate);
    setInterview(normalized.direction);
    setForm(current => ({ ...current, ...Object.fromEntries(Object.entries(next.confirmed).filter(([key]) => ["name","role","intro","skills","education","website"].includes(key))), projectName: current.projectName === "My portfolio" && next.confirmed.name ? `${next.confirmed.name} Portfolio`.slice(0,80) : current.projectName }));
    try { accountSessionStorage.setItem(`voxfolio-creation:${ownerId}`, JSON.stringify(normalized)); } catch { /* The open tab still retains confirmed values. */ }
  }
  function approveTypedRequired(field: "name" | "role" | "intro") {
    const value = form[field].trim().replace(/\s+/g," ");
    if (!value) { setError(`${field === "role" ? "Professional role" : field} cannot be empty.`); return; }
    const next = { ...voiceState, confirmed: { ...voiceState.confirmed, [field]: value }, pending: voiceState.pending?.field === field ? null : voiceState.pending, correcting: voiceState.correcting === field ? null : voiceState.correcting };
    updateVoice(next);
    setManualSelection({ id: Date.now(), description: `The user typed and confirmed ${field} as ${value}. This exact field is complete. Continue with ${field === "name" ? "professional role" : field === "role" ? "introduction" : "core skills"}, not an earlier question.` });
  }
  function saveSkillEntries(entries: string[]) {
    try {
      const normalized = parseCoreSkills(entries.join(", "));
      if (voiceState.confirmed.skills === normalized.join(", ") && !voiceState.pending) return;
      updateVoice({ ...voiceState, confirmed: { ...voiceState.confirmed, skills: normalized.join(", ") }, pending: voiceState.pending?.field === "skills" ? null : voiceState.pending, correcting: voiceState.correcting === "skills" ? null : voiceState.correcting });
      setManualSelection({ id: Date.now(), description: `The user finished typing and confirmed these core skills: ${normalized.join(", ")}. Ask only the single portfolio purpose question next.` });
    } catch (cause) { setSkillsError(cause instanceof Error ? cause.message : "Review each skill."); }
  }
  function saveOptionalProject(field: "projectTitle" | "projectSummary", value: string) {
    if ((voiceState.confirmed[field] ?? "") === value.trim()) return;
    const confirmed = { ...voiceState.confirmed, [field]: value.trim() };
    if (!confirmed.projectTitle) { delete confirmed.projectTitle; delete confirmed.projectSummary; setFirstProjectSummary(""); }
    updateVoice({ ...voiceState, confirmed, projectSkipped: !!voiceState.projectSkipped && !confirmed.projectTitle ? true : false });
    setManualSelection({ id: Date.now(), description: confirmed.projectTitle ? "The user updated the optional first project in the right panel. Continue from the saved step." : "The optional first project is blank. Do not require it for the private draft." });
  }
  function skipOptional(field: "skills" | "education" | "website") {
    if (field === "skills") { setSkillsError("Add at least two core skills before continuing."); return; }
    const confirmed = { ...voiceState.confirmed }; delete confirmed[field];
    updateVoice({ ...voiceState, confirmed, pending: voiceState.pending?.field === field ? null : voiceState.pending, correcting: voiceState.correcting === field ? null : voiceState.correcting });
    setForm(previous => ({ ...previous, [field]: "" }));
  }
  function approveTypedOptional(field: "education" | "website") {
    const exact = form[field].trim();
    const confirmed = { ...voiceState.confirmed };
    if (exact) confirmed[field] = exact;
    else delete confirmed[field];
    updateVoice({ ...voiceState, confirmed });
    setManualSelection({ id: Date.now(), description: exact ? `The user typed the exact optional ${field} on the right: ${exact}. This is approved wording; continue without repeating the question.` : `The user cleared the optional ${field} on the right. Leave it blank and continue.` });
  }

  async function create(fromVoice = false): Promise<{ok: boolean; error?: string; projectId?: string}> {
    if (createdProject.current) return {ok:true,projectId:createdProject.current};
    if (creating.current) return { ok: false, error: "Your private draft is already being saved. Please wait for the result." };
    if (fromVoice && (mode !== "guided" || !isVoiceDraftReady(voiceState))) return {ok:false,error:"Confirm your name, role, introduction and at least two short core skills, choose a portfolio purpose and select a template before creating the private draft."};
    const cv = cvSource ? {
      ...cvSource,
      importedAt: new Date().toISOString(),
      originalStored: false as const,
      approvedFacts: cvCandidates.filter((item) => item.approved).map((item) => ({ id: item.id, kind: item.kind, value: item.value, sourceExcerpt: item.sourceExcerpt })),
    } : undefined;
    const body = mode === "template" ? { mode, templateId, projectName: form.projectName } : { mode: "guided" as const, templateId, ...form, skills: form.skills.split(",").map((item) => item.trim()).filter(Boolean), education: form.education.split("\n").map((item) => item.trim()).filter(Boolean), cv: mode === "manual" ? cv : undefined, interview: mode === "guided" ? completeGuidedDirection(voiceState.direction) : interview, firstProject: mode === "guided" ? selectedFirstProject(voiceState) : undefined };
    if (mode !== "template") {
      if (mode === "guided") { try { parseCoreSkills(form.skills); } catch (cause) { const message = cause instanceof Error ? cause.message : "Review your core skills."; setSkillsError(message); setError(message); return {ok:false,error:message}; } }
      const checked = guidedCreateSchema.safeParse(body);
      if (!checked.success) {
        const message = describeCreationIssue(checked.error.issues[0]); setError(message);
        return {ok:false,error:message};
      }
    }

    const createInLocalStorage = () => {
      const localId = crypto.randomUUID();
      const chosenTemplateId = (templateId || "doitwithai-flagship") as TemplateId;
      const guidedBody = body as Exclude<typeof body, { mode: "template" }>;
      const resolvedInterview = guidedBody.interview
        ? (completeGuidedDirection(guidedBody.interview) ?? undefined)
        : undefined;
      const doc =
        mode === "template"
          ? {
              ...(getTemplate(chosenTemplateId)?.document ?? PORTFOLIO_TEMPLATES[0].document),
              projectId: localId,
              updatedAt: new Date().toISOString(),
            }
          : buildGuidedDocument({
              ...guidedBody,
              interview: resolvedInterview,
              templateId: chosenTemplateId,
              projectId: localId,
              style:
                resolvedInterview?.tone === "structured"
                  ? "technical"
                  : resolvedInterview?.tone === "minimal"
                    ? "minimal"
                    : "creative",
            });
      const rec = createLocalWebsiteProject({
        id: localId,
        name: form.projectName.trim() || doc.identity.name || "My AI Website",
        templateId: chosenTemplateId,
        creationMode: mode ?? "template",
        document: doc,
        autoPublish: true,
      });
      try { accountSessionStorage.removeItem(`voxfolio-creation:${ownerId}`); } catch {}
      createdProject.current = rec.id;
      router.push(
        mode === "guided"
          ? `/ai-website-builder/studio/${rec.id}?welcome=vox`
          : `/ai-website-builder/studio/${rec.id}`,
      );
      return { ok: true, projectId: rec.id };
    };

    if (!isAuthed) {
      if (isLocalPreviewAuthBypassEnabled()) {
        return createInLocalStorage();
      }
      if (workspace) { workspace.signIn(window.location.pathname + window.location.search); return { ok: false, error: "Sign in with Google to save your private website draft." }; }
      router.push("/do-it-ai?signin=1&next=/ai-website-builder/start");
      return { ok: false, error: "Sign in to create your private draft." };
    }

    creating.current = true; setBusy(true); setError("");
    try {
      const response = await authorizedWebsiteFetch("/api/projects", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json().catch(() => ({ error: `The server returned ${response.status} without a readable response.` }));
      if (!response.ok) {
        if ((response.status === 401 || response.status === 403 || response.status >= 500) && isLocalPreviewAuthBypassEnabled()) {
          return createInLocalStorage();
        }
        const message = result.error ?? "Could not create the project."; setError(message); return {ok:false,error:message};
      }
      try { accountSessionStorage.removeItem(`voxfolio-creation:${ownerId}`); } catch {}
      const projectId: string = result.projectId;
      createdProject.current = projectId;
      if (mode === "guided") window.setTimeout(() => router.push(`/ai-website-builder/studio/${projectId}?welcome=vox`), 450);
      else router.push(`/ai-website-builder/studio/${projectId}`);
      return {ok:true,projectId};
    } catch {
      if (isLocalPreviewAuthBypassEnabled()) {
        return createInLocalStorage();
      }
      const message = "The save request was interrupted. Check My projects before trying again so you do not create a duplicate draft.";
      setError(message); return {ok:false,error:message};
    } finally { creating.current = false; setBusy(false); }
  }

  async function extractCv() {
    if (!cvFile) return;
    setCvBusy(true); setError(""); setCvNotice(""); setCvCandidates([]);
    try {
      const data = new FormData(); data.set("cv", cvFile); data.set("aiEnhanced", String(aiEnhanced));
      const response = await authorizedWebsiteFetch("/api/cv/extract", { method: "POST", body: data });
      const result = await response.json().catch(() => ({ error: `CV extraction failed with server status ${response.status}.` }));
      if (!response.ok) return setError(result.error ?? "Could not read the CV.");
      setCvSource({ sourceId: result.sourceId, fileName: result.fileName, mediaType: result.mediaType });
      setCvCandidates(result.candidates.map((item: CvCandidate) => ({ ...item, approved: false })));
      setCvNotice(result.notice || (result.engine === "ai-hybrid" ? "AI-enhanced extraction completed and was cross-checked locally." : "Local extraction completed."));
    } catch {
      setError("The CV request was interrupted. Please try again.");
    } finally {
      setCvBusy(false);
    }
  }

  function updateCandidate(index: number, update: Partial<CvCandidate & { approved: boolean }>) {
    setCvCandidates((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...update } : item));
  }

  function applyApprovedFacts() {
    const approved = cvCandidates.filter((item) => item.approved);
    const value = (kind: CvCandidate["kind"]) => approved.find((item) => item.kind === kind)?.value;
    const skills = approved.filter((item) => item.kind === "skill").map((item) => item.value);
    const education = approved.filter((item) => item.kind === "education").map((item) => item.value);
    setForm((current) => ({ ...current, name: value("name") ?? current.name, role: value("role") ?? current.role, intro: value("intro") ?? current.intro, skills: skills.length ? skills.join(", ") : current.skills, education: education.length ? education.join("\n") : current.education }));
  }

  async function handleHydrationComplete(result: PromptHydrationResult) {
    const chosenTemplateId = resolveHydratedTemplateId(result.selectedTemplateId);
    const localId = crypto.randomUUID();
    const hydratedDoc = hydrateSiteDocumentFromPrompt(
      localId,
      chosenTemplateId,
      result,
    );

    const persistHeldItems = (projectId: string) => {
      if (result.heldItems && result.heldItems.length > 0) {
        const serialized = JSON.stringify(result.heldItems);
        try {
          accountSessionStorage.setItem(`wb_held_items:${projectId}`, serialized);
          accountLocalStorage.setItem(`wb_held_items:${projectId}`, serialized);
        } catch {}
      }
    };

    const createLocal = () => {
      const rec = createLocalWebsiteProject({
        id: localId,
        name: result.mappedSlots.hero.title || "My AI Website",
        templateId: chosenTemplateId,
        creationMode: "guided",
        document: hydratedDoc,
        autoPublish: true,
      });
      persistHeldItems(rec.id);
      router.push(`/ai-website-builder/studio/${rec.id}`);
    };

    if (!isAuthed) {
      if (isLocalPreviewAuthBypassEnabled()) {
        createLocal();
        return;
      }
      if (workspace) {
        workspace.signIn(window.location.pathname + window.location.search);
        return;
      }
      router.push("/do-it-ai?signin=1&next=/ai-website-builder/start");
      return;
    }

    try {
      const response = await authorizedWebsiteFetch("/api/projects", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          mode: "template",
          templateId: chosenTemplateId,
          projectName: result.mappedSlots.hero.title || "My AI Website",
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        projectId?: string;
      };
      if (!response.ok || !payload.projectId) {
        if (isLocalPreviewAuthBypassEnabled()) {
          createLocal();
          return;
        }
        throw new Error("Could not create your website draft.");
      }
      const projectId = payload.projectId;
      const serverDoc: SiteDocument = { ...hydratedDoc, projectId };
      await authorizedWebsiteFetch(`/api/projects/${projectId}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: serverDoc.identity.name,
          document: serverDoc,
        }),
      }).catch(() => {});
      persistHeldItems(projectId);
      router.push(`/ai-website-builder/studio/${projectId}`);
    } catch {
      if (isLocalPreviewAuthBypassEnabled()) {
        createLocal();
        return;
      }
      throw new Error("Could not save your generated website.");
    }
  }

  if (!mode) {
    return (
      <div className="space-y-4">
        <PromptFirstOnboardingFlow
          initialPrompt={initialPrompt}
          initialWebsiteType={initialWebsiteType}
          initialTemplateId={initialTemplateId}
          onHydrationComplete={handleHydrationComplete}
        />
        {voiceEnabled ? (
          <div className="text-center">
            <button
              type="button"
              onClick={() => setMode("guided")}
              className="text-xs font-medium text-slate-500 underline hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              Or start with Voice-Guided Creation →
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  return <section className="creation-card">
    <button className="text-action back-action" onClick={() => setMode(null)}>← Change creation path</button>
    <p className="eyebrow">{mode === "guided" ? "VOICE-DIRECTED CREATION" : mode === "manual" ? "ACCESSIBLE GUIDED CREATION" : "TEMPLATE LIBRARY"}</p>
    <h1>{mode === "template" ? "Choose a governed foundation" : "Build from your goals"}</h1>
    <label>Project name<input value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} maxLength={80} placeholder="e.g. Sufian — Growth Systems Portfolio" /><small className="field-help">Use a distinct name so this portfolio is easy to find later.</small></label>
    {mode !== "template" ? <div className={`guided-fields ${mode === "guided" ? "voice-creation-layout" : ""}`}>
      {voiceEnabled && mode === "guided" && <VoxGuidedInterview authenticated={authenticated} value={voiceState} onChange={updateVoice} manualSelection={manualSelection} previewTemplateId={templateId as VoiceOnboarding["selectedTemplate"]} onPreviewTemplate={id => { setTemplateId(id); if (voiceState.selectedTemplate && voiceState.selectedTemplate !== id) updateVoice({ ...voiceState, selectedTemplate: undefined }); }} onSkipOptional={skipOptional} onCreateDraft={() => create(true)} saving={busy} creationError={error} />}
      <div className={mode === "guided" ? "voice-creation-detail" : "manual-creation-detail"}>
      {mode === "guided" && <div className="voice-progress" role="status"><strong>Your interview progress</strong><p>{!voiceState.confirmed.name ? "Start by telling Vox your name." : !voiceState.confirmed.role ? "Name confirmed. Tell Vox your professional role." : !voiceState.confirmed.intro ? "Role confirmed. Tell Vox your introduction." : !voiceState.confirmed.skills ? "Add two short core skills. Leaving the last skill field saves them automatically." : !voiceTemplatesReady ? "Choose one portfolio purpose on the right: clients, work, or a role." : voiceState.selectedTemplate ? "Template confirmed. Optional details are below the preview. Create your private draft when ready." : "Purpose saved. Preview as many templates as you like, then confirm your choice."}</p>{voiceState.projectSkipped && <small>First project skipped. You can add one later in Studio.</small>}</div>}
      <h2 className="creation-review-heading">{mode === "guided" ? "Review the details Vox will use" : "Enter and review your details"}</h2>
      <p className="creation-review-help">{mode === "guided" ? "Confirmed spoken answers appear here. You can correct them using your keyboard. A private draft is created only after review." : "Type your exact details, then review the private first draft in Studio."}</p>
      <div className="creation-review-fields">
      <label>Your name<input value={form.name} maxLength={60} onChange={(e) => { setError(""); setForm({ ...form, name: e.target.value }); }} onBlur={() => { if (mode === "guided" && form.name.trim() && form.name.trim() !== voiceState.confirmed.name) approveTypedRequired("name"); }} /><small className="field-help">{mode === "guided" ? "Type an exact spelling and leave this field to confirm it." : "Use your exact spelling."}</small></label>
      {(mode !== "guided" || !!voiceState.confirmed.name) && <label>Professional role<input value={form.role} maxLength={80} onChange={(e) => { setError(""); setForm({ ...form, role: e.target.value }); }} onBlur={() => { if (mode === "guided" && form.role.trim() && form.role.trim() !== voiceState.confirmed.role) approveTypedRequired("role"); }} placeholder="e.g. Web designer" /><small className="field-help">Enter your exact role, then move to the next field.</small></label>}
      {(mode !== "guided" || !!voiceState.confirmed.role) && <label>Short positioning statement<textarea value={form.intro} onChange={(e) => { setError(""); setForm({ ...form, intro: e.target.value }); }} onBlur={() => { if (mode === "guided" && form.intro.trim() && form.intro.trim() !== voiceState.confirmed.intro) approveTypedRequired("intro"); }} maxLength={220} /></label>}
      {mode === "guided" ? (voiceState.confirmed.intro && <div className="core-skills-editor" role="group" aria-label="Core skills"><strong>Core skills · at least 2 required</strong><p className="field-help">Each skill is a separate label of at most 32 characters. Add at least two; they save when you leave a skill field.</p>{skillEntries.map((skill,index) => <label key={index}>Skill {index+1}<input value={skill} maxLength={32} onChange={event => { setSkillsError(""); setSkillEntries(current => current.map((value,i) => i === index ? event.target.value : value)); }} onBlur={() => { try { parseCoreSkills(skillEntries.join(", ")); saveSkillEntries(skillEntries); } catch { /* Another skill is still being typed. */ } }} placeholder={index === 0 ? "Web design" : "UI design"} />{skillEntries.length > 2 && <button type="button" className="text-action" onClick={() => setSkillEntries(current => current.filter((_,i) => i !== index))}>Remove</button>}</label>)}<div className="core-skills-actions"><button type="button" className="secondary-action" disabled={skillEntries.length >= 8} onClick={() => setSkillEntries(current => [...current, ""])}>Add skill</button></div>{skillsError && <p role="alert">{skillsError}</p>}</div>) : <label>Core skills <small className="field-help">Up to eight comma-separated skills; 32 characters each</small><textarea value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} maxLength={300} placeholder="e.g. SEO strategy, Keyword research" /></label>}

      </div>
      {mode === "guided" && !!voiceState.confirmed.skills && <div className="voice-purpose" role="group" aria-label="Portfolio purpose"><strong>One design question</strong><p>What should your portfolio help you achieve? This sets the initial content focus. You can refine the look with the template below.</p><div className="voice-purpose-options">{GUIDED_INTERVIEW_STEPS[0].options.map(option => <button type="button" key={option.value} aria-pressed={voiceState.direction.goal === option.value} onClick={() => { const goal = option.value as NonNullable<VoiceOnboarding["direction"]["goal"]>; updateVoice({ ...voiceState, direction: { goal } }); setManualSelection({ id: Date.now(), description: `The user chose ${option.label} as the portfolio purpose. The design defaults are now set. Continue to the template choice; do not ask four more design questions.` }); }}><strong>{option.label}</strong><span>{option.description}</span></button>)}</div></div>}
      {mode === "guided" ? (voiceTemplatesReady) ? <div ref={templateAnchor} className="template-selection-layout"><div className="template-category-pills">{([["all", "All (16)"], ["blog-editorial", "Blogging & SEO (4)"], ["personal-brand", "Personal Brand (4)"], ["startup-saas", "Startup & SaaS (3)"], ["interactive-3d-portfolio", "3D Cinemas (5)"]] as const).map(([cat, label]) => <button type="button" key={cat} className={`secondary-action ${templateCategory === cat ? "selected" : ""}`} onClick={() => setTemplateCategory(cat)}>{label}</button>)}</div><div className="template-grid">{visibleTemplates.map((template) => <button type="button" aria-pressed={template.id === templateId} className={template.id === templateId ? "selected" : ""} key={template.id} onClick={() => { setTemplateId(template.id); if (voiceState.selectedTemplate && voiceState.selectedTemplate !== template.id) updateVoice({ ...voiceState, selectedTemplate: undefined }); setManualSelection({ id: Date.now(), description: `The user is PREVIEWING ${template.name} in the right-hand preview. This does not confirm it. They may preview other templates; ask them to press Confirm this template when ready.` }); }}><i>{template.mode.toUpperCase()}</i><h3>{template.name}</h3><p>{template.description}</p></button>)}</div><TemplatePreview template={selectedTemplate} profile={voiceState.confirmed} /><div className="template-confirmation" role="group" aria-label="Confirm template choice"><p>{voiceState.selectedTemplate === templateId ? `${selectedTemplate.name} is confirmed. You can continue to optional details or create your private draft.` : `Previewing ${selectedTemplate.name}. Browse other templates or confirm this one to continue.`}</p><button type="button" className="primary-action" disabled={voiceState.selectedTemplate === templateId} onClick={() => { updateVoice({ ...voiceState, selectedTemplate: templateId as VoiceOnboarding["selectedTemplate"] }); setManualSelection({ id: Date.now(), description: `The user CONFIRMED the ${selectedTemplate.name} template in the right-hand preview by pressing Confirm this template. This selection is final unless they preview and confirm another template. Now offer optional education, website link and first project, or a private draft.` }); }}>{voiceState.selectedTemplate === templateId ? "Template confirmed" : "Confirm this template"}</button></div></div> : null : <div ref={templateAnchor} className="template-selection-layout"><div className="template-grid">{visibleTemplates.map((template) => <button type="button" aria-pressed={template.id === templateId} className={template.id === templateId ? "selected" : ""} key={template.id} onClick={() => setTemplateId(template.id)}><i>{template.mode.toUpperCase()}</i><h3>{template.name}</h3><p>{template.description}</p></button>)}</div><TemplatePreview template={selectedTemplate} profile={form} /></div>}
      {(mode !== "guided" || !!voiceState.selectedTemplate) && <section ref={optionalAnchor} className="voice-optional-fields" aria-label="Optional portfolio details"><h2>Optional details</h2><p>These appear in your portfolio if you add them. You can create your private draft without them.</p><label>Education <small className="field-help">Add one credential per line</small><textarea value={form.education} onChange={event => { setError(""); setForm({ ...form, education: event.target.value }); }} onBlur={() => { if (mode === "guided" && form.education.trim() !== (voiceState.confirmed.education ?? "")) approveTypedOptional("education"); }} maxLength={600} placeholder="e.g. MCS — Abdul Wali Khan University Mardan" /></label><label>Website link<ToolUrlInput type="url" value={form.website} onChange={event => { setError(""); setForm({ ...form, website: event.target.value }); }} onBlur={() => { if (mode === "guided" && form.website.trim() !== (voiceState.confirmed.website ?? "")) approveTypedOptional("website"); }} maxLength={300} placeholder="https://yourwebsite.com" /></label>{mode === "guided" && <><label>First project title<input value={firstProjectTitle} maxLength={100} onChange={event => setFirstProjectTitle(event.target.value)} onBlur={() => saveOptionalProject("projectTitle", firstProjectTitle)} placeholder="Optional project" /></label>{firstProjectTitle.trim() && <label>First project summary<textarea value={firstProjectSummary} maxLength={500} onChange={event => setFirstProjectSummary(event.target.value)} onBlur={() => saveOptionalProject("projectSummary", firstProjectSummary)} placeholder="Describe an actual project in your own words" /></label>}</>}</section>}
            {mode === "manual" && <details className="cv-option"><summary>Optional: import CV evidence</summary><section className={`cv-import ${cvBusy ? "is-processing" : ""}`} aria-busy={cvBusy}>
        <div><span className="eyebrow">OPTIONAL CV GROUNDING</span><h2>Import facts, then approve them</h2><p>PDF, DOCX, or TXT · maximum 5 MB. The original file is processed temporarily and is not stored.</p></div>
        <div className="cv-upload-row">
          <input aria-label="Choose CV" type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={(event) => { setCvFile(event.target.files?.[0] ?? null); setCvSource(null); setCvCandidates([]); }} />
          <button type="button" className="secondary-action" disabled={!cvFile || cvBusy} onClick={extractCv}>{cvBusy ? <><span className="inline-spinner" />Analyzing…</> : "Extract reviewable facts"}</button>
        </div>
        <label className="cv-ai-consent"><input type="checkbox" checked={aiEnhanced} onChange={(event) => setAiEnhanced(event.target.checked)} /><span><strong>Use AI-enhanced extraction</strong><small>Send this CV to OpenAI for layout-aware analysis. The request uses <code>store: false</code>; human approval is still required.</small></span></label>
        {cvNotice && <p className="cv-engine-notice">{cvNotice}</p>}
        {cvCandidates.length > 0 && <div className="cv-review">
          <div className="cv-review-heading"><strong>Review every candidate</strong><span>{cvCandidates.filter((item) => item.approved).length} approved</span></div>
          {cvCandidates.map((item, index) => <label className="cv-fact" key={item.id}>
            <input type="checkbox" checked={item.approved} onChange={(event) => updateCandidate(index, { approved: event.target.checked })} />
            <span>{item.kind}<small>{item.confidence} extraction confidence</small></span>
            <input value={item.value} maxLength={item.kind === "skill" ? 32 : 220} onChange={(event) => updateCandidate(index, { value: event.target.value })} />
          </label>)}
          <button type="button" className="secondary-action" onClick={applyApprovedFacts}>Apply approved portfolio facts</button>
          <p className="cv-privacy">Only checked facts are saved with their source excerpts. Unchecked text and the original file are discarded.</p>
        </div>}
        {cvBusy && <div className="cv-processing" role="status" aria-live="polite"><span className="processing-orbit"><i /><i /><i /></span><strong>Analyzing your CV</strong><small>Reading its structure, identifying evidence, and preparing facts for your approval.</small></div>}
      </section></details>}
      {mode === "manual" && <GuidedInterviewPanel value={interview} onChange={setInterview} groundedFactCount={cvCandidates.filter((item) => item.approved).length} />}
      {mode === "guided" && voiceState.selectedTemplate && !voiceState.projectSkipped && <button type="button" className="secondary-action" onClick={() => { const confirmed = { ...voiceState.confirmed }; delete confirmed.projectTitle; delete confirmed.projectSummary; setFirstProjectTitle(""); setFirstProjectSummary(""); updateVoice({ ...voiceState, confirmed, pending: voiceState.pending?.field === "projectTitle" || voiceState.pending?.field === "projectSummary" ? null : voiceState.pending, projectSkipped: true }); setManualSelection({ id: Date.now(), description: "The user clicked Skip first project. This is optional and was removed from the draft; do not ask for its title or details again." }); }}>Skip first project for now</button>}
      </div>
    </div> : <div className="template-selection-layout"><div className="template-category-pills" style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "14px", gridColumn: "1 / -1" }}>{([["all", "All (16)"], ["blog-editorial", "Blogging & SEO (4)"], ["personal-brand", "Personal Brand (4)"], ["startup-saas", "Startup & SaaS (3)"], ["interactive-3d-portfolio", "3D Cinemas (5)"]] as const).map(([cat, label]) => <button type="button" key={cat} className={`secondary-action ${templateCategory === cat ? "selected" : ""}`} onClick={() => setTemplateCategory(cat)}>{label}</button>)}</div><div className="template-grid">{visibleTemplates.map((template) => <button type="button" aria-pressed={template.id === templateId} className={template.id === templateId ? "selected" : ""} key={template.id} onClick={() => setTemplateId(template.id)}><i>{template.mode.toUpperCase()}</i><h3>{template.name}</h3><p>{template.description}</p><small>{template.audience}</small></button>)}</div><TemplatePreview template={selectedTemplate} /></div>}
    {error && <div className="form-message" role="alert">{error}</div>}
    {busy && <p className="voice-saving-status" role="status"><span className="inline-spinner" /> Saving your private draft… Waiting for the server to confirm.</p>}
    {mode === "guided" && !isVoiceDraftReady(voiceState) && <p className="creation-review-help" role="status">To create with Do It AI Agent, confirm your name, role, introduction and at least two core skills, then choose one purpose and a template. Use the accessible text route if voice is unavailable.</p>}
    <button className="primary-action" disabled={busy || !form.projectName || (mode === "guided" && !isVoiceDraftReady(voiceState)) || (mode === "manual" && (!form.name || !form.role || !form.intro || Object.keys(interview).length !== 5))} onClick={() => void create()}>{busy ? "Saving website draft…" : isAuthed ? "Create website draft" : "Create website in browser (No Sign-In Needed)"}</button>
  </section>;
}

function awaitVoiceState(value: unknown): VoiceOnboarding {
  const parsed = voiceOnboardingSchema.safeParse(value);
  if (!parsed.success) return emptyVoiceOnboarding();
  if (parsed.data.confirmed.skills) { try { parseCoreSkills(parsed.data.confirmed.skills); } catch { const confirmed = { ...parsed.data.confirmed }; delete confirmed.skills; return { ...parsed.data, confirmed, pending: parsed.data.pending?.field === "skills" ? null : parsed.data.pending }; } }
  return parsed.data;
}

function TemplatePreview({ template, profile }: { template: (typeof PORTFOLIO_TEMPLATES)[number]; profile?: { name?: string; role?: string; intro?: string; skills?: string } }) {
  const source = template.document;
  const skills = profile?.skills?.split(",").map(label => label.trim()).filter(Boolean);
  const document = {
    ...source,
    identity: { ...source.identity, name: profile?.name?.trim() || source.identity.name, role: profile?.role?.trim() || source.identity.role, intro: profile?.intro?.trim() || source.identity.intro },
    skills: skills?.length ? skills.slice(0, 8).map((label, index) => ({ id: `preview-skill-${index}`, label, level: 3 })) : source.skills,
  };
  if (isEditorialFlagshipTemplate(template.id)) return <aside className={`template-library-preview template-${template.id} collection-theme bg-${document.design.background}${isLightTemplate(template.id) ? " light-theme" : ""}`} data-accent={document.design.accent} aria-live="polite"><header><strong>{template.name}</strong><span>Scroll to explore</span></header><div className={`portfolio-preview template-${template.id} collection-theme bg-${document.design.background}${isLightTemplate(template.id) ? " light-theme" : ""} collection-library-canvas`} data-accent={document.design.accent}><EditorialFlagshipHero document={document} /><PortfolioSections document={document} editing /></div></aside>;
  if (isCollectionTemplate(template.id)) return <aside className={`template-library-preview template-${template.id} collection-theme bg-${document.design.background}${isLightTemplate(template.id) ? " light-theme" : ""}`} data-accent={document.design.accent} aria-live="polite"><header><strong>{template.name}</strong><span>Scroll to explore</span></header><div className={`portfolio-preview template-${template.id} collection-theme bg-${document.design.background}${isLightTemplate(template.id) ? " light-theme" : ""} collection-library-canvas`} data-accent={document.design.accent}><CollectionHero document={document} /><CollectionSections document={document} editing /></div></aside>;
  return <aside className={`template-library-preview template-${template.id}`} data-accent={document.design.accent} aria-live="polite">
    <header><div><span>SELECTED TEMPLATE</span><strong>{template.name}</strong></div><em>Responsive preview</em></header>
    <div className="template-preview-viewport">
      <nav><b>VF</b><span>About&nbsp;&nbsp; Skills&nbsp;&nbsp; Projects</span></nav>
      <section className="template-preview-hero"><div><small>PORTFOLIO</small><h2>{document.identity.name}</h2><h3>{document.identity.role}</h3><p>{document.identity.intro}</p><button type="button" tabIndex={-1}>Explore work</button></div><div className={`template-preview-visual scene-${document.scene.family}`} aria-hidden="true"><i /><i /><i /><b /></div></section>
      <div className="template-preview-sections"><article><span>01</span><strong>About</strong></article><article><span>02</span><strong>Selected work</strong></article><article><span>03</span><strong>Capabilities</strong></article></div>
    </div>
  </aside>;
}
