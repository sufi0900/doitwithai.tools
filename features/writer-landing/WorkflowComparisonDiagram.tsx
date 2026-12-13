"use client";

import { AlignLeft, ArrowDown, FileCheck2, Globe2, Link2, ListChecks, MessageSquare, Quote } from "lucide-react";
import { useWorkflowReveal } from "./useWorkflowReveal";
import s from "./writer-workflow.module.css";

const inputs = [
  { label: "Search results", detail: "Available source pages", icon: Globe2 },
  { label: "Reader questions", detail: "Topics to answer", icon: ListChecks },
  { label: "Sitemap links", detail: "From a connected site", icon: Link2 },
  { label: "Brand voice", detail: "From your context", icon: Quote },
];

export default function WorkflowComparisonDiagram() {
  const { region, run } = useWorkflowReveal();

  return (
    <section ref={region} className={s.section} aria-labelledby="writer-comparison">
      <div className={s.sectionHeader}>
        <div>
          <h2 id="writer-comparison">One topic, two ways to draft</h2>
          <p>A chat gives you a place to brainstorm. Studio brings your brief, sources, and draft together for review.</p>
        </div>
      </div>
      <div className={s.lanes} data-playing={run > 0}>
        <section className={s.chatLane} aria-labelledby="generic-chat-heading">
          <h3 id="generic-chat-heading">General AI chat</h3>
          <ol className={s.chatFlow} aria-label="Chat workflow">
            <li><MessageSquare size={17} aria-hidden="true" /><span><strong>Prompt and context</strong><small>Provide the brief and any sources.</small></span></li>
            <li><ArrowDown className={s.downArrow} size={15} aria-hidden="true" /><AlignLeft size={17} aria-hidden="true" /><span><strong>Draft response</strong><small>Review and organize the result.</small></span></li>
          </ol>
        </section>
        <section className={s.studioLane} aria-labelledby="studio-workflow-heading">
          <h3 id="studio-workflow-heading">Do It With AI Content Writer</h3>
          <ul className={s.inputs} aria-label="Studio research and context inputs">
            {inputs.map(({ label, detail, icon: Icon }) => (
              <li key={label}><Icon size={17} aria-hidden="true" /><span><strong>{label}</strong><small>{detail}</small></span></li>
            ))}
          </ul>
          <div className={s.merge} aria-hidden="true"><span /><span /><ArrowDown size={14} /></div>
          <div className={s.output}>
            <FileCheck2 size={20} aria-hidden="true" />
            <span><strong>Structured draft with source links</strong><small>Review the outline, citations, and edits in Studio.</small></span>
          </div>
        </section>
      </div>
    </section>
  );
}
