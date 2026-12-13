"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Award, Plus, Trash2, Upload, X, RefreshCw } from "lucide-react";
import { useStudioQuota } from "@/lib/billing/use-studio-quota";
import { id, makeSection, workspace } from "./model";
import type { Project } from "./types";
import { BrandVoiceDnaCard } from "./competitor-tools/BrandVoiceDnaCard";
import type { BrandVoiceProfile as DnaVoiceProfile } from "./competitor-tools/brand-voice-dna";
import s from "./workspace.module.css";

export function BriefSettingsModal({
  open,
  project,
  studioWebsiteLocked,
  sourceUrl,
  importVoiceSample,
  sourceBusy,
  onChangeSourceUrl,
  onAddSource,
  onClose,
  onPatchProject,
  onPatchWorkspace,
  onEditSectionTitle,
  onTriggerLogoUpload,
  onRebuildPlan,
  onDraftMissing,
  busy,
}: {
  open: boolean;
  project: Project;
  studioWebsiteLocked?: boolean;
  sourceUrl: string;
  importVoiceSample?: boolean;
  sourceBusy: boolean;
  onChangeSourceUrl: (v: string) => void;
  onAddSource: () => void;
  onClose: () => void;
  onPatchProject: (patch: Partial<Project>) => void;
  onPatchWorkspace: (patch: Partial<ReturnType<typeof workspace>>) => void;
  onEditSectionTitle: (sid: string, title: string) => void;
  onTriggerLogoUpload: () => void;
  onRebuildPlan: () => void;
  onDraftMissing: () => void;
  busy: boolean;
}) {
  const [activeVoiceId, setActiveVoiceId] = useState<string | null>(null);
  const liveQuota = useStudioQuota();
  if (!open || typeof document === "undefined") return null;
  const w = workspace(project);
  const maxPlanWords = liveQuota.policy.limits.articleWordsMax;
  const maxPlanSections = liveQuota.policy.limits.maxArticleSections;

  const handleSelectBrandVoice = (profile: DnaVoiceProfile | null) => {
    setActiveVoiceId(profile?.id ?? null);
    const cleanedBrief = project.rawUserBriefOrSourceText
      .replace(/\n?\[Brand Voice DNA\]:[^\n]*/g, "")
      .trim();

    if (!profile) {
      onPatchWorkspace({ brandVoiceOverride: undefined });
      onPatchProject({ rawUserBriefOrSourceText: cleanedBrief });
      return;
    }

    const nextBrief = cleanedBrief
      ? `${cleanedBrief}\n[Brand Voice DNA]: ${profile.promptDirective}`
      : `[Brand Voice DNA]: ${profile.promptDirective}`;

    onPatchWorkspace({
      brandVoiceOverride: {
        voiceSummary: `${profile.name}: ${profile.toneDescriptors.join(", ")} (${profile.pov}, ${profile.sentenceRhythm}, avg ${profile.avgWordsPerSentence}w/sentence)`,
        pointOfView: profile.pov,
        sentenceRhythm: profile.sentenceRhythm,
        avoidPhrases: profile.avoidCliches,
      },
    });
    onPatchProject({ rawUserBriefOrSourceText: nextBrief });
  };

  return createPortal(
    <div
      className={s.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label="Edit article brief, outline, brand and references"
    >
      <div className={`${s.modal} ${s.briefModal}`}>
        <div className={s.modalHeader}>
          <div>
            <p className={s.eyebrow}>Article Setup &amp; Outline Editor</p>
            <h2>Brief, Outline Sections, Brand &amp; References</h2>
          </div>
          <button type="button" aria-label="Close modal" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={s.briefModalBody}>
          <div className={s.formStack}>
            <label className={s.label} htmlFor="modal-brief-textarea">
              Article Brief / Prompt Instructions
            </label>
            <textarea
              id="modal-brief-textarea"
              className={s.area}
              rows={5}
              value={project.rawUserBriefOrSourceText}
              onChange={(e) =>
                onPatchProject({ rawUserBriefOrSourceText: e.target.value })
              }
            />

            <div className={s.briefModalSectionBlock}>
              <strong className="inline-flex items-center gap-1.5">
                <Award size={14} aria-hidden />
                Author Prompt &amp; Human Edge (Any Language · +E-E-A-T)
              </strong>
              <textarea
                aria-label="Author Prompt and First-Hand Insights"
                className={s.area}
                rows={2}
                value={w.humanEdge?.personalTake || ""}
                onChange={(e) =>
                  onPatchWorkspace({
                    humanEdge: {
                      ...(w.humanEdge || {}),
                      personalTake: e.target.value,
                    },
                  })
                }
                placeholder="Write custom directives, hook rules, competitor focus, or first-hand insights in any language…"
              />
              <input
                aria-label="Original Proof or Real Example"
                className={s.input}
                value={w.humanEdge?.realProofNote || ""}
                onChange={(e) =>
                  onPatchWorkspace({
                    humanEdge: {
                      ...(w.humanEdge || {}),
                      realProofNote: e.target.value,
                    },
                  })
                }
                placeholder="Optional real metric, case study, or proof point"
              />
            </div>

            <div className={s.onboardingGrid2}>
              {!studioWebsiteLocked && <div>
                <label className={s.label} htmlFor="modal-website-input">
                  Website URL (for Internal Links)
                </label>
                <input
                  id="modal-website-input"
                  className={s.input}
                  value={project.brandSiteUrl}
                  onChange={(e) =>
                    onPatchProject({ brandSiteUrl: e.target.value })
                  }
                  placeholder="https://yoursite.com"
                />
              </div>}
              <div>
                <label className={s.label} htmlFor="modal-keyword-input">
                  Focus SEO Keyword
                </label>
                <input
                  id="modal-keyword-input"
                  className={s.input}
                  value={project.keywordCluster.primaryKeyword}
                  onChange={(e) =>
                    onPatchProject({
                      keywordCluster: {
                        ...project.keywordCluster,
                        primaryKeyword: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className={s.label} htmlFor="modal-audience-input">
                  Target Audience
                </label>
                <input
                  id="modal-audience-input"
                  className={s.input}
                  value={project.keywordCluster.targetAudience}
                  onChange={(e) =>
                    onPatchProject({
                      keywordCluster: {
                        ...project.keywordCluster,
                        targetAudience: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className={s.label} htmlFor="modal-tone-input">
                  Tone &amp; Length Mode
                </label>
                <div className={s.onboardingGrid2}>
                  <select
                    id="modal-tone-input"
                    className={s.input}
                    value={
                      w.toneMode === "custom"
                        ? project.keywordCluster.toneOfVoice
                        : "auto"
                    }
                    onChange={(e) => {
                      if (e.target.value === "auto") {
                        onPatchWorkspace({ toneMode: "auto" });
                      } else {
                        onPatchWorkspace({ toneMode: "custom" });
                        onPatchProject({
                          keywordCluster: {
                            ...project.keywordCluster,
                            toneOfVoice: e.target.value as Project["keywordCluster"]["toneOfVoice"],
                          },
                        });
                      }
                    }}
                  >
                    <option value="auto">Auto (Matched to niche &amp; intent)</option>
                    <option value="Authoritative & Human">Authoritative &amp; Human</option>
                    <option value="Conversational First-Person">Conversational First-Person</option>
                    <option value="Technical & Data-Driven">Technical &amp; Data-Driven</option>
                    <option value="Executive B2B">Executive B2B</option>
                  </select>
                  <select
                    aria-label="Target length mode"
                    className={s.input}
                    value={w.lengthMode === "custom" ? String(w.targetWords) : "auto"}
                    onChange={(e) => {
                      if (e.target.value === "auto") {
                        onPatchWorkspace({ lengthMode: "auto" });
                      } else {
                        onPatchWorkspace({
                          lengthMode: "custom",
                          targetWords: Number(e.target.value) || 1600,
                        });
                      }
                    }}
                  >
                    <option value="auto">
                      Auto ({liveQuota.policy.label}: up to {maxPlanWords.toLocaleString()}w · {maxPlanSections} sections)
                    </option>
                    <option value="900">Short (~900w)</option>
                    <option value="1150">Focused (~1,150w · Free max)</option>
                    <option value="1800" disabled={maxPlanWords < 1800}>
                      Standard (~1,800w){maxPlanWords < 1800 ? " — Starter+" : ""}
                    </option>
                    <option value="2600" disabled={maxPlanWords < 2600}>
                      Deep Pillar (~2,600w){maxPlanWords < 2600 ? " — Pro+" : ""}
                    </option>
                    <option value="3400" disabled={maxPlanWords < 3400}>
                      Authority Pillar (~3,400w){maxPlanWords < 3400 ? " — Pro+" : ""}
                    </option>
                    <option value="4200" disabled={maxPlanWords < 4200}>
                      Flagship Guide (~4,200w){maxPlanWords < 4200 ? " — Agency" : ""}
                    </option>
                  </select>
                </div>
              </div>
              <div>
                <label className={s.label} htmlFor="modal-lang-input">
                  Output Language
                </label>
                <input
                  id="modal-lang-input"
                  className={s.input}
                  aria-label="Language"
                  value={w.language}
                  onChange={(e) =>
                    onPatchWorkspace({ language: e.target.value })
                  }
                />
              </div>
            </div>

            <BrandVoiceDnaCard
              activeVoiceId={activeVoiceId}
              onSelectVoice={handleSelectBrandVoice}
              className="mt-2"
            />

            <div className={s.briefModalSectionBlock}>
              <div className={s.seoBlockHeader}>
                <strong>
                  Outline H2 Sections ({project.sections.length}/{maxPlanSections} max on {liveQuota.policy.label})
                </strong>
                <div className={s.inlineBtnRow}>
                  <button
                    type="button"
                    className={s.inlineToggleBtn}
                    disabled={busy || project.sections.length >= maxPlanSections}
                    title={
                      project.sections.length >= maxPlanSections
                        ? `Your ${liveQuota.policy.label} plan supports up to ${maxPlanSections} H2 sections per article. Upgrade for deeper outlines.`
                        : undefined
                    }
                    onClick={() => {
                      if (project.sections.length >= maxPlanSections) return;
                      onPatchProject({
                        sections: [
                          ...project.sections,
                          makeSection(
                            { heading: "New Section", subheadings: [] },
                            project.sections.length,
                          ),
                        ],
                      });
                    }}
                  >
                    <Plus size={13} /> Add H2
                  </button>
                  <button
                    type="button"
                    className={s.inlineToggleBtn}
                    disabled={busy || !project.sections.length}
                    onClick={() => {
                      onDraftMissing();
                      onClose();
                    }}
                  >
                    <RefreshCw size={13} /> Draft Empty Sections
                  </button>
                  <button
                    type="button"
                    className={s.inlineToggleBtn}
                    disabled={busy}
                    onClick={() => {
                      onRebuildPlan();
                      onClose();
                    }}
                  >
                    Rebuild Full Plan
                  </button>
                </div>
              </div>

              <div className={s.modalOutlineList}>
                {project.sections.map((sec, idx) => (
                  <div key={sec.id} className={s.modalOutlineItem}>
                    <span>H2.{idx + 1}</span>
                    <input
                      className={s.input}
                      value={sec.h2Text}
                      onChange={(e) =>
                        onEditSectionTitle(sec.id, e.target.value)
                      }
                    />
                    <button
                      type="button"
                      className={s.iconDangerBtn}
                      aria-label={`Remove section ${sec.h2Text}`}
                      onClick={() =>
                        onPatchProject({
                          sections: project.sections
                            .filter((x) => x.id !== sec.id)
                            .map((x, i) => ({ ...x, orderIndex: i + 1 })),
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className={s.briefModalSectionBlock}>
              <strong>Brand &amp; Visual Preferences</strong>
              <div className={s.onboardingGrid2}>
                {!studioWebsiteLocked && <input
                  className={s.input}
                  value={w.brand.name}
                  placeholder="Brand name"
                  onChange={(e) =>
                    onPatchWorkspace({
                      brand: { ...w.brand, name: e.target.value },
                    })
                  }
                />}
                <div className={s.inlineBtnRow}>
                  <select
                    className={s.input}
                    value={w.brand.color}
                    onChange={(e) =>
                      onPatchWorkspace({
                        brand: { ...w.brand, color: e.target.value },
                      })
                    }
                  >
                    <option value="#5271FF">Indigo</option>
                    <option value="#10B981">Emerald</option>
                    <option value="#F59E0B">Amber</option>
                    <option value="#F43F5E">Rose</option>
                    <option value="#475569">Slate</option>
                  </select>
                  <button
                    type="button"
                    className={s.inlineToggleBtn}
                    onClick={onTriggerLogoUpload}
                  >
                    <Upload size={13} /> Logo
                  </button>
                </div>
              </div>
            </div>

            <div className={s.briefModalSectionBlock}>
              <strong>{importVoiceSample ? "Import a writing sample for Article AI" : `Reference URLs (${w.references.length}/4)`}</strong>
              <div className={s.sourceAddRow}>
                <input
                  type="url"
                  className={s.input}
                  value={sourceUrl}
                  onChange={(e) => onChangeSourceUrl(e.target.value)}
                  placeholder="https://example.com/reference-article"
                />
                <button
                  type="button"
                  className={s.btn}
                  disabled={sourceBusy || w.references.length >= 4}
                  onClick={onAddSource}
                >
                  {sourceBusy ? "Reading…" : importVoiceSample ? "Import sample" : "Add Source"}
                </button>
              </div>
              {w.references.map((ref) => (
                <div key={ref.id} className={s.modalRefRow}>
                  <span>{ref.title || ref.url}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onPatchWorkspace({
                        references: w.references.filter((r) => r.id !== ref.id),
                      })
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
