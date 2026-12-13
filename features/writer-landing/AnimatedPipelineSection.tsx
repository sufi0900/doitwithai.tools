"use client";

import { ArrowRight, Check, FileText, Link2, RotateCcw, Search } from "lucide-react";
import { useWorkflowReveal } from "./useWorkflowReveal";
import s from "./writer-workflow.module.css";

export default function AnimatedPipelineSection() {
  const { region, run, replay } = useWorkflowReveal();

  return (
    <section ref={region} className={s.section} aria-labelledby="writer-workflow">
      <div className={s.sectionHeader}>
        <div>
          <h2 id="writer-workflow">From topic to a finished page</h2>
          <p>Follow an example article from the first brief to an editable draft and publishing assets.</p>
        </div>
        <button className={s.replay} type="button" onClick={replay} disabled={run === 0}>
          <RotateCcw size={15} aria-hidden="true" /> Replay
        </button>
      </div>
      <ol className={s.pipeline} data-playing={run > 0} key={run}>
        <li className={s.step}>
          <div className={s.stepHeading}><span aria-hidden="true">1</span><h3>Enter a topic or URL</h3></div>
          <p>Start with a keyword or import an article you want to refresh.</p>
          <div className={s.stepPreview}>
            <div className={s.topic}><Search size={16} aria-hidden="true" /><span>How to write an SEO content brief</span></div>
            <div className={s.topicHint}><Link2 size={13} aria-hidden="true" /> Refresh from a published URL</div>
          </div>
        </li>
        <li className={s.step}>
          <ArrowRight className={s.stepArrow} size={16} aria-hidden="true" />
          <div className={s.stepHeading}><span aria-hidden="true">2</span><h3>Research and draft</h3></div>
          <p>Review available search sources and reader questions before drafting.</p>
          <div className={s.stepPreview}>
            <ul className={s.checklist}>
              {["Search brief", "Editable outline", "Article draft"].map((item) => (
                <li key={item}><span className={s.check}><Check size={13} aria-hidden="true" /></span>{item}</li>
              ))}
            </ul>
          </div>
        </li>
        <li className={s.step}>
          <ArrowRight className={s.stepArrow} size={16} aria-hidden="true" />
          <div className={s.stepHeading}><span aria-hidden="true">3</span><h3>Review and repurpose</h3></div>
          <p>Revise the article in Studio, then export it or adapt it for other channels.</p>
          <div className={s.stepPreview}>
            <div className={s.draft}><FileText size={18} aria-hidden="true" /><span>How to write an SEO content brief<small>Editable draft</small></span></div>
            <ul className={s.formats} aria-label="Example publishing assets"><li>Clean HTML</li><li>Social posts</li><li>Newsletter</li></ul>
          </div>
        </li>
      </ol>
    </section>
  );
}
