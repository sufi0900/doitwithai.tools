import { ArrowRight } from "lucide-react";
import s from "./writer-editorial.module.css";

const parts = [
  ["Search title preview", "Review how the title and description fit together."],
  ["Direct answer", "Give the reader a concise answer before the details."],
  ["Branded infographic", "Illustrate a process with an editable visual."],
  ["Comparison table", "Make trade-offs easy to scan."],
  ["Sitemap links", "Connect the article to relevant pages on your site."],
  ["FAQ section", "Add concise answers and prepare FAQ markup."],
] as const;

export default function FinishedPageAnatomySection() {
  return (
    <section className={s.anatomy} aria-labelledby="writer-anatomy">
      <h2 id="writer-anatomy">What a finished article can include</h2>
      <div className={s.anatomyGrid}>
        <figure className={s.preview}>
          <figcaption className={s.previewBar}><strong>SEO content brief</strong><span>Sample article</span></figcaption>
          <ol className={s.wireframe}>
            <li><span className={s.marker} aria-hidden="true">1</span><strong>How to write an SEO content brief</strong><small>Plan the reader, outline, sources, and examples before drafting.</small></li>
            <li>
              <span className={s.marker} aria-hidden="true">2</span><strong>Quick answer</strong>
              <p>A useful SEO content brief names the reader, states the question they need answered, and lists the evidence a writer should review. Group the key questions into a clear outline, then add examples and relevant links so the finished article gives readers enough context to act on what they learn.</p>
            </li>
            <li>
              <span className={s.marker} aria-hidden="true">3</span><strong>Plan the brief</strong>
              <div className={s.diagram}><span>Reader</span><ArrowRight size={13} aria-hidden="true" /><span>Evidence</span><ArrowRight size={13} aria-hidden="true" /><span>Outline</span></div>
            </li>
            <li>
              <span className={s.marker} aria-hidden="true">4</span>
              <table className={s.sampleTable}>
                <thead><tr><th scope="col">Input</th><th scope="col">Use it to</th></tr></thead>
                <tbody><tr><th scope="row">Reader questions</th><td>Choose the sections.</td></tr><tr><th scope="row">Source pages</th><td>Check facts and add examples.</td></tr></tbody>
              </table>
            </li>
            <li><span className={s.marker} aria-hidden="true">5</span><strong>Related reading</strong><small>Search intent guide · Internal linking checklist</small></li>
            <li><span className={s.marker} aria-hidden="true">6</span><strong>Frequently asked questions</strong><small>What belongs in an SEO content brief?</small></li>
          </ol>
        </figure>
        <ol className={s.annotations} aria-label="Article features">
          {parts.map(([title, detail], index) => (
            <li key={title}><span className={s.marker} aria-hidden="true">{index + 1}</span><span><strong>{title}</strong><span>{detail}</span></span></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
