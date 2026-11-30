"use client";

import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import s from "./writer-editorial.module.css";

const references = [
  ["Google’s title link guidance", "https://developers.google.com/search/docs/appearance/title-link"],
  ["Google’s link best practices", "https://developers.google.com/search/docs/crawling-indexing/links-crawlable"],
] as const;

export default function ArticleAiPreviewSection() {
  const [applied, setApplied] = useState(false);

  return (
    <section className={`${s.split} ${s.assistantSplit}`} aria-labelledby="writer-article-ai">
      <div className={s.copy}>
        <h2 id="writer-article-ai">Ask Article AI to revise a passage</h2>
        <p>Mark the passage you want to change. Ask for a clearer explanation, a comparison table, or a rewrite with sources you can review.</p>
        <p>Read the suggestion in context before applying it to the draft.</p>
      </div>
      <div className={s.preview}>
        <div className={s.previewBar}><strong><Sparkles size={15} aria-hidden="true" /> Article AI</strong><span>Interactive example</span></div>
        <div className={s.conversation}>
          <p className={s.prompt}>Add a comparison table for title tags and internal links. Cite two primary sources.</p>
          <div className={s.suggestion}>
            <h3>{applied ? "Draft excerpt" : "Suggested edit"}</h3>
            <table className={s.sampleTable}>
              <thead><tr><th scope="col">Element</th><th scope="col">What to check</th></tr></thead>
              <tbody>
                <tr><th scope="row">Title tag</th><td>Use a distinct, descriptive title for each page.</td></tr>
                <tr><th scope="row">Internal link</th><td>Choose anchor text that describes the linked page.</td></tr>
              </tbody>
            </table>
            <ul className={s.references}>
              {references.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}
            </ul>
          </div>
          <div className={s.previewActions}>
            <button type="button" onClick={() => setApplied(!applied)}>{applied ? "Undo example edit" : "Apply example edit"}</button>
            <span role="status">{applied && <><Check size={14} aria-hidden="true" /> Applied to sample draft</>}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
