"use client";

import { Check, CirclePause, Loader2, RotateCcw } from "lucide-react";
import { bodyOf, workspace } from "./model";
import { writerProgress, writerProjectTitle, writerStepLabels, type WriterJobView, type WriterStep } from "./background-writer";
import type { Project } from "./types";
import styles from "./writing-progress.module.css";

const steps: WriterStep[] = ["research", "outline", "draft", "review"];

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
  const section = project.sections.find((item) => item.id === run.current);
  const written = project.sections.filter((item) => bodyOf(item).trim());
  const latest = written.at(-1);
  const diagrams = written.filter((item) => item.infographicConfig?.nodes?.length).length;
  const step = job?.step ?? (run.stage === "sections" ? "draft" : run.stage === "outline" || run.stage === "serp_meta" ? "outline" : "research");
  const activeStep = steps.indexOf(step);
  const progress = job?.progress ?? writerProgress(project, step);
  const status = job?.status === "paused" ? "Paused" : job?.status === "failed" ? "Needs attention" :
    job?.retrying ? "Retrying" : (job?.status === "queued" && job.progress === 1) || actionPending && !job ? "Queued" : "Writing";
  const excerpt = latest ? bodyOf(latest).replace(/^#{1,6} .+$/gm, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]/g, "").replace(/\s+/g, " ").trim().slice(0, 360) : "";
  const evidenceCount = research?.externalLinks?.length ?? 0;

  return (
    <section className={styles.panel} aria-label="Article generation">
      <header className={styles.header}>
        <div>
          <div className={styles.status} role="status">
            {busy && <Loader2 size={14} className={styles.spinner} aria-hidden="true" />}
            {status}
          </div>
          <h2 dir="auto">{writerProjectTitle(project)}</h2>
          {job && busy && <p>You can leave Studio. Writing will continue in the background.</p>}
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
                {item === "draft" && project.sections.length > 0 && <small>{written.length} of {project.sections.length} sections written{diagrams ? ` · ${diagrams} visuals` : ""}</small>}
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
            <p>The outline will appear here when it’s ready.</p>
          )}
        </div>
      </div>
    </section>
  );
}
