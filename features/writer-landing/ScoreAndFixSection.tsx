"use client";

import Link from "next/link";
import { ArrowRight, Gauge, Link2, ScanText, ShieldCheck } from "lucide-react";
import { standaloneWriterUrl } from "@/features/writer-workspace/standalone";
import { useWorkflowReveal } from "./useWorkflowReveal";
import s from "./writer-editorial.module.css";

const metrics = [
  { title: "Content Score", value: "88 / 100", note: "Structure and terms", icon: Gauge },
  { title: "AI citation readiness", value: "3 of 4", note: "Editorial checks met", icon: ShieldCheck },
  { title: "Readability", value: "Grade 8", note: "English draft estimate", icon: ScanText },
  { title: "Internal links", value: "12", note: "Matched to the site", icon: Link2 },
];

export default function ScoreAndFixSection() {
  const { region, run } = useWorkflowReveal();

  return (
    <section ref={region} className={s.split} aria-labelledby="writer-score">
      <div className={s.copy}>
        <h2 id="writer-score">A draft you can score, verify, and fix</h2>
        <ul className={s.bullets}>
          <li>See which terms and structural elements the draft covers.</li>
          <li>Review readability and citation checks before you publish.</li>
          <li>Find relevant internal links from a connected site.</li>
        </ul>
        <Link className={s.link} href={standaloneWriterUrl()} prefetch={false}>Try Quick Article Mode <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <figure className={s.preview} data-playing={run > 0}>
        <figcaption className={s.previewBar}><strong>Editorial review</strong><span>Example draft</span></figcaption>
        <dl className={s.signals}>
          {metrics.map(({ title, value, note, icon: Icon }) => (
            <div key={title}>
              <dt><Icon size={16} aria-hidden="true" />{title}</dt>
              <dd>{value}</dd>
              <dd className={s.metricNote}>{note}</dd>
            </div>
          ))}
        </dl>
      </figure>
    </section>
  );
}
