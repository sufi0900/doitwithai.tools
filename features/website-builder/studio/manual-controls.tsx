"use client";
import {
  getToolPageFieldTab,
  type ToolPageField,
} from "../domain/tool-page-properties";
import {
  INSPECTOR_INPUT_CLASS,
  INSPECTOR_TEXTAREA_CLASS,
  InspectorFieldGroup,
  InspectorSectionDivider,
  STUDIO_INSPECTOR_SECTIONS,
  type StudioInspectorSectionId,
} from "./WebsiteStudioInspectorShell";
import { TemplateAwareInspectorShell } from "./TemplateAwareInspectorShell";
import { getTemplateStudioCapabilities } from "../domain/template-studio-capabilities";
import {
  V2ToolPageInspectorFields,
  type V2ToolPageConfig,
} from "./V2ToolPageInspectorFields";

import { authorizedWebsiteFetch } from "@/features/website-builder/lib/supabase/browser";
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, GripVertical, Plus, RotateCcw, Share2, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import ToolUrlInput from "@/features/tool-ui/ToolUrlInput";
import { normalizePublishingSlug } from "@/features/website-builder/domain/commands";
import type { SiteCommand } from "@/features/website-builder/domain/commands";
import { accentOptions, backgroundOptions, sceneFamilyOptions, socialPlatformOptions, type PortfolioSection, type SiteDocument } from "@/features/website-builder/domain/site-document";
import { PublishingEditor } from "./publishing-editor";
import { CatalogToolInstaller } from "./CatalogToolInstaller";
import { getCatalogToolBySlug, resolveCatalogToolSlug, shouldApplyHeroOverride } from "@/features/website-builder/domain/catalog-tool-resolver";
import { getTransferredToolManifestEntry } from "@/features/website-builder/tools/transferred-tool-manifest";
import { deriveImageAlt } from "@/features/website-builder/domain/media";
import { getTemplateContract, isFlatTemplate } from "@/features/website-builder/domain/template-contracts";
import { reviewOpportunity } from "@/features/website-builder/domain/opportunity-review";
import { OpportunityPlanner } from "./opportunity-planner";
import { OpportunitySourceReview } from "./opportunity-source-review";
import { OpportunityShare } from "./opportunity-share";
import { ProfessionalMemory } from "./professional-memory";
import { AgentHealth } from "./agent-health";

export type PreviewTarget = { section: string; itemId?: string; property?: ToolPageField };
type Props = {
  ensureSaved?: () => Promise<number>;
  document: SiteDocument;
  publishedDocument?: SiteDocument;
  execute: (command: SiteCommand) => void;
  panel: "content" | "design" | "scene" | "opportunity";
  onSelectPanel?: (panel: "content" | "design" | "scene" | "opportunity") => void;
  canUploadMedia?: boolean;
  previewTarget?: PreviewTarget;
  onPreviewTarget?: (target: PreviewTarget) => void;
  onPublishItem?: (kind: "page" | "post", itemId: string, status: "draft" | "published") => void;
  publishingItemId?: string;
  itemPublishError?: string;
  canDirectPublish?: boolean;
  blogNotesSeed?: { id: number; text: string };
  publicSiteSlug?: string;
};

export function ManualControls({
  document,
  publishedDocument,
  execute,
  panel,
  onSelectPanel,
  canUploadMedia = false,
  previewTarget,
  onPreviewTarget,
  onPublishItem,
  publishingItemId = "",
  itemPublishError = "",
  canDirectPublish = false,
  ensureSaved,
  blogNotesSeed,
  publicSiteSlug,
}: Props) {
  const activeTemplate = getTemplateContract(document.design.template);
  const templateCaps = getTemplateStudioCapabilities(document.design.template);
  const flat = isFlatTemplate(document.design.template);
  const [newSkill, setNewSkill] = useState("");
  const [focusedToolId, setFocusedToolId] = useState<string | null>(null);
  const [themeSubTab, setThemeSubTab] = useState<"palette" | "typography">("palette");
  const [showFullBlogEditor, setShowFullBlogEditor] = useState(false);

  const contentSection = previewTarget?.section ?? "hero";
  const inspectorSection = contentSection === "blog posts" ? "blog" : contentSection === "site pages" ? "pages" : contentSection;
  const activeSection: StudioInspectorSectionId = panel === "design"
    ? "theme"
    : STUDIO_INSPECTOR_SECTIONS.find(({ id }) => id === inspectorSection)?.id ?? "hero";

  useEffect(() => {
    if (
      previewTarget?.section === "projects" &&
      previewTarget.itemId &&
      previewTarget.itemId !== "__index__" &&
      document.content.projects.some((p) => p.id === previewTarget.itemId)
    ) {
      setFocusedToolId(previewTarget.itemId);
    }
  }, [previewTarget?.section, previewTarget?.itemId, document.content.projects]);

  const handleSelectSection = (section: StudioInspectorSectionId) => {
    setFocusedToolId(null);
    if (section === "theme") {
      onSelectPanel?.("design");
      return;
    }
    onSelectPanel?.("content");
    const mapped = section === "blog" ? "blog posts" : section === "pages" ? "site pages" : section;
    const itemId =
      mapped === "blog posts" ? document.publishing.posts[0]?.id
        : mapped === "site pages" ? document.publishing.pages[0]?.id : undefined;
    onPreviewTarget?.({ section: mapped, itemId });
  };

  const focusedTool =
    activeSection === "projects" && focusedToolId
      ? document.content.projects.find((p) => p.id === focusedToolId) ?? null
      : null;

  const siteSlug = publicSiteSlug || document.projectId;
  const writerBridgeHref = `/ai-content-writer?${new URLSearchParams({
    targetSiteId: document.projectId,
    targetSiteName: document.identity.name || "My Website",
    targetSiteSlug: siteSlug,
  }).toString()}`;

  if (panel === "opportunity") {
    return (
      <div className="control-stack opportunity-workspace p-3.5">
        <nav className="studio-section-nav opportunity-nav" aria-label="Opportunity workspace">
          <a href="#opportunity-details">Details</a>
          {document.opportunity.status !== "canonical" && (
            <>
              <a href="#opportunity-source">Source review</a>
              <a href="#opportunity-planning">Suggestions</a>
              {canUploadMedia && <a href="#opportunity-sharing">Sharing</a>}
            </>
          )}
        </nav>
        <div className="opportunity-workspace-block" id="opportunity-details">
          <OpportunityEditor document={document} execute={execute} />
        </div>
        {canUploadMedia && (
          <>
            <ProfessionalMemory document={document} />
            <AgentHealth projectId={document.projectId} />
          </>
        )}
        {document.opportunity.status !== "canonical" && (
          <>
            <div className="opportunity-workspace-block" id="opportunity-source">
              <OpportunitySourceReview document={document} ensureSaved={ensureSaved} />
            </div>
            <div className="opportunity-workspace-block" id="opportunity-planning">
              <OpportunityPlanner document={document} ensureSaved={ensureSaved} execute={execute} enabled={canUploadMedia} />
            </div>
            {canUploadMedia && (
              <div className="opportunity-workspace-block" id="opportunity-sharing">
                <OpportunityShare document={document} publishedDocument={publishedDocument} />
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <TemplateAwareInspectorShell
      templateId={document.design.template}
      contentSections={document.content.order.filter((section) => document.content.visibility[section])}
      hasEducation={document.content.education.length > 0 && ["portfolio", "cinema-3d"].includes(templateCaps.family)}
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      drilldownTitle={focusedTool ? focusedTool.title : undefined}
      drilldownBackLabel={`← ${templateCaps.collectionPageLabel ?? "Back"}`}
      onDrilldownBack={focusedTool ? () => setFocusedToolId(null) : undefined}
    >
      {activeSection === "navbar" && (
        <div className="control-stack">
          <PageStructureEditor document={document} execute={execute} />
        </div>
      )}
      {activeSection === "experience" && <section className="collection-editor"><header><div><strong>Experience</strong><small>{document.content.experience.length}/8 entries</small></div><button type="button" disabled={document.content.experience.length >= 8} onClick={() => execute({ type: "experience.add" })}><Plus size={15} />Add</button></header>{document.content.experience.map((item) => <article key={item.id}>
        <div className="collection-title"><strong>{item.role}</strong><button type="button" aria-label={`Remove ${item.role}`} onClick={() => execute({ type: "experience.remove", itemId: item.id })}><Trash2 size={14} /></button></div>
        <BufferedField label="Role" value={item.role} maxLength={100} onCommit={(value) => execute({ type: "experience.update", itemId: item.id, field: "role", value })} />
        <BufferedField label="Organization" value={item.organization} maxLength={100} allowEmpty onCommit={(value) => execute({ type: "experience.update", itemId: item.id, field: "organization", value })} />
        <BufferedField label="Period" value={item.period} maxLength={80} allowEmpty onCommit={(value) => execute({ type: "experience.update", itemId: item.id, field: "period", value })} />
        <BufferedField label="Summary" value={item.summary} maxLength={500} multiline allowEmpty onCommit={(value) => execute({ type: "experience.update", itemId: item.id, field: "summary", value })} />
      </article>)}</section>}
      {activeSection === "skills" &&
      <section className="skill-editor" aria-labelledby="skill-editor-title">
        <div className="skill-editor-heading"><div><strong id="skill-editor-title">Featured skills</strong><small>{flat ? "Shown in your template’s capability layout." : "Shown as interactive nodes in the 3D scene."}</small></div><span>{document.skills.length}/8</span></div>
        <div className="skill-list">
          {document.skills.map((skill) => <div className="skill-row" key={skill.id}>
            <BufferedInput ariaLabel={`Edit ${skill.label}`} value={skill.label} maxLength={32} onCommit={(label) => execute({ type: "skill.update", skillId: skill.id, label })} />
            <label className="skill-level"><span>Level</span><select aria-label={`${skill.label} level`} value={skill.level} onChange={(event) => execute({ type: "skill.update", skillId: skill.id, level: Number(event.target.value) })}>{[1, 2, 3, 4, 5].map((level) => <option key={level}>{level}</option>)}</select></label>
            <button type="button" className="icon-action danger" aria-label={`Remove ${skill.label}`} onClick={() => execute({ type: "skill.remove", skillId: skill.id })}><Trash2 size={15} /></button>
          </div>)}
        </div>
        <div className="skill-add"><input aria-label="New skill" placeholder="Add another skill" value={newSkill} maxLength={32} onChange={(event) => setNewSkill(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && newSkill.trim()) { event.preventDefault(); execute({ type: "skill.add", label: newSkill }); setNewSkill(""); } }} /><button type="button" disabled={!newSkill.trim() || document.skills.length >= 8} onClick={() => { execute({ type: "skill.add", label: newSkill }); setNewSkill(""); }}><Plus size={15} />Add</button></div>
      </section>}
      {activeSection === "education" && <section className="collection-editor"><header><div><strong>Education</strong><small>{document.content.education.length}/8 entries</small></div><button type="button" disabled={document.content.education.length >= 8} onClick={() => execute({ type: "education.add" })}><Plus size={15} />Add</button></header>{document.content.education.map((item) => <article key={item.id}>
        <div className="collection-title"><strong>{item.credential}</strong><button type="button" aria-label={`Remove ${item.credential}`} onClick={() => execute({ type: "education.remove", itemId: item.id })}><Trash2 size={14} /></button></div>
        <BufferedField label="Credential" value={item.credential} maxLength={140} onCommit={(value) => execute({ type: "education.update", itemId: item.id, field: "credential", value })} />
        <BufferedField label="Institution" value={item.institution} maxLength={120} allowEmpty onCommit={(value) => execute({ type: "education.update", itemId: item.id, field: "institution", value })} />
        <BufferedField label="Period" value={item.period} maxLength={80} allowEmpty onCommit={(value) => execute({ type: "education.update", itemId: item.id, field: "period", value })} />
        <BufferedField label="Details" value={item.summary} maxLength={500} multiline allowEmpty onCommit={(value) => execute({ type: "education.update", itemId: item.id, field: "summary", value })} />
      </article>)}</section>}
      {activeSection === "pages" && <PublishingEditor key="site-pages" document={document} publishedDocument={publishedDocument} execute={execute} kind="page" canUploadMedia={canUploadMedia} selectedItemId={previewTarget?.itemId} onSelect={(itemId) => onPreviewTarget?.({ section: "site pages", itemId })} onPublishItem={onPublishItem} publishingItemId={publishingItemId} publishError={itemPublishError} canDirectPublish={canDirectPublish} />}

      {activeSection === "hero" && (
        <div className="space-y-5">
          {flat && (
            <>
              <HeadshotUploader document={document} execute={execute} enabled={canUploadMedia} />
              <InspectorSectionDivider />
            </>
          )}
          <InspectorFieldGroup label="Headline" hint="Single-string site or hero headline.">
            <BufferedInputField
              value={document.identity.name}
              maxLength={60}
              placeholder="Your Brand or Site Title"
              onCommit={(value) => execute({ type: "identity.set", field: "name", value })}
            />
          </InspectorFieldGroup>
          <InspectorFieldGroup label="Tagline / Role">
            <BufferedInputField
              value={document.identity.role}
              maxLength={80}
              placeholder="AI SEO & Automation Studio"
              onCommit={(value) => execute({ type: "identity.set", field: "role", value })}
            />
          </InspectorFieldGroup>
          <InspectorFieldGroup label="Subtitle" hint="Keep concise (1–2 lines) above the fold.">
            <BufferedInputField
              value={document.identity.intro}
              maxLength={220}
              multiline
              rows={2}
              placeholder="Describe what visitors can do on your website..."
              onCommit={(value) => execute({ type: "identity.set", field: "intro", value })}
            />
          </InspectorFieldGroup>
          <InspectorFieldGroup label="Primary CTA Label">
            <BufferedInputField
              value={document.content.contact.cta}
              maxLength={60}
              placeholder="Get Started"
              onCommit={(value) => execute({ type: "content.setContact", field: "cta", value })}
            />
          </InspectorFieldGroup>
          <InspectorFieldGroup label="Availability / Status Note">
            <BufferedInputField
              value={document.identity.availability}
              maxLength={80}
              placeholder="Free browser tools · Updated weekly"
              onCommit={(value) => execute({ type: "identity.set", field: "availability", value })}
            />
          </InspectorFieldGroup>
          {!flat && (
            <InspectorFieldGroup label="Hero Layout Alignment">
              <select
                value={document.design.heroAlignment}
                onChange={(e) => execute({ type: "design.setHeroAlignment", value: e.target.value as never })}
                className={INSPECTOR_INPUT_CLASS}
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </InspectorFieldGroup>
          )}
        </div>
      )}

      {activeSection === "about" && (
        <div className="space-y-5">
          <HeadshotUploader document={document} execute={execute} enabled={canUploadMedia} />
          <InspectorSectionDivider />
          <InspectorFieldGroup label="Heading">
            <BufferedInputField
              value={document.content.about.heading}
              maxLength={80}
              placeholder="About"
              onCommit={(value) => execute({ type: "content.setAbout", field: "heading", value })}
            />
          </InspectorFieldGroup>
          <InspectorFieldGroup label="Bio">
            <BufferedInputField
              value={document.content.about.body}
              maxLength={900}
              multiline
              rows={4}
              allowEmpty
              placeholder="Share your background, mission, and expertise..."
              onCommit={(value) => execute({ type: "content.setAbout", field: "body", value })}
            />
          </InspectorFieldGroup>

          <InspectorSectionDivider title="Key Highlights" />
          <div className="space-y-2">
            {document.skills.slice(0, 6).map((skill) => (
              <div key={skill.id} className="flex items-center gap-1.5">
                <BufferedInputField
                  ariaLabel={`Edit ${skill.label}`}
                  value={skill.label}
                  maxLength={32}
                  onCommit={(label) => execute({ type: "skill.update", skillId: skill.id, label })}
                />
                <button
                  type="button"
                  aria-label={`Remove ${skill.label}`}
                  onClick={() => execute({ type: "skill.remove", skillId: skill.id })}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-white/[0.06]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-1.5">
              <input
                aria-label="New highlight"
                placeholder="Add key highlight..."
                value={newSkill}
                maxLength={32}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newSkill.trim()) {
                    e.preventDefault();
                    execute({ type: "skill.add", label: newSkill });
                    setNewSkill("");
                  }
                }}
                className={INSPECTOR_INPUT_CLASS}
              />
              <button
                type="button"
                disabled={!newSkill.trim() || document.skills.length >= 8}
                onClick={() => {
                  execute({ type: "skill.add", label: newSkill });
                  setNewSkill("");
                }}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[11px] font-medium text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-40 dark:border-white/10 dark:text-slate-200"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
          </div>

          <InspectorSectionDivider />
          {document.publishing.pages.some((page) => page.slug === "about") ? (
            <button
              type="button"
              onClick={() => {
                const page = document.publishing.pages.find((entry) => entry.slug === "about");
                if (page) onPreviewTarget?.({ section: "site pages", itemId: page.id });
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-100"
            >
              Edit Full About Page →
            </button>
          ) : (
            <button
              type="button"
              onClick={() => execute({ type: "publishing.add", kind: "page", title: "About" })}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/15 dark:text-slate-200"
            >
              <Plus className="h-3.5 w-3.5" /> Create Full About Page
            </button>
          )}
        </div>
      )}

      {activeSection === "projects" && (
        <ProjectsToolsStudioEditor
          document={document}
          execute={execute}
          previewTarget={previewTarget}
          onPreviewTarget={onPreviewTarget}
          focusedToolId={focusedToolId}
          onFocusTool={setFocusedToolId}
        />
      )}

      {activeSection === "blog" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {document.publishing.posts.length}/24 posts
            </span>
            <button
              type="button"
              onClick={() => onPreviewTarget?.({ section: "blog posts", itemId: "__index__" })}
              className="text-[11px] font-medium text-[#3B5BDB] hover:underline dark:text-[#8BA3FF]"
            >
              Preview Listing →
            </button>
          </div>

          <div className="divide-y divide-slate-200/80 rounded-lg border border-slate-200 dark:divide-white/[0.07] dark:border-white/10">
            {document.publishing.posts.length === 0 ? (
              <p className="p-3 text-xs text-slate-500 dark:text-slate-400">
                No blog posts yet. Write your first post in Content Writer or add a draft below.
              </p>
            ) : (
              document.publishing.posts.map((post) => {
                const isPublished =
                  publishedDocument?.publishing.posts.some((p) => p.id === post.id) ||
                  post.status === "published";
                const isSelected = previewTarget?.itemId === post.id;
                return (
                  <div
                    key={post.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 transition-colors ${
                      isSelected ? "bg-[#3B5BDB]/8 dark:bg-[#4F6BFF]/10" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onPreviewTarget?.({ section: "blog posts", itemId: post.id });
                        setShowFullBlogEditor(true);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                        {post.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        /{post.slug} · {isPublished ? "Published" : "Draft"}
                      </p>
                    </button>
                    {onPublishItem && canDirectPublish ? (
                      <button
                        type="button"
                        disabled={publishingItemId === post.id}
                        onClick={() =>
                          onPublishItem("post", post.id, isPublished ? "draft" : "published")
                        }
                        title={isPublished ? "Set to draft" : "Publish post"}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                      >
                        {isPublished ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>

          <a
            href={writerBridgeHref}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3451C7] dark:bg-[#4F6BFF] dark:hover:bg-[#425DF0]"
          >
            <span>+ Write New Post in Content Writer</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setShowFullBlogEditor((v) => !v)}
            className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 py-1.5 text-[11px] font-medium text-slate-600 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:text-slate-300"
          >
            {showFullBlogEditor ? "Hide Post Details Editor" : "Edit Selected Post Details"}
          </button>

          {showFullBlogEditor && (
            <PublishingEditor
              key="blog-posts"
              document={document}
              publishedDocument={publishedDocument}
              execute={execute}
              kind="post"
              canUploadMedia={canUploadMedia}
              selectedItemId={previewTarget?.itemId}
              onSelect={(itemId) => onPreviewTarget?.({ section: "blog posts", itemId })}
              onPreviewListing={() => onPreviewTarget?.({ section: "blog posts", itemId: "__index__" })}
              onPublishItem={onPublishItem}
              publishingItemId={publishingItemId}
              publishError={itemPublishError}
              canDirectPublish={canDirectPublish}
              ensureSaved={ensureSaved}
              seededNotes={blogNotesSeed}
              publicSiteSlug={publicSiteSlug}
            />
          )}
        </div>
      )}

      {activeSection === "contact" && (
        <div className="space-y-5">
          <InspectorFieldGroup label="Contact Heading">
            <BufferedInputField
              value={document.content.contact.heading}
              maxLength={100}
              onCommit={(value) => execute({ type: "content.setContact", field: "heading", value })}
            />
          </InspectorFieldGroup>
          <InspectorFieldGroup label="Email">
            <BufferedInputField
              value={document.content.contact.email}
              maxLength={120}
              allowEmpty
              placeholder="hello@yourdomain.com"
              onCommit={(value) => execute({ type: "content.setContact", field: "email", value })}
            />
          </InspectorFieldGroup>
          <InspectorFieldGroup label="Location">
            <BufferedInputField
              value={document.content.contact.location}
              maxLength={100}
              allowEmpty
              placeholder="Remote · Worldwide"
              onCommit={(value) => execute({ type: "content.setContact", field: "location", value })}
            />
          </InspectorFieldGroup>
          <InspectorFieldGroup label="Button Label">
            <BufferedInputField
              value={document.content.contact.cta}
              maxLength={60}
              onCommit={(value) => execute({ type: "content.setContact", field: "cta", value })}
            />
          </InspectorFieldGroup>

          <InspectorSectionDivider title="Social Links" />
          <SocialLinksEditor document={document} execute={execute} />
        </div>
      )}

      {activeSection === "theme" && (
        <div className="space-y-5">
          <div
            role="tablist"
            aria-label="Design and theme settings"
            className="grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-white/10 dark:bg-[#0F1116]"
          >
            {(
              [
                { id: "palette", label: "Palette & Mode" },
                { id: "typography", label: "Typography" },
              ] as const
            ).map((tab) => {
              const active = themeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setThemeSubTab(tab.id)}
                  className={`rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-white text-slate-900 shadow-xs dark:bg-[#1E232E] dark:text-white"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {themeSubTab === "palette" && (
            <div className="space-y-4">
              <InspectorFieldGroup label="Brand Accent">
                <select
                  value={document.design.accent}
                  onChange={(e) => execute({ type: "design.setAccent", value: e.target.value as never })}
                  className={INSPECTOR_INPUT_CLASS}
                >
                  {accentOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt[0].toUpperCase() + opt.slice(1)}
                    </option>
                  ))}
                </select>
              </InspectorFieldGroup>

              {!flat && (
                <InspectorFieldGroup label="Background Surface">
                  <select
                    value={document.design.background}
                    onChange={(e) => execute({ type: "design.setBackground", value: e.target.value as never })}
                    className={INSPECTOR_INPUT_CLASS}
                  >
                    {backgroundOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt[0].toUpperCase() + opt.slice(1)}
                      </option>
                    ))}
                  </select>
                </InspectorFieldGroup>
              )}

              <InspectorSectionDivider />
              <div className="space-y-2">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Locked Template: <strong className="text-slate-800 dark:text-slate-200">{activeTemplate.name}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => execute({ type: "design.applyTemplateDefaults", value: document.design.template })}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Load Template Defaults
                </button>
              </div>
            </div>
          )}

          {themeSubTab === "typography" && (
            <div className="space-y-4">
              <InspectorFieldGroup label="Hero Alignment">
                <select
                  value={document.design.heroAlignment}
                  onChange={(e) => execute({ type: "design.setHeroAlignment", value: e.target.value as never })}
                  className={INSPECTOR_INPUT_CLASS}
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </InspectorFieldGroup>
              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Typography tokens (display scale, body measure, and contrast ratios) are locked to your active template ({activeTemplate.name}) so headings and cards remain balanced across desktop and mobile.
              </p>
            </div>
          )}
        </div>
      )}
    </TemplateAwareInspectorShell>
  );
}

function BufferedInputField({
  value,
  maxLength,
  multiline = false,
  rows = 3,
  allowEmpty = false,
  placeholder,
  ariaLabel,
  onCommit,
}: {
  value: string;
  maxLength: number;
  multiline?: boolean;
  rows?: number;
  allowEmpty?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  onCommit: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (draft.trim() === value || (!allowEmpty && !draft.trim())) return;
    const timer = window.setTimeout(() => onCommit(draft.trim()), 700);
    return () => window.clearTimeout(timer);
  }, [allowEmpty, draft, onCommit, value]);

  const commit = () => {
    const next = draft.trim();
    setDraft(next);
    if (!allowEmpty && !next) setDraft(value);
    else if (next !== value) onCommit(next);
  };

  if (multiline) {
    return (
      <textarea
        aria-label={ariaLabel}
        value={draft}
        maxLength={maxLength}
        rows={rows}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        className={INSPECTOR_TEXTAREA_CLASS}
      />
    );
  }

  return (
    <input
      aria-label={ariaLabel}
      value={draft}
      maxLength={maxLength}
      placeholder={placeholder}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      className={INSPECTOR_INPUT_CLASS}
    />
  );
}

const SOCIAL_LABELS: Record<(typeof socialPlatformOptions)[number], string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  x: "X",
  youtube: "YouTube",
  reddit: "Reddit",
  quora: "Quora",
  website: "Custom URL",
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  medium: "Medium",
  pinterest: "Pinterest",
};

function SocialLinksEditor({ document, execute }: { document: SiteDocument; execute: (command: SiteCommand) => void }) {
  const [platform, setPlatform] = useState<(typeof socialPlatformOptions)[number]>("linkedin");
  const [url, setUrl] = useState("");
  const validUrl = /^https?:\/\/[^\s]+$/i.test(url.trim());
  const add = () => {
    if (!validUrl) return;
    execute({ type: "social.add", platform, url: url.trim() });
    setUrl("");
  };
  const orderedOptions: (typeof socialPlatformOptions)[number][] = [
    "github",
    "linkedin",
    "x",
    "youtube",
    "reddit",
    "quora",
    "website",
    "instagram",
    "facebook",
    "medium",
    "pinterest",
    "tiktok",
  ];

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {document.content.contact.socials.map((item) => (
          <div key={item.id} className="flex items-center gap-1.5">
            <select
              aria-label="Social platform"
              value={item.platform}
              onChange={(event) =>
                execute({
                  type: "social.update",
                  itemId: item.id,
                  platform: event.target.value as typeof item.platform,
                })
              }
              className={`${INSPECTOR_INPUT_CLASS} w-24 shrink-0`}
            >
              {orderedOptions.map((option) => (
                <option key={option} value={option}>
                  {SOCIAL_LABELS[option]}
                </option>
              ))}
            </select>
            <BufferedInputField
              ariaLabel={`${item.platform} URL`}
              value={item.url}
              maxLength={300}
              onCommit={(value) => {
                if (/^https?:\/\/[^\s]+$/i.test(value)) {
                  execute({ type: "social.update", itemId: item.id, url: value });
                }
              }}
            />
            <button
              type="button"
              aria-label={`Remove ${item.platform} link`}
              onClick={() => execute({ type: "social.remove", itemId: item.id })}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-white/[0.06]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1.5">
        <select
          aria-label="New social platform"
          value={platform}
          onChange={(event) => setPlatform(event.target.value as typeof platform)}
          className={`${INSPECTOR_INPUT_CLASS} w-24 shrink-0`}
        >
          {orderedOptions.map((option) => (
            <option key={option} value={option}>
              {SOCIAL_LABELS[option]}
            </option>
          ))}
        </select>
        <ToolUrlInput
          aria-label="Social profile URL"
          type="url"
          placeholder="https://…"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
          className={INSPECTOR_INPUT_CLASS}
        />
        <button
          type="button"
          disabled={!validUrl || document.content.contact.socials.length >= 10}
          onClick={add}
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[11px] font-medium text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-40 dark:border-white/10 dark:text-slate-200"
        >
          <Plus className="h-3 w-3" /> Add
        </button>
      </div>
      {url && !validUrl && (
        <p className="text-[11px] text-rose-500">Use a complete URL beginning with https:// or http://.</p>
      )}
    </div>
  );
}

function OpportunityEditor({ document, execute }: { document: SiteDocument; execute: (command: SiteCommand) => void }) {
  const variant = document.opportunity;
  if (variant.status === "canonical") return <section className="opportunity-editor"><header><div><strong>Opportunity versions</strong><small>Start from this approved canonical portfolio, then tailor a separate reviewable version.</small></div></header><p className="guardrail-note">Opportunity variants are created from <strong>My projects</strong>. They preserve this portfolio as the source of truth and can be published to their own URL only after your review.</p><button type="button" className="secondary-action" onClick={() => window.location.assign("/do-it-ai")}>Open My projects</button></section>;
  const selected = new Set(variant.includedProjectIds);
  const review = reviewOpportunity(document);
  const toggleProject = (id: string) => {
    const next = selected.has(id) ? [...selected].filter((item) => item !== id) : [...selected, id];
    execute({ type: "opportunity.setIncludedProjects", projectIds: next });
  };
  return <section className="opportunity-editor"><header><div><strong>Opportunity version</strong><small>Source revision {variant.sourceRevision ?? "—"} · changes stay isolated until you publish this variant.</small></div><em>{variant.status}</em></header><BufferedField label="Opportunity title" value={variant.title} maxLength={120} onCommit={(value) => execute({ type: "opportunity.set", field: "title", value })} /><BufferedField label="Audience" value={variant.audience} maxLength={160} allowEmpty onCommit={(value) => execute({ type: "opportunity.set", field: "audience", value })} /><BufferedField label="Brief" value={variant.brief} maxLength={2400} multiline onCommit={(value) => execute({ type: "opportunity.set", field: "brief", value })} /><section className="opportunity-review" aria-label="Opportunity review"><header><div><strong>Review before publishing</strong><small>Only this independent version changes; the canonical portfolio remains untouched.</small></div><em className={review.ready ? "ready" : ""}>{review.ready ? "Ready" : "Incomplete"}</em></header><ul>{review.checks.map((check) => <li key={check.label} className={check.complete ? "complete" : ""}><span aria-hidden="true">{check.complete ? "✓" : ""}</span>{check.label}</li>)}</ul>{review.sourceAvailable ? <div className="opportunity-diff"><strong>Difference from source</strong>{review.changes.map((change) => <p key={change}>{change}</p>)}</div> : <p className="opportunity-legacy-note">This older variant has no source snapshot. Its approval checklist still applies; create a new variant for a complete source comparison.</p>}</section><Field label="Review status"><select value={variant.status} onChange={(event) => execute({ type: "opportunity.setStatus", status: event.target.value as "draft" | "review" | "published" | "archived" })}><option value="draft">Draft</option><option value="review" disabled={!review.ready}>Ready for review</option><option value="published">Published</option><option value="archived">Archived</option></select></Field><Field label="Share visibility"><select value={variant.visibility} onChange={(event) => execute({ type: "opportunity.setVisibility", visibility: event.target.value as "private" | "shared" | "public" })}><option value="private">Private</option><option value="shared">Shareable after publishing</option><option value="public">Public after publishing</option></select></Field><div className="opportunity-projects"><strong>Evidence to feature</strong><small>Select only existing approved case studies. This does not delete projects from the canonical portfolio.</small>{document.content.projects.map((project) => <label key={project.id}><input type="checkbox" checked={selected.has(project.id)} onChange={() => toggleProject(project.id)} />{project.title}</label>)}</div><BufferedField label="Owner approval notes" value={variant.approvalNotes} maxLength={1200} multiline allowEmpty onCommit={(value) => execute({ type: "opportunity.set", field: "approvalNotes", value })} /><p className="guardrail-note">The agent may propose copy and ordering, but only your approved portfolio evidence is available to this version. Publishing remains an explicit owner action.</p></section>;
}

function PageStructureEditor({ document, execute }: { document: SiteDocument; execute: (command: SiteCommand) => void }) {
  const [dragging, setDragging] = useState<PortfolioSection | null>(null);
  const [over, setOver] = useState<PortfolioSection | null>(null);
  const longPress = useRef<number | null>(null);
  const finish = (target = over) => {
    if (dragging && target) execute({ type: "section.moveTo", section: dragging, targetIndex: document.content.order.indexOf(target) });
    setDragging(null); setOver(null);
    if (longPress.current) window.clearTimeout(longPress.current);
    longPress.current = null;
  };
  return <section className="section-manager"><p>Drag sections into the order you want. Arrow controls remain available for keyboard users.</p>{document.content.order.map((section, index) => <div key={section} data-section={section} className={`${dragging === section ? "dragging" : ""} ${over === section ? "drop-target" : ""}`} draggable onDragStart={(event) => { setDragging(section); event.dataTransfer.effectAllowed = "move"; }} onDragOver={(event) => { event.preventDefault(); setOver(section); }} onDrop={(event) => { event.preventDefault(); finish(section); }} onDragEnd={() => finish(null)}>
    <button type="button" className="section-drag-handle" aria-label={`Drag ${section} to reorder`} onPointerDown={(event) => { if (event.pointerType === "mouse") return; longPress.current = window.setTimeout(() => setDragging(section), 350); }} onPointerMove={(event) => { if (!dragging || event.pointerType === "mouse") return; const target = globalThis.document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-section]")?.dataset.section as PortfolioSection | undefined; if (target) setOver(target); }} onPointerUp={() => finish()} onPointerCancel={() => finish(null)}><GripVertical size={15} /></button>
    <span>{section}</span><button type="button" disabled={index === 0} aria-label={`Move ${section} up`} onClick={() => execute({ type: "section.move", section, direction: "up" })}><ArrowUp size={14} /></button><button type="button" disabled={index === document.content.order.length - 1} aria-label={`Move ${section} down`} onClick={() => execute({ type: "section.move", section, direction: "down" })}><ArrowDown size={14} /></button><button type="button" aria-label={`${document.content.visibility[section] ? "Hide" : "Show"} ${section}`} onClick={() => execute({ type: "section.setVisible", section, value: !document.content.visibility[section] })}>{document.content.visibility[section] ? <Eye size={14} /> : <EyeOff size={14} />}</button>
  </div>)}</section>;
}

function MediaLibrary({ document, execute, enabled }: { document: SiteDocument; execute: (command: SiteCommand) => void; enabled: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [alt, setAlt] = useState("");
  async function upload(file: File) {
    if (document.media.assets.length >= 24) return setError("The media library is full. Remove an unused image first.");
    setBusy(true); setError("");
    const generatedAlt = deriveImageAlt(file.name, alt);
    const data = new FormData(); data.set("image", file); data.set("alt", generatedAlt);
    try {
      const response = await authorizedWebsiteFetch(`/api/projects/${document.projectId}/media`, { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) return setError(result.error ?? "Could not upload this image.");
      execute({ type: "media.addAsset", asset: result.asset }); setAlt("");
    } catch { setError("The image upload was interrupted."); }
    finally { setBusy(false); }
  }
  return <section className="media-library-editor"><header><div><strong>Reusable media library</strong><small>{document.media.assets.length}/24 images · JPG, PNG, or WebP · 3 MB each</small></div></header>
    {enabled ? <><div className="media-upload-box"><input aria-label="Image alternative text" placeholder="Optional now—review after upload" value={alt} maxLength={180} onChange={(event) => setAlt(event.target.value)} /><label className="headshot-upload"><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy || document.media.assets.length >= 24} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); event.currentTarget.value = ""; }} />{busy ? "Uploading…" : document.media.assets.length >= 24 ? "Library full" : "Upload image"}</label></div><small className="upload-help">Alternative text is optional before upload and editable afterward.</small></> : <p className="guardrail-note">Save this portfolio to your account before uploading project images.</p>}
    {error && <p className="form-message">{error}</p>}
    <div className="media-library-grid">{document.media.assets.map((asset) => <article key={asset.id}><div><Image src={asset.url} alt={asset.alt} fill sizes="120px" unoptimized /></div><BufferedField label="Alternative text" value={asset.alt} maxLength={180} onCommit={(value) => execute({ type: "media.updateAsset", mediaId: asset.id, alt: value })} /><button type="button" className="danger-action" onClick={() => execute({ type: "media.removeAsset", mediaId: asset.id })}><Trash2 size={14} />Remove from library</button></article>)}</div>
  </section>;
}

function ProjectGallery({ project, document, execute }: { project: SiteDocument["content"]["projects"][number]; document: SiteDocument; execute: (command: SiteCommand) => void }) {
  return <div className="project-gallery-editor"><strong>Case-study gallery</strong><small>Upload directly from the Media library section or select up to eight existing images here.</small>{document.media.assets.length ? <div>{document.media.assets.map((asset) => { const selected = project.mediaIds.includes(asset.id); return <label key={asset.id} className={selected ? "selected" : ""}><Image src={asset.url} alt="" fill sizes="72px" unoptimized /><input type="checkbox" checked={selected} disabled={!selected && project.mediaIds.length >= 8} onChange={() => execute({ type: selected ? "project.detachMedia" : "project.attachMedia", itemId: project.id, mediaId: asset.id })} /><span>{asset.alt}</span></label>; })}</div> : <p>No images uploaded yet. Use Content → Media library, then return here to attach them.</p>}</div>;
}

function HeadshotUploader({ document, execute, enabled }: { document: SiteDocument; execute: (command: SiteCommand) => void; enabled: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function upload(file: File) {
    setBusy(true); setError("");
    const data = new FormData(); data.set("headshot", file);
    try {
      const response = await authorizedWebsiteFetch(`/api/projects/${document.projectId}/headshot`, { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) return setError(result.error ?? "Could not upload the headshot.");
      execute({ type: "media.setHeadshot", url: result.url, alt: `${document.identity.name} headshot` });
    } catch { setError("The headshot upload was interrupted."); }
    finally { setBusy(false); }
  }
  return <section className="headshot-editor"><div className="headshot-preview">{document.media.headshotUrl ? <Image src={document.media.headshotUrl} alt={document.media.headshotAlt || `${document.identity.name} headshot`} fill sizes="(max-width: 700px) 130px, 320px" unoptimized /> : <span>{initials(document.identity.name)}</span>}</div><div><strong>Profile portrait</strong><small>JPG, PNG, or WebP · maximum 3 MB</small>{enabled ? <label className="headshot-upload"><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); }} />{busy ? "Uploading…" : document.media.headshotUrl ? "Replace image" : "Upload image"}</label> : <small>Save this portfolio to your account before uploading media.</small>}{document.media.headshotUrl && <><BufferedField label="Portrait alternative text" value={document.media.headshotAlt} maxLength={160} allowEmpty onCommit={(alt) => execute({ type: "media.setHeadshot", url: document.media.headshotUrl, alt })} /><button type="button" onClick={() => execute({ type: "media.setHeadshot", url: "", alt: "" })}>Remove</button></>}{error && <em>{error}</em>}</div></section>;
}

function initials(name: string) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "VF"; }

function BufferedInput({ value, maxLength, onCommit, ariaLabel }: { value: string; maxLength: number; onCommit: (value: string) => void; ariaLabel: string }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (draft.trim() === value || !draft.trim()) return;
    const timer = window.setTimeout(() => onCommit(draft.trim()), 700);
    return () => window.clearTimeout(timer);
  }, [draft, onCommit, value]);
  const commit = () => { const next = draft.trim(); if (!next) setDraft(value); else if (next !== value) onCommit(next); };
  return <input aria-label={ariaLabel} value={draft} maxLength={maxLength} onChange={(event) => setDraft(event.target.value)} onBlur={commit} />;
}

function ProjectsToolsStudioEditor({
  document,
  execute,
  previewTarget,
  onPreviewTarget,
  focusedToolId,
  onFocusTool,
}: {
  document: SiteDocument;
  execute: (command: SiteCommand) => void;
  previewTarget?: PreviewTarget;
  onPreviewTarget?: (target: PreviewTarget) => void;
  focusedToolId: string | null;
  onFocusTool: (id: string | null) => void;
}) {
  const isSingleTool = document.design.template === "micro-saas-launchpad";
  const projects = document.content.projects;
  const [catalogOpen, setCatalogOpen] = useState(false);

  const activeItem = focusedToolId
    ? projects.find((p) => p.id === focusedToolId) ?? null
    : null;

  if (activeItem) {
    const resolvedCatalogSlug = resolveCatalogToolSlug(activeItem);
    const catalogTool = getCatalogToolBySlug(resolvedCatalogSlug);
    const manifestEntry = getTransferredToolManifestEntry(resolvedCatalogSlug);
    const isUpdateAvailable = Boolean(
      manifestEntry && activeItem.installedToolVersion !== manifestEntry.versionLabel,
    );

    const v2Value: V2ToolPageConfig = {
      h1Title: activeItem.title ?? "",
      subtitle: activeItem.summary ?? "",
      slug: activeItem.caseStudySlug ?? "",
      seoMetaTitle: activeItem.metaTitle ?? "",
      seoMetaDescription: activeItem.metaDescription ?? "",
      primaryCtaLabel: activeItem.customCtaLabel ?? "",
      defaultInputPlaceholder: activeItem.defaultInput ?? "",
      samplePresets: (activeItem.heroHighlights ?? []).slice(0, 3),
      privacyNote: activeItem.inputLabel ?? "",
      faqs: activeItem.customFaqs ?? [],
    };

    const handleV2Change = (next: V2ToolPageConfig) => {
      if (next.h1Title !== v2Value.h1Title) {
        execute({ type: "project.update", itemId: activeItem.id, field: "title", value: next.h1Title });
      }
      if (next.subtitle !== v2Value.subtitle) {
        execute({ type: "project.update", itemId: activeItem.id, field: "summary", value: next.subtitle });
      }
      if (next.slug !== v2Value.slug) {
        execute({
          type: "project.update",
          itemId: activeItem.id,
          field: "caseStudySlug",
          value: normalizePublishingSlug(next.slug),
        });
      }
      if (next.seoMetaTitle !== v2Value.seoMetaTitle) {
        execute({ type: "project.update", itemId: activeItem.id, field: "metaTitle", value: next.seoMetaTitle });
      }
      if (next.seoMetaDescription !== v2Value.seoMetaDescription) {
        execute({
          type: "project.update",
          itemId: activeItem.id,
          field: "metaDescription",
          value: next.seoMetaDescription,
        });
      }
      if (next.primaryCtaLabel !== v2Value.primaryCtaLabel) {
        execute({
          type: "project.update",
          itemId: activeItem.id,
          field: "customCtaLabel",
          value: next.primaryCtaLabel,
        });
      }
      if (next.defaultInputPlaceholder !== v2Value.defaultInputPlaceholder) {
        execute({
          type: "project.update",
          itemId: activeItem.id,
          field: "defaultInput",
          value: next.defaultInputPlaceholder,
        });
      }
      if (JSON.stringify(next.samplePresets) !== JSON.stringify(v2Value.samplePresets)) {
        execute({
          type: "project.update",
          itemId: activeItem.id,
          field: "heroHighlights",
          value: next.samplePresets.slice(0, 3),
        });
      }
      if (next.privacyNote !== v2Value.privacyNote) {
        execute({
          type: "project.update",
          itemId: activeItem.id,
          field: "inputLabel",
          value: next.privacyNote,
        });
      }
      if (JSON.stringify(next.faqs) !== JSON.stringify(v2Value.faqs)) {
        execute({
          type: "project.update",
          itemId: activeItem.id,
          field: "customFaqs",
          value: next.faqs,
        });
      }
    };

    return (
      <div className="space-y-4">
        {resolvedCatalogSlug && manifestEntry && isUpdateAvailable ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-700 dark:text-amber-300">
            <span>Update {manifestEntry.versionLabel} available</span>
            <button
              type="button"
              onClick={() =>
                execute({
                  type: "project.syncCatalogToolVersion",
                  itemId: activeItem.id,
                  versionLabel: manifestEntry.versionLabel,
                  metaTitle: manifestEntry.metaTitle,
                  metaDescription: manifestEntry.metaDescription,
                  title: catalogTool?.name,
                  summary: catalogTool?.description,
                  overwriteCustomCopy: false,
                })
              }
              className="font-semibold underline"
            >
              Sync
            </button>
          </div>
        ) : null}

        <V2ToolPageInspectorFields value={v2Value} onChange={handleV2Change} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {isSingleTool ? "Flagship Tool" : `${projects.length}/8 installed`}
        </span>
      </div>

      <div className="divide-y divide-slate-200/80 rounded-lg border border-slate-200 dark:divide-white/[0.07] dark:border-white/10">
        {projects.map((item, index) => {
          const itemCatalogSlug = resolveCatalogToolSlug(item);
          return (
            <div key={item.id} className="flex items-center justify-between gap-2 px-3 py-2.5">
              <button
                type="button"
                onClick={() => {
                  onFocusTool(item.id);
                  onPreviewTarget?.({
                    section: "projects",
                    itemId: item.id,
                    property: previewTarget?.property,
                  });
                }}
                className="min-w-0 flex-1 text-left"
              >
                <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  /{item.caseStudySlug || item.id}
                  {itemCatalogSlug ? " · Catalog" : " · Custom"}
                </p>
              </button>

              <div className="flex shrink-0 items-center gap-1">
                {!isSingleTool && (
                  <>
                    <button
                      type="button"
                      disabled={index === 0}
                      aria-label={`Move ${item.title} up`}
                      onClick={() => execute({ type: "project.move", itemId: item.id, direction: "up" })}
                      className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={index === projects.length - 1}
                      aria-label={`Move ${item.title} down`}
                      onClick={() => execute({ type: "project.move", itemId: item.id, direction: "down" })}
                      className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-white/[0.06] dark:hover:text-slate-200"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => execute({ type: "project.remove", itemId: item.id })}
                      className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-white/[0.06]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onFocusTool(item.id);
                    onPreviewTarget?.({
                      section: "projects",
                      itemId: item.id,
                      property: previewTarget?.property,
                    });
                  }}
                  className="ml-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] dark:border-white/10 dark:text-slate-200"
                >
                  Edit →
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={() => setCatalogOpen((v) => !v)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#3B5BDB] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#3451C7] dark:bg-[#4F6BFF] dark:hover:bg-[#425DF0]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{catalogOpen ? "Close Catalog" : "Add from 126+ Catalog"}</span>
        </button>

        {!isSingleTool && (
          <button
            type="button"
            disabled={projects.length >= 8}
            onClick={() => execute({ type: "project.add" })}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-700 hover:border-[#3B5BDB] hover:text-[#3B5BDB] disabled:opacity-40 dark:border-white/10 dark:text-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Custom Tool</span>
          </button>
        )}
      </div>

      {catalogOpen ? (
        <div className="pt-2">
          <CatalogToolInstaller document={document} execute={execute} />
        </div>
      ) : null}
    </div>
  );
}

function BufferedField({ label, value, maxLength, multiline = false, allowEmpty = false, placeholder, onCommit }: { label: string; value: string; maxLength: number; multiline?: boolean; allowEmpty?: boolean; placeholder?: string; onCommit: (value: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (draft.trim() === value || (!allowEmpty && !draft.trim())) return;
    const timer = window.setTimeout(() => onCommit(draft.trim()), 700);
    return () => window.clearTimeout(timer);
  }, [allowEmpty, draft, onCommit, value]);
  const commit = () => { const next = label.toLowerCase().includes("slug") ? normalizePublishingSlug(draft) : draft.trim(); setDraft(next); if (!allowEmpty && !next) setDraft(value); else if (next !== value) onCommit(next); };
  return <Field label={label}>{multiline ? <textarea value={draft} maxLength={maxLength} rows={4} placeholder={placeholder} onChange={(event) => setDraft(event.target.value)} onBlur={commit} /> : <input value={draft} maxLength={maxLength} placeholder={placeholder} onChange={(event) => setDraft(event.target.value)} onBlur={commit} />}</Field>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="field"><span>{label}</span>{children}</label>; }
function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) { return <Field label={label}><select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option}>{option}</option>)}</select></Field>; }
