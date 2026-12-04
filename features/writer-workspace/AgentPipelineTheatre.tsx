"use client";

import { BarChart3, Check, CirclePause, FileText, Globe, Image, Link2, ListTree, Loader2, PenLine, RotateCcw, Search, Share2, ShieldCheck, Sparkles } from "lucide-react";
import { bodyOf, workspace } from "./model";
import { isSectionWritten } from "./jobs";
import { writerProgress, writerProjectTitle, writerStepLabels, type WriterJobView, type WriterStep } from "./background-writer";
import type { PipelineStageId, Project } from "./types";
import { INITIAL_PIPELINE_STAGES } from "./writer-pipeline";
import styles from "./writing-progress.module.css";

const steps: WriterStep[] = ["research", "outline", "draft", "review"];

const stageDisplay = {
  analyze: { label: "Article brief", Icon: FileText },
  keywords: { label: "Keywords & search intent", Icon: Search },
  web_research: { label: "Source research", Icon: Globe },
  internal_links: { label: "Internal links", Icon: Link2 },
  serp_meta: { label: "Search title & metadata", Icon: FileText },
  featured_image: { label: "Featured image", Icon: Image },
  outline: { label: "Article outline", Icon: ListTree },
  sections: { label: "Section drafts", Icon: PenLine },
  infographics: { label: "Section visuals", Icon: BarChart3 },
  readability_eeat: { label: "Editorial review", Icon: ShieldCheck },
  social_video: { label: "Social & video assets", Icon: Share2 },
} satisfies Record<PipelineStageId, { label: string; Icon: typeof FileText }>;

export function AgentPipelineTheatre({ project, busy, onStop, job, onResume, actionPending, error }: {
  project: Project;
  busy: boolean;
  onStop: () => void;
  job?: WriterJobView | null;
  onResume?: () => void;
  actionPending?: boolean;
  error?: string;
}) {
  const { run, research } = workspace(project);
  const stages = run.stages?.length ? run.stages : INITIAL_PIPELINE_STAGES;
  const paused = job?.status === "paused";
  const section = project.sections.find((item) => item.id === run.current);
  const written = project.sections.filter((item) => isSectionWritten(item));
  const latest = written.at(-1);
  const diagrams = written.filter((item) => item.infographicConfig?.nodes?.length).length;
  const step = job?.step ?? (run.stage === "sections" ? "draft" : run.stage === "outline" || run.stage === "serp_meta" ? "outline" : "research");
  const activeStep = steps.indexOf(step);
  const progress = job?.progress ?? writerProgress(project, step);
  const status = paused ? "Paused" : job?.status === "failed" ? "Needs attention" :
    job?.retrying ? "Retrying" : (job?.status === "queued" && job.progress === 1) || actionPending && !job ? "Queued" : "Writing";
  const excerpt = latest ? bodyOf(latest).replace(/^#{1,6} .+$/gm, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]/g, "").replace(/\s+/g, " ").trim().slice(0, 360) : "";
  const evidenceCount = research?.externalLinks?.length ?? 0;
  const writingNextSection = busy && section && section.id !== latest?.id;

  return (
    <section className={styles.panel} aria-label="Article generation">
      <header className={styles.header}>
        <div>
          <div className={styles.status} role="status">
            {busy && <Loader2 size={14} className={styles.spinner} aria-hidden="true" />}
            {status}
          </div>
          <h2 dir="auto">{writerProjectTitle(project)}</h2>
          {run.stageLabel?.startsWith("Retrying automatically") ? (
            <p>{run.stageLabel}</p>
          ) : (
            job && busy && <p>You can leave Studio. Writing will continue in the background.</p>
          )}
        </div>
        {onResume ? (
          <button type="button" disabled={actionPending} onClick={onResume}>
            <RotateCcw size={16} /> {job?.status === "failed" ? "Retry step" : "Resume writing"}
          </button>
        ) : (!actionPending || job) && (
          <button type="button" disabled={actionPending} onClick={onStop}>
            <CirclePause size={16} /> Pause writing
          </button>
        )}
      </header>
      <div className={styles.progress}>
        <progress aria-label="Article progress" value={progress} max={100} />
        <strong>{progress}%</strong>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {!error && (job?.status === "failed" || job?.status === "paused") && job.error && (
        <p className={styles.error} role="alert">{job.error}</p>
      )}

      <div className={styles.body}>
        <ol className={styles.steps} aria-label="Writing milestones">
          {steps.map((item, index) => (
            <li key={item} aria-current={item === step ? "step" : undefined}>
              <span className={styles.stepMarker}>{index < activeStep ? <Check size={14} aria-label="Complete" /> : index + 1}</span>
              <div>
                <strong>{writerStepLabels[item]}</strong>
                {item === "research" && research && <small>{evidenceCount ? `${evidenceCount} source${evidenceCount === 1 ? "" : "s"} collected` : "Brief analyzed"}</small>}
                {item === "outline" && project.sections.length > 0 && <small>{project.sections.length} sections planned</small>}
                {item === "draft" && project.sections.length > 0 && <small>{written.length} of {project.sections.length} sections written{diagrams ? ` · ${diagrams} ${diagrams === 1 ? "visual" : "visuals"}` : ""}</small>}
                {item === "draft" && section && busy && <small dir="auto">Writing {section.h2Text}</small>}
              </div>
            </li>
          ))}
        </ol>
        <div className={styles.preview}>
          {latest && excerpt ? (
            <>
              <p className={styles.label}>Latest saved section</p>
              <h3 dir="auto">{latest.h2Text}</h3>
              <p dir="auto">{excerpt}{excerpt.length === 360 ? "…" : ""}</p>
            </>
          ) : project.sections.length > 0 ? (
            <>
              <p className={styles.label}>Article outline</p>
              <ul>{project.sections.map((item) => <li key={item.id} dir="auto">{item.h2Text}</li>)}</ul>
            </>
          ) : (
            <>
              <p className={styles.label}>Article preview</p>
              <p>The outline will appear here when it’s ready.</p>
              <div className={styles.skeleton} data-busy={busy} aria-hidden="true">
                <span /><span /><span /><span />
              </div>
            </>
          )}
          {writingNextSection && (
            <div className={styles.nextSection}>
              <p className={styles.label} dir="auto">In progress · {section.h2Text}</p>
              <div className={styles.skeleton} data-busy="true" aria-hidden="true">
                <span /><span /><span />
              </div>
            </div>
          )}
        </div>
      </div>

      <section className={styles.stageSection} aria-labelledby="writer-stage-heading">
        <h3 id="writer-stage-heading">Writing stages</h3>
        <ul className={styles.stageGrid}>
          {stages.map((stage) => {
            const { label, Icon } = stageDisplay[stage.id];
            const state = stage.status === "active"
              ? busy ? "Working" : paused ? "Paused" : "Needs attention"
              : { pending: "Waiting", done: "Complete", skipped: "Skipped", error: "Needs attention" }[stage.status];
            const active = stage.status === "active" && busy;
            const StageIcon = active ? Loader2 : stage.status === "done" ? Check : Icon;
            return (
              <li key={stage.id} className={styles.stageCard} data-active={active}>
                <span className={styles.stageIcon}>
                  <StageIcon size={15} className={active ? styles.spinner : undefined} aria-hidden="true" />
                </span>
                <div className={styles.stageText}>
                  <strong>{label}</strong>
                  <small>{state}</small>
                  {stage.detail && <p dir="auto">{stage.detail}</p>}
                </div>
              </li>
            );
          })}
          <li className={styles.stageCard} data-active={false}>
            <span className={styles.stageIcon}>
              <Sparkles size={15} aria-hidden="true" />
            </span>
            <div className={styles.stageText}>
              <strong>Article AI &amp; Knowledge Context</strong>
              <small>{research || written.length > 0 ? "Loaded" : "Standby"}</small>
              <p>Website Brand DNA &amp; live article structure synced for AI editing.</p>
            </div>
          </li>
        </ul>
      </section>
    </section>
  );
}
