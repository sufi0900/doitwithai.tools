import { safeUrl } from "./model";
import type { ResearchPacket } from "./types";
import styles from "./writer-brief.module.css";

const researchLabels: Record<NonNullable<ResearchPacket["researchMode"]>, string> = {
  "live-google-grounding": "Google Search grounded",
  "live-serp-api": "Live search research",
  "public-reference": "Public references",
  "brief-only": "Brief analysis",
};

export function SerpIntelligenceSummary({ research, headings, refresh }: {
  research?: ResearchPacket;
  headings?: string[];
  refresh?: boolean;
}) {
  if (!research) return null;
  const contract = research.briefContract;
  const observed = [...new Set(research.observedQuestions ?? [])].slice(0, 5);
  const observedKeys = new Set(observed.map((question) => question.trim().toLowerCase()));
  const suggested = (research.questionsToAnswer ?? [])
    .filter((question) => !observedKeys.has(question.trim().toLowerCase()))
    .slice(0, 6);
  const terms = [...new Set([
    research.primaryKeyword,
    ...(research.semanticTerms ?? []).map(({ term }) => term),
    ...(research.secondaryKeywords ?? []),
    ...(research.lsiEntities ?? []),
  ].filter(Boolean))].slice(0, 10);
  const structure = (headings ?? []).filter(Boolean);
  const benchmark = research.competitorBenchmarks;
  const pages = benchmark?.analyzedPages ?? [];
  const sampledH2Counts = pages.map((page) => page.h2Headings.length);
  const sampledRange = sampledH2Counts.length
    ? [...new Set([Math.min(...sampledH2Counts), Math.max(...sampledH2Counts)])].join("–")
    : "";
  const length = contract && (
    contract.lengthMode === "custom" || contract.targetWordsMin === contract.targetWordsMax
      ? `${contract.recommendedTargetWords.toLocaleString()} words`
      : `${contract.targetWordsMin.toLocaleString()}–${contract.targetWordsMax.toLocaleString()} words`
  );

  return (
    <section className={styles.intelligence} aria-label="SERP Intelligence Summary">
      <header>
        <h3>SERP Intelligence Summary</h3>
        <p className={styles.note}>{research.researchMode ? researchLabels[research.researchMode] : "Saved research"}</p>
      </header>
      <dl>
        <div>
          <dt>Target intent and format</dt>
          <dd className="capitalize">{research.searchIntent || "Unspecified"}</dd>
          <dd>{contract?.archetypeLabel || "Article"}</dd>
        </div>
        <div>
          <dt>Questions to answer</dt>
          <dd>
            {observed.length > 0 && <>
              <strong className={styles.questionLabel}>Observed People Also Ask</strong>
              <ul>{observed.map((question) => <li key={question}>{question}</li>)}</ul>
            </>}
            {suggested.length > 0 && <>
              <strong className={styles.questionLabel}>Suggested FAQ targets</strong>
              <ul>{suggested.map((question) => <li key={question}>{question}</li>)}</ul>
            </>}
            {observed.length === 0 && suggested.length === 0 && "No questions were captured in this preview."}
          </dd>
        </div>
        <div>
          <dt>Terms and entities</dt>
          <dd>{terms.length ? terms.join(" · ") : "No term targets available."}</dd>
        </div>
        <div>
          <dt>Length and heading structure</dt>
          <dd>
            {length ? <span>{length} target</span> : "No word-count target available."}
            {structure.length > 0 && <span> · {structure.length} planned sections</span>}
            {sampledRange && <div>Sampled pages used {sampledRange} H2 headings.</div>}
          </dd>
        </div>
      </dl>
      {refresh && research.competitorAngles?.length > 0 && (
        <div>
          <strong>Refresh opportunities to review</strong>
          <ul>{research.competitorAngles.map((angle) => <li key={angle}>{angle}</li>)}</ul>
        </div>
      )}
      {pages.length > 0 && (
        <details>
          <summary>Sampled pages and heading patterns ({pages.length})</summary>
          <ul>
            {pages.map((page) => {
              const url = safeUrl(page.url);
              return <li key={page.url}>
                {url ? <a href={url} target="_blank" rel="noreferrer">{page.title || url}</a> : page.title}
                {page.h2Headings.length > 0 && <p className={styles.note}>{page.h2Headings.slice(0, 5).join(" · ")}</p>}
              </li>;
            })}
          </ul>
        </details>
      )}
    </section>
  );
}
